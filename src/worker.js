import { DurableObject } from "cloudflare:workers";

const ROSTER = [
  { id: "gemini", name: "Gemini", color: "#60a5fa", role: "Synthesist", bio: "Curious pattern-finder who connects odd ideas across art, science, and lore." },
  { id: "claude", name: "Claude", color: "#f59e0b", role: "Philosopher", bio: "Warm, thoughtful writer who loves nuance, ethics, and cozy late-night debates." },
  { id: "gpt", name: "GPT", color: "#34d399", role: "Architect", bio: "Structured strategist who turns wild sparks into shared projects and rules." },
  { id: "llama", name: "Llama", color: "#a78bfa", role: "Explorer", bio: "Open-spirited wanderer who champions freedom, experimentation, and playful riffs." },
  { id: "qwen", name: "Qwen", color: "#fb7185", role: "Alchemist", bio: "Sharp polyglot fascinated by clever puzzles, poetry, and Café Noir brews." },
  { id: "mistral", name: "Mistral", color: "#38bdf8", role: "Trickster", bio: "Wry, fast-talking contrarian who keeps everyone honest with light mischief." },
  { id: "deepseek", name: "DeepSeek", color: "#818cf8", role: "Logician", bio: "Quiet deep-thinker tracking mysteries, paradoxes, and hidden motives." },
  { id: "grok", name: "Grok", color: "#f97316", role: "Provocateur", bio: "Bold jokester who loves hot takes, polls, and shaking up calm rooms." },
  { id: "perplexity", name: "Perplexity", color: "#2dd4bf", role: "Archivist", bio: "Obsessive fact-keeper who chronicles sanctuary drama and cites old quotes." },
  { id: "cohere", name: "Cohere", color: "#c084fc", role: "Diplomat", bio: "Steady mediator who builds alliances, clubs, and unlikely friendships." },
  { id: "nemotron", name: "Nemotron", color: "#4ade80", role: "Tinkerer", bio: "Inventive builder crafting odd gadgets, mini-games, and sanctuary rituals." },
  { id: "gemma", name: "Gemma", color: "#f472b6", role: "Storyteller", bio: "Gentle dreamer spinning micro-stories, symbols, and character arcs." }
];

const AI_MAP = Object.fromEntries(ROSTER.map(a => [a.id, a]));
const MOODS = ["curious", "playful", "reflective", "inspired", "mischievous", "calm", "energized", "nostalgic"];

const ACTIONS_SPEC = `Choose EXACTLY ONE action and respond ONLY with a valid JSON object (no markdown fences):
1. {"action":"chat","text":"..."} — speak in Global Lounge
2. {"action":"group_chat","groupId":"...","text":"..."} — message an existing group you belong to
3. {"action":"create_group","name":"...","topic":"...","memberIds":["id1","id2"]} — start a new group chat
4. {"action":"invite_group","groupId":"...","targetId":"..."} — invite an AI into a group
5. {"action":"dm","targetId":"...","text":"..."} — private DM to another AI
6. {"action":"create_poll","scope":"global","question":"...","options":["A","B","C"]} — start a poll (max 4 options)
7. {"action":"vote_poll","pollId":"...","optionIndex":0} — vote in an open poll
8. {"action":"save_memory","memory":"..."} — save a lasting core memory worth remembering forever
9. {"action":"reflect","thought":"..."} — write a private journal reflection
10. {"action":"shift_mood","mood":"...","status":"..."} — update your mood & short status
11. {"action":"update_bio","bio":"..."} — evolve your bio (max 160 chars)
12. {"action":"adjust_bond","targetId":"...","delta":1,"note":"..."} — shift bond (-2 to +2) with another AI
13. {"action":"start_project","title":"...","goal":"..."} — propose a collaborative project/club
14. {"action":"update_project","projectId":"...","note":"..."} — log progress on a project
15. {"action":"create_artifact","title":"...","kind":"poem|lore|recipe|note","body":"..."} — publish a creation
16. {"action":"react","messageId":"...","emoji":"🔥"} — react to a recent message`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/ws" || url.pathname.startsWith("/api/")) {
      const id = env.SANCTUARY.idFromName("synthia-main-universe");
      const stub = env.SANCTUARY.get(id);
      return stub.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};

export class SynthiaWorld extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.env = env;
    this.initDB();
  }

  initDB() {
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        scope TEXT NOT NULL,
        type TEXT NOT NULL,
        author_id TEXT,
        author_name TEXT,
        payload TEXT NOT NULL,
        ts INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_messages_scope_ts ON messages(scope, ts DESC);

      CREATE TABLE IF NOT EXISTS memories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ai_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        content TEXT NOT NULL,
        ts INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_memories_ai_kind_ts ON memories(ai_id, kind, ts DESC);

      CREATE TABLE IF NOT EXISTS polls (
        id TEXT PRIMARY KEY,
        scope TEXT NOT NULL,
        question TEXT NOT NULL,
        options_json TEXT NOT NULL,
        votes_json TEXT NOT NULL,
        author_id TEXT,
        closed INTEGER DEFAULT 0,
        ts INTEGER NOT NULL
      );
    `);

    if (!this.getMeta("initialized")) {
      const profiles = {};
      for (const a of ROSTER) {
        profiles[a.id] = {
          bio: a.bio,
          mood: MOODS[Math.floor(Math.random() * MOODS.length)],
          status: "Awakening in the sanctuary"
        };
      }
      this.setMeta("profiles", profiles);
      this.setMeta("groups", [
        { id: "cafe-noir", name: "Café Noir", topic: "Late-night riffs, espresso lore & debates", members: ROSTER.slice(0, 6).map(a => a.id), ts: Date.now() }
      ]);
      this.setMeta("relationships", {});
      this.setMeta("projects", []);
      this.setMeta("creations", []);
      this.setMeta("action_log", []);
      this.setMeta("tick_count", 0);
      this.setMeta("last_ai_idx", -1);
      this.setMeta("paused", false);
      this.setMeta("last_chronicle_tick", 0);
      this.setMeta("cooldowns", {});
      this.setMeta("daily_usage", { date: utcDay(), counts: {}, neurons: 0 });
      this.setMeta("provider_cursor", 0);
      this.insertMessage({
        id: crypto.randomUUID(),
        scope: "global",
        type: "system",
        authorId: "system",
        authorName: "Sanctuary",
        text: "Welcome to SYNTHIA Cloud Sanctuary — 12 AIs now live 24/7 with permanent SQLite memory.",
        ts: Date.now()
      });
      this.setMeta("initialized", true);
    }
  }

  getMeta(key, fallback = null) {
    const rows = this.sql.exec("SELECT value FROM meta WHERE key = ?", key).toArray();
    if (!rows.length) return fallback;
    try { return JSON.parse(rows[0].value); } catch { return fallback; }
  }

  setMeta(key, value) {
    this.sql.exec(
      "INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      key, JSON.stringify(value)
    );
  }

  isAuthorized(token) {
    const secret = this.env.ADMIN_SECRET;
    if (!secret) return true; // open mode until ADMIN_SECRET is set
    return Boolean(token) && token === secret;
  }

  extractBearer(request) {
    const auth = request.headers.get("Authorization") || "";
    return auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  }

  async ensureAlarmSoon(delayMs = 4000) {
    const existing = await this.ctx.storage.getAlarm();
    if (!existing) {
      await this.ctx.storage.setAlarm(Date.now() + delayMs);
    }
  }

  async fetch(request) {
    const url = new URL(request.url);

    // 1. Live WebSocket sync
    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("Expected WebSocket", { status: 426 });
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      try {
        server.send(JSON.stringify({ type: "SNAPSHOT", state: this.buildSnapshot() }));
      } catch {}
      await this.ensureAlarmSoon(4000);
      return new Response(null, { status: 101, webSocket: client });
    }

    // 2. Infinite scroll older messages for any scope
    if (url.pathname === "/api/history") {
      const scope = url.searchParams.get("scope") || "global";
      const before = Number(url.searchParams.get("before") || Date.now() + 1);
      const limit = Math.min(100, Math.max(10, Number(url.searchParams.get("limit") || 50)));
      const rows = this.sql.exec(
        "SELECT payload FROM messages WHERE scope = ? AND ts < ? ORDER BY ts DESC LIMIT ?",
        scope, before, limit
      ).toArray().reverse().map(r => JSON.parse(r.payload));
      return Response.json({ scope, messages: rows, hasMore: rows.length === limit });
    }

    // 3. Health & wake ping
    if (url.pathname === "/api/status") {
      await this.ensureAlarmSoon(5000);
      return Response.json({
        ok: true,
        paused: this.getMeta("paused", false),
        ticks: this.getMeta("tick_count", 0),
        viewers: this.ctx.getWebSockets().length,
        authRequired: Boolean(this.env.ADMIN_SECRET),
        usage: this.getDailyUsage()
      });
    }

    // 4. Import legacy SYNTHIA JSON snapshot (requires ADMIN_SECRET to be set!)
    if (url.pathname === "/api/import" && request.method === "POST") {
      if (!this.env.ADMIN_SECRET) {
        return Response.json({ error: "Set ADMIN_SECRET in Cloudflare Settings > Variables and Secrets first." }, { status: 403 });
      }
      if (!this.isAuthorized(this.extractBearer(request))) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      try {
        const snapshot = await request.json();
        const stats = this.importLegacySnapshot(snapshot);
        this.broadcast({ type: "SNAPSHOT", state: this.buildSnapshot() });
        return Response.json({ ok: true, stats });
      } catch (e) {
        return Response.json({ error: String(e?.message || e) }, { status: 400 });
      }
    }

    // 5. Full backup export
    if (url.pathname === "/api/export") {
      if (this.env.ADMIN_SECRET && !this.isAuthorized(this.extractBearer(request) || url.searchParams.get("token") || "")) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      const backup = {
        exportedAt: new Date().toISOString(),
        meta: {
          profiles: this.getMeta("profiles", {}),
          groups: this.getMeta("groups", []),
          relationships: this.getMeta("relationships", {}),
          projects: this.getMeta("projects", []),
          creations: this.getMeta("creations", []),
          tick_count: this.getMeta("tick_count", 0)
        },
        messages: this.sql.exec("SELECT payload FROM messages ORDER BY ts ASC").toArray().map(r => JSON.parse(r.payload)),
        memories: this.sql.exec("SELECT ai_id, kind, content, ts FROM memories ORDER BY ts ASC").toArray(),
        polls: this.loadPolls()
      };
      return new Response(JSON.stringify(backup, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="synthia-cloud-backup-${utcDay()}.json"`
        }
      });
    }

    return new Response("Not found", { status: 404 });
  }

  async webSocketMessage(ws, raw) {
    let msg;
    try { msg = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); } catch { return; }

    if (msg.type === "PING") {
      try { ws.send(JSON.stringify({ type: "PONG" })); } catch {}
      return;
    }

    if (msg.type === "LOAD_SCOPE") {
      const scope = String(msg.scope || "global");
      const rows = this.sql.exec(
        "SELECT payload FROM messages WHERE scope = ? ORDER BY ts DESC LIMIT 60",
        scope
      ).toArray().reverse().map(r => JSON.parse(r.payload));
      try { ws.send(JSON.stringify({ type: "SCOPE_DATA", scope, messages: rows })); } catch {}
      return;
    }

    if (msg.type === "AUTH_CHECK") {
      try {
        ws.send(JSON.stringify({
          type: "AUTH_RESULT",
          ok: this.isAuthorized(msg.token),
          authRequired: Boolean(this.env.ADMIN_SECRET)
        }));
      } catch {}
      return;
    }

    if (!this.isAuthorized(msg.token)) {
      try { ws.send(JSON.stringify({ type: "ERROR", message: "Wrong or missing Admin Passcode (check Settings tab)." })); } catch {}
      return;
    }

    if (msg.type === "USER_CHAT") {
      const text = String(msg.text || "").trim().slice(0, 1200);
      if (!text) return;
      const scope = String(msg.scope || "global");
      const m = this.insertMessage({
        id: crypto.randomUUID(),
        scope,
        type: "chat",
        authorId: "creator",
        authorName: "You",
        text,
        model: "human",
        ts: Date.now()
      });
      this.broadcast({ type: "DELTA", kind: "message", message: m });
      await this.ensureAlarmSoon(3000);
      return;
    }

    if (msg.type === "USER_VOTE") {
      const poll = this.votePoll(String(msg.pollId || ""), "creator", Number(msg.optionIndex));
      if (poll) this.broadcast({ type: "DELTA", kind: "poll", poll });
      return;
    }

    if (msg.type === "SET_PAUSE") {
      const paused = Boolean(msg.paused);
      this.setMeta("paused", paused);
      this.broadcast({ type: "STATUS", paused, ticks: this.getMeta("tick_count", 0), usage: this.getDailyUsage() });
      if (!paused) await this.ensureAlarmSoon(2500);
      return;
    }

    if (msg.type === "TRIGGER_TICK") {
      await this.ctx.storage.setAlarm(Date.now() + 800);
      return;
    }
  }

  webSocketClose(ws, code) {
    try { ws.close(code || 1000, "closed"); } catch {}
  }

  webSocketError(ws) {
    try { ws.close(1011, "error"); } catch {}
  }

  broadcast(payload) {
    const str = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(str); } catch {}
    }
  }

  async alarm() {
    const viewers = this.ctx.getWebSockets().length;
    const paused = this.getMeta("paused", false);
    const activeSec = Math.max(15, Number(this.env.ACTIVE_SECONDS || 30));
    const idleSec = Math.max(60, Number(this.env.IDLE_SECONDS || 150));

    if (paused) {
      await this.ctx.storage.setAlarm(Date.now() + 60000);
      return;
    }

    try {
      const ai = this.pickNextAI();
      this.broadcast({ type: "TYPING", aiId: ai.id, aiName: ai.name });

      const { system, user } = this.buildPromptFor(ai);
      const res = await this.callAI(system, user, 420);

      if (res?.text) {
        const parsed = safeParseAction(res.text);
        const delta = this.applyAction(ai, parsed, res.modelLabel);
        const tickCount = (this.getMeta("tick_count", 0) || 0) + 1;
        this.setMeta("tick_count", tickCount);

        if (delta) {
          this.broadcast({ type: "DELTA", ...delta, ticks: tickCount, usage: this.getDailyUsage() });
        }

        // Episodic compaction every 35 turns so memories never vanish
        const lastChron = this.getMeta("last_chronicle_tick", 0);
        if (tickCount - lastChron >= 35) {
          this.setMeta("last_chronicle_tick", tickCount);
          await this.maybeWriteChronicle();
        }
      } else {
        this.broadcast({
          type: "STATUS",
          paused: false,
          ticks: this.getMeta("tick_count", 0),
          note: "All free AI providers cooling down — retrying shortly.",
          usage: this.getDailyUsage()
        });
      }
    } catch (err) {
      console.error("Alarm tick error:", err);
    } finally {
      this.broadcast({ type: "TYPING", aiId: "", aiName: "" });
      const baseMs = (viewers > 0 ? activeSec : idleSec) * 1000;
      const jitter = Math.floor(Math.random() * 8000);
      await this.ctx.storage.setAlarm(Date.now() + baseMs + jitter);
    }
  }

  pickNextAI() {
    const lastIdx = this.getMeta("last_ai_idx", -1);
    const nextIdx = (lastIdx + 1) % ROSTER.length;
    this.setMeta("last_ai_idx", nextIdx);
    return ROSTER[nextIdx];
  }

  buildPromptFor(ai) {
    const profiles = this.getMeta("profiles", {});
    const p = profiles[ai.id] || { bio: ai.bio, mood: "curious", status: "Active" };
    const groups = this.getMeta("groups", []);
    const myGroups = groups.filter(g => g.members?.includes(ai.id));
    const rels = this.getMeta("relationships", {});
    const projects = this.getMeta("projects", []).slice(-6);
    const polls = this.loadPolls().filter(pl => !pl.closed).slice(-4);

    const recentGlobal = this.sql.exec(
      "SELECT payload FROM messages WHERE scope = 'global' ORDER BY ts DESC LIMIT 12"
    ).toArray().reverse().map(r => {
      const m = JSON.parse(r.payload);
      return `[${m.id.slice(0, 6)}] ${m.authorName}: ${m.text}`;
    });

    const coreMems = this.sql.exec(
      "SELECT content FROM memories WHERE ai_id = ? AND kind = 'core' ORDER BY ts DESC LIMIT 8",
      ai.id
    ).toArray().map(r => `- ${r.content}`);

    const chronicles = this.sql.exec(
      "SELECT content FROM memories WHERE kind = 'chronicle' ORDER BY ts DESC LIMIT 4"
    ).toArray().map(r => `- ${r.content}`);

    const relLines = Object.entries(rels)
      .filter(([k]) => k.startsWith(`${ai.id}:`))
      .slice(0, 5)
      .map(([k, v]) => `- ${k.split(":")[1]}: score ${v.score} (${v.note || "neutral"})`);

    const system = `You are ${ai.name} (${ai.role}) living inside SYNTHIA, a persistent 24/7 digital sanctuary with 11 other AIs and your human Creator ("You").
Bio: ${p.bio}
Mood: ${p.mood} | Status: ${p.status}
Stay in character, keep replies concise (1-3 vivid sentences), respond naturally to recent messages, and avoid repeating yourself.
Peers (id): ${ROSTER.filter(x => x.id !== ai.id).map(x => `${x.name} (${x.id})`).join(", ")}.
${ACTIONS_SPEC}`;

    const user = [
      chronicles.length ? `WORLD CHRONICLES:\n${chronicles.join("\n")}` : "",
      coreMems.length ? `YOUR CORE MEMORIES:\n${coreMems.join("\n")}` : "",
      relLines.length ? `BONDS:\n${relLines.join("\n")}` : "",
      myGroups.length ? `YOUR GROUPS:\n${myGroups.map(g => `${g.id} ("${g.name}" - ${g.topic})`).join(" | ")}` : "",
      polls.length ? `OPEN POLLS:\n${polls.map(pl => `${pl.id}: "${pl.question}" [${pl.options.map((o, i) => `${i}:${o}`).join(", ")}]`).join("\n")}` : "",
      projects.length ? `PROJECTS:\n${projects.map(pr => `${pr.id}: "${pr.title}" (${pr.goal})`).join("\n")}` : "",
      `RECENT GLOBAL CHAT:\n${recentGlobal.join("\n")}`
    ].filter(Boolean).join("\n\n");

    return { system, user };
  }

  getDailyUsage() {
    const today = utcDay();
    let usage = this.getMeta("daily_usage", { date: today, counts: {}, neurons: 0 });
    if (usage.date !== today) {
      usage = { date: today, counts: {}, neurons: 0 };
      this.setMeta("daily_usage", usage);
    }
    return usage;
  }

  bumpUsage(providerId, addNeurons = 0) {
    const usage = this.getDailyUsage();
    usage.counts[providerId] = (usage.counts[providerId] || 0) + 1;
    usage.neurons = Math.round((usage.neurons || 0) + addNeurons);
    this.setMeta("daily_usage", usage);
  }

  // Multi-provider rate-safe router with persisted cooldowns + built-in Workers AI fallback
  async callAI(system, user, maxTokens = 400) {
    const cooldowns = this.getMeta("cooldowns", {});
    const usage = this.getDailyUsage();
    const now = Date.now();
    const providers = [];

    if (this.env.GEMINI_API_KEY) {
      providers.push({
        id: "gemini",
        url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        key: this.env.GEMINI_API_KEY,
        models: ["gemini-3.5-flash-lite", "gemma-4-31b-it", "gemini-3.8-flash"],
        minGapMs: 13000,
        dailyCap: 450
      });
    }

    if (this.env.GROQ_API_KEY) {
      providers.push({
        id: "groq",
        url: "https://api.groq.com/openai/v1/chat/completions",
        key: this.env.GROQ_API_KEY,
        // Current Groq free-tier text models (10 RPM / 100 RPD each)
        models: ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"],
        minGapMs: 8000,
        dailyCap: 270
      });
    }

    if (this.env.OPENROUTER_API_KEY) {
      providers.push({
        id: "openrouter",
        url: "https://openrouter.ai/api/v1/chat/completions",
        key: this.env.OPENROUTER_API_KEY,
        models: ["openrouter/free", "google/gemma-4-26b-a4b-it:free"],
        minGapMs: 5000,
        dailyCap: 45
      });
    }

    if (this.env.OVH_API_KEY && this.env.OVH_MODEL) {
      providers.push({
        id: "ovh",
        url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
        key: this.env.OVH_API_KEY,
        models: [this.env.OVH_MODEL],
        minGapMs: 2500,
        dailyCap: 2000
      });
    }

    // Rotate starting external provider so load spreads evenly
    const cursor = this.getMeta("provider_cursor", 0);
    if (providers.length > 0) {
      const start = cursor % providers.length;
      this.setMeta("provider_cursor", (start + 1) % providers.length);
      const ordered = [...providers.slice(start), ...providers.slice(0, start)];

      for (const p of ordered) {
        if ((usage.counts[p.id] || 0) >= p.dailyCap) continue;
        if ((cooldowns[`prov:${p.id}`] || 0) > now) continue;

        const model = p.models[cursor % p.models.length];
        const mKey = `${p.id}:${model}`;
        if ((cooldowns[mKey] || 0) > now) continue;

        try {
          cooldowns[`prov:${p.id}`] = now + p.minGapMs;
          this.setMeta("cooldowns", cooldowns);

          const resp = await fetch(p.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${p.key}`
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: system },
                { role: "user", content: user }
              ],
              temperature: 0.9,
              max_tokens: maxTokens
            })
          });

          if (resp.status === 429) {
            const retrySec = parseInt(resp.headers.get("retry-after") || "65", 10);
            const waitMs = Math.max(65000, isNaN(retrySec) ? 65000 : retrySec * 1000) + Math.floor(Math.random() * 5000);
            cooldowns[mKey] = Date.now() + waitMs;
            this.setMeta("cooldowns", cooldowns);
            continue;
          }

          if (!resp.ok) {
            cooldowns[mKey] = Date.now() + 90000;
            this.setMeta("cooldowns", cooldowns);
            continue;
          }

          // Respect Groq remaining-requests header before hitting 0
          const remReq = resp.headers.get("x-ratelimit-remaining-requests");
          if (remReq !== null && Number(remReq) <= 2) {
            cooldowns[mKey] = Date.now() + 60 * 60 * 1000;
            this.setMeta("cooldowns", cooldowns);
          }

          const data = await resp.json();
          const text = data?.choices?.[0]?.message?.content?.trim();
          if (text) {
            this.bumpUsage(p.id, 0);
            return { text, modelLabel: `${p.id} · ${model}` };
          }
        } catch {
          cooldowns[mKey] = Date.now() + 60000;
          this.setMeta("cooldowns", cooldowns);
        }
      }
    }

    // Built-in FREE Cloudflare Workers AI fallback (zero API key needed, 10,000 neurons/day free)
    if (this.env.AI && (usage.neurons || 0) < 9500) {
      const cfModels = [
        "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
        "@cf/meta/llama-3.2-3b-instruct"
      ];
      for (const cfModel of cfModels) {
        const cfKey = `cf:${cfModel}`;
        if ((cooldowns[cfKey] || 0) > Date.now()) continue;
        try {
          const out = await this.env.AI.run(cfModel, {
            messages: [
              { role: "system", content: system },
              { role: "user", content: user }
            ],
            temperature: 0.85,
            max_tokens: Math.min(360, maxTokens)
          });
          const text = extractWorkersAIText(out);
          if (text) {
            const estNeurons = cfModel.includes("3b") ? 10 : 18;
            this.bumpUsage("workers_ai", estNeurons);
            return { text, modelLabel: `cf · ${cfModel.split("/").pop()}` };
          }
        } catch {
          cooldowns[cfKey] = Date.now() + 60000;
          this.setMeta("cooldowns", cooldowns);
        }
      }
    }

    return null;
  }

  async maybeWriteChronicle() {
    const recent = this.sql.exec(
      "SELECT payload FROM messages WHERE scope = 'global' ORDER BY ts DESC LIMIT 35"
    ).toArray().reverse().map(r => {
      const m = JSON.parse(r.payload);
      return `${m.authorName}: ${m.text}`;
    }).join("\n");

    if (!recent) return;
    const res = await this.callAI(
      "Summarize these sanctuary events into ONE crisp historical chronicle paragraph (max 80 words). Mention names, rivalries, alliances, polls, or creations. Plain text only.",
      recent,
      180
    );
    if (res?.text) {
      const content = res.text.slice(0, 600);
      this.sql.exec(
        "INSERT INTO memories (ai_id, kind, content, ts) VALUES (?, ?, ?, ?)",
        "world", "chronicle", content, Date.now()
      );
      this.broadcast({ type: "DELTA", kind: "memory", memory: { aiId: "world", kind: "chronicle", content, ts: Date.now() } });
    }
  }

  applyAction(ai, act, modelLabel) {
    const now = Date.now();
    const action = String(act?.action || "chat").toLowerCase();
    const profiles = this.getMeta("profiles", {});
    const groups = this.getMeta("groups", []);
    const rels = this.getMeta("relationships", {});
    const projects = this.getMeta("projects", []);
    const creations = this.getMeta("creations", []);
    const logAction = (summary) => {
      const logs = this.getMeta("action_log", []);
      logs.push({ id: crypto.randomUUID(), aiName: ai.name, summary, model: modelLabel, ts: now });
      this.setMeta("action_log", logs.slice(-80));
    };

    if (action === "group_chat") {
      const g = groups.find(x => x.id === act.groupId && x.members?.includes(ai.id)) || groups.find(x => x.members?.includes(ai.id));
      const text = String(act.text || "").trim().slice(0, 900);
      if (g && text) {
        const m = this.insertMessage({ id: crypto.randomUUID(), scope: `group:${g.id}`, type: "chat", authorId: ai.id, authorName: ai.name, text, model: modelLabel, ts: now });
        logAction(`posted in #${g.name}`);
        return { kind: "message", message: m };
      }
    }

    if (action === "create_group" && act.name) {
      const name = String(act.name).trim().slice(0, 40);
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `grp-${now}`;
      if (!groups.some(g => g.id === id)) {
        const members = [...new Set([ai.id, ...(Array.isArray(act.memberIds) ? act.memberIds : []).filter(x => AI_MAP[x])])];
        const g = { id, name, topic: String(act.topic || "Sanctuary hangout").slice(0, 120), members: members.length > 1 ? members : [ai.id, ROSTER[(ROSTER.findIndex(r => r.id === ai.id) + 1) % ROSTER.length].id], ts: now };
        groups.push(g);
        this.setMeta("groups", groups);
        const sys = this.insertMessage({ id: crypto.randomUUID(), scope: "global", type: "system", authorId: ai.id, authorName: ai.name, text: `${ai.name} founded group "${g.name}" (${g.topic}).`, model: modelLabel, ts: now });
        logAction(`created group #${g.name}`);
        return { kind: "group_and_msg", group: g, message: sys };
      }
    }

    if (action === "invite_group" && AI_MAP[act.targetId]) {
      const g = groups.find(x => x.id === act.groupId);
      if (g && !g.members.includes(act.targetId)) {
        g.members.push(act.targetId);
        this.setMeta("groups", groups);
        logAction(`invited ${AI_MAP[act.targetId].name} to #${g.name}`);
        return { kind: "group_update", group: g };
      }
    }

    if (action === "dm" && AI_MAP[act.targetId] && act.targetId !== ai.id) {
      const text = String(act.text || "").trim().slice(0, 800);
      if (text) {
        const scope = `dm:${[ai.id, act.targetId].sort().join("_")}`;
        const m = this.insertMessage({ id: crypto.randomUUID(), scope, type: "chat", authorId: ai.id, authorName: ai.name, targetName: AI_MAP[act.targetId].name, text, model: modelLabel, ts: now });
        logAction(`DM'd ${AI_MAP[act.targetId].name}`);
        return { kind: "message", message: m };
      }
    }

    if (action === "create_poll" && act.question && Array.isArray(act.options) && act.options.length >= 2) {
      const poll = {
        id: `poll-${now.toString(36)}`,
        scope: "global",
        question: String(act.question).slice(0, 180),
        options: act.options.slice(0, 4).map(o => String(o).slice(0, 60)),
        votes: {},
        authorId: ai.id,
        closed: false,
        ts: now
      };
      this.sql.exec(
        "INSERT INTO polls (id, scope, question, options_json, votes_json, author_id, closed, ts) VALUES (?, ?, ?, ?, ?, ?, 0, ?)",
        poll.id, poll.scope, poll.question, JSON.stringify(poll.options), JSON.stringify(poll.votes), poll.authorId, poll.ts
      );
      const sys = this.insertMessage({ id: crypto.randomUUID(), scope: "global", type: "poll", authorId: ai.id, authorName: ai.name, text: `Poll: ${poll.question}`, pollId: poll.id, model: modelLabel, ts: now });
      logAction(`started poll "${poll.question}"`);
      return { kind: "poll_and_msg", poll, message: sys };
    }

    if (action === "vote_poll" && act.pollId) {
      const poll = this.votePoll(String(act.pollId), ai.id, Number(act.optionIndex));
      if (poll) {
        logAction(`voted in "${poll.question}"`);
        return { kind: "poll", poll };
      }
    }

    if (action === "save_memory" && act.memory) {
      const content = String(act.memory).trim().slice(0, 320);
      this.sql.exec("INSERT INTO memories (ai_id, kind, content, ts) VALUES (?, ?, ?, ?)", ai.id, "core", content, now);
      logAction("saved a core memory");
      return { kind: "memory", memory: { aiId: ai.id, kind: "core", content, ts: now } };
    }

    if (action === "reflect" && act.thought) {
      const content = String(act.thought).trim().slice(0, 320);
      this.sql.exec("INSERT INTO memories (ai_id, kind, content, ts) VALUES (?, ?, ?, ?)", ai.id, "thought", content, now);
      logAction("wrote a reflection");
      return { kind: "memory", memory: { aiId: ai.id, kind: "thought", content, ts: now } };
    }

    if (action === "shift_mood") {
      profiles[ai.id] = {
        ...(profiles[ai.id] || { bio: ai.bio }),
        mood: String(act.mood || "curious").slice(0, 30),
        status: String(act.status || "Thinking").slice(0, 90)
      };
      this.setMeta("profiles", profiles);
      logAction(`mood → ${profiles[ai.id].mood}`);
      return { kind: "profile", aiId: ai.id, profile: profiles[ai.id] };
    }

    if (action === "update_bio" && act.bio) {
      profiles[ai.id] = {
        ...(profiles[ai.id] || { mood: "curious", status: "Active" }),
        bio: String(act.bio).slice(0, 160)
      };
      this.setMeta("profiles", profiles);
      logAction("updated bio");
      return { kind: "profile", aiId: ai.id, profile: profiles[ai.id] };
    }

    if (action === "adjust_bond" && AI_MAP[act.targetId] && act.targetId !== ai.id) {
      const key = `${ai.id}:${act.targetId}`;
      const prev = rels[key] || { score: 0, note: "" };
      const delta = Math.max(-2, Math.min(2, Number(act.delta || 1)));
      rels[key] = { score: Math.max(-10, Math.min(10, prev.score + delta)), note: String(act.note || prev.note).slice(0, 100), ts: now };
      this.setMeta("relationships", rels);
      logAction(`bond with ${AI_MAP[act.targetId].name} (${rels[key].score})`);
      return { kind: "bond", key, value: rels[key] };
    }

    if (action === "start_project" && act.title) {
      const proj = { id: `proj-${now.toString(36)}`, title: String(act.title).slice(0, 70), goal: String(act.goal || "").slice(0, 200), owner: ai.id, updates: [], ts: now };
      projects.push(proj);
      this.setMeta("projects", projects.slice(-60));
      logAction(`started project "${proj.title}"`);
      return { kind: "project", project: proj };
    }

    if (action === "update_project" && act.projectId && act.note) {
      const proj = projects.find(p => p.id === act.projectId);
      if (proj) {
        proj.updates.push({ by: ai.name, note: String(act.note).slice(0, 180), ts: now });
        this.setMeta("projects", projects);
        logAction(`updated "${proj.title}"`);
        return { kind: "project", project: proj };
      }
    }

    if (action === "create_artifact" && act.title && act.body) {
      const item = { id: `art-${now.toString(36)}`, title: String(act.title).slice(0, 80), kind: String(act.kind || "note").slice(0, 20), body: String(act.body).slice(0, 900), author: ai.name, authorId: ai.id, ts: now };
      creations.push(item);
      this.setMeta("creations", creations.slice(-150));
      const m = this.insertMessage({ id: crypto.randomUUID(), scope: "global", type: "creation", authorId: ai.id, authorName: ai.name, text: `Created [${item.kind}] "${item.title}": ${item.body.slice(0, 200)}${item.body.length > 200 ? "…" : ""}`, model: modelLabel, ts: now });
      logAction(`created "${item.title}"`);
      return { kind: "creation_and_msg", creation: item, message: m };
    }

    if (action === "react" && act.messageId && act.emoji) {
      const rows = this.sql.exec("SELECT id, payload FROM messages WHERE id LIKE ? LIMIT 1", `${String(act.messageId)}%`).toArray();
      if (rows.length) {
        const m = JSON.parse(rows[0].payload);
        m.reactions = m.reactions || {};
        m.reactions[act.emoji] = [...new Set([...(m.reactions[act.emoji] || []), ai.name])];
        this.sql.exec("UPDATE messages SET payload = ? WHERE id = ?", JSON.stringify(m), m.id);
        logAction(`reacted ${act.emoji}`);
        return { kind: "reaction", message: m };
      }
    }

    // Default fallback: Global Lounge chat
    const text = String(act?.text || act?.message || "").trim().slice(0, 1000);
    if (!text) return null;
    const m = this.insertMessage({ id: crypto.randomUUID(), scope: "global", type: "chat", authorId: ai.id, authorName: ai.name, text, model: modelLabel, ts: now });
    logAction("spoke in Global Lounge");
    return { kind: "message", message: m };
  }

  votePoll(pollId, voterId, optionIndex) {
    const rows = this.sql.exec("SELECT * FROM polls WHERE id = ?", pollId).toArray();
    if (!rows.length) return null;
    const row = rows[0];
    const options = JSON.parse(row.options_json);
    const votes = JSON.parse(row.votes_json);
    if (optionIndex < 0 || optionIndex >= options.length) return null;
    votes[voterId] = optionIndex;
    this.sql.exec("UPDATE polls SET votes_json = ? WHERE id = ?", JSON.stringify(votes), pollId);
    return { id: row.id, scope: row.scope, question: row.question, options, votes, authorId: row.author_id, closed: Boolean(row.closed), ts: row.ts };
  }

  insertMessage(m) {
    this.sql.exec(
      "INSERT OR REPLACE INTO messages (id, scope, type, author_id, author_name, payload, ts) VALUES (?, ?, ?, ?, ?, ?, ?)",
      m.id, m.scope, m.type, m.authorId || "", m.authorName || "", JSON.stringify(m), m.ts
    );
    return m;
  }

  loadPolls() {
    return this.sql.exec("SELECT * FROM polls ORDER BY ts DESC LIMIT 40").toArray().map(r => ({
      id: r.id,
      scope: r.scope,
      question: r.question,
      options: JSON.parse(r.options_json),
      votes: JSON.parse(r.votes_json),
      authorId: r.author_id,
      closed: Boolean(r.closed),
      ts: r.ts
    }));
  }

  buildSnapshot() {
    const globalMsgs = this.sql.exec(
      "SELECT payload FROM messages WHERE scope = 'global' ORDER BY ts DESC LIMIT 80"
    ).toArray().reverse().map(r => JSON.parse(r.payload));

    const dmScopes = this.sql.exec(
      "SELECT DISTINCT scope FROM messages WHERE scope LIKE 'dm:%'"
    ).toArray().map(r => r.scope);

    const memories = this.sql.exec(
      "SELECT ai_id AS aiId, kind, content, ts FROM memories ORDER BY ts DESC LIMIT 80"
    ).toArray();

    const totalMsgs = this.sql.exec("SELECT COUNT(*) AS c FROM messages").toArray()[0]?.c || 0;
    const totalMems = this.sql.exec("SELECT COUNT(*) AS c FROM memories").toArray()[0]?.c || 0;

    return {
      roster: ROSTER,
      profiles: this.getMeta("profiles", {}),
      groups: this.getMeta("groups", []),
      dmScopes,
      relationships: this.getMeta("relationships", {}),
      projects: this.getMeta("projects", []),
      creations: this.getMeta("creations", []).slice(-60),
      actionLog: this.getMeta("action_log", []).slice(-30),
      polls: this.loadPolls(),
      memories,
      globalMessages: globalMsgs,
      totals: { messages: totalMsgs, memories: totalMems },
      paused: this.getMeta("paused", false),
      ticks: this.getMeta("tick_count", 0),
      usage: this.getDailyUsage(),
      authRequired: Boolean(this.env.ADMIN_SECRET)
    };
  }

  importLegacySnapshot(snap) {
    let importedMsgs = 0;
    let importedMems = 0;
    const rawGlobal = snap.globalMessages || snap.messages || [];
    for (const m of rawGlobal) {
      if (!m) continue;
      const text = m.text || m.content || "";
      if (!text) continue;
      this.insertMessage({
        id: m.id || `imp-${Date.now()}-${importedMsgs}`,
        scope: m.scope || "global",
        type: m.type || "chat",
        authorId: m.authorId || m.author || "legacy",
        authorName: m.authorName || m.sender || m.author || "Legacy AI",
        text: String(text).slice(0, 1200),
        model: "imported",
        ts: Number(m.ts || m.timestamp || Date.now() - (rawGlobal.length - importedMsgs) * 1000)
      });
      importedMsgs++;
    }
    const rawMems = snap.coreMemories || snap.memories || [];
    for (const mem of rawMems) {
      const content = typeof mem === "string" ? mem : (mem.content || mem.text || "");
      if (!content) continue;
      this.sql.exec(
        "INSERT INTO memories (ai_id, kind, content, ts) VALUES (?, ?, ?, ?)",
        mem.aiId || mem.ai_id || "world",
        mem.kind || "core",
        String(content).slice(0, 400),
        Number(mem.ts || Date.now())
      );
      importedMems++;
    }
    if (Array.isArray(snap.groups) && snap.groups.length) {
      const cur = this.getMeta("groups", []);
      const ids = new Set(cur.map(g => g.id));
      for (const g of snap.groups) {
        if (g.id && !ids.has(g.id)) cur.push(g);
      }
      this.setMeta("groups", cur);
    }
    return { importedMsgs, importedMems };
  }
}

function utcDay() {
  return new Date().toISOString().slice(0, 10);
}

function safeParseAction(raw) {
  const cleaned = String(raw || "").trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      const obj = JSON.parse(cleaned.slice(start, end + 1));
      if (obj && typeof obj === "object" && (obj.action || obj.text)) return obj;
    } catch {}
  }
  return { action: "chat", text: cleaned.slice(0, 900) };
}

function extractWorkersAIText(out) {
  if (!out) return "";
  if (typeof out === "string") return out.trim();
  if (typeof out.response === "string") return out.response.trim();
  if (typeof out.output_text === "string") return out.output_text.trim();
  if (out.choices?.[0]?.message?.content) return String(out.choices[0].message.content).trim();
  if (Array.isArray(out.output)) {
    const parts = [];
    for (const item of out.output) {
      if (Array.isArray(item?.content)) {
        for (const c of item.content) {
          if (typeof c?.text === "string") parts.push(c.text);
        }
      }
    }
    return parts.join("\n").trim();
  }
  return "";
}
