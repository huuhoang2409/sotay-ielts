/* ==========================================================
   STORE.JS — Multi-topic data loader, state, icons & TTS
   ========================================================== */

const STORAGE_KEY = 'sotay_ielts_pastel_v2';

const DEFAULT_CHECKLIST = [
  { id: 'c1', text: 'Ôn các từ cần ôn / chưa thuộc', done: false, icon: '📌', bg: '#FCEAF0', reward: 5 },
  { id: 'c2', text: 'Học 10 thẻ từ vựng mới', done: false, icon: '💡', bg: '#FEF9DA', reward: 5 },
  { id: 'c3', text: 'Chơi 1 mini-game hoặc làm 5 câu luyện tập', done: false, icon: '⭐', bg: '#E5F9EE', reward: 5 },
  { id: 'c4', text: 'Nghe 1 bài hội thoại 4 bước', done: false, icon: '🎧', bg: '#EFEFFD', reward: 5 }
];

const DAILY_QUOTES = [
  { en: '"Progress is quiet at first, then suddenly everywhere."', vi: 'Tiến bộ ban đầu âm thầm, rồi bất ngờ hiện diện khắp nơi.' },
  { en: '"Small daily steps create big language breakthroughs."', vi: 'Những bước nhỏ mỗi ngày tạo nên đột phá ngôn ngữ lớn.' },
  { en: '"Learn phrases in context, and English becomes natural."', vi: 'Học từ theo cụm trong ngữ cảnh, tiếng Anh sẽ trở nên tự nhiên.' },
  { en: '"Consistency beats perfection every single day."', vi: 'Sự đều đặn mỗi ngày luôn chiến thắng sự hoàn hảo.' },
  { en: '"Every new word opens a brand-new door."', vi: 'Mỗi từ vựng mới mở ra một cánh cửa mới.' },
  { en: '"Mistakes are proof that you are actively learning."', vi: 'Sai sót là bằng chứng cho thấy bạn đang học tập thật sự.' },
  { en: '"A calm mind remembers twice as much."', vi: 'Một tâm trí bình tĩnh sẽ ghi nhớ gấp đôi.' }
];

const DEFAULT_CUSTOM_FIELD = {
  id: 'general',
  name: 'Từ vựng chung',
  icon: 'sparkles',
  bg: '#EFEFFD',
  border: '#C5BCF7',
  text: '#4F3DA8'
};

const FIELD_ICON_EMOJI = {
  calendar: '📅',
  cloud: '🌦️',
  plane: '✈️',
  'heart-pulse': '🩺',
  book: '📚',
  briefcase: '💼',
  sparkles: '✨',
  smile: '💛',
  leaf: '🌿',
  globe: '🌍'
};

function getIconEmoji(iconKey) {
  return FIELD_ICON_EMOJI[iconKey] || iconKey || '📘';
}

/* Pastel SVG Illustrations for Flashcards */
const SVG_ARTS = {
  plan: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#F4F2FE"/><circle cx="42" cy="34" r="22" fill="#E4DCFA"/><circle cx="222" cy="118" r="26" fill="#E2F9EC"/><rect x="74" y="24" width="112" height="102" rx="16" fill="#FFFFFF" stroke="#34303A" stroke-width="2.5"/><rect x="74" y="24" width="112" height="28" rx="14" fill="#D9D5F7" stroke="#34303A" stroke-width="2"/><circle cx="102" cy="24" r="5" fill="#4F3DA8"/><circle cx="158" cy="24" r="5" fill="#4F3DA8"/><rect x="90" y="66" width="22" height="16" rx="4" fill="#F9D5DF"/><path d="M95 70 L107 78 M107 70 L95 78" stroke="#9E3056" stroke-width="2.5" stroke-linecap="round"/><path d="M118 74 C128 74 132 96 142 96" fill="none" stroke="#1F6B43" stroke-width="2.8" stroke-dasharray="4 3" stroke-linecap="round"/><rect x="146" y="88" width="24" height="18" rx="5" fill="#C8F0DA" stroke="#34303A" stroke-width="1.8"/><path d="M153 97 L157 101 L165 93" fill="none" stroke="#1F6B43" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  weather: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#EBF5FE"/><circle cx="166" cy="48" r="22" fill="#FAF0A6" stroke="#34303A" stroke-width="2"/><path d="M88 90 H168 A20 20 0 0 0 168 52 A28 28 0 0 0 114 44 A22 22 0 0 0 88 90 Z" fill="#FFFFFF" stroke="#34303A" stroke-width="2.5"/><line x1="102" y1="102" x2="96" y2="118" stroke="#1C5B9E" stroke-width="3.2" stroke-linecap="round"/><line x1="126" y1="102" x2="120" y2="122" stroke="#1C5B9E" stroke-width="3.2" stroke-linecap="round"/><line x1="150" y1="102" x2="144" y2="118" stroke="#1C5B9E" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  travel: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#E9FAF1"/><path d="M30 116 Q130 96 230 116" fill="none" stroke="#9ADBB8" stroke-width="4" stroke-dasharray="6 5"/><g transform="translate(88, 34)"><path d="M12 42 L74 22 L86 28 L56 46 L72 64 L62 68 L40 52 L22 58 L16 68 L8 66 L12 52 L2 44 Z" fill="#CBE4FA" stroke="#34303A" stroke-width="2.2" stroke-linejoin="round"/></g><rect x="42" y="78" width="38" height="44" rx="8" fill="#F9D5DF" stroke="#34303A" stroke-width="2.2"/><rect x="54" y="68" width="14" height="10" rx="3" fill="none" stroke="#34303A" stroke-width="2.2"/><circle cx="204" cy="44" r="18" fill="#FAF0A6" stroke="#34303A" stroke-width="2.2"/><path d="M204 35 V44 L211 48" fill="none" stroke="#34303A" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  health: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#FDF0F4"/><circle cx="52" cy="42" r="20" fill="#F9D5DF"/><circle cx="212" cy="112" r="22" fill="#C8F0DA"/><rect x="86" y="34" width="88" height="82" rx="18" fill="#FFFFFF" stroke="#34303A" stroke-width="2.5"/><rect x="114" y="22" width="32" height="14" rx="5" fill="#F9D5DF" stroke="#34303A" stroke-width="2"/><rect x="122" y="52" width="16" height="46" rx="4" fill="#E66E66"/><rect x="107" y="67" width="46" height="16" rx="4" fill="#E66E66"/></svg>`,
  study: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#FEFCE8"/><circle cx="208" cy="38" r="20" fill="#D9D5F7"/><rect x="64" y="42" width="132" height="74" rx="12" fill="#FFFFFF" stroke="#34303A" stroke-width="2.5"/><line x1="130" y1="42" x2="130" y2="116" stroke="#34303A" stroke-width="2"/><line x1="78" y1="62" x2="116" y2="62" stroke="#1F6B43" stroke-width="4" stroke-linecap="round"/><line x1="78" y1="78" x2="112" y2="78" stroke="#D4C8B4" stroke-width="4" stroke-linecap="round"/><line x1="78" y1="94" x2="106" y2="94" stroke="#D4C8B4" stroke-width="4" stroke-linecap="round"/><line x1="144" y1="62" x2="182" y2="62" stroke="#1C5B9E" stroke-width="4" stroke-linecap="round"/><line x1="144" y1="78" x2="178" y2="78" stroke="#D4C8B4" stroke-width="4" stroke-linecap="round"/><circle cx="164" cy="96" r="10" fill="#C8F0DA" stroke="#34303A" stroke-width="1.8"/><path d="M160 96 L163 99 L169 93" fill="none" stroke="#1F6B43" stroke-width="2" stroke-linecap="round"/></svg>`,
  work: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#F2F4FF"/><rect x="46" y="34" width="94" height="58" rx="16" fill="#FFFFFF" stroke="#34303A" stroke-width="2.5"/><line x1="64" y1="54" x2="122" y2="54" stroke="#4F3DA8" stroke-width="4" stroke-linecap="round"/><line x1="64" y1="70" x2="104" y2="70" stroke="#C5CEF9" stroke-width="4" stroke-linecap="round"/><rect x="122" y="64" width="94" height="54" rx="16" fill="#C8F0DA" stroke="#34303A" stroke-width="2.5"/><line x1="140" y1="84" x2="196" y2="84" stroke="#1F6B43" stroke-width="4" stroke-linecap="round"/><line x1="140" y1="98" x2="178" y2="98" stroke="#6BBF8E" stroke-width="4" stroke-linecap="round"/></svg>`,
  leisure: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#FEF4EC"/><circle cx="52" cy="40" r="18" fill="#FAF0A6"/><rect x="66" y="40" width="128" height="72" rx="16" fill="#FFFFFF" stroke="#34303A" stroke-width="2.5"/><polygon points="118,58 118,94 150,76" fill="#F9D5DF" stroke="#34303A" stroke-width="2"/><circle cx="84" cy="56" r="5" fill="#FAF0A6" stroke="#34303A" stroke-width="1.5"/><circle cx="84" cy="96" r="5" fill="#CBE4FA" stroke="#34303A" stroke-width="1.5"/><circle cx="176" cy="56" r="5" fill="#C8F0DA" stroke="#34303A" stroke-width="1.5"/><circle cx="176" cy="96" r="5" fill="#D9D5F7" stroke="#34303A" stroke-width="1.5"/></svg>`,
  feelings: `<svg viewBox="0 0 260 150" class="w-full h-full" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="150" fill="#ECFDF5"/><circle cx="130" cy="75" r="44" fill="#FAF0A6" stroke="#34303A" stroke-width="2.5"/><circle cx="114" cy="66" r="4.5" fill="#2D2A32"/><circle cx="146" cy="66" r="4.5" fill="#2D2A32"/><path d="M110 84 Q130 102 150 84" fill="none" stroke="#2D2A32" stroke-width="3" stroke-linecap="round"/><circle cx="96" cy="80" r="7" fill="#F9D5DF"/><circle cx="164" cy="80" r="7" fill="#F9D5DF"/></svg>`
};

function renderCardArt(artKey) {
  return SVG_ARTS[artKey] || SVG_ARTS.plan;
}

/* Application Global State */
const appState = {
  remoteTopics: [],
  customTopics: [],
  customWords: [],
  activeTopicId: 'all',
  userName: 'Hoàng',
  goalTitle: 'Mục tiêu IELTS A1 → A1+',
  accent: 'en-GB',
  learnedIds: [],
  completedDialogues: [],
  dictationScores: {},
  practice50Results: {},
  customImages: {},
  checklist: JSON.parse(JSON.stringify(DEFAULT_CHECKLIST)),
  streak: 1,
  hearts: 0,
  totalGamePoints: 0,
  quizHighScore: 0,
  lastVisit: new Date().toDateString()
};

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    appState.customTopics = saved.customTopics || [];
    appState.customWords = saved.customWords || [];
    appState.activeTopicId = saved.activeTopicId || 'all';
    appState.userName = saved.userName || 'Hoàng';
    appState.goalTitle = saved.goalTitle || 'Mục tiêu IELTS A1 → A1+';
    appState.accent = saved.accent || 'en-GB';
    appState.learnedIds = saved.learnedIds || [];
    appState.completedDialogues = saved.completedDialogues || [];
    appState.dictationScores = saved.dictationScores || {};
    appState.practice50Results = saved.practice50Results || {};
    appState.customImages = saved.customImages || {};
    appState.checklist = saved.checklist || JSON.parse(JSON.stringify(DEFAULT_CHECKLIST));
    appState.hearts = saved.hearts || 0;
    appState.totalGamePoints = saved.totalGamePoints || 0;
    appState.quizHighScore = saved.quizHighScore || 0;
    appState.streak = saved.streak || 1;

    const todayStr = new Date().toDateString();
    if (saved.lastVisit && saved.lastVisit !== todayStr) {
      const diff = Math.round((new Date(todayStr) - new Date(saved.lastVisit)) / 86400000);
      appState.streak = diff === 1 ? appState.streak + 1 : 1;
      appState.checklist = JSON.parse(JSON.stringify(DEFAULT_CHECKLIST));
    }
    appState.lastVisit = todayStr;
  } catch (err) {
    console.warn('Could not parse saved state:', err);
  }
}

function saveLocalState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      customTopics: appState.customTopics,
      customWords: appState.customWords,
      activeTopicId: appState.activeTopicId,
      userName: appState.userName,
      goalTitle: appState.goalTitle,
      accent: appState.accent,
      learnedIds: appState.learnedIds,
      completedDialogues: appState.completedDialogues,
      dictationScores: appState.dictationScores,
      practice50Results: appState.practice50Results,
      customImages: appState.customImages,
      checklist: appState.checklist,
      streak: appState.streak,
      hearts: appState.hearts,
      totalGamePoints: appState.totalGamePoints,
      quizHighScore: appState.quizHighScore,
      lastVisit: appState.lastVisit
    }));
  } catch (err) {
    showToast('Bộ nhớ trình duyệt gần đầy, chưa lưu được ảnh lớn.', 'pink');
  }
}

/* Load remote topics from data/topics.json */
async function loadRemoteTopics(bustCache = false) {
  const qs = bustCache ? `?t=${Date.now()}` : '';
  const manifestRes = await fetch(`data/topics.json${qs}`);
  if (!manifestRes.ok) throw new Error('Không thể tải data/topics.json');
  const manifest = await manifestRes.json();

  const loaded = [];
  for (const meta of (manifest.topics || [])) {
    try {
      const res = await fetch(`${meta.file}${qs}`);
      if (!res.ok) continue;
      const full = await res.json();
      loaded.push({
        ...meta,
        ...full,
        isRemote: true,
        fields: full.fields && full.fields.length ? full.fields : [DEFAULT_CUSTOM_FIELD],
        vocab: (full.vocab || []).map(v => ({
          ...v,
          topicId: full.id || meta.id,
          topicName: full.name || meta.name,
          uid: `${full.id || meta.id}::${v.id}`
        })),
        dialogues: (full.dialogues || []).map(d => ({
          ...d,
          topicId: full.id || meta.id,
          uid: `${full.id || meta.id}::${d.id}`
        })),
        practice50: (full.practice50 || []).map(q => ({
          ...q,
          topicId: full.id || meta.id,
          uid: `${full.id || meta.id}::${q.id}`
        })),
        specialQuiz: full.specialQuiz || []
      });
    } catch (e) {
      console.warn('Error loading topic file:', meta.file, e);
    }
  }
  appState.remoteTopics = loaded;
  if (appState.activeTopicId !== 'all' && !getAllTopics().some(t => t.id === appState.activeTopicId)) {
    appState.activeTopicId = 'all';
  }
}

/* Data Selectors */
function getAllTopics() {
  const custom = appState.customTopics.map(t => ({
    ...t,
    isRemote: false,
    fields: t.fields && t.fields.length ? t.fields : [DEFAULT_CUSTOM_FIELD],
    vocab: (t.vocab || []).map(v => ({
      ...v,
      topicId: t.id,
      topicName: t.name,
      uid: v.uid || `${t.id}::${v.id}`
    })),
    dialogues: (t.dialogues || []).map(d => ({
      ...d,
      topicId: t.id,
      uid: d.uid || `${t.id}::${d.id}`
    })),
    practice50: (t.practice50 || []).map(q => ({
      ...q,
      topicId: t.id,
      uid: q.uid || `${t.id}::${q.id}`
    })),
    specialQuiz: t.specialQuiz || []
  }));
  return [...appState.remoteTopics, ...custom];
}

function getActiveTopics() {
  const all = getAllTopics();
  if (appState.activeTopicId === 'all') return all;
  const found = all.filter(t => t.id === appState.activeTopicId);
  return found.length ? found : all;
}

function getAllVocab() {
  const topics = getAllTopics();
  const topicMap = Object.fromEntries(topics.map(t => [t.id, t]));
  const base = topics.flatMap(t => t.vocab);
  const extras = appState.customWords.map(w => ({
    ...w,
    topicId: w.topicId || (topics[0]?.id || 'changing-plans'),
    topicName: topicMap[w.topicId]?.name || (topics[0]?.name || 'Chủ đề chung'),
    uid: w.uid || `${w.topicId || 'custom'}::${w.id}`,
    isCustomWord: true
  }));
  return [...extras, ...base];
}

function getScopedVocab() {
  const all = getAllVocab();
  if (appState.activeTopicId === 'all') return all;
  return all.filter(v => v.topicId === appState.activeTopicId);
}

function getScopedFields() {
  const seen = new Map();
  getActiveTopics().forEach(t => {
    (t.fields || []).forEach(f => {
      if (!seen.has(f.id)) seen.set(f.id, f);
    });
  });
  if (!seen.size) seen.set(DEFAULT_CUSTOM_FIELD.id, DEFAULT_CUSTOM_FIELD);
  return Array.from(seen.values());
}

function getFieldMeta(fieldId) {
  const allFields = getAllTopics().flatMap(t => t.fields || []);
  return allFields.find(f => f.id === fieldId) || DEFAULT_CUSTOM_FIELD;
}

function getScopedDialogues() {
  return getActiveTopics().flatMap(t => t.dialogues || []);
}

function getScopedPractice50() {
  return getActiveTopics().flatMap(t => t.practice50 || []);
}

function getScopedSpecialQuiz() {
  return getActiveTopics().flatMap(t => t.specialQuiz || []);
}

function isLearned(uid) {
  return appState.learnedIds.includes(uid);
}

function setLearned(uid, learned) {
  const wasLearned = isLearned(uid);
  if (learned && !wasLearned) {
    appState.learnedIds.push(uid);
    appState.hearts += 2;
  } else if (!learned && wasLearned) {
    appState.learnedIds = appState.learnedIds.filter(x => x !== uid);
  }
  saveLocalState();
}

function addHearts(amount) {
  appState.hearts = Math.max(0, appState.hearts + amount);
  saveLocalState();
}

function addGamePoints(pts) {
  appState.totalGamePoints += pts;
  saveLocalState();
}

/* Toast Notification */
function showToast(msg, tone = 'mint') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const styles = {
    mint: 'bg-[#C8F0DA] text-[#1F6B43]',
    pink: 'bg-[#F9D5DF] text-[#9E3056]',
    sky: 'bg-[#CBE4FA] text-[#1C5B9E]',
    yellow: 'bg-[#FAF0A6] text-[#8A6100]'
  };
  const el = document.createElement('div');
  el.className = `px-4 py-2.5 rounded-2xl border-[1.5px] border-[#34303A] shadow-[0_3px_0_rgba(45,42,50,0.14)] text-xs sm:text-sm font-extrabold animate-pop ${styles[tone] || styles.mint}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2900);
}

/* Web Speech API (UK / US Accent) */
let cachedVoices = [];
function initVoices() {
  if (!('speechSynthesis' in window)) return;
  cachedVoices = window.speechSynthesis.getVoices() || [];
}
if ('speechSynthesis' in window) {
  initVoices();
  window.speechSynthesis.onvoiceschanged = initVoices;
}

function getVoiceForAccent(accent) {
  if (!cachedVoices.length && 'speechSynthesis' in window) {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  }
  return (
    cachedVoices.find(v => v.lang === accent && v.name.includes('Google')) ||
    cachedVoices.find(v => v.lang === accent) ||
    cachedVoices.find(v => v.lang.startsWith(accent.slice(0, 2))) ||
    cachedVoices.find(v => v.lang.startsWith('en')) || null
  );
}

function speakText(text, rate = 0.95, pitch = 1.0, onEnd = null) {
  if (!('speechSynthesis' in window)) {
    showToast('Trình duyệt của bạn không hỗ trợ đọc giọng nói.', 'pink');
    if (onEnd) onEnd();
    return;
  }
  window.speechSynthesis.cancel();
  const clean = String(text || '').replace(/\(.*?\)/g, '').replace(/\+.*$/, '');
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = appState.accent;
  const voice = getVoiceForAccent(appState.accent);
  if (voice) utter.voice = voice;
  utter.rate = rate;
  utter.pitch = pitch;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

/* File Export Utilities */
function downloadCSV(filename, rows) {
  const csvContent = '\uFEFF' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadJSON(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slugifyTopic(str) {
  return String(str || 'topic')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || ('topic-' + Date.now());
}
