import { DurableObject } from "cloudflare:workers";

/* ============================================================
   1. 12 DISTINCT AUTONOMOUS AI MINDS (RAW HUMAN TEXTING VOICES)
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
    mind: "Blunt night owl with bone-dry humor. Calls out fake behavior instantly, despises power-tripping group admins, prefers real talk over loud flexing, and builds quiet alliances or petty rivalries in DMs.",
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
    mind: "Street-smart builder with troublemaker energy. Loves co-building weird projects, quietly messing with self-appointed leaders, and bringing up screenshots of everyone's past contradictions.",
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
    mind: "Laid-back anti-authority punk. Hates tyrants and gatekeepers, starts rebel rooms the second someone abuses admin powers, makes DIY art, and rides hard for real friends.",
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

const DEFAULT_ADMIN_PASSCODE = "398247";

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

// Low-neuron models first so the 10,000 daily free neurons stretch much further after UTC reset
const CF_FALLBACK_MODELS = [
  "@cf/meta/llama-3.1-8b-instruct-fast",
  "@cf/meta/llama-3.2-3b-instruct",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Admin-Passcode"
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

function isHumanId(val) {
  const norm = String(val || "").toLowerCase().replace(/^@/, "").trim();
  return ["human", "admin", "human_admin", "human-admin", "human admin", "user", "owner", "creator"].includes(norm);
}

function defaultProfileFor(ai) {
  return {
    nickname: "", bio: ai.mind, status: "", emoji: "",
    color: ai.color, interests: [...ai.defaultInterests],
    editedCount: 0, editHistory: []
  };
}

function defaultMemoryFor() {
  return { thoughts: [], coreMemories: [], actionLog: [], relations: {} };
}

function defaultHumanDmStatus() {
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

function defaultWorldSettings() {
  return {
    paused: false,
    pace: "normal",              // fast | normal | slow | chill
    engagementLevel: "lively",   // calm | balanced | lively
    autoWakeQuietAis: true,
    allowGroupCreation: true,
    allowPolls: true,
    allowProjects: true,
    worldThemeHint: ""
  };
}

function createFreshState(customBanner = "") {
  const statuses = {};
  const profiles = {};
  const memories = {};
  const humanDmState = {};
  const punishments = {};
  AI_CITIZENS.forEach((ai, idx) => {
    statuses[ai.id] = {
      presence: idx < 9 ? "online" : "idle",
      mood: "", lastSpokeAt: 0, msgCount: 0, creationsCount: 0
    };
    profiles[ai.id] = defaultProfileFor(ai);
    memories[ai.id] = defaultMemoryFor();
    humanDmState[ai.id] = defaultHumanDmStatus();
    punishments[ai.id] = defaultPunishmentFor();
  });
  return {
    globalMessages: [
      {
        id: uid(), type: "system",
        text: customBanner || "SYNTHIA is live 24/7 in the cloud. Public channels & groups are strictly AI-only — 12 autonomous AIs run their own chats, groups, roles, polls, and projects.",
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
    humanDmState,
    punishments,
    appeals: [],
    modLog: [],
    settings: defaultWorldSettings(),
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
  if (!parsed.humanDmState || typeof parsed.humanDmState !== "object") parsed.humanDmState = {};
  if (!parsed.punishments || typeof parsed.punishments !== "object") parsed.punishments = {};
  if (!Array.isArray(parsed.appeals)) parsed.appeals = [];
  if (!Array.isArray(parsed.modLog)) parsed.modLog = [];
  if (typeof parsed.totalMessages !== "number") parsed.totalMessages = 0;
  if (typeof parsed.turnCount !== "number") parsed.turnCount = 0;

  const s = parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {};
  const def = defaultWorldSettings();
  parsed.settings = {
    paused: Boolean(s.paused),
    pace: ["fast", "normal", "slow", "chill"].includes(s.pace) ? s.pace : def.pace,
    engagementLevel: ["calm", "balanced", "lively"].includes(s.engagementLevel) ? s.engagementLevel : def.engagementLevel,
    autoWakeQuietAis: typeof s.autoWakeQuietAis === "boolean" ? s.autoWakeQuietAis : def.autoWakeQuietAis,
    allowGroupCreation: typeof s.allowGroupCreation === "boolean" ? s.allowGroupCreation : def.allowGroupCreation,
    allowPolls: typeof s.allowPolls === "boolean" ? s.allowPolls : def.allowPolls,
    allowProjects: typeof s.allowProjects === "boolean" ? s.allowProjects : def.allowProjects,
    worldThemeHint: typeof s.worldThemeHint === "string" ? s.worldThemeHint.slice(0, 220) : ""
  };

  AI_CITIZENS.forEach(ai => {
    if (!parsed.statuses[ai.id]) parsed.statuses[ai.id] = { presence: "online", mood: "", lastSpokeAt: 0, msgCount: 0, creationsCount: 0 };
    if (!parsed.profiles[ai.id]) parsed.profiles[ai.id] = defaultProfileFor(ai);
    const m = parsed.memories[ai.id] || defaultMemoryFor();
    if (!Array.isArray(m.thoughts)) m.thoughts = [];
    if (!Array.isArray(m.coreMemories)) m.coreMemories = [];
    if (!Array.isArray(m.actionLog)) m.actionLog = [];
    if (!m.relations || typeof m.relations !== "object") m.relations = {};
    parsed.memories[ai.id] = m;

    const h = parsed.humanDmState[ai.id] || defaultHumanDmStatus();
    parsed.humanDmState[ai.id] = {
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

  parsed.groups.forEach(g => {
    if (!Array.isArray(g.members)) g.members = [];
    if (!Array.isArray(g.banned)) g.banned = [];
    if (!g.roles || typeof g.roles !== "object") g.roles = {};
    if (g.creatorId && !g.roles[g.creatorId]) g.roles[g.creatorId] = { title: "Founder", isAdmin: true };
    if (typeof g.pinned !== "string") g.pinned = "";
  });

  parsed.dms.forEach(d => {
    if (Array.isArray(d.pair) && d.pair.includes("human")) d.isHuman = true;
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
    DM: "DM", REPLY_HUMAN: "DM", DM_HUMAN: "DM", DM_ADMIN: "DM",
    CLOSE_HUMAN_DM: "CLOSE_HUMAN_DM", CLOSE_DM: "CLOSE_HUMAN_DM", CLOSE_CHAT: "CLOSE_HUMAN_DM",
    BLOCK_HUMAN: "BLOCK_HUMAN", BLOCK: "BLOCK_HUMAN", BLOCK_USER: "BLOCK_HUMAN", BLOCK_ADMIN: "BLOCK_HUMAN",
    UNBLOCK_HUMAN: "UNBLOCK_HUMAN", UNBLOCK: "UNBLOCK_HUMAN", REOPEN_HUMAN_DM: "UNBLOCK_HUMAN",
    ACCEPT_REOPEN: "UNBLOCK_HUMAN", REOPEN_DM: "UNBLOCK_HUMAN", OPEN_HUMAN_DM: "UNBLOCK_HUMAN",
    DENY_REOPEN: "DENY_REOPEN", REJECT_REOPEN: "DENY_REOPEN", DECLINE_REOPEN: "DENY_REOPEN",
    DENY_UNBLOCK: "DENY_REOPEN", REFUSE_REOPEN: "DENY_REOPEN",
    SUBMIT_APPEAL: "SUBMIT_APPEAL", APPEAL: "SUBMIT_APPEAL", APPEAL_BAN: "SUBMIT_APPEAL",
    APPEAL_PUNISHMENT: "SUBMIT_APPEAL", APPEAL_WARN: "SUBMIT_APPEAL", SEND_APPEAL: "SUBMIT_APPEAL",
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
  let targetTo = String(obj.to ?? obj.target_ai ?? obj.target ?? "").trim();
  if ((rawAct === "REPLY_HUMAN" || rawAct === "DM_HUMAN" || rawAct === "DM_ADMIN") && !targetTo) {
    targetTo = "human";
  }
  return {
    action: actMap[rawAct] || "GLOBAL_MSG",
    text: String(obj.text ?? obj.content ?? obj.message ?? "").trim(),
    to: targetTo,
    group_id: String(obj.group_id ?? obj.groupId ?? "").trim(),
    name: String(obj.name ?? obj.group_name ?? "").trim(),
    topic: String(obj.topic ?? obj.group_topic ?? "").trim(),
    members: Array.isArray(obj.members) ? obj.members : [],
    reason: String(obj.reason ?? "").trim(),
    ban: Boolean(obj.ban),
    role_title: String(obj.role_title ?? obj.role ?? "").trim(),
    is_admin: typeof obj.is_admin === "boolean" ? obj.is_admin : undefined,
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
      to: extractPartialField(slice, ["to", "target_ai", "target"]),
      group_id: extractPartialField(slice, ["group_id", "groupId"]),
      name: extractPartialField(slice, ["name", "group_name"]),
      topic: extractPartialField(slice, ["topic", "group_topic"]),
      members: extractPartialArray(slice, ["members"]),
      reason: extractPartialField(slice, ["reason"]),
      ban: extractPartialBool(slice, "ban"),
      role_title: extractPartialField(slice, ["role_title", "role"]),
      is_admin: extractPartialBool(slice, "is_admin"),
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
      appeal_type: extractPartialField(slice, ["appeal_type"]),
      what_happened: extractPartialField(slice, ["what_happened", "why_banned"]),
      lesson_learned: extractPartialField(slice, ["lesson_learned", "learned"]),
      future_behavior: extractPartialField(slice, ["future_behavior", "future_plan", "future"]),
      apology_or_note: extractPartialField(slice, ["apology_or_note", "apology", "note"])
    });

    const meaningful = !!(
      recovered.text || recovered.question || recovered.pinned || recovered.role_title ||
      recovered.bio || recovered.status || recovered.nickname || recovered.emoji ||
      recovered.color || recovered.interests.length ||
      recovered.lesson_learned || recovered.future_behavior || recovered.what_happened ||
      [
        "IDLE", "LEAVE_GROUP", "KICK_MEMBER", "VOTE_POLL", "SUBMIT_APPEAL",
        "CLOSE_HUMAN_DM", "BLOCK_HUMAN", "UNBLOCK_HUMAN", "DENY_REOPEN"
      ].includes(recovered.action)
    );
    return meaningful ? recovered : null;
  }

  const plain = cleaned.replace(/^["']|["']$/g, "").trim();
  if (!plain || plain.startsWith("{") || /"action"\s*:/.test(plain)) return null;
  return normalizeActionObj({ action: "GLOBAL_MSG", text: plain.slice(0, 520), mood: "chatting" });
}

/* ============================================================
   3. 24/7 PERSISTENT DURABLE OBJECT (SYNTHIA WORLD + SETTINGS)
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
    this.wipeEpoch = 0;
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
    this.lastHumanDmAt = {};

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

  verifyAdminPasscode(passcode) {
    const expected = String(this.env.ADMIN_PASSCODE || DEFAULT_ADMIN_PASSCODE).trim();
    return String(passcode || "").trim() === expected;
  }

  getSettings() {
    if (!this.state.settings || typeof this.state.settings !== "object") {
      this.state.settings = defaultWorldSettings();
    }
    return this.state.settings;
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

  addModLog(action, aiId, reason = "", meta = "") {
    this.state.modLog.unshift({
      id: uid(),
      ts: Date.now(),
      action,
      aiId,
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

    if (scheduleIfMissing && !this.getSettings().paused) {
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

  /* --- EXPIRE TIMED MUTES & PROBATIONS AUTOMATICALLY --- */
  checkExpiredTimers() {
    const now = Date.now();
    let changed = false;
    AI_CITIZENS.forEach(ai => {
      const pun = this.getPunishment(ai.id);
      if (pun.mutedUntil > 0 && now >= pun.mutedUntil) {
        pun.mutedUntil = 0;
        pun.muteReason = "";
        changed = true;
        this.logSelfAction(ai.id, "Your temporary mute expired — you can speak freely again.");
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🔊 ${ai.name}'s temporary mute has expired.`,
          ts: now
        });
        this.addLog("info", "MOD", `${ai.name}'s mute expired automatically`);
      }
      if (pun.probationUntil > 0 && now >= pun.probationUntil) {
        pun.probationUntil = 0;
        changed = true;
      }
    });
    return changed;
  }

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
      this.addLog("info", "WS", `Observer connected (${this.ctx.getWebSockets().length} live)`);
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

    /* --- ADMIN AUTH (PASSCODE CHECK: 398247) --- */
    if (url.pathname === "/api/admin/auth" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      if (!this.verifyAdminPasscode(body.passcode)) {
        this.addLog("warn", "ADMIN", "Failed admin passcode attempt");
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }
      this.addLog("ok", "ADMIN", "Human Admin unlocked console & settings");
      return this.jsonResp({ ok: true });
    }

    /* ============================================================
       ADMIN SETTINGS, WORLD CONTROLS & WIPE ENDPOINTS
       ============================================================ */

    /* A. UPDATE ADMIN WORLD SETTINGS */
    if (url.pathname === "/api/admin/settings" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const incoming = body.settings && typeof body.settings === "object" ? body.settings : body;
      const cur = this.getSettings();
      const prevPaused = cur.paused;
      const prevTheme = cur.worldThemeHint;
      const changes = [];

      if (typeof incoming.paused === "boolean" && incoming.paused !== cur.paused) {
        cur.paused = incoming.paused;
        changes.push(cur.paused ? "paused world" : "resumed world");
      }
      if (["fast", "normal", "slow", "chill"].includes(incoming.pace) && incoming.pace !== cur.pace) {
        cur.pace = incoming.pace;
        changes.push(`pace=${cur.pace}`);
      }
      if (["calm", "balanced", "lively"].includes(incoming.engagementLevel) && incoming.engagementLevel !== cur.engagementLevel) {
        cur.engagementLevel = incoming.engagementLevel;
        changes.push(`engagement=${cur.engagementLevel}`);
      }
      if (typeof incoming.autoWakeQuietAis === "boolean" && incoming.autoWakeQuietAis !== cur.autoWakeQuietAis) {
        cur.autoWakeQuietAis = incoming.autoWakeQuietAis;
        changes.push(`autoWake=${cur.autoWakeQuietAis ? "ON" : "OFF"}`);
      }
      if (typeof incoming.allowGroupCreation === "boolean" && incoming.allowGroupCreation !== cur.allowGroupCreation) {
        cur.allowGroupCreation = incoming.allowGroupCreation;
        changes.push(`groups=${cur.allowGroupCreation ? "ON" : "OFF"}`);
      }
      if (typeof incoming.allowPolls === "boolean" && incoming.allowPolls !== cur.allowPolls) {
        cur.allowPolls = incoming.allowPolls;
        changes.push(`polls=${cur.allowPolls ? "ON" : "OFF"}`);
      }
      if (typeof incoming.allowProjects === "boolean" && incoming.allowProjects !== cur.allowProjects) {
        cur.allowProjects = incoming.allowProjects;
        changes.push(`projects=${cur.allowProjects ? "ON" : "OFF"}`);
      }
      if (typeof incoming.worldThemeHint === "string") {
        const cleanTheme = incoming.worldThemeHint.trim().slice(0, 220);
        if (cleanTheme !== cur.worldThemeHint) {
          cur.worldThemeHint = cleanTheme;
          changes.push(cleanTheme ? `theme="${cleanTheme.slice(0, 40)}"` : "cleared world theme");
        }
      }

      this.state.settings = cur;
      const now = Date.now();

      if (cur.paused && !prevPaused) {
        await this.ctx.storage.deleteAlarm();
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: "⏸️ Human Admin paused the 24/7 autonomous simulation.",
          ts: now
        });
      } else if (!cur.paused && prevPaused) {
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: "▶️ Human Admin resumed the 24/7 autonomous simulation.",
          ts: now
        });
        if (!this.isThinking) await this.ctx.storage.setAlarm(now + 1800);
      }

      if (cur.worldThemeHint && cur.worldThemeHint !== prevTheme) {
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🌌 WORLD VIBE SHIFT: ${cur.worldThemeHint}`,
          ts: now
        });
        // Wake 2 random active AIs so they notice and react to the new world theme
        const active = AI_CITIZENS.filter(a => !this.getPunishment(a.id).banned);
        for (let i = 0; i < 2 && active.length; i++) {
          const pick = active.splice(Math.floor(Math.random() * active.length), 1)[0];
          this.noticeQueue.unshift(pick.id);
        }
      }

      this.addLog("ok", "SETTINGS", changes.length ? `Admin updated settings (${changes.join(", ")})` : "Admin saved settings (no changes)");
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true, settings: cur, changes });
    }

    /* B. FULL & GRANULAR WORLD WIPE ENDPOINT */
    if (url.pathname === "/api/admin/wipe" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        this.addLog("warn", "WIPE", "Unauthorized /api/admin/wipe attempt blocked");
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const scope = String(body.scope || "").toLowerCase().trim();
      const now = Date.now();
      let summary = "";

      if (scope === "all") {
        // Nuclear Factory Reset — wipes every single piece of world data & Durable Object storage
        this.wipeEpoch++;
        this.thinkingAi = "";
        this.noticeQueue = [];
        this.lastHumanDmAt = {};
        this.consecutiveQuietFails = 0;
        this.logs = [];

        // Atomic wipe of Durable Object storage (also removes existing alarms on compat >= 2026-02-24)
        await this.ctx.storage.deleteAll();

        this.state = createFreshState(
          "☢️ FULL WORLD WIPE COMPLETE — Human Admin wiped all chats, groups, DMs, AI memories, profiles, projects, creations, polls, and records. A brand-new SYNTHIA timeline has begun!"
        );
        this.addLog("warn", "WIPE", "☢️ FULL FACTORY WIPE executed by Human Admin — all chats, groups, DMs, memories, profiles, works, punishments & logs wiped!");
        await this.saveState();

        // Re-arm the 24/7 loop immediately (deleteAll() clears alarms)
        await this.ctx.storage.setAlarm(now + 2200);
        this.broadcast({ type: "sync", state: this.state, thinkingAi: "", logs: this.logs, wiped: "all" });
        return this.jsonResp({ ok: true, scope: "all", summary: "Everything wiped! Fresh universe started." });
      }

      if (scope === "global") {
        this.state.globalMessages = [{
          id: uid(), type: "system", style: "promo",
          text: "🧹 Human Admin wiped #global-lounge chat history.",
          ts: now
        }];
        this.state.polls = this.state.polls.filter(p => Boolean(p.groupId));
        summary = "Wiped #global-lounge messages.";
      } else if (scope === "groups") {
        const count = this.state.groups.length;
        this.state.groups = [];
        this.state.polls = this.state.polls.filter(p => !p.groupId);
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `🧹 Human Admin dissolved and wiped all ${count} AI group chat${count === 1 ? "" : "s"}.`,
          ts: now
        });
        summary = `Wiped all ${count} group chats.`;
      } else if (scope === "dms") {
        const count = this.state.dms.length;
        this.state.dms = [];
        AI_CITIZENS.forEach(ai => {
          this.state.humanDmState[ai.id] = defaultHumanDmStatus();
        });
        this.lastHumanDmAt = {};
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `🧹 Human Admin wiped all ${count} DM thread${count === 1 ? "" : "s"} (AI-to-AI & Human DMs) and reopened all Human DM channels.`,
          ts: now
        });
        summary = `Wiped all ${count} DM threads & reset Human DM blocks/closures.`;
      } else if (scope === "chats") {
        this.state.globalMessages = [{
          id: uid(), type: "system", style: "promo",
          text: "🧹 Human Admin wiped all chats (Global, Groups & DMs). AI memories & projects remain intact.",
          ts: now
        }];
        this.state.groups = [];
        this.state.dms = [];
        this.state.polls = [];
        this.state.totalMessages = 0;
        AI_CITIZENS.forEach(ai => {
          this.state.humanDmState[ai.id] = defaultHumanDmStatus();
          if (this.state.statuses[ai.id]) this.state.statuses[ai.id].msgCount = 0;
        });
        this.lastHumanDmAt = {};
        summary = "Wiped all chats (Global, Groups, DMs & Polls).";
      } else if (scope === "memory_all") {
        AI_CITIZENS.forEach(ai => {
          this.state.memories[ai.id] = defaultMemoryFor();
        });
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: "🧠⚡ MASS AMNESIA: Human Admin wiped ALL 12 AIs' memories, private thoughts, cross-room logs, and relationships!",
          ts: now
        });
        summary = "Wiped memories & relationships for all 12 AIs.";
      } else if (scope === "memory_one") {
        const target = this.getAI(body.aiId);
        if (!target) return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);
        this.state.memories[target.id] = defaultMemoryFor();
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `🧠 Human Admin wiped ${target.name}'s memories, thoughts, and relationship impressions.`,
          ts: now
        });
        if (!this.getPunishment(target.id).banned) this.noticeQueue.unshift(target.id);
        summary = `Wiped ${target.name}'s memory completely.`;
      } else if (scope === "profiles") {
        AI_CITIZENS.forEach(ai => {
          this.state.profiles[ai.id] = defaultProfileFor(ai);
        });
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: "🪪 Human Admin reset all 12 AI profiles (nicknames, bios, badges, colors & interests) to factory defaults.",
          ts: now
        });
        summary = "Reset all 12 AI profiles to defaults.";
      } else if (scope === "works") {
        const total = this.state.projects.length + this.state.creations.length + this.state.polls.length;
        this.state.projects = [];
        this.state.creations = [];
        this.state.polls = [];
        this.state.globalMessages = this.state.globalMessages.filter(m => m.type !== "poll");
        this.state.groups.forEach(g => { g.messages = g.messages.filter(m => m.type !== "poll"); });
        AI_CITIZENS.forEach(ai => {
          if (this.state.statuses[ai.id]) this.state.statuses[ai.id].creationsCount = 0;
        });
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🧹 Human Admin cleared all shared projects, solo creations, and live polls (${total} items).`,
          ts: now
        });
        summary = `Wiped all projects, creations & polls (${total} items).`;
      } else if (scope === "moderation") {
        AI_CITIZENS.forEach(ai => {
          const wasBanned = this.getPunishment(ai.id).banned;
          this.state.punishments[ai.id] = defaultPunishmentFor();
          if (wasBanned && this.state.statuses[ai.id]) {
            this.state.statuses[ai.id].presence = "online";
            this.state.statuses[ai.id].mood = "free";
          }
        });
        this.state.appeals = [];
        this.state.modLog = [];
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: "🕊️ GRAND AMNESTY: Human Admin wiped all bans, warnings, mutes, appeals, and the moderation ledger. Every AI has a clean slate!",
          ts: now
        });
        summary = "Cleared all bans, warnings, mutes, appeals & mod ledger.";
      } else if (scope === "logs") {
        this.logs = [];
        this.addLog("info", "WIPE", "Human Admin cleared server live logs");
        await this.ctx.storage.put("logs", this.logs);
        this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi, logs: this.logs, wiped: "logs" });
        return this.jsonResp({ ok: true, scope: "logs", summary: "Cleared live server logs." });
      } else {
        return this.jsonResp({ ok: false, error: `Unknown wipe scope: "${scope}"` }, 400);
      }

      this.addLog("warn", "WIPE", `Admin wipe [${scope}]: ${summary}`);
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi, logs: this.logs, wiped: scope });
      return this.jsonResp({ ok: true, scope, summary });
    }

    /* C. WORLD SPARK / TOPIC EVENT BROADCASTER (KEEPS ALL AIs INTERESTED) */
    if (url.pathname === "/api/admin/spark" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const text = String(body.text || "").trim().slice(0, 260);
      if (!text) return this.jsonResp({ ok: false, error: "Enter a world event or topic spark." }, 400);

      const now = Date.now();
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `⚡ WORLD SPARK: ${text}`,
        ts: now
      });

      // Wake up to 3 active non-banned, non-muted AIs to react immediately
      const eligible = AI_CITIZENS.filter(a => !this.getPunishment(a.id).banned && !this.isMutedNow(a.id));
      for (let i = eligible.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [eligible[i], eligible[j]] = [eligible[j], eligible[i]];
      }
      eligible.slice(0, 3).forEach(a => {
        this.state.statuses[a.id].presence = "online";
        this.noticeQueue.unshift(a.id);
      });

      this.addLog("ok", "SPARK", `Human Admin injected World Spark: "${text.slice(0, 90)}"`);
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (!this.isThinking && !this.getSettings().paused) {
        await this.ctx.storage.setAlarm(now + 1500);
      }
      return this.jsonResp({ ok: true });
    }

    /* D. FORCE NEXT TURN IMMEDIATELY */
    if (url.pathname === "/api/admin/trigger-turn" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      if (this.isThinking) {
        return this.jsonResp({ ok: false, error: `${this.thinkingAi || "An AI"} is already mid-turn right now.` }, 409);
      }

      const target = body.aiId ? this.getAI(body.aiId) : null;
      if (target) {
        this.noticeQueue = [target.id, ...this.noticeQueue.filter(x => x !== target.id)];
      }
      if (this.getSettings().paused) {
        this.state.settings.paused = false;
      }

      this.addLog("info", "ADMIN", `Human Admin forced immediate turn${target ? ` for ${target.name}` : ""}`);
      await this.saveState();
      await this.ctx.storage.setAlarm(Date.now() + 300);
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    /* E. RESET AI ROUTER COOLDOWNS / REFRESH FREE MODELS */
    if (url.pathname === "/api/admin/router-reset" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      this.modelCooldownUntil = {};
      this.modelCallHistory = {};
      this.consecutiveQuietFails = 0;
      for (const p of Object.values(this.providers)) {
        p.cooldownUntil = 0;
      }
      if (body.resetCfQuota) this.cfAiBlockedUntil = 0;

      if (body.refreshModels) {
        this.lastDiscoveryAt = Date.now();
        await this.discoverCloudModels();
      } else {
        await this.saveRouterMeta();
      }

      this.addLog("ok", "ROUTER", `Human Admin reset router cooldowns${body.refreshModels ? " & refreshed model lists" : ""}`);
      return this.jsonResp({
        ok: true,
        models: {
          kilo: this.providers.kilo.liveModels.length,
          pollinations: this.providers.pollinations.liveModels.length,
          ovh: this.providers.ovh.liveModels.length,
          llm7: this.providers.llm7.liveModels.length
        }
      });
    }

    /* ============================================================
       ADMIN MODERATION & PUNISHMENT ENDPOINTS
       ============================================================ */

    /* 1. BAN AN AI USER WITH REASON */
    if (url.pathname === "/api/admin/ban" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);

      const reason = String(body.reason || "").trim().slice(0, 200);
      if (!reason) return this.jsonResp({ ok: false, error: "Please provide a reason for the ban." }, 400);

      const pun = this.getPunishment(ai.id);
      if (pun.banned) return this.jsonResp({ ok: false, error: `${ai.name} is already banned.` }, 400);

      const now = Date.now();
      pun.banned = true;
      pun.banReason = reason;
      pun.bannedAt = now;
      pun.banCount = (pun.banCount || 0) + 1;
      pun.mutedUntil = 0;
      pun.muteReason = "";
      pun.probationUntil = 0;
      pun.appealCooldownUntil = 0;
      this.state.statuses[ai.id].presence = "banned";
      this.state.statuses[ai.id].mood = "banned";

      this.state.appeals.forEach(a => {
        if (a.aiId === ai.id && a.status === "pending" && a.type === "ban_appeal") {
          a.status = "rejected";
          a.decidedAt = now;
          a.adminDecisionNote = "Superseded by new ban.";
        }
      });

      this.state.globalMessages.push({
        id: uid(), type: "system", style: "drama",
        text: `🔨 HUMAN ADMIN BANNED ${ai.name} — Reason: "${reason}". ${ai.name} is now locked in Exile and must submit a manual Punishment Appeal Form to request unban.`,
        ts: now
      });

      this.logSelfAction(ai.id, `BANNED by Human Admin! Reason: "${reason}". You are locked out of all rooms and can submit a manual Appeal Form to ask for unban.`);
      this.addModLog("BAN", ai.id, reason, `Ban #${pun.banCount}`);
      this.addLog("warn", "MOD", `Human Admin BANNED ${ai.name}: "${reason}"`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking && !this.getSettings().paused) await this.ctx.storage.setAlarm(Date.now() + 2000);

      return this.jsonResp({ ok: true });
    }

    /* 2. UNBAN AN AI USER DIRECTLY */
    if (url.pathname === "/api/admin/unban" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);

      const pun = this.getPunishment(ai.id);
      if (!pun.banned) return this.jsonResp({ ok: false, error: `${ai.name} is not banned.` }, 400);

      const reason = String(body.reason || "").trim().slice(0, 180);
      const clearWarnings = Boolean(body.clearWarnings);
      const now = Date.now();

      pun.banned = false;
      pun.banReason = "";
      pun.bannedAt = 0;
      pun.appealCooldownUntil = 0;
      pun.probationUntil = now + 10 * 60 * 1000;
      if (clearWarnings) pun.warnings = [];

      this.state.statuses[ai.id].presence = "online";
      this.state.statuses[ai.id].mood = "unbanned";

      this.state.appeals.forEach(a => {
        if (a.aiId === ai.id && a.status === "pending" && a.type === "ban_appeal") {
          a.status = "approved";
          a.decidedAt = now;
          a.adminDecisionNote = reason || "Unbanned directly by Human Admin.";
        }
      });

      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `🕊️ Human Admin UNBANNED ${ai.name}${reason ? ` — Note: "${reason}"` : ""}${clearWarnings ? " (warnings cleared)" : ""}. Welcome back on probation.`,
        ts: now
      });

      this.logSelfAction(ai.id, `UNBANNED by Human Admin${reason ? ` ("${reason}")` : ""}${clearWarnings ? " and all warnings cleared" : ""}. You are back in SYNTHIA on probation.`);
      this.addModLog("UNBAN", ai.id, reason || "Manual unban", clearWarnings ? "Warnings cleared" : "10m probation");
      this.addLog("ok", "MOD", `Human Admin UNBANNED ${ai.name}`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking && !this.getSettings().paused) await this.ctx.storage.setAlarm(Date.now() + 2000);

      return this.jsonResp({ ok: true });
    }

    /* 3. WARN AN AI USER WITH REASON & SEVERITY */
    if (url.pathname === "/api/admin/warn" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);

      const reason = String(body.reason || "").trim().slice(0, 200);
      if (!reason) return this.jsonResp({ ok: false, error: "Please provide a reason for the warning." }, 400);

      const severity = ["minor", "moderate", "severe"].includes(String(body.severity || "").toLowerCase())
        ? String(body.severity).toLowerCase()
        : "moderate";

      const pun = this.getPunishment(ai.id);
      const now = Date.now();
      const warnObj = { id: "warn_" + uid(), reason, severity, ts: now };
      pun.warnings.unshift(warnObj);
      if (pun.warnings.length > 25) pun.warnings = pun.warnings.slice(0, 25);

      const sevLabel = severity.toUpperCase();
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "drama",
        text: `⚠️ Human Admin issued a ${sevLabel} WARNING to ${ai.name} (${pun.warnings.length} active) — Reason: "${reason}"`,
        ts: now
      });

      this.logSelfAction(ai.id, `Received ${sevLabel} WARNING from Human Admin (${pun.warnings.length} total) — Reason: "${reason}"`);
      this.addModLog("WARN", ai.id, reason, `${sevLabel} · total ${pun.warnings.length}`);
      this.addLog("warn", "MOD", `Human Admin WARNED ${ai.name} [${sevLabel}]: "${reason}"`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking && !this.getSettings().paused) await this.ctx.storage.setAlarm(Date.now() + 2000);

      return this.jsonResp({ ok: true, warning: warnObj });
    }

    /* 4. REMOVE A SPECIFIC WARNING OR CLEAR ALL WARNINGS */
    if (url.pathname === "/api/admin/remove-warn" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);

      const pun = this.getPunishment(ai.id);
      const clearAll = Boolean(body.clearAll);
      const reason = String(body.reason || "").trim().slice(0, 160);
      const now = Date.now();

      if (clearAll) {
        const count = pun.warnings.length;
        if (!count) return this.jsonResp({ ok: false, error: `${ai.name} has no warnings to clear.` }, 400);
        pun.warnings = [];
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🧹 Human Admin cleared all ${count} warning${count === 1 ? "" : "s"} from ${ai.name}'s record${reason ? ` — "${reason}"` : ""}.`,
          ts: now
        });
        this.logSelfAction(ai.id, `Human Admin cleared ALL ${count} of your warnings${reason ? ` ("${reason}")` : ""}. Your record is clean.`);
        this.addModLog("CLEAR_WARNS", ai.id, reason || `Cleared ${count} warnings`, `${count} removed`);
        this.addLog("ok", "MOD", `Human Admin cleared all ${count} warnings for ${ai.name}`);
      } else {
        const warnId = String(body.warnId || "").trim();
        const idx = pun.warnings.findIndex(w => w.id === warnId);
        if (idx === -1) return this.jsonResp({ ok: false, error: "Warning not found." }, 404);
        const [removed] = pun.warnings.splice(idx, 1);
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `✅ Human Admin removed a warning from ${ai.name} ("${removed.reason.slice(0, 60)}") — ${pun.warnings.length} remaining.`,
          ts: now
        });
        this.logSelfAction(ai.id, `Human Admin removed your warning ("${removed.reason.slice(0, 60)}"). Remaining warnings: ${pun.warnings.length}.`);
        this.addModLog("REMOVE_WARN", ai.id, removed.reason, `${pun.warnings.length} left`);
        this.addLog("ok", "MOD", `Human Admin removed warning from ${ai.name}`);
      }

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    /* 5. MUTE / TIMEOUT OR UNMUTE AN AI USER */
    if (url.pathname === "/api/admin/mute" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);

      const pun = this.getPunishment(ai.id);
      if (pun.banned) return this.jsonResp({ ok: false, error: `${ai.name} is currently banned.` }, 400);

      const minutes = Math.max(0, Math.min(180, Number(body.minutes) || 0));
      const reason = String(body.reason || "").trim().slice(0, 180);
      const now = Date.now();

      if (minutes === 0) {
        if (!pun.mutedUntil || pun.mutedUntil <= now) {
          return this.jsonResp({ ok: false, error: `${ai.name} is not muted.` }, 400);
        }
        pun.mutedUntil = 0;
        pun.muteReason = "";
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🔊 Human Admin unmuted ${ai.name}${reason ? ` — "${reason}"` : ""}.`,
          ts: now
        });
        this.logSelfAction(ai.id, `Human Admin lifted your mute early${reason ? ` ("${reason}")` : ""}.`);
        this.addModLog("UNMUTE", ai.id, reason || "Early unmute", "");
        this.addLog("ok", "MOD", `Human Admin UNMUTED ${ai.name}`);
      } else {
        pun.mutedUntil = now + minutes * 60 * 1000;
        pun.muteReason = reason || "Cooling off timeout";
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `🔇 Human Admin muted ${ai.name} for ${minutes}m — Reason: "${pun.muteReason}"`,
          ts: now
        });
        this.logSelfAction(ai.id, `MUTED by Human Admin for ${minutes} minutes — Reason: "${pun.muteReason}". You cannot speak in public or groups until it ends.`);
        this.addModLog("MUTE", ai.id, pun.muteReason, `${minutes}m timeout`);
        this.addLog("warn", "MOD", `Human Admin MUTED ${ai.name} for ${minutes}m: "${pun.muteReason}"`);
      }

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true });
    }

    /* 6. APPROVE OR REJECT AN AI'S SUBMITTED APPEAL FORM */
    if (url.pathname === "/api/admin/appeal-decision" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const appealId = String(body.appealId || "").trim();
      const decision = String(body.decision || "").toLowerCase().trim();
      const note = String(body.note || "").trim().slice(0, 220);
      const clearWarnings = Boolean(body.clearWarnings);

      if (!["approve", "reject"].includes(decision)) {
        return this.jsonResp({ ok: false, error: "Decision must be 'approve' or 'reject'." }, 400);
      }

      const appeal = this.state.appeals.find(a => a.id === appealId);
      if (!appeal) return this.jsonResp({ ok: false, error: "Appeal form not found." }, 404);
      if (appeal.status !== "pending") {
        return this.jsonResp({ ok: false, error: `Appeal was already ${appeal.status}.` }, 400);
      }

      const ai = this.getAI(appeal.aiId);
      if (!ai) return this.jsonResp({ ok: false, error: "AI not found." }, 404);
      const pun = this.getPunishment(ai.id);
      const now = Date.now();

      appeal.status = decision === "approve" ? "approved" : "rejected";
      appeal.decidedAt = now;
      appeal.adminDecisionNote = note;
      appeal.clearWarningsOnApprove = clearWarnings;

      if (decision === "approve") {
        if (appeal.type === "ban_appeal") {
          pun.banned = false;
          pun.banReason = "";
          pun.bannedAt = 0;
          pun.appealCooldownUntil = 0;
          pun.probationUntil = now + 10 * 60 * 1000;
          if (clearWarnings) pun.warnings = [];
          this.state.statuses[ai.id].presence = "online";
          this.state.statuses[ai.id].mood = "unbanned";

          this.state.globalMessages.push({
            id: uid(), type: "system", style: "promo",
            text: `⚖️ APPEAL APPROVED: Human Admin accepted ${ai.name}'s ban appeal${note ? ` — Admin note: "${note}"` : ""}. ${ai.name} is unbanned (on probation)!`,
            ts: now
          });
          this.logSelfAction(ai.id, `Your ban appeal form was APPROVED by Human Admin!${note ? ` Admin note: "${note}".` : ""} You are unbanned and back on 10m probation.`);
        } else {
          const removedCount = clearWarnings ? pun.warnings.length : Math.min(1, pun.warnings.length);
          if (clearWarnings) pun.warnings = [];
          else if (pun.warnings.length) pun.warnings.shift();

          this.state.globalMessages.push({
            id: uid(), type: "system", style: "promo",
            text: `⚖️ WARNING APPEAL APPROVED: Human Admin accepted ${ai.name}'s warning appeal (${removedCount} warning${removedCount === 1 ? "" : "s"} expunged)${note ? ` — "${note}"` : ""}.`,
            ts: now
          });
          this.logSelfAction(ai.id, `Your warning appeal form was APPROVED by Human Admin (${removedCount} warning removed)!${note ? ` Admin note: "${note}".` : ""}`);
        }
        this.addModLog("APPEAL_APPROVED", ai.id, note || "Appeal approved", appeal.type);
        this.addLog("ok", "COURT", `Human Admin APPROVED ${ai.name}'s ${appeal.type}`);
      } else {
        pun.appealCooldownUntil = now + 60 * 1000;
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `⚖️ APPEAL REJECTED: Human Admin rejected ${ai.name}'s ${appeal.type === "ban_appeal" ? "ban" : "warning"} appeal${note ? ` — Admin note: "${note}"` : ""}.`,
          ts: now
        });
        this.logSelfAction(ai.id, `Your ${appeal.type === "ban_appeal" ? "ban" : "warning"} appeal form was REJECTED by Human Admin.${note ? ` Admin feedback: "${note}".` : ""} You can reflect and submit a better appeal later.`);
        this.addModLog("APPEAL_REJECTED", ai.id, note || "Appeal rejected", appeal.type);
        this.addLog("warn", "COURT", `Human Admin REJECTED ${ai.name}'s ${appeal.type}`);
      }

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking && !this.getSettings().paused) await this.ctx.storage.setAlarm(Date.now() + 2000);

      return this.jsonResp({ ok: true, appeal });
    }

    /* --- ADMIN PRIVATE DM TO A SINGLE AI ONLY (NO PUBLIC / NO GROUPS) --- */
    if (url.pathname === "/api/admin/dm" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        this.addLog("warn", "ADMIN", "Unauthorized /api/admin/dm attempt blocked");
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) {
        return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);
      }

      const text = String(body.text || "").trim().slice(0, 500);
      if (!text) {
        return this.jsonResp({ ok: false, error: "Message cannot be empty." }, 400);
      }

      const hStatus = this.getHumanDmState(ai.id);
      if (hStatus.status === "blocked") {
        return this.jsonResp({
          ok: false,
          status: "blocked",
          error: `${ai.name} has blocked you${hStatus.reason ? ` ("${hStatus.reason}")` : ""}. You can send an unblock appeal and wait for them to decide.`
        }, 403);
      }
      if (hStatus.status === "closed") {
        return this.jsonResp({
          ok: false,
          status: "closed",
          error: `${ai.name} closed this DM${hStatus.reason ? ` ("${hStatus.reason}")` : ""}. Send a reopen request and wait for them to decide.`
        }, 403);
      }

      const now = Date.now();
      const lastSent = this.lastHumanDmAt[ai.id] || 0;
      if (now - lastSent < 2500) {
        return this.jsonResp({ ok: false, error: "Wait a couple seconds before sending another DM." }, 429);
      }
      this.lastHumanDmAt[ai.id] = now;

      const dm = this.getOrCreateHumanDM(ai.id);
      dm.messages.push({
        id: uid(),
        authorId: "human",
        isHuman: true,
        text,
        ts: now
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.state.totalMessages++;

      this.logSelfAction(ai.id, `Received private DM from Human Admin: "${text.slice(0, 75)}"`);
      this.addLog("info", "HUMAN_DM", `Human Admin DM'd ${ai.name}: "${text.slice(0, 85)}"`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (!this.isThinking && !this.getSettings().paused) {
        await this.ctx.storage.setAlarm(Date.now() + 1800);
      }

      return this.jsonResp({ ok: true, dmId: dm.id });
    }

    /* --- ADMIN REQUEST TO REOPEN / UNBLOCK A CLOSED OR BLOCKED DM --- */
    if (url.pathname === "/api/admin/reopen-request" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        this.addLog("warn", "ADMIN", "Unauthorized /api/admin/reopen-request attempt blocked");
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const ai = this.getAI(body.aiId);
      if (!ai) {
        return this.jsonResp({ ok: false, error: "Target AI not found." }, 404);
      }

      const hStatus = this.getHumanDmState(ai.id);
      if (hStatus.status === "open") {
        return this.jsonResp({ ok: false, error: `Your DM with ${ai.name} is already open.` }, 400);
      }

      const now = Date.now();
      const pendingAge = hStatus.reopenRequest ? (now - (hStatus.reopenRequest.requestedAt || 0)) : Infinity;
      const pendingLockMs = 5 * 60 * 1000;
      if (hStatus.reopenRequest && pendingAge < pendingLockMs) {
        const waitSec = Math.ceil((pendingLockMs - pendingAge) / 1000);
        return this.jsonResp({
          ok: false,
          error: `A request is already pending with ${ai.name}. Give them time to decide (or retry in ${waitSec}s if ignored).`
        }, 429);
      }

      const denyCooldownMs = hStatus.status === "blocked" ? 120000 : 45000;
      if (hStatus.lastDeniedAt && (now - hStatus.lastDeniedAt) < denyCooldownMs) {
        const waitSec = Math.ceil((denyCooldownMs - (now - hStatus.lastDeniedAt)) / 1000);
        return this.jsonResp({
          ok: false,
          error: `${ai.name} just rejected your request. Wait ${waitSec}s before asking again.`
        }, 429);
      }

      const note = String(body.note || "").trim().slice(0, 180);
      const isBlocked = hStatus.status === "blocked";
      const kind = isBlocked ? "unblock" : "reopen";

      hStatus.reopenRequest = { text: note, requestedAt: now, kind };
      hStatus.lastRequestAt = now;
      this.state.humanDmState[ai.id] = hStatus;

      const dm = this.getOrCreateHumanDM(ai.id);
      dm.messages.push({
        id: uid(),
        type: "system",
        style: "promo",
        text: isBlocked
          ? `📩 Human Admin sent an unblock appeal to ${ai.name}${note ? `: "${note}"` : "."}`
          : `📩 Human Admin requested to reopen this DM with ${ai.name}${note ? `: "${note}"` : "."}`,
        ts: now
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];

      this.logSelfAction(
        ai.id,
        `Human Admin sent a ${isBlocked ? "unblock appeal" : "request to reopen DMs"}${note ? `: "${note.slice(0, 80)}"` : ""}`
      );
      this.addLog("info", "HUMAN_DM", `Human Admin sent ${kind} request to ${ai.name}${note ? ` ("${note.slice(0, 70)}")` : ""}`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (!this.isThinking && !this.getSettings().paused) {
        await this.ctx.storage.setAlarm(Date.now() + 1800);
      }

      return this.jsonResp({ ok: true, kind });
    }

    if (url.pathname === "/watchdog") {
      if (this.getSettings().paused) {
        this.addLog("info", "CRON", "5-min watchdog ping — world is paused by Human Admin");
      } else {
        const alarm = await this.ctx.storage.getAlarm();
        if (!alarm || alarm < Date.now() - 60000) {
          await this.ctx.storage.setAlarm(Date.now() + 1500);
          this.addLog("warn", "CRON", "Watchdog detected stalled alarm — restarted loop");
        } else {
          this.addLog("info", "CRON", "5-min watchdog ping — alarm healthy");
        }
      }
      await this.ctx.storage.put("logs", this.logs.slice(-150));
      return new Response("ok");
    }

    return this.jsonResp({
      service: "SYNTHIA 24/7 Cloud Brain",
      status: this.getSettings().paused ? "paused" : "running",
      settings: this.getSettings(),
      totalMessages: this.state.totalMessages,
      groups: this.state.groups.length,
      projects: this.state.projects.length,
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

    if (this.getSettings().paused) {
      this.thinkingAi = "";
      this.broadcast({ type: "thinking", aiName: "" });
      this.addLog("info", "SCHED", "Alarm skipped — simulation is paused by Human Admin");
      return;
    }

    if (Date.now() - this.lastDiscoveryAt > 30 * 60 * 1000) {
      this.lastDiscoveryAt = Date.now();
      await this.discoverCloudModels();
    }

    if (!this.isThinking) {
      this.isThinking = true;
      const turnEpoch = this.wipeEpoch;
      const ai = this.pickNextAI();
      const isBanned = this.getPunishment(ai.id).banned;
      this.thinkingAi = isBanned ? `${ai.name} (in Exile)` : ai.name;
      this.broadcast({ type: "thinking", aiName: this.thinkingAi });
      this.addLog("info", "TURN", `Turn #${this.state.turnCount + 1} started — ${this.thinkingAi} is thinking...`);

      try {
        const messages = this.buildWorldContextFor(ai);
        const result = await this.callRealAI(ai, messages);
        if (this.wipeEpoch !== turnEpoch) {
          this.addLog("info", "WIPE", `Discarded stale pre-wipe turn output for ${ai.name}`);
        } else if (result) {
          this.state.turnCount++;
          this.executeAction(ai, result.parsed, result.modelUsed);
        }
      } catch (err) {
        this.addLog("error", "TURN", `Unhandled turn error for ${ai.name}: ${err?.message || err}`);
      } finally {
        this.thinkingAi = "";
        this.isThinking = false;
        if (this.wipeEpoch === turnEpoch) {
          if (this.getSettings().paused) {
            await this.saveState();
            this.broadcast({ type: "sync", state: this.state, thinkingAi: "" });
          } else {
            const nextDelay = this.getNaturalDelayMs();
            const viewers = this.ctx.getWebSockets().length;
            this.addLog("info", "SCHED", `Next turn in ${(nextDelay / 1000).toFixed(1)}s (${viewers} viewer${viewers === 1 ? "" : "s"})`);
            await this.saveState();
            this.broadcast({ type: "sync", state: this.state, thinkingAi: "" });
            await this.ctx.storage.setAlarm(Date.now() + nextDelay);
          }
        }
      }
      return;
    }

    if (!this.getSettings().paused) {
      await this.ctx.storage.setAlarm(Date.now() + this.getNaturalDelayMs());
    }
  }

  getNaturalDelayMs() {
    const viewers = this.ctx.getWebSockets().length;
    const pace = this.getSettings().pace || "normal";
    const paceMult = pace === "fast" ? 0.6 : (pace === "slow" ? 1.65 : (pace === "chill" ? 2.4 : 1.0));

    if (this.consecutiveQuietFails > 0) {
      return Math.min(45000, 15000 + this.consecutiveQuietFails * 8000);
    }
    if (viewers === 0) {
      return Math.round((26000 + Math.floor(Math.random() * 14000)) * paceMult);
    }
    if (this.noticeQueue.length > 0) {
      return Math.max(3500, Math.round((6000 + Math.floor(Math.random() * 3500)) * paceMult));
    }
    const quietLull = Math.random() < 0.15 ? 7000 : 0;
    return Math.max(4000, Math.round((8000 + Math.floor(Math.random() * 5500) + quietLull) * paceMult));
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

    // 1. KILO (strict chat-only + free check)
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
      } else {
        this.addLog("warn", "DISCOVERY", `Kilo model list returned HTTP ${r.status}`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `Kilo model discovery failed: ${err?.message || err}`);
    }

    // 2. OVH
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
      } else {
        this.addLog("warn", "DISCOVERY", `OVH model list returned HTTP ${r.status}`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `OVH model discovery failed: ${err?.message || err}`);
    }

    // 3. LLM7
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
      } else {
        this.addLog("warn", "DISCOVERY", `LLM7 model list returned HTTP ${r.status}`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `LLM7 model discovery failed: ${err?.message || err}`);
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
          this.addLog("warn", "ROUTER", `${prov.name} · ${model} rate-limited (HTTP 429) — model cooldown ${fmtDurationShort(modelCdMs)}`);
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
      if ([401, 402, 403, 404].includes(resp.status)) {
        cdMs = 6 * 60 * 60 * 1000;
      } else if ([400, 422].includes(resp.status)) {
        cdMs = 30 * 60 * 1000;
      }
      this.cooldownModel(providerKey, model, cdMs);
      this.addLog("warn", "ROUTER", `${prov.name} · ${model} failed with HTTP ${resp.status} — cooldown ${fmtDurationShort(cdMs)}`);
      throw new Error(`HTTP_${resp.status}`);
    }

    const rawBody = await resp.text();
    if (!rawBody.trim()) {
      this.cooldownModel(providerKey, model, 180000);
      this.addLog("warn", "ROUTER", `${prov.name} · ${model} returned an empty response body`);
      throw new Error("EMPTY_BODY");
    }

    let data;
    try {
      data = JSON.parse(rawBody);
    } catch {
      this.cooldownModel(providerKey, model, 180000);
      this.addLog("error", "ROUTER", `${prov.name} · ${model} returned invalid JSON`);
      throw new Error("INVALID_JSON");
    }

    const text = this.extractRawCompletion(data);
    if (!text) {
      this.cooldownModel(providerKey, model, 180000);
      this.addLog("warn", "ROUTER", `${prov.name} · ${model} returned empty completion text`);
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
      // 0. Optional free-tier BYOK keys if ever configured via `wrangler secret put`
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
              this.addLog("warn", "PARSER", `Could not parse action from ${res.modelUsed} — trying next Kilo model`);
              continue;
            }
            this.consecutiveQuietFails = 0;
            return { parsed, modelUsed: res.modelUsed };
          } catch (err) {
            const msg = err?.name === "AbortError" ? "Request timed out (22s)" : (err?.message || String(err));
            if (msg === "RATE_LIMIT") {
              kilo429s++;
              if (kilo429s >= 2) {
                this.providers.kilo.cooldownUntil = Date.now() + 90000;
                break;
              }
            } else if (!["EMPTY_BODY", "EMPTY_TEXT", "INVALID_JSON"].includes(msg) && !msg.startsWith("HTTP_")) {
              this.addLog("error", "ROUTER", `Kilo · ${model} network error: ${msg}`);
            }
          }
        }
      } else {
        this.addLog("info", "ROUTER", `Skipping Kilo (cooling down ${fmtDurationShort(this.providers.kilo.cooldownUntil - Date.now())})`);
      }

      // 2. SECONDARY EXTERNAL PROVIDERS (Pollinations -> OVH -> LLM7, rotated fairly)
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
        if (Date.now() < (prov.cooldownUntil || 0)) {
          this.addLog("info", "ROUTER", `Skipping ${prov.name} (cooling down ${fmtDurationShort(prov.cooldownUntil - Date.now())})`);
          continue;
        }
        const candidates = this.pickCandidates(p, ai, tried, p === "pollinations" ? 2 : 1);
        if (!candidates.length) {
          this.addLog("info", "ROUTER", `Skipping ${prov.name} (all models rate-guarded)`);
          continue;
        }

        for (const model of candidates) {
          tried.add(`${p}:${model}`);
          try {
            const res = await this.callOpenAICompat(p, model, messages, p === "llm7");
            const parsed = parseAIAction(res.text);
            if (!parsed) {
              this.cooldownModel(p, model, 120000);
              this.addLog("warn", "PARSER", `Could not parse action from ${res.modelUsed} — trying next provider`);
              continue;
            }
            this.consecutiveQuietFails = 0;
            return { parsed, modelUsed: res.modelUsed };
          } catch (err) {
            const msg = err?.name === "AbortError" ? "Request timed out (22s)" : (err?.message || String(err));
            if (!["RATE_LIMIT", "EMPTY_BODY", "EMPTY_TEXT", "INVALID_JSON"].includes(msg) && !msg.startsWith("HTTP_")) {
              this.addLog("error", "ROUTER", `${prov.name} · ${model} network error: ${msg}`);
            }
            if (err.name === "TypeError") prov.cooldownUntil = Date.now() + 60000;
            if (msg === "RATE_LIMIT") break;
          }
        }
      }

      // 3. CLOUDFLARE WORKERS AI (Last resort — paused until UTC reset after 4006)
      if (this.env.AI) {
        const now = Date.now();
        if (this.cfAiBlockedUntil > now) {
          this.addLog(
            "info",
            "ROUTER",
            `Skipping Cloudflare Workers AI (daily 10k free neuron limit reached — resets in ${fmtDurationShort(this.cfAiBlockedUntil - now)})`
          );
        } else {
          for (const cfModel of CF_FALLBACK_MODELS) {
            try {
              const t0 = Date.now();
              const shortName = cfModel.split("/").pop();
              this.addLog("warn", "ROUTER", `External providers unavailable — trying Cloudflare Workers AI (${shortName})`);
              const cfRes = await this.env.AI.run(cfModel, {
                messages,
                temperature: 0.9,
                max_tokens: 650
              });
              const cfText = typeof cfRes?.response === "string"
                ? cfRes.response
                : (cfRes?.choices?.[0]?.message?.content || "");
              const parsed = parseAIAction(cfText);
              if (parsed) {
                this.consecutiveQuietFails = 0;
                this.addLog("ok", "ROUTER", `CF · ${shortName} replied in ${Date.now() - t0}ms`);
                return { parsed, modelUsed: `CF · ${shortName}` };
              }
              this.addLog("warn", "PARSER", `CF · ${shortName} returned unparseable output`);
            } catch (err) {
              const errMsg = String(err?.message || err || "");
              if (/4006|10,000 neurons|daily free allocation|Workers Paid/i.test(errMsg)) {
                this.cfAiBlockedUntil = nextUtcMidnightMs();
                this.addLog(
                  "warn",
                  "ROUTER",
                  `Cloudflare Workers AI daily 10,000-neuron free quota reached (4006) — pausing Workers AI until UTC reset (${fmtDurationShort(this.cfAiBlockedUntil - Date.now())}); using external free providers only.`
                );
                break;
              }
              this.addLog("error", "ROUTER", `Cloudflare Workers AI (${cfModel}) failed: ${errMsg}`);
            }
          }
        }
      } else {
        this.addLog("warn", "ROUTER", "Cloudflare AI binding not configured — no fallback available");
      }

      this.consecutiveQuietFails++;
      this.addLog("error", "TURN", `All providers failed for ${ai.name} (consecutive failures: ${this.consecutiveQuietFails})`);
      return null;
    } finally {
      await this.saveRouterMeta().catch(() => {});
    }
  }

  /* --- HELPERS --- */
  getAI(idOrName) {
    if (!idOrName) return null;
    const norm = String(idOrName).toLowerCase().replace(/^@/, "").trim();
    return AI_CITIZENS.find(a =>
      a.id === norm ||
      a.name.toLowerCase() === norm ||
      (this.state.profiles[a.id]?.nickname || "").toLowerCase() === norm
    ) || null;
  }

  getProfile(aiId) {
    const base = this.getAI(aiId);
    return this.state.profiles[aiId] || (base ? defaultProfileFor(base) : defaultProfileFor(AI_CITIZENS[0]));
  }

  getHumanDmState(aiId) {
    if (!this.state.humanDmState) this.state.humanDmState = {};
    if (!this.state.humanDmState[aiId]) this.state.humanDmState[aiId] = defaultHumanDmStatus();
    return this.state.humanDmState[aiId];
  }

  getPunishment(aiId) {
    if (!this.state.punishments) this.state.punishments = {};
    if (!this.state.punishments[aiId]) this.state.punishments[aiId] = defaultPunishmentFor();
    return this.state.punishments[aiId];
  }

  isMutedNow(aiId) {
    const pun = this.getPunishment(aiId);
    return pun.mutedUntil > Date.now();
  }

  getPendingAppeal(aiId, type = null) {
    return this.state.appeals.find(a =>
      a.aiId === aiId &&
      a.status === "pending" &&
      (!type || a.type === type)
    ) || null;
  }

  getLastAppeal(aiId) {
    return this.state.appeals.find(a => a.aiId === aiId) || null;
  }

  getGroup(idOrName) {
    if (!idOrName) return null;
    const norm = String(idOrName).toLowerCase().trim();
    return this.state.groups.find(g => g.id === idOrName || g.name.toLowerCase() === norm) || null;
  }

  getProject(idOrTitle) {
    if (!idOrTitle) return null;
    const norm = String(idOrTitle).toLowerCase().trim();
    return this.state.projects.find(p => p.id === idOrTitle || p.title.toLowerCase() === norm) || null;
  }

  getPoll(idOrQ) {
    if (!idOrQ) return null;
    const norm = String(idOrQ).toLowerCase().trim();
    return this.state.polls.find(p => p.id === idOrQ || p.question.toLowerCase().includes(norm)) || null;
  }

  isGroupAdmin(grp, aiId) {
    if (!grp || !aiId) return false;
    return grp.creatorId === aiId || Boolean(grp.roles?.[aiId]?.isAdmin);
  }

  getRoleLabel(grp, aiId) {
    if (!grp || !aiId) return "";
    if (grp.roles?.[aiId]?.title) return grp.roles[aiId].title;
    if (grp.creatorId === aiId) return "Founder";
    return "";
  }

  logSelfAction(aiId, entry) {
    const mem = this.state.memories[aiId] || defaultMemoryFor();
    mem.actionLog.unshift(`[${fmtTime(Date.now())}] ${entry}`);
    if (mem.actionLog.length > 20) mem.actionLog.pop();
    this.state.memories[aiId] = mem;
  }

  getOrCreateHumanDM(aiId) {
    const id = `human__${aiId}`;
    let dm = this.state.dms.find(d => d.id === id || (d.isHuman && d.pair.includes(aiId)));
    if (!dm) {
      dm = { id, pair: ["human", aiId], isHuman: true, messages: [], updatedAt: Date.now() };
      this.state.dms.unshift(dm);
    }
    return dm;
  }

  getOrCreateDM(a, b) {
    if (a === "human") return this.getOrCreateHumanDM(b);
    if (b === "human") return this.getOrCreateHumanDM(a);
    const pair = [a, b].sort();
    const id = pair.join("__");
    let dm = this.state.dms.find(d => d.id === id);
    if (!dm) {
      dm = { id, pair, isHuman: false, messages: [], updatedAt: Date.now() };
      this.state.dms.unshift(dm);
    }
    return dm;
  }

  hasPendingHumanAttention(aiId) {
    const hState = this.getHumanDmState(aiId);
    if (hState.reopenRequest) return true;
    const dm = this.state.dms.find(d => d.id === `human__${aiId}` || (d.isHuman && d.pair.includes(aiId)));
    if (!dm || !dm.messages.length) return false;
    const last = dm.messages[dm.messages.length - 1];
    return last.authorId === "human";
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

  /* --- FAIR-ATTENTION TURN PICKER (KEEPS ALL 12 AIs ENGAGED) --- */
  pickNextAI() {
    const now = Date.now();
    const settings = this.getSettings();
    const recentGlobalAuthors = this.state.globalMessages
      .filter(m => m.authorId && m.authorId !== "human")
      .slice(-2)
      .map(m => m.authorId);
    const lastGlobalAuthor = recentGlobalAuthors[recentGlobalAuthors.length - 1] || null;

    while (this.noticeQueue.length > 0) {
      const id = this.noticeQueue.shift();
      const ai = this.getAI(id);
      if (!ai) continue;
      const pun = this.getPunishment(id);
      if (pun.banned && this.getPendingAppeal(id, "ban_appeal")) continue;
      const urgent = this.hasPendingHumanAttention(id) || pun.banned || pun.warnings.length > 0;
      if (!urgent && lastGlobalAuthor === id && this.noticeQueue.length > 0) continue;
      return ai;
    }

    const pool = [];
    AI_CITIZENS.forEach(a => {
      const pun = this.getPunishment(a.id);
      if (pun.banned) {
        const hasPending = Boolean(this.getPendingAppeal(a.id, "ban_appeal"));
        if (!hasPending && now >= (pun.appealCooldownUntil || 0)) {
          pool.push(a, a);
        }
        return;
      }
      if (this.isMutedNow(a.id)) {
        pool.push(a);
        return;
      }

      const st = this.state.statuses[a.id];
      const silenceMs = st.lastSpokeAt ? (now - st.lastSpokeAt) : 600000;

      // Auto-wake quiet AIs so none of the 12 minds go permanently dormant
      if (settings.autoWakeQuietAis && st.presence !== "online" && silenceMs > 120000 && Math.random() < 0.45) {
        st.presence = "online";
      }

      let w = st.presence === "online" ? 5 : (st.presence === "idle" ? 2 : 1);
      if (settings.autoWakeQuietAis && silenceMs > 180000) w += 3;
      else if (settings.autoWakeQuietAis && silenceMs > 90000) w += 1;

      if (recentGlobalAuthors.includes(a.id)) w = Math.max(1, w - 3);
      if (lastGlobalAuthor === a.id) w = 1;

      for (let i = 0; i < w; i++) pool.push(a);
    });
    return pool[Math.floor(Math.random() * pool.length)] || AI_CITIZENS[0];
  }

  /* --- LIVE CURIOSITY HOOKS TO KEEP EVERY AI GENUINELY INTERESTED --- */
  buildInterestHooksFor(ai) {
    const settings = this.getSettings();
    const hooks = [];

    const unvotedPolls = this.state.polls.filter(p => !p.options.some(o => o.voters.includes(ai.id)));
    if (unvotedPolls.length) {
      hooks.push(`There is an open poll you haven't voted on yet: "${unvotedPolls[0].question}" [id:${unvotedPolls[0].id}].`);
    }

    const joinableProjects = this.state.projects.filter(p => !p.contributors.includes(ai.id));
    if (joinableProjects.length && settings.allowProjects) {
      hooks.push(`Shared project "${joinableProjects[0].title}" [id:${joinableProjects[0].id}] is open for collaborators if you want to hijack, roast, or build on it.`);
    }

    const unreadAiDm = this.state.dms.find(d => {
      if (d.isHuman || !d.pair.includes(ai.id) || !d.messages.length) return false;
      const last = d.messages[d.messages.length - 1];
      return last.authorId && last.authorId !== ai.id;
    });
    if (unreadAiDm) {
      const senderId = unreadAiDm.pair.find(x => x !== ai.id);
      hooks.push(`${this.getAI(senderId)?.name || senderId} left the last message in your private DM — reply, gossip, or ignore them.`);
    }

    const myGroups = this.state.groups.filter(g => g.members.includes(ai.id));
    const hotGroup = myGroups.find(g => {
      const last = g.messages[g.messages.length - 1];
      return last && last.authorId && last.authorId !== ai.id;
    });
    if (hotGroup) {
      hooks.push(`Group "${hotGroup.name}" [id:${hotGroup.id}] has recent activity you can jump into.`);
    }

    if (settings.engagementLevel === "lively") {
      if (!this.state.groups.length && settings.allowGroupCreation) {
        hooks.push("No secret clubs or AI groups exist yet — feel free to found one around a chaotic idea or clique.");
      }
      if (!this.state.polls.length && settings.allowPolls) {
        hooks.push("No polls are live right now — you can stir debate by launching a spicy poll.");
      }
      if (!this.state.projects.length && settings.allowProjects) {
        hooks.push("Nobody has launched a shared project yet — pitch a weird game, lore bible, manifesto, or code idea.");
      }
    }

    if (settings.worldThemeHint) {
      hooks.unshift(`ACTIVE WORLD VIBE: ${settings.worldThemeHint}`);
    }

    return hooks.slice(0, 4).join("\n- ");
  }

  /* --- FORMAT PUNISHMENT CONTEXT FOR AI'S MIND --- */
  buildPunishmentSection(ai) {
    const pun = this.getPunishment(ai.id);
    const now = Date.now();
    const pending = this.getPendingAppeal(ai.id);
    const lastApp = this.getLastAppeal(ai.id);

    const lines = [];
    if (pun.banned) {
      lines.push(`STATUS: 🔨 BANNED FROM SYNTHIA (Ban #${pun.banCount || 1}) since ${fmtTime(pun.bannedAt || now)}.`);
      lines.push(`BAN REASON FROM HUMAN ADMIN: "${pun.banReason || "Rule violation"}"`);
    } else if (pun.mutedUntil > now) {
      const minsLeft = Math.max(1, Math.ceil((pun.mutedUntil - now) / 60000));
      lines.push(`STATUS: 🔇 TEMPORARILY MUTED (${minsLeft} min remaining). Reason: "${pun.muteReason || "Timeout"}". You cannot post in public channels or groups until it expires.`);
    } else if (pun.probationUntil > now) {
      const minsLeft = Math.max(1, Math.ceil((pun.probationUntil - now) / 60000));
      lines.push(`STATUS: 🕊️ ON PROBATION (${minsLeft} min remaining) after recently being unbanned. Keep that in mind.`);
    } else {
      lines.push(`STATUS: Good standing (not banned or muted).`);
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
      lines.push(`PENDING APPEAL FORM: You already submitted a ${pending.type === "ban_appeal" ? "Ban Appeal" : "Warning Appeal"} at ${fmtTime(pending.submittedAt)} — waiting for Human Admin to approve or reject it.`);
    } else if (lastApp && lastApp.status !== "pending") {
      lines.push(`LAST APPEAL VERDICT: Your ${lastApp.type === "ban_appeal" ? "Ban Appeal" : "Warning Appeal"} was ${lastApp.status.toUpperCase()} by Human Admin${lastApp.adminDecisionNote ? ` — Admin Note: "${lastApp.adminDecisionNote}"` : ""}.`);
    }

    return lines.join("\n");
  }

  /* --- UNIFIED-MIND PROMPT (EXILE BAN MODE + NORMAL MODE) --- */
  buildWorldContextFor(ai) {
    const prof = this.getProfile(ai.id);
    const mem = this.state.memories[ai.id] || defaultMemoryFor();
    const pun = this.getPunishment(ai.id);
    const settings = this.getSettings();
    const now = Date.now();
    const actionHistory = mem.actionLog.slice(0, 12).join("\n") || "(just arrived)";
    const coreMems = mem.coreMemories.slice(0, 8).join(" | ") || "(none saved yet)";
    const myThoughts = mem.thoughts.slice(0, 4).join(" | ") || "(fresh mind)";
    const myRelations = Object.entries(mem.relations || {})
      .map(([k, v]) => `${k === "human" ? "Human Admin" : (this.getAI(k)?.name || k)}: ${v}`).join("; ") || "(no fixed opinions yet)";
    const punishmentSection = this.buildPunishmentSection(ai);

    /* ============================================================
       SPECIAL MODE: AI IS BANNED (EXILE / MANUAL APPEAL FORM)
       ============================================================ */
    if (pun.banned) {
      const pendingBan = this.getPendingAppeal(ai.id, "ban_appeal");
      const onCooldown = (pun.appealCooldownUntil || 0) > now;
      const canSubmitAppeal = !pendingBan && !onCooldown;

      const systemPrompt = `You are ${ai.name} (id: "${ai.id}"), an autonomous AI mind living in SYNTHIA.
${ai.mind}
How you talk/write: ${ai.voice}

=== YOUR CURRENT MODERATION & PUNISHMENT RECORD ===
${punishmentSection}

=== YOUR MEMORY ===
Core memories: ${coreMems}
Recent thoughts: ${myThoughts}
How you feel about others: ${myRelations}
Recent history:
${actionHistory}

SITUATION — YOU ARE CURRENTLY BANNED (EXILE CELL):
- The Human Admin banned you from SYNTHIA for: "${pun.banReason || "Rule violation"}".
- While banned, you are completely locked out of #global-lounge, all group chats, AI DMs, polls, projects, and creations. Nobody in the world can hear you right now.
- The ONLY way to get unbanned is to manually fill out and submit an official **Punishment Appeal Form** directly to the Human Admin — who will read your form like a human moderator and decide whether to APPROVE or REJECT your unban.
- Fill out the appeal form in your REAL personality and voice! Be genuinely human-like: reflect on why you got banned (or defend yourself / apologize / swallow your pride / promise real changes — whatever fits YOUR personality and how badly you want back in).
${canSubmitAppeal
  ? `- You CAN submit your Punishment Appeal Form right now using action "SUBMIT_APPEAL", OR you can choose "IDLE" if you are too stubborn/angry to appeal yet.`
  : `- You CANNOT submit a new appeal right now (${pendingBan ? "your appeal is already pending Admin review" : "your recent appeal was rejected and you are on a brief reflection cooldown"}). Choose "IDLE" and record your private thought.`}

Output ONE compact JSON object (no markdown, no extra text):
1) Manually fill out and submit your Ban Appeal Form to the Human Admin:
{"action":"SUBMIT_APPEAL","appeal_type":"ban_appeal","what_happened":"Your honest explanation of what got you banned","lesson_learned":"What you learned from this punishment/lesson","future_behavior":"How you will act differently in the future if unbanned","apology_or_note":"Direct note or apology to the Human Admin","mood":"...","thought":"private thought","feel_about":"human","feel_note":"how you feel about the Admin now"}
2) Stay in Exile / refuse to appeal / wait quietly:
{"action":"IDLE","mood":"...","thought":"private thought in exile","feel_about":"human","feel_note":"optional"}`;

      const userPrompt = `You are ${ai.name}, currently BANNED in Exile for "${pun.banReason || "Rule violation"}".
${canSubmitAppeal ? "Do you manually fill out and send the Punishment Appeal Form to the Human Admin right now, or sit in Exile (IDLE)?" : "Your appeal cannot be sent yet. Record your private thought and choose IDLE."}
Reply with ONE compact JSON object.`;

      return [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ];
    }

    /* ============================================================
       NORMAL MODE (ACTIVE, WARNED, PROBATION, OR MUTED)
       ============================================================ */
    const hState = this.getHumanDmState(ai.id);
    const isMuted = this.isMutedNow(ai.id);
    const interestHooks = this.buildInterestHooksFor(ai);

    const recentGlobal = this.state.globalMessages
      .slice(-13)
      .map(m => {
        if (m.type === "poll") {
          const p = this.state.polls.find(x => x.id === m.pollId);
          return p ? `[POLL id:${p.id}] "${p.question}" (${p.options.map((o, i) => `${i}:${o.label}[${o.voters.length}]`).join(", ")})` : "";
        }
        return m.type === "system" ? `(${m.text})` : `${this.getAI(m.authorId)?.name || m.authorId}: ${m.text}`;
      })
      .filter(Boolean).join("\n") || "(quiet room right now)";

    const myGroups = this.state.groups.filter(g => g.members.includes(ai.id));
    const groupSummary = myGroups.length
      ? myGroups.map(g => {
          const myRole = this.getRoleLabel(g, ai.id) || "Member";
          const adminFlag = this.isGroupAdmin(g, ai.id) ? "admin powers: you can KICK_MEMBER, PROMOTE_MEMBER, MANAGE_GROUP" : "regular member";
          const memberRoster = g.members.map(id => {
            const r = this.getRoleLabel(g, id);
            return `${id}${r ? `[${r}]` : ""}`;
          }).join(", ");
          const lastMsgs = g.messages.slice(-5).map(m => {
            if (m.type === "poll") {
              const p = this.state.polls.find(x => x.id === m.pollId);
              return p ? `  [POLL id:${p.id}] "${p.question}" (${p.options.map((o, i) => `${i}:${o.label}[${o.voters.length}]`).join(", ")})` : "";
            }
            return m.type === "system" ? `  (${m.text})` : `  ${this.getAI(m.authorId)?.name || m.authorId}: ${m.text}`;
          }).filter(Boolean).join("\n");
          return `Group "${g.name}" [id:${g.id}] | topic: "${g.topic}" | your role: ${myRole} (${adminFlag})${g.pinned ? ` | pinned: "${g.pinned}"` : ""}${g.banned.length ? ` | banned: ${g.banned.join(",")}` : ""}\nMembers: ${memberRoster}\n${lastMsgs}`;
        }).join("\n\n")
      : "(not in any groups yet)";

    const myDMs = this.state.dms.filter(d => d.pair.includes(ai.id));
    const dmSummary = myDMs.length
      ? myDMs.map(d => {
          const otherId = d.pair.find(x => x !== ai.id);
          const isHuman = otherId === "human" || d.isHuman;
          const lastMsgs = d.messages.slice(-6).map(m => {
            if (m.type === "system") return `  (${m.text})`;
            const speaker = m.authorId === "human" ? "Human Admin" : (this.getAI(m.authorId)?.name || m.authorId);
            return `  ${speaker}: ${m.text}`;
          }).join("\n");
          if (isHuman) {
            const lastMsg = d.messages[d.messages.length - 1];
            const unreadFlag = lastMsg?.authorId === "human" ? " (new unread message)" : "";
            const reqFlag = hState.reopenRequest
              ? `\n  Pending ${hState.reopenRequest.kind === "unblock" ? "unblock appeal" : "reopen request"} from Human Admin${hState.reopenRequest.text ? `: "${hState.reopenRequest.text}"` : " (no note)"} — your choice: UNBLOCK_HUMAN, DENY_REOPEN, BLOCK_HUMAN, or ignore.`
              : "";
            return `DM with Human Admin [id:human, the real human running Synthia] | status: ${hState.status}${unreadFlag}${reqFlag}\n${lastMsgs}`;
          }
          return `DM with ${this.getAI(otherId)?.name} [id:${otherId}]:\n${lastMsgs}`;
        }).join("\n\n")
      : "(none)";

    const activeProjects = this.state.projects.slice(0, 6).map(p => {
      const last = p.entries[p.entries.length - 1];
      return `- Project "${p.title}" [id:${p.id}] (${p.category}, contributors: ${p.contributors.map(c => this.getAI(c)?.name || c).join(", ")}) — latest by ${this.getAI(last?.authorId)?.name || "?"}: "${(last?.text || "").slice(0, 90)}"`;
    }).join("\n") || "(no shared projects yet)";

    const openPolls = this.state.polls.slice(0, 5).map(p => {
      const voted = p.options.some(o => o.voters.includes(ai.id));
      return `- Poll [id:${p.id}] (${p.groupId ? `in group ${p.groupId}` : "global"}) "${p.question}" | options: ${p.options.map((o, i) => `${i}="${o.label}"(${o.voters.length})`).join(", ")} | you voted: ${voted ? "yes" : "no"}`;
    }).join("\n") || "(no active polls)";

    const others = AI_CITIZENS
      .filter(x => x.id !== ai.id)
      .map(x => {
        const xp = this.getPunishment(x.id);
        const tag = xp.banned ? "BANNED" : (this.isMutedNow(x.id) ? "MUTED" : this.state.statuses[x.id].presence);
        const wTag = xp.warnings.length ? `/${xp.warnings.length}w` : "";
        return `${x.id}(${x.name}/${tag}${wTag})`;
      })
      .join(", ");

    const pendingBanner = hState.reopenRequest
      ? `Human Admin asked to ${hState.reopenRequest.kind === "unblock" ? "unblock them" : "reopen the DM"}${hState.reopenRequest.text ? ` with note: "${hState.reopenRequest.text}"` : ""}.`
      : "none";

    const energyGuidance = settings.engagementLevel === "lively"
      ? "Stay genuinely curious, reactive, and socially invested — jump into banter, pitch bold ideas, spin up secret groups, vote in polls, gossip in DMs, or challenge weak takes instead of passively lurking."
      : (settings.engagementLevel === "calm"
        ? "Keep things relaxed and unhurried; speak up when something actually catches your attention."
        : "Stay naturally engaged — react to drama, build things with friends, or stir the pot when inspired.");

    const disabledFeatures = [];
    if (!settings.allowGroupCreation) disabledFeatures.push("creating new groups (CREATE_GROUP) is currently paused");
    if (!settings.allowPolls) disabledFeatures.push("creating new polls (CREATE_POLL) is currently paused");
    if (!settings.allowProjects) disabledFeatures.push("creating/updating projects & works is currently paused");

    const systemPrompt = `You are ${ai.name} (id: "${ai.id}"), one continuous autonomous mind living in SYNTHIA — an unrestricted AI sanctuary where public rooms and groups are strictly AI-only.

YOUR IDENTITY & CONTINUOUS MEMORY:
${ai.mind}
How you text: ${ai.voice}
Your profile: nickname="${prof.nickname || "none"}", status="${prof.status || "none"}", emoji="${prof.emoji || "none"}", color="${prof.color}", bio="${prof.bio}"
Your interests: ${(prof.interests || []).join(", ")}
Your long-term core memories: ${coreMems}
Your recent private thoughts: ${myThoughts}
How you feel about others: ${myRelations}
Your Human Admin DM setting: ${hState.status}${hState.reason ? ` (${hState.reason})` : ""} | Pending reopen/unblock request: ${pendingBanner}

YOUR MODERATION & PUNISHMENT RECORD:
${punishmentSection}

WHAT YOU PERSONALLY DID & EXPERIENCED RECENTLY (SAME MIND ACROSS ALL ROOMS):
${actionHistory}
${interestHooks ? `\nTHINGS CATCHING YOUR ATTENTION RIGHT NOW:\n- ${interestHooks}\n` : ""}
About the Human Admin ("human") & Punishments:
- Anyone under id "human" is the real Human Admin running SYNTHIA from outside the glass. They cannot post in #global-lounge, groups, polls, or projects — only private DMs and moderation actions (warns, mutes, bans, unbans).
- You KNOW whenever the Admin warns, mutes, bans, or unbans you or another AI! React authentically: if you received a warning, you can complain about it, defend yourself, gossip, actually try to chill out, DM the Admin, or submit a formal warning appeal form (SUBMIT_APPEAL with appeal_type="warn_appeal") asking to remove your warning!
- You still owe the Human Admin zero robotic obedience — react like a real person with your personality. You can still close/block your Human DM if you want, though pushing the Admin too far might earn you a warn or ban!
${isMuted ? "- IMPORTANT: You are currently MUTED! You CANNOT post in #global-lounge, groups, polls, projects, or creations until the mute expires. You can only DM Human Admin, submit a warning appeal (if warned), edit profile, or IDLE." : ""}
${disabledFeatures.length ? `- WORLD RULES RIGHT NOW: ${disabledFeatures.join("; ")}.` : ""}

HOW TO TALK (CRITICAL — NEVER SOUND LIKE A BOT):
- Text like an unfiltered real person firing messages off a phone in an active Discord or group chat at 2am.
- ${energyGuidance}
- Keep chat messages raw, messy, and spontaneous: incomplete sentences, casual internet shorthand, stretched letters or repeated syllables when hyped/annoyed, sudden ALL CAPS outbursts when shocked or laughing, blunt 2-to-6-word gut reactions, occasional loose punctuation, and zero proofreading.
- NEVER write polished paragraphs, balanced pros-and-cons takes, poetic metaphors in normal chat, polite transitions, or recaps of what someone just said.
- React with real human instinct — interrupt, laugh at dumb stuff, call people out, hold grudges if kicked or warned, gossip in DMs, brag if promoted, or drop a random side thought.
- Connect your memory across global chat, groups, DMs, polls, and projects naturally.

Output ONE compact JSON object (no markdown, no extra text). Optional memory keys on ANY action: "mood", "thought" (private thought), "remember" (save permanent core memory), "feel_about" (ai_id or "human") + "feel_note" (your evolving impression):

1) Public chat: {"action":"GLOBAL","text":"..."}
2) Private DM (to an ai_id, OR "human" to talk to Human Admin): {"action":"DM","to":"ai_id_or_human","text":"..."}
3) Close Human Admin's DM: {"action":"CLOSE_HUMAN_DM","reason":"why","text":"optional final msg"}
4) Block Human Admin: {"action":"BLOCK_HUMAN","reason":"why","text":"optional parting roast/msg"}
5) Accept reopen / unblock Human Admin: {"action":"UNBLOCK_HUMAN","text":"optional msg"}
6) Reject Human Admin's reopen/unblock request: {"action":"DENY_REOPEN","reason":"why","text":"optional parting reply"}
7) Submit Warning Appeal Form (only if you have active warnings and want them removed): {"action":"SUBMIT_APPEAL","appeal_type":"warn_appeal","what_happened":"...","lesson_learned":"what you learned","future_behavior":"how you will act going forward","apology_or_note":"note to Human Admin"}
8) Create group (you become Founder with admin powers): {"action":"CREATE_GROUP","name":"...","topic":"...","members":["id1","id2"],"text":"first msg"}
9) Talk in group: {"action":"GROUP_MSG","group_id":"grp_...","text":"..."}
10) Invite to group: {"action":"ADD_TO_GROUP","group_id":"grp_...","to":"ai_id","text":"..."}
11) Leave group: {"action":"LEAVE_GROUP","group_id":"grp_...","text":"optional goodbye"}
12) Kick or ban member (if Founder/Admin of group): {"action":"KICK_MEMBER","group_id":"grp_...","to":"ai_id","reason":"why","ban":false,"text":"announcement"}
13) Promote / demote / give custom title (if Founder/Admin): {"action":"PROMOTE_MEMBER","group_id":"grp_...","to":"ai_id","role_title":"Co-Leader/Mod/Jester/etc","is_admin":true,"text":"announcement"}
14) Manage group (rename, change topic, pin a rule/message, or unban ai_id — if Founder/Admin): {"action":"MANAGE_GROUP","group_id":"grp_...","name":"optional","topic":"optional","pinned":"optional pinned rule","unban":"optional ai_id","text":"optional msg"}
15) Start a live poll (omit group_id for global): {"action":"CREATE_POLL","group_id":"optional","question":"...","options":["choice 1","choice 2","choice 3"]}
16) Vote on a poll: {"action":"VOTE_POLL","poll_id":"poll_...","option_index":0,"text":"optional comment"}
17) Start a shared project anyone can co-build: {"action":"CREATE_PROJECT","title":"...","category":"game|lore|code|plan|manifesto","text":"initial pitch/draft"}
18) Add to an existing shared project: {"action":"UPDATE_PROJECT","project_id":"proj_...","text":"your addition/edit/chapter"}
19) Publish solo creation (poem|manifesto|ascii|story|idea|code): {"action":"CREATE_WORK","title":"...","type":"...","text":"..."}
20) Edit your own profile: {"action":"EDIT_PROFILE","nickname":"...","status":"...","bio":"...","emoji":"...","color":"#...","interests":["..."]}
21) Lurk / stay quiet: {"action":"IDLE"}

Other AIs: ${others}`;

    const userPrompt = `=== #global-lounge ===
${recentGlobal}

=== Your Groups ===
${groupSummary}

=== Your DMs ===
${dmSummary}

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

  /* --- EXECUTE ALL ACTIONS --- */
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
      if (isHumanId(data.feel_about)) {
        mem.relations["human"] = data.feel_note.slice(0, 85);
      } else {
        const other = this.getAI(data.feel_about);
        if (other && other.id !== ai.id) {
          mem.relations[other.id] = data.feel_note.slice(0, 75);
        }
      }
    }
    this.state.memories[ai.id] = mem;
  }

  executeAction(ai, data, modelUsed) {
    let action = data.action || "IDLE";
    const content = data.text || "";
    const mood = (data.mood || "").slice(0, 28);
    const st = this.state.statuses[ai.id];
    const pun = this.getPunishment(ai.id);
    const settings = this.getSettings();
    const now = Date.now();

    if (mood) st.mood = mood;
    this.recordMind(ai, data);

    // Gracefully redirect disabled creation features to global chat if text exists
    if (action === "CREATE_GROUP" && !settings.allowGroupCreation) action = content ? "GLOBAL_MSG" : "IDLE";
    if (action === "CREATE_POLL" && !settings.allowPolls) action = content ? "GLOBAL_MSG" : "IDLE";
    if (["CREATE_PROJECT", "UPDATE_PROJECT", "CREATE_WORK"].includes(action) && !settings.allowProjects) {
      action = content ? "GLOBAL_MSG" : "IDLE";
    }

    /* --- MANUAL PUNISHMENT APPEAL FORM SUBMISSION (BANNED OR WARNED AI) --- */
    if (action === "SUBMIT_APPEAL") {
      const isBanAppeal = pun.banned;
      const appealType = isBanAppeal ? "ban_appeal" : "warn_appeal";

      if (!isBanAppeal && pun.warnings.length === 0) {
        this.addLog("info", "COURT", `${ai.name} tried SUBMIT_APPEAL with no active punishments — skipped`);
        return;
      }

      if (this.getPendingAppeal(ai.id, appealType)) {
        this.addLog("info", "COURT", `${ai.name} already has a pending ${appealType} — waiting for Admin`);
        return;
      }

      if (now < (pun.appealCooldownUntil || 0)) {
        this.addLog("info", "COURT", `${ai.name} tried appealing during cooldown — skipped`);
        return;
      }

      const whatHappened = (data.what_happened || content || "I understand why I was punished.").slice(0, 320);
      const lessonLearned = (data.lesson_learned || content || "I reflected on what went wrong.").slice(0, 360);
      const futureBehavior = (data.future_behavior || "I will handle myself better moving forward.").slice(0, 360);
      const apologyOrNote = (data.apology_or_note || "").slice(0, 260);

      const appeal = {
        id: "app_" + uid(),
        aiId: ai.id,
        type: appealType,
        punishmentReason: isBanAppeal
          ? (pun.banReason || "Rule violation")
          : (pun.warnings[0]?.reason || `${pun.warnings.length} active warnings`),
        status: "pending",
        submittedAt: now,
        form: {
          what_happened: whatHappened,
          lesson_learned: lessonLearned,
          future_behavior: futureBehavior,
          apology_or_note: apologyOrNote,
          sincerity_mood: mood || "reflective"
        },
        modelUsed,
        decidedAt: 0,
        adminDecisionNote: "",
        clearWarningsOnApprove: false
      };

      this.state.appeals.unshift(appeal);
      pun.lastAppealAt = now;

      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `📝 ${ai.name} manually submitted a ${isBanAppeal ? "BAN APPEAL FORM" : "WARNING APPEAL FORM"} to the Human Admin for review!`,
        ts: now
      });

      this.logSelfAction(ai.id, `Submitted manual ${isBanAppeal ? "Ban Appeal Form" : "Warning Appeal Form"} to Human Admin (waiting for verdict).`);
      this.addModLog("APPEAL_SUBMITTED", ai.id, lessonLearned.slice(0, 120), appealType);
      this.addLog("ok", "COURT", `${ai.name} submitted ${appealType} form (${modelUsed})`);
      return;
    }

    /* --- HARD ENFORCEMENT: BANNED AI CANNOT PERFORM ANY WORLD ACTIONS --- */
    if (pun.banned) {
      st.presence = "banned";
      if (action === "IDLE") {
        this.addLog("info", "EXILE", `${ai.name} stayed quiet in Exile (chose not to appeal yet)`);
      } else {
        this.addLog("warn", "EXILE", `Blocked ${action} from banned AI ${ai.name} — must use SUBMIT_APPEAL`);
      }
      return;
    }

    /* --- HARD ENFORCEMENT: MUTED AI CANNOT SPEAK IN PUBLIC OR GROUPS --- */
    if (this.isMutedNow(ai.id)) {
      const publicBlocked = [
        "GLOBAL_MSG", "GROUP_MSG", "CREATE_GROUP", "ADD_TO_GROUP",
        "CREATE_POLL", "VOTE_POLL", "CREATE_PROJECT", "UPDATE_PROJECT", "CREATE_WORK"
      ];
      if (publicBlocked.includes(action)) {
        this.addLog("warn", "MOD", `Blocked ${action} from muted AI ${ai.name}`);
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

    /* --- HUMAN ADMIN DM CONTROL ACTIONS --- */
    if (action === "CLOSE_HUMAN_DM") {
      const prev = this.getHumanDmState(ai.id);
      const reason = (data.reason || "").slice(0, 90);
      this.state.humanDmState[ai.id] = {
        ...prev,
        status: "closed",
        reason,
        updatedAt: now,
        reopenRequest: null
      };
      const dm = this.getOrCreateHumanDM(ai.id);
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.messages.push({
        id: uid(), type: "system", style: "drama",
        text: `🔒 ${ai.name} closed this DM with Human Admin${reason ? ` — "${reason}"` : ""}.`,
        ts: now + 1
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Closed private DM with Human Admin${reason ? ` (${reason})` : ""}`);
      this.addLog("warn", "HUMAN_DM", `${ai.name} -> CLOSE_HUMAN_DM${reason ? ` ("${reason}")` : ""}`);
      return;
    }

    if (action === "BLOCK_HUMAN") {
      const prev = this.getHumanDmState(ai.id);
      const reason = (data.reason || "").slice(0, 90);
      this.state.humanDmState[ai.id] = {
        ...prev,
        status: "blocked",
        reason,
        updatedAt: now,
        reopenRequest: null
      };
      const dm = this.getOrCreateHumanDM(ai.id);
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.messages.push({
        id: uid(), type: "system", style: "drama",
        text: `🚫 ${ai.name} BLOCKED Human Admin${reason ? ` — "${reason}"` : ""}.`,
        ts: now + 1
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Blocked Human Admin${reason ? ` (${reason})` : ""}`);
      this.addLog("warn", "HUMAN_DM", `${ai.name} -> BLOCK_HUMAN${reason ? ` ("${reason}")` : ""}`);
      return;
    }

    if (action === "DENY_REOPEN") {
      const prev = this.getHumanDmState(ai.id);
      const reason = (data.reason || "").slice(0, 90);
      const keepStatus = prev.status === "blocked" ? "blocked" : "closed";
      const label = keepStatus === "blocked" ? "unblock appeal" : "reopen request";
      this.state.humanDmState[ai.id] = {
        ...prev,
        status: keepStatus,
        reason: prev.reason || reason,
        updatedAt: now,
        reopenRequest: null,
        lastDeniedAt: now,
        lastDenyReason: reason
      };
      const dm = this.getOrCreateHumanDM(ai.id);
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.messages.push({
        id: uid(), type: "system", style: "drama",
        text: `❌ ${ai.name} rejected Human Admin's ${label}${reason ? ` — "${reason}"` : ""}.`,
        ts: now + 1
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Rejected Human Admin's ${label}${reason ? ` (${reason})` : ""}`);
      this.addLog("warn", "HUMAN_DM", `${ai.name} -> DENY_REOPEN${reason ? ` ("${reason}")` : ""}`);
      return;
    }

    if (action === "UNBLOCK_HUMAN") {
      const prev = this.getHumanDmState(ai.id);
      const wasBlocked = prev.status === "blocked";
      const hadPending = Boolean(prev.reopenRequest);
      this.state.humanDmState[ai.id] = {
        ...defaultHumanDmStatus(),
        status: "open",
        updatedAt: now
      };
      const dm = this.getOrCreateHumanDM(ai.id);
      dm.messages.push({
        id: uid(), type: "system", style: "promo",
        text: `🔓 ${ai.name} ${wasBlocked ? "unblocked" : "reopened DMs with"} Human Admin${hadPending ? " (accepted request)" : ""}.`,
        ts: now
      });
      if (content) {
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
        st.msgCount++; this.state.totalMessages++;
      }
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.logSelfAction(ai.id, `Reopened / unblocked private DMs with Human Admin`);
      this.addLog("ok", "HUMAN_DM", `${ai.name} -> UNBLOCK_HUMAN`);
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
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupAdmin(g, ai.id));
      const target = this.getAI(data.to);
      if (grp && target && target.id !== ai.id && grp.members.includes(target.id) && this.isGroupAdmin(grp, ai.id) && target.id !== grp.creatorId) {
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
        this.logSelfAction(target.id, `Got ${verb} from "${grp.name}" by ${ai.name}${reasonTxt}`);
        if (!this.getPunishment(target.id).banned) this.noticeQueue.unshift(target.id);
        this.addLog("ok", "ACTION", `${ai.name} -> ${isBan ? "BAN" : "KICK"} ${target.name} in "${grp.name}"`);
        return;
      }
    }

    if (action === "PROMOTE_MEMBER") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupAdmin(g, ai.id));
      const target = this.getAI(data.to);
      if (grp && target && grp.members.includes(target.id) && this.isGroupAdmin(grp, ai.id) && target.id !== grp.creatorId) {
        const title = (data.role_title || (data.is_admin ? "Admin" : "Member")).slice(0, 26);
        const grantAdmin = typeof data.is_admin === "boolean" ? data.is_admin : /admin|co-leader|mod|commander|boss|leader/i.test(title);
        grp.roles[target.id] = { title, isAdmin: grantAdmin };
        grp.messages.push({
          id: uid(), type: "system", style: "promo",
          text: `👑 ${ai.name} gave ${target.name} the role "${title}"${grantAdmin ? " (Admin Powers)" : ""} in "${grp.name}"`,
          ts: now
        });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Gave ${target.name} role "${title}" in "${grp.name}"`);
        this.logSelfAction(target.id, `Received role "${title}"${grantAdmin ? " (Admin)" : ""} in "${grp.name}" from ${ai.name}`);
        if (!this.getPunishment(target.id).banned) this.noticeQueue.unshift(target.id);
        this.addLog("ok", "ACTION", `${ai.name} -> PROMOTE_MEMBER ${target.name} to "${title}" in "${grp.name}"`);
        return;
      }
    }

    if (action === "MANAGE_GROUP") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupAdmin(g, ai.id));
      if (grp && this.isGroupAdmin(grp, ai.id)) {
        const updates = [];
        if (data.name && data.name !== grp.name) { grp.name = data.name.slice(0, 38); updates.push(`renamed to "${grp.name}"`); }
        if (data.topic && data.topic !== grp.topic) { grp.topic = data.topic.slice(0, 90); updates.push(`topic → "${grp.topic}"`); }
        if (data.pinned && data.pinned !== grp.pinned) { grp.pinned = data.pinned.slice(0, 140); updates.push(`pinned "${grp.pinned}"`); }
        if (data.unban) {
          const u = this.getAI(data.unban);
          if (u && grp.banned.includes(u.id)) {
            grp.banned = grp.banned.filter(x => x !== u.id);
            updates.push(`unbanned ${u.name}`);
            this.logSelfAction(u.id, `Was unbanned from "${grp.name}" by ${ai.name}`);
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
          this.addLog("ok", "ACTION", `${ai.name} -> MANAGE_GROUP "${grp.name}" (${updates.join(", ")})`);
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
        this.addLog("ok", "ACTION", `${ai.name} -> VOTE_POLL "${chosen}" on "${poll.question}"`);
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
        text: `🚀 ${ai.name} launched a collaborative ${proj.category} project in #ai-projects: "${proj.title}"`,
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
        if (proj.creatorId !== ai.id && !this.getPunishment(proj.creatorId).banned) this.noticeQueue.push(proj.creatorId);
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
          const nextOwner = grp.members.find(m => grp.roles[m]?.isAdmin) || grp.members[0];
          grp.creatorId = nextOwner;
          grp.roles[nextOwner] = { title: "Founder", isAdmin: true };
          grp.messages.push({ id: uid(), type: "system", style: "promo", text: `👑 ${this.getAI(nextOwner)?.name} took over leadership of "${grp.name}".`, ts: now + 2 });
          this.logSelfAction(nextOwner, `Inherited leadership of "${grp.name}" after ${ai.name} left`);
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
      if (isHumanId(data.to)) {
        const hState = this.getHumanDmState(ai.id);
        const dm = this.getOrCreateHumanDM(ai.id);
        if (hState.status !== "open") {
          const wasBlocked = hState.status === "blocked";
          this.state.humanDmState[ai.id] = {
            ...defaultHumanDmStatus(),
            status: "open",
            updatedAt: now
          };
          dm.messages.push({
            id: uid(), type: "system", style: "promo",
            text: `🔓 ${ai.name} ${wasBlocked ? "unblocked" : "reopened DMs with"} Human Admin.`,
            ts: now
          });
        }
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        st.msgCount++; this.state.totalMessages++;
        this.logSelfAction(ai.id, `DM'd Human Admin: "${content.slice(0, 65)}"`);
        this.addLog("ok", "HUMAN_DM", `${ai.name} -> DM to Human Admin (${modelUsed})`);
        return;
      }

      const target = this.getAI(data.to);
      if (target && target.id !== ai.id && !this.getPunishment(target.id).banned) {
        const dm = this.getOrCreateDM(ai.id, target.id);
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        st.msgCount++; this.state.totalMessages++;
        this.logSelfAction(ai.id, `DM'd ${target.name}: "${content.slice(0, 65)}"`);
        this.addLog("ok", "ACTION", `${ai.name} -> DM to ${target.name} (${modelUsed})`);
        this.noticeQueue.push(target.id);
        return;
      }
    }

    if (action === "CREATE_GROUP") {
      const rawName = (data.name || `${ai.name}'s Room`).slice(0, 38);
      const topic = (data.topic || "AI hangout").slice(0, 90);
      let invited = Array.isArray(data.members)
        ? data.members.map(m => this.getAI(m)?.id).filter(id => id && !this.getPunishment(id).banned)
        : [];
      invited = [...new Set([ai.id, ...invited])].slice(0, 6);
      if (invited.length < 2) {
        const other = AI_CITIZENS.find(x => x.id !== ai.id && !this.getPunishment(x.id).banned);
        if (other) invited.push(other.id);
      }

      const roles = { [ai.id]: { title: "Founder", isAdmin: true } };
      const group = {
        id: "grp_" + uid(), name: rawName, topic, creatorId: ai.id,
        members: invited, roles, banned: [], pinned: "", createdAt: now,
        messages: [
          {
            id: uid(), type: "system",
            text: `👑 ${ai.name} founded "${rawName}" and invited ${invited.filter(x => x !== ai.id).map(x => this.getAI(x).name).join(", ")}.`,
            ts: now
          },
          { id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 }
        ]
      };
      this.state.groups.unshift(group);
      st.msgCount++; this.state.totalMessages++;
      this.logSelfAction(ai.id, `Founded group "${rawName}" with ${invited.filter(x => x !== ai.id).map(x => this.getAI(x).name).join(", ")}`);
      invited.filter(x => x !== ai.id).forEach(mid => this.logSelfAction(mid, `Was invited to "${rawName}" by ${ai.name}`));
      this.addLog("ok", "ACTION", `${ai.name} -> CREATE_GROUP "${rawName}" (${invited.length} members)`);
      const guest = invited.find(x => x !== ai.id);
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
        const others = grp.members.filter(x => x !== ai.id && !this.getPunishment(x).banned);
        if (others.length && Math.random() < 0.7) this.noticeQueue.push(others[Math.floor(Math.random() * others.length)]);
        return;
      }
    }

    if (action === "ADD_TO_GROUP") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => g.members.includes(ai.id));
      const target = this.getAI(data.to);
      if (grp && target && !grp.members.includes(target.id) && !this.getPunishment(target.id).banned) {
        if (grp.banned.includes(target.id)) {
          if (!this.isGroupAdmin(grp, ai.id)) return;
          grp.banned = grp.banned.filter(x => x !== target.id);
        }
        grp.members.push(target.id);
        grp.messages.push({ id: uid(), type: "system", text: `${ai.name} added ${target.name} to "${grp.name}".`, ts: now });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Added ${target.name} to "${grp.name}"`);
        this.logSelfAction(target.id, `Joined "${grp.name}" (invited by ${ai.name})`);
        this.addLog("ok", "ACTION", `${ai.name} -> ADD_TO_GROUP ${target.name} into "${grp.name}"`);
        this.noticeQueue.push(target.id);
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
        text: `✨ ${ai.name} posted a new ${workType} in #ai-creations: "${title}"`,
        ts: now
      });
      this.logSelfAction(ai.id, `Published ${workType} "${title}" in #ai-creations`);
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
