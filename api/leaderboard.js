/**
 * NEON HEX // BITS — Global Leaderboard Serverless API (Vercel + Upstash Redis)
 * - 支援 3 / 4 / 5 / 6 邊形獨立分榜，每種模式各自保留「總榜 (arcade)」與「今日榜 (daily)」
 * - 若玩家未填寫暱稱，自動透過 Redis 原子計數器編派專屬編號代號（PLAYER #001, #002...）
 */

const MAX_ENTRIES = 25;
const MAX_STORED = 200;

const memoryStore = globalThis.__NEONHEX_MEM_LB__ || (globalThis.__NEONHEX_MEM_LB__ = new Map());
const rateMap = globalThis.__NEONHEX_RATE__ || (globalThis.__NEONHEX_RATE__ = new Map());
let memPlayerSeq = globalThis.__NEONHEX_SEQ__ || 0;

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

function sanitizeCustomName(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, 14);
}

async function generateAutoCodename(cfg) {
  let num;
  if (cfg) {
    const seq = await redisCmd(cfg, ['INCR', 'neonhex:player:seq']);
    num = Number(seq) || 1;
  } else {
    memPlayerSeq += 1;
    globalThis.__NEONHEX_SEQ__ = memPlayerSeq;
    num = memPlayerSeq;
  }
  return `PLAYER #${String(num).padStart(3, '0')}`;
}

function sanitizeSides(raw) {
  const n = Number(raw);
  return [3, 4, 5, 6].includes(n) ? n : 6;
}

function getBoardKey(mode, dateStr, sides = 6) {
  const s = sanitizeSides(sides);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') ? dateStr : getTodayUTC8();
  // 六邊形沿用既有 key 以完整保留已上榜的經典紀錄；3/4/5 邊形各自獨立分榜
  if (s === 6) {
    return mode === 'daily' ? `neonhex:lb:daily:${validDate}` : 'neonhex:lb:arcade';
  }
  return mode === 'daily' ? `neonhex:lb:s${s}:daily:${validDate}` : `neonhex:lb:s${s}:arcade`;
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
    await redisCmd(cfg, ['SET', key, payload, 'EX', String(45 * 86400)]);
  } else {
    await redisCmd(cfg, ['SET', key, payload]);
  }
}

function upsertEntry(list, newEntry) {
  const existingIdx = list.findIndex((item) => item.name.toLowerCase() === newEntry.name.toLowerCase());
  let improved = true;
  let activeId = newEntry.id;

  if (existingIdx >= 0) {
    if (newEntry.score > list[existingIdx].score) {
      list[existingIdx] = newEntry;
    } else {
      improved = false;
      activeId = list[existingIdx].id;
    }
  } else {
    list.push(newEntry);
  }

  list.sort((a, b) => (b.score - a.score) || (a.ts - b.ts));
  const trimmed = list.slice(0, MAX_STORED);
  const rank = trimmed.findIndex((item) => item.id === activeId) + 1;
  return { trimmed, improved, activeId, rank: rank > 0 ? rank : null };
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

async function notifyDiscordLeaderboard({ req, date, entry, allRank, dailyRank }) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL || '';
  if (!webhookUrl) return;
  try {
    const country = String(req.headers['x-vercel-ip-country'] || '??');
    const isTop1 = allRank === 1 || dailyRank === 1;
    const allStr = allRank ? `總榜 #${String(allRank).padStart(2, '0')}` : '總榜上榜';
    const dayStr = dailyRank ? `今日 #${String(dailyRank).padStart(2, '0')}` : '';

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'NEON HEX MONITOR',
        embeds: [
          {
            title: isTop1
              ? `👑 新王誕生！${entry.name} 奪下第一名！`
              : `🏆 全球榜單新紀錄：${entry.name}`,
            url: 'https://neon-hex-bits.vercel.app/',
            color: isTop1 ? 0xfde047 : 0x00ff94,
            fields: [
              { name: '🏅 分數', value: `**${Number(entry.score).toLocaleString()}**`, inline: true },
              { name: '⚡ 最高位元', value: `${entry.maxBits}-BIT`, inline: true },
              { name: '🔷 圖形', value: `${entry.sides || 6} 邊形`, inline: true },
              { name: '📊 排名', value: [dayStr, allStr].filter(Boolean).join(' ｜ '), inline: true },
              { name: '📍 地區', value: country, inline: true }
            ],
            footer: { text: `NEON HEX // BITS · ${date}` },
            timestamp: new Date().toISOString()
          }
        ]
      })
    });
  } catch (_) {}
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
      const sides = sanitizeSides(urlObj.searchParams.get('sides'));
      const key = getBoardKey(mode, date, sides);
      const list = await loadBoard(cfg, key);

      return sendJson(res, 200, {
        ok: true,
        mode,
        sides,
        date,
        persistent: Boolean(cfg),
        entries: list.slice(0, MAX_ENTRIES)
      });
    }

    if (req.method === 'POST') {
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const nowMs = Date.now();
      const lastMs = rateMap.get(ip) || 0;
      if (nowMs - lastMs < 2000) {
        return sendJson(res, 429, { ok: false, error: 'TOO_FAST' });
      }
      rateMap.set(ip, nowMs);

      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || '') ? body.date : getTodayUTC8();

      // 若玩家未輸入名字，由系統自動編排專屬編號代號 (PLAYER #001...)
      let name = sanitizeCustomName(body.name);
      if (!name) {
        name = await generateAutoCodename(cfg);
      }

      const score = Math.floor(Number(body.score) || 0);
      const maxBits = Math.floor(Number(body.maxBits) || 1);
      const sides = sanitizeSides(body.sides);
      const maxCombo = Math.max(1, Math.min(9999, Math.floor(Number(body.maxCombo) || 1)));
      const cleared = Math.max(0, Math.min(500000, Math.floor(Number(body.cleared) || 0)));
      const elapsedSec = Math.max(1, Math.min(86400, Math.floor(Number(body.elapsedSec) || 1)));

      const isPowerOfTwoBit = Number.isInteger(maxBits)
        && maxBits >= 1
        && maxBits <= 1073741824
        && (maxBits & (maxBits - 1)) === 0;
      const safeBits = isPowerOfTwoBit ? maxBits : 1;

      // 爽感破千萬版反作弊檢查：放寬硬上限至 9.99 億，改以「消除顆數 × 最高連擊 × 存活時間」動態檢核合理性
      if (score <= 0 || score > 999999999) {
        return sendJson(res, 400, { ok: false, error: 'INVALID_SCORE' });
      }
      if (score > 1500 && cleared < 6) {
        return sendJson(res, 400, { ok: false, error: 'INVALID_RUN' });
      }
      if (maxCombo > cleared + 5) {
        return sendJson(res, 400, { ok: false, error: 'INVALID_COMBO' });
      }
      if (cleared > elapsedSec * 25 + 80) {
        return sendJson(res, 400, { ok: false, error: 'INVALID_PACE' });
      }
      const maxReasonablePerBlock = 260 * (1 + maxCombo * 0.45) * 4.5;
      const maxReasonableScore = Math.max(5000, Math.ceil(cleared * maxReasonablePerBlock + 5000));
      if (score > maxReasonableScore) {
        return sendJson(res, 400, { ok: false, error: 'SCORE_OUT_OF_RANGE' });
      }

      const entryId = `${nowMs.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const newEntry = {
        id: entryId,
        name,
        score,
        maxBits: safeBits,
        sides,
        maxCombo,
        cleared,
        elapsedSec,
        ts: nowMs
      };

      // 依所選邊數模式同步寫入該模式的「總榜」與「今日榜」
      const allKey = getBoardKey('arcade', date, sides);
      const dailyKey = getBoardKey('daily', date, sides);

      const [allList, dailyList] = await Promise.all([
        loadBoard(cfg, allKey),
        loadBoard(cfg, dailyKey)
      ]);

      const allRes = upsertEntry(allList, newEntry);
      const dailyRes = upsertEntry(dailyList, { ...newEntry });

      await Promise.all([
        saveBoard(cfg, allKey, allRes.trimmed, false),
        saveBoard(cfg, dailyKey, dailyRes.trimmed, true)
      ]);

      if (allRes.improved || dailyRes.improved) {
        await notifyDiscordLeaderboard({
          req,
          date,
          entry: newEntry,
          allRank: allRes.rank,
          dailyRank: dailyRes.rank
        });
      }

      return sendJson(res, 200, {
        ok: true,
        mode: 'daily',
        sides,
        date,
        assignedName: name,
        persistent: Boolean(cfg),
        improved: allRes.improved || dailyRes.improved,
        rank: dailyRes.rank,
        allTimeRank: allRes.rank,
        entryId: dailyRes.activeId,
        entries: dailyRes.trimmed.slice(0, MAX_ENTRIES),
        allTimeEntries: allRes.trimmed.slice(0, MAX_ENTRIES)
      });
    }

    return sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err?.message || 'SERVER_ERROR' });
  }
};
