/**
 * NEON HEX // BITS — Global Leaderboard Serverless API (Vercel)
 * 零外部依賴，透過原生 REST API 自動對接 Vercel Storage (Upstash Redis / Vercel KV)
 * 支援模式：
 *   - arcade : 全球無盡總榜 Top 25
 *   - daily  : 每日挑戰全球榜 Top 25 (依 YYYY-MM-DD 自動重置)
 */

const MAX_ENTRIES = 25;
const MAX_STORED = 200;

// 若尚未於 Vercel 綁定 Redis，暫時提供同實例記憶體降級（並於回應中標記 persistent: false）
const memoryStore = globalThis.__NEONHEX_MEM_LB__ || (globalThis.__NEONHEX_MEM_LB__ = new Map());
const rateMap = globalThis.__NEONHEX_RATE__ || (globalThis.__NEONHEX_RATE__ = new Map());

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (url && token) {
    return { url: url.replace(/\/$/, ''), token };
  }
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
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Redis HTTP ${res.status}: ${text}`);
  }
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

function getTodayUTC8() {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function sanitizeName(raw) {
  const cleaned = String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, 14);
  return cleaned || 'ANON';
}

function getBoardKey(mode, dateStr) {
  if (mode === 'daily') {
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') ? dateStr : getTodayUTC8();
    return `neonhex:lb:daily:${validDate}`;
  }
  return 'neonhex:lb:arcade';
}

async function loadBoard(cfg, key) {
  if (!cfg) {
    return memoryStore.get(key) || [];
  }
  const raw = await redisCmd(cfg, ['GET', key]);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveBoard(cfg, key, list, isDaily) {
  if (!cfg) {
    memoryStore.set(key, list);
    return;
  }
  const payload = JSON.stringify(list);
  if (isDaily) {
    // 每日榜保留 45 天
    await redisCmd(cfg, ['SET', key, payload, 'EX', String(45 * 86400)]);
  } else {
    await redisCmd(cfg, ['SET', key, payload]);
  }
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(body));
}

async function notifyDiscordLeaderboard({ req, mode, date, entry, rank }) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL || '';
  if (!webhookUrl) return;
  try {
    const country = String(req.headers['x-vercel-ip-country'] || '??');
    const modeLabel = mode === 'daily' ? `DAILY 今日榜 (${date})` : 'ARCADE 全球總榜';
    const isTop1 = rank === 1;
    const rankStr = rank ? `#${String(rank).padStart(2, '0')} GLOBAL` : 'ON BOARD';

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'NEON HEX MONITOR',
        embeds: [
          {
            title: isTop1
              ? `👑 新王誕生！${entry.name} 奪下 ${rankStr}！`
              : `🏆 全球榜單新紀錄：${entry.name} (${rankStr})`,
            url: 'https://neon-hex-bits.vercel.app/',
            color: isTop1 ? 0xfde047 : 0x00ff94,
            fields: [
              { name: '🏅 分數', value: `**${Number(entry.score).toLocaleString()}**`, inline: true },
              { name: '⚡ 最高位元', value: `${entry.maxBits}-BIT`, inline: true },
              { name: '🔥 最高連擊', value: `x${entry.maxCombo}`, inline: true },
              { name: '📋 榜單模式', value: modeLabel, inline: true },
              { name: '📍 玩家地區', value: country, inline: true }
            ],
            footer: { text: 'NEON HEX // BITS · LIVE CLOUD LEADERBOARD' },
            timestamp: new Date().toISOString()
          }
        ]
      })
    });
  } catch (_) {
    // 推播失敗不影響玩家正常上榜
  }
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }

  const cfg = getRedisConfig();

  try {
    if (req.method === 'GET') {
      const urlObj = new URL(req.url, 'http://localhost');
      const mode = urlObj.searchParams.get('mode') === 'daily' ? 'daily' : 'arcade';
      const date = urlObj.searchParams.get('date') || getTodayUTC8();
      const key = getBoardKey(mode, date);
      const list = await loadBoard(cfg, key);

      return sendJson(res, 200, {
        ok: true,
        mode,
        date,
        persistent: Boolean(cfg),
        entries: list.slice(0, MAX_ENTRIES)
      });
    }

    if (req.method === 'POST') {
      // 基礎速率限制（同一 IP 每 2.5 秒最多送 1 次）
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const nowMs = Date.now();
      const lastMs = rateMap.get(ip) || 0;
      if (nowMs - lastMs < 2200) {
        return sendJson(res, 429, { ok: false, error: 'TOO_FAST' });
      }
      rateMap.set(ip, nowMs);

      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const mode = body.mode === 'daily' ? 'daily' : 'arcade';
      const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || '') ? body.date : getTodayUTC8();
      const name = sanitizeName(body.name);
      const score = Math.floor(Number(body.score) || 0);
      const maxBits = Math.floor(Number(body.maxBits) || 1);
      const maxCombo = Math.max(1, Math.min(99, Math.floor(Number(body.maxCombo) || 1)));
      const cleared = Math.max(0, Math.min(20000, Math.floor(Number(body.cleared) || 0)));
      const elapsedSec = Math.max(1, Math.min(7200, Math.floor(Number(body.elapsedSec) || 1)));

      // 基本防作弊合理性檢核
      const validBits = [1, 2, 4, 8, 16, 32, 64, 128];
      const safeBits = validBits.includes(maxBits) ? maxBits : 1;
      if (score <= 0 || score > 500000) {
        return sendJson(res, 400, { ok: false, error: 'INVALID_SCORE' });
      }
      if (score > 1200 && cleared < 6) {
        return sendJson(res, 400, { ok: false, error: 'INVALID_RUN' });
      }

      const key = getBoardKey(mode, date);
      const list = await loadBoard(cfg, key);
      const entryId = `${nowMs.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

      const newEntry = {
        id: entryId,
        name,
        score,
        maxBits: safeBits,
        maxCombo,
        cleared,
        elapsedSec,
        ts: nowMs
      };

      // 同名玩家若本次更高分則覆蓋舊紀錄；若低於既有最高分則保留最佳成績
      const existingIdx = list.findIndex((item) => item.name.toLowerCase() === name.toLowerCase());
      let improved = true;
      let activeId = entryId;

      if (existingIdx >= 0) {
        if (score > list[existingIdx].score) {
          list[existingIdx] = newEntry;
        } else {
          improved = false;
          activeId = list[existingIdx].id;
        }
      } else {
        list.push(newEntry);
      }

      // 依分數由高到低排序（同分則早達成者在前）
      list.sort((a, b) => (b.score - a.score) || (a.ts - b.ts));
      const trimmed = list.slice(0, MAX_STORED);

      await saveBoard(cfg, key, trimmed, mode === 'daily');

      const rank = trimmed.findIndex((item) => item.id === activeId) + 1;

      // 玩家創新紀錄上榜時，同步推播通知到 Discord 手機端
      if (improved) {
        await notifyDiscordLeaderboard({
          req,
          mode,
          date,
          entry: newEntry,
          rank: rank > 0 ? rank : null
        });
      }

      return sendJson(res, 200, {
        ok: true,
        mode,
        date,
        persistent: Boolean(cfg),
        improved,
        rank: rank > 0 ? rank : null,
        entryId: activeId,
        entries: trimmed.slice(0, MAX_ENTRIES)
      });
    }

    return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err?.message || 'SERVER_ERROR' });
  }
}
