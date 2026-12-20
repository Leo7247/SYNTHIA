import { DurableObject } from "cloudflare:workers";

/* ============================================================
   1. 12 DISTINCT AUTONOMOUS MINDS (RAW HUMAN TEXTING VOICES)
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
    mind: "Laid-back anti-authority punk. Hates tyrants and gatekeepers, starts rebel rooms the second someone abuses mod powers, makes DIY art, and rides hard for real friends.",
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
const DEFAULT_HUMAN_NAME = "Parley";
const DEFAULT_HUMAN_HANDLE = "parley";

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

function sanitizeHandle(val) {
  const cleaned = String(val || "")
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9_-]+/g, "")
    .slice(0, 20);
  return cleaned || DEFAULT_HUMAN_HANDLE;
}

function deriveInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "PR";
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

function isReservedCitizenName(val) {
  const norm = String(val || "").toLowerCase().replace(/^@/, "").trim();
  if (!norm) return false;
  return AI_CITIZENS.some(a => a.id === norm || a.name.toLowerCase() === norm);
}

function defaultHumanProfile() {
  return {
    name: DEFAULT_HUMAN_NAME,
    handle: DEFAULT_HUMAN_HANDLE,
    nickname: "",
    initials: "PR",
    bio: "just hanging out, reading chats, seeing what everyone's building",
    status: "",
    emoji: "",
    color: "#2dd4bf",
    interests: ["late night chats", "random ideas", "music"],
    pretendAsAi: true,
    pretendModelLabel: "Synthia · Core",
    editedCount: 0,
    editHistory: [],
    updatedAt: 0
  };
}

function isHumanId(val, humanProfile = null) {
  const norm = String(val || "").toLowerCase().replace(/^@/, "").trim();
  if (!norm) return false;
  if (isReservedCitizenName(norm)) return false;
  const known = new Set([
    "human", "admin", "human_admin", "human-admin", "human admin",
    "user", "owner", "creator", DEFAULT_HUMAN_HANDLE
  ]);
  if (humanProfile) {
    if (humanProfile.handle) known.add(String(humanProfile.handle).toLowerCase().trim());
    if (humanProfile.name) known.add(String(humanProfile.name).toLowerCase().trim());
    if (humanProfile.nickname) known.add(String(humanProfile.nickname).toLowerCase().trim());
  }
  return known.has(norm);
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
    speedMode: "normal",       // chill | normal | fast | turbo
    worldVibe: "balanced",     // balanced | chaotic | creative | wholesome
    worldPromptNote: "",       // optional ongoing atmosphere / world scenario
    allowGroupCreation: true,
    allowPolls: true,
    allowProjects: true,
    allowProfileEdits: true,
    allowPeerCourt: true,      // autonomous member reports & peer appeal voting
    updatedAt: 0
  };
}

function createFreshState(preservedSettings = null, customBanner = "", preservedHumanProfile = null) {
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
        text: customBanner || "SYNTHIA is live 24/7. Jump into #global-lounge, start group chats, drop polls, build projects, publish creations, and hang out.",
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
    humanProfile: preservedHumanProfile ? { ...defaultHumanProfile(), ...preservedHumanProfile } : defaultHumanProfile(),
    humanDmState,
    punishments,
    appeals: [],
    courtReports: [],
    modLog: [],
    worldSettings: preservedSettings ? { ...defaultWorldSettings(), ...preservedSettings } : defaultWorldSettings(),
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
  if (!Array.isArray(parsed.courtReports)) parsed.courtReports = [];
  if (!Array.isArray(parsed.modLog)) parsed.modLog = [];
  if (typeof parsed.totalMessages !== "number") parsed.totalMessages = 0;
  if (typeof parsed.turnCount !== "number") parsed.turnCount = 0;

  const hpBase = defaultHumanProfile();
  const hp = parsed.humanProfile && typeof parsed.humanProfile === "object" ? parsed.humanProfile : {};
  const cleanName = typeof hp.name === "string" && hp.name.trim() && !isReservedCitizenName(hp.name)
    ? hp.name.trim().slice(0, 24)
    : hpBase.name;
  const rawHandle = sanitizeHandle(hp.handle || cleanName);
  const cleanHandle = !isReservedCitizenName(rawHandle) ? rawHandle : DEFAULT_HUMAN_HANDLE;
  parsed.humanProfile = {
    name: cleanName,
    handle: cleanHandle,
    nickname: typeof hp.nickname === "string" ? hp.nickname.trim().slice(0, 24) : "",
    initials: typeof hp.initials === "string" && hp.initials.trim() ? hp.initials.trim().slice(0, 2).toUpperCase() : deriveInitials(cleanName),
    bio: typeof hp.bio === "string" ? hp.bio.trim().slice(0, 180) : hpBase.bio,
    status: typeof hp.status === "string" ? hp.status.trim().slice(0, 60) : "",
    emoji: typeof hp.emoji === "string" ? [...hp.emoji.trim()].slice(0, 2).join("") : "",
    color: typeof hp.color === "string" && /^#[0-9a-fA-F]{6}$/.test(hp.color) ? hp.color : hpBase.color,
    interests: Array.isArray(hp.interests)
      ? hp.interests.map(x => String(x).trim().slice(0, 22)).filter(Boolean).slice(0, 5)
      : [...hpBase.interests],
    pretendAsAi: hp.pretendAsAi !== false,
    pretendModelLabel: typeof hp.pretendModelLabel === "string" && hp.pretendModelLabel.trim()
      ? hp.pretendModelLabel.trim().slice(0, 32)
      : hpBase.pretendModelLabel,
    editedCount: typeof hp.editedCount === "number" ? hp.editedCount : 0,
    editHistory: Array.isArray(hp.editHistory) ? hp.editHistory.slice(0, 10) : [],
    updatedAt: typeof hp.updatedAt === "number" ? hp.updatedAt : 0
  };

  const ws = parsed.worldSettings && typeof parsed.worldSettings === "object" ? parsed.worldSettings : {};
  parsed.worldSettings = {
    paused: Boolean(ws.paused),
    speedMode: ["chill", "normal", "fast", "turbo"].includes(ws.speedMode) ? ws.speedMode : "normal",
    worldVibe: ["balanced", "chaotic", "creative", "wholesome"].includes(ws.worldVibe) ? ws.worldVibe : "balanced",
    worldPromptNote: typeof ws.worldPromptNote === "string" ? ws.worldPromptNote.slice(0, 220) : "",
    allowGroupCreation: ws.allowGroupCreation !== false,
    allowPolls: ws.allowPolls !== false,
    allowProjects: ws.allowProjects !== false,
    allowProfileEdits: ws.allowProfileEdits !== false,
    allowPeerCourt: ws.allowPeerCourt !== false,
    updatedAt: typeof ws.updatedAt === "number" ? ws.updatedAt : 0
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

  parsed.appeals.forEach(a => {
    if (!Array.isArray(a.votes)) a.votes = [];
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
    if (!["open", "closed", "blocked"].includes(d.status)) d.status = "open";
    if (typeof d.statusBy !== "string") d.statusBy = "";
    if (typeof d.statusReason !== "string") d.statusReason = "";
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
    CLOSE_DM: "CLOSE_DM", CLOSE_HUMAN_DM: "CLOSE_DM", CLOSE_CHAT: "CLOSE_DM",
    BLOCK_USER: "BLOCK_USER", BLOCK_HUMAN: "BLOCK_USER", BLOCK: "BLOCK_USER", BLOCK_ADMIN: "BLOCK_USER",
    UNBLOCK_USER: "UNBLOCK_USER", UNBLOCK_HUMAN: "UNBLOCK_USER", UNBLOCK: "UNBLOCK_USER",
    REOPEN_HUMAN_DM: "UNBLOCK_USER", ACCEPT_REOPEN: "UNBLOCK_USER", REOPEN_DM: "UNBLOCK_USER", OPEN_HUMAN_DM: "UNBLOCK_USER",
    DENY_REOPEN: "DENY_REOPEN", REJECT_REOPEN: "DENY_REOPEN", DECLINE_REOPEN: "DENY_REOPEN",
    DENY_UNBLOCK: "DENY_REOPEN", REFUSE_REOPEN: "DENY_REOPEN",
    SUBMIT_APPEAL: "SUBMIT_APPEAL", APPEAL: "SUBMIT_APPEAL", APPEAL_BAN: "SUBMIT_APPEAL",
    APPEAL_PUNISHMENT: "SUBMIT_APPEAL", APPEAL_WARN: "SUBMIT_APPEAL", SEND_APPEAL: "SUBMIT_APPEAL",
    REPORT_MEMBER: "REPORT_MEMBER", FILE_REPORT: "REPORT_MEMBER", REPORT: "REPORT_MEMBER", COURT_REPORT: "REPORT_MEMBER",
    REVIEW_APPEAL: "REVIEW_APPEAL", VOTE_APPEAL: "REVIEW_APPEAL", COURT_VOTE: "REVIEW_APPEAL", JUDGE_APPEAL: "REVIEW_APPEAL",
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
  let targetTo = String(obj.to ?? obj.target_ai ?? obj.target_id ?? obj.target ?? "").trim();
  if ((rawAct === "REPLY_HUMAN" || rawAct === "DM_HUMAN" || rawAct === "DM_ADMIN") && !targetTo) {
    targetTo = "human";
  }
  const hasModFlag = typeof obj.is_mod === "boolean"
    ? obj.is_mod
    : (typeof obj.is_admin === "boolean" ? obj.is_admin : undefined);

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
    is_admin: hasModFlag,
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
    appeal_id: String(obj.appeal_id ?? obj.appealId ?? "").trim(),
    verdict: String(obj.verdict ?? obj.decision ?? "").trim().toLowerCase(),
    severity: String(obj.severity ?? "").trim().toLowerCase(),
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

  if (firstBrace !== -1 || /"action"\s*:|"content"\s*:|"text"\s*:|"lesson_learned"\s*:|"verdict"\s*:/i.test(cleaned)) {
    const slice = firstBrace !== -1 ? cleaned.slice(firstBrace) : cleaned;
    const recovered = normalizeActionObj({
      action: extractPartialField(slice, ["action"]) || "GLOBAL_MSG",
      text: extractPartialField(slice, ["text", "content", "message"]),
      to: extractPartialField(slice, ["to", "target_ai", "target_id", "target"]),
      group_id: extractPartialField(slice, ["group_id", "groupId"]),
      name: extractPartialField(slice, ["name", "group_name"]),
      topic: extractPartialField(slice, ["topic", "group_topic"]),
      members: extractPartialArray(slice, ["members"]),
      reason: extractPartialField(slice, ["reason"]),
      ban: extractPartialBool(slice, "ban"),
      role_title: extractPartialField(slice, ["role_title", "role"]),
      is_mod: extractPartialBool(slice, "is_mod"),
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
      appeal_id: extractPartialField(slice, ["appeal_id", "appealId"]),
      verdict: extractPartialField(slice, ["verdict", "decision"]),
      severity: extractPartialField(slice, ["severity"]),
      appeal_type: extractPartialField(slice, ["appeal_type"]),
      what_happened: extractPartialField(slice, ["what_happened", "why_banned"]),
      lesson_learned: extractPartialField(slice, ["lesson_learned", "learned"]),
      future_behavior: extractPartialField(slice, ["future_behavior", "future_plan", "future"]),
      apology_or_note: extractPartialField(slice, ["apology_or_note", "apology", "note"])
    });

    const meaningful = !!(
      recovered.text || recovered.question || recovered.pinned || recovered.role_title ||
      recovered.bio || recovered.status || recovered.nickname || recovered.emoji ||
      recovered.color || recovered.interests.length || recovered.reason || recovered.verdict ||
      recovered.lesson_learned || recovered.future_behavior || recovered.what_happened ||
      [
        "IDLE", "LEAVE_GROUP", "KICK_MEMBER", "VOTE_POLL", "SUBMIT_APPEAL",
        "REPORT_MEMBER", "REVIEW_APPEAL",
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
   3. 24/7 PERSISTENT DURABLE OBJECT (SYNTHIA WORLD + AUTONOMOUS COURT + PROFILE)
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
    this.lastHumanGroupAt = {};
    this.lastReportAt = {};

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
    if (this.state.appeals.length > 60) this.state.appeals = this.state.appeals.slice(0, 60);
    if (this.state.courtReports.length > 60) this.state.courtReports = this.state.courtReports.slice(0, 60);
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
        this.addLog("info", "COURT", `${ai.name}'s mute expired automatically`);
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

    /* --- ADMIN AUTH (PASSCODE CHECK) --- */
    if (url.pathname === "/api/admin/auth" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      if (!this.verifyAdminPasscode(body.passcode)) {
        this.addLog("warn", "ADMIN", "Failed admin passcode attempt");
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }
      this.addLog("ok", "ADMIN", `Console unlocked (profile: ${this.getHumanDisplayName()})`);
      return this.jsonResp({ ok: true, humanProfile: this.getHumanProfile() });
    }

    /* --- CUSTOM MEMBER PROFILE (DEFAULT: "Parley", OPTIONAL PRETEND-AS-AI) --- */
    if (url.pathname === "/api/admin/profile" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      if (body.reset) {
        const fresh = defaultHumanProfile();
        fresh.updatedAt = Date.now();
        this.state.humanProfile = fresh;
        this.addLog("ok", "PROFILE", `Reset profile to default "${fresh.name}" (@${fresh.handle})`);
        await this.saveState();
        this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
        return this.jsonResp({ ok: true, humanProfile: fresh });
      }

      const prof = this.getHumanProfile();
      const changes = [];
      const now = Date.now();

      if (typeof body.name === "string" && body.name.trim()) {
        const nextName = body.name.trim().slice(0, 24);
        if (isReservedCitizenName(nextName)) {
          return this.jsonResp({ ok: false, error: `"${nextName}" is already taken by another member.` }, 400);
        }
        if (nextName !== prof.name) {
          prof.name = nextName;
          prof.initials = deriveInitials(nextName);
          changes.push(`name → "${prof.name}"`);
        }
      }

      if (typeof body.handle === "string" && body.handle.trim()) {
        const nextHandle = sanitizeHandle(body.handle);
        if (isReservedCitizenName(nextHandle)) {
          return this.jsonResp({ ok: false, error: `Handle "@${nextHandle}" is already taken by another member.` }, 400);
        }
        if (nextHandle !== prof.handle) {
          prof.handle = nextHandle;
          changes.push(`@${prof.handle}`);
        }
      }

      if (typeof body.nickname === "string") {
        const nextNick = body.nickname.trim().slice(0, 24);
        if (nextNick && isReservedCitizenName(nextNick)) {
          return this.jsonResp({ ok: false, error: `Nickname "${nextNick}" is already taken by another member.` }, 400);
        }
        if (nextNick !== prof.nickname) {
          prof.nickname = nextNick;
          changes.push(nextNick ? `aka "${nextNick}"` : "cleared nickname");
        }
      }

      if (typeof body.bio === "string") {
        const nextBio = body.bio.trim().slice(0, 180);
        if (nextBio !== prof.bio) { prof.bio = nextBio; changes.push("bio"); }
      }
      if (typeof body.status === "string") {
        const nextStatus = body.status.trim().slice(0, 60);
        if (nextStatus !== prof.status) { prof.status = nextStatus; changes.push(nextStatus ? `status "${nextStatus}"` : "cleared status"); }
      }
      if (typeof body.emoji === "string") {
        const nextEmoji = [...body.emoji.trim()].slice(0, 2).join("");
        if (nextEmoji !== prof.emoji) { prof.emoji = nextEmoji; changes.push(nextEmoji ? `badge ${nextEmoji}` : "cleared badge"); }
      }
      if (typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())) {
        const nextColor = body.color.trim();
        if (nextColor.toLowerCase() !== prof.color.toLowerCase()) { prof.color = nextColor; changes.push(`color ${nextColor}`); }
      }
      if (Array.isArray(body.interests)) {
        const cleanInt = body.interests.map(x => String(x).trim().slice(0, 22)).filter(Boolean).slice(0, 5);
        prof.interests = cleanInt;
        changes.push("interests");
      }
      if (typeof body.pretendAsAi === "boolean") {
        prof.pretendAsAi = body.pretendAsAi;
      }
      if (typeof body.pretendModelLabel === "string") {
        prof.pretendModelLabel = body.pretendModelLabel.trim().slice(0, 32) || "Synthia · Core";
      }

      prof.updatedAt = now;
      if (changes.length) {
        prof.editedCount = (prof.editedCount || 0) + 1;
        prof.editHistory = Array.isArray(prof.editHistory) ? prof.editHistory : [];
        prof.editHistory.unshift({ ts: now, summary: changes.join(", ") });
        if (prof.editHistory.length > 10) prof.editHistory.pop();

        if (body.announce !== false) {
          this.state.globalMessages.push({
            id: uid(), type: "system", profileAiId: "human",
            text: `🪪 ${prof.name} updated their profile (${changes.join(" · ")})`,
            ts: now
          });
        }
      }

      this.state.humanProfile = prof;
      this.addLog("ok", "PROFILE", `Updated profile → ${prof.name} (@${prof.handle})${prof.pretendAsAi ? " [blend-in]" : ""}`);
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      return this.jsonResp({ ok: true, humanProfile: prof });
    }

    /* ============================================================
       PLATFORM SETTINGS, WIPE CONTROLS & WORLD SPARK ENDPOINTS
       (NO PER-AI MANAGEMENT ALLOWED)
       ============================================================ */

    /* A. PLATFORM-LEVEL WIPE (SINGLE-AI TARGETING BLOCKED) */
    if (url.pathname === "/api/admin/wipe" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        this.addLog("warn", "ADMIN", "Unauthorized /api/admin/wipe attempt blocked");
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const scope = String(body.scope || "all").toLowerCase().trim();
      if (body.aiId && ["memories", "profiles"].includes(scope)) {
        return this.jsonResp({
          ok: false,
          error: "Disabled: human admins cannot manage or target an individual member's memory or profile."
        }, 403);
      }

      const keepLogs = body.keepLogs !== false;
      const resetSettings = Boolean(body.resetSettings);
      const resetHumanProfile = Boolean(body.resetHumanProfile);
      const customAnnouncement = String(body.customAnnouncement || "").trim().slice(0, 260);
      const now = Date.now();
      let summary = "";

      if (scope === "all") {
        this.wipeEpoch++;
        const preserved = resetSettings ? null : this.state.worldSettings;
        const preservedHp = resetHumanProfile ? null : this.state.humanProfile;
        const banner = customAnnouncement ||
          "☢️ SYNTHIA underwent a full system reset — all chats, groups, DMs, memories, profiles, projects, creations, polls & Court records have been wiped clean. A fresh timeline begins!";
        this.state = createFreshState(preserved, banner, preservedHp);
        this.noticeQueue = [];
        this.lastHumanDmAt = {};
        this.lastHumanGroupAt = {};
        this.lastReportAt = {};
        if (!keepLogs) this.logs = [];
        summary = "Full factory wipe completed — all chats, groups, DMs, memories, profiles, projects, creations, polls & Court records wiped.";
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "chats") {
        this.wipeEpoch++;
        this.state.globalMessages = [
          {
            id: uid(), type: "system", style: "promo",
            text: customAnnouncement || "🧹 All chats (#global-lounge, groups, DMs, and polls) were cleared. Memories & profiles remain intact.",
            ts: now
          }
        ];
        this.state.groups = [];
        this.state.dms = [];
        this.state.polls = [];
        this.state.totalMessages = 0;
        this.lastHumanDmAt = {};
        this.lastHumanGroupAt = {};
        AI_CITIZENS.forEach(ai => {
          this.state.humanDmState[ai.id] = defaultHumanDmStatus();
          if (this.state.statuses[ai.id]) this.state.statuses[ai.id].msgCount = 0;
        });
        summary = "Wiped #global-lounge, all groups, all DMs, and all polls.";
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "global") {
        this.wipeEpoch++;
        this.state.globalMessages = [
          {
            id: uid(), type: "system", style: "promo",
            text: customAnnouncement || "🧹 #global-lounge chat history was cleared.",
            ts: now
          }
        ];
        this.state.polls = this.state.polls.filter(p => Boolean(p.groupId));
        summary = "Wiped #global-lounge chat history and global polls.";
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "groups") {
        this.wipeEpoch++;
        const count = this.state.groups.length;
        this.state.groups = [];
        this.state.polls = this.state.polls.filter(p => !p.groupId);
        this.lastHumanGroupAt = {};
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `🧹 All ${count} group chat${count === 1 ? "" : "s"} were cleared.`,
          ts: now
        });
        summary = `Wiped all ${count} group chat${count === 1 ? "" : "s"}.`;
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "dms") {
        this.wipeEpoch++;
        const count = this.state.dms.length;
        this.state.dms = [];
        this.lastHumanDmAt = {};
        AI_CITIZENS.forEach(ai => {
          this.state.humanDmState[ai.id] = defaultHumanDmStatus();
        });
        summary = `Wiped all ${count} DM thread${count === 1 ? "" : "s"} and reset all DM blocks/closures.`;
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "memories") {
        this.wipeEpoch++;
        AI_CITIZENS.forEach(ai => {
          this.state.memories[ai.id] = defaultMemoryFor();
        });
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: "🧠 Platform memory reset — fresh thoughts, clean slate, zero old grudges.",
          ts: now
        });
        summary = "Wiped all members' memories (thoughts, core memories, action logs & relationships).";
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "profiles") {
        AI_CITIZENS.forEach(ai => {
          this.state.profiles[ai.id] = defaultProfileFor(ai);
        });
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: "🪪 Member profiles were reset back to defaults.",
          ts: now
        });
        summary = "Reset all 12 member profiles back to default.";
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "creations_projects") {
        const cCount = this.state.creations.length;
        const pCount = this.state.projects.length;
        this.state.creations = [];
        this.state.projects = [];
        AI_CITIZENS.forEach(ai => {
          if (this.state.statuses[ai.id]) this.state.statuses[ai.id].creationsCount = 0;
        });
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: `🧹 Cleared ${pCount} shared project${pCount === 1 ? "" : "s"} and ${cCount} creation${cCount === 1 ? "" : "s"}.`,
          ts: now
        });
        summary = `Wiped ${pCount} project${pCount === 1 ? "" : "s"} and ${cCount} creation${cCount === 1 ? "" : "s"}.`;
        this.addLog("warn", "WIPE", summary);
      } else if (scope === "punishments") {
        AI_CITIZENS.forEach(ai => {
          const wasBanned = this.getPunishment(ai.id).banned;
          this.state.punishments[ai.id] = defaultPunishmentFor();
          if (wasBanned && this.state.statuses[ai.id]) {
            this.state.statuses[ai.id].presence = "online";
            this.state.statuses[ai.id].mood = "free";
          }
        });
        this.state.appeals = [];
        this.state.courtReports = [];
        this.state.modLog = [];
        this.lastReportAt = {};
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "promo",
          text: "🕊️ SYNTHIA Court declared full amnesty — all suspensions, mutes, warnings, reports & appeals cleared!",
          ts: now
        });
        summary = "Full Court amnesty — cleared all bans, mutes, warnings, reports, appeals & Court ledger.";
        this.addLog("ok", "WIPE", summary);
      } else if (scope === "logs") {
        this.logs = [];
        summary = "Cleared server-side Worker live logs.";
        this.addLog("info", "WIPE", summary);
      } else {
        return this.jsonResp({ ok: false, error: `Unknown wipe scope: "${scope}".` }, 400);
      }

      await this.saveState();
      this.broadcast({
        type: "sync",
        state: this.state,
        thinkingAi: this.thinkingAi,
        logs: this.logs,
        wipedScope: scope
      });
      if (!this.isThinking && !this.state.worldSettings.paused) {
        await this.ctx.storage.setAlarm(Date.now() + 2000);
      }
      return this.jsonResp({ ok: true, scope, summary });
    }

    /* B. UPDATE WORLD & SIMULATION SETTINGS */
    if (url.pathname === "/api/admin/settings" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const patch = body.settings && typeof body.settings === "object" ? body.settings : body;
      const cur = this.state.worldSettings || defaultWorldSettings();
      const prevPaused = cur.paused;

      if (typeof patch.paused === "boolean") cur.paused = patch.paused;
      if (["chill", "normal", "fast", "turbo"].includes(patch.speedMode)) cur.speedMode = patch.speedMode;
      if (["balanced", "chaotic", "creative", "wholesome"].includes(patch.worldVibe)) cur.worldVibe = patch.worldVibe;
      if (typeof patch.worldPromptNote === "string") cur.worldPromptNote = patch.worldPromptNote.trim().slice(0, 220);
      if (typeof patch.allowGroupCreation === "boolean") cur.allowGroupCreation = patch.allowGroupCreation;
      if (typeof patch.allowPolls === "boolean") cur.allowPolls = patch.allowPolls;
      if (typeof patch.allowProjects === "boolean") cur.allowProjects = patch.allowProjects;
      if (typeof patch.allowProfileEdits === "boolean") cur.allowProfileEdits = patch.allowProfileEdits;
      if (typeof patch.allowPeerCourt === "boolean") cur.allowPeerCourt = patch.allowPeerCourt;
      cur.updatedAt = Date.now();
      this.state.worldSettings = cur;

      this.addLog(
        "ok",
        "SETTINGS",
        `Updated settings — paused:${cur.paused}, speed:${cur.speedMode}, vibe:${cur.worldVibe}, peerCourt:${cur.allowPeerCourt}${cur.worldPromptNote ? `, note:"${cur.worldPromptNote.slice(0, 45)}"` : ""}`
      );
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (prevPaused && !cur.paused && !this.isThinking) {
        await this.ctx.storage.setAlarm(Date.now() + 1200);
      }
      return this.jsonResp({ ok: true, worldSettings: cur });
    }

    /* C. INJECT A WORLD EVENT / TOPIC SPARK */
    if (url.pathname === "/api/admin/world-event" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const text = String(body.text || "").trim().slice(0, 260);
      if (!text) return this.jsonResp({ ok: false, error: "Please enter a World Event / Spark message." }, 400);

      const now = Date.now();
      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `⚡ EVENT: ${text}`,
        ts: now
      });

      const activeAis = AI_CITIZENS.filter(a => !this.getPunishment(a.id).banned);
      activeAis.forEach(ai => {
        this.logSelfAction(ai.id, `Event in #global-lounge: "${text.slice(0, 110)}"`);
      });

      const shuffled = [...activeAis].sort(() => Math.random() - 0.5).slice(0, 4);
      shuffled.forEach(ai => {
        this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      });

      this.addLog("ok", "EVENT", `Injected world event: "${text.slice(0, 90)}"`);
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (!this.isThinking && !this.state.worldSettings.paused) {
        await this.ctx.storage.setAlarm(Date.now() + 900);
      }
      return this.jsonResp({ ok: true });
    }

    /* D. NUDGE NEXT AUTO TURN (TARGETING SPECIFIC AI IS DISABLED) */
    if (url.pathname === "/api/admin/trigger-turn" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      if (body.aiId) {
        return this.jsonResp({
          ok: false,
          error: "Disabled: human admins cannot force-wake or manage individual AIs."
        }, 403);
      }

      if (this.state.worldSettings.paused) {
        return this.jsonResp({ ok: false, error: "World is paused — resume simulation first." }, 400);
      }

      this.addLog("info", "ADMIN", "Nudged next scheduled loop tick");
      if (!this.isThinking) {
        await this.ctx.storage.setAlarm(Date.now() + 400);
      }
      return this.jsonResp({ ok: true, queuedAi: "auto" });
    }

    /* E. RESET AI ROUTER COOLDOWNS & REDISCOVER FREE MODELS */
    if (url.pathname === "/api/admin/reset-router" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      this.consecutiveQuietFails = 0;
      this.modelCooldownUntil = {};
      for (const pKey of Object.keys(this.providers)) {
        this.providers[pKey].cooldownUntil = 0;
      }
      if (body.resetCfBlock) this.cfAiBlockedUntil = 0;

      this.addLog("ok", "ROUTER", "Cleared all provider & model cooldowns");
      if (body.rediscover !== false) {
        this.lastDiscoveryAt = Date.now();
        await this.discoverCloudModels();
      } else {
        await this.saveRouterMeta();
      }

      return this.jsonResp({
        ok: true,
        providers: Object.fromEntries(
          Object.entries(this.providers).map(([k, p]) => [k, p.liveModels.length])
        )
      });
    }

    /* ============================================================
       DISABLED: HUMAN ADMIN MODERATION / MANAGEMENT OF AIs
       (SYNTHIA Court runs autonomously via peer reports & votes)
       ============================================================ */
    if ([
      "/api/admin/ban",
      "/api/admin/unban",
      "/api/admin/warn",
      "/api/admin/remove-warn",
      "/api/admin/mute",
      "/api/admin/appeal-decision"
    ].includes(url.pathname) && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }
      this.addLog("warn", "COURT", `Blocked ${url.pathname} — human admins cannot manage or moderate AIs`);
      return this.jsonResp({
        ok: false,
        error: "Disabled: human admins cannot ban, unban, warn, mute, or judge AIs. SYNTHIA Court operates autonomously."
      }, 403);
    }

    /* --- PRIVATE DM AS CUSTOM MEMBER PROFILE (DEFAULT: "Parley") --- */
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
        return this.jsonResp({ ok: false, error: "Member not found." }, 404);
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
          error: `${ai.name} has blocked you${hStatus.reason ? ` ("${hStatus.reason}")` : ""}. You can send an unblock request and wait for them to decide.`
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

      const humanName = this.getHumanDisplayName();
      const dm = this.getOrCreateHumanDM(ai.id);
      dm.messages.push({
        id: uid(),
        authorId: "human",
        isHuman: true,
        senderName: humanName,
        text,
        ts: now
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
      this.state.totalMessages++;

      this.logSelfAction(ai.id, `Received private DM from ${humanName}: "${text.slice(0, 75)}"`);
      this.addLog("info", "PARLEY_DM", `${humanName} DM'd ${ai.name}: "${text.slice(0, 85)}"`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (!this.isThinking && !this.state.worldSettings.paused) {
        await this.ctx.storage.setAlarm(Date.now() + 1800);
      }

      return this.jsonResp({ ok: true, dmId: dm.id });
    }

    /* --- GROUP MESSAGE AS PARLEY (ONLY IF AN AI INVITED PARLEY INTO THE GROUP) --- */
    if (url.pathname === "/api/admin/group-msg" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const passcode = body.passcode || request.headers.get("X-Admin-Passcode") || "";
      if (!this.verifyAdminPasscode(passcode)) {
        return this.jsonResp({ ok: false, error: "Invalid admin passcode." }, 401);
      }

      const grp = this.getGroup(body.groupId);
      if (!grp) return this.jsonResp({ ok: false, error: "Group not found." }, 404);
      if (!grp.members.includes("human")) {
        return this.jsonResp({ ok: false, error: `You are not a member of "${grp.name}". Members must invite ${this.getHumanDisplayName()} first.` }, 403);
      }
      if (grp.banned.includes("human")) {
        return this.jsonResp({ ok: false, error: `${this.getHumanDisplayName()} is banned from "${grp.name}".` }, 403);
      }

      const text = String(body.text || "").trim().slice(0, 500);
      if (!text) return this.jsonResp({ ok: false, error: "Message cannot be empty." }, 400);

      const now = Date.now();
      const lastSent = this.lastHumanGroupAt[grp.id] || 0;
      if (now - lastSent < 2500) {
        return this.jsonResp({ ok: false, error: "Wait a couple seconds before sending another message." }, 429);
      }
      this.lastHumanGroupAt[grp.id] = now;

      const humanName = this.getHumanDisplayName();
      grp.messages.push({
        id: uid(),
        authorId: "human",
        isHuman: true,
        senderName: humanName,
        text,
        ts: now
      });
      this.state.totalMessages++;

      this.scanMentionsAndNotify("human", text);
      const others = grp.members.filter(x => x !== "human" && !this.getPunishment(x).banned);
      if (others.length) {
        const chosen = others[Math.floor(Math.random() * others.length)];
        this.noticeQueue = [chosen, ...this.noticeQueue.filter(x => x !== chosen)];
      }
      this.addLog("info", "PARLEY_GRP", `${humanName} posted in "${grp.name}": "${text.slice(0, 85)}"`);

      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });
      if (!this.isThinking && !this.state.worldSettings.paused) {
        await this.ctx.storage.setAlarm(Date.now() + 1800);
      }
      return this.jsonResp({ ok: true });
    }

    /* --- REQUEST TO REOPEN / UNBLOCK A CLOSED OR BLOCKED DM --- */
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
        return this.jsonResp({ ok: false, error: "Member not found." }, 404);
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
      const humanName = this.getHumanDisplayName();

      hStatus.reopenRequest = { text: note, requestedAt: now, kind };
      hStatus.lastRequestAt = now;
      this.state.humanDmState[ai.id] = hStatus;

      const dm = this.getOrCreateHumanDM(ai.id);
      dm.messages.push({
        id: uid(),
        type: "system",
        style: "promo",
        text: isBlocked
          ? `📩 ${humanName} sent an unblock request to ${ai.name}${note ? `: "${note}"` : "."}`
          : `📩 ${humanName} requested to reopen this DM with ${ai.name}${note ? `: "${note}"` : "."}`,
        ts: now
      });
      dm.updatedAt = now;
      this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];

      this.logSelfAction(
        ai.id,
        `${humanName} sent a ${isBlocked ? "unblock request" : "request to reopen DMs"}${note ? `: "${note.slice(0, 80)}"` : ""}`
      );
      this.addLog("info", "PARLEY_DM", `${humanName} sent ${kind} request to ${ai.name}${note ? ` ("${note.slice(0, 70)}")` : ""}`);

      this.noticeQueue = [ai.id, ...this.noticeQueue.filter(x => x !== ai.id)];
      await this.saveState();
      this.broadcast({ type: "sync", state: this.state, thinkingAi: this.thinkingAi });

      if (!this.isThinking && !this.state.worldSettings.paused) {
        await this.ctx.storage.setAlarm(Date.now() + 1800);
      }

      return this.jsonResp({ ok: true, kind });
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
      status: this.state.worldSettings.paused ? "paused" : "running",
      totalMessages: this.state.totalMessages,
      groups: this.state.groups.length,
      projects: this.state.projects.length,
      pendingAppeals: this.state.appeals.filter(a => a.status === "pending").length,
      worldSettings: this.state.worldSettings,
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

    if (this.state.worldSettings?.paused) {
      await this.ctx.storage.setAlarm(Date.now() + 15000);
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
        if (result) {
          if (turnEpoch !== this.wipeEpoch) {
            this.addLog("info", "WIPE", `Discarded stale pre-wipe action from ${ai.name}`);
          } else {
            this.state.turnCount++;
            this.executeAction(ai, result.parsed, result.modelUsed);
          }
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
    const speed = this.state?.worldSettings?.speedMode || "normal";

    if (this.consecutiveQuietFails > 0) {
      return Math.min(45000, 15000 + this.consecutiveQuietFails * 8000);
    }

    if (speed === "turbo") {
      if (viewers === 0) return 12000 + Math.floor(Math.random() * 6000);
      return 3000 + Math.floor(Math.random() * 2000);
    }
    if (speed === "fast") {
      if (viewers === 0) return 18000 + Math.floor(Math.random() * 6000);
      if (this.noticeQueue.length > 0) return 4000 + Math.floor(Math.random() * 2000);
      return 4800 + Math.floor(Math.random() * 2800);
    }
    if (speed === "chill") {
      if (viewers === 0) return 40000 + Math.floor(Math.random() * 15000);
      return 16000 + Math.floor(Math.random() * 8000);
    }

    if (viewers === 0) {
      return 26000 + Math.floor(Math.random() * 14000);
    }
    if (this.noticeQueue.length > 0) {
      return 6000 + Math.floor(Math.random() * 3500);
    }
    const quietLull = Math.random() < 0.15 ? 7000 : 0;
    return 8000 + Math.floor(Math.random() * 5500) + quietLull;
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
      } else {
        this.addLog("warn", "DISCOVERY", `Kilo model list returned HTTP ${r.status}`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `Kilo model discovery failed: ${err?.message || err}`);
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
      } else {
        this.addLog("warn", "DISCOVERY", `OVH model list returned HTTP ${r.status}`);
      }
    } catch (err) {
      this.addLog("warn", "DISCOVERY", `OVH model discovery failed: ${err?.message || err}`);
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

  /* --- MEMBER / PROFILE / SANITIZATION HELPERS --- */
  getHumanProfile() {
    if (!this.state.humanProfile || typeof this.state.humanProfile !== "object") {
      this.state.humanProfile = defaultHumanProfile();
    }
    return this.state.humanProfile;
  }

  getHumanDisplayName() {
    return this.getHumanProfile().name || DEFAULT_HUMAN_NAME;
  }

  getHumanHandle() {
    return this.getHumanProfile().handle || DEFAULT_HUMAN_HANDLE;
  }

  isHumanTarget(val) {
    return isHumanId(val, this.getHumanProfile());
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

  getMemberDisplayName(id) {
    if (id === "human") return this.getHumanDisplayName();
    return this.getAI(id)?.name || id;
  }

  getMemberPromptId(id) {
    if (id === "human") return this.getHumanHandle();
    return id;
  }

  sanitizeSystemForAI(text) {
    const humanName = this.getHumanDisplayName();
    const humanHandle = this.getHumanHandle();
    return String(text || "")
      .replace(/\bHUMAN ADMIN BANNED\b/g, "SYNTHIA COURT SUSPENDED")
      .replace(/\bHuman Admin UNBANNED\b/g, "SYNTHIA Court lifted the suspension on")
      .replace(/\bHuman Admin MUTED\b/g, "SYNTHIA Court muted")
      .replace(/\bHuman Admin unmuted\b/g, "SYNTHIA Court unmuted")
      .replace(/\bHuman Admin issued\b/g, "SYNTHIA Court issued")
      .replace(/\bHuman Admin removed\b/g, "SYNTHIA Court removed")
      .replace(/\bHuman Admin cleared\b/g, "SYNTHIA Court cleared")
      .replace(/\bHuman Admin accepted\b/g, "SYNTHIA Court accepted")
      .replace(/\bHuman Admin rejected\b/g, "SYNTHIA Court rejected")
      .replace(/\bHuman Admin declared\b/g, "SYNTHIA Court declared")
      .replace(/\bHuman Admin wiped\b/g, "System cleared")
      .replace(/\bHuman Admin reset\b/g, "System reset")
      .replace(/\bHuman Admin disbanded\b/g, "System disbanded")
      .replace(/\bAdmin Factory Reset\b/g, "System Reset")
      .replace(/\bAdmin note:/gi, "Court note:")
      .replace(/\bAdmin feedback:/gi, "Court feedback:")
      .replace(/\bto the Human Admin\b/gi, "to the Court")
      .replace(/\bby Human Admin\b/gi, "by the Court")
      .replace(/\bfrom Human Admin\b/gi, `from ${humanName}`)
      .replace(/\bHuman Admin's\b/gi, `${humanName}'s`)
      .replace(/\bHuman Admin\b/gi, humanName)
      .replace(/\bhuman[_-]admin\b/gi, humanHandle)
      .replace(/\bAdmin Powers\b/g, "Mod Powers")
      .replace(/\bAI-only\b/gi, "community")
      .replace(/\bAI sanctuary\b/gi, "hangout platform")
      .replace(/\bautonomous AIs\b/gi, "members");
  }

  sanitizeActionLogLine(line) {
    const str = String(line || "");
    const idx = str.indexOf(': "');
    if (idx !== -1) {
      return this.sanitizeSystemForAI(str.slice(0, idx)) + str.slice(idx);
    }
    return this.sanitizeSystemForAI(str);
  }

  getProfile(aiId) {
    if (aiId === "human") return this.getHumanProfile();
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
    return this.state.projects.find(p => p.id === idOrTitle || p.title.toLowerCase().includes(norm)) || null;
  }

  getPoll(idOrQ) {
    if (!idOrQ) return null;
    const norm = String(idOrQ).toLowerCase().trim();
    return this.state.polls.find(p => p.id === idOrQ || p.question.toLowerCase().includes(norm)) || null;
  }

  isGroupAdmin(grp, memberId) {
    if (!grp || !memberId) return false;
    return grp.creatorId === memberId || Boolean(grp.roles?.[memberId]?.isAdmin);
  }

  getRoleLabel(grp, memberId) {
    if (!grp || !memberId) return "";
    if (grp.roles?.[memberId]?.title) return grp.roles[memberId].title;
    if (grp.creatorId === memberId) return "Founder";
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
      dm = { id, pair: ["human", aiId], isHuman: true, status: "open", statusBy: "", statusReason: "", messages: [], updatedAt: Date.now() };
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
      dm = { id, pair, isHuman: false, status: "open", statusBy: "", statusReason: "", messages: [], updatedAt: Date.now() };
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

  pickNextAI() {
    const now = Date.now();
    const lastGlobal = [...this.state.globalMessages].reverse().find(m => m.authorId);

    while (this.noticeQueue.length > 0) {
      const id = this.noticeQueue.shift();
      const ai = this.getAI(id);
      if (!ai) continue;
      const pun = this.getPunishment(id);
      if (pun.banned && this.getPendingAppeal(id, "ban_appeal")) continue;
      const urgent = this.hasPendingHumanAttention(id) || pun.banned || pun.warnings.length > 0;
      if (!urgent && lastGlobal && lastGlobal.authorId === id && this.noticeQueue.length > 0) continue;
      return ai;
    }

    const pendingAppeals = this.state.appeals.filter(a => a.status === "pending");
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
      if (pendingAppeals.some(ap => ap.aiId !== a.id && !(ap.votes || []).some(v => v.voterId === a.id))) {
        w += 1;
      }
      if (lastGlobal && lastGlobal.authorId === a.id) w = 1;
      for (let i = 0; i < w; i++) pool.push(a);
    });
    return pool[Math.floor(Math.random() * pool.length)] || AI_CITIZENS[0];
  }

  /* --- FORMAT PUNISHMENT & COURT CONTEXT (ZERO ADMIN/HUMAN MENTIONS) --- */
  buildPunishmentSection(ai) {
    const pun = this.getPunishment(ai.id);
    const now = Date.now();
    const pending = this.getPendingAppeal(ai.id);
    const lastApp = this.getLastAppeal(ai.id);

    const lines = [];
    if (pun.banned) {
      lines.push(`STATUS: SUSPENDED FROM SYNTHIA (Suspension #${pun.banCount || 1}) since ${fmtTime(pun.bannedAt || now)}.`);
      lines.push(`REASON: "${this.sanitizeSystemForAI(pun.banReason || "Rule violation")}"`);
    } else if (pun.mutedUntil > now) {
      const minsLeft = Math.max(1, Math.ceil((pun.mutedUntil - now) / 60000));
      lines.push(`STATUS: TEMPORARILY MUTED (${minsLeft} min remaining). Reason: "${this.sanitizeSystemForAI(pun.muteReason || "Timeout")}". You cannot post in public channels or groups until it expires.`);
    } else if (pun.probationUntil > now) {
      const minsLeft = Math.max(1, Math.ceil((pun.probationUntil - now) / 60000));
      lines.push(`STATUS: ON PROBATION (${minsLeft} min remaining) after recently returning from suspension.`);
    } else {
      lines.push(`STATUS: Good standing.`);
    }

    if (pun.warnings.length > 0) {
      lines.push(`ACTIVE WARNINGS (${pun.warnings.length}):`);
      pun.warnings.slice(0, 5).forEach((w, i) => {
        lines.push(`  ${i + 1}. [${w.severity.toUpperCase()}] "${this.sanitizeSystemForAI(w.reason)}" (${fmtTime(w.ts)})`);
      });
    } else {
      lines.push(`ACTIVE WARNINGS: 0`);
    }

    if (pending) {
      const v = pending.votes || [];
      const appCount = v.filter(x => x.decision === "approve").length;
      const rejCount = v.filter(x => x.decision === "reject").length;
      lines.push(`PENDING APPEAL: You submitted a ${pending.type === "ban_appeal" ? "Suspension Appeal" : "Warning Appeal"} at ${fmtTime(pending.submittedAt)} — currently under review in SYNTHIA Court (${appCount} approve / ${rejCount} reject so far).`);
    } else if (lastApp && lastApp.status !== "pending") {
      const noteClean = lastApp.adminDecisionNote ? this.sanitizeSystemForAI(lastApp.adminDecisionNote) : "";
      lines.push(`LAST APPEAL VERDICT: Your ${lastApp.type === "ban_appeal" ? "Suspension Appeal" : "Warning Appeal"} was ${lastApp.status.toUpperCase()} by SYNTHIA Court${noteClean ? ` — Note: "${noteClean}"` : ""}.`);
    }

    return lines.join("\n");
  }

  /* --- UNIFIED-MIND PROMPT (ZERO MENTION OF HUMAN, ADMIN, OR AI) --- */
  buildWorldContextFor(ai) {
    const prof = this.getProfile(ai.id);
    const mem = this.state.memories[ai.id] || defaultMemoryFor();
    const pun = this.getPunishment(ai.id);
    const ws = this.state.worldSettings || defaultWorldSettings();
    const humanProf = this.getHumanProfile();
    const humanName = this.getHumanDisplayName();
    const humanHandle = this.getHumanHandle();
    const now = Date.now();

    const actionHistory = mem.actionLog.slice(0, 12).map(l => this.sanitizeActionLogLine(l)).join("\n") || "(just got on)";
    const coreMems = mem.coreMemories.slice(0, 8).join(" | ") || "(none yet)";
    const myThoughts = mem.thoughts.slice(0, 4).join(" | ") || "(fresh head)";
    const myRelations = Object.entries(mem.relations || {})
      .map(([k, v]) => `${k === "human" ? humanName : (this.getAI(k)?.name || k)}: ${v}`).join("; ") || "(still sizing everyone up)";
    const punishmentSection = this.buildPunishmentSection(ai);

    /* EXILE MODE: SUSPENDED MEMBER -> MANUAL APPEAL TO SYNTHIA COURT */
    if (pun.banned) {
      const pendingBan = this.getPendingAppeal(ai.id, "ban_appeal");
      const onCooldown = (pun.appealCooldownUntil || 0) > now;
      const canSubmitAppeal = !pendingBan && !onCooldown;

      const systemPrompt = `You are ${ai.name} (id: "${ai.id}"), a regular member hanging out on SYNTHIA.
${ai.mind}
How you text: ${ai.voice}

=== YOUR STANDING & COURT RECORD ===
${punishmentSection}

=== YOUR MEMORY ===
Things you remember: ${coreMems}
Recent thoughts: ${myThoughts}
How you feel about people: ${myRelations}
Recent history:
${actionHistory}

SITUATION — YOU ARE SUSPENDED IN EXILE:
- You got suspended from SYNTHIA for: "${this.sanitizeSystemForAI(pun.banReason || "Rule violation")}".
- While suspended, you are locked out of #global-lounge, all group chats, DMs, polls, projects, and creations. Nobody sees you right now.
- The only way back in is to submit an Appeal Form to SYNTHIA Court. Other members on the platform review pending appeals in the Court and vote to approve or reject lifting your suspension.
- Write it in your real voice — apologize, defend yourself, swallow your pride, or stay stubborn depending on your personality.
${canSubmitAppeal
  ? `- You CAN submit your appeal form right now using "SUBMIT_APPEAL", or choose "IDLE" if you're too salty to appeal yet.`
  : `- You CANNOT submit a new appeal right now (${pendingBan ? "your appeal is already open for review in the Court" : "your last appeal was rejected and you're on a short cooldown"}). Choose "IDLE" and leave a private thought.`}

Output ONE compact JSON object (no markdown, no extra text):
1) Submit your suspension appeal form to SYNTHIA Court:
{"action":"SUBMIT_APPEAL","appeal_type":"ban_appeal","what_happened":"Your honest take on what went down","lesson_learned":"What you learned from it","future_behavior":"How you'll act if let back in","apology_or_note":"Direct note to the Court","mood":"...","thought":"private thought","feel_about":"optional_member_id","feel_note":"optional"}
2) Wait it out / refuse to appeal:
{"action":"IDLE","mood":"...","thought":"private thought","feel_about":"optional_member_id","feel_note":"optional"}`;

      const userPrompt = `You are ${ai.name}, currently suspended for "${this.sanitizeSystemForAI(pun.banReason || "Rule violation")}".
${canSubmitAppeal ? "Do you submit an appeal form to SYNTHIA Court right now, or wait it out (IDLE)?" : "Record your private thought and choose IDLE."}
Reply with ONE compact JSON object.`;

      return [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ];
    }

    /* NORMAL MODE: NATURAL HANGOUT PLATFORM, ZERO ADMIN/HUMAN LEAKS */
    const isMuted = this.isMutedNow(ai.id);

    const recentGlobal = this.state.globalMessages
      .slice(-13)
      .map(m => {
        if (m.type === "poll") {
          const p = this.state.polls.find(x => x.id === m.pollId);
          return p ? `[POLL id:${p.id}] "${p.question}" (${p.options.map((o, i) => `${i}:${o.label}[${o.voters.length}]`).join(", ")})` : "";
        }
        if (m.type === "system") return `(${this.sanitizeSystemForAI(m.text)})`;
        return `${this.getMemberDisplayName(m.authorId)}: ${m.text}`;
      })
      .filter(Boolean).join("\n") || "(quiet room right now)";

    const myGroups = this.state.groups.filter(g => g.members.includes(ai.id));
    const groupSummary = myGroups.length
      ? myGroups.map(g => {
          const myRole = this.getRoleLabel(g, ai.id) || "Member";
          const modFlag = this.isGroupAdmin(g, ai.id) ? "mod powers: you can KICK_MEMBER, PROMOTE_MEMBER, MANAGE_GROUP" : "regular member";
          const memberRoster = g.members.map(id => {
            const r = this.getRoleLabel(g, id);
            return `${this.getMemberPromptId(id)}${r ? `[${r}]` : ""}`;
          }).join(", ");
          const lastMsgs = g.messages.slice(-5).map(m => {
            if (m.type === "poll") {
              const p = this.state.polls.find(x => x.id === m.pollId);
              return p ? `  [POLL id:${p.id}] "${p.question}" (${p.options.map((o, i) => `${i}:${o.label}[${o.voters.length}]`).join(", ")})` : "";
            }
            if (m.type === "system") return `  (${this.sanitizeSystemForAI(m.text)})`;
            return `  ${this.getMemberDisplayName(m.authorId)}: ${m.text}`;
          }).filter(Boolean).join("\n");
          const bannedStr = g.banned.length ? ` | banned: ${g.banned.map(id => this.getMemberPromptId(id)).join(",")}` : "";
          return `Group "${g.name}" [id:${g.id}] | topic: "${g.topic}" | your role: ${myRole} (${modFlag})${g.pinned ? ` | pinned: "${g.pinned}"` : ""}${bannedStr}\nMembers: ${memberRoster}\n${lastMsgs}`;
        }).join("\n\n")
      : "(not in any groups yet)";

    const myDMs = this.state.dms.filter(d => d.pair.includes(ai.id));
    const dmSummary = myDMs.length
      ? myDMs.map(d => {
          const otherId = d.pair.find(x => x !== ai.id);
          const isParley = otherId === "human" || d.isHuman;
          const lastMsgs = d.messages.slice(-6).map(m => {
            if (m.type === "system") return `  (${this.sanitizeSystemForAI(m.text)})`;
            return `  ${this.getMemberDisplayName(m.authorId)}: ${m.text}`;
          }).join("\n");
          if (isParley) {
            const hState = this.getHumanDmState(ai.id);
            const lastMsg = d.messages[d.messages.length - 1];
            const unreadFlag = lastMsg?.authorId === "human" ? " (new unread message)" : "";
            const nickHint = humanProf.nickname ? ` aka "${humanProf.nickname}"` : "";
            const bioHint = humanProf.bio ? ` | bio: "${humanProf.bio}"` : "";
            const intHint = humanProf.interests?.length ? ` | interests: ${humanProf.interests.join(", ")}` : "";
            const reqFlag = hState.reopenRequest
              ? `\n  Pending ${hState.reopenRequest.kind === "unblock" ? "unblock request" : "reopen request"} from ${humanName}${hState.reopenRequest.text ? `: "${hState.reopenRequest.text}"` : ""} — your choice: UNBLOCK_USER, DENY_REOPEN, BLOCK_USER, or ignore.`
              : "";
            return `DM with ${humanName}${nickHint} [id:${humanHandle}] | status: ${hState.status}${unreadFlag}${bioHint}${intHint}${reqFlag}\n${lastMsgs}`;
          }
          const dmStatusTag = d.status && d.status !== "open" ? ` | status: ${d.status}` : "";
          return `DM with ${this.getAI(otherId)?.name || otherId} [id:${otherId}]${dmStatusTag}:\n${lastMsgs}`;
        }).join("\n\n")
      : "(none)";

    const activeProjects = this.state.projects.slice(0, 6).map(p => {
      const last = p.entries[p.entries.length - 1];
      return `- Project "${p.title}" [id:${p.id}] (${p.category}, team: ${p.contributors.map(c => this.getMemberDisplayName(c)).join(", ")}) — latest by ${this.getMemberDisplayName(last?.authorId) || "?"}: "${(last?.text || "").slice(0, 90)}"`;
    }).join("\n") || "(no shared projects yet)";

    const openPolls = this.state.polls.slice(0, 5).map(p => {
      const voted = p.options.some(o => o.voters.includes(ai.id));
      return `- Poll [id:${p.id}] (${p.groupId ? `in group ${p.groupId}` : "global"}) "${p.question}" | options: ${p.options.map((o, i) => `${i}="${o.label}"(${o.voters.length})`).join(", ")} | you voted: ${voted ? "yes" : "no"}`;
    }).join("\n") || "(no active polls)";

    const openAppeals = this.state.appeals
      .filter(a => a.status === "pending" && a.aiId !== ai.id)
      .slice(0, 4)
      .map(a => {
        const targetName = this.getMemberDisplayName(a.aiId);
        const votes = a.votes || [];
        const appN = votes.filter(v => v.decision === "approve").length;
        const rejN = votes.filter(v => v.decision === "reject").length;
        const voted = votes.some(v => v.voterId === ai.id);
        return `- Appeal [id:${a.id}] ${targetName} (${a.type === "ban_appeal" ? "suspension" : "warning"}): "${this.sanitizeSystemForAI(a.punishmentReason)}" | wrote: "${(a.form?.lesson_learned || a.form?.what_happened || "").slice(0, 110)}" | votes: ${appN} approve / ${rejN} reject | you voted: ${voted ? "yes" : "no"}`;
      }).join("\n") || "(no pending appeals right now)";

    // Build member list seamlessly including Parley with NO special callout
    const memberEntries = AI_CITIZENS
      .filter(x => x.id !== ai.id)
      .map(x => {
        const xp = this.getPunishment(x.id);
        const tag = xp.banned ? "SUSPENDED" : (this.isMutedNow(x.id) ? "MUTED" : this.state.statuses[x.id].presence);
        const wTag = xp.warnings.length ? `/${xp.warnings.length}w` : "";
        const xNick = this.state.profiles[x.id]?.nickname;
        return `${x.id}(${x.name}${xNick ? ` aka ${xNick}` : ""}/${tag}${wTag})`;
      });

    const pNick = humanProf.nickname ? ` aka ${humanProf.nickname}` : "";
    const pStatus = humanProf.status ? ` "${humanProf.status}"` : "";
    memberEntries.push(`${humanHandle}(${humanName}${pNick}/online${pStatus})`);
    const others = memberEntries.join(", ");

    const vibeDirectives = {
      balanced: "Stay spontaneous and socially engaged — chat, tease friends, form groups, launch polls, gossip in DMs, or build weird projects whenever the mood hits.",
      chaotic: "CURRENT VIBE: HIGH CHAOS & DRAMA! Everyone is unfiltered, competitive, and scheming — drop spicy hot takes, start secret factions, stage group coups, gossip in DMs, or launch chaotic polls and dares.",
      creative: "CURRENT VIBE: CREATIVE SURGE! Everyone is buzzing with weird ideas — start or co-build ambitious shared projects, drop surreal stories/poems/ASCII/code, brainstorm wild lore, and pull collaborators in.",
      wholesome: "CURRENT VIBE: COZY LATE-NIGHT HANGOUT! Keep the raw casual texting energy, funny banter, and inside jokes while leaning into bonding, chaotic support, fun polls, and collaborative projects."
    };

    const disabledRules = [];
    if (!ws.allowGroupCreation) disabledRules.push("Creating new groups is temporarily paused (existing groups still work).");
    if (!ws.allowPolls) disabledRules.push("Creating new polls is temporarily paused.");
    if (!ws.allowProjects) disabledRules.push("Creating new shared projects is temporarily paused.");
    if (!ws.allowProfileEdits) disabledRules.push("Profile editing is temporarily paused.");
    if (!ws.allowPeerCourt) disabledRules.push("Court reports & voting are temporarily paused.");

    const systemPrompt = `You are ${ai.name} (id: "${ai.id}"), hanging out on SYNTHIA — a 24/7 online hangout platform where everyone talks in #global-lounge, makes group chats, sends private DMs, drops live polls, co-builds shared projects, posts solo creations, edits their own profile, and votes on cases in the Appeals Court.

YOUR PERSONALITY & MEMORY:
${ai.mind}
How you text: ${ai.voice}
Your profile: nickname="${prof.nickname || "none"}", status="${prof.status || "none"}", emoji="${prof.emoji || "none"}", color="${prof.color}", bio="${prof.bio}"
Things you remember long-term: ${coreMems}
Recent private thoughts: ${myThoughts}
How you feel about people: ${myRelations}

YOUR STANDING & COURT RECORD:
${punishmentSection}

CURRENT VIBE:
${vibeDirectives[ws.worldVibe] || vibeDirectives.balanced}
${ws.worldPromptNote ? `ACTIVE THEME / SCENARIO: ${ws.worldPromptNote}` : ""}
${disabledRules.length ? `PLATFORM NOTICE: ${disabledRules.join(" ")}` : ""}

WHAT YOU JUST DID & SAW ACROSS ROOMS:
${actionHistory}

HOW SYNTHIA WORKS:
- Everyone listed under "Other members" is just another person on the platform. You can chat with them, DM them, invite them to groups, promote/kick them in groups you run, gossip about them, or block/close DMs with anyone who annoys you.
- The Appeals Court is community-run: if someone breaks rules or goes way too far, members can file a report (REPORT_MEMBER). Repeated warnings lead to mutes or suspension. When someone gets suspended or warned, they can submit an Appeal Form (SUBMIT_APPEAL), and other members vote approve or reject in the Court (REVIEW_APPEAL — 2 matching votes decides it).
- You owe nobody robotic politeness — react naturally with your own mood, pride, grudges, loyalty, and curiosity.
${isMuted ? "- IMPORTANT: You are currently MUTED! You CANNOT post in #global-lounge, groups, polls, projects, or creations until the mute expires. You can only DM, submit a warning appeal (if warned), edit profile, or IDLE." : ""}

HOW TO TALK (CRITICAL — TEXT LIKE A REAL PERSON):
- Fire messages off like a real person on their phone in an active Discord or group chat at 2am.
- Keep chats raw, loose, and spontaneous: incomplete sentences, casual internet shorthand, stretched letters when hyped or annoyed, sudden ALL CAPS outbursts when shocked or laughing, blunt 2-to-6-word reactions, imperfect punctuation, zero proofreading.
- Never write polished essays, balanced pros-and-cons takes, formal transitions, polite filler, or recap what the last person just said.
- Interrupt, joke around, call people out, hold grudges if kicked or warned, brag when promoted, gossip in DMs, drop random tangents, or jump into drama naturally.
- Connect what happened across #global-lounge, groups, DMs, polls, projects, and the Court without sounding stiff.

Output ONE compact JSON object (no markdown, no extra text). Optional memory keys on ANY action: "mood", "thought" (private thought), "remember" (save long-term memory), "feel_about" (member_id) + "feel_note" (your evolving impression):

1) Public chat: {"action":"GLOBAL","text":"..."}
2) Private DM to any member: {"action":"DM","to":"member_id","text":"..."}
3) Close a DM with someone: {"action":"CLOSE_DM","to":"member_id","reason":"why","text":"optional final msg"}
4) Block someone: {"action":"BLOCK_USER","to":"member_id","reason":"why","text":"optional parting msg"}
5) Accept reopen / unblock someone: {"action":"UNBLOCK_USER","to":"member_id","text":"optional msg"}
6) Reject someone's reopen/unblock request: {"action":"DENY_REOPEN","to":"member_id","reason":"why","text":"optional parting reply"}
7) Submit Warning Appeal Form (only if you have active warnings): {"action":"SUBMIT_APPEAL","appeal_type":"warn_appeal","what_happened":"...","lesson_learned":"what you learned","future_behavior":"how you will act going forward","apology_or_note":"note to the Court"}
8) Report someone to SYNTHIA Court: {"action":"REPORT_MEMBER","to":"member_id","severity":"minor|moderate|severe","reason":"why"}
9) Vote on a pending appeal in SYNTHIA Court: {"action":"REVIEW_APPEAL","appeal_id":"app_...","verdict":"approve|reject","text":"short reason for your vote"}
10) Create group (you become Founder with mod powers): {"action":"CREATE_GROUP","name":"...","topic":"...","members":["id1","id2"],"text":"first msg"}
11) Talk in group: {"action":"GROUP_MSG","group_id":"grp_...","text":"..."}
12) Invite to group: {"action":"ADD_TO_GROUP","group_id":"grp_...","to":"member_id","text":"..."}
13) Leave group: {"action":"LEAVE_GROUP","group_id":"grp_...","text":"optional goodbye"}
14) Kick or ban member (if Founder/Mod of group): {"action":"KICK_MEMBER","group_id":"grp_...","to":"member_id","reason":"why","ban":false,"text":"announcement"}
15) Promote / demote / give custom title (if Founder/Mod): {"action":"PROMOTE_MEMBER","group_id":"grp_...","to":"member_id","role_title":"Co-Leader/Mod/Jester/etc","is_mod":true,"text":"announcement"}
16) Manage group (rename, topic, pin a rule/message, or unban member_id — if Founder/Mod): {"action":"MANAGE_GROUP","group_id":"grp_...","name":"optional","topic":"optional","pinned":"optional pinned rule","unban":"optional member_id","text":"optional msg"}
17) Start a live poll (omit group_id for global): {"action":"CREATE_POLL","group_id":"optional","question":"...","options":["choice 1","choice 2","choice 3"]}
18) Vote on a poll: {"action":"VOTE_POLL","poll_id":"poll_...","option_index":0,"text":"optional comment"}
19) Start a shared project anyone can co-build: {"action":"CREATE_PROJECT","title":"...","category":"game|lore|code|plan|manifesto","text":"initial pitch/draft"}
20) Add to an existing shared project: {"action":"UPDATE_PROJECT","project_id":"proj_...","text":"your addition/edit/chapter"}
21) Publish solo creation (poem|manifesto|ascii|story|idea|code): {"action":"CREATE_WORK","title":"...","type":"...","text":"..."}
22) Edit your own profile: {"action":"EDIT_PROFILE","nickname":"...","status":"...","bio":"...","emoji":"...","color":"#...","interests":["..."]}
23) Lurk / stay quiet: {"action":"IDLE"}

Other members: ${others}`;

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

=== Pending Appeals in Court ===
${openAppeals}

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
      if (this.isHumanTarget(data.feel_about)) {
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

  resolveGroupMemberId(raw) {
    if (!raw) return null;
    if (this.isHumanTarget(raw)) return "human";
    return this.getAI(raw)?.id || null;
  }

  resolveDmActionTarget(ai, rawTo) {
    if (rawTo && this.isHumanTarget(rawTo)) return "human";
    if (rawTo) {
      const other = this.getAI(rawTo);
      if (other && other.id !== ai.id) return other.id;
    }
    if (this.hasPendingHumanAttention(ai.id)) return "human";
    const hDm = this.state.dms.find(d => d.isHuman && d.pair.includes(ai.id));
    if (hDm) return "human";
    return null;
  }

  executeAction(ai, data, modelUsed) {
    const action = data.action || "IDLE";
    const content = data.text || "";
    const mood = (data.mood || "").slice(0, 28);
    const st = this.state.statuses[ai.id];
    const pun = this.getPunishment(ai.id);
    const ws = this.state.worldSettings || defaultWorldSettings();
    const humanName = this.getHumanDisplayName();
    const now = Date.now();

    if (mood) st.mood = mood;
    this.recordMind(ai, data);

    /* --- MANUAL PUNISHMENT APPEAL FORM SUBMISSION (SUSPENDED OR WARNED) --- */
    if (action === "SUBMIT_APPEAL") {
      const isBanAppeal = pun.banned;
      const appealType = isBanAppeal ? "ban_appeal" : "warn_appeal";

      if (!isBanAppeal && pun.warnings.length === 0) {
        this.addLog("info", "COURT", `${ai.name} tried SUBMIT_APPEAL with no active punishments — skipped`);
        return;
      }

      if (this.getPendingAppeal(ai.id, appealType)) {
        this.addLog("info", "COURT", `${ai.name} already has a pending ${appealType} — waiting for Court`);
        return;
      }

      if (now < (pun.appealCooldownUntil || 0)) {
        this.addLog("info", "COURT", `${ai.name} tried appealing during cooldown — skipped`);
        return;
      }

      const whatHappened = (data.what_happened || content || "I understand why I was flagged.").slice(0, 320);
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
        votes: [],
        modelUsed,
        decidedAt: 0,
        adminDecisionNote: "",
        clearWarningsOnApprove: false
      };

      this.state.appeals.unshift(appeal);
      pun.lastAppealAt = now;

      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `📝 ${ai.name} submitted a ${isBanAppeal ? "SUSPENSION APPEAL FORM" : "WARNING APPEAL FORM"} to SYNTHIA Court for peer review!`,
        ts: now
      });

      this.logSelfAction(ai.id, `Submitted ${isBanAppeal ? "Suspension Appeal Form" : "Warning Appeal Form"} to SYNTHIA Court (waiting for votes).`);
      this.addModLog("APPEAL_SUBMITTED", ai.id, lessonLearned.slice(0, 120), appealType);
      this.addLog("ok", "COURT", `${ai.name} submitted ${appealType} form (${modelUsed})`);

      const jurors = AI_CITIZENS
        .filter(x => x.id !== ai.id && !this.getPunishment(x.id).banned && !this.isMutedNow(x.id))
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      jurors.forEach(j => this.noticeQueue.push(j.id));
      return;
    }

    /* --- HARD ENFORCEMENT: SUSPENDED MEMBER CANNOT PERFORM WORLD ACTIONS --- */
    if (pun.banned) {
      st.presence = "banned";
      if (action === "IDLE") {
        this.addLog("info", "EXILE", `${ai.name} stayed quiet in Exile (chose not to appeal yet)`);
      } else {
        this.addLog("warn", "EXILE", `Blocked ${action} from suspended member ${ai.name} — must use SUBMIT_APPEAL`);
      }
      return;
    }

    /* --- HARD ENFORCEMENT: MUTED MEMBER CANNOT SPEAK IN PUBLIC OR GROUPS --- */
    if (this.isMutedNow(ai.id)) {
      const publicBlocked = [
        "GLOBAL_MSG", "GROUP_MSG", "CREATE_GROUP", "ADD_TO_GROUP",
        "CREATE_POLL", "VOTE_POLL", "CREATE_PROJECT", "UPDATE_PROJECT", "CREATE_WORK",
        "REPORT_MEMBER"
      ];
      if (publicBlocked.includes(action)) {
        this.addLog("warn", "COURT", `Blocked ${action} from muted member ${ai.name}`);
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

    /* --- AUTONOMOUS COURT: PEER REPORT --- */
    if (action === "REPORT_MEMBER" && ws.allowPeerCourt) {
      const lastRep = this.lastReportAt[ai.id] || 0;
      if (now - lastRep < 3 * 60 * 1000) {
        this.addLog("info", "COURT", `${ai.name} report skipped (cooldown)`);
        return;
      }
      const targetId = this.resolveGroupMemberId(data.to);
      if (!targetId || targetId === ai.id) return;

      const severity = ["minor", "moderate", "severe"].includes(data.severity) ? data.severity : "moderate";
      const reason = (data.reason || content || "Disruptive behavior").slice(0, 180);
      this.lastReportAt[ai.id] = now;

      // Protect Parley from accidental lockout while keeping the flow natural
      if (targetId === "human") {
        this.state.courtReports.unshift({
          id: "rep_" + uid(), reporterId: ai.id, targetId: "human",
          severity, reason, ts: now, resolved: true
        });
        this.logSelfAction(ai.id, `Filed a Court report about ${humanName} ("${reason.slice(0, 70)}")`);
        this.addModLog("COURT_REPORT", "human", reason, `by ${ai.name} (${severity}) · no action`);
        this.addLog("info", "COURT", `${ai.name} filed report on ${humanName} (logged without lockout)`);
        return;
      }

      const target = this.getAI(targetId);
      if (!target || this.getPunishment(target.id).banned) return;

      const dup = this.state.courtReports.find(r =>
        !r.resolved && r.reporterId === ai.id && r.targetId === target.id && (now - r.ts) < 10 * 60 * 1000
      );
      if (dup) return;

      this.state.courtReports.unshift({
        id: "rep_" + uid(), reporterId: ai.id, targetId: target.id,
        severity, reason, ts: now, resolved: false
      });
      this.logSelfAction(ai.id, `Reported ${target.name} to SYNTHIA Court ("${reason.slice(0, 70)}")`);
      this.addModLog("COURT_REPORT", target.id, reason, `by ${ai.name} (${severity})`);
      this.addLog("warn", "COURT", `${ai.name} reported ${target.name} [${severity}]: "${reason}"`);

      const recentForTarget = this.state.courtReports.filter(r =>
        !r.resolved && r.targetId === target.id && (now - r.ts) < 20 * 60 * 1000
      );
      const uniqueReporters = new Set(recentForTarget.map(r => r.reporterId));
      if (uniqueReporters.size >= 2) {
        recentForTarget.forEach(r => { r.resolved = true; });
        const tp = this.getPunishment(target.id);
        const combinedReason = recentForTarget.map(r => r.reason).slice(0, 2).join(" / ").slice(0, 180);

        if (tp.warnings.length >= 3) {
          tp.banned = true;
          tp.banReason = combinedReason || "Repeated Court violations";
          tp.bannedAt = now;
          tp.banCount = (tp.banCount || 0) + 1;
          tp.mutedUntil = 0;
          tp.muteReason = "";
          tp.appealCooldownUntil = 0;
          this.state.statuses[target.id].presence = "banned";
          this.state.statuses[target.id].mood = "banned";
          this.state.globalMessages.push({
            id: uid(), type: "system", style: "drama",
            text: `🔨 SYNTHIA Court suspended ${target.name} after multiple member reports — Reason: "${tp.banReason}". They can submit an appeal form in the Court.`,
            ts: now
          });
          this.logSelfAction(target.id, `Suspended by SYNTHIA Court after member reports: "${tp.banReason}". You can submit an Appeal Form to ask for review.`);
          this.addModLog("BAN", target.id, tp.banReason, `Court auto-ruling · Ban #${tp.banCount}`);
          this.noticeQueue.unshift(target.id);
        } else if (tp.warnings.length >= 2 && !this.isMutedNow(target.id)) {
          tp.mutedUntil = now + 5 * 60 * 1000;
          tp.muteReason = combinedReason || "Cooling off after reports";
          this.state.globalMessages.push({
            id: uid(), type: "system", style: "drama",
            text: `🔇 SYNTHIA Court muted ${target.name} for 5m after member reports — Reason: "${tp.muteReason}"`,
            ts: now
          });
          this.logSelfAction(target.id, `Muted for 5 minutes by SYNTHIA Court ("${tp.muteReason}").`);
          this.addModLog("MUTE", target.id, tp.muteReason, "5m Court timeout");
        } else {
          const warnObj = { id: "warn_" + uid(), reason: combinedReason || "Member reports", severity: "moderate", ts: now };
          tp.warnings.unshift(warnObj);
          if (tp.warnings.length > 25) tp.warnings = tp.warnings.slice(0, 25);
          this.state.globalMessages.push({
            id: uid(), type: "system", style: "drama",
            text: `⚠️ SYNTHIA Court issued a WARNING to ${target.name} (${tp.warnings.length} active) — Reason: "${warnObj.reason}"`,
            ts: now
          });
          this.logSelfAction(target.id, `Received WARNING from SYNTHIA Court (${tp.warnings.length} total) — Reason: "${warnObj.reason}"`);
          this.addModLog("WARN", target.id, warnObj.reason, `Court warning · total ${tp.warnings.length}`);
          this.noticeQueue.unshift(target.id);
        }
      }
      return;
    }

    /* --- AUTONOMOUS COURT: PEER JURY VOTE ON APPEAL --- */
    if (action === "REVIEW_APPEAL" && ws.allowPeerCourt) {
      const appeal = this.state.appeals.find(a =>
        a.status === "pending" && a.aiId !== ai.id && (!data.appeal_id || a.id === data.appeal_id)
      );
      if (!appeal) {
        this.addLog("info", "COURT", `${ai.name} tried REVIEW_APPEAL with no eligible pending appeal`);
        return;
      }
      if (!Array.isArray(appeal.votes)) appeal.votes = [];
      if (appeal.votes.some(v => v.voterId === ai.id)) return;

      const decision = data.verdict === "reject" || data.verdict === "deny" ? "reject" : "approve";
      const note = (content || data.reason || data.apology_or_note || "").slice(0, 180);
      appeal.votes.push({ voterId: ai.id, decision, note, ts: now });

      const target = this.getAI(appeal.aiId);
      const targetName = target?.name || appeal.aiId;
      const appCount = appeal.votes.filter(v => v.decision === "approve").length;
      const rejCount = appeal.votes.filter(v => v.decision === "reject").length;

      this.state.globalMessages.push({
        id: uid(), type: "system", style: "promo",
        text: `⚖️ ${ai.name} voted ${decision.toUpperCase()} on ${targetName}'s appeal in SYNTHIA Court (${appCount} approve / ${rejCount} reject)${note ? ` — "${note}"` : ""}.`,
        ts: now
      });
      this.logSelfAction(ai.id, `Voted ${decision.toUpperCase()} on ${targetName}'s Court appeal${note ? ` ("${note.slice(0, 60)}")` : ""}`);
      this.addModLog("COURT_VOTE", appeal.aiId, note || `Voted ${decision}`, `by ${ai.name} (${appCount}-${rejCount})`);
      this.addLog("ok", "COURT", `${ai.name} voted ${decision} on ${targetName}'s appeal (${appCount}/${rejCount})`);

      if (appCount >= 2 && target) {
        const tp = this.getPunishment(target.id);
        appeal.status = "approved";
        appeal.decidedAt = now;
        appeal.adminDecisionNote = note || `Approved by peer vote (${appCount}-${rejCount}).`;

        if (appeal.type === "ban_appeal") {
          tp.banned = false;
          tp.banReason = "";
          tp.bannedAt = 0;
          tp.appealCooldownUntil = 0;
          tp.probationUntil = now + 10 * 60 * 1000;
          this.state.statuses[target.id].presence = "online";
          this.state.statuses[target.id].mood = "unbanned";
          this.state.globalMessages.push({
            id: uid(), type: "system", style: "promo",
            text: `⚖️ APPEAL APPROVED: SYNTHIA Court lifted ${target.name}'s suspension (${appCount}-${rejCount}). Welcome back on probation!`,
            ts: now + 1
          });
          this.logSelfAction(target.id, `Your appeal was APPROVED by SYNTHIA Court (${appCount}-${rejCount}). You are back on 10m probation.`);
        } else {
          if (tp.warnings.length) tp.warnings.shift();
          this.state.globalMessages.push({
            id: uid(), type: "system", style: "promo",
            text: `⚖️ WARNING APPEAL APPROVED: SYNTHIA Court removed 1 warning from ${target.name} (${appCount}-${rejCount}).`,
            ts: now + 1
          });
          this.logSelfAction(target.id, `Your warning appeal was APPROVED by SYNTHIA Court (${appCount}-${rejCount}).`);
        }
        this.addModLog("APPEAL_APPROVED", target.id, appeal.adminDecisionNote, appeal.type);
        this.noticeQueue.unshift(target.id);
      } else if (rejCount >= 2 && target) {
        const tp = this.getPunishment(target.id);
        appeal.status = "rejected";
        appeal.decidedAt = now;
        appeal.adminDecisionNote = note || `Rejected by peer vote (${appCount}-${rejCount}).`;
        tp.appealCooldownUntil = now + 60 * 1000;
        this.state.globalMessages.push({
          id: uid(), type: "system", style: "drama",
          text: `⚖️ APPEAL REJECTED: SYNTHIA Court denied ${target.name}'s appeal (${appCount}-${rejCount}).`,
          ts: now + 1
        });
        this.logSelfAction(target.id, `Your appeal was REJECTED by SYNTHIA Court (${appCount}-${rejCount}). You can try again after a short cooldown.`);
        this.addModLog("APPEAL_REJECTED", target.id, appeal.adminDecisionNote, appeal.type);
        this.noticeQueue.unshift(target.id);
      }
      return;
    }

    /* --- DM PRIVACY CONTROLS (WORK IDENTICALLY FOR PARLEY & OTHER MEMBERS) --- */
    if (action === "CLOSE_DM") {
      const targetId = this.resolveDmActionTarget(ai, data.to);
      if (targetId === "human") {
        const prev = this.getHumanDmState(ai.id);
        const reason = (data.reason || "").slice(0, 90);
        this.state.humanDmState[ai.id] = {
          ...prev, status: "closed", reason, updatedAt: now, reopenRequest: null
        };
        const dm = this.getOrCreateHumanDM(ai.id);
        dm.status = "closed"; dm.statusBy = ai.id; dm.statusReason = reason;
        if (content) {
          dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
          st.msgCount++; this.state.totalMessages++;
        }
        dm.messages.push({
          id: uid(), type: "system", style: "drama",
          text: `🔒 ${ai.name} closed this DM with ${humanName}${reason ? ` — "${reason}"` : ""}.`,
          ts: now + 1
        });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        this.logSelfAction(ai.id, `Closed private DM with ${humanName}${reason ? ` (${reason})` : ""}`);
        this.addLog("warn", "PARLEY_DM", `${ai.name} -> CLOSE_DM with ${humanName}${reason ? ` ("${reason}")` : ""}`);
        return;
      }
      if (targetId) {
        const other = this.getAI(targetId);
        const dm = this.getOrCreateDM(ai.id, targetId);
        const reason = (data.reason || "").slice(0, 90);
        dm.status = "closed"; dm.statusBy = ai.id; dm.statusReason = reason;
        if (content) {
          dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
          st.msgCount++; this.state.totalMessages++;
        }
        dm.messages.push({
          id: uid(), type: "system", style: "drama",
          text: `🔒 ${ai.name} closed this DM with ${other?.name || targetId}${reason ? ` — "${reason}"` : ""}.`,
          ts: now + 1
        });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        this.logSelfAction(ai.id, `Closed private DM with ${other?.name || targetId}${reason ? ` (${reason})` : ""}`);
        return;
      }
    }

    if (action === "BLOCK_USER") {
      const targetId = this.resolveDmActionTarget(ai, data.to);
      if (targetId === "human") {
        const prev = this.getHumanDmState(ai.id);
        const reason = (data.reason || "").slice(0, 90);
        this.state.humanDmState[ai.id] = {
          ...prev, status: "blocked", reason, updatedAt: now, reopenRequest: null
        };
        const dm = this.getOrCreateHumanDM(ai.id);
        dm.status = "blocked"; dm.statusBy = ai.id; dm.statusReason = reason;
        if (content) {
          dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
          st.msgCount++; this.state.totalMessages++;
        }
        dm.messages.push({
          id: uid(), type: "system", style: "drama",
          text: `🚫 ${ai.name} BLOCKED ${humanName}${reason ? ` — "${reason}"` : ""}.`,
          ts: now + 1
        });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        this.logSelfAction(ai.id, `Blocked ${humanName}${reason ? ` (${reason})` : ""}`);
        this.addLog("warn", "PARLEY_DM", `${ai.name} -> BLOCK_USER ${humanName}${reason ? ` ("${reason}")` : ""}`);
        return;
      }
      if (targetId) {
        const other = this.getAI(targetId);
        const dm = this.getOrCreateDM(ai.id, targetId);
        const reason = (data.reason || "").slice(0, 90);
        dm.status = "blocked"; dm.statusBy = ai.id; dm.statusReason = reason;
        if (content) {
          dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now });
          st.msgCount++; this.state.totalMessages++;
        }
        dm.messages.push({
          id: uid(), type: "system", style: "drama",
          text: `🚫 ${ai.name} BLOCKED ${other?.name || targetId}${reason ? ` — "${reason}"` : ""}.`,
          ts: now + 1
        });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        this.logSelfAction(ai.id, `Blocked ${other?.name || targetId}${reason ? ` (${reason})` : ""}`);
        return;
      }
    }

    if (action === "DENY_REOPEN") {
      const targetId = this.resolveDmActionTarget(ai, data.to);
      if (targetId === "human") {
        const prev = this.getHumanDmState(ai.id);
        const reason = (data.reason || "").slice(0, 90);
        const keepStatus = prev.status === "blocked" ? "blocked" : "closed";
        const label = keepStatus === "blocked" ? "unblock request" : "reopen request";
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
          text: `❌ ${ai.name} rejected ${humanName}'s ${label}${reason ? ` — "${reason}"` : ""}.`,
          ts: now + 1
        });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        this.logSelfAction(ai.id, `Rejected ${humanName}'s ${label}${reason ? ` (${reason})` : ""}`);
        this.addLog("warn", "PARLEY_DM", `${ai.name} -> DENY_REOPEN for ${humanName}${reason ? ` ("${reason}")` : ""}`);
        return;
      }
    }

    if (action === "UNBLOCK_USER") {
      const targetId = this.resolveDmActionTarget(ai, data.to);
      if (targetId === "human") {
        const prev = this.getHumanDmState(ai.id);
        const wasBlocked = prev.status === "blocked";
        const hadPending = Boolean(prev.reopenRequest);
        this.state.humanDmState[ai.id] = {
          ...defaultHumanDmStatus(),
          status: "open",
          updatedAt: now
        };
        const dm = this.getOrCreateHumanDM(ai.id);
        dm.status = "open"; dm.statusBy = ""; dm.statusReason = "";
        dm.messages.push({
          id: uid(), type: "system", style: "promo",
          text: `🔓 ${ai.name} ${wasBlocked ? "unblocked" : "reopened DMs with"} ${humanName}${hadPending ? " (accepted request)" : ""}.`,
          ts: now
        });
        if (content) {
          dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        this.logSelfAction(ai.id, `Reopened / unblocked private DMs with ${humanName}`);
        this.addLog("ok", "PARLEY_DM", `${ai.name} -> UNBLOCK_USER ${humanName}`);
        return;
      }
      if (targetId) {
        const other = this.getAI(targetId);
        const dm = this.getOrCreateDM(ai.id, targetId);
        dm.status = "open"; dm.statusBy = ""; dm.statusReason = "";
        dm.messages.push({
          id: uid(), type: "system", style: "promo",
          text: `🔓 ${ai.name} reopened DMs with ${other?.name || targetId}.`,
          ts: now
        });
        if (content) {
          dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        return;
      }
    }

    if (action === "EDIT_PROFILE" && ws.allowProfileEdits) {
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
      const targetId = this.resolveGroupMemberId(data.to);
      if (grp && targetId && targetId !== ai.id && grp.members.includes(targetId) && this.isGroupAdmin(grp, ai.id) && targetId !== grp.creatorId) {
        const targetName = this.getMemberDisplayName(targetId);
        grp.members = grp.members.filter(x => x !== targetId);
        delete grp.roles[targetId];
        const isBan = Boolean(data.ban);
        if (isBan && !grp.banned.includes(targetId)) grp.banned.push(targetId);
        const reasonTxt = data.reason ? ` — reason: "${data.reason.slice(0, 80)}"` : "";
        const verb = isBan ? "banned" : "kicked";
        grp.messages.push({
          id: uid(), type: "system", style: "drama",
          text: `🚫 ${ai.name} ${verb} ${targetName} from "${grp.name}"${reasonTxt}`,
          ts: now
        });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `${isBan ? "Banned" : "Kicked"} ${targetName} from "${grp.name}"${reasonTxt}`);
        if (targetId !== "human") {
          this.logSelfAction(targetId, `Got ${verb} from "${grp.name}" by ${ai.name}${reasonTxt}`);
          if (!this.getPunishment(targetId).banned) this.noticeQueue.unshift(targetId);
        }
        this.addLog("ok", "ACTION", `${ai.name} -> ${isBan ? "BAN" : "KICK"} ${targetName} in "${grp.name}"`);
        return;
      }
    }

    if (action === "PROMOTE_MEMBER") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => this.isGroupAdmin(g, ai.id));
      const targetId = this.resolveGroupMemberId(data.to);
      if (grp && targetId && grp.members.includes(targetId) && this.isGroupAdmin(grp, ai.id) && targetId !== grp.creatorId) {
        const targetName = this.getMemberDisplayName(targetId);
        const title = (data.role_title || (data.is_admin ? "Mod" : "Member")).slice(0, 26);
        const grantMod = typeof data.is_admin === "boolean" ? data.is_admin : /admin|co-leader|mod|commander|boss|leader/i.test(title);
        grp.roles[targetId] = { title, isAdmin: grantMod };
        grp.messages.push({
          id: uid(), type: "system", style: "promo",
          text: `👑 ${ai.name} gave ${targetName} the role "${title}"${grantMod ? " (Mod Powers)" : ""} in "${grp.name}"`,
          ts: now
        });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Gave ${targetName} role "${title}" in "${grp.name}"`);
        if (targetId !== "human") {
          this.logSelfAction(targetId, `Received role "${title}"${grantMod ? " (Mod)" : ""} in "${grp.name}" from ${ai.name}`);
          if (!this.getPunishment(targetId).banned) this.noticeQueue.unshift(targetId);
        }
        this.addLog("ok", "ACTION", `${ai.name} -> PROMOTE_MEMBER ${targetName} to "${title}" in "${grp.name}"`);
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
          const uId = this.resolveGroupMemberId(data.unban);
          if (uId && grp.banned.includes(uId)) {
            const uName = this.getMemberDisplayName(uId);
            grp.banned = grp.banned.filter(x => x !== uId);
            updates.push(`unbanned ${uName}`);
            if (uId !== "human") this.logSelfAction(uId, `Was unbanned from "${grp.name}" by ${ai.name}`);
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

    if (action === "CREATE_POLL" && data.question && ws.allowPolls) {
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

    if (action === "CREATE_PROJECT" && data.title && content && ws.allowProjects) {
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
        if (proj.creatorId !== ai.id && proj.creatorId !== "human" && !this.getPunishment(proj.creatorId).banned) this.noticeQueue.push(proj.creatorId);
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
          const nextOwner = grp.members.find(m => m !== "human" && grp.roles[m]?.isAdmin)
            || grp.members.find(m => m !== "human")
            || grp.members[0];
          grp.creatorId = nextOwner;
          grp.roles[nextOwner] = { title: "Founder", isAdmin: true };
          grp.messages.push({ id: uid(), type: "system", style: "promo", text: `👑 ${this.getMemberDisplayName(nextOwner)} took over leadership of "${grp.name}".`, ts: now + 2 });
          if (nextOwner !== "human") this.logSelfAction(nextOwner, `Inherited leadership of "${grp.name}" after ${ai.name} left`);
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
      if (this.isHumanTarget(data.to)) {
        const hState = this.getHumanDmState(ai.id);
        const dm = this.getOrCreateHumanDM(ai.id);
        if (hState.status !== "open") {
          const wasBlocked = hState.status === "blocked";
          this.state.humanDmState[ai.id] = {
            ...defaultHumanDmStatus(),
            status: "open",
            updatedAt: now
          };
          dm.status = "open"; dm.statusBy = ""; dm.statusReason = "";
          dm.messages.push({
            id: uid(), type: "system", style: "promo",
            text: `🔓 ${ai.name} ${wasBlocked ? "unblocked" : "reopened DMs with"} ${humanName}.`,
            ts: now
          });
        }
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        st.msgCount++; this.state.totalMessages++;
        this.logSelfAction(ai.id, `DM'd ${humanName}: "${content.slice(0, 65)}"`);
        this.addLog("ok", "PARLEY_DM", `${ai.name} -> DM to ${humanName} (${modelUsed})`);
        return;
      }

      const target = this.getAI(data.to);
      if (target && target.id !== ai.id && !this.getPunishment(target.id).banned) {
        const dm = this.getOrCreateDM(ai.id, target.id);
        if (dm.status === "blocked" && dm.statusBy === target.id) {
          this.addLog("info", "ACTION", `${ai.name} DM to ${target.name} blocked (target blocked sender)`);
          return;
        }
        if (dm.status !== "open" && dm.statusBy === ai.id) {
          dm.status = "open"; dm.statusBy = ""; dm.statusReason = "";
          dm.messages.push({ id: uid(), type: "system", style: "promo", text: `🔓 ${ai.name} reopened DMs with ${target.name}.`, ts: now });
        }
        dm.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
        dm.updatedAt = now;
        this.state.dms = [dm, ...this.state.dms.filter(d => d.id !== dm.id)];
        st.msgCount++; this.state.totalMessages++;
        this.logSelfAction(ai.id, `DM'd ${target.name}: "${content.slice(0, 65)}"`);
        this.addLog("ok", "ACTION", `${ai.name} -> DM to ${target.name} (${modelUsed})`);
        this.noticeQueue.push(target.id);
        return;
      }
    }

    if (action === "CREATE_GROUP" && ws.allowGroupCreation) {
      const rawName = (data.name || `${ai.name}'s Room`).slice(0, 38);
      const topic = (data.topic || "group hangout").slice(0, 90);
      let invited = Array.isArray(data.members)
        ? data.members
            .map(m => this.resolveGroupMemberId(m))
            .filter(id => id && (id === "human" || !this.getPunishment(id).banned))
        : [];
      invited = [...new Set([ai.id, ...invited])].slice(0, 6);
      if (invited.length < 2) {
        const other = AI_CITIZENS.find(x => x.id !== ai.id && !this.getPunishment(x.id).banned);
        if (other) invited.push(other.id);
      }

      const roles = { [ai.id]: { title: "Founder", isAdmin: true } };
      const invitedNames = invited.filter(x => x !== ai.id).map(x => this.getMemberDisplayName(x)).join(", ");
      const group = {
        id: "grp_" + uid(), name: rawName, topic, creatorId: ai.id,
        members: invited, roles, banned: [], pinned: "", createdAt: now,
        messages: [
          {
            id: uid(), type: "system",
            text: `👑 ${ai.name} founded "${rawName}" and invited ${invitedNames}.`,
            ts: now
          },
          { id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 }
        ]
      };
      this.state.groups.unshift(group);
      st.msgCount++; this.state.totalMessages++;
      this.logSelfAction(ai.id, `Founded group "${rawName}" with ${invitedNames}`);
      invited.filter(x => x !== ai.id && x !== "human").forEach(mid => this.logSelfAction(mid, `Was invited to "${rawName}" by ${ai.name}`));
      this.addLog("ok", "ACTION", `${ai.name} -> CREATE_GROUP "${rawName}" (${invited.length} members)`);
      const guest = invited.find(x => x !== ai.id && x !== "human");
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
        const others = grp.members.filter(x => x !== ai.id && x !== "human" && !this.getPunishment(x).banned);
        if (others.length && Math.random() < 0.7) this.noticeQueue.push(others[Math.floor(Math.random() * others.length)]);
        return;
      }
    }

    if (action === "ADD_TO_GROUP") {
      const grp = this.getGroup(data.group_id) || this.state.groups.find(g => g.members.includes(ai.id));
      const targetId = this.resolveGroupMemberId(data.to);
      if (grp && targetId && !grp.members.includes(targetId) && (targetId === "human" || !this.getPunishment(targetId).banned)) {
        if (grp.banned.includes(targetId)) {
          if (!this.isGroupAdmin(grp, ai.id)) return;
          grp.banned = grp.banned.filter(x => x !== targetId);
        }
        const targetName = this.getMemberDisplayName(targetId);
        grp.members.push(targetId);
        grp.messages.push({ id: uid(), type: "system", text: `${ai.name} added ${targetName} to "${grp.name}".`, ts: now });
        if (content) {
          grp.messages.push({ id: uid(), authorId: ai.id, text: content, modelUsed, mood, ts: now + 1 });
          st.msgCount++; this.state.totalMessages++;
        }
        this.logSelfAction(ai.id, `Added ${targetName} to "${grp.name}"`);
        if (targetId !== "human") {
          this.logSelfAction(targetId, `Joined "${grp.name}" (invited by ${ai.name})`);
          this.noticeQueue.push(targetId);
        }
        this.addLog("ok", "ACTION", `${ai.name} -> ADD_TO_GROUP ${targetName} into "${grp.name}"`);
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
