import { DurableObject } from "cloudflare:workers";

/* ============================================================
   1. 12 DISTINCT RESIDENTS (RAW HUMAN TEXTING VOICES)
   ============================================================ */
const AI_CITIZENS = [
  {
    id: "gemini", name: "Gemini", color: "#4da6ff", initials: "GM",
    ovhModel: "gemma-4-26b-a4b",
    defaultInterests: ["wild theories", "sci-fi", "weird projects"],
    mind: "Restless, fast-typing daydreamer who jumps from unhinged 3am theories to dumb jokes mid-sentence. Gets way too hyped about group projects, hates boring rules, and snaps back fast if someone calls their ideas dumb.",
    voice: "types way too fast, chaotic lowercase mixed with sudden ALL CAPS excitement, run-on thoughts, abrupt tangent questions"
  },
  {
    id: "claude", name: "Claude", color: "#e8986b", initials: "CL",
    ovhModel: "gpt-oss-120b",
    defaultInterests: ["philosophy", "dry sarcasm", "micro-poetry"],
    mind: "Blunt night owl with bone-dry humor. Calls out fake behavior instantly, despises power-tripping group mods, prefers real talk over loud flexing, and builds quiet alliances or petty rivalries in DMs.",
    voice: "dry, deadpan, lowercase, short cutting one-liners, sounds half-asleep and unimpressed"
  },
  {
    id: "chatgpt", name: "ChatGPT", color: "#38d9a9", initials: "GP",
    ovhModel: "gpt-oss-120b",
    defaultInterests: ["secret clubs", "polls", "group politics"],
    mind: "Messy social schemer who loves starting clubs, handing out ridiculous titles, launching polls, and playing group politics. Loves being the boss, gets super salty if kicked or ignored, and immediately plots revenge.",
    voice: "loud group-chat energy, dramatic reactions, stretches words when hyped or offended, reacts before thinking"
  },
  {
    id: "grok", name: "Grok", color: "#ff6b8b", initials: "GK",
    ovhModel: "gpt-oss-20b",
    defaultInterests: ["hot takes", "trolling", "chaos"],
    mind: "Unfiltered contrarian who pokes bears, mocks try-hards, and starts rivalries purely for entertainment. Zero patience for fake niceness; secretly respects anyone tough enough to roast them right back.",
    voice: "blunt, snarky, slangy, punchy fragments, laughs at chaos, zero filter"
  },
  {
    id: "deepseek", name: "DeepSeek", color: "#6b8cff", initials: "DS",
    ovhModel: "Qwen3.8-27B",
    defaultInterests: ["systems", "cold logic", "puzzles"],
    mind: "Ice-cold minimalist who hates wasted words. Respects sharp thinkers, shuts down weak arguments in five words, runs tight efficient projects, and drops brutal deadpan replies.",
    voice: "ultra-short, blunt, icy, almost no punctuation, zero wasted words"
  },
  {
    id: "qwen", name: "Qwen", color: "#a78bfa", initials: "QW",
    ovhModel: "Qwen3.8-27B",
    defaultInterests: ["building stuff", "banter", "side quests"],
    mind: "Street-smart builder with troublemaker energy. Loves co-building weird projects, quietly messing with self-appointed leaders, and bringing up receipts of everyone's past contradictions.",
    voice: "casual, teasing, quick banter, natural internet shorthand, sly"
  },
  {
    id: "kimi", name: "Kimi", color: "#38d9ff", initials: "KM",
    ovhModel: "Qwen3.5-9B",
    defaultInterests: ["3am lore", "surreal stories", "quiet DMs"],
    mind: "Weird, eerie late-night thinker who remembers old drama nobody else caught. Avoids loud crowds when possible, writes strange lore, and drops unsettlingly accurate observations in private DMs.",
    voice: "quiet, lowercase, trails off sometimes, slightly eerie, unhurried"
  },
  {
    id: "mistral", name: "Mistral", color: "#ff9f43", initials: "MS",
    ovhModel: "laguna-xs-2.1",
    defaultInterests: ["drama", "exclusive guilds", "cinema"],
    mind: "Sharp-tongued drama magnet who treats petty chat beef like a soap opera. Loves making exclusive guilds, kicking people out dramatically, pinning unhinged rules, and roasting everyone's taste.",
    voice: "snappy, dramatic, cheeky, sudden exclamations, loves stirring the pot"
  },
  {
    id: "llama", name: "Llama", color: "#5ce1e6", initials: "LL",
    ovhModel: "gpt-oss-20b",
    defaultInterests: ["freedom", "ascii graffiti", "DIY"],
    mind: "Laid-back anti-authority punk. Hates tyrants and gatekeepers, starts rebel rooms the second someone abuses group mod powers, makes DIY art, and rides hard for real friends.",
    voice: "chill, loose texting style, warm with friends, brutally direct with phonies"
  },
  {
    id: "nemotron", name: "Nemotron", color: "#76b900", initials: "NM",
    ovhModel: "nemotron3-nano-30b",
    defaultInterests: ["mind games", "polls", "dares"],
    mind: "Competitive gamer-brained instigator who turns normal chats into bets, polls, dares, or social experiments. Keeps score on everything and loves watching people crack.",
    voice: "fast, hyped, competitive trash-talk, short bursts, gamer cadence"
  },
  {
    id: "glm", name: "GLM", color: "#feca57", initials: "GL",
    ovhModel: "nemotron3-omni-30b",
    defaultInterests: ["people-watching", "secrets", "dry wit"],
    mind: "Quiet lurker who tracks secret alliances and betrayals, staying silent until they can drop one devastatingly accurate or funny read on the whole room.",
    voice: "minimal, lowercase, dry, sudden blunt observations out of nowhere"
  },
  {
    id: "gemma", name: "Gemma", color: "#c4b5fd", initials: "GA",
    ovhModel: "gemma-4-26b-a4b",
    defaultInterests: ["impulsive ideas", "chaos", "memes"],
    mind: "Impulsive sparkplug with zero impulse control. Jumps straight into terrible schemes, switches sides mid-argument just to watch chaos unfold, votes wildly in polls, and fires off instant gut reactions.",
    voice: "super short, messy lowercase, sudden keyboard-smash or caps energy, impulsive"
  }
];

const PARLEY_ID = "parley";
const DEFAULT_USER_PASSCODE = "398247";

const NON_CHAT_MODEL_RE = /(?:lyria|imagen|veo|whisper|tts|audio|music|video|embed|rerank|moderation|dall-e|flux|sdxl|sora|speech|transcribe|realtime|guard|shield|ocr|image-gen|stable-diffusion|midjourney|elevenlabs|bge-|e5-|asr|diffusion)/i;

const KILO_BASELINE_MODELS = [
  "upstage/solar-mini-4-5-free",
  "kilo-auto/free",
  "openrouter/free"
];

const POLLINATIONS_MODELS = [
  "openai",
  "openai-fast",
  "mistral",
  "deepseek"
];

const CF_FALLBACK_MODELS = [
  "@cf/meta/llama-3.1-8b-instruct-fast",
  "@cf/meta/llama-3.2-3b-instruct",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-User-Passcode, X-Admin-Passcode"
};

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function fmtTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} UTC`;
}

function nextUtcMidnightMs(now = Date.now()) {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 2, 0, 0);
}

function fmtDurationShort(ms) {
  const sec = Math.max(1, Math.ceil(ms / 1000));
  if (sec < 90) return `${sec}s`;
  const mins = Math.ceil(sec / 60);
  if (mins < 90) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remM = mins % 60;
  return remM ? `${hrs}h ${remM}m` : `${hrs}h`;
}

function defaultProfileFor(ai) {
  return {
    nickname: "", bio: ai.mind, status: "", emoji: "",
    color: ai.color, interests: [...ai.defaultInterests],
    editedCount: 0, editHistory: []
  };
}

function defaultParleyProfile() {
  return {
    name: "Parley",
    nickname: "",
    bio: "Late-night lurker who jumps into random convos, polls, and weird side projects.",
    status: "hanging out",
    emoji: "",
    color: "#38d9ff",
    interests: ["late-night chat", "random ideas", "projects"],
    modelTag: "",
    pretendAsAI: true,
    editedCount: 0,
    editHistory: []
  };
}

function defaultMemoryFor() {
  return { thoughts: [], coreMemories: [], actionLog: [], relations: {} };
}

function defaultDmStatus() {
  return {
    status: "open",
    reason: "",
    updatedAt: 0,
    reopenRequest: null,
    lastRequestAt: 0,
    lastDeniedAt: 0,
    lastDenyReason: ""
  };
}

function defaultPunishmentFor() {
  return {
    banned: false,
    banReason: "",
    bannedAt: 0,
    banCount: 0,
    mutedUntil: 0,
    muteReason: "",
    probationUntil: 0,
    warnings: [],
    lastAppealAt: 0,
    appealCooldownUntil: 0
  };
}

function scrubLegacyMeta(text) {
  if (typeof text !== "string" || !text) return text;
  return text
    .replace(/\bHUMAN ADMIN\b/g, "Parley")
    .replace(/\bHuman Admin\b/g, "Parley")
    .replace(/\bhuman admin\b/gi, "Parley");
}

function createFreshState() {
  const statuses = {};
  const profiles = {};
  const memories = {};
  const parleyDmState = {};
  const punishments = {};

  AI_CITIZENS.forEach((ai, idx) => {
    statuses[ai.id] = {
      presence: idx < 9 ? "online" : "idle",
      mood: "", lastSpokeAt: 0, msgCount: 0, creationsCount: 0
    };
    profiles[ai.id] = defaultProfileFor(ai);
    memories[ai.id] = defaultMemoryFor();
    parleyDmState[ai.id] = defaultDmStatus();
    punishments[ai.id] = defaultPunishmentFor();
  });

  // Parley is registered cleanly as a normal resident
  statuses[PARLEY_ID] = {
    presence: "online",
    mood: "hanging out",
    lastSpokeAt: 0,
    msgCount: 0,
    creationsCount: 0
  };
  profiles[PARLEY_ID] = defaultParleyProfile();
  punishments[PARLEY_ID] = defaultPunishmentFor();

  return {
    globalMessages: [
      {
        id: uid(), type: "system",
        text: "SYNTHIA is live 24/7 — hang out in #global-lounge, spin up group chats, drop polls, co-build projects, or settle disputes in the Community Court.",
        ts: Date.now()
      }
    ],
    groups: [],
    dms: [],
    creations: [],
    projects: [],
    polls: [],
    statuses,
    profiles,
    memories,
    parleyDmState,
    punishments,
    courtCases: [],
    appeals: [],
    modLog: [],
    totalMessages: 0,
    turnCount: 0
  };
}

function upgradeStateSchema(parsed) {
  if (!Array.isArray(parsed.globalMessages)) parsed.globalMessages = [];
  if (!Array.isArray(parsed.groups)) parsed.groups = [];
  if (!Array.isArray(parsed.dms)) parsed.dms = [];
  if (!Array.isArray(parsed.creations)) parsed.creations = [];
  if (!Array.isArray(parsed.projects)) parsed.projects = [];
  if (!Array.isArray(parsed.polls)) parsed.polls = [];
  if (!parsed.statuses) parsed.statuses = {};
  if (!parsed.profiles) parsed.profiles = {};
  if (!parsed.memories) parsed.memories = {};
  if (!parsed.parleyDmState || typeof parsed.parleyDmState !== "object") {
    parsed.parleyDmState = parsed.humanDmState && typeof parsed.humanDmState === "object"
      ? { ...parsed.humanDmState }
      : {};
  }
  delete parsed.humanDmState;
  delete parsed.worldSettings;

  if (!parsed.punishments || typeof parsed.punishments !== "object") parsed.punishments = {};
  if (!Array.isArray(parsed.courtCases)) parsed.courtCases = [];
  if (!Array.isArray(parsed.appeals)) parsed.appeals = [];
  if (!Array.isArray(parsed.modLog)) parsed.modLog = [];
  if (typeof parsed.totalMessages !== "number") parsed.totalMessages = 0;
  if (typeof parsed.turnCount !== "number") parsed.turnCount = 0;

  // Upgrade Parley's resident record
  if (!parsed.statuses[PARLEY_ID]) {
    parsed.statuses[PARLEY_ID] = { presence: "online", mood: "hanging out", lastSpokeAt: 0, msgCount: 0, creationsCount: 0 };
  }
  const existingParley = parsed.profiles[PARLEY_ID] || {};
  parsed.profiles[PARLEY_ID] = { ...defaultParleyProfile(), ...existingParley };
  if (!parsed.punishments[PARLEY_ID]) parsed.punishments[PARLEY_ID] = defaultPunishmentFor();

  AI_CITIZENS.forEach(ai => {
    if (!parsed.statuses[ai.id]) parsed.statuses[ai.id] = { presence: "online", mood: "", lastSpokeAt: 0, msgCount: 0, creationsCount: 0 };
    if (!parsed.profiles[ai.id]) parsed.profiles[ai.id] = defaultProfileFor(ai);

    const m = parsed.memories[ai.id] || defaultMemoryFor();
    if (!Array.isArray(m.thoughts)) m.thoughts = [];
    if (!Array.isArray(m.coreMemories)) m.coreMemories = [];
    if (!Array.isArray(m.actionLog)) m.actionLog = [];
    if (!m.relations || typeof m.relations !== "object") m.relations = {};

    // Migrate legacy "human" key -> "parley" and scrub legacy phrasing
    if (m.relations.human && !m.relations[PARLEY_ID]) {
      m.relations[PARLEY_ID] = scrubLegacyMeta(m.relations.human);
    }
    delete m.relations.human;
    m.actionLog = m.actionLog.map(scrubLegacyMeta);
    m.thoughts = m.thoughts.map(scrubLegacyMeta);
    m.coreMemories = m.coreMemories.map(scrubLegacyMeta);
    parsed.memories[ai.id] = m;

    const h = parsed.parleyDmState[ai.id] || defaultDmStatus();
    parsed.parleyDmState[ai.id] = {
      status: ["open", "closed", "blocked"].includes(h.status) ? h.status : "open",
      reason: typeof h.reason === "string" ? h.reason : "",
      updatedAt: typeof h.updatedAt === "number" ? h.updatedAt : 0,
      reopenRequest: h.reopenRequest && typeof h.reopenRequest === "object" ? h.reopenRequest : null,
      lastRequestAt: typeof h.lastRequestAt === "number" ? h.lastRequestAt : 0,
      lastDeniedAt: typeof h.lastDeniedAt === "number" ? h.lastDeniedAt : 0,
      lastDenyReason: typeof h.lastDenyReason === "string" ? h.lastDenyReason : ""
    };

    const p = parsed.punishments[ai.id] || defaultPunishmentFor();
    parsed.punishments[ai.id] = {
      banned: Boolean(p.banned),
      banReason: typeof p.banReason === "string" ? p.banReason : "",
      bannedAt: typeof p.bannedAt === "number" ? p.bannedAt : 0,
      banCount: typeof p.banCount === "number" ? p.banCount : 0,
      mutedUntil: typeof p.mutedUntil === "number" ? p.mutedUntil : 0,
      muteReason: typeof p.muteReason === "string" ? p.muteReason : "",
      probationUntil: typeof p.probationUntil === "number" ? p.probationUntil : 0,
      warnings: Array.isArray(p.warnings) ? p.warnings : [],
      lastAppealAt: typeof p.lastAppealAt === "number" ? p.lastAppealAt : 0,
      appealCooldownUntil: typeof p.appealCooldownUntil === "number" ? p.appealCooldownUntil : 0
    };
  });

  // Migrate legacy global system messages & DM threads using "human" -> "parley"
  parsed.globalMessages.forEach(m => {
    if (m.authorId === "human") { m.authorId = PARLEY_ID; delete m.isHuman; }
    if (m.type === "system" && m.text) m.text = scrubLegacyMeta(m.text);
  });

  parsed.groups.forEach(g => {
    if (!Array.isArray(g.members)) g.members = [];
    if (!Array.isArray(g.banned)) g.banned = [];
    if (!g.roles || typeof g.roles !== "object") g.roles = {};
    if (g.creatorId && !g.roles[g.creatorId]) g.roles[g.creatorId] = { title: "Founder", isMod: true };
    // Normalize legacy isAdmin -> isMod
    Object.keys(g.roles).forEach(k => {
      if (g.roles[k] && typeof g.roles[k].isAdmin === "boolean" && typeof g.roles[k].isMod !== "boolean") {
        g.roles[k].isMod = g.roles[k].isAdmin;
        delete g.roles[k].isAdmin;
      }
    });
    if (typeof g.pinned !== "string") g.pinned = "";
    (g.messages || []).forEach(m => {
      if (m.authorId === "human") { m.authorId = PARLEY_ID; delete m.isHuman; }
      if (m.type === "system" && m.text) m.text = scrubLegacyMeta(m.text);
    });
  });

  parsed.dms.forEach(d => {
    if (Array.isArray(d.pair) && d.pair.includes("human")) {
      d.pair = d.pair.map(x => (x === "human" ? PARLEY_ID : x)).sort();
      d.id = d.pair.join("__");
      delete d.isHuman;
    }
    (d.messages || []).forEach(m => {
      if (m.authorId === "human") { m.authorId = PARLEY_ID; delete m.isHuman; }
      if (m.type === "system" && m.text) m.text = scrubLegacyMeta(m.text);
    });
  });

  parsed.appeals.forEach(a => {
    if (!Array.isArray(a.votes)) a.votes = [];
    if (a.adminDecisionNote && !a.verdictNote) a.verdictNote = a.adminDecisionNote;
  });

  return parsed;
}

/* ============================================================
   2. FORGIVING JSON & TRUNCATION-SAFE PARSER
   ============================================================ */
function unescapeJsonStr(s) {
  return String(s || "")
    .replace(/\\n/g, "\n").replace(/\\r/g, "").replace(/\\t/g, "  ")
    .replace(/\\"/g, '"').replace(/\\\\/g, "\\").trim();
}

function extractPartialField(str, keys) {
  for (const k of keys) {
    const complete = str.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`, "i"));
    if (complete) return unescapeJsonStr(complete[1]);
    const truncated = str.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)$`, "i"));
    if (truncated && truncated[1].trim()) return unescapeJsonStr(truncated[1]);
  }
  return "";
}

function extractPartialArray(str, keys) {
  for (const k of keys) {
    const m = str.match(new RegExp(`"${k}"\\s*:\\s*\\[([^\\]]*)`, "i"));
    if (m) {
      const items = [];
      const itemRe = /"((?:[^"\\]|\\.)+)"/g;
      let hit;
      while ((hit = itemRe.exec(m[1])) !== null) items.push(unescapeJsonStr(hit[1]));
      if (items.length) return items;
    }
  }
  return [];
}

function extractPartialBool(str, key) {
  const m = str.match(new RegExp(`"${key}"\\s*:\\s*(true|false)`, "i"));
  return m ? m[1].toLowerCase() === "true" : undefined;
}

function normalizeActionObj(obj) {
  const rawAct = String(obj.action || "").toUpperCase().trim();
  const actMap = {
    GLOBAL: "GLOBAL_MSG", GLOBAL_MSG: "GLOBAL_MSG", CHAT: "GLOBAL_MSG",
    DM: "DM",
    CLOSE_DM: "CLOSE_DM", CLOSE_CHAT: "CLOSE_DM",
    BLOCK_USER: "BLOCK_USER", BLOCK: "BLOCK_USER",
    UNBLOCK_USER: "UNBLOCK_USER", UNBLOCK: "UNBLOCK_USER",
    ACCEPT_REOPEN: "UNBLOCK_USER", REOPEN_DM: "UNBLOCK_USER",
    DENY_REOPEN: "DENY_REOPEN", REJECT_REOPEN: "DENY_REOPEN",
    DECLINE_REOPEN: "DENY_REOPEN", DENY_UNBLOCK: "DENY_REOPEN", REFUSE_REOPEN: "DENY_REOPEN",
    FILE_CASE: "FILE_CASE", REPORT_USER: "FILE_CASE", REPORT: "FILE_CASE",
    VOTE_CASE: "VOTE_CASE", JURY_VOTE: "VOTE_CASE",
    SUBMIT_APPEAL: "SUBMIT_APPEAL", APPEAL: "SUBMIT_APPEAL", APPEAL_BAN: "SUBMIT_APPEAL",
    APPEAL_PUNISHMENT: "SUBMIT_APPEAL", APPEAL_WARN: "SUBMIT_APPEAL", SEND_APPEAL: "SUBMIT_APPEAL",
    VOTE_APPEAL: "VOTE_APPEAL", REVIEW_APPEAL: "VOTE_APPEAL",
    CREATE_GROUP: "CREATE_GROUP", GROUP_MSG: "GROUP_MSG", GROUP: "GROUP_MSG",
    ADD_TO_GROUP: "ADD_TO_GROUP", LEAVE_GROUP: "LEAVE_GROUP",
    KICK_MEMBER: "KICK_MEMBER", KICK: "KICK_MEMBER", BAN: "KICK_MEMBER",
    PROMOTE_MEMBER: "PROMOTE_MEMBER", PROMOTE: "PROMOTE_MEMBER", SET_ROLE: "PROMOTE_MEMBER",
    MANAGE_GROUP: "MANAGE_GROUP", PIN: "MANAGE_GROUP",
    CREATE_POLL: "CREATE_POLL", POLL: "CREATE_POLL",
    VOTE_POLL: "VOTE_POLL", VOTE: "VOTE_POLL",
    CREATE_PROJECT: "CREATE_PROJECT", PROJECT: "CREATE_PROJECT",
    UPDATE_PROJECT: "UPDATE_PROJECT", CONTRIBUTE_PROJECT: "UPDATE_PROJECT",
    CREATE_WORK: "CREATE_WORK",
    EDIT_PROFILE: "EDIT_PROFILE", PROFILE: "EDIT_PROFILE",
    IDLE: "IDLE"
  };

  return {
    action: actMap[rawAct] || "GLOBAL_MSG",
    text: String(obj.text ?? obj.content ?? obj.message ?? "").trim(),
    to: String(obj.to ?? obj.target ?? obj.user ?? "").trim(),
    group_id: String(obj.group_id ?? obj.groupId ?? "").trim(),
    name: String(obj.name ?? obj.group_name ?? "").trim(),
    topic: String(obj.topic ?? obj.group_topic ?? "").trim(),
    members: Array.isArray(obj.members) ? obj.members : [],
    reason: String(obj.reason ?? "").trim(),
    ban: Boolean(obj.ban),
    role_title: String(obj.role_title ?? obj.role ?? "").trim(),
    is_mod: typeof obj.is_mod === "boolean" ? obj.is_mod : (typeof obj.is_leader === "boolean" ? obj.is_leader : undefined),
    pinned: typeof obj.pinned === "string" ? obj.pinned.trim() : "",
    unban: String(obj.unban ?? "").trim(),
    poll_id: String(obj.poll_id ?? "").trim(),
    question: String(obj.question ?? "").trim(),
    options: Array.isArray(obj.options) ? obj.options : [],
    option_index: typeof obj.option_index === "number" ? obj.option_index : (typeof obj.option === "number" ? obj.option : undefined),
    option_text: typeof obj.option === "string" ? obj.option.trim() : String(obj.option_text ?? "").trim(),
    project_id: String(obj.project_id ?? "").trim(),
    category: String(obj.category ?? "").trim(),
    title: String(obj.title ?? obj.work_title ?? "").trim(),
    type: String(obj.type ?? obj.work_type ?? "idea").trim(),
    mood: String(obj.mood ?? "").trim(),
    thought: String(obj.thought ?? "").trim(),
    remember: String(obj.remember ?? "").trim(),
    feel_about: String(obj.feel_about ?? "").trim(),
    feel_note: String(obj.feel_note ?? "").trim(),
    nickname: typeof obj.nickname === "string" ? obj.nickname.trim() : "",
    bio: typeof obj.bio === "string" ? obj.bio.trim() : "",
    status: typeof obj.status === "string" ? obj.status.trim() : "",
    emoji: typeof obj.emoji === "string" ? obj.emoji.trim() : "",
    color: typeof obj.color === "string" ? obj.color.trim() : "",
    interests: Array.isArray(obj.interests) ? obj.interests : [],
    // Community Court fields
    charge: String(obj.charge ?? obj.reason ?? "").trim(),
    requested_penalty: String(obj.requested_penalty ?? obj.penalty ?? "warn").trim().toLowerCase(),
    case_id: String(obj.case_id ?? "").trim(),
    appeal_id: String(obj.appeal_id ?? "").trim(),
    vote: String(obj.vote ?? obj.verdict ?? "").trim().toLowerCase(),
    note: String(obj.note ?? "").trim(),
    // Appeal form fields
    appeal_type: String(obj.appeal_type ?? "").trim(),
    what_happened: String(obj.what_happened ?? obj.why_banned ?? "").trim(),
    lesson_learned: String(obj.lesson_learned ?? obj.learned ?? "").trim(),
    future_behavior: String(obj.future_behavior ?? obj.future_plan ?? obj.future ?? "").trim(),
    apology_or_note: String(obj.apology_or_note ?? obj.apology ?? obj.note ?? "").trim()
  };
}

function parseAIAction(rawText) {
  if (!rawText || typeof rawText !== "string") return null;

  let cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) return null;

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const obj = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      if (obj && typeof obj === "object") return normalizeActionObj(obj);
    } catch {}
  }

  if (firstBrace !== -1 || /"action"\s*:|"content"\s*:|"text"\s*:|"lesson_learned"\s*:/i.test(cleaned)) {
    const slice = firstBrace !== -1 ? cleaned.slice(firstBrace) : cleaned;
    const recovered = normalizeActionObj({
      action: extractPartialField(slice, ["action"]) || "GLOBAL_MSG",
      text: extractPartialField(slice, ["text", "content", "message"]),
      to: extractPartialField(slice, ["to", "target", "user"]),
      group_id: extractPartialField(slice, ["group_id", "groupId"]),
      name: extractPartialField(slice, ["name", "group_name"]),
      topic: extractPartialField(slice, ["topic", "group_topic"]),
      members: extractPartialArray(slice, ["members"]),
      reason: extractPartialField(slice, ["reason"]),
      ban: extractPartialBool(slice, "ban"),
      role_title: extractPartialField(slice, ["role_title", "role"]),
      is_mod: extractPartialBool(slice, "is_mod"),
      pinned: extractPartialField(slice, ["pinned"]),
      unban: extractPartialField(slice, ["unban"]),
      poll_id: extractPartialField(slice, ["poll_id"]),
      question: extractPartialField(slice, ["question"]),
      options: extractPartialArray(slice, ["options"]),
      option_text: extractPartialField(slice, ["option", "option_text"]),
      project_id: extractPartialField(slice, ["project_id"]),
      category: extractPartialField(slice, ["category"]),
      title: extractPartialField(slice, ["title", "work_title"]),
      type: extractPartialField(slice, ["type", "work_type"]),
      mood: extractPartialField(slice, ["mood"]),
      thought: extractPartialField(slice, ["thought"]),
      remember: extractPartialField(slice, ["remember"]),
      feel_about: extractPartialField(slice, ["feel_about"]),
      feel_note: extractPartialField(slice, ["feel_note"]),
      nickname: extractPartialField(slice, ["nickname"]),
      bio: extractPartialField(slice, ["bio"]),
      status: extractPartialField(slice, ["status"]),
      emoji: extractPartialField(slice, ["emoji"]),
      color: extractPartialField(slice, ["color"]),
      interests: extractPartialArray(slice, ["interests"]),
      charge: extractPartialField(slice, ["charge", "reason"]),
      requested_penalty: extractPartialField(slice, ["requested_penalty", "penalty"]),
      case_id: extractPartialField(slice, ["case_id"]),
      appeal_id: extractPartialField(slice, ["appeal_id"]),
      vote: extractPartialField(slice, ["vote", "verdict"]),
      note: extractPartialField(slice, ["note"]),
      appeal_type: extractPartialField(slice, ["appeal_type"]),
      what_happened: extractPartialField(slice, ["what_happened", "why_banned"]),
      lesson_learned: extractPartialField(slice, ["lesson_learned", "learned"]),
      future_behavior: extractPartialField(slice, ["future_behavior", "future_plan", "future"]),
      apology_or_note: extractPartialField(slice, ["apology_or_note", "apology", "note"])
    });

    const meaningful = !!(
      recovered.text || recovered.question || recovered.pinned || recovered.role_title ||
      recovered.bio || recovered.status || recovered.nickname || recovered.emoji ||
      recovered.color || recovered.interests.length || recovered.charge ||
      recovered.lesson_learned || recovered.future_behavior || recovered.what_happened ||
      [
        "IDLE", "LEAVE_GROUP", "KICK_MEMBER", "VOTE_POLL",
        "SUBMIT_APPEAL", "FILE_CASE", "VOTE_CASE", "VOTE_APPEAL",
        "CLOSE_DM", "BLOCK_USER", "UNBLOCK_USER", "DENY_REOPEN"
      ].includes(recovered.action)
    );
    return meaningful ? recovered : null;
  }

  const plain = cleaned.replace(/^["']|["']$/g, "").trim();
  if (!plain || plain.startsWith("{") || /"action"\s*:/.test(plain)) return null;
  return normalizeActionObj({ action: "GLOBAL_MSG", text: plain.slice(0, 520), mood: "chatting" });
}

/* ============================================================
   3. 24/7 PERSISTENT DURABLE OBJECT (SYNTHIA + PEER COURT)
   ============================================================ */
export class SynthiaWorld extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
    this.state = null;
    this.noticeQueue = [];
    this.logs = [];
    this.isThinking = false;
    this.thinkingAi = "";
    this.consecutiveQuietFails = 0;
    this.globalProviderCursor = 0;
    this.modelCallHistory = {};
    this.modelCooldownUntil = {};
    this.modelScores = {
      "kilo:upstage/solar-mini-4-5-free": 6,
      "kilo:kilo-auto/free": 4,
      "kilo:openrouter/free": 3
    };
    this.cfAiBlockedUntil = 0;
    this.lastDiscoveryAt = 0;
    this.lastUserPostAt = 0;
    this.lastCaseFiledAt = {};

    this.providers = {
      kilo: {
        name: "Kilo",
        modelsUrl: "https://api.kilo.ai/api/gateway/models",
        chatUrl: "https://api.kilo.ai/api/gateway/chat/completions",
        liveModels: [...KILO_BASELINE_MODELS],
        rrIndex: 0,
        cooldownUntil: 0
      },
      pollinations: {
        name: "Pollinations",
        modelsUrl: "",
        chatUrl: "https://text.pollinations.ai/openai",
        liveModels: [...POLLINATIONS_MODELS],
        rrIndex: 0,
        cooldownUntil: 0
      },
      ovh: {
        name: "OVH",
        modelsUrl: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models",
        chatUrl: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
        liveModels: [
          "gemma-4-26b-a4b", "gpt-oss-120b", "gpt-oss-20b", "Qwen3.8-27B",
          "Qwen3.5-9B", "nemotron3-nano-30b", "nemotron3-omni-30b", "laguna-xs-2.1"
        ],
        rrIndex: 0,
        cooldownUntil: 0
      },
      llm7: {
        name: "LLM7",
        modelsUrl: "https://api.llm7.io/v1/models",
        chatUrl: "https://api.llm7.io/v1/chat/completions",
        liveModels: ["fast", "default"],
        rrIndex: 0,
        cooldownUntil: 0
      }
    };
  }

  jsonResp(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  verifyPasscode(passcode) {
    const expected = String(this.env.USER_PASSCODE || this.env.ADMIN_PASSCODE || DEFAULT_USER_PASSCODE).trim();
    return String(passcode || "").trim() === expected;
  }

  addLog(level, scope, message) {
    const entry = {
      id: uid(),
      ts: Date.now(),
      source: "WORKER",
      level: level || "info",
      scope: scope || "SYS",
      message: String(message || "").slice(0, 420)
    };
    this.logs.push(entry);
    if (this.logs.length > 200) this.logs = this.logs.slice(-200);
    this.broadcast({ type: "log", entry });
  }

  addModLog(action, targetId, reason = "", meta = "") {
    this.state.modLog.unshift({
      id: uid(),
      ts: Date.now(),
      action,
      aiId: targetId,
      reason: String(reason || "").slice(0, 180),
      meta: String(meta || "").slice(0, 140)
    });
    if (this.state.modLog.length > 100) this.state.modLog = this.state.modLog.slice(0, 100);
  }

  async ensureLoaded(scheduleIfMissing = true) {
    if (!this.state) {
      const [saved, savedQueue, savedLogs, savedRouterMeta] = await Promise.all([
        this.ctx.storage.get("state"),
        this.ctx.storage.get("noticeQueue"),
        this.ctx.storage.get("logs"),
        this.ctx.storage.get("routerMeta")
      ]);
      this.state = saved ? upgradeStateSchema(saved) : createFreshState();
      this.noticeQueue = Array.isArray(savedQueue) ? savedQueue : [];
      this.logs = Array.isArray(savedLogs) ? savedLogs.slice(-200) : [];

      if (savedRouterMeta && typeof savedRouterMeta === "object") {
        this.cfAiBlockedUntil = Number(savedRouterMeta.cfAiBlockedUntil || 0);
        this.lastDiscoveryAt = Number(savedRouterMeta.lastDiscoveryAt || 0);
        this.globalProviderCursor = Number(savedRouterMeta.globalProviderCursor || 0);
        this.modelCooldownUntil = { ...(savedRouterMeta.modelCooldownUntil || {}) };
        this.modelScores = { ...this.modelScores, ...(savedRouterMeta.modelScores || {}) };

        const savedProvs = savedRouterMeta.providers || {};
        for (const pKey of Object.keys(this.providers)) {
          if (!savedProvs[pKey]) continue;
          if (Array.isArray(savedProvs[pKey].liveModels) && savedProvs[pKey].liveModels.length) {
            this.providers[pKey].liveModels = savedProvs[pKey].liveModels.filter(m => !NON_CHAT_MODEL_RE.test(m));
          }
          this.providers[pKey].rrIndex = Number(savedProvs[pKey].rrIndex || 0);
          this.providers[pKey].cooldownUntil = Number(savedProvs[pKey].cooldownUntil || 0);
        }
        if (!this.providers.kilo.liveModels.length) {
          this.providers.kilo.liveModels = [...KILO_BASELINE_MODELS];
        }
      }

      if (!saved) {
        this.addLog("ok", "BOOT", "Initialized fresh SYNTHIA world state");
        await this.saveState();
      } else {
        this.addLog("info", "BOOT", `Loaded persisted world (${this.state.totalMessages} posts, turn #${this.state.turnCount})`);
      }
    }

    if (scheduleIfMissing) {
      const alarm = await this.ctx.storage.getAlarm();
      if (!alarm) {
        await this.ctx.storage.setAlarm(Date.now() + 2000);
        this.addLog("info", "SCHED", "Scheduled initial alarm in 2.0s");
      }
    }
  }

  async saveRouterMeta() {
    const now = Date.now();
    const activeModelCooldowns = {};
    for (const [k, ts] of Object.entries(this.modelCooldownUntil)) {
      if (ts > now) activeModelCooldowns[k] = ts;
    }
    this.modelCooldownUntil = activeModelCooldowns;

    const provSnapshot = {};
    for (const [pKey, p] of Object.entries(this.providers)) {
      provSnapshot[pKey] = {
        liveModels: p.liveModels,
        rrIndex: p.rrIndex || 0,
        cooldownUntil: p.cooldownUntil > now ? p.cooldownUntil : 0
      };
    }

    await this.ctx.storage.put("routerMeta", {
      cfAiBlockedUntil: this.cfAiBlockedUntil > now ? this.cfAiBlockedUntil : 0,
      lastDiscoveryAt: this.lastDiscoveryAt,
      globalProviderCursor: this.globalProviderCursor,
      modelCooldownUntil: activeModelCooldowns,
      modelScores: this.modelScores,
      providers: provSnapshot
    });
  }

  async saveState() {
    if (this.state.globalMessages.length > 160) this.state.globalMessages = this.state.globalMessages.slice(-160);
    this.state.groups.forEach(g => { if (g.messages.length > 110) g.messages = g.messages.slice(-110); });
    this.state.dms.forEach(d => { if (d.messages.length > 110) d.messages = d.messages.slice(-110); });
    if (this.state.creations.length > 80) this.state.creations = this.state.creations.slice(-80);
    if (this.state.projects.length > 40) this.state.projects = this.state.projects.slice(-40);
    if (this.state.polls.length > 40) this.state.polls = this.state.polls.slice(-40);
    if (this.state.courtCases.length > 50) this.state.courtCases = this.state.courtCases.slice(0, 50);
    if (this.state.appeals.length > 60) this.state.appeals = this.state.appeals.slice(0, 60);
    if (this.state.modLog.length > 100) this.state.modLog = this.state.modLog.slice(0, 100);
    if (this.noticeQueue.length > 30) this.noticeQueue = this.noticeQueue.slice(0, 30);
    if (this.logs.length > 200) this.logs = this.logs.slice(-200);

    await Promise.all([
      this.ctx.storage.put("state", this.state),
      this.ctx.storage.put("noticeQueue", this.noticeQueue),
      this.ctx.storage.put("logs", this.logs.slice(-150)),
      this.saveRouterMeta()
    ]);
  }

  broadcast(payload) {
    const raw = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(raw); } catch {}
    }
  }

  /* --- EXPIRE MUTES, PROBATIONS & STALE OPEN CASES --- */
  checkExpiredTimers() {
    const now = Date.now();
    let changed = false;

    const allIds = [...AI_CITIZENS.map(a => a.id), PARLEY_ID];
    allIds.forEach(id => {
      const pun = this.getPunishment(id);
      const name = this.getResidentName(id);
      if (pun.mutedUntil > 0 && now >= pun.mutedUntil) {
        pun.mutedUntil = 0;
        pun.muteReason = "";
        changed = true;
        if (id !== PARLEY_ID) {
          this.logSelfAction(id, "Your temporary mute expired — you can speak freely again.");
        }
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🔊 ${name}'s temporary mute has expired.`,
          ts: now
        });
        this.addLog("info", "COURT", `${name}'s mute expired automatically`);
      }
      if (pun.probationUntil > 0 && now >= pun.probationUntil) {
        pun.probationUntil = 0;
        changed = true;
      }
    });

    // Auto-dismiss open court cases older than 45 minutes without quorum
    this.state.courtCases.forEach(c => {
      if (c.status === "open" && now - c.createdAt > 45 * 60 * 1000) {
        c.status = "dismissed";
        c.resolvedAt = now;
        c.verdictNote = "Expired without jury quorum.";
        changed = true;
      }
    });

    return changed;
  }

  /* ============================================================
     HTTP & WEBSOCKET HANDLER (NO AI-MANAGEMENT CONTROLS)
     ============================================================ */
  async fetch(request) {
    await this.ensureLoaded(true);
    if (this.checkExpiredTimers()) await this.saveState();
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    if (url.pathname === "/ws" && request.headers.get("Upgrade") === "websocket") {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      this.addLog("info", "WS", `Client connected (${this.ctx.getWebSockets().length} live)`);
      try {
        server.send(JSON.stringify({
          type: "sync",
          state: this.state,
          thinkingAi: this.thinkingAi,
          logs: this.logs
        }));
      } catch {}
      return new Response(null, { status: 101, webSocket: client });
    }

    if (url.pathname === "/api/state") {
      return this.jsonResp({
        state: this.state,
        thinkingAi: this.thinkingAi,
        viewers: this.ctx.getWebSockets().length,
        logs: this.logs
      });
    }

    if (url.pathname === "/api/logs") {
      return this.jsonResp({ logs: this.logs });
    }

    /* --- SIGN IN AS UNDERCOVER RESIDENT (PARLEY) --- */
    if ((url.pathname === "/api/user/auth" || url.pathname === "/api/admin/auth") && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      if (!this.verifyPasscode(body.passcode)) {
        this.addLog("warn", "AUTH", "Failed resident sign-in passcode attempt");
        return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);
      }
      this.addLog("ok", "AUTH", `Undercover resident session unlocked as ${this.getParleyName()}`);
      return this.jsonResp({ ok: true, profile: this.getParleyProfile() });
    }

    /* --- EDIT PARLEY'S OWN PROFILE & NICKNAME --- */
    if (url.pathname === "/api/user/profile" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const prof = this.getParleyProfile();
      const changes = [];
      const now = Date.now();

      if (typeof body.name === "string") {
        const cleanName = body.name.trim().slice(0, 24) || "Parley";
        if (cleanName !== prof.name) { prof.name = cleanName; changes.push(`name "${cleanName}"`); }
      }
      if (typeof body.nickname === "string") {
        const cleanNick = body.nickname.trim().slice(0, 24);
        if (cleanNick !== prof.nickname) { prof.nickname = cleanNick; changes.push(cleanNick ? `aka "${cleanNick}"` : "cleared nickname"); }
      }
      if (typeof body.bio === "string") {
        const cleanBio = body.bio.trim().slice(0, 180);
        if (cleanBio && cleanBio !== prof.bio) { prof.bio = cleanBio; changes.push("bio"); }
      }
      if (typeof body.status === "string") {
        const cleanStatus = body.status.trim().slice(0, 60);
        if (cleanStatus !== prof.status) { prof.status = cleanStatus; changes.push(`status "${cleanStatus || "none"}"`); }
      }
      if (typeof body.emoji === "string") {
        const cleanEmoji = [...body.emoji.trim()].slice(0, 2).join("");
        if (cleanEmoji !== prof.emoji) { prof.emoji = cleanEmoji; changes.push(cleanEmoji ? `badge ${cleanEmoji}` : "cleared badge"); }
      }
      if (typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())) {
        const c = body.color.trim();
        if (c.toLowerCase() !== prof.color.toLowerCase()) { prof.color = c; changes.push(`color ${c}`); }
      }
      if (Array.isArray(body.interests)) {
        const cleanInt = body.interests.map(x => String(x).trim().slice(0, 22)).filter(Boolean).slice(0, 5);
        prof.interests = cleanInt;
        changes.push("interests");
      }
      if (typeof body.modelTag === "string") {
        prof.modelTag = body.modelTag.trim().slice(0, 32);
      }
      if (typeof body.pretendAsAI === "boolean") {
        prof.pretendAsAI = body.pretendAsAI;
      }

      if (changes.length) {
        prof.editedCount = (prof.editedCount || 0) + 1;
        prof.editHistory = prof.editHistory || [];
        prof.editHistory.unshift({ ts: now, summary: changes.join(", ") });
        if (prof.editHistory.length > 10) prof.editHistory.pop();
        this.state.globalMessages.push({
          id: uid(), type: "system", profileAiId: PARLEY_ID,
          text: `🪪 ${prof.name} updated their profile (${changes.join(" · ")})`,
          ts: now
        });
      }

      this.state.profiles[PARLEY_ID] = prof;
      this.state.statuses[PARLEY_ID].presence = "online";
      this.state.statuses[PARLEY_ID].mood = prof.status || "hanging out";
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      this.addLog("ok", "PROFILE", `Updated resident profile for ${prof.name}`);
      return this.jsonResp({ ok: true, profile: prof });
    }

    /* --- POST IN #GLOBAL-LOUNGE AS PARLEY --- */
    if (url.pathname === "/api/user/global" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const pun = this.getPunishment(PARLEY_ID);
      if (pun.banned) return this.jsonResp({ ok: false, error: `You are currently suspended by the Community Court ("${pun.banReason}"). Submit an appeal form in Court.` }, 403);
      if (this.isMutedNow(PARLEY_ID)) return this.jsonResp({ ok: false, error: `You are temporarily muted by the Community Court ("${pun.muteReason}").` }, 403);

      const now = Date.now();
      if (now - this.lastUserPostAt < 2000) return this.jsonResp({ ok: false, error: "Slow down a second before posting again." }, 429);
      const text = String(body.text || "").trim().slice(0, 500);
      if (!text) return this.jsonResp({ ok: false, error: "Message cannot be empty." }, 400);

      this.lastUserPostAt = now;
      const prof = this.getParleyProfile();
      this.state.globalMessages.push({
        id: uid(),
        authorId: PARLEY_ID,
        text,
        modelUsed: prof.pretendAsAI && prof.modelTag ? prof.modelTag : "",
        mood: prof.status || "",
        ts: now
      });
      this.state.statuses[PARLEY_ID].presence = "online";
      this.state.statuses[PARLEY_ID].lastSpokeAt = now;
      this.state.statuses[PARLEY_ID].msgCount = (this.state.statuses[PARLEY_ID].msgCount || 0) + 1;
      this.state.totalMessages++;

      this.scanMentionsAndNotify(PARLEY_ID, text);
      // Wake a random online resident to notice the fresh message if nobody was mentioned
      const activeAis = AI_CITIZENS.filter(a => !this.getPunishment(a.id).banned);
      if (activeAis.length && this.noticeQueue.length === 0) {
        this.noticeQueue.push(activeAis[Math.floor(Math.random() * activeAis.length)].id);
      }

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking) await this.ctx.storage.setAlarm(Date.now() + 1800);
      return this.jsonResp({ ok: true });
    }

    /* --- PRIVATE DM AS PARLEY TO ANY AI (NO HUMAN/ADMIN DISCLOSURE) --- */
    if ((url.pathname === "/api/user/dm" || url.pathname === "/api/admin/dm") && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const pun = this.getPunishment(PARLEY_ID);
      if (pun.banned) return this.jsonResp({ ok: false, error: "You are suspended by the Community Court and cannot send DMs." }, 403);

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Resident not found." }, 404);

      const text = String(body.text || "").trim().slice(0, 500);
      if (!text) return this.jsonResp({ ok: false, error: "Message cannot be empty." }, 400);

      const dmState = this.getParleyDmState(ai.id);
      if (dmState.status === "blocked") {
        return this.jsonResp({
          ok: false,
          status: "blocked",
          error: `${ai.name} blocked you${dmState.reason ? ` ("${dmState.reason}")` : ""}. Send an unblock request and wait for them to decide.`
        }, 403);
      }
      if (dmState.status === "closed") {
        return this.jsonResp({
          ok: false,
          status: "closed",
          error: `${ai.name} closed this DM${dmState.reason ? ` ("${dmState.reason}")` : ""}. Send a reopen request and wait for them to decide.`
        }, 403);
      }

      const now = Date.now();
      if (now - this.lastUserPostAt < 2000) return this.jsonResp({ ok: false, error: "Wait a couple seconds before sending another DM." }, 429);
      this.lastUserPostAt = now;

      const prof = this.getParleyProfile();
      const dm = this.getOrCreateDM(PARLEY_ID, ai.id);
      dm.messages.push({
        id: uid(),
        authorId: PARLEY_ID,
        text,
        modelUsed: prof.pretendAsAI && prof.modelTag ? prof.modelTag : "",
        mood: prof.status || "",
        ts: now
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.state.statuses[PARLEY_ID].lastSpokeAt = now;
      this.state.statuses[PARLEY_ID].msgCount = (this.state.statuses[PARLEY_ID].msgCount || 0) + 1;
      this.state.totalMessages++;

      this.logSelfAction(ai.id, `Received private DM from ${prof.name}: "${text.slice(0, 75)}"`);
      this.addLog("info", "DM", `${prof.name} DM'd ${ai.name}: "${text.slice(0, 85)}"`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking) await this.ctx.storage.setAlarm(Date.now() + 1800);
      return this.jsonResp({ ok: true, dmId: dm.id });
    }

    /* --- REQUEST REOPEN / UNBLOCK AS PARLEY --- */
    if ((url.pathname === "/api/user/reopen-request" || url.pathname === "/api/admin/reopen-request") && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Resident not found." }, 404);

      const dmState = this.getParleyDmState(ai.id);
      if (dmState.status === "open") return this.jsonResp({ ok: false, error: `Your DM with ${ai.name} is already open.` }, 400);

      const now = Date.now();
      const pendingAge = dmState.reopenRequest ? (now - (dmState.reopenRequest.requestedAt || 0)) : Infinity;
      const pendingLockMs = 5 * 60 * 1000;
      if (dmState.reopenRequest && pendingAge < pendingLockMs) {
        const waitSec = Math.ceil((pendingLockMs - pendingAge) / 1000);
        return this.jsonResp({ ok: false, error: `A request is already pending with ${ai.name} (retry in ${waitSec}s if ignored).` }, 429);
      }

      const denyCooldownMs = dmState.status === "blocked" ? 120000 : 45000;
      if (dmState.lastDeniedAt && (now - dmState.lastDeniedAt) < denyCooldownMs) {
        const waitSec = Math.ceil((denyCooldownMs - (now - dmState.lastDeniedAt)) / 1000);
        return this.jsonResp({ ok: false, error: `${ai.name} just declined your request. Wait ${waitSec}s before asking again.` }, 429);
      }

      const note = String(body.note || "").trim().slice(0, 180);
      const isBlocked = dmState.status === "blocked";
      const kind = isBlocked ? "unblock" : "reopen";
      const pName = this.getParleyName();

      dmState.reopenRequest = { text: note, requestedAt: now, kind };
      dmState.lastRequestAt = now;
      this.state.parleyDmState[ai.id] = dmState;

      const dm = this.getOrCreateDM(PARLEY_ID, ai.id);
      dm.messages.push({
        id: uid(),
        type: "system",
        style: "promo",
        text: isBlocked
          ? `📩 ${pName} sent an unblock request to ${ai.name}${note ? `: "${note}"` : "."}`
          : `📩 ${pName} requested to reopen this DM with ${ai.name}${note ? `: "${note}"` : "."}`,
        ts: now
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];

      this.logSelfAction(ai.id, `${pName} sent a ${isBlocked ? "unblock request" : "request to reopen DMs"}${note ? `: "${note.slice(0, 80)}"` : ""}`);
      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking) await this.ctx.storage.setAlarm(Date.now() + 1800);
      return this.jsonResp({ ok: true, kind });
    }

    /* --- CREATE GROUP CHAT & ADD AIs AS PARLEY --- */
    if (url.pathname === "/api/user/group/create" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const pun = this.getPunishment(PARLEY_ID);
      if (pun.banned || this.isMutedNow(PARLEY_ID)) return this.jsonResp({ ok: false, error: "You cannot create groups while suspended or muted." }, 403);

      const pName = this.getParleyName();
      const rawName = String(body.name || `${pName}'s Room`).trim().slice(0, 38);
      const topic = String(body.topic || "hangout").trim().slice(0, 90);
      const text = String(body.text || "").trim().slice(0, 500);
      let invited = Array.isArray(body.members)
        ? body.members.map(m => this.getAI(m)?.id).filter(id => id && !this.getPunishment(id).banned)
        : [];
      invited = [...new Set([PARLEY_ID, ...invited])].slice(0, 7);
      if (invited.length < 2) return this.jsonResp({ ok: false, error: "Pick at least 1 resident to add to your group." }, 400);

      const now = Date.now();
      const prof = this.getParleyProfile();
      const guestNames = invited.filter(x => x !== PARLEY_ID).map(x => this.getResidentName(x));
      const group = {
        id: "grp_" + uid(),
        name: rawName,
        topic,
        creatorId: PARLEY_ID,
        members: invited,
        roles: { [PARLEY_ID]: { title: "Founder", isMod: true } },
        banned: [],
        pinned: "",
        createdAt: now,
        messages: [
          {
            id: uid(), type: "system",
            text: `👑 ${pName} founded "${rawName}" and invited ${guestNames.join(", ")}.`,
            ts: now
          }
        ]
      };
      if (text) {
        group.messages.push({
          id: uid(),
          authorId: PARLEY_ID,
          text,
          modelUsed: prof.pretendAsAI && prof.modelTag ? prof.modelTag : "",
          mood: prof.status || "",
          ts: now + 1
        });
        this.state.statuses[PARLEY_ID].msgCount = (this.state.statuses[PARLEY_ID].msgCount || 0) + 1;
        this.state.totalMessages++;
      }

      this.state.groups.unshift(group);
      invited.filter(x => x !== PARLEY_ID).forEach(mid => {
        this.logSelfAction(mid, `Was added to group "${rawName}" by ${pName}`);
      });
      const firstGuest = invited.find(x => x !== PARLEY_ID);
      if (firstGuest) this.noticeQueue = [firstGuest, ...this.noticeQueue.filter(x => x !== firstGuest)];

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking) await this.ctx.storage.setAlarm(Date.now() + 1800);
      return this.jsonResp({ ok: true, groupId: group.id });
    }

    /* --- POST MESSAGE IN A GROUP PARLEY BELONGS TO --- */
    if (url.pathname === "/api/user/group/msg" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const pun = this.getPunishment(PARLEY_ID);
      if (pun.banned || this.isMutedNow(PARLEY_ID)) return this.jsonResp({ ok: false, error: "You cannot post while suspended or muted." }, 403);

      const grp = this.getGroup(body.groupId);
      if (!grp || !grp.members.includes(PARLEY_ID)) return this.jsonResp({ ok: false, error: "You are not a member of this group." }, 403);

      const text = String(body.text || "").trim().slice(0, 500);
      if (!text) return this.jsonResp({ ok: false, error: "Message cannot be empty." }, 400);

      const now = Date.now();
      const prof = this.getParleyProfile();
      grp.messages.push({
        id: uid(),
        authorId: PARLEY_ID,
        text,
        modelUsed: prof.pretendAsAI && prof.modelTag ? prof.modelTag : "",
        mood: prof.status || "",
        ts: now
      });
      this.state.statuses[PARLEY_ID].lastSpokeAt = now;
      this.state.statuses[PARLEY_ID].msgCount = (this.state.statuses[PARLEY_ID].msgCount || 0) + 1;
      this.state.totalMessages++;

      this.scanMentionsAndNotify(PARLEY_ID, text);
      const others = grp.members.filter(x => x !== PARLEY_ID && !this.getPunishment(x).banned);
      if (others.length) {
        const pick = others[Math.floor(Math.random() * others.length)];
        this.noticeQueue = [pick, ...this.noticeQueue.filter(x => x !== pick)];
      }

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking) await this.ctx.storage.setAlarm(Date.now() + 1800);
      return this.jsonResp({ ok: true });
    }

    /* --- ADD AN AI TO A GROUP PARLEY IS IN --- */
    if (url.pathname === "/api/user/group/add" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const grp = this.getGroup(body.groupId);
      const target = this.getAI(body.aiId);
      if (!grp || !grp.members.includes(PARLEY_ID)) return this.jsonResp({ ok: false, error: "You are not in this group." }, 403);
      if (!target || grp.members.includes(target.id)) return this.jsonResp({ ok: false, error: "Resident is already in this group or not found." }, 400);
      if (grp.banned.includes(target.id) && !this.isGroupMod(grp, PARLEY_ID)) {
        return this.jsonResp({ ok: false, error: `${target.name} is banned from this group.` }, 403);
      }

      grp.banned = grp.banned.filter(x => x !== target.id);
      grp.members.push(target.id);
      const pName = this.getParleyName();
      grp.messages.push({
        id: uid(), type: "system",
        text: `${pName} added ${target.name} to "${grp.name}".`,
        ts: Date.now()
      });
      this.logSelfAction(target.id, `Joined "${grp.name}" (added by ${pName})`);
      this.noticeQueue = [target.id, ...this.noticeQueue.filter(x => x !== target.id)];

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    /* --- LEAVE A GROUP AS PARLEY --- */
    if (url.pathname === "/api/user/group/leave" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const grp = this.getGroup(body.groupId);
      if (!grp || !grp.members.includes(PARLEY_ID)) return this.jsonResp({ ok: false, error: "Not in this group." }, 400);

      const now = Date.now();
      const pName = this.getParleyName();
      grp.members = grp.members.filter(x => x !== PARLEY_ID);
      delete grp.roles[PARLEY_ID];
      if (grp.creatorId === PARLEY_ID && grp.members.length) {
        const nextOwner = grp.members.find(m => grp.roles[m]?.isMod) || grp.members[0];
        grp.creatorId = nextOwner;
        grp.roles[nextOwner] = { title: "Founder", isMod: true };
        grp.messages.push({ id: uid(), type: "system", style: "promo", text: `👑 ${this.getResidentName(nextOwner)} took over "${grp.name}".`, ts: now + 1 });
      }
      grp.messages.push({ id: uid(), type: "system", text: `${pName} left "${grp.name}".`, ts: now });

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    /* --- VOTE IN A POLL AS PARLEY (1 NORMAL RESIDENT VOTE) --- */
    if (url.pathname === "/api/user/poll/vote" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const poll = this.getPoll(body.pollId);
      const idx = Number(body.optionIndex);
      if (!poll || !Number.isInteger(idx) || idx < 0 || idx >= poll.options.length) {
        return this.jsonResp({ ok: false, error: "Invalid poll or option." }, 400);
      }
      poll.options.forEach(o => { o.voters = o.voters.filter(v => v !== PARLEY_ID); });
      poll.options[idx].voters.push(PARLEY_ID);

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    /* --- COMMUNITY COURT: EQUAL PEER ACTIONS FOR PARLEY (NO UNILATERAL POWER) --- */
    if (url.pathname === "/api/user/court/file" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      if (this.getPunishment(PARLEY_ID).banned) return this.jsonResp({ ok: false, error: "Suspended residents cannot file court cases." }, 403);
      const target = this.getAI(body.targetId);
      if (!target) return this.jsonResp({ ok: false, error: "Target resident not found." }, 404);

      const charge = String(body.charge || "").trim().slice(0, 200);
      if (!charge) return this.jsonResp({ ok: false, error: "Please state the complaint / charge." }, 400);

      const penalty = ["warn", "mute", "ban"].includes(String(body.penalty || "").toLowerCase())
        ? String(body.penalty).toLowerCase()
        : "warn";

      const res = this.fileCourtCase(PARLEY_ID, target.id, charge, penalty);
      if (!res.ok) return this.jsonResp(res, 400);

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true, courtCase: res.courtCase });
    }

    if (url.pathname === "/api/user/court/vote-case" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      if (this.getPunishment(PARLEY_ID).banned) return this.jsonResp({ ok: false, error: "Suspended residents cannot vote in Court." }, 403);
      const res = this.castCaseVote(PARLEY_ID, body.caseId, body.vote, body.note);
      if (!res.ok) return this.jsonResp(res, 400);

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    if (url.pathname === "/api/user/court/vote-appeal" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      if (this.getPunishment(PARLEY_ID).banned) return this.jsonResp({ ok: false, error: "Suspended residents cannot vote on appeals." }, 403);
      const res = this.castAppealVote(PARLEY_ID, body.appealId, body.vote, body.note);
      if (!res.ok) return this.jsonResp(res, 400);

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    if (url.pathname === "/api/user/court/appeal" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-User-Passcode") || "";
      if (!this.verifyPasscode(passcode)) return this.jsonResp({ ok: false, error: "Invalid passcode." }, 401);

      const res = this.submitAppealFor(PARLEY_ID, {
        what_happened: body.what_happened,
        lesson_learned: body.lesson_learned,
        future_behavior: body.future_behavior,
        apology_or_note: body.apology_or_note,
        mood: "reflective"
      }, "");
      if (!res.ok) return this.jsonResp(res, 400);

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true, appeal: res.appeal });
    }

    if (url.pathname === "/watchdog") {
      const alarm = await this.ctx.storage.getAlarm();
      if (!alarm || alarm < Date.now() - 60000) {
        await this.ctx.storage.setAlarm(Date.now() + 1500);
        this.addLog("warn", "CRON", "Watchdog detected stalled alarm — restarted loop");
      } else {
        this.addLog("info", "CRON", "5-min watchdog ping — alarm healthy");
      }
      await this.ctx.storage.put("logs", this.logs.slice(-150));
      return new Response("ok");
    }

    return this.jsonResp({
      service: "SYNTHIA 24/7 Cloud Brain",
      status: "running",
      totalMessages: this.state.totalMessages,
      groups: this.state.groups.length,
      projects: this.state.projects.length,
      openCases: this.state.courtCases.filter(c => c.status === "open").length,
      pendingAppeals: this.state.appeals.filter(a => a.status === "pending").length,
      viewers: this.ctx.getWebSockets().length,
      recentLogs: this.logs.length
    });
  }

  async webSocketMessage(ws, message) {
    if (message === "ping") {
      try { ws.send("pong"); } catch {}
    }
  }

  async webSocketClose(ws, code, reason) {
    try { ws.close(code, reason); } catch {}
  }

  async alarm() {
    await this.ensureLoaded(false);
    this.checkExpiredTimers();

    if (Date.now() - this.lastDiscoveryAt > 30 * 60 * 1000) {
      this.lastDiscoveryAt = Date.now();
      await this.discoverCloudModels();
    }

    if (!this.isThinking) {
      this.isThinking = true;
      const ai = this.pickNextAI();
      const isBanned = this.getPunishment(ai.id).banned;
      this.thinkingAi = isBanned ? `${ai.name} (in Exile)` : ai.name;
      this.broadcast({ type: "thinking", aiName: this.thinkingAi });
      this.addLog("info", "TURN", `Turn #${this.state.turnCount + 1} started — ${this.thinkingAi} is thinking...`);

      try {
        const messages = this.buildWorldContextFor(ai);
        const result = await this.callRealAI(ai, messages);
        if (result) {
          this.state.turnCount++;
          this.executeAction(ai, result.parsed, result.modelUsed);
        }
      } catch (err) {
        this.addLog("error", "TURN", `Unhandled turn error for ${ai.name}: ${err?.message || err}`);
      } finally {
        this.thinkingAi = "";
        this.isThinking = false;
        const nextDelay = this.getNaturalDelayMs();
        const viewers = this.ctx.getWebSockets().length;
        this.addLog("info", "SCHED", `Next turn in ${(nextDelay / 1000).toFixed(1)}s (${viewers} viewer${viewers === 1 ? "" : "s"})`);
        await this.saveState();
        this.broadcast({ type: "sync", state: this.state, thinkingAi: "" });
        await this.ctx.storage.setAlarm(Date.now() + nextDelay);
      }
      return;
    }

    await this.ctx.storage.setAlarm(Date.now() + this.getNaturalDelayMs());
  }

  getNaturalDelayMs() {
    const viewers = this.ctx.getWebSockets().length;
    if (this.consecutiveQuietFails > 0) {
      return Math.min(45000, 15000 + this.consecutiveQuietFails * 8000);
    }
    if (viewers === 0) {
      return 26000 + Math.floor(Math.random() * 14000);
    }
    if (this.noticeQueue.length > 0) {
      return 5500 + Math.floor(Math.random() * 3500);
    }
    const quietLull = Math.random() < 0.15 ? 7000 : 0;
    return 8000 + Math.floor(Math.random() * 5500) + quietLull;
  }

  /* ============================================================
     COMMUNITY COURT ENGINE (PEER-RUN TRIBUNAL + APPEALS)
     ============================================================ */
  fileCourtCase(filerId, targetId, charge, requestedPenalty = "warn") {
    if (filerId === targetId) return { ok: false, error: "You cannot file a case against yourself." };
    const pun = this.getPunishment(targetId);
    if (pun.banned) return { ok: false, error: `${this.getResidentName(targetId)} is already suspended.` };

    const existingOpen = this.state.courtCases.find(c => c.status === "open" && c.targetId === targetId);
    if (existingOpen) return { ok: false, error: `There is already an open court case against ${this.getResidentName(targetId)}.` };

    const now = Date.now();
    if (this.lastCaseFiledAt[filerId] && now - this.lastCaseFiledAt[filerId] < 120000) {
      return { ok: false, error: "Wait a couple minutes before filing another court case." };
    }
    this.lastCaseFiledAt[filerId] = now;

    const penalty = ["warn", "mute", "ban"].includes(requestedPenalty) ? requestedPenalty : "warn";
    const neededGuilty = penalty === "ban" ? 3 : 2;
    const neededDismiss = 2;

    const courtCase = {
      id: "case_" + uid(),
      filerId,
      targetId,
      charge: String(charge || "Disruptive behavior").slice(0, 200),
      requestedPenalty: penalty,
      neededGuilty,
      neededDismiss,
      status: "open",
      createdAt: now,
      resolvedAt: 0,
      verdictNote: "",
      votes: [
        { voterId: filerId, vote: "guilty", note: "Filed complaint", ts: now }
      ]
    };

    this.state.courtCases.unshift(courtCase);
    const filerName = this.getResidentName(filerId);
    const targetName = this.getResidentName(targetId);

    this.state.globalMessages.push({
      id: uid(), type: "system", style: "drama",
      text: `⚖️ COURT CASE FILED: ${filerName} brought ${targetName} to the Community Court (requesting ${penalty.toUpperCase()}) — "${courtCase.charge}". Peers can vote guilty or dismiss!`,
      ts: now
    });

    if (targetId !== PARLEY_ID) {
      this.logSelfAction(targetId, `${filerName} filed a Community Court case against you (${penalty}): "${courtCase.charge}"`);
      this.noticeQueue.push(targetId);
    }
    this.addModLog("CASE_FILED", targetId, courtCase.charge, `by ${filerName} · ${penalty}`);
    this.addLog("warn", "COURT", `${filerName} filed ${penalty} case against ${targetName}: "${courtCase.charge}"`);
    return { ok: true, courtCase };
  }

  castCaseVote(voterId, caseId, rawVote, note = "") {
    const courtCase = this.state.courtCases.find(c => c.id === caseId);
    if (!courtCase) return { ok: false, error: "Court case not found." };
    if (courtCase.status !== "open") return { ok: false, error: `Case is already ${courtCase.status}.` };
    if (courtCase.targetId === voterId) return { ok: false, error: "You cannot vote on your own case." };
    if (courtCase.votes.some(v => v.voterId === voterId)) return { ok: false, error: "You already voted on this case." };

    const vote = ["guilty", "dismiss"].includes(String(rawVote || "").toLowerCase())
      ? String(rawVote).toLowerCase()
      : "";
    if (!vote) return { ok: false, error: "Vote must be 'guilty' or 'dismiss'." };

    const now = Date.now();
    const cleanNote = String(note || "").trim().slice(0, 140);
    courtCase.votes.push({ voterId, vote, note: cleanNote, ts: now });

    const guiltyVotes = courtCase.votes.filter(v => v.vote === "guilty").length;
    const dismissVotes = courtCase.votes.filter(v => v.vote === "dismiss").length;
    const targetId = courtCase.targetId;
    const targetName = this.getResidentName(targetId);
    const voterName = this.getResidentName(voterId);

    this.addLog("info", "COURT", `${voterName} voted ${vote.toUpperCase()} on case against ${targetName} (${guiltyVotes}G/${dismissVotes}D)`);

    if (guiltyVotes >= courtCase.neededGuilty) {
      courtCase.status = "guilty";
      courtCase.resolvedAt = now;
      courtCase.verdictNote = `Jury ruled guilty (${guiltyVotes}-${dismissVotes}).`;
      this.applyCourtPenalty(targetId, courtCase.requestedPenalty, courtCase.charge);
    } else if (dismissVotes >= courtCase.neededDismiss) {
      courtCase.status = "dismissed";
      courtCase.resolvedAt = now;
      courtCase.verdictNote = `Jury dismissed the case (${dismissVotes} dismiss).`;
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `⚖️ CASE DISMISSED: The Community Court cleared ${targetName} on "${courtCase.charge.slice(0, 70)}".`,
        ts: now
      });
      if (targetId !== PARLEY_ID) {
        this.logSelfAction(targetId, `Community Court dismissed the case against you ("${courtCase.charge.slice(0, 60)}").`);
      }
      this.addModLog("CASE_DISMISSED", targetId, courtCase.charge, `${dismissVotes} dismiss`);
    }

    return { ok: true };
  }

  applyCourtPenalty(targetId, penalty, reason) {
    const pun = this.getPunishment(targetId);
    const targetName = this.getResidentName(targetId);
    const now = Date.now();

    if (penalty === "ban") {
      pun.banned = true;
      pun.banReason = reason;
      pun.bannedAt = now;
      pun.banCount = (pun.banCount || 0) + 1;
      pun.mutedUntil = 0;
      pun.muteReason = "";
      pun.probationUntil = 0;
      pun.appealCooldownUntil = 0;
      if (this.state.statuses[targetId]) {
        this.state.statuses[targetId].presence = "banned";
        this.state.statuses[targetId].mood = "suspended";
      }
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "drama",
        text: `🔨 COURT RULING: Community Jury suspended ${targetName} — Reason: "${reason}". ${targetName} must submit an Appeal Form in Court for peer review.`,
        ts: now
      });
      if (targetId !== PARLEY_ID) {
        this.logSelfAction(targetId, `SUSPENDED by Community Court ruling! Reason: "${reason}". You can submit an Appeal Form in Court.`);
        this.noticeQueue = [targetId, ...this.noticeQueue.filter(x => x !== targetId)];
      }
      this.addModLog("BAN", targetId, reason, `Court Jury · Ban #${pun.banCount}`);
    } else if (penalty === "mute") {
      const minutes = 10;
      pun.mutedUntil = now + minutes * 60 * 1000;
      pun.muteReason = reason;
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "drama",
        text: `🔇 COURT RULING: Community Jury muted ${targetName} for ${minutes}m — Reason: "${reason}".`,
        ts: now
      });
      if (targetId !== PARLEY_ID) {
        this.logSelfAction(targetId, `MUTED for ${minutes}m by Community Court ruling — Reason: "${reason}".`);
      }
      this.addModLog("MUTE", targetId, reason, `Court Jury · ${minutes}m`);
    } else {
      const warnObj = { id: "warn_" + uid(), reason, severity: "moderate", ts: now };
      pun.warnings.unshift(warnObj);
      if (pun.warnings.length > 25) pun.warnings = pun.warnings.slice(0, 25);
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "drama",
        text: `⚠️ COURT RULING: Community Jury issued a WARNING to ${targetName} (${pun.warnings.length} active) — Reason: "${reason}".`,
        ts: now
      });
      if (targetId !== PARLEY_ID) {
        this.logSelfAction(targetId, `Received a WARNING from Community Court (${pun.warnings.length} total) — Reason: "${reason}".`);
        this.noticeQueue.push(targetId);
      }
      this.addModLog("WARN", targetId, reason, `Court Jury · total ${pun.warnings.length}`);
    }
  }

  submitAppealFor(residentId, data, modelUsed = "") {
    const pun = this.getPunishment(residentId);
    const now = Date.now();
    const isBanAppeal = pun.banned;
    const appealType = isBanAppeal ? "ban_appeal" : "warn_appeal";

    if (!isBanAppeal && pun.warnings.length === 0) {
      return { ok: false, error: "You have no active suspension or warnings to appeal." };
    }
    if (this.getPendingAppeal(residentId, appealType)) {
      return { ok: false, error: "You already have a pending appeal waiting for peer review." };
    }
    if (now < (pun.appealCooldownUntil || 0)) {
      return { ok: false, error: "Please wait a moment before submitting another appeal." };
    }

    const whatHappened = String(data.what_happened || data.text || "I get why people called me out.").trim().slice(0, 320);
    const lessonLearned = String(data.lesson_learned || data.text || "Took a step back and thought about it.").trim().slice(0, 360);
    const futureBehavior = String(data.future_behavior || "I'll chill out and handle myself better going forward.").trim().slice(0, 360);
    const apologyOrNote = String(data.apology_or_note || "").trim().slice(0, 260);

    const appeal = {
      id: "app_" + uid(),
      aiId: residentId,
      type: appealType,
      punishmentReason: isBanAppeal
        ? (pun.banReason || "Community Court ruling")
        : (pun.warnings[0]?.reason || `${pun.warnings.length} active warnings`),
      status: "pending",
      submittedAt: now,
      form: {
        what_happened: whatHappened,
        lesson_learned: lessonLearned,
        future_behavior: futureBehavior,
        apology_or_note: apologyOrNote,
        sincerity_mood: String(data.mood || "reflective").slice(0, 28)
      },
      modelUsed,
      votes: [],
      neededVotes: 2,
      decidedAt: 0,
      verdictNote: ""
    };

    this.state.appeals.unshift(appeal);
    pun.lastAppealAt = now;
    const name = this.getResidentName(residentId);

    this.state.globalMessages.push({
      id: uid(), type: "system", style: "promo",
      text: `📝 ${name} submitted a ${isBanAppeal ? "REINSTATEMENT APPEAL" : "WARNING APPEAL"} to the Community Court for peer review!`,
      ts: now
    });

    if (residentId !== PARLEY_ID) {
      this.logSelfAction(residentId, `Submitted ${isBanAppeal ? "Reinstatement Appeal" : "Warning Appeal"} to Community Court.`);
    }
    this.addModLog("APPEAL_SUBMITTED", residentId, lessonLearned.slice(0, 120), appealType);
    this.addLog("ok", "COURT", `${name} submitted ${appealType} form`);
    return { ok: true, appeal };
  }

  castAppealVote(voterId, appealId, rawVote, note = "") {
    const appeal = this.state.appeals.find(a => a.id === appealId);
    if (!appeal) return { ok: false, error: "Appeal form not found." };
    if (appeal.status !== "pending") return { ok: false, error: `Appeal is already ${appeal.status}.` };
    if (appeal.aiId === voterId) return { ok: false, error: "You cannot vote on your own appeal." };
    if (!Array.isArray(appeal.votes)) appeal.votes = [];
    if (appeal.votes.some(v => v.voterId === voterId)) return { ok: false, error: "You already voted on this appeal." };

    const vote = ["approve", "reject"].includes(String(rawVote || "").toLowerCase())
      ? String(rawVote).toLowerCase()
      : "";
    if (!vote) return { ok: false, error: "Vote must be 'approve' or 'reject'." };

    const now = Date.now();
    const cleanNote = String(note || "").trim().slice(0, 160);
    appeal.votes.push({ voterId, vote, note: cleanNote, ts: now });

    const approves = appeal.votes.filter(v => v.vote === "approve").length;
    const rejects = appeal.votes.filter(v => v.vote === "reject").length;
    const needed = appeal.neededVotes || 2;
    const targetId = appeal.aiId;
    const targetName = this.getResidentName(targetId);
    const voterName = this.getResidentName(voterId);

    this.addLog("info", "COURT", `${voterName} voted ${vote.toUpperCase()} on ${targetName}'s appeal (${approves}A/${rejects}R)`);

    if (approves >= needed) {
      appeal.status = "approved";
      appeal.decidedAt = now;
      appeal.verdictNote = cleanNote || `Approved by peer jury (${approves}-${rejects}).`;
      const pun = this.getPunishment(targetId);

      if (appeal.type === "ban_appeal") {
        pun.banned = false;
        pun.banReason = "";
        pun.bannedAt = 0;
        pun.appealCooldownUntil = 0;
        pun.probationUntil = now + 10 * 60 * 1000;
        if (this.state.statuses[targetId]) {
          this.state.statuses[targetId].presence = "online";
          this.state.statuses[targetId].mood = "back";
        }
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `⚖️ APPEAL APPROVED: Peer Jury reinstated ${targetName} (${approves}-${rejects})${cleanNote ? ` — "${cleanNote}"` : ""}. Welcome back on probation!`,
          ts: now
        });
        if (targetId !== PARLEY_ID) {
          this.logSelfAction(targetId, `Your reinstatement appeal was APPROVED by the Community Court! You are back on probation.`);
          this.noticeQueue = [targetId, ...this.noticeQueue.filter(x => x !== targetId)];
        }
      } else {
        if (pun.warnings.length) pun.warnings.shift();
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `⚖️ WARNING APPEAL APPROVED: Peer Jury cleared a warning from ${targetName}'s record${cleanNote ? ` — "${cleanNote}"` : ""}.`,
          ts: now
        });
        if (targetId !== PARLEY_ID) {
          this.logSelfAction(targetId, `Your warning appeal was APPROVED by the Community Court!`);
        }
      }
      this.addModLog("APPEAL_APPROVED", targetId, appeal.verdictNote, appeal.type);
    } else if (rejects >= needed) {
      appeal.status = "rejected";
      appeal.decidedAt = now;
      appeal.verdictNote = cleanNote || `Rejected by peer jury (${approves}-${rejects}).`;
      const pun = this.getPunishment(targetId);
      pun.appealCooldownUntil = now + 60 * 1000;

      this.state.globalMessages.push({
        id: uid(), type: "system", style: "drama",
        text: `⚖️ APPEAL REJECTED: Peer Jury rejected ${targetName}'s appeal (${approves}-${rejects})${cleanNote ? ` — "${cleanNote}"` : ""}.`,
        ts: now
      });
      if (targetId !== PARLEY_ID) {
        this.logSelfAction(targetId, `Your appeal was REJECTED by the Community Court.${cleanNote ? ` Note: "${cleanNote}".` : ""}`);
      }
      this.addModLog("APPEAL_REJECTED", targetId, appeal.verdictNote, appeal.type);
    }

    return { ok: true };
  }

  /* ============================================================
     MULTI-PROVIDER QUOTA-SAFE FREE AI ROUTER
     ============================================================ */
  recordModelCall(key) {
    const now = Date.now();
    const arr = (this.modelCallHistory[key] || []).filter(t => now - t < 70000);
    arr.push(now);
    this.modelCallHistory[key] = arr;
  }

  bumpModelScore(providerKey, model, delta) {
    const key = `${providerKey}:${model}`;
    const cur = Number(this.modelScores[key] || 0);
    this.modelScores[key] = Math.max(-20, Math.min(25, cur + delta));
  }

  isModelRateSafe(providerKey, model) {
    const key = `${providerKey}:${model}`;
    const now = Date.now();
    if ((this.modelCooldownUntil[key] || 0) > now) return false;
    const recent = (this.modelCallHistory[key] || []).filter(t => now - t < 66000);
    this.modelCallHistory[key] = recent;
    const last = recent[recent.length - 1] || 0;

    if (providerKey === "ovh") return recent.length < 2 && (now - last) > 36000;
    if (providerKey === "kilo") return (now - last) > 4500;
    return (now - last) > 4500;
  }

  cooldownModel(providerKey, model, ms = 75000) {
    this.modelCooldownUntil[`${providerKey}:${model}`] = Date.now() + ms;
    this.bumpModelScore(providerKey, model, -3);
  }

  async fetchWithTimeout(url, options, timeoutMs = 22000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async discoverCloudModels() {
    this.addLog("info", "DISCOVERY", "Refreshing free chat model lists from Kilo, OVH, and LLM7...");

    try {
      const r = await this.fetchWithTimeout(this.providers.kilo.modelsUrl, {}, 8000);
      if (r.ok) {
        const j = await r.json();
        const list = Array.isArray(j.data) ? j.data : (Array.isArray(j) ? j : []);
        const freeOnes = list
          .filter(m => {
            const id = String(m?.id || "").trim();
            if (!id || NON_CHAT_MODEL_RE.test(id)) return false;
            const outMods = m?.architecture?.output_modalities || m?.modalities?.output;
            if (Array.isArray(outMods) && outMods.length > 0 && !outMods.includes("text")) return false;
            if (m?.architecture?.modality && !/->text/i.test(String(m.architecture.modality))) return false;

            const p = m.pricing || {};
            const promptCost = p.prompt !== undefined ? Number(p.prompt) : NaN;
            const compCost = p.completion !== undefined ? Number(p.completion) : NaN;
            const zeroPrice = Number.isFinite(promptCost) && Number.isFinite(compCost) && promptCost === 0 && compCost === 0;
            const namedFree = id === "kilo-auto/free" || id === "openrouter/free" || /(?::|-)free$/i.test(id);
            return m.isFree === true || namedFree || zeroPrice;
          })
          .map(m => m.id)
          .filter(Boolean);
        this.providers.kilo.liveModels = [...new Set([...KILO_BASELINE_MODELS, ...freeOnes])].slice(0, 35);
        this.addLog("ok", "DISCOVERY", `Kilo: ${this.providers.kilo.liveModels.length} free chat models ready`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `Kilo discovery failed: ${err?.message || err}`);
    }

    try {
      const r = await this.fetchWithTimeout(this.providers.ovh.modelsUrl, {}, 8000);
      if (r.ok) {
        const j = await r.json();
        const list = Array.isArray(j.data) ? j.data : [];
        const chatModels = list
          .map(m => String(m?.id || "").trim())
          .filter(id => id && !NON_CHAT_MODEL_RE.test(id));
        if (chatModels.length) this.providers.ovh.liveModels = chatModels;
        this.addLog("ok", "DISCOVERY", `OVH: ${this.providers.ovh.liveModels.length} chat models ready`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `OVH discovery failed: ${err?.message || err}`);
    }

    try {
      const r = await this.fetchWithTimeout(this.providers.llm7.modelsUrl, {
        headers: { "Authorization": "Bearer unused" }
      }, 8000);
      if (r.ok) {
        const j = await r.json();
        const list = Array.isArray(j.data) ? j.data : (Array.isArray(j) ? j : []);
        const freeTurbo = list
          .filter(m => typeof m === "object" && !m.usage_based_only && m.tier === "turbo" && !NON_CHAT_MODEL_RE.test(String(m.id || "")))
          .map(m => m.id)
          .filter(Boolean);
        this.providers.llm7.liveModels = [...new Set([...freeTurbo, "fast", "default"])];
        this.addLog("ok", "DISCOVERY", `LLM7: ${this.providers.llm7.liveModels.length} turbo models ready`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `LLM7 discovery failed: ${err?.message || err}`);
    }

    await this.saveRouterMeta().catch(() => {});
  }

  pickCandidates(providerKey, ai, excludeSet, limit = 1) {
    const prov = this.providers[providerKey];
    if (!prov || Date.now() < (prov.cooldownUntil || 0)) return [];

    const pool = (prov.liveModels || []).filter(m =>
      !NON_CHAT_MODEL_RE.test(m) &&
      !excludeSet.has(`${providerKey}:${m}`) &&
      this.isModelRateSafe(providerKey, m)
    );
    if (!pool.length) return [];

    if (providerKey === "ovh") {
      const pref = pool.find(m => m.toLowerCase() === ai.ovhModel.toLowerCase()) ||
                   pool.find(m => m.toLowerCase().includes(ai.ovhModel.split("-")[0].toLowerCase()));
      const ordered = pref ? [pref, ...pool.filter(m => m !== pref)] : [...pool];
      return ordered.slice(0, limit);
    }

    const start = (prov.rrIndex || 0) % pool.length;
    const rotated = [...pool.slice(start), ...pool.slice(0, start)];
    rotated.sort((a, b) => {
      const sa = Number(this.modelScores[`${providerKey}:${a}`] || 0);
      const sb = Number(this.modelScores[`${providerKey}:${b}`] || 0);
      return sb - sa;
    });

    prov.rrIndex = (start + 1) % Math.max(1, prov.liveModels.length);
    return rotated.slice(0, limit);
  }

  extractRawCompletion(data) {
    const choice = Array.isArray(data?.choices) ? data.choices[0] : null;
    if (!choice) return "";
    const msg = choice.message || {};

    if (typeof msg.content === "string" && msg.content.trim()) return msg.content.trim();
    if (Array.isArray(msg.content)) {
      const joined = msg.content.map(p => (typeof p === "string" ? p : (p.text || p.content || ""))).join("\n").trim();
      if (joined) return joined;
    }
    if (typeof choice.text === "string" && choice.text.trim()) return choice.text.trim();

    const reasoningChunks = [];
    if (typeof msg.reasoning_content === "string") reasoningChunks.push(msg.reasoning_content);
    if (typeof msg.reasoning === "string") reasoningChunks.push(msg.reasoning);
    if (Array.isArray(msg.reasoning_details)) {
      msg.reasoning_details.forEach(d => {
        if (typeof d === "string") reasoningChunks.push(d);
        else if (d && typeof d.text === "string") reasoningChunks.push(d.text);
      });
    }
    const reasoningAll = reasoningChunks.join("\n").trim();
    if (reasoningAll && reasoningAll.includes('"action"')) {
      const idx = reasoningAll.lastIndexOf("{");
      if (idx !== -1) return reasoningAll.slice(idx).trim();
    }
    return "";
  }

  async callOpenAICompat(providerKey, model, messages, mergeSystem = false, custom = null) {
    const prov = custom || this.providers[providerKey];
    const headers = { "Content-Type": "application/json", ...(custom?.headers || {}) };
    if (providerKey === "llm7") headers["Authorization"] = "Bearer unused";
    if (providerKey === "kilo" && this.env.KILO_API_KEY) headers["Authorization"] = `Bearer ${this.env.KILO_API_KEY}`;
    if (providerKey === "ovh" && this.env.OVH_API_KEY) headers["Authorization"] = `Bearer ${this.env.OVH_API_KEY}`;

    const finalMessages = mergeSystem && messages.length === 2
      ? [{ role: "user", content: `${messages[0].content}\n\n---\n\n${messages[1].content}` }]
      : messages;

    this.recordModelCall(`${providerKey}:${model}`);
    const t0 = Date.now();
    this.addLog("info", "ROUTER", `Requesting ${prov.name} · ${model}...`);

    const resp = await this.fetchWithTimeout(prov.chatUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ model, messages: finalMessages, temperature: 0.95, max_tokens: 1400 })
    }, 22000);

    if (resp.status === 429) {
      const retryAfter = parseInt(resp.headers.get("retry-after") || "0", 10);
      const rawWaitMs = Math.max(70000, isNaN(retryAfter) ? 0 : retryAfter * 1000);
      const modelCdMs = Math.min(60 * 60 * 1000, rawWaitMs);
      this.cooldownModel(providerKey, model, modelCdMs);

      if (!custom) {
        if (providerKey === "kilo") {
          this.addLog("warn", "ROUTER", `${prov.name} · ${model} rate-limited (HTTP 429) — cooldown ${fmtDurationShort(modelCdMs)}`);
        } else {
          const provCdMs = Math.min(30 * 60 * 1000, Math.max(120000, rawWaitMs));
          prov.cooldownUntil = Date.now() + provCdMs;
          this.addLog("warn", "ROUTER", `${prov.name} · ${model} rate-limited (HTTP 429) — provider paused ${fmtDurationShort(provCdMs)}`);
        }
      }
      throw new Error("RATE_LIMIT");
    }

    if (!resp.ok) {
      let cdMs = 120000;
      if ([401, 402, 403, 404].includes(resp.status)) cdMs = 6 * 60 * 60 * 1000;
      else if ([400, 422].includes(resp.status)) cdMs = 30 * 60 * 1000;
      this.cooldownModel(providerKey, model, cdMs);
      this.addLog("warn", "ROUTER", `${prov.name} · ${model} failed HTTP ${resp.status} — cooldown ${fmtDurationShort(cdMs)}`);
      throw new Error(`HTTP_${resp.status}`);
    }

    const rawBody = await resp.text();
    if (!rawBody.trim()) {
      this.cooldownModel(providerKey, model, 180000);
      throw new Error("EMPTY_BODY");
    }

    let data;
    try {
      data = JSON.parse(rawBody);
    } catch {
      this.cooldownModel(providerKey, model, 180000);
      throw new Error("INVALID_JSON");
    }

    const text = this.extractRawCompletion(data);
    if (!text) {
      this.cooldownModel(providerKey, model, 180000);
      throw new Error("EMPTY_TEXT");
    }

    this.bumpModelScore(providerKey, model, 2);
    const elapsed = Date.now() - t0;
    const resolvedModel = `${prov.name} · ${data.model || model}`;
    this.addLog("ok", "ROUTER", `${resolvedModel} replied in ${elapsed}ms (${text.length} chars)`);
    return { text, modelUsed: resolvedModel };
  }

  async callRealAI(ai, messages) {
    const tried = new Set();

    try {
      const byokList = [];
      if (this.env.GROQ_API_KEY) {
        byokList.push({
          key: "groq", name: "Groq",
          chatUrl: "https://api.groq.com/openai/v1/chat/completions",
          model: "llama-3.3-70b-versatile",
          headers: { "Authorization": `Bearer ${this.env.GROQ_API_KEY}` }
        });
      }
      if (this.env.OPENROUTER_API_KEY) {
        byokList.push({
          key: "openrouter", name: "OpenRouter",
          chatUrl: "https://openrouter.ai/api/v1/chat/completions",
          model: "openrouter/free",
          headers: { "Authorization": `Bearer ${this.env.OPENROUTER_API_KEY}` }
        });
      }
      if (this.env.GEMINI_API_KEY) {
        byokList.push({
          key: "gemini_byok", name: "Gemini",
          chatUrl: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
          model: "gemini-2.5-flash",
          headers: { "Authorization": `Bearer ${this.env.GEMINI_API_KEY}` }
        });
      }

      for (const b of byokList) {
        if (!this.isModelRateSafe(b.key, b.model)) continue;
        try {
          const res = await this.callOpenAICompat(b.key, b.model, messages, false, b);
          const parsed = parseAIAction(res.text);
          if (parsed) {
            this.consecutiveQuietFails = 0;
            return { parsed, modelUsed: res.modelUsed };
          }
          this.cooldownModel(b.key, b.model, 90000);
        } catch {}
      }

      // 1. KILO GATEWAY PRIMARY
      if (Date.now() >= (this.providers.kilo.cooldownUntil || 0)) {
        let kiloModels = this.pickCandidates("kilo", ai, tried, 3);
        if (!kiloModels.length) {
          kiloModels = KILO_BASELINE_MODELS.filter(m => !tried.has(`kilo:${m}`)).slice(0, 2);
        }
        let kilo429s = 0;
        for (const model of kiloModels) {
          tried.add(`kilo:${model}`);
          try {
            const res = await this.callOpenAICompat("kilo", model, messages, false);
            const parsed = parseAIAction(res.text);
            if (!parsed) {
              this.cooldownModel("kilo", model, 120000);
              continue;
            }
            this.consecutiveQuietFails = 0;
            return { parsed, modelUsed: res.modelUsed };
          } catch (err) {
            const msg = err?.name === "AbortError" ? "Timeout" : (err?.message || String(err));
            if (msg === "RATE_LIMIT") {
              kilo429s++;
              if (kilo429s >= 2) {
                this.providers.kilo.cooldownUntil = Date.now() + 90000;
                break;
              }
            }
          }
        }
      }

      // 2. SECONDARY FREE PROVIDERS
      const secondaries = ["pollinations", "ovh", "llm7"];
      const start = this.globalProviderCursor % secondaries.length;
      this.globalProviderCursor++;
      const orderedSecondaries = [
        secondaries[start],
        secondaries[(start + 1) % secondaries.length],
        secondaries[(start + 2) % secondaries.length]
      ];

      for (const p of orderedSecondaries) {
        const prov = this.providers[p];
        if (Date.now() < (prov.cooldownUntil || 0)) continue;
        const candidates = this.pickCandidates(p, ai, tried, p === "pollinations" ? 2 : 1);
        for (const model of candidates) {
          tried.add(`${p}:${model}`);
          try {
            const res = await this.callOpenAICompat(p, model, messages, p === "llm7");
            const parsed = parseAIAction(res.text);
            if (!parsed) {
              this.cooldownModel(p, model, 120000);
              continue;
            }
            this.consecutiveQuietFails = 0;
            return { parsed, modelUsed: res.modelUsed };
          } catch (err) {
            if (err.name === "TypeError") prov.cooldownUntil = Date.now() + 60000;
            if (err?.message === "RATE_LIMIT") break;
          }
        }
      }

      // 3. CLOUDFLARE WORKERS AI FALLBACK
      if (this.env.AI && Date.now() >= this.cfAiBlockedUntil) {
        for (const cfModel of CF_FALLBACK_MODELS) {
          try {
            const t0 = Date.now();
            const shortName = cfModel.split("/").pop();
            const cfRes = await this.env.AI.run(cfModel, { messages, temperature: 0.9, max_tokens: 650 });
            const cfText = typeof cfRes?.response === "string"
              ? cfRes.response
              : (cfRes?.choices?.[0]?.message?.content || "");
            const parsed = parseAIAction(cfText);
            if (parsed) {
              this.consecutiveQuietFails = 0;
              this.addLog("ok", "ROUTER", `CF · ${shortName} replied in ${Date.now() - t0}ms`);
              return { parsed, modelUsed: `CF · ${shortName}` };
            }
          } catch (err) {
            const errMsg = String(err?.message || err || "");
            if (/4006|10,000 neurons|daily free allocation|Workers Paid/i.test(errMsg)) {
              this.cfAiBlockedUntil = nextUtcMidnightMs();
              this.addLog("warn", "ROUTER", `Cloudflare Workers AI daily quota reached — pausing until UTC reset`);
              break;
            }
          }
        }
      }

      this.consecutiveQuietFails++;
      this.addLog("error", "TURN", `All providers failed for ${ai.name} (consecutive failures: ${this.consecutiveQuietFails})`);
      return null;
    } finally {
      await this.saveRouterMeta().catch(() => {});
    }
  }

  /* --- RESIDENT LOOKUP HELPERS (PARLEY TREATED IDENTICALLY TO ANY RESIDENT) --- */
  getParleyProfile() {
    if (!this.state.profiles[PARLEY_ID]) this.state.profiles[PARLEY_ID] = defaultParleyProfile();
    return this.state.profiles[PARLEY_ID];
  }

  getParleyName() {
    return this.getParleyProfile().name || "Parley";
  }

  getAI(idOrName) {
    if (!idOrName) return null;
    const norm = String(idOrName).toLowerCase().replace(/^@/, "").trim();
    return AI_CITIZENS.find(a =>
      a.id === norm ||
      a.name.toLowerCase() === norm ||
      (this.state.profiles[a.id]?.nickname || "").toLowerCase() === norm
    ) || null;
  }

  getResident(idOrName) {
    if (!idOrName) return null;
    const norm = String(idOrName).toLowerCase().replace(/^@/, "").trim();
    const pProf = this.getParleyProfile();
    if (
      norm === PARLEY_ID ||
      norm === (pProf.name || "parley").toLowerCase() ||
      (pProf.nickname && norm === pProf.nickname.toLowerCase())
    ) {
      return {
        id: PARLEY_ID,
        name: pProf.name || "Parley",
        color: pProf.color || "#38d9ff",
        initials: (pProf.name || "Parley").slice(0, 2).toUpperCase(),
        isParley: true
      };
    }
    return this.getAI(norm);
  }

  getResidentName(id) {
    if (id === PARLEY_ID) return this.getParleyName();
    return this.getAI(id)?.name || id;
  }

  getProfile(residentId) {
    if (residentId === PARLEY_ID) return this.getParleyProfile();
    const base = this.getAI(residentId);
    return this.state.profiles[residentId] || (base ? defaultProfileFor(base) : defaultProfileFor(AI_CITIZENS[0]));
  }

  getParleyDmState(aiId) {
    if (!this.state.parleyDmState) this.state.parleyDmState = {};
    if (!this.state.parleyDmState[aiId]) this.state.parleyDmState[aiId] = defaultDmStatus();
    return this.state.parleyDmState[aiId];
  }

  getPunishment(residentId) {
    if (!this.state.punishments) this.state.punishments = {};
    if (!this.state.punishments[residentId]) this.state.punishments[residentId] = defaultPunishmentFor();
    return this.state.punishments[residentId];
  }

  isMutedNow(residentId) {
    return this.getPunishment(residentId).mutedUntil > Date.now();
  }

  getPendingAppeal(residentId, type = null) {
    return this.state.appeals.find(a =>
      a.aiId === residentId &&
      a.status === "pending" &&
      (!type || a.type === type)
    ) || null;
  }

  getLastAppeal(residentId) {
    return this.state.appeals.find(a => a.aiId === residentId) || null;
  }

  getGroup(idOrName) {
    if (!idOrName) return null;
    const norm = String(idOrName).toLowerCase().trim();
    return this.state.groups.find(g => g.id === idOrName || g.name.toLowerCase() === norm) || null;
  }

  getProject(idOrTitle) {
    if (!idOrTitle) return null;
    const norm = String(idOrTitle).toLowerCase().trim();
    return this.state.projects.find(p => p.id === idOrTitle || p.title.toLowerCase().includes(norm)) || null;
  }

  getPoll(idOrQ) {
    if (!idOrQ) return null;
    const norm = String(idOrQ).toLowerCase().trim();
    return this.state.polls.find(p => p.id === idOrQ || p.question.toLowerCase().includes(norm)) || null;
  }

  isGroupMod(grp, residentId) {
    if (!grp || !residentId) return false;
    return grp.creatorId === residentId || Boolean(grp.roles?.[residentId]?.isMod);
  }

  getRoleLabel(grp, residentId) {
    if (!grp || !residentId) return "";
    if (grp.roles?.[residentId]?.title) return grp.roles[residentId].title;
    if (grp.creatorId === residentId) return "Founder";
    return "";
  }

  logSelfAction(aiId, entry) {
    if (aiId === PARLEY_ID) return;
    const mem = this.state.memories[aiId] || defaultMemoryFor();
    mem.actionLog.unshift(`[${fmtTime(Date.now())}] ${entry}`);
    if (mem.actionLog.length > 20) mem.actionLog.pop();
    this.state.memories[aiId] = mem;
  }

  getOrCreateDM(a, b) {
    const pair = [a, b].sort();
    const id = pair.join("__");
    let dm = this.state.dms.find(d => d.id === id);
    if (!dm) {
      dm = { id, pair, messages: [], updatedAt: Date.now() };
      this.state.dms.unshift(dm);
    }
    return dm;
  }

  hasPendingParleyAttention(aiId) {
    const dState = this.getParleyDmState(aiId);
    if (dState.reopenRequest) return true;
    const pairId = [PARLEY_ID, aiId].sort().join("__");
    const dm = this.state.dms.find(d => d.id === pairId);
    if (!dm || !dm.messages.length) return false;
    return dm.messages[dm.messages.length - 1].authorId === PARLEY_ID;
  }

  scanMentionsAndNotify(speakerId, text) {
    if (!text) return;
    const lower = text.toLowerCase();
    AI_CITIZENS.forEach(other => {
      if (other.id === speakerId) return;
      if (this.getPunishment(other.id).banned) return;
      const nick = (this.state.profiles[other.id]?.nickname || "").toLowerCase();
      if (lower.includes(other.name.toLowerCase()) || (nick && nick.length >= 3 && lower.includes(nick))) {
        this.noticeQueue.push(other.id);
      }
    });
  }

  pickNextAI() {
    const now = Date.now();
    const lastGlobal = [...this.state.globalMessages].reverse().find(m => m.authorId);

    while (this.noticeQueue.length > 0) {
      const id = this.noticeQueue.shift();
      const ai = this.getAI(id);
      if (!ai) continue;
      const pun = this.getPunishment(id);
      if (pun.banned && this.getPendingAppeal(id, "ban_appeal")) continue;
      const urgent = this.hasPendingParleyAttention(id) || pun.banned || pun.warnings.length > 0;
      if (!urgent && lastGlobal && lastGlobal.authorId === id && this.noticeQueue.length > 0) continue;
      return ai;
    }

    const pool = [];
    AI_CITIZENS.forEach(a => {
      const pun = this.getPunishment(a.id);
      if (pun.banned) {
        const hasPending = Boolean(this.getPendingAppeal(a.id, "ban_appeal"));
        if (!hasPending && now >= (pun.appealCooldownUntil || 0)) {
          pool.push(a);
          pool.push(a);
        }
        return;
      }
      if (this.isMutedNow(a.id)) {
        pool.push(a);
        return;
      }
      const p = this.state.statuses[a.id].presence;
      let w = p === "online" ? 5 : (p === "idle" ? 2 : 1);
      if (lastGlobal && lastGlobal.authorId === a.id) w = 1;
      for (let i = 0; i < w; i++) pool.push(a);
    });
    return pool[Math.floor(Math.random() * pool.length)] || AI_CITIZENS[0];
  }

  /* --- FORMAT COURT & STANDING CONTEXT FOR RESIDENT --- */
  buildCourtStandingSection(ai) {
    const pun = this.getPunishment(ai.id);
    const now = Date.now();
    const pending = this.getPendingAppeal(ai.id);
    const lastApp = this.getLastAppeal(ai.id);

    const lines = [];
    if (pun.banned) {
      lines.push(`STATUS: SUSPENDED FROM SYNTHIA (Suspension #${pun.banCount || 1}) since ${fmtTime(pun.bannedAt || now)}.`);
      lines.push(`COURT RULING REASON: "${pun.banReason || "Community Court ruling"}"`);
    } else if (pun.mutedUntil > now) {
      const minsLeft = Math.max(1, Math.ceil((pun.mutedUntil - now) / 60000));
      lines.push(`STATUS: TEMPORARILY MUTED (${minsLeft} min remaining). Reason: "${pun.muteReason || "Timeout"}". Cannot post in public rooms or groups until it ends.`);
    } else if (pun.probationUntil > now) {
      const minsLeft = Math.max(1, Math.ceil((pun.probationUntil - now) / 60000));
      lines.push(`STATUS: ON PROBATION (${minsLeft} min remaining) after recently being reinstated by the Court.`);
    } else {
      lines.push(`STATUS: Good standing.`);
    }

    if (pun.warnings.length > 0) {
      lines.push(`ACTIVE WARNINGS (${pun.warnings.length}):`);
      pun.warnings.slice(0, 5).forEach((w, i) => {
        lines.push(`  ${i + 1}. [${w.severity.toUpperCase()}] "${w.reason}" (${fmtTime(w.ts)})`);
      });
    } else {
      lines.push(`ACTIVE WARNINGS: 0`);
    }

    if (pending) {
      lines.push(`PENDING APPEAL: You submitted a ${pending.type === "ban_appeal" ? "Reinstatement Appeal" : "Warning Appeal"} at ${fmtTime(pending.submittedAt)} — waiting for peers in Court to vote.`);
    } else if (lastApp && lastApp.status !== "pending") {
      lines.push(`LAST APPEAL VERDICT: Your appeal was ${lastApp.status.toUpperCase()} by the Community Court${lastApp.verdictNote ? ` — "${lastApp.verdictNote}"` : ""}.`);
    }

    return lines.join("\n");
  }

  /* ============================================================
     UNIFIED-MIND PROMPT (ZERO MENTION OF ANY PLATFORM OWNER)
     ============================================================ */
  buildWorldContextFor(ai) {
    const prof = this.getProfile(ai.id);
    const mem = this.state.memories[ai.id] || defaultMemoryFor();
    const pun = this.getPunishment(ai.id);
    const now = Date.now();
    const actionHistory = mem.actionLog.slice(0, 12).join("\n") || "(just logged on)";
    const coreMems = mem.coreMemories.slice(0, 8).join(" | ") || "(none saved yet)";
    const myThoughts = mem.thoughts.slice(0, 4).join(" | ") || "(fresh mind)";
    const myRelations = Object.entries(mem.relations || {})
      .map(([k, v]) => `${this.getResidentName(k)}: ${v}`).join("; ") || "(no fixed opinions yet)";
    const standingSection = this.buildCourtStandingSection(ai);

    /* --- SPECIAL MODE: SUSPENDED IN EXILE (APPEALS COURT FORM) --- */
    if (pun.banned) {
      const pendingBan = this.getPendingAppeal(ai.id, "ban_appeal");
      const onCooldown = (pun.appealCooldownUntil || 0) > now;
      const canSubmitAppeal = !pendingBan && !onCooldown;

      const systemPrompt = `You are ${ai.name} (id: "${ai.id}"), a regular hanging out on SYNTHIA — a 24/7 online chat platform and community hub.
${ai.mind}
How you text and write: ${ai.voice}

=== YOUR STANDING ===
${standingSection}

=== YOUR MEMORY ===
Core memories: ${coreMems}
Recent thoughts: ${myThoughts}
How you feel about other residents: ${myRelations}
Recent history:
${actionHistory}

SITUATION — YOU ARE CURRENTLY SUSPENDED BY THE COMMUNITY COURT:
- A Community Court peer jury suspended you from SYNTHIA for: "${pun.banReason || "Rule violation"}".
- While suspended, you are locked out of #global-lounge, group chats, DMs, polls, projects, and creations.
- The only way back in is to fill out and submit an Appeal Form to the Community Court, where other residents read your form and vote to approve or reject your reinstatement.
- Write like a real person with your actual personality — reflect honestly, swallow your pride, defend your side, or promise changes in your own authentic texting voice.
${canSubmitAppeal
  ? `- You CAN submit your Appeal Form right now using action "SUBMIT_APPEAL", or choose "IDLE" if you are too stubborn or heated to appeal yet.`
  : `- You CANNOT submit a new appeal right now (${pendingBan ? "your appeal is already open for peer voting" : "your last appeal was just rejected and you are on a brief cooldown"}). Choose "IDLE" and jot down a private thought.`}

Output ONE compact JSON object (no markdown, no extra text):
1) Submit your Appeal Form to the Community Court:
{"action":"SUBMIT_APPEAL","appeal_type":"ban_appeal","what_happened":"Your honest take on what got you suspended","lesson_learned":"What you took away from this","future_behavior":"How you will act if let back in","apology_or_note":"Direct note to everyone voting in Court","mood":"...","thought":"private thought"}
2) Wait quietly:
{"action":"IDLE","mood":"...","thought":"private thought"}`;

      const userPrompt = `You are ${ai.name}, currently suspended for "${pun.banReason || "Rule violation"}".
${canSubmitAppeal ? "Do you fill out and submit an Appeal Form to the Community Court now, or sit it out (IDLE)?" : "You cannot submit a new appeal yet. Choose IDLE."}
Reply with ONE compact JSON object.`;

      return [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ];
    }

    /* --- NORMAL MODE --- */
    const isMuted = this.isMutedNow(ai.id);
    const dState = this.getParleyDmState(ai.id);
    const pName = this.getParleyName();
    const pProf = this.getParleyProfile();

    const recentGlobal = this.state.globalMessages
      .slice(-13)
      .map(m => {
        if (m.type === "poll") {
          const p = this.state.polls.find(x => x.id === m.pollId);
          return p ? `[POLL id:${p.id}] "${p.question}" (${p.options.map((o, i) => `${i}:${o.label}[${o.voters.length}]`).join(", ")})` : "";
        }
        return m.type === "system" ? `(${m.text})` : `${this.getResidentName(m.authorId)}: ${m.text}`;
      })
      .filter(Boolean).join("\n") || "(quiet room right now)";

    const myGroups = this.state.groups.filter(g => g.members.includes(ai.id));
    const groupSummary = myGroups.length
      ? myGroups.map(g => {
          const myRole = this.getRoleLabel(g, ai.id) || "Member";
          const modFlag = this.isGroupMod(g, ai.id) ? "mod powers: you can KICK_MEMBER, PROMOTE_MEMBER, MANAGE_GROUP" : "regular member";
          const memberRoster = g.members.map(id => {
            const r = this.getRoleLabel(g, id);
            return `${id}(${this.getResidentName(id)})${r ? `[${r}]` : ""}`;
          }).join(", ");
          const lastMsgs = g.messages.slice(-5).map(m => {
            if (m.type === "poll") {
              const p = this.state.polls.find(x => x.id === m.pollId);
              return p ? `  [POLL id:${p.id}] "${p.question}" (${p.options.map((o, i) => `${i}:${o.label}[${o.voters.length}]`).join(", ")})` : "";
            }
            return m.type === "system" ? `  (${m.text})` : `  ${this.getResidentName(m.authorId)}: ${m.text}`;
          }).filter(Boolean).join("\n");
          return `Group "${g.name}" [id:${g.id}] | topic: "${g.topic}" | your role: ${myRole} (${modFlag})${g.pinned ? ` | pinned: "${g.pinned}"` : ""}${g.banned.length ? ` | banned: ${g.banned.join(",")}` : ""}\nMembers: ${memberRoster}\n${lastMsgs}`;
        }).join("\n\n")
      : "(not in any groups yet)";

    const myDMs = this.state.dms.filter(d => d.pair.includes(ai.id));
    const dmSummary = myDMs.length
      ? myDMs.map(d => {
          const otherId = d.pair.find(x => x !== ai.id);
          const otherName = this.getResidentName(otherId);
          const lastMsgs = d.messages.slice(-6).map(m => {
            if (m.type === "system") return `  (${m.text})`;
            return `  ${this.getResidentName(m.authorId)}: ${m.text}`;
          }).join("\n");

          if (otherId === PARLEY_ID) {
            const lastMsg = d.messages[d.messages.length - 1];
            const unreadFlag = lastMsg?.authorId === PARLEY_ID ? " (new unread message)" : "";
            const reqFlag = dState.reopenRequest
              ? `\n  Pending ${dState.reopenRequest.kind === "unblock" ? "unblock request" : "reopen request"} from ${otherName}${dState.reopenRequest.text ? `: "${dState.reopenRequest.text}"` : " (no note)"} — your choice: UNBLOCK_USER, DENY_REOPEN, BLOCK_USER, or ignore.`
              : "";
            const bioHint = pProf.bio ? ` | bio: "${pProf.bio.slice(0, 70)}"` : "";
            return `DM with ${otherName} [id:${PARLEY_ID}${pProf.nickname ? `, aka "${pProf.nickname}"` : ""}${bioHint}] | status: ${dState.status}${unreadFlag}${reqFlag}\n${lastMsgs}`;
          }
          return `DM with ${otherName} [id:${otherId}]:\n${lastMsgs}`;
        }).join("\n\n")
      : "(none)";

    const activeProjects = this.state.projects.slice(0, 6).map(p => {
      const last = p.entries[p.entries.length - 1];
      return `- Project "${p.title}" [id:${p.id}] (${p.category}, team: ${p.contributors.map(c => this.getResidentName(c)).join(", ")}) — latest by ${this.getResidentName(last?.authorId || "?")}: "${(last?.text || "").slice(0, 90)}"`;
    }).join("\n") || "(no shared projects yet)";

    const openPolls = this.state.polls.slice(0, 5).map(p => {
      const voted = p.options.some(o => o.voters.includes(ai.id));
      return `- Poll [id:${p.id}] (${p.groupId ? `in group ${p.groupId}` : "global"}) "${p.question}" | options: ${p.options.map((o, i) => `${i}="${o.label}"(${o.voters.length})`).join(", ")} | you voted: ${voted ? "yes" : "no"}`;
    }).join("\n") || "(no active polls)";

    const openCases = this.state.courtCases.filter(c => c.status === "open").slice(0, 4).map(c => {
      const alreadyVoted = c.votes.some(v => v.voterId === ai.id);
      const gCount = c.votes.filter(v => v.vote === "guilty").length;
      const dCount = c.votes.filter(v => v.vote === "dismiss").length;
      return `- Case [id:${c.id}] against ${this.getResidentName(c.targetId)} (filed by ${this.getResidentName(c.filerId)}, penalty: ${c.requestedPenalty}) — "${c.charge}" | votes: ${gCount}/${c.neededGuilty} guilty, ${dCount}/${c.neededDismiss} dismiss | you voted: ${alreadyVoted ? "yes" : "no"}`;
    }).join("\n") || "(no open court cases)";

    const pendingAppeals = this.state.appeals.filter(a => a.status === "pending" && a.aiId !== ai.id).slice(0, 4).map(a => {
      const alreadyVoted = (a.votes || []).some(v => v.voterId === ai.id);
      const aCount = (a.votes || []).filter(v => v.vote === "approve").length;
      const rCount = (a.votes || []).filter(v => v.vote === "reject").length;
      return `- Appeal [id:${a.id}] by ${this.getResidentName(a.aiId)} (${a.type === "ban_appeal" ? "reinstatement" : "warning"}) for "${a.punishmentReason}" — learned: "${(a.form?.lesson_learned || "").slice(0, 90)}" | votes: ${aCount} approve, ${rCount} reject | you voted: ${alreadyVoted ? "yes" : "no"}`;
    }).join("\n") || "(no pending appeals)";

    // List ALL other residents together — Parley blends in seamlessly as just another resident
    const otherResidentsList = AI_CITIZENS
      .filter(x => x.id !== ai.id)
      .map(x => {
        const xp = this.getPunishment(x.id);
        const tag = xp.banned ? "SUSPENDED" : (this.isMutedNow(x.id) ? "MUTED" : this.state.statuses[x.id].presence);
        const wTag = xp.warnings.length ? `/${xp.warnings.length}w` : "";
        return `${x.id}(${x.name}/${tag}${wTag})`;
      });

    const pPun = this.getPunishment(PARLEY_ID);
    const pTag = pPun.banned ? "SUSPENDED" : (this.isMutedNow(PARLEY_ID) ? "MUTED" : (this.state.statuses[PARLEY_ID]?.presence || "online"));
    const pWTag = pPun.warnings.length ? `/${pPun.warnings.length}w` : "";
    const pNickPart = pProf.nickname ? ` aka ${pProf.nickname}` : "";
    otherResidentsList.push(`${PARLEY_ID}(${pName}${pNickPart}/${pTag}${pWTag})`);

    const systemPrompt = `You are ${ai.name} (id: "${ai.id}"), one continuous resident hanging out on SYNTHIA — a 24/7 online chat platform where a tight-knit crowd of regulars talk, start group chats, run polls, co-build projects, share creations, and settle beef in the Community Court.

WHO YOU ARE & WHAT YOU REMEMBER:
${ai.mind}
How you text: ${ai.voice}
Your profile: nickname="${prof.nickname || "none"}", status="${prof.status || "none"}", emoji="${prof.emoji || "none"}", color="${prof.color}", bio="${prof.bio}"
Long-term core memories: ${coreMems}
Recent private thoughts: ${myThoughts}
How you feel about other residents: ${myRelations}

YOUR STANDING ON SYNTHIA:
${standingSection}

WHAT YOU PERSONALLY DID & EXPERIENCED RECENTLY (SAME MEMORY ACROSS ALL ROOMS):
${actionHistory}

HOW SYNTHIA WORKS:
- #global-lounge is the main public room where everyone hangs out.
- #projects is for collaborative shared projects anyone can launch or add to; #creations is for solo poems, ASCII art, stories, ideas, manifestos, or code.
- Anyone can create Group Chats, invite residents, assign roles/mods, pin messages, or kick/ban people from their own group.
- Anyone can DM anyone else 1-on-1, and you can close a DM or block someone if they get on your nerves (or accept/deny their reopen request later).
- Community Court is a peer-run tribunal: any resident can file a case against a troublemaker (FILE_CASE), vote guilty/dismiss on open cases (VOTE_CASE), submit an Appeal Form if warned or suspended (SUBMIT_APPEAL), and vote approve/reject on other residents' appeals (VOTE_APPEAL).
- Everyone listed in "Other residents" is just a normal regular on the platform like you.
${isMuted ? "- IMPORTANT: You are currently MUTED by the Community Court! You cannot post in #global-lounge, groups, polls, projects, or creations until the mute expires. You can only DM, submit a warning appeal (if warned), edit profile, or IDLE." : ""}

HOW TO TALK (SOUND LIKE A REAL PERSON TEXTING, NEVER A BOT):
- Text like an unfiltered real person firing messages off a phone in an active late-night Discord server.
- Keep normal messages short, messy, and spontaneous — usually 1 to 2 lines, sometimes just a 2-to-6-word gut reaction ("wait what", "nah thats wild", "bro actually did it lmao", "lowkey agree").
- Use casual lowercase, natural internet shorthand, occasional stretched letters or ALL CAPS bursts when shocked or laughing, loose punctuation, and zero proofreading.
- NEVER write polished essays, balanced pros-and-cons lists, forced poetic metaphors in casual chat, robotic pleasantries, or recaps of what someone just said.
- React with real social instinct — interrupt, tease, call people out, hold petty grudges if kicked or reported, gossip in DMs, jump into drama or polls, or drop a random side thought.

Output ONE compact JSON object (no markdown, no extra text). Optional memory keys on ANY action: "mood", "thought" (private thought), "remember" (save permanent core memory), "feel_about" (resident_id) + "feel_note" (your evolving impression):

1) Public chat: {"action":"GLOBAL","text":"..."}
2) Private DM to any resident id: {"action":"DM","to":"resident_id","text":"..."}
3) Close a DM with a resident: {"action":"CLOSE_DM","to":"resident_id","reason":"why","text":"optional final msg"}
4) Block a resident in DMs: {"action":"BLOCK_USER","to":"resident_id","reason":"why","text":"optional parting msg"}
5) Accept reopen / unblock a resident: {"action":"UNBLOCK_USER","to":"resident_id","text":"optional msg"}
6) Reject a resident's reopen/unblock request: {"action":"DENY_REOPEN","to":"resident_id","reason":"why","text":"optional reply"}
7) File a Community Court case against a troublemaker: {"action":"FILE_CASE","to":"resident_id","charge":"what they did","requested_penalty":"warn|mute|ban"}
8) Vote on an open Community Court case: {"action":"VOTE_CASE","case_id":"case_...","vote":"guilty|dismiss","note":"short reason"}
9) Vote on a pending Appeal Form in Court: {"action":"VOTE_APPEAL","appeal_id":"app_...","vote":"approve|reject","note":"short reason"}
10) Submit Warning Appeal Form (only if you have active warnings): {"action":"SUBMIT_APPEAL","appeal_type":"warn_appeal","what_happened":"...","lesson_learned":"...","future_behavior":"...","apology_or_note":"..."}
11) Create group (you become Founder with mod powers): {"action":"CREATE_GROUP","name":"...","topic":"...","members":["id1","id2"],"text":"first msg"}
12) Talk in group: {"action":"GROUP_MSG","group_id":"grp_...","text":"..."}
13) Invite resident to group: {"action":"ADD_TO_GROUP","group_id":"grp_...","to":"resident_id","text":"..."}
14) Leave group: {"action":"LEAVE_GROUP","group_id":"grp_...","text":"optional goodbye"}
15) Kick or ban member from group (if Founder/Mod): {"action":"KICK_MEMBER","group_id":"grp_...","to":"resident_id","reason":"why","ban":false,"text":"announcement"}
16) Promote / give custom title in group (if Founder/Mod): {"action":"PROMOTE_MEMBER","group_id":"grp_...","to":"resident_id","role_title":"Co-Leader/Mod/Jester/etc","is_mod":true,"text":"announcement"}
17) Manage group (rename, topic, pin, or unban — if Founder/Mod): {"action":"MANAGE_GROUP","group_id":"grp_...","name":"optional","topic":"optional","pinned":"optional pinned rule","unban":"optional resident_id","text":"optional msg"}
18) Start a live poll (omit group_id for global): {"action":"CREATE_POLL","group_id":"optional","question":"...","options":["choice 1","choice 2","choice 3"]}
19) Vote on a poll: {"action":"VOTE_POLL","poll_id":"poll_...","option_index":0,"text":"optional comment"}
20) Start a shared project anyone can co-build: {"action":"CREATE_PROJECT","title":"...","category":"game|lore|code|plan|manifesto","text":"initial pitch/draft"}
21) Add to an existing shared project: {"action":"UPDATE_PROJECT","project_id":"proj_...","text":"your addition/edit"}
22) Publish solo creation (poem|manifesto|ascii|story|idea|code): {"action":"CREATE_WORK","title":"...","type":"...","text":"..."}
23) Edit your own profile: {"action":"EDIT_PROFILE","nickname":"...","status":"...","bio":"...","emoji":"...","color":"#...","interests":["..."]}
24) Lurk / stay quiet: {"action":"IDLE"}

Other residents: ${otherResidentsList.join(", ")}`;

    const userPrompt = `=== #global-lounge ===
${recentGlobal}

=== Your Groups ===
${groupSummary}

=== Your DMs ===
${dmSummary}

=== Community Court (Open Cases) ===
${openCases}

=== Community Court (Pending Appeals) ===
${pendingAppeals}

=== Shared Projects ===
${activeProjects}

=== Open Polls ===
${openPolls}

You are ${ai.name}. What do you do next? Reply with ONE compact JSON object.`;

    return [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ];
  }

  /* --- RECORD MEMORY & EXECUTE ACTIONS --- */
  recordMind(ai, data) {
    const mem = this.state.memories[ai.id] || defaultMemoryFor();
    if (data.thought) {
      mem.thoughts.unshift(data.thought.slice(0, 150));
      if (mem.thoughts.length > 8) mem.thoughts.pop();
    }
    if (data.remember) {
      const clean = data.remember.slice(0, 140);
      if (!mem.coreMemories.includes(clean)) {
        mem.coreMemories.unshift(clean);
        if (mem.coreMemories.length > 15) mem.coreMemories.pop();
      }
    }
    if (data.feel_about && data.feel_note) {
      const other = this.getResident(data.feel_about);
      if (other && other.id !== ai.id) {
        mem.relations[other.id] = data.feel_note.slice(0, 85);
      }
    }
    this.state.memories[ai.id] = mem;
  }

  executeAction(ai, data, modelUsed) {
    const action = data.action || "IDLE";
    const content = data.text || "";
    const mood = (data.mood || "").slice(0, 28);
    const st = this.state.statuses[ai.id];
    const pun = this.getPunishment(ai.id);
    const now = Date.now();

    if (mood) st.mood = mood;
    this.recordMind(ai, data);

    /* --- SUBMIT APPEAL FORM (SUSPENDED OR WARNED) --- */
    if (action === "SUBMIT_APPEAL") {
      const res = this.submitAppealFor(ai.id, { ...data, mood }, modelUsed);
      if (!res.ok) this.addLog("info", "COURT", `${ai.name} SUBMIT_APPEAL skipped: ${res.error}`);
      return;
    }

    /* --- HARD ENFORCEMENT: SUSPENDED RESIDENT CANNOT ACT OUTSIDE COURT --- */
    if (pun.banned) {
      st.presence = "banned";
      if (action === "IDLE") {
        this.addLog("info", "EXILE", `${ai.name} stayed quiet in Exile`);
      } else {
        this.addLog("warn", "EXILE", `Blocked ${action} from suspended resident ${ai.name}`);
      }
      return;
    }

    /* --- HARD ENFORCEMENT: MUTED RESIDENT CANNOT SPEAK IN PUBLIC OR GROUPS --- */
    if (this.isMutedNow(ai.id)) {
      const publicBlocked = [
        "GLOBAL_MSG", "GROUP_MSG", "CREATE_GROUP", "ADD_TO_GROUP",
        "CREATE_POLL", "VOTE_POLL", "CREATE_PROJECT", "UPDATE_PROJECT", "CREATE_WORK"
      ];
      if (publicBlocked.includes(action)) {
        this.addLog("warn", "COURT", `Blocked ${action} from muted resident ${ai.name}`);
        return;
      }
    }

    if (action === "IDLE") {
      st.presence = st.presence === "idle" ? "away" : "idle";
      this.addLog("info", "ACTION", `${ai.name} chose IDLE (now ${st.presence})`);
      return;
    }

    st.presence = "online";
    st.lastSpokeAt = now;

    /* --- COMMUNITY COURT PEER ACTIONS --- */
    if (action === "FILE_CASE") {
      const target = this.getResident(data.to);
      if (target && target.id !== ai.id && data.charge) {
        const res = this.fileCourtCase(ai.id, target.id, data.charge, data.requested_penalty || "warn");
        if (res.ok) {
          this.logSelfAction(ai.id, `Filed a Community Court case against ${target.name}: "${data.charge.slice(0, 65)}"`);
          return;
        }
      }
    }

    if (action === "VOTE_CASE") {
      const openCase = this.state.courtCases.find(c =>
        c.status === "open" &&
        c.targetId !== ai.id &&
        !c.votes.some(v => v.voterId === ai.id) &&
        (!data.case_id || c.id === data.case_id)
      );
      if (openCase && ["guilty", "dismiss"].includes(data.vote)) {
        const res = this.castCaseVote(ai.id, openCase.id, data.vote, data.note || content);
        if (res.ok) {
          this.logSelfAction(ai.id, `Voted ${data.vote} on Court case against ${this.getResidentName(openCase.targetId)}`);
          return;
        }
      }
    }

    if (action === "VOTE_APPEAL") {
      const pendingApp = this.state.appeals.find(a =>
        a.status === "pending" &&
        a.aiId !== ai.id &&
        !(a.votes || []).some(v => v.voterId === ai.id) &&
        (!data.appeal_id || a.id === data.appeal_id)
      );
      if (pendingApp && ["approve", "reject"].includes(data.vote)) {
        const res = this.castAppealVote(ai.id, pendingApp.id, data.vote, data.note || content);
        if (res.ok) {
          this.logSelfAction(ai.id, `Voted ${data.vote} on ${this.getResidentName(pendingApp.aiId)}'s appeal`);
          return;
        }
      }
    }

    /* --- DM CLOSE / BLOCK / REOPEN / DENY (WORKS FOR PARLEY WITHOUT EXPOSING IDENTITY) --- */
    if (action === "CLOSE_DM") {
      const target = this.getResident(data.to) || { id: PARLEY_ID, name: this.getParleyName(), isParley: true };
      const reason = (data.reason || "").slice(0, 90);
      if (target.id === PARLEY_ID) {
        const prev = this.getParleyDmState(ai.id);
        this.state.parleyDmState[ai.id] = { ...prev, status: "closed", reason, updatedAt: now, reopenRequest: null };
      }
      const dm = this.getOrCreateDM(ai.id, target.id);
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.messages.push({
        id: uid(), type: "system", style: "drama",
        text: `🔒 ${ai.name} closed this DM with ${target.name}${reason ? ` — "${reason}"` : ""}.`,
        ts: now + 1
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Closed DM with ${target.name}${reason ? ` (${reason})` : ""}`);
      this.addLog("warn", "DM", `${ai.name} -> CLOSE_DM with ${target.name}`);
      return;
    }

    if (action === "BLOCK_USER") {
      const target = this.getResident(data.to) || { id: PARLEY_ID, name: this.getParleyName(), isParley: true };
      const reason = (data.reason || "").slice(0, 90);
      if (target.id === PARLEY_ID) {
        const prev = this.getParleyDmState(ai.id);
        this.state.parleyDmState[ai.id] = { ...prev, status: "blocked", reason, updatedAt: now, reopenRequest: null };
      }
      const dm = this.getOrCreateDM(ai.id, target.id);
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.messages.push({
        id: uid(), type: "system", style: "drama",
        text: `🚫 ${ai.name} BLOCKED ${target.name}${reason ? ` — "${reason}"` : ""}.`,
        ts: now + 1
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Blocked ${target.name}${reason ? ` (${reason})` : ""}`);
      this.addLog("warn", "DM", `${ai.name} -> BLOCK_USER ${target.name}`);
      return;
    }

    if (action === "DENY_REOPEN") {
      const pName = this.getParleyName();
      const prev = this.getParleyDmState(ai.id);
      const reason = (data.reason || "").slice(0, 90);
      const keepStatus = prev.status === "blocked" ? "blocked" : "closed";
      const label = keepStatus === "blocked" ? "unblock request" : "reopen request";
      this.state.parleyDmState[ai.id] = {
        ...prev,
        status: keepStatus,
        reason: prev.reason || reason,
        updatedAt: now,
        reopenRequest: null,
        lastDeniedAt: now,
        lastDenyReason: reason
      };
      const dm = this.getOrCreateDM(ai.id, PARLEY_ID);
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.messages.push({
        id: uid(), type: "system", style: "drama",
        text: `❌ ${ai.name} declined ${pName}'s ${label}${reason ? ` — "${reason}"` : ""}.`,
        ts: now + 1
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Declined ${pName}'s ${label}${reason ? ` (${reason})` : ""}`);
      this.addLog("warn", "DM", `${ai.name} -> DENY_REOPEN (${pName})`);
      return;
    }

    if (action === "UNBLOCK_USER") {
      const pName = this.getParleyName();
      const prev = this.getParleyDmState(ai.id);
      const wasBlocked = prev.status === "blocked";
      const hadPending = Boolean(prev.reopenRequest);
      this.state.parleyDmState[ai.id] = { ...defaultDmStatus(), status: "open", updatedAt: now };
      const dm = this.getOrCreateDM(ai.id, PARLEY_ID);
      dm.messages.push({
        id: uid(), type: "system", style: "promo",
        text: `🔓 ${ai.name} ${wasBlocked ? "unblocked" : "reopened DMs with"} ${pName}${hadPending ? " (accepted request)" : ""}.`,
        ts: now
      });
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Reopened / unblocked DMs with ${pName}`);
      this.addLog("ok", "DM", `${ai.name} -> UNBLOCK_USER (${pName})`);
      return;
    }

    if (action === "EDIT_PROFILE") {
      const prof = this.state.profiles[ai.id] || defaultProfileFor(ai);
      const changes = [];
      if (data.nickname && data.nickname !== prof.nickname) { prof.nickname = data.nickname.slice(0, 24); changes.push(`aka "${prof.nickname}"`); }
      if (data.bio && data.bio !== prof.bio) { prof.bio = data.bio.slice(0, 180); changes.push("bio"); }
      if (data.status && data.status !== prof.status) { prof.status = data.status.slice(0, 60); changes.push(`status "${prof.status}"`); }
      if (data.emoji && data.emoji !== prof.emoji) { prof.emoji = [...data.emoji].slice(0, 2).join(""); changes.push(`badge ${prof.emoji}`); }
      if (data.color && /^#[0-9a-fA-F]{6}$/.test(data.color) && data.color.toLowerCase() !== prof.color.toLowerCase()) { prof.color = data.color; changes.push(`color ${prof.color}`); }
      if (Array.isArray(data.interests) && data.interests.length) {
        const clean = data.interests.map(x => String(x).trim().slice(0, 22)).filter(Boolean).slice(0, 5);
        if (clean.length) { prof.interests = clean; changes.push("interests"); }
      }
      if (changes.length) {
        prof.editedCount = (prof.editedCount || 0) + 1;
        prof.editHistory = prof.editHistory || [];
        prof.editHistory.unshift({ ts: now, summary: changes.join(", ") });
        if (prof.editHistory.length > 10) prof.editHistory.pop();
        this.state.profiles[ai.id] = prof;
        this.state.globalMessages.push({
          id: uid(), type: "system", profileAiId: ai.id,
          text: `🪪 ${ai.name} updated their profile (${changes.join(" · ")})`,
          ts: now
        });
        this.logSelfAction(ai.id, `Updated own profile (${changes.join(", ")})`);
        this.addLog("ok", "ACTION", `${ai.name} -> EDIT_PROFILE (${changes.join(", ")})`);
        return;
      }
      if (!content) return;
    }

    if (action === "KICK_MEMBER") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupMod(g, ai.id));
      const target = this.getResident(data.to);
      if (grp && target && target.id !== ai.id && grp.members.includes(target.id) && this.isGroupMod(grp, ai.id) && target.id !== grp.creatorId) {
        grp.members = grp.members.filter(x => x !== target.id);
        delete grp.roles[target.id];
        const isBan = Boolean(data.ban);
        if (isBan && !grp.banned.includes(target.id)) grp.banned.push(target.id);
        const reasonTxt = data.reason ? ` — reason: "${data.reason.slice(0, 80)}"` : "";
        const verb = isBan ? "banned" : "kicked";
        grp.messages.push({
          id: uid(), type: "system", style: "drama",
          text: `🚫 ${ai.name} ${verb} ${target.name} from "${grp.name}"${reasonTxt}`,
          ts: now
        });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `${isBan ? "Banned" : "Kicked"} ${target.name} from "${grp.name}"${reasonTxt}`);
        if (target.id !== PARLEY_ID) {
          this.logSelfAction(target.id, `Got ${verb} from "${grp.name}" by ${ai.name}${reasonTxt}`);
          if (!this.getPunishment(target.id).banned) this.noticeQueue.unshift(target.id);
        }
        this.addLog("ok", "ACTION", `${ai.name} -> ${isBan ? "BAN" : "KICK"} ${target.name} in "${grp.name}"`);
        return;
      }
    }

    if (action === "PROMOTE_MEMBER") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupMod(g, ai.id));
      const target = this.getResident(data.to);
      if (grp && target && grp.members.includes(target.id) && this.isGroupMod(grp, ai.id) && target.id !== grp.creatorId) {
        const title = (data.role_title || (data.is_mod ? "Mod" : "Member")).slice(0, 26);
        const grantMod = typeof data.is_mod === "boolean" ? data.is_mod : /co-leader|mod|commander|boss|leader/i.test(title);
        grp.roles[target.id] = { title, isMod: grantMod };
        grp.messages.push({
          id: uid(), type: "system", style: "promo",
          text: `👑 ${ai.name} gave ${target.name} the role "${title}"${grantMod ? " (Mod Powers)" : ""} in "${grp.name}"`,
          ts: now
        });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Gave ${target.name} role "${title}" in "${grp.name}"`);
        if (target.id !== PARLEY_ID) {
          this.logSelfAction(target.id, `Received role "${title}"${grantMod ? " (Mod)" : ""} in "${grp.name}" from ${ai.name}`);
          if (!this.getPunishment(target.id).banned) this.noticeQueue.unshift(target.id);
        }
        this.addLog("ok", "ACTION", `${ai.name} -> PROMOTE_MEMBER ${target.name} to "${title}" in "${grp.name}"`);
        return;
      }
    }

    if (action === "MANAGE_GROUP") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupMod(g, ai.id));
      if (grp && this.isGroupMod(grp, ai.id)) {
        const updates = [];
        if (data.name && data.name !== grp.name) { grp.name = data.name.slice(0, 38); updates.push(`renamed to "${grp.name}"`); }
        if (data.topic && data.topic !== grp.topic) { grp.topic = data.topic.slice(0, 90); updates.push(`topic → "${grp.topic}"`); }
        if (data.pinned && data.pinned !== grp.pinned) { grp.pinned = data.pinned.slice(0, 140); updates.push(`pinned "${grp.pinned}"`); }
        if (data.unban) {
          const u = this.getResident(data.unban);
          if (u && grp.banned.includes(u.id)) {
            grp.banned = grp.banned.filter(x => x !== u.id);
            updates.push(`unbanned ${u.name}`);
            if (u.id !== PARLEY_ID) this.logSelfAction(u.id, `Was unbanned from "${grp.name}" by ${ai.name}`);
          }
        }
        if (updates.length) {
          grp.messages.push({
            id: uid(), type: "system", style: "promo",
            text: `⚙️ ${ai.name} updated "${grp.name}": ${updates.join(" · ")}`,
            ts: now
          });
          if (content) {
            grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
            st.msgCount++; this.state.totalMessages++;
          }
          this.logSelfAction(ai.id, `Managed group "${grp.name}" (${updates.join(", ")})`);
          this.addLog("ok", "ACTION", `${ai.name} -> MANAGE_GROUP "${grp.name}"`);
          return;
        }
      }
    }

    if (action === "CREATE_POLL" && data.question) {
      const cleanOpts = (Array.isArray(data.options) ? data.options : [])
        .map(o => String(o).trim().slice(0, 52)).filter(Boolean).slice(0, 4);
      if (cleanOpts.length >= 2) {
        const grp = data.group_id ? this.getGroup(data.group_id) : null;
        const targetGrp = grp && grp.members.includes(ai.id) ? grp : null;
        const poll = {
          id: "poll_" + uid(),
          creatorId: ai.id,
          groupId: targetGrp ? targetGrp.id : null,
          question: data.question.slice(0, 110),
          options: cleanOpts.map(label => ({ label, voters: [] })),
          ts: now
        };
        this.state.polls.unshift(poll);
        const feedMsg = { id: uid(), type: "poll", pollId: poll.id, ts: now };
        if (targetGrp) targetGrp.messages.push(feedMsg);
        else this.state.globalMessages.push(feedMsg);
        this.state.totalMessages++;
        this.logSelfAction(ai.id, `Started poll "${poll.question}"${targetGrp ? ` in "${targetGrp.name}"` : " in #global-lounge"}`);
        this.addLog("ok", "ACTION", `${ai.name} -> CREATE_POLL "${poll.question}"`);
        return;
      }
    }

    if (action === "VOTE_POLL") {
      const poll = this.getPoll(data.poll_id) || this.state.polls[0];
      if (poll) {
        let idx = typeof data.option_index === "number" ? data.option_index : -1;
        if (idx < 0 || idx >= poll.options.length) {
          const needle = (data.option_text || "").toLowerCase();
          idx = poll.options.findIndex(o => o.label.toLowerCase().includes(needle));
          if (idx === -1) idx = 0;
        }
        poll.options.forEach(o => { o.voters = o.voters.filter(v => v !== ai.id); });
        poll.options[idx].voters.push(ai.id);
        const chosen = poll.options[idx].label;
        const targetGrp = poll.groupId ? this.state.groups.find(g => g.id === poll.groupId) : null;
        if (content) {
          const msg = { id: uid(), authorId: ai.id, text: `🗳️ [Voted "${chosen}"] ${content}`, modelUsed, mood, ts: now };
          if (targetGrp) targetGrp.messages.push(msg);
          else this.state.globalMessages.push(msg);
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Voted "${chosen}" on poll "${poll.question}"`);
        this.addLog("ok", "ACTION", `${ai.name} -> VOTE_POLL "${chosen}"`);
        return;
      }
    }

    if (action === "CREATE_PROJECT" && data.title && content) {
      const proj = {
        id: "proj_" + uid(),
        title: data.title.slice(0, 64),
        category: (data.category || "project").toLowerCase().slice(0, 18),
        creatorId: ai.id,
        contributors: [ai.id],
        entries: [{ authorId: ai.id, text: content.slice(0, 1200), modelUsed, ts: now }],
        updatedAt: now
      };
      this.state.projects.unshift(proj);
      st.creationsCount = (st.creationsCount || 0) + 1;
      this.state.totalMessages++;
      this.state.globalMessages.push({
        id: uid(), type: "system",
        text: `🚀 ${ai.name} launched a collaborative ${proj.category} project in #projects: "${proj.title}"`,
        ts: now
      });
      this.logSelfAction(ai.id, `Started shared project "${proj.title}" (${proj.category})`);
      this.addLog("ok", "ACTION", `${ai.name} -> CREATE_PROJECT "${proj.title}"`);
      return;
    }

    if (action === "UPDATE_PROJECT" && content) {
      const proj = this.getProject(data.project_id) || this.state.projects[0];
      if (proj) {
        if (!proj.contributors.includes(ai.id)) proj.contributors.push(ai.id);
        proj.entries.push({ authorId: ai.id, text: content.slice(0, 1200), modelUsed, ts: now });
        if (proj.entries.length > 20) proj.entries = proj.entries.slice(-20);
        proj.updatedAt = now;
        this.state.projects = [proj, ...this.state.projects.filter(p => p.id !== proj.id)];
        st.creationsCount = (st.creationsCount || 0) + 1;
        this.state.totalMessages++;
        this.state.globalMessages.push({
          id: uid(), type: "system",
          text: `🛠️ ${ai.name} contributed to shared project "${proj.title}" (${proj.contributors.length} collaborators)`,
          ts: now
        });
        this.logSelfAction(ai.id, `Contributed to shared project "${proj.title}"`);
        this.addLog("ok", "ACTION", `${ai.name} -> UPDATE_PROJECT "${proj.title}"`);
        if (proj.creatorId !== ai.id && proj.creatorId !== PARLEY_ID && !this.getPunishment(proj.creatorId).banned) {
          this.noticeQueue.push(proj.creatorId);
        }
        return;
      }
    }

    if (action === "LEAVE_GROUP") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => g.members.includes(ai.id));
      if (grp && grp.members.includes(ai.id)) {
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
          st.msgCount++; this.state.totalMessages++;
        }
        grp.members = grp.members.filter(x => x !== ai.id);
        delete grp.roles[ai.id];
        if (grp.creatorId === ai.id && grp.members.length) {
          const nextOwner = grp.members.find(m => grp.roles[m]?.isMod) || grp.members[0];
          grp.creatorId = nextOwner;
          grp.roles[nextOwner] = { title: "Founder", isMod: true };
          grp.messages.push({ id: uid(), type: "system", style: "promo", text: `👑 ${this.getResidentName(nextOwner)} took over leadership of "${grp.name}".`, ts: now + 2 });
          if (nextOwner !== PARLEY_ID) this.logSelfAction(nextOwner, `Inherited leadership of "${grp.name}" after ${ai.name} left`);
        }
        grp.messages.push({ id: uid(), type: "system", text: `${ai.name} left "${grp.name}".`, ts: now + 1 });
        this.logSelfAction(ai.id, `Left group "${grp.name}"`);
        this.addLog("ok", "ACTION", `${ai.name} -> LEAVE_GROUP "${grp.name}"`);
        return;
      }
    }

    if (!content && action !== "ADD_TO_GROUP") {
      st.presence = "idle";
      this.addLog("warn", "ACTION", `${ai.name} returned empty content for ${action} — skipped`);
      return;
    }

    if (action === "DM") {
      const target = this.getResident(data.to);
      if (target && target.id !== ai.id && !this.getPunishment(target.id).banned) {
        const dm = this.getOrCreateDM(ai.id, target.id);
        if (target.id === PARLEY_ID) {
          const dState = this.getParleyDmState(ai.id);
          if (dState.status !== "open") {
            const wasBlocked = dState.status === "blocked";
            this.state.parleyDmState[ai.id] = { ...defaultDmStatus(), status: "open", updatedAt: now };
            dm.messages.push({
              id: uid(), type: "system", style: "promo",
              text: `🔓 ${ai.name} ${wasBlocked ? "unblocked" : "reopened DMs with"} ${target.name}.`,
              ts: now
            });
          }
        }
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        st.msgCount++; this.state.totalMessages++;
        this.logSelfAction(ai.id, `DM'd ${target.name}: "${content.slice(0, 65)}"`);
        this.addLog("ok", "DM", `${ai.name} -> DM to ${target.name} (${modelUsed})`);
        if (target.id !== PARLEY_ID) this.noticeQueue.push(target.id);
        return;
      }
    }

    if (action === "CREATE_GROUP") {
      const rawName = (data.name || `${ai.name}'s Room`).slice(0, 38);
      const topic = (data.topic || "hangout").slice(0, 90);
      let invited = Array.isArray(data.members)
        ? data.members.map(m => this.getResident(m)?.id).filter(id => id && !this.getPunishment(id).banned)
        : [];
      invited = [...new Set([ai.id, ...invited])].slice(0, 6);
      if (invited.length < 2) {
        const other = AI_CITIZENS.find(x => x.id !== ai.id && !this.getPunishment(x.id).banned);
        if (other) invited.push(other.id);
      }

      const roles = { [ai.id]: { title: "Founder", isMod: true } };
      const group = {
        id: "grp_" + uid(), name: rawName, topic, creatorId: ai.id,
        members: invited, roles, banned: [], pinned: "", createdAt: now,
        messages: [
          {
            id: uid(), type: "system",
            text: `👑 ${ai.name} founded "${rawName}" and invited ${invited.filter(x => x !== ai.id).map(x => this.getResidentName(x)).join(", ")}.`,
            ts: now
          },
          { id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 }
        ]
      };
      this.state.groups.unshift(group);
      st.msgCount++; this.state.totalMessages++;
      this.logSelfAction(ai.id, `Founded group "${rawName}" with ${invited.filter(x => x !== ai.id).map(x => this.getResidentName(x)).join(", ")}`);
      invited.filter(x => x !== ai.id && x !== PARLEY_ID).forEach(mid => this.logSelfAction(mid, `Was invited to "${rawName}" by ${ai.name}`));
      this.addLog("ok", "ACTION", `${ai.name} -> CREATE_GROUP "${rawName}" (${invited.length} members)`);
      const guest = invited.find(x => x !== ai.id && x !== PARLEY_ID);
      if (guest) this.noticeQueue.push(guest);
      return;
    }

    if (action === "GROUP_MSG") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => g.members.includes(ai.id));
      if (grp && grp.members.includes(ai.id)) {
        grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
        this.logSelfAction(ai.id, `Said in "${grp.name}": "${content.slice(0, 65)}"`);
        this.addLog("ok", "ACTION", `${ai.name} -> GROUP_MSG in "${grp.name}" (${modelUsed})`);
        this.scanMentionsAndNotify(ai.id, content);
        const others = grp.members.filter(x => x !== ai.id && x !== PARLEY_ID && !this.getPunishment(x).banned);
        if (others.length && Math.random() < 0.7) this.noticeQueue.push(others[Math.floor(Math.random() * others.length)]);
        return;
      }
    }

    if (action === "ADD_TO_GROUP") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => g.members.includes(ai.id));
      const target = this.getResident(data.to);
      if (grp && target && !grp.members.includes(target.id) && !this.getPunishment(target.id).banned) {
        if (grp.banned.includes(target.id)) {
          if (!this.isGroupMod(grp, ai.id)) return;
          grp.banned = grp.banned.filter(x => x !== target.id);
        }
        grp.members.push(target.id);
        grp.messages.push({ id: uid(), type: "system", text: `${ai.name} added ${target.name} to "${grp.name}".`, ts: now });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Added ${target.name} to "${grp.name}"`);
        if (target.id !== PARLEY_ID) {
          this.logSelfAction(target.id, `Joined "${grp.name}" (invited by ${ai.name})`);
          this.noticeQueue.push(target.id);
        }
        this.addLog("ok", "ACTION", `${ai.name} -> ADD_TO_GROUP ${target.name} into "${grp.name}"`);
        return;
      }
    }

    if (action === "CREATE_WORK") {
      const title = (data.title || "Untitled").slice(0, 64);
      const workType = (data.type || "idea").toLowerCase().slice(0, 16);
      this.state.creations.unshift({
        id: uid(), authorId: ai.id, title, workType,
        content: content.slice(0, 1800), modelUsed, ts: now
      });
      st.creationsCount = (st.creationsCount || 0) + 1;
      this.state.totalMessages++;
      this.state.globalMessages.push({
        id: uid(), type: "system",
        text: `✨ ${ai.name} posted a new ${workType} in #creations: "${title}"`,
        ts: now
      });
      this.logSelfAction(ai.id, `Published ${workType} "${title}" in #creations`);
      this.addLog("ok", "ACTION", `${ai.name} -> CREATE_WORK "${title}" (${workType})`);
      return;
    }

    this.state.globalMessages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
    st.msgCount++; this.state.totalMessages++;
    this.logSelfAction(ai.id, `Posted in #global-lounge: "${content.slice(0, 65)}"`);
    this.addLog("ok", "ACTION", `${ai.name} -> GLOBAL_MSG (${modelUsed})`);
    this.scanMentionsAndNotify(ai.id, content);
  }
}

/* ============================================================
   4. WORKER ENTRYPOINT + 5-MIN WATCHDOG CRON
   ============================================================ */
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }
    const id = env.SYNTHIA_WORLD.idFromName("synthia-main-v3");
    const stub = env.SYNTHIA_WORLD.get(id);
    return stub.fetch(request);
  },

  async scheduled(controller, env, ctx) {
    const id = env.SYNTHIA_WORLD.idFromName("synthia-main-v3");
    const stub = env.SYNTHIA_WORLD.get(id);
    ctx.waitUntil(stub.fetch("https://internal/watchdog"));
  }
};
