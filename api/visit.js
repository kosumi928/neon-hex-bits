/**
 * NEON HEX // BITS — 訪客進站監控 & Discord Webhook 即時手機推播 API
 * - 自動過濾搜尋引擎與社群預覽爬蟲
 * - 透過 Upstash Redis 進行同一訪客 5 分鐘防洗頻冷卻 + 今日/累計訪客計數
 * - Webhook URL 僅存放於 Vercel 環境變數 DISCORD_WEBHOOK_URL，絕不外洩至前端
 */
const crypto = require('crypto');

const COOLDOWN_SECONDS = 60; // 同訪客 60 秒冷卻防洗頻（避免重整洗頻，同時方便即時觀察）
const memCooldown = globalThis.__NEONHEX_VISIT_CD__ || (globalThis.__NEONHEX_VISIT_CD__ = new Map());

const BOT_UA_REGEX = /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|discordbot|twitterbot|linkedinbot|whatsapp|telegrambot|slackbot|preview|curl|wget|python-requests|headlesschrome|lighthouse|pingdom|uptimerobot/i;

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

async function redisCmd(cfg, args) {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.error ? null : data.result;
}

function getTodayUTC8() {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function parseDevice(ua) {
  if (!ua) return 'Unknown';
  if (/iPhone/i.test(ua)) return 'iPhone (iOS)';
  if (/iPad/i.test(ua)) return 'iPad (iPadOS)';
  if (/Android/i.test(ua)) return 'Android 手機';
  if (/Windows/i.test(ua)) return 'Windows 電腦';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac 電腦';
  if (/Linux/i.test(ua)) return 'Linux';
  return '其他裝置';
}

function parseReferrer(ref) {
  if (!ref) return '直接開啟網址';
  try {
    const u = new URL(ref);
    if (u.hostname.includes('neon-hex-bits')) return '站內重新整理';
    return u.hostname;
  } catch {
    return String(ref).slice(0, 48);
  }
}

function safeDecodeCity(raw) {
  if (!raw) return '';
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
  }

  try {
    const ua = String(req.headers['user-agent'] || '');
    if (BOT_UA_REGEX.test(ua)) {
      return sendJson(res, 200, { ok: true, skipped: 'bot' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL || '';
    if (!webhookUrl) {
      return sendJson(res, 200, { ok: true, notified: false, reason: 'NO_WEBHOOK_CONFIGURED' });
    }

    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const ipHash = crypto.createHash('sha256').update(`${ip}|${ua.slice(0, 60)}`).digest('hex').slice(0, 16);

    const cfg = getRedisConfig();
    const today = getTodayUTC8();

    // 防洗頻冷卻（5 分鐘內同一訪客不重複發通知；若 body.test === true 則略過冷卻供測試）
    const isTest = body.test === true;
    if (!isTest) {
      if (cfg) {
        const cdKey = `neonhex:visit:cd:${ipHash}`;
        const setRes = await redisCmd(cfg, ['SET', cdKey, '1', 'EX', String(COOLDOWN_SECONDS), 'NX']);
        if (setRes !== 'OK') {
          return sendJson(res, 200, { ok: true, skipped: 'cooldown' });
        }
      } else {
        const now = Date.now();
        const prev = memCooldown.get(ipHash) || 0;
        if (now - prev < COOLDOWN_SECONDS * 1000) {
          return sendJson(res, 200, { ok: true, skipped: 'cooldown' });
        }
        memCooldown.set(ipHash, now);
      }
    }

    // 累計今日與歷史訪客數
    let todayCount = 1;
    let totalCount = 1;
    if (cfg && !isTest) {
      const tKey = `neonhex:stats:visits:${today}`;
      const allKey = 'neonhex:stats:visits:total';
      const [tc, ac] = await Promise.all([
        redisCmd(cfg, ['INCR', tKey]),
        redisCmd(cfg, ['INCR', allKey])
      ]);
      if (tc) {
        todayCount = Number(tc);
        await redisCmd(cfg, ['EXPIRE', tKey, String(60 * 86400)]);
      }
      if (ac) totalCount = Number(ac);
    }

    if (!webhookUrl) {
      return sendJson(res, 200, { ok: true, notified: false, reason: 'NO_WEBHOOK_CONFIGURED' });
    }

    const country = String(req.headers['x-vercel-ip-country'] || '??');
    const city = safeDecodeCity(String(req.headers['x-vercel-ip-city'] || ''));
    const location = city ? `${country} · ${city}` : country;
    const device = parseDevice(ua);
    const referrer = parseReferrer(body.referrer || '');
    const screenInfo = body.screen ? String(body.screen).slice(0, 20) : '-';

    const payload = {
      username: 'NEON HEX MONITOR',
      embeds: [
        {
          title: isTest ? '🔔 測試通知：NEON HEX 監控已連線！' : '🎮 有新玩家打開 NEON HEX // BITS！',
          url: 'https://neon-hex-bits.vercel.app/',
          color: 0x00f0ff,
          fields: [
            { name: '📍 來源地區', value: location, inline: true },
            { name: '📱 使用裝置', value: `${device} (${screenInfo})`, inline: true },
            { name: '🔗 進站來源', value: referrer, inline: true },
            {
              name: '📊 訪客計數',
              value: isTest ? '測試連線成功 ✅' : `今日第 **${todayCount}** 位 ｜ 累計 **${totalCount}** 次`,
              inline: false
            }
          ],
          footer: { text: 'NEON HEX // BITS · 60 秒防洗頻冷卻已啟用' },
          timestamp: new Date().toISOString()
        }
      ]
    };

    const discordRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    return sendJson(res, 200, {
      ok: true,
      notified: discordRes.ok,
      todayCount,
      totalCount
    });
  } catch (err) {
    return sendJson(res, 200, { ok: false, error: err?.message || 'VISIT_ERROR' });
  }
};
