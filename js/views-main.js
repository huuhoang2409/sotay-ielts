/* ==========================================================
   VIEWS-MAIN.JS — Navigation, Dashboard, Flashcards & Bank
   ========================================================== */

let activeTab = 'today';
let wotdItem = null;
let quick3Items = [];
let dashTopicsMode = 'fields'; // 'fields' | 'packs'
let fcList = [];
let fcIndex = 0;
let bankViewMode = 'topics'; // 'topics' | 'clusters' | 'table'

/* ----------------------------------------------------------
   NAVIGATION & GLOBAL TOPIC SELECTORS
   ---------------------------------------------------------- */
function renderTopicSelectors() {
  const topics = getAllTopics();
  const totalCount = getAllVocab().length;
  const optionsHtml = `<option value="all">📚 Tất cả chủ đề (${totalCount} từ)</option>` +
    topics.map(t => {
      const count = getAllVocab().filter(v => v.topicId === t.id).length;
      return `<option value="${t.id}">${getIconEmoji(t.icon)} ${t.name} (${count})</option>`;
    }).join('');

  const desktopSel = document.getElementById('global-topic-select');
  const mobileSel = document.getElementById('mobile-topic-select');
  if (desktopSel) {
    desktopSel.innerHTML = optionsHtml;
    desktopSel.value = appState.activeTopicId;
  }
  if (mobileSel) {
    mobileSel.innerHTML = optionsHtml;
    mobileSel.value = appState.activeTopicId;
  }

  // Modal topic select
  const wordTopicSel = document.getElementById('add-word-topic-select');
  if (wordTopicSel) {
    wordTopicSel.innerHTML = topics.map(t =>
      `<option value="${t.id}">${getIconEmoji(t.icon)} ${t.name}</option>`
    ).join('');
    if (appState.activeTopicId !== 'all') wordTopicSel.value = appState.activeTopicId;
  }

  populateFieldSelects();
}

function populateFieldSelects() {
  const fields = getScopedFields();
  const opts = fields.map(f => `<option value="${f.id}">${getIconEmoji(f.icon)} ${f.name}</option>`).join('');
  const fcSel = document.getElementById('fc-filter-field');
  const bankSel = document.getElementById('bank-filter-field');
  const quizSel = document.getElementById('quiz-filter-field');
  const modalFieldSel = document.getElementById('add-word-field-select');

  if (fcSel) fcSel.innerHTML = `<option value="all">Tất cả nhánh từ (${fields.length})</option>${opts}`;
  if (bankSel) bankSel.innerHTML = `<option value="all">Tất cả nhánh từ</option>${opts}`;
  if (quizSel) quizSel.innerHTML = `<option value="all">Tất cả nhánh từ</option>${opts}`;
  if (modalFieldSel) modalFieldSel.innerHTML = opts;
}

function setActiveTopic(topicId) {
  appState.activeTopicId = topicId;
  saveLocalState();
  renderTopicSelectors();
  wotdItem = null;
  quick3Items = [];
  fcIndex = 0;
  applyFlashcardFilters();
  refreshCurrentView();
}

function switchTab(tabId) {
  if (typeof stopDialogue === 'function') stopDialogue();
  activeTab = tabId;

  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`tab-${tabId}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.top-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.bottom-tab-btn').forEach(btn => {
    const isAct = btn.dataset.tab === tabId;
    btn.classList.toggle('active', isAct);
    btn.classList.toggle('text-[#2D2A32]', isAct);
    btn.classList.toggle('text-[#6D6875]', !isAct);
  });

  refreshCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function refreshCurrentView() {
  renderHeaderStats();
  if (activeTab === 'today') renderDashboard();
  if (activeTab === 'flashcards') renderFlashcard();
  if (activeTab === 'bank') renderBank();
  if (activeTab === 'practice' && typeof refreshPracticeTab === 'function') refreshPracticeTab();
  if (activeTab === 'listening' && typeof refreshListeningTab === 'function') refreshListeningTab();
}

function renderHeaderStats() {
  document.getElementById('header-username').textContent = appState.userName;
  const activeTopic = getAllTopics().find(t => t.id === appState.activeTopicId);
  document.getElementById('header-subtitle').textContent = activeTopic
    ? `${activeTopic.name} • ${activeTopic.level || 'IELTS'}`
    : `${getAllTopics().length} chủ đề • Sổ tay từ vựng IELTS`;
  document.getElementById('header-hearts').textContent = appState.hearts;
  document.getElementById('mobile-hearts').textContent = appState.hearts;
  document.getElementById('header-streak').textContent = appState.streak;
}

/* ----------------------------------------------------------
   TAB 1: DASHBOARD (HÔM NAY — PASTEL BENTO)
   ---------------------------------------------------------- */
function renderWallCalendar() {
  const now = new Date();
  const weekdays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  document.getElementById('cal-month').textContent = `THÁNG ${now.getMonth() + 1}`;
  document.getElementById('cal-day').textContent = now.getDate();
  document.getElementById('cal-weekday').textContent = weekdays[now.getDay()];

  const daySeed = Math.floor(now.getTime() / 86400000);
  const quote = DAILY_QUOTES[daySeed % DAILY_QUOTES.length];
  document.getElementById('cal-quote-en').textContent = quote.en;
  document.getElementById('cal-quote-vi').textContent = quote.vi;
}

function pickWotd(forceRandom = false) {
  const vocab = getScopedVocab();
  if (!vocab.length) {
    wotdItem = null;
    return;
  }
  if (forceRandom) {
    wotdItem = vocab[Math.floor(Math.random() * vocab.length)];
  } else {
    const dayIdx = Math.floor(Date.now() / 86400000) % vocab.length;
    wotdItem = vocab[dayIdx];
  }
}

function renderWotd() {
  if (!wotdItem) pickWotd(false);
  if (!wotdItem) {
    document.getElementById('wotd-term').textContent = 'Chưa có từ';
    document.getElementById('wotd-ipa').textContent = '';
    document.getElementById('wotd-vi').textContent = 'Hãy thêm từ mới vào chủ đề này!';
    document.getElementById('wotd-example').textContent = '';
    document.getElementById('wotd-example-vi').textContent = '';
    return;
  }
  const fMeta = getFieldMeta(wotdItem.field);
  document.getElementById('wotd-field').textContent = `${getIconEmoji(fMeta.icon)} ${fMeta.name}`;
  document.getElementById('wotd-pos').textContent = wotdItem.pos || (wotdItem.type === 'collocation' ? 'collocation' : 'word');
  document.getElementById('wotd-term').textContent = wotdItem.term;
  document.getElementById('wotd-ipa').textContent = wotdItem.ipa || '';
  document.getElementById('wotd-vi').textContent = wotdItem.vi;
  document.getElementById('wotd-example').textContent = wotdItem.example || '';
  document.getElementById('wotd-example-vi').textContent = wotdItem.exampleVi || '';
}

function pickQuick3() {
  const vocab = getScopedVocab();
  const unlearned = vocab.filter(v => !isLearned(v.uid));
  const pool = unlearned.length >= 3 ? unlearned : vocab;
  quick3Items = pool.slice().sort(() => Math.random() - 0.5).slice(0, 3);
}

function renderQuick3() {
  if (!quick3Items.length) pickQuick3();
  const grid = document.getElementById('quick3-grid');
  if (!quick3Items.length) {
    grid.innerHTML = `<div class="col-span-3 text-center text-xs text-[#6D6875] py-4">Chưa có từ vựng trong chủ đề này.</div>`;
    return;
  }
  grid.innerHTML = quick3Items.map((item, idx) => `
    <div class="mini-flip-wrap" data-q3-idx="${idx}">
      <div class="mini-flip-inner">
        <div class="mini-flip-face mini-card--${idx}">
          <div class="font-display font-extrabold text-xs sm:text-sm text-[#2D2A32] leading-tight break-words line-clamp-2">${item.term}</div>
          <div class="text-[10px] font-semibold text-[#6D6875] mt-0.5 truncate max-w-full">${item.ipa || ''}</div>
          <div class="mt-2 text-[9px] font-bold text-[#2D2A32]/65">chạm để xem nghĩa</div>
        </div>
        <div class="mini-flip-face mini-flip-back">
          <div class="font-display font-extrabold text-xs text-[#1F6B43] leading-snug line-clamp-2">${item.vi}</div>
          <div class="mt-2 flex items-center gap-1.5">
            <button type="button" data-q3-speak="${idx}" class="px-2 py-0.5 rounded-lg bg-[#E8F4FE] border border-[#34303A] text-[10px] font-bold" title="Nghe">🔊</button>
            <button type="button" data-q3-done="${idx}" class="px-2 py-0.5 rounded-lg bg-[#C8F0DA] border border-[#34303A] text-[10px] font-bold text-[#1F6B43]" title="Đánh dấu thuộc">✓</button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.mini-flip-wrap').forEach(wrap => {
    wrap.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      wrap.querySelector('.mini-flip-inner').classList.toggle('is-flipped');
    });
  });

  grid.querySelectorAll('[data-q3-speak]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = quick3Items[Number(btn.dataset.q3Speak)];
      if (item) speakText(item.term, 0.95);
    });
  });

  grid.querySelectorAll('[data-q3-done]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = quick3Items[Number(btn.dataset.q3Done)];
      if (!item) return;
      setLearned(item.uid, true);
      showToast(`Đã thuộc "${item.term}"! +2 ♡`, 'mint');
      pickQuick3();
      renderDashboard();
    });
  });
}

function renderDashboardTopics() {
  const container = document.getElementById('dash-topics-list');
  const btnFields = document.getElementById('dash-topics-mode-fields');
  const btnPacks = document.getElementById('dash-topics-mode-packs');

  btnFields.className = `px-2 py-0.5 rounded-lg transition ${dashTopicsMode === 'fields' ? 'bg-[#FFFDF8] text-[#2D2A32] font-extrabold shadow-xs' : 'text-[#6D6875] font-bold'}`;
  btnPacks.className = `px-2 py-0.5 rounded-lg transition ${dashTopicsMode === 'packs' ? 'bg-[#FFFDF8] text-[#2D2A32] font-extrabold shadow-xs' : 'text-[#6D6875] font-bold'}`;

  if (dashTopicsMode === 'packs') {
    const topics = getAllTopics();
    const allVocab = getAllVocab();
    container.innerHTML = topics.map(t => {
      const items = allVocab.filter(v => v.topicId === t.id);
      const learned = items.filter(v => isLearned(v.uid)).length;
      const pct = items.length ? Math.round((learned / items.length) * 100) : 0;
      const isSelected = appState.activeTopicId === t.id;
      return `
        <button type="button" data-select-topic="${t.id}" class="w-full flex items-center gap-3 p-2.5 rounded-xl border transition text-left ${isSelected ? 'bg-[#FEF9DA] border-[#34303A]' : 'bg-[#FFFDF8] border-transparent hover:border-[#DDD4C5] hover:bg-[#FBF8F1]'}">
          <span class="w-8 h-8 rounded-xl border border-[#34303A] flex items-center justify-center text-sm shrink-0" style="background:${t.color || '#D9D5F7'}">${getIconEmoji(t.icon)}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="font-display font-extrabold text-xs sm:text-sm text-[#2D2A32] truncate">${t.name}</span>
              <span class="text-[11px] font-extrabold text-[#6D6875] shrink-0">${learned}/${items.length}</span>
            </div>
            <div class="topic-bar-track">
              <div class="topic-bar-fill" style="width:${pct}%; background:${t.accent || '#5B47B8'}"></div>
            </div>
          </div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('[data-select-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        setActiveTopic(btn.dataset.selectTopic);
        showToast('Đã chuyển chủ đề học!', 'sky');
      });
    });
  } else {
    const vocab = getScopedVocab();
    const fields = getScopedFields();
    container.innerHTML = fields.map(f => {
      const items = vocab.filter(v => v.field === f.id);
      const learned = items.filter(v => isLearned(v.uid)).length;
      const pct = items.length ? Math.round((learned / items.length) * 100) : 0;
      return `
        <button type="button" data-jump-field="${f.id}" class="w-full flex items-center gap-2.5 py-1.5 px-2 rounded-xl hover:bg-[#FBF8F1] transition text-left group">
          <span class="w-7 h-7 rounded-lg border border-[#34303A] flex items-center justify-center text-xs shrink-0" style="background:${f.bg}">${getIconEmoji(f.icon)}</span>
          <span class="text-xs font-extrabold text-[#2D2A32] w-32 sm:w-36 truncate group-hover:text-[#4F3DA8]">${f.name}</span>
          <div class="flex-1 topic-bar-track">
            <div class="topic-bar-fill" style="width:${pct}%; background:${f.text}"></div>
          </div>
          <span class="text-[11px] font-extrabold text-[#6D6875] w-11 text-right shrink-0">${learned}/${items.length}</span>
        </button>
      `;
    }).join('');

    container.querySelectorAll('[data-jump-field]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('fc-filter-field').value = btn.dataset.jumpField;
        document.getElementById('fc-filter-type').value = 'all';
        document.getElementById('fc-filter-status').value = 'all';
        fcIndex = 0;
        applyFlashcardFilters();
        switchTab('flashcards');
      });
    });
  }
}

function renderDashboard() {
  renderHeaderStats();
  renderWallCalendar();

  const vocab = getScopedVocab();
  const learnedCount = vocab.filter(v => isLearned(v.uid)).length;
  const unlearnedCount = Math.max(0, vocab.length - learnedCount);
  const pct = vocab.length ? Math.round((learnedCount / vocab.length) * 100) : 0;

  const dialogues = getScopedDialogues();
  const listenDone = dialogues.filter(d => appState.completedDialogues.includes(d.uid)).length;
  const p50 = getScopedPractice50();
  const p50Correct = p50.filter(q => appState.practice50Results[q.uid] === 'correct').length;

  // Goal card + 10 beads
  document.getElementById('dash-goal-title').textContent = appState.goalTitle;
  document.getElementById('dash-mastery-pct').textContent = `${pct}%`;
  document.getElementById('dash-progress-summary').textContent = `Đã thuộc ${learnedCount} / ${vocab.length} từ`;
  document.getElementById('dash-extra-summary').textContent = `🎧 ${listenDone}/${dialogues.length} • 📝 ${p50Correct}/${p50.length}`;

  const fullBeads = Math.floor(pct / 10);
  const hasPartial = pct % 10 >= 4 && fullBeads < 10;
  document.getElementById('dash-goal-beads').innerHTML = Array.from({ length: 10 }, (_, i) => {
    const cls = i < fullBeads ? 'filled' : (i === fullBeads && hasPartial ? 'partial' : '');
    return `<span class="goal-bead ${cls}" title="${(i + 1) * 10}%"></span>`;
  }).join('');

  // 3 Sticky Stat Cards
  const reviewCount = vocab.filter(v => !isLearned(v.uid)).length;
  document.getElementById('stat-review-num').textContent = Math.min(reviewCount, 20);
  document.getElementById('stat-new-num').textContent = unlearnedCount;
  document.getElementById('stat-game-num').textContent = appState.totalGamePoints;
  document.getElementById('dash-topic-count-badge').textContent = `${getAllTopics().length} chủ đề`;

  // Checklist
  const doneTasks = appState.checklist.filter(c => c.done).length;
  document.getElementById('checklist-fraction').textContent = `${doneTasks}/${appState.checklist.length}`;
  const clEl = document.getElementById('daily-checklist');
  clEl.innerHTML = appState.checklist.map(item => `
    <label class="flex items-center gap-2.5 py-2.5 cursor-pointer group">
      <input type="checkbox" data-check-id="${item.id}" ${item.done ? 'checked' : ''} class="cute-checkbox" />
      <span class="w-7 h-7 rounded-lg border border-[#34303A] flex items-center justify-center text-xs shrink-0" style="background:${item.bg || '#FEF9DA'}">${item.icon || '✓'}</span>
      <span class="flex-1 text-xs sm:text-sm font-bold ${item.done ? 'line-through text-[#6D6875]' : 'text-[#2D2A32]'}">${item.text}</span>
      <span class="text-[11px] font-extrabold ${item.done ? 'text-[#1F6B43]' : 'text-[#9E3056]'} shrink-0">+${item.reward || 5} ♡</span>
    </label>
  `).join('');

  clEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const task = appState.checklist.find(c => c.id === cb.dataset.checkId);
      if (!task) return;
      const wasDone = task.done;
      task.done = cb.checked;
      if (task.done && !wasDone) {
        addHearts(task.reward || 5);
        showToast(`Hoàn thành nhiệm vụ! +${task.reward || 5} ♡`, 'mint');
      } else if (!task.done && wasDone) {
        addHearts(-(task.reward || 5));
      }
      saveLocalState();
      renderDashboard();
    });
  });

  renderWotd();
  renderQuick3();
  renderDashboardTopics();
}

/* ----------------------------------------------------------
   TAB 2: FLASHCARDS 3D
   ---------------------------------------------------------- */
function applyFlashcardFilters() {
  const type = document.getElementById('fc-filter-type').value;
  const field = document.getElementById('fc-filter-field').value;
  const status = document.getElementById('fc-filter-status').value;

  fcList = getScopedVocab().filter(item => {
    if (type !== 'all' && item.type !== type) return false;
    if (field !== 'all' && item.field !== field) return false;
    if (status === 'learned' && !isLearned(item.uid)) return false;
    if (status === 'learning' && isLearned(item.uid)) return false;
    return true;
  });
  if (fcIndex >= fcList.length) fcIndex = 0;
  if (activeTab === 'flashcards') renderFlashcard();
}

function renderFlashcard() {
  const empty = document.getElementById('fc-empty-state');
  const stage = document.getElementById('fc-stage');
  if (!fcList.length) {
    empty.classList.remove('hidden');
    stage.classList.add('hidden');
    return;
  }
  empty.classList.add('hidden');
  stage.classList.remove('hidden');

  const cardInner = document.getElementById('fc-card-inner');
  cardInner.classList.remove('is-flipped');

  const item = fcList[fcIndex];
  const fMeta = getFieldMeta(item.field);
  const learned = isLearned(item.uid);

  document.getElementById('fc-counter').textContent = `${fcIndex + 1} / ${fcList.length}`;
  document.getElementById('fc-topic-chip').textContent = item.topicName || 'IELTS';

  const statusBadge = document.getElementById('fc-learned-badge');
  statusBadge.textContent = learned ? '✓ Đã thuộc' : '📌 Đang học';
  statusBadge.className = `px-3 py-0.5 rounded-full border border-[#34303A] text-xs font-extrabold ${learned ? 'bg-[#C8F0DA] text-[#1F6B43]' : 'bg-[#FAF0A6] text-[#8A6100]'}`;

  const typeBadge = document.getElementById('fc-type-badge');
  typeBadge.textContent = item.type === 'collocation' ? '🔗 Collocation' : '🔑 Key Word';
  typeBadge.className = `px-2.5 py-1 rounded-full border border-[#34303A] text-xs font-extrabold ${item.type === 'collocation' ? 'bg-[#D9D5F7] text-[#4F3DA8]' : 'bg-[#CBE4FA] text-[#1C5B9E]'}`;

  document.getElementById('fc-field-badge').textContent = `${getIconEmoji(fMeta.icon)} ${fMeta.name}`;
  document.getElementById('fc-day-badge').textContent = item.day || '';

  const artBox = document.getElementById('fc-art-container');
  if (appState.customImages[item.uid]) {
    artBox.innerHTML = `<img src="${appState.customImages[item.uid]}" alt="${item.term}" class="w-full h-full object-cover" />`;
  } else {
    artBox.innerHTML = renderCardArt(item.art);
  }

  document.getElementById('fc-term').textContent = item.term;
  document.getElementById('fc-pos-ipa').textContent = `${item.pos || ''} ${item.ipa ? '• ' + item.ipa : ''}`.trim();

  document.getElementById('fc-vi').textContent = item.vi;
  document.getElementById('fc-related-chips').innerHTML = (item.related || []).length
    ? item.related.map(r => `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FBF8F1] border border-[#34303A] text-[#2D2A32]">${r}</span>`).join('')
    : `<span class="text-xs text-[#6D6875]">—</span>`;
  document.getElementById('fc-example').textContent = item.example || 'Chưa có câu ví dụ.';
  document.getElementById('fc-example-vi').textContent = item.exampleVi || '';
  document.getElementById('fc-tip').textContent = item.tip || 'Ghi nhớ từ trong ngữ cảnh câu thực tế để dùng tự nhiên hơn.';

  if (document.getElementById('fc-autospeak').checked && activeTab === 'flashcards') {
    speakText(item.term, 0.95);
  }
}

/* ----------------------------------------------------------
   TAB 5: KHO TỪ & QUẢN LÝ CHỦ ĐỀ
   ---------------------------------------------------------- */
function renderBank() {
  const topicsEl = document.getElementById('bank-topics-container');
  const clustersEl = document.getElementById('bank-clusters-container');
  const tableEl = document.getElementById('bank-table-container');

  topicsEl.classList.toggle('hidden', bankViewMode !== 'topics');
  clustersEl.classList.toggle('hidden', bankViewMode !== 'clusters');
  tableEl.classList.toggle('hidden', bankViewMode !== 'table');

  ['topics', 'clusters', 'table'].forEach(m => {
    const btn = document.getElementById(`bank-view-${m}`);
    const act = m === bankViewMode;
    btn.className = `px-3 py-1.5 rounded-xl text-xs sm:text-sm transition ${act ? 'font-extrabold bg-[#FAF0A6] border border-[#34303A] text-[#2D2A32]' : 'font-bold text-[#6D6875] hover:text-[#2D2A32]'}`;
  });

  if (bankViewMode === 'topics') renderBankTopics();
  if (bankViewMode === 'clusters') renderBankClusters();
  if (bankViewMode === 'table') renderBankTable();
}

function renderBankTopics() {
  const grid = document.getElementById('bank-topics-grid');
  const topics = getAllTopics();
  const allVocab = getAllVocab();

  grid.innerHTML = topics.map(t => {
    const items = allVocab.filter(v => v.topicId === t.id);
    const learned = items.filter(v => isLearned(v.uid)).length;
    const pct = items.length ? Math.round((learned / items.length) * 100) : 0;
    const isAct = appState.activeTopicId === t.id;
    return `
      <div class="paper-card p-5 flex flex-col justify-between space-y-4 ${isAct ? 'ring-2 ring-[#2D2A32]' : ''}">
        <div class="space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="w-11 h-11 rounded-2xl border-[1.5px] border-[#34303A] flex items-center justify-center text-xl shrink-0" style="background:${t.color || '#D9D5F7'}">${getIconEmoji(t.icon)}</div>
            <div class="flex items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full bg-[#FBF8F1] border border-[#34303A] text-[10px] font-extrabold text-[#2D2A32]">${t.level || 'IELTS'}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${t.isRemote ? 'bg-[#E5F9EE] text-[#1F6B43]' : 'bg-[#FEF9DA] text-[#8A6100]'}">${t.isRemote ? '☁️ Online' : '✏️ Tự tạo'}</span>
            </div>
          </div>
          <div>
            <h3 class="font-display font-black text-lg text-[#2D2A32]">${t.name}</h3>
            <p class="text-xs text-[#6D6875] font-medium mt-0.5">${t.subtitle || 'Bộ từ vựng tự học IELTS'}</p>
          </div>
          <div class="space-y-1">
            <div class="flex justify-between text-xs font-extrabold">
              <span class="text-[#2D2A32]">${items.length} từ • ${(t.dialogues || []).length} bài nghe</span>
              <span class="text-[#1F6B43]">${pct}%</span>
            </div>
            <div class="topic-bar-track">
              <div class="topic-bar-fill" style="width:${pct}%; background:${t.accent || '#5B47B8'}"></div>
            </div>
          </div>
        </div>

        <div class="pt-2 dashed-divider border-t border-b-0 flex flex-wrap items-center gap-2">
          <button type="button" data-study-topic="${t.id}" class="btn-ink btn-ink--mint px-3 py-1.5 text-xs flex-1">Học chủ đề này →</button>
          <button type="button" data-export-topic="${t.id}" class="btn-ink px-2.5 py-1.5 text-xs" title="Xuất file JSON chủ đề">⬇ JSON</button>
          ${!t.isRemote ? `<button type="button" data-delete-topic="${t.id}" class="btn-ink btn-ink--pink px-2.5 py-1.5 text-xs" title="Xóa chủ đề tự tạo">🗑</button>` : ''}
        </div>
      </div>
    `;
  }).join('') + `
    <button type="button" id="card-add-new-topic" class="paper-card-soft border-dashed border-2 border-[#BEB3A1] hover:border-[#34303A] hover:bg-[#FEF9DA]/50 p-6 flex flex-col items-center justify-center text-center gap-2 transition cursor-pointer min-h-[210px]">
      <div class="w-12 h-12 rounded-2xl bg-[#FAF0A6] border-[1.5px] border-[#34303A] flex items-center justify-center text-2xl font-black">+</div>
      <div class="font-display font-extrabold text-base text-[#2D2A32]">Thêm chủ đề mới</div>
      <p class="text-xs text-[#6D6875] max-w-[220px]">Tạo bộ từ mới ngay trên web hoặc nạp file CSV / JSON từ tài liệu học của bạn.</p>
    </button>
  `;

  grid.querySelectorAll('[data-study-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      setActiveTopic(btn.dataset.studyTopic);
      switchTab('flashcards');
    });
  });

  grid.querySelectorAll('[data-export-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = topics.find(x => x.id === btn.dataset.exportTopic);
      if (!t) return;
      const items = allVocab.filter(v => v.topicId === t.id).map(({ uid, topicId, topicName, isCustomWord, ...rest }) => rest);
      downloadJSON(`${t.id}.json`, {
        id: t.id, name: t.name, subtitle: t.subtitle, level: t.level,
        icon: t.icon, color: t.color, accent: t.accent,
        fields: t.fields, vocab: items, dialogues: t.dialogues || [], practice50: t.practice50 || []
      });
      showToast(`Đã xuất file ${t.id}.json!`, 'sky');
    });
  });

  grid.querySelectorAll('[data-delete-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteTopic;
      appState.customTopics = appState.customTopics.filter(t => t.id !== id);
      appState.customWords = appState.customWords.filter(w => w.topicId !== id);
      if (appState.activeTopicId === id) appState.activeTopicId = 'all';
      saveLocalState();
      renderTopicSelectors();
      renderBank();
      showToast('Đã xóa chủ đề tự tạo.', 'pink');
    });
  });

  const addCardBtn = document.getElementById('card-add-new-topic');
  if (addCardBtn) addCardBtn.addEventListener('click', () => document.getElementById('add-topic-modal').classList.remove('hidden'));
}

function renderBankClusters() {
  const clustersEl = document.getElementById('bank-clusters-container');
  const vocab = getScopedVocab();
  const fields = getScopedFields();

  clustersEl.innerHTML = fields.map(f => {
    const items = vocab.filter(v => v.field === f.id);
    if (!items.length) return '';
    const keywords = items.filter(v => v.type !== 'collocation');
    const collocs = items.filter(v => v.type === 'collocation');
    return `
      <details class="paper-card overflow-hidden" open>
        <summary class="p-4 cursor-pointer flex items-center justify-between gap-3 select-none border-b border-[#34303A]/15" style="background:${f.bg}">
          <div class="flex items-center gap-3">
            <span class="w-9 h-9 rounded-xl bg-white border border-[#34303A] flex items-center justify-center text-lg">${getIconEmoji(f.icon)}</span>
            <div>
              <h3 class="font-display font-extrabold text-base text-[#2D2A32]">${f.name}</h3>
              <p class="text-xs font-bold" style="color:${f.text}">${keywords.length} Key Words • ${collocs.length} Collocations</p>
            </div>
          </div>
          <span class="text-xs font-bold text-[#6D6875]">Thu gọn / Mở ▾</span>
        </summary>
        <div class="p-4 space-y-4 bg-[#FFFDF8]">
          ${keywords.length ? `
            <div>
              <div class="text-xs font-extrabold uppercase tracking-wider text-[#1C5B9E] mb-2">🔑 Key Words</div>
              <div class="flex flex-wrap gap-2">
                ${keywords.map(k => `
                  <button type="button" data-bank-item="${k.uid}" class="px-3 py-1.5 rounded-xl border-[1.5px] text-left transition hover:-translate-y-0.5 flex items-center gap-1.5 ${isLearned(k.uid) ? 'bg-[#E5F9EE] border-[#34303A]' : 'bg-[#FBF8F1] border-[#DDD4C5] hover:border-[#34303A]'}">
                    <span class="text-xs sm:text-sm font-extrabold text-[#2D2A32]">${k.term}</span>
                    <span class="text-[11px] text-[#6D6875]">(${k.vi})</span>
                    ${isLearned(k.uid) ? '<span class="text-[#1F6B43] text-xs font-black">✓</span>' : ''}
                  </button>
                `).join('')}
              </div>
            </div>` : ''}
          ${collocs.length ? `
            <div>
              <div class="text-xs font-extrabold uppercase tracking-wider text-[#4F3DA8] mb-2">🔗 Collocations</div>
              <div class="flex flex-wrap gap-2">
                ${collocs.map(c => `
                  <button type="button" data-bank-item="${c.uid}" class="px-3 py-1.5 rounded-xl border-[1.5px] text-left transition hover:-translate-y-0.5 flex items-center gap-1.5 ${isLearned(c.uid) ? 'bg-[#E5F9EE] border-[#34303A]' : 'bg-[#EFEFFD] border-[#C5BCF7] hover:border-[#34303A]'}">
                    <span class="text-xs sm:text-sm font-extrabold text-[#2D2A32]">${c.term}</span>
                    <span class="text-[11px] text-[#6D6875]">(${c.vi})</span>
                    ${isLearned(c.uid) ? '<span class="text-[#1F6B43] text-xs font-black">✓</span>' : ''}
                  </button>
                `).join('')}
              </div>
            </div>` : ''}
        </div>
      </details>
    `;
  }).join('') || `<div class="paper-card p-8 text-center text-sm text-[#6D6875]">Chưa có từ vựng nào trong bộ lọc này.</div>`;

  clustersEl.querySelectorAll('[data-bank-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = getAllVocab().find(v => v.uid === btn.dataset.bankItem);
      if (!item) return;
      speakText(item.term, 0.95);
      showToast(`${item.term} ${item.ipa || ''}: ${item.vi}`, 'sky');
    });
  });
}

function renderBankTable() {
  const q = document.getElementById('bank-search').value.trim().toLowerCase();
  const type = document.getElementById('bank-filter-type').value;
  const field = document.getElementById('bank-filter-field').value;
  const status = document.getElementById('bank-filter-status').value;

  const scoped = getScopedVocab();
  const filtered = scoped.filter(v => {
    if (type !== 'all' && v.type !== type) return false;
    if (field !== 'all' && v.field !== field) return false;
    if (status === 'learned' && !isLearned(v.uid)) return false;
    if (status === 'learning' && isLearned(v.uid)) return false;
    if (q && !v.term.toLowerCase().includes(q) && !v.vi.toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('bank-table-body');
  tbody.innerHTML = filtered.map(v => {
    const fMeta = getFieldMeta(v.field);
    const learned = isLearned(v.uid);
    return `
      <tr class="hover:bg-[#FEF9DA]/40 transition">
        <td class="py-3 px-4">
          <div class="font-extrabold text-[#2D2A32]">${v.term}</div>
          <div class="text-xs text-[#6D6875]">${v.pos || ''} ${v.ipa ? '• ' + v.ipa : ''}</div>
        </td>
        <td class="py-3 px-4 font-bold text-[#1F6B43]">${v.vi}</td>
        <td class="py-3 px-4 hidden md:table-cell">
          <span class="px-2.5 py-1 rounded-full border border-[#34303A]/30 text-xs font-bold inline-block" style="background:${fMeta.bg}; color:${fMeta.text}">${getIconEmoji(fMeta.icon)} ${fMeta.name}</span>
        </td>
        <td class="py-3 px-4 hidden lg:table-cell text-xs text-[#6D6875] max-w-xs">${v.tip || ''}</td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <button type="button" data-speak-uid="${v.uid}" class="btn-ink btn-ink--sky px-2.5 py-1 text-xs mr-1" title="Nghe phát âm">🔊</button>
          <button type="button" data-toggle-uid="${v.uid}" class="btn-ink px-2.5 py-1 text-xs ${learned ? 'btn-ink--mint' : ''}">
            ${learned ? '✓ Thuộc' : 'Đang học'}
          </button>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('bank-table-count').textContent = `Hiển thị ${filtered.length} / ${scoped.length} mục`;

  tbody.querySelectorAll('[data-speak-uid]').forEach(b => {
    b.addEventListener('click', () => {
      const item = getAllVocab().find(v => v.uid === b.dataset.speakUid);
      if (item) speakText(item.term, 0.95);
    });
  });

  tbody.querySelectorAll('[data-toggle-uid]').forEach(b => {
    b.addEventListener('click', () => {
      const uid = b.dataset.toggleUid;
      setLearned(uid, !isLearned(uid));
      renderHeaderStats();
      renderBankTable();
    });
  });
}
