/* ==========================================================
   VIEWS-PRACTICE.JS — Mini-Games, 50Q Practice, Listening & Boot
   ========================================================== */

/* ----------------------------------------------------------
   TAB 3: LUYỆN (QUIZ, MATCHING, AUDIO QUIZ, PRACTICE 50)
   ---------------------------------------------------------- */
let activePracticeMode = 'quiz';
let quizScore = 0;
let quizStreak = 0;
let currentQuizItem = null;
let quizAnswered = false;

let matchPairs = [];
let selectedLeft = null;
let selectedRight = null;
let matchedCount = 0;
let matchMoves = 0;
let matchSeconds = 0;
let matchTimerInterval = null;

let audioQuizScore = 0;
let audioQuizStreak = 0;
let currentAudioQuiz = null;
let audioQuizAnswered = false;

let p50Filter = 'all';
let p50FilteredIndices = [];
let p50Pos = 0;
let p50ResetConfirm = false;
let p50ResetTimer = null;

const P50_CAT_META = {
  grammar: { label: '📘 Ngữ pháp & Thì', cls: 'bg-[#E8F4FE] text-[#1C5B9E]' },
  preposition: { label: '🎯 Giới từ & Bẫy', cls: 'bg-[#EFEFFD] text-[#4F3DA8]' },
  collocation: { label: '🔗 Từ vựng & Collocation', cls: 'bg-[#E5F9EE] text-[#1F6B43]' }
};

function refreshPracticeTab() {
  const p50CountEl = document.getElementById('p50-mode-count');
  if (p50CountEl) p50CountEl.textContent = getScopedPractice50().length;
  document.getElementById('quiz-highscore').textContent = appState.quizHighScore;

  if (activePracticeMode === 'quiz') nextQuizQuestion();
  if (activePracticeMode === 'match') startMatchGame();
  if (activePracticeMode === 'audio') nextAudioQuizQuestion();
  if (activePracticeMode === 'practice50') {
    updateP50FilteredList();
    renderP50Question();
  }
}

function setGameMode(mode) {
  activePracticeMode = mode;
  ['quiz', 'match', 'audio', 'practice50'].forEach(m => {
    document.getElementById(`game-${m}-panel`).classList.toggle('hidden', m !== mode);
    const btn = document.getElementById(`game-mode-${m}`);
    const extra = m === 'practice50' ? ' flex items-center gap-1.5' : '';
    btn.className = `px-3.5 py-2 rounded-xl text-xs sm:text-sm transition${extra} ${
      m === mode
        ? 'font-extrabold bg-[#FAF0A6] border border-[#34303A] text-[#2D2A32]'
        : 'font-bold text-[#6D6875] hover:text-[#2D2A32]'
    }`;
  });
  refreshPracticeTab();
}

function nextQuizQuestion() {
  quizAnswered = false;
  document.getElementById('quiz-feedback').classList.add('hidden');
  document.getElementById('quiz-highscore').textContent = appState.quizHighScore;

  const scope = document.getElementById('quiz-filter-scope').value;
  const field = document.getElementById('quiz-filter-field').value;
  const specialBank = getScopedSpecialQuiz();

  if (scope === 'all' && field === 'all' && specialBank.length && Math.random() < 0.32) {
    const sp = specialBank[Math.floor(Math.random() * specialBank.length)];
    currentQuizItem = { ...sp, isSpecial: true };
    document.getElementById('quiz-q-badge').textContent = '💡 Collocation / Paraphrase IELTS';
    document.getElementById('quiz-question').textContent = sp.q;
    document.getElementById('quiz-sub').textContent = sp.sub;
    renderQuizOptions(sp.options.slice().sort(() => Math.random() - 0.5), sp.correct, sp.tip);
    return;
  }

  const scoped = getScopedVocab();
  const fallbackPool = getAllVocab();
  let pool = scoped.filter(v => {
    if (scope !== 'all' && v.type !== scope) return false;
    if (field !== 'all' && v.field !== field) return false;
    return true;
  });
  if (!pool.length) pool = scoped.length ? scoped : fallbackPool;
  if (!pool.length) return;

  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractorSource = fallbackPool.filter(v => v.uid !== target.uid && v.vi !== target.vi);
  const distractors = distractorSource.sort(() => Math.random() - 0.5).slice(0, 3).map(v => v.vi);

  currentQuizItem = { term: target.term, speak: target.term, correct: target.vi, tip: target.tip || target.example || 'Ghi nhớ từ trong câu ví dụ.' };
  document.getElementById('quiz-q-badge').textContent = target.type === 'collocation' ? '🔗 Chọn nghĩa Collocation' : '🔑 Chọn nghĩa Key Word';
  document.getElementById('quiz-question').textContent = `"${target.term}" có nghĩa là gì?`;
  document.getElementById('quiz-sub').textContent = `${target.pos || ''} ${target.ipa ? '• ' + target.ipa : ''}`.trim();
  renderQuizOptions([target.vi, ...distractors].sort(() => Math.random() - 0.5), target.vi, currentQuizItem.tip);
}

function renderQuizOptions(options, correct, tip) {
  const box = document.getElementById('quiz-options');
  box.innerHTML = options.map(opt => `
    <button type="button" data-opt="${opt.replace(/"/g, '&quot;')}" class="quiz-opt-btn p-4 rounded-2xl bg-[#FFFDF8] border-[1.5px] border-[#34303A] shadow-[0_2px_0_rgba(45,42,50,0.08)] hover:bg-[#FEF9DA] text-left text-sm font-bold text-[#2D2A32] transition cursor-pointer">
      ${opt}
    </button>
  `).join('');

  box.querySelectorAll('.quiz-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (quizAnswered) return;
      quizAnswered = true;
      const chosen = btn.dataset.opt;
      const isRight = chosen === correct;
      const fb = document.getElementById('quiz-feedback');
      const fbTitle = document.getElementById('quiz-feedback-title');

      box.querySelectorAll('.quiz-opt-btn').forEach(b => {
        if (b.dataset.opt === correct) {
          b.className = 'quiz-opt-btn p-4 rounded-2xl bg-[#C8F0DA] border-2 border-[#34303A] text-left text-sm font-extrabold text-[#1F6B43]';
        } else if (b === btn && !isRight) {
          b.className = 'quiz-opt-btn p-4 rounded-2xl bg-[#F9D5DF] border-2 border-[#34303A] text-left text-sm font-bold text-[#9E3056] animate-shake';
        }
      });

      if (isRight) {
        quizScore += 10;
        quizStreak += 1;
        addGamePoints(10);
        addHearts(1);
        if (quizScore > appState.quizHighScore) {
          appState.quizHighScore = quizScore;
          saveLocalState();
        }
        fb.className = 'rounded-2xl p-4 space-y-2 animate-pop bg-[#E5F9EE] border-[1.5px] border-[#34303A]';
        fbTitle.textContent = '🎉 Chính xác! +10 điểm · +1 ♡';
        fbTitle.className = 'font-display font-extrabold text-base text-[#1F6B43]';
      } else {
        quizStreak = 0;
        fb.className = 'rounded-2xl p-4 space-y-2 animate-pop bg-[#FCEAF0] border-[1.5px] border-[#34303A]';
        fbTitle.textContent = `❌ Chưa đúng rồi! Đáp án là: "${correct}"`;
        fbTitle.className = 'font-display font-extrabold text-base text-[#9E3056]';
      }

      document.getElementById('quiz-score').textContent = quizScore;
      document.getElementById('quiz-streak').textContent = quizStreak;
      document.getElementById('quiz-highscore').textContent = appState.quizHighScore;
      document.getElementById('quiz-feedback-tip').textContent = `💡 ${tip}`;
      fb.classList.remove('hidden');
      renderHeaderStats();
    });
  });
}

function startMatchGame() {
  clearInterval(matchTimerInterval);
  matchSeconds = 0;
  matchMoves = 0;
  matchedCount = 0;
  selectedLeft = null;
  selectedRight = null;

  const pool = getScopedVocab().length >= 3 ? getScopedVocab() : getAllVocab();
  const count = Math.min(5, pool.length);
  document.getElementById('match-moves').textContent = '0';
  document.getElementById('match-found').textContent = '0';
  document.getElementById('match-total').textContent = String(count);
  document.getElementById('match-timer').textContent = '00:00';
  document.getElementById('match-win-banner').classList.add('hidden');

  matchPairs = pool.slice().sort(() => Math.random() - 0.5).slice(0, count);
  const leftItems = matchPairs.slice().sort(() => Math.random() - 0.5);
  const rightItems = matchPairs.slice().sort(() => Math.random() - 0.5);

  document.getElementById('match-left-col').innerHTML = leftItems.map(item => `
    <button type="button" data-side="left" data-uid="${item.uid}" class="match-card w-full p-3.5 rounded-2xl bg-[#FFFDF8] border-[1.5px] border-[#34303A] shadow-[0_2px_0_rgba(45,42,50,0.08)] hover:bg-[#E8F4FE] text-left font-extrabold text-sm text-[#2D2A32] transition cursor-pointer">
      ${item.term}
    </button>
  `).join('');

  document.getElementById('match-right-col').innerHTML = rightItems.map(item => `
    <button type="button" data-side="right" data-uid="${item.uid}" class="match-card w-full p-3.5 rounded-2xl bg-[#FFFDF8] border-[1.5px] border-[#34303A] shadow-[0_2px_0_rgba(45,42,50,0.08)] hover:bg-[#EFEFFD] text-left font-bold text-sm text-[#2D2A32] transition cursor-pointer">
      ${item.vi}
    </button>
  `).join('');

  document.querySelectorAll('.match-card').forEach(btn => {
    btn.addEventListener('click', () => handleMatchClick(btn, count));
  });

  matchTimerInterval = setInterval(() => {
    matchSeconds++;
    const m = String(Math.floor(matchSeconds / 60)).padStart(2, '0');
    const s = String(matchSeconds % 60).padStart(2, '0');
    document.getElementById('match-timer').textContent = `${m}:${s}`;
  }, 1000);
}

function handleMatchClick(btn, totalCount) {
  if (btn.disabled) return;
  const side = btn.dataset.side;
  if (side === 'left') {
    if (selectedLeft) selectedLeft.classList.remove('bg-[#CBE4FA]');
    selectedLeft = btn;
    btn.classList.add('bg-[#CBE4FA]');
  } else {
    if (selectedRight) selectedRight.classList.remove('bg-[#D9D5F7]');
    selectedRight = btn;
    btn.classList.add('bg-[#D9D5F7]');
  }

  if (selectedLeft && selectedRight) {
    matchMoves++;
    document.getElementById('match-moves').textContent = matchMoves;
    const l = selectedLeft;
    const r = selectedRight;
    selectedLeft = null;
    selectedRight = null;

    if (l.dataset.uid === r.dataset.uid) {
      l.disabled = true;
      r.disabled = true;
      l.className = 'match-card w-full p-3.5 rounded-2xl bg-[#C8F0DA] border-[1.5px] border-[#34303A] text-left font-extrabold text-sm text-[#1F6B43] opacity-75';
      r.className = 'match-card w-full p-3.5 rounded-2xl bg-[#C8F0DA] border-[1.5px] border-[#34303A] text-left font-bold text-sm text-[#1F6B43] opacity-75';
      matchedCount++;
      document.getElementById('match-found').textContent = matchedCount;
      if (matchedCount === totalCount) {
        clearInterval(matchTimerInterval);
        addGamePoints(25);
        addHearts(10);
        renderHeaderStats();
        document.getElementById('match-win-stats').textContent = `Thời gian: ${document.getElementById('match-timer').textContent} • Số lượt ghép: ${matchMoves}`;
        document.getElementById('match-win-banner').classList.remove('hidden');
      }
    } else {
      l.classList.add('animate-shake', 'bg-[#F9D5DF]');
      r.classList.add('animate-shake', 'bg-[#F9D5DF]');
      setTimeout(() => {
        l.classList.remove('animate-shake', 'bg-[#F9D5DF]', 'bg-[#CBE4FA]');
        r.classList.remove('animate-shake', 'bg-[#F9D5DF]', 'bg-[#D9D5F7]');
      }, 420);
    }
  }
}

function nextAudioQuizQuestion() {
  audioQuizAnswered = false;
  document.getElementById('audio-quiz-feedback').classList.add('hidden');
  const pool = getScopedVocab().length ? getScopedVocab() : getAllVocab();
  if (!pool.length) return;

  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = getAllVocab()
    .filter(v => v.uid !== target.uid && v.vi !== target.vi)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map(v => v.vi);

  currentAudioQuiz = target;
  const opts = [target.vi, ...distractors].sort(() => Math.random() - 0.5);
  const box = document.getElementById('audio-quiz-options');
  box.innerHTML = opts.map(opt => `
    <button type="button" data-aopt="${opt.replace(/"/g, '&quot;')}" class="audio-opt-btn p-4 rounded-2xl bg-[#FFFDF8] border-[1.5px] border-[#34303A] shadow-[0_2px_0_rgba(45,42,50,0.08)] hover:bg-[#FEF9DA] text-sm font-bold text-[#2D2A32] transition cursor-pointer">
      ${opt}
    </button>
  `).join('');

  box.querySelectorAll('.audio-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (audioQuizAnswered) return;
      audioQuizAnswered = true;
      const isRight = btn.dataset.aopt === target.vi;
      const fb = document.getElementById('audio-quiz-feedback');
      const fbTitle = document.getElementById('audio-quiz-fb-title');

      box.querySelectorAll('.audio-opt-btn').forEach(b => {
        if (b.dataset.aopt === target.vi) {
          b.className = 'audio-opt-btn p-4 rounded-2xl bg-[#C8F0DA] border-2 border-[#34303A] text-sm font-extrabold text-[#1F6B43]';
        } else if (b === btn && !isRight) {
          b.className = 'audio-opt-btn p-4 rounded-2xl bg-[#F9D5DF] border-2 border-[#34303A] text-sm font-bold text-[#9E3056] animate-shake';
        }
      });

      if (isRight) {
        audioQuizScore += 10;
        audioQuizStreak += 1;
        addGamePoints(10);
        addHearts(1);
        renderHeaderStats();
        fb.className = 'rounded-2xl p-4 text-left space-y-2 animate-pop bg-[#E5F9EE] border-[1.5px] border-[#34303A]';
        fbTitle.textContent = `🎉 Chuẩn xác! Từ bạn vừa nghe là "${target.term}"`;
        fbTitle.className = 'font-display font-extrabold text-base text-[#1F6B43]';
      } else {
        audioQuizStreak = 0;
        fb.className = 'rounded-2xl p-4 text-left space-y-2 animate-pop bg-[#FCEAF0] border-[1.5px] border-[#34303A]';
        fbTitle.textContent = `❌ Từ đúng là "${target.term}" (${target.vi})`;
        fbTitle.className = 'font-display font-extrabold text-base text-[#9E3056]';
      }
      document.getElementById('audio-quiz-score').textContent = audioQuizScore;
      document.getElementById('audio-quiz-streak').textContent = audioQuizStreak;
      document.getElementById('audio-quiz-fb-detail').textContent = `${target.pos || ''} ${target.ipa || ''} — 💡 ${target.tip || target.example || ''}`;
      fb.classList.remove('hidden');
    });
  });

  if (activeTab === 'practice' && activePracticeMode === 'audio') {
    speakText(target.term, 0.92);
  }
}

/* Practice 50 Questions */
function updateP50FilteredList() {
  const list = getScopedPractice50();
  p50FilteredIndices = list.map((q, idx) => ({ q, idx }))
    .filter(({ q }) => {
      if (p50Filter === 'all') return true;
      if (p50Filter === 'todo') return appState.practice50Results[q.uid] !== 'correct';
      return q.cat === p50Filter;
    })
    .map(x => x.idx);
  if (p50Pos >= p50FilteredIndices.length) p50Pos = 0;
}

function renderP50StatsAndMap() {
  const list = getScopedPractice50();
  const total = list.length;
  let correct = 0;
  let wrong = 0;
  list.forEach(q => {
    if (appState.practice50Results[q.uid] === 'correct') correct++;
    else if (appState.practice50Results[q.uid] === 'wrong') wrong++;
  });
  const answered = correct + wrong;
  const acc = answered ? Math.round((correct / answered) * 100) : 0;
  const pct = total ? Math.round((answered / total) * 100) : 0;

  document.getElementById('p50-stats-text').textContent = `Đã làm: ${answered} / ${total} câu • Đúng: ${correct} • Sai: ${wrong}`;
  document.getElementById('p50-accuracy-text').textContent = `Độ chính xác: ${acc}%`;
  document.getElementById('p50-progress-bar').style.width = `${pct}%`;

  const currentIdx = p50FilteredIndices[p50Pos];
  const mapGrid = document.getElementById('p50-map-grid');
  mapGrid.innerHTML = list.map((q, idx) => {
    const st = appState.practice50Results[q.uid];
    const isCur = idx === currentIdx;
    let cls = 'bg-[#FFFDF8] border-[#34303A]/30 text-[#2D2A32] hover:border-[#34303A]';
    if (st === 'correct') cls = 'bg-[#C8F0DA] border-[#34303A] text-[#1F6B43]';
    else if (st === 'wrong') cls = 'bg-[#F9D5DF] border-[#34303A] text-[#9E3056]';
    if (isCur) cls += ' ring-2 ring-[#2D2A32] scale-105';
    return `<button type="button" data-p50-jump="${idx}" class="py-1.5 rounded-xl border text-xs font-extrabold transition ${cls}" title="Câu ${idx + 1}: ${q.tag}">${idx + 1}</button>`;
  }).join('');

  mapGrid.querySelectorAll('[data-p50-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.dataset.p50Jump);
      let pos = p50FilteredIndices.indexOf(targetIdx);
      if (pos === -1) {
        p50Filter = 'all';
        updateP50FilteredList();
        pos = p50FilteredIndices.indexOf(targetIdx);
      }
      p50Pos = Math.max(0, pos);
      renderP50Question();
    });
  });
}

function renderP50Question() {
  const list = getScopedPractice50();
  renderP50StatsAndMap();
  const emptyEl = document.getElementById('p50-empty-state');
  const cardEl = document.getElementById('p50-question-card');

  if (!list.length || !p50FilteredIndices.length) {
    emptyEl.classList.remove('hidden');
    cardEl.classList.add('hidden');
    document.getElementById('p50-empty-title').textContent = !list.length
      ? 'Chủ đề này chưa có bộ câu hỏi Ngữ pháp!'
      : 'Xuất sắc! Bạn đã hoàn thành hết câu hỏi trong mục này!';
    return;
  }
  emptyEl.classList.add('hidden');
  cardEl.classList.remove('hidden');

  const realIdx = p50FilteredIndices[p50Pos];
  const item = list[realIdx];
  const catMeta = P50_CAT_META[item.cat] || P50_CAT_META.grammar;
  const savedStatus = appState.practice50Results[item.uid];

  document.getElementById('p50-q-num').textContent = `Câu ${realIdx + 1} / ${list.length}`;
  const catBadge = document.getElementById('p50-q-cat-badge');
  catBadge.textContent = catMeta.label;
  catBadge.className = `px-3 py-1 rounded-full border border-[#34303A] text-xs font-bold ${catMeta.cls}`;
  document.getElementById('p50-q-tag').textContent = item.tag;
  document.getElementById('p50-q-day').textContent = item.day || '';
  document.getElementById('p50-q-text').textContent = item.q;
  document.getElementById('p50-q-hint').textContent = item.hint || '';

  const letters = ['A', 'B', 'C', 'D'];
  const optBox = document.getElementById('p50-options');
  optBox.innerHTML = item.options.map((opt, oi) => {
    let style = 'bg-[#FFFDF8] border-[1.5px] border-[#34303A] hover:bg-[#FEF9DA] text-[#2D2A32]';
    if (savedStatus) {
      style = opt === item.correct
        ? 'bg-[#C8F0DA] border-2 border-[#34303A] text-[#1F6B43] font-extrabold'
        : 'bg-[#FBF8F1] border border-[#DDD4C5] text-[#6D6875] opacity-70';
    }
    return `
      <button type="button" data-p50-opt="${opt.replace(/"/g, '&quot;')}" ${savedStatus ? 'disabled' : ''} class="p50-opt-btn p-4 rounded-2xl text-left text-sm font-bold transition flex items-start gap-2.5 ${style}">
        <span class="w-6 h-6 rounded-lg bg-white border border-[#34303A] flex items-center justify-center text-xs font-extrabold shrink-0">${letters[oi]}</span>
        <span class="leading-snug">${opt}</span>
      </button>
    `;
  }).join('');

  const fb = document.getElementById('p50-feedback');
  const fbTitle = document.getElementById('p50-fb-title');
  const fbExplain = document.getElementById('p50-fb-explain');

  if (savedStatus) {
    fb.classList.remove('hidden');
    if (savedStatus === 'correct') {
      fb.className = 'rounded-2xl p-4 sm:p-5 space-y-2.5 animate-pop bg-[#E5F9EE] border-[1.5px] border-[#34303A]';
      fbTitle.textContent = '🎉 Chính xác! Bạn nắm rất chắc điểm này!';
      fbTitle.className = 'font-display font-extrabold text-base text-[#1F6B43]';
    } else {
      fb.className = 'rounded-2xl p-4 sm:p-5 space-y-2.5 animate-pop bg-[#FCEAF0] border-[1.5px] border-[#34303A]';
      fbTitle.textContent = `📌 Đáp án đúng là: "${item.correct}"`;
      fbTitle.className = 'font-display font-extrabold text-base text-[#9E3056]';
    }
    fbExplain.textContent = `💡 Gia sư giải thích: ${item.explain}`;
  } else {
    fb.classList.add('hidden');
  }

  optBox.querySelectorAll('.p50-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (appState.practice50Results[item.uid]) return;
      const isRight = btn.dataset.p50Opt === item.correct;
      appState.practice50Results[item.uid] = isRight ? 'correct' : 'wrong';
      if (isRight) {
        addGamePoints(5);
        addHearts(1);
      }
      saveLocalState();
      renderHeaderStats();
      renderP50Question();
    });
  });
}

/* ----------------------------------------------------------
   TAB 4: LUYỆN NGHE 4 BƯỚC
   ---------------------------------------------------------- */
let currentDialogueIdx = 0;
let dlgFilter = 'all';
let dlgStep = 1;
let dlgShowEn = true;
let dlgShowVi = true;
let dlgRate = 0.85;
let dlgPlaying = false;
let shadowIdx = 0;
let shadowAutoRunning = false;
let shadowTimer = null;

function refreshListeningTab() {
  const list = getScopedDialogues();
  const empty = document.getElementById('listening-empty-state');
  const grid = document.getElementById('listening-studio-grid');
  if (!list.length) {
    empty.classList.remove('hidden');
    grid.classList.add('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.classList.remove('hidden');
  if (currentDialogueIdx >= list.length) currentDialogueIdx = 0;
  renderDialogueSelector();
  renderDialogue();
}

function renderDialogueSelector() {
  const list = getScopedDialogues();
  const box = document.getElementById('dialogue-selector');
  const filtered = list.map((d, idx) => ({ d, idx })).filter(({ d }) => {
    if (dlgFilter === 'A1' && d.level !== 'A1') return false;
    if (dlgFilter === 'A1+' && d.level !== 'A1+') return false;
    if (dlgFilter === 'uncompleted' && appState.completedDialogues.includes(d.uid)) return false;
    return true;
  });

  box.innerHTML = filtered.length ? filtered.map(({ d, idx }) => {
    const active = idx === currentDialogueIdx;
    const done = appState.completedDialogues.includes(d.uid);
    return `
      <button type="button" data-dlg-idx="${idx}" class="w-full text-left p-3 rounded-2xl border-[1.5px] transition flex items-start gap-2.5 cursor-pointer ${
        active ? 'bg-[#FAF0A6] text-[#2D2A32] border-[#34303A] shadow-[0_2px_0_rgba(45,42,50,0.12)]' : 'bg-[#FFFDF8] border-[#E5DDD0] text-[#2D2A32] hover:border-[#34303A]'
      }">
        <span class="text-lg shrink-0 mt-0.5">${d.icon || '🎧'}</span>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1.5">
            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#34303A]/40 ${d.level === 'A1' ? 'bg-[#E5F9EE] text-[#1F6B43]' : 'bg-[#EFEFFD] text-[#4F3DA8]'}">${d.level}</span>
            ${done ? '<span class="text-xs font-extrabold text-[#1F6B43]">✓ Xong</span>' : `<span class="text-[10px] text-[#6D6875]">${d.lines.length} câu</span>`}
          </div>
          <div class="font-display font-extrabold text-xs sm:text-sm leading-snug mt-1 truncate">${d.title}</div>
        </div>
      </button>
    `;
  }).join('') : `<div class="p-4 text-center text-xs text-[#6D6875]">🎉 Bạn đã hoàn thành hết các bài nghe trong mục này!</div>`;

  box.querySelectorAll('[data-dlg-idx]').forEach(b => {
    b.addEventListener('click', () => {
      stopDialogue();
      currentDialogueIdx = Number(b.dataset.dlgIdx);
      shadowIdx = 0;
      renderDialogueSelector();
      renderDialogue();
    });
  });
}

function applyListeningStep(step) {
  stopDialogue();
  dlgStep = step;
  for (let s = 1; s <= 4; s++) {
    document.getElementById(`dlg-step-${s}`).classList.toggle('hidden', s !== step);
  }
  document.querySelectorAll('.listen-step-btn').forEach(btn => {
    const active = Number(btn.dataset.step) === dlgStep;
    btn.className = `listen-step-btn p-2.5 rounded-xl border-[1.5px] text-left transition cursor-pointer ${
      active ? 'bg-[#FAF0A6] border-[#34303A] shadow-[0_2px_0_rgba(45,42,50,0.12)]' : 'bg-[#FFFDF8] border-[#E5DDD0] hover:border-[#34303A]'
    }`;
  });
  if (step === 4) renderShadowing();
}

function highlightPhrases(sentence, highlights) {
  let html = sentence;
  const sorted = [...(highlights || [])].sort((a, b) => b.length - a.length);
  sorted.forEach(phrase => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    html = html.replace(regex, `<span data-phrase="${phrase.toLowerCase()}" class="dlg-highlight px-1.5 py-0.5 rounded-lg bg-[#FAF0A6] border border-[#34303A]/40 text-[#2D2A32] font-extrabold cursor-pointer hover:bg-[#F9D5DF] transition">$1</span>`);
  });
  return html;
}

function renderDialogue() {
  const list = getScopedDialogues();
  if (!list.length) return;
  const dlg = list[currentDialogueIdx] || list[0];

  document.getElementById('dialogue-level-badge').textContent = `Trình độ ${dlg.level}`;
  document.getElementById('dialogue-meta-badge').textContent = `${dlg.lines.length} câu thoại • ${(dlg.blanks || []).length} cụm chính tả`;
  document.getElementById('dialogue-title').textContent = `${dlg.icon || '🎧'} ${dlg.title}`;
  document.getElementById('dialogue-context').textContent = dlg.context;

  const isDone = appState.completedDialogues.includes(dlg.uid);
  const compBtn = document.getElementById('dlg-complete-btn');
  compBtn.textContent = isDone ? '✅ Đã hoàn thành' : '✓ Đánh dấu xong';
  compBtn.className = `btn-ink px-3.5 py-2 text-xs shrink-0 ${isDone ? 'btn-ink--mint' : ''}`;

  renderStep1Quiz(dlg);
  renderStep2Dictation(dlg);
  renderStep3Transcript(dlg);
  renderShadowing();
  applyListeningStep(dlgStep);
}

function renderStep1Quiz(dlg) {
  const peekBox = document.getElementById('dlg-step1-peek-box');
  peekBox.classList.add('hidden');
  peekBox.innerHTML = dlg.lines.map(l => `<div><strong>${l.speaker}:</strong> ${l.en}</div>`).join('');
  document.getElementById('dlg-quiz-result').textContent = '';

  const box = document.getElementById('dlg-quiz-container');
  box.innerHTML = (dlg.questions || []).map((q, qi) => {
    if (q.type === 'short') {
      return `
        <div class="p-4 rounded-2xl bg-[#FBF8F1] border-[1.5px] border-[#34303A] space-y-2" data-qi="${qi}">
          <div class="font-extrabold text-sm text-[#2D2A32]">${q.q}</div>
          <input type="text" data-short-q="${qi}" placeholder="Nhập câu trả lời ngắn..." class="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white border-[1.5px] border-[#34303A] text-sm font-bold focus:outline-none" />
          <div class="dlg-q-explain hidden text-xs font-bold p-2.5 rounded-xl border border-[#34303A]"></div>
        </div>
      `;
    }
    return `
      <div class="p-4 rounded-2xl bg-[#FBF8F1] border-[1.5px] border-[#34303A] space-y-2" data-qi="${qi}">
        <div class="font-extrabold text-sm text-[#2D2A32]">${q.q}</div>
        <div class="space-y-1.5">
          ${q.options.map(opt => `
            <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-[#DDD4C5] cursor-pointer hover:border-[#34303A] text-xs sm:text-sm font-semibold">
              <input type="radio" name="dlg-q-${qi}" value="${opt.replace(/"/g, '&quot;')}" class="accent-[#2D2A32]" />
              <span>${opt}</span>
            </label>
          `).join('')}
        </div>
        <div class="dlg-q-explain hidden text-xs font-bold p-2.5 rounded-xl border border-[#34303A]"></div>
      </div>
    `;
  }).join('');
}

function checkStep1Quiz() {
  const dlg = getScopedDialogues()[currentDialogueIdx];
  if (!dlg) return;
  let score = 0;
  dlg.questions.forEach((q, qi) => {
    const card = document.querySelector(`[data-qi="${qi}"]`);
    const expEl = card.querySelector('.dlg-q-explain');
    let isRight = false;
    if (q.type === 'short') {
      const val = (card.querySelector(`[data-short-q="${qi}"]`).value || '').trim().toLowerCase();
      const accepted = [q.answer.toLowerCase(), ...(q.alt || []).map(a => a.toLowerCase())];
      isRight = accepted.includes(val);
    } else {
      const checked = card.querySelector(`input[name="dlg-q-${qi}"]:checked`);
      isRight = checked && checked.value === q.answer;
    }
    if (isRight) {
      score++;
      expEl.className = 'dlg-q-explain text-xs font-bold p-2.5 rounded-xl border border-[#34303A] bg-[#E5F9EE] text-[#1F6B43]';
      expEl.textContent = `✓ Chính xác! ${q.explain}`;
    } else {
      expEl.className = 'dlg-q-explain text-xs font-bold p-2.5 rounded-xl border border-[#34303A] bg-[#FCEAF0] text-[#9E3056]';
      expEl.textContent = `✗ Đáp án đúng: "${q.answer}". ${q.explain}`;
    }
  });
  document.getElementById('dlg-quiz-result').textContent = `Kết quả: ${score} / ${dlg.questions.length} câu đúng!`;
}

function renderStep2Dictation(dlg) {
  const best = appState.dictationScores[dlg.uid];
  document.getElementById('dlg-dict-best').textContent = best !== undefined ? `🏆 Cao nhất: ${best}/${dlg.blanks.length}` : 'Chưa chấm điểm';
  document.getElementById('dlg-dict-result').textContent = '';

  const container = document.getElementById('dlg-dictation-lines');
  container.innerHTML = dlg.lines.map((line, li) => {
    let textHtml = line.en;
    const lineBlanks = (dlg.blanks || []).map((b, bi) => ({ ...b, bi })).filter(b => b.lineIdx === li);
    lineBlanks.forEach(b => {
      const wc = b.answer.trim().split(/\s+/).length;
      const escaped = b.answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const inputHtml = `<span class="inline-flex items-center gap-1 my-0.5 align-middle"><input type="text" data-dict-bi="${b.bi}" data-answer="${b.answer.replace(/"/g, '&quot;')}" placeholder="${wc} từ..." class="dict-input w-36 sm:w-44 px-2.5 py-1 rounded-lg bg-white border-[1.5px] border-[#34303A] text-xs sm:text-sm font-extrabold text-[#2D2A32] focus:outline-none focus:bg-[#FEF9DA]" /><button type="button" data-hint-bi="${b.bi}" class="px-1.5 py-0.5 rounded-md bg-[#FAF0A6] border border-[#34303A] text-[11px] font-bold" title="Gợi ý">💡</button></span>`;
      textHtml = textHtml.replace(regex, inputHtml);
    });
    return `
      <div class="p-3.5 rounded-2xl border-[1.5px] border-[#34303A] ${line.side === 'right' ? 'bg-[#E8F4FE]/65' : 'bg-[#FBF8F1]'}">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-xs font-extrabold ${line.side === 'right' ? 'text-[#1C5B9E]' : 'text-[#4F3DA8]'}">${line.speaker}</span>
          <button type="button" data-dict-play="${li}" class="btn-ink px-2.5 py-1 text-xs">🔊 Nghe câu</button>
        </div>
        <div class="text-sm font-semibold text-[#2D2A32] leading-loose">${textHtml}</div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('[data-dict-play]').forEach(btn => {
    btn.addEventListener('click', () => {
      const line = dlg.lines[Number(btn.dataset.dictPlay)];
      speakText(line.en, dlgRate, line.side === 'right' ? 1.06 : 0.92);
    });
  });

  container.querySelectorAll('[data-hint-bi]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = container.querySelector(`[data-dict-bi="${btn.dataset.hintBi}"]`);
      const hint = inp.dataset.answer.split(' ').map(w => w[0] + '_'.repeat(Math.max(1, w.length - 1))).join(' ');
      inp.placeholder = hint;
      showToast(`Gợi ý: ${hint}`, 'yellow');
    });
  });
}

function checkStep2Dictation() {
  const dlg = getScopedDialogues()[currentDialogueIdx];
  if (!dlg) return;
  const inputs = document.querySelectorAll('#dlg-dictation-lines .dict-input');
  let correct = 0;
  inputs.forEach(inp => {
    const userVal = inp.value.trim().toLowerCase().replace(/\s+/g, ' ');
    const ansVal = inp.dataset.answer.trim().toLowerCase().replace(/\s+/g, ' ');
    if (userVal === ansVal) {
      correct++;
      inp.className = 'dict-input w-36 sm:w-44 px-2.5 py-1 rounded-lg bg-[#C8F0DA] border-[1.5px] border-[#34303A] text-xs sm:text-sm font-extrabold text-[#1F6B43]';
    } else {
      inp.className = 'dict-input w-36 sm:w-44 px-2.5 py-1 rounded-lg bg-[#F9D5DF] border-[1.5px] border-[#34303A] text-xs sm:text-sm font-bold text-[#9E3056]';
      inp.value = `${inp.value ? inp.value + ' → ' : ''}${inp.dataset.answer}`;
    }
  });
  const prevBest = appState.dictationScores[dlg.uid] || 0;
  if (correct > prevBest) {
    appState.dictationScores[dlg.uid] = correct;
    saveLocalState();
  }
  document.getElementById('dlg-dict-best').textContent = `🏆 Cao nhất: ${Math.max(correct, prevBest)}/${dlg.blanks.length}`;
  document.getElementById('dlg-dict-result').textContent = `Bạn điền đúng ${correct} / ${dlg.blanks.length} cụm từ!`;
}

function renderStep3Transcript(dlg) {
  document.getElementById('dlg-toggle-en').textContent = dlgShowEn ? '👁️ Ẩn lời thoại tiếng Anh' : '👁️ Hiện lời thoại tiếng Anh';
  document.getElementById('dlg-toggle-vi').textContent = dlgShowVi ? '🇻🇳 Ẩn bản dịch tiếng Việt' : '🇻🇳 Hiện bản dịch tiếng Việt';

  const container = document.getElementById('dialogue-lines');
  container.innerHTML = dlg.lines.map((line, i) => `
    <div id="dlg-line-${i}" data-line-idx="${i}" class="flex ${line.side === 'right' ? 'justify-end' : 'justify-start'}">
      <div class="max-w-[90%] sm:max-w-[82%] rounded-2xl p-3.5 sm:p-4 border-[1.5px] border-[#34303A] cursor-pointer transition hover:-translate-y-0.5 ${
        line.side === 'right' ? 'bg-[#E8F4FE] rounded-tr-sm' : 'bg-[#FFFDF8] rounded-tl-sm'
      }">
        <div class="flex items-center justify-between gap-3 mb-1">
          <span class="text-xs font-extrabold ${line.side === 'right' ? 'text-[#1C5B9E]' : 'text-[#4F3DA8]'}">${line.speaker}</span>
          <span class="text-xs text-[#6D6875]">🔊</span>
        </div>
        <div class="text-sm sm:text-base font-semibold text-[#2D2A32] leading-relaxed">
          ${dlgShowEn ? highlightPhrases(line.en, dlg.highlights) : '<span class="italic text-[#6D6875] select-none">••• Đang ẩn lời thoại •••</span>'}
        </div>
        ${dlgShowVi ? `<div class="mt-1.5 pt-1.5 border-t border-dashed border-[#34303A]/20 text-xs sm:text-sm text-[#1F6B43] font-semibold">${line.vi}</div>` : ''}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('[data-line-idx]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.classList.contains('dlg-highlight')) {
        e.stopPropagation();
        showPhraseTooltip(e.target.dataset.phrase);
        return;
      }
      const idx = Number(el.dataset.lineIdx);
      const line = dlg.lines[idx];
      highlightActiveLine(idx);
      speakText(line.en, dlgRate, line.side === 'right' ? 1.06 : 0.92, () => highlightActiveLine(-1));
    });
  });
}

function showPhraseTooltip(phraseLower) {
  const match = getAllVocab().find(v =>
    v.term.toLowerCase().includes(phraseLower) || phraseLower.includes(v.term.toLowerCase().split(' ')[0])
  );
  const box = document.getElementById('dlg-phrase-tooltip');
  if (match) {
    document.getElementById('dlg-tt-term').textContent = match.term;
    document.getElementById('dlg-tt-ipa').textContent = match.ipa || '';
    document.getElementById('dlg-tt-vi').textContent = `${match.vi} • 💡 ${match.tip || ''}`;
    speakText(match.term, 0.92);
  } else {
    document.getElementById('dlg-tt-term').textContent = phraseLower;
    document.getElementById('dlg-tt-ipa').textContent = '';
    document.getElementById('dlg-tt-vi').textContent = 'Cụm từ khóa trọng tâm trong bài học.';
    speakText(phraseLower, 0.92);
  }
  box.classList.remove('hidden');
}

function renderShadowing() {
  const dlg = getScopedDialogues()[currentDialogueIdx];
  if (!dlg) return;
  if (shadowIdx >= dlg.lines.length) shadowIdx = 0;
  const line = dlg.lines[shadowIdx];
  document.getElementById('shadow-counter').textContent = `Câu ${shadowIdx + 1} / ${dlg.lines.length}`;
  document.getElementById('shadow-speaker').textContent = `${line.speaker} đang nói`;
  document.getElementById('shadow-en').textContent = line.en;
  document.getElementById('shadow-vi').textContent = line.vi;
}

function runShadowAuto() {
  if (shadowAutoRunning) {
    stopDialogue();
    return;
  }
  const dlg = getScopedDialogues()[currentDialogueIdx];
  if (!dlg) return;
  shadowAutoRunning = true;
  document.getElementById('shadow-auto-btn').textContent = '⏹ Dừng nhại giọng';

  function playCurrent() {
    if (!shadowAutoRunning) return;
    renderShadowing();
    const line = dlg.lines[shadowIdx];
    document.getElementById('shadow-countdown-wrap').classList.add('hidden');
    speakText(line.en, dlgRate, line.side === 'right' ? 1.06 : 0.92, () => {
      if (!shadowAutoRunning) return;
      const wrap = document.getElementById('shadow-countdown-wrap');
      const bar = document.getElementById('shadow-countdown-bar');
      const lbl = document.getElementById('shadow-countdown-label');
      wrap.classList.remove('hidden');
      let ms = 3000;
      bar.style.width = '100%';
      shadowTimer = setInterval(() => {
        ms -= 100;
        lbl.textContent = `🎤 Đến lượt bạn đọc to theo giọng mẫu! (${Math.ceil(ms / 1000)}s)`;
        bar.style.width = `${Math.max(0, (ms / 3000) * 100)}%`;
        if (ms <= 0) {
          clearInterval(shadowTimer);
          shadowIdx = (shadowIdx + 1) % dlg.lines.length;
          playCurrent();
        }
      }, 100);
    });
  }
  playCurrent();
}

function highlightActiveLine(idx) {
  document.querySelectorAll('[id^="dlg-line-"] > div').forEach(d => d.classList.remove('ring-2', 'ring-[#2D2A32]'));
  const dlg = getScopedDialogues()[currentDialogueIdx];
  if (idx >= 0 && dlg) {
    const el = document.querySelector(`#dlg-line-${idx} > div`);
    if (el) el.classList.add('ring-2', 'ring-[#2D2A32]');
    document.getElementById('dlg-now-playing').textContent = `🔊 Câu ${idx + 1}/${dlg.lines.length} — ${dlg.lines[idx].speaker}...`;
    document.getElementById('dlg-audio-progress').style.width = `${Math.round(((idx + 1) / dlg.lines.length) * 100)}%`;
  } else {
    document.getElementById('dlg-now-playing').textContent = 'Sẵn sàng phát';
    document.getElementById('dlg-audio-progress').style.width = '0%';
  }
}

function playAllDialogue() {
  stopDialogue();
  const dlg = getScopedDialogues()[currentDialogueIdx];
  if (!dlg) return;
  dlgPlaying = true;
  let idx = 0;

  function next() {
    if (!dlgPlaying || idx >= dlg.lines.length) {
      dlgPlaying = false;
      highlightActiveLine(-1);
      return;
    }
    highlightActiveLine(idx);
    const line = dlg.lines[idx];
    speakText(line.en, dlgRate, line.side === 'right' ? 1.06 : 0.92, () => {
      idx++;
      setTimeout(next, 350);
    });
  }
  next();
}

function stopDialogue() {
  dlgPlaying = false;
  shadowAutoRunning = false;
  clearInterval(shadowTimer);
  const sBtn = document.getElementById('shadow-auto-btn');
  if (sBtn) sBtn.textContent = '▶ Tự động đọc + nghỉ 3s';
  const sWrap = document.getElementById('shadow-countdown-wrap');
  if (sWrap) sWrap.classList.add('hidden');
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  highlightActiveLine(-1);
}

/* ----------------------------------------------------------
   MODALS, IMPORT / EXPORT & GLOBAL BOOTSTRAP
   ---------------------------------------------------------- */
function bindAllEvents() {
  // Navigation tabs (Desktop + Mobile + Quick Tiles)
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-goto-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.gotoTab));
  });

  // Global topic switchers
  ['global-topic-select', 'mobile-topic-select'].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) sel.addEventListener('change', () => setActiveTopic(sel.value));
  });

  // Sync latest topics from GitHub Pages server
  document.getElementById('btn-sync-topics').addEventListener('click', async () => {
    try {
      await loadRemoteTopics(true);
      renderTopicSelectors();
      applyFlashcardFilters();
      refreshCurrentView();
      showToast('Đã đồng bộ danh sách chủ đề mới nhất! ✨', 'mint');
    } catch (e) {
      showToast('Không tải được dữ liệu mới (nếu mở file offline).', 'pink');
    }
  });

  // Dashboard interactive triggers
  document.getElementById('wotd-speak').addEventListener('click', () => wotdItem && speakText(wotdItem.term, 0.95));
  document.getElementById('wotd-slow').addEventListener('click', () => wotdItem && speakText(wotdItem.term, 0.65));
  document.getElementById('wotd-refresh-btn').addEventListener('click', () => { pickWotd(true); renderWotd(); });
  document.getElementById('wotd-study-btn').addEventListener('click', () => {
    if (!wotdItem) return;
    document.getElementById('fc-filter-type').value = 'all';
    document.getElementById('fc-filter-field').value = 'all';
    document.getElementById('fc-filter-status').value = 'all';
    applyFlashcardFilters();
    const idx = fcList.findIndex(v => v.uid === wotdItem.uid);
    fcIndex = idx >= 0 ? idx : 0;
    switchTab('flashcards');
  });

  document.getElementById('reset-checklist-btn').addEventListener('click', () => {
    appState.checklist.forEach(c => { c.done = false; });
    saveLocalState();
    renderDashboard();
    showToast('Đã đặt lại danh sách việc hôm nay.', 'sky');
  });

  document.getElementById('stat-btn-review').addEventListener('click', () => {
    document.getElementById('fc-filter-status').value = 'learning';
    document.getElementById('fc-filter-field').value = 'all';
    document.getElementById('fc-filter-type').value = 'all';
    fcIndex = 0;
    applyFlashcardFilters();
    switchTab('flashcards');
  });
  document.getElementById('stat-btn-new').addEventListener('click', () => {
    document.getElementById('fc-filter-status').value = 'all';
    document.getElementById('fc-filter-field').value = 'all';
    document.getElementById('fc-filter-type').value = 'all';
    fcIndex = 0;
    applyFlashcardFilters();
    switchTab('flashcards');
  });
  document.getElementById('stat-btn-game').addEventListener('click', () => switchTab('practice'));

  document.getElementById('quick3-shuffle-btn').addEventListener('click', () => {
    pickQuick3();
    renderQuick3();
  });

  document.getElementById('dash-topics-mode-fields').addEventListener('click', () => {
    dashTopicsMode = 'fields';
    renderDashboardTopics();
  });
  document.getElementById('dash-topics-mode-packs').addEventListener('click', () => {
    dashTopicsMode = 'packs';
    renderDashboardTopics();
  });

  // Flashcards controls
  ['fc-filter-type', 'fc-filter-field', 'fc-filter-status'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      fcIndex = 0;
      applyFlashcardFilters();
    });
  });
  document.getElementById('fc-shuffle-btn').addEventListener('click', () => {
    fcList.sort(() => Math.random() - 0.5);
    fcIndex = 0;
    renderFlashcard();
    showToast('Đã xáo trộn bộ thẻ! 🔀', 'yellow');
  });
  document.getElementById('fc-reset-filter-btn').addEventListener('click', () => {
    document.getElementById('fc-filter-type').value = 'all';
    document.getElementById('fc-filter-field').value = 'all';
    document.getElementById('fc-filter-status').value = 'all';
    applyFlashcardFilters();
  });

  const cardInner = document.getElementById('fc-card-inner');
  cardInner.addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.closest('input')) return;
    cardInner.classList.toggle('is-flipped');
  });
  document.getElementById('fc-speak-normal').addEventListener('click', e => { e.stopPropagation(); fcList[fcIndex] && speakText(fcList[fcIndex].term, 0.95); });
  document.getElementById('fc-speak-slow').addEventListener('click', e => { e.stopPropagation(); fcList[fcIndex] && speakText(fcList[fcIndex].term, 0.65); });
  document.getElementById('fc-back-speak').addEventListener('click', e => { e.stopPropagation(); fcList[fcIndex] && speakText(fcList[fcIndex].term, 0.95); });
  document.getElementById('fc-speak-example').addEventListener('click', e => { e.stopPropagation(); fcList[fcIndex] && speakText(fcList[fcIndex].example, 0.92); });

  document.getElementById('fc-upload-img-btn').addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('fc-img-input').click();
  });
  document.getElementById('fc-img-input').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file || !fcList[fcIndex]) return;
    const reader = new FileReader();
    reader.onload = () => {
      appState.customImages[fcList[fcIndex].uid] = reader.result;
      saveLocalState();
      renderFlashcard();
      showToast('Đã lưu ảnh minh họa cho thẻ!', 'mint');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('fc-prev-btn').addEventListener('click', () => {
    if (!fcList.length) return;
    fcIndex = (fcIndex - 1 + fcList.length) % fcList.length;
    renderFlashcard();
  });
  document.getElementById('fc-next-btn').addEventListener('click', () => {
    if (!fcList.length) return;
    fcIndex = (fcIndex + 1) % fcList.length;
    renderFlashcard();
  });
  document.getElementById('fc-forgot-btn').addEventListener('click', () => {
    if (!fcList[fcIndex]) return;
    setLearned(fcList[fcIndex].uid, false);
    renderHeaderStats();
    showToast('Đã giữ lại để ôn tiếp 🔁', 'pink');
    fcIndex = (fcIndex + 1) % fcList.length;
    renderFlashcard();
  });
  document.getElementById('fc-known-btn').addEventListener('click', () => {
    if (!fcList[fcIndex]) return;
    setLearned(fcList[fcIndex].uid, true);
    renderHeaderStats();
    showToast('Đã thuộc! +2 ♡', 'mint');
    fcIndex = (fcIndex + 1) % fcList.length;
    renderFlashcard();
  });

  document.addEventListener('keydown', (e) => {
    if (activeTab !== 'flashcards' || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); cardInner.classList.toggle('is-flipped'); }
    else if (e.code === 'ArrowRight') document.getElementById('fc-next-btn').click();
    else if (e.code === 'ArrowLeft') document.getElementById('fc-prev-btn').click();
  });

  // Practice mode controls
  document.getElementById('game-mode-quiz').addEventListener('click', () => setGameMode('quiz'));
  document.getElementById('game-mode-match').addEventListener('click', () => setGameMode('match'));
  document.getElementById('game-mode-audio').addEventListener('click', () => setGameMode('audio'));
  document.getElementById('game-mode-practice50').addEventListener('click', () => setGameMode('practice50'));

  document.getElementById('quiz-filter-scope').addEventListener('change', nextQuizQuestion);
  document.getElementById('quiz-filter-field').addEventListener('change', nextQuizQuestion);
  document.getElementById('quiz-next-btn').addEventListener('click', nextQuizQuestion);
  document.getElementById('quiz-speak-btn').addEventListener('click', () => currentQuizItem && speakText(currentQuizItem.speak, 0.92));

  document.getElementById('match-new-btn').addEventListener('click', startMatchGame);
  document.getElementById('match-play-again').addEventListener('click', startMatchGame);

  document.getElementById('audio-quiz-play-btn').addEventListener('click', () => currentAudioQuiz && speakText(currentAudioQuiz.term, 0.92));
  document.getElementById('audio-quiz-normal-btn').addEventListener('click', () => currentAudioQuiz && speakText(currentAudioQuiz.term, 1.0));
  document.getElementById('audio-quiz-slow-btn').addEventListener('click', () => currentAudioQuiz && speakText(currentAudioQuiz.term, 0.7));
  document.getElementById('audio-quiz-next-btn').addEventListener('click', nextAudioQuizQuestion);

  // Practice 50 controls
  document.querySelectorAll('.p50-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      p50Filter = btn.dataset.p50Cat;
      document.querySelectorAll('.p50-cat-btn').forEach(b => {
        const active = b === btn;
        b.className = `p50-cat-btn px-3 py-1.5 rounded-full text-xs border border-[#34303A] transition ${
          active ? 'font-extrabold bg-[#2D2A32] text-white' : (b.dataset.p50Cat === 'todo' ? 'font-bold bg-[#FCEAF0] text-[#9E3056]' : 'font-bold bg-[#FFFDF8] text-[#2D2A32]')
        }`;
      });
      p50Pos = 0;
      updateP50FilteredList();
      renderP50Question();
    });
  });
  document.getElementById('p50-show-all-btn').addEventListener('click', () => document.querySelector('[data-p50-cat="all"]').click());
  document.getElementById('p50-prev-btn').addEventListener('click', () => {
    if (!p50FilteredIndices.length) return;
    p50Pos = (p50Pos - 1 + p50FilteredIndices.length) % p50FilteredIndices.length;
    renderP50Question();
  });
  document.getElementById('p50-next-btn').addEventListener('click', () => {
    if (!p50FilteredIndices.length) return;
    p50Pos = (p50Pos + 1) % p50FilteredIndices.length;
    renderP50Question();
  });
  document.getElementById('p50-random-btn').addEventListener('click', () => {
    if (p50FilteredIndices.length <= 1) return;
    let nextPos = p50Pos;
    while (nextPos === p50Pos) nextPos = Math.floor(Math.random() * p50FilteredIndices.length);
    p50Pos = nextPos;
    renderP50Question();
  });
  document.getElementById('p50-speak-btn').addEventListener('click', () => {
    const item = getScopedPractice50()[p50FilteredIndices[p50Pos]];
    if (item) speakText(item.speak, 0.92);
  });
  document.getElementById('p50-retry-one-btn').addEventListener('click', () => {
    const item = getScopedPractice50()[p50FilteredIndices[p50Pos]];
    if (!item) return;
    delete appState.practice50Results[item.uid];
    saveLocalState();
    renderP50Question();
  });
  document.getElementById('p50-reset-btn').addEventListener('click', () => {
    const btn = document.getElementById('p50-reset-btn');
    if (!p50ResetConfirm) {
      p50ResetConfirm = true;
      btn.textContent = '⚠️ Bấm lại để xóa điểm';
      clearTimeout(p50ResetTimer);
      p50ResetTimer = setTimeout(() => { p50ResetConfirm = false; btn.textContent = '🔄 Làm lại từ đầu'; }, 3000);
      return;
    }
    clearTimeout(p50ResetTimer);
    p50ResetConfirm = false;
    btn.textContent = '🔄 Làm lại từ đầu';
    getScopedPractice50().forEach(q => { delete appState.practice50Results[q.uid]; });
    saveLocalState();
    p50Pos = 0;
    updateP50FilteredList();
    renderP50Question();
    showToast('Đã đặt lại điểm bộ câu hỏi!', 'sky');
  });

  // Listening controls
  document.querySelectorAll('.dlg-accent-btn').forEach(b => {
    b.addEventListener('click', () => {
      appState.accent = b.dataset.accent;
      saveLocalState();
      document.querySelectorAll('.dlg-accent-btn').forEach(x => {
        x.className = `dlg-accent-btn px-2.5 py-1 rounded-lg text-xs transition ${x === b ? 'font-extrabold bg-[#FAF0A6] border border-[#34303A] text-[#2D2A32]' : 'font-bold text-[#6D6875]'}`;
      });
      showToast(`Đã đổi giọng: ${b.textContent}`, 'sky');
    });
  });
  document.querySelectorAll('.dlg-speed-pill').forEach(b => {
    b.addEventListener('click', () => {
      dlgRate = Number(b.dataset.speed);
      document.querySelectorAll('.dlg-speed-pill').forEach(x => {
        x.className = `dlg-speed-pill px-2.5 py-1 rounded-lg text-xs transition ${x === b ? 'font-extrabold bg-[#FAF0A6] border border-[#34303A] text-[#2D2A32]' : 'font-bold text-[#6D6875]'}`;
      });
    });
  });
  document.querySelectorAll('.dlg-filter-btn').forEach(b => {
    b.addEventListener('click', () => {
      dlgFilter = b.dataset.lfilter;
      document.querySelectorAll('.dlg-filter-btn').forEach(x => {
        x.className = `dlg-filter-btn px-3 py-1.5 rounded-full text-xs border border-[#34303A] ${x === b ? 'font-extrabold bg-[#2D2A32] text-white' : 'font-bold bg-[#FFFDF8] text-[#2D2A32]'}`;
      });
      renderDialogueSelector();
    });
  });
  document.querySelectorAll('.listen-step-btn').forEach(b => {
    b.addEventListener('click', () => applyListeningStep(Number(b.dataset.step)));
  });
  document.getElementById('dlg-play-all').addEventListener('click', playAllDialogue);
  document.getElementById('dlg-stop').addEventListener('click', stopDialogue);
  document.getElementById('dlg-complete-btn').addEventListener('click', () => {
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (!dlg) return;
    if (appState.completedDialogues.includes(dlg.uid)) {
      appState.completedDialogues = appState.completedDialogues.filter(x => x !== dlg.uid);
    } else {
      appState.completedDialogues.push(dlg.uid);
      addHearts(5);
      showToast('Hoàn thành bài nghe! +5 ♡', 'mint');
    }
    saveLocalState();
    renderHeaderStats();
    renderDialogueSelector();
    renderDialogue();
  });
  document.getElementById('dlg-step1-peek-btn').addEventListener('click', () => document.getElementById('dlg-step1-peek-box').classList.toggle('hidden'));
  document.getElementById('dlg-quiz-submit').addEventListener('click', checkStep1Quiz);
  document.getElementById('dlg-dict-check').addEventListener('click', checkStep2Dictation);
  document.getElementById('dlg-dict-reset').addEventListener('click', () => {
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (dlg) renderStep2Dictation(dlg);
  });
  document.getElementById('dlg-toggle-en').addEventListener('click', () => {
    dlgShowEn = !dlgShowEn;
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (dlg) renderStep3Transcript(dlg);
  });
  document.getElementById('dlg-toggle-vi').addEventListener('click', () => {
    dlgShowVi = !dlgShowVi;
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (dlg) renderStep3Transcript(dlg);
  });
  document.getElementById('dlg-tt-close').addEventListener('click', () => document.getElementById('dlg-phrase-tooltip').classList.add('hidden'));
  document.getElementById('shadow-prev').addEventListener('click', () => {
    stopDialogue();
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (!dlg) return;
    shadowIdx = (shadowIdx - 1 + dlg.lines.length) % dlg.lines.length;
    renderShadowing();
  });
  document.getElementById('shadow-next').addEventListener('click', () => {
    stopDialogue();
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (!dlg) return;
    shadowIdx = (shadowIdx + 1) % dlg.lines.length;
    renderShadowing();
  });
  document.getElementById('shadow-play-one').addEventListener('click', () => {
    const dlg = getScopedDialogues()[currentDialogueIdx];
    if (!dlg) return;
    const line = dlg.lines[shadowIdx];
    speakText(line.en, dlgRate, line.side === 'right' ? 1.06 : 0.92);
  });
  document.getElementById('shadow-auto-btn').addEventListener('click', runShadowAuto);

  // Bank view switches
  document.getElementById('bank-view-topics').addEventListener('click', () => { bankViewMode = 'topics'; renderBank(); });
  document.getElementById('bank-view-clusters').addEventListener('click', () => { bankViewMode = 'clusters'; renderBank(); });
  document.getElementById('bank-view-table').addEventListener('click', () => { bankViewMode = 'table'; renderBank(); });
  ['bank-search', 'bank-filter-type', 'bank-filter-field', 'bank-filter-status'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderBankTable);
    document.getElementById(id).addEventListener('change', renderBankTable);
  });

  // Modal: Add Topic
  const topicModal = document.getElementById('add-topic-modal');
  const openTopicModal = () => topicModal.classList.remove('hidden');
  const closeTopicModal = () => topicModal.classList.add('hidden');
  document.getElementById('btn-quick-add-topic').addEventListener('click', openTopicModal);
  document.getElementById('dash-add-topic-btn').addEventListener('click', openTopicModal);
  document.getElementById('open-add-topic-modal-btn').addEventListener('click', openTopicModal);
  document.getElementById('close-add-topic-btn').addEventListener('click', closeTopicModal);
  document.getElementById('cancel-add-topic-btn').addEventListener('click', closeTopicModal);

  document.getElementById('add-topic-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name').trim();
    if (!name) return;
    const topicId = slugifyTopic(name) + '-' + Date.now().toString().slice(-4);
    const quickLines = (fd.get('quickWords') || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const vocab = quickLines.map((line, i) => {
      const parts = line.split('|').map(p => p.trim());
      return {
        id: `w${i + 1}`,
        term: parts[0] || line,
        type: (parts[0] || '').includes(' ') ? 'collocation' : 'keyword',
        pos: (parts[0] || '').includes(' ') ? 'Collocation' : 'n/v',
        ipa: '',
        vi: parts[1] || 'Nghĩa tiếng Việt',
        field: 'general',
        related: [],
        example: parts[2] || '',
        exampleVi: parts[3] || '',
        tip: 'Từ vựng trong chủ đề tự tạo.',
        day: 'Tự tạo',
        art: 'study'
      };
    });

    appState.customTopics.push({
      id: topicId,
      name,
      subtitle: fd.get('subtitle').trim() || `Chủ đề tự tạo (${vocab.length} từ)`,
      level: fd.get('level').trim() || 'IELTS',
      icon: 'leaf',
      color: fd.get('color') || '#D9D5F7',
      accent: '#4F3DA8',
      fields: [{ ...DEFAULT_CUSTOM_FIELD, name }],
      vocab,
      dialogues: [],
      practice50: []
    });
    saveLocalState();
    setActiveTopic(topicId);
    e.target.reset();
    closeTopicModal();
    showToast(`Đã tạo chủ đề "${name}" (${vocab.length} từ)!`, 'mint');
  });

  // Modal: Add Word
  const wordModal = document.getElementById('add-word-modal');
  document.getElementById('open-add-word-modal-btn').addEventListener('click', () => {
    renderTopicSelectors();
    wordModal.classList.remove('hidden');
  });
  document.getElementById('close-add-modal-btn').addEventListener('click', () => wordModal.classList.add('hidden'));
  document.getElementById('cancel-add-modal-btn').addEventListener('click', () => wordModal.classList.add('hidden'));

  document.getElementById('add-word-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const topicId = fd.get('topicId');
    const newWord = {
      id: 'cw_' + Date.now(),
      topicId,
      term: fd.get('term').trim(),
      type: fd.get('type'),
      pos: fd.get('pos').trim() || (fd.get('type') === 'collocation' ? 'Collocation' : 'n/v'),
      ipa: fd.get('ipa').trim(),
      vi: fd.get('vi').trim(),
      field: fd.get('field') || 'general',
      related: [],
      example: fd.get('example').trim(),
      exampleVi: fd.get('exampleVi').trim(),
      tip: fd.get('tip').trim() || 'Từ vựng tự thêm vào sổ tay.',
      day: 'Tự thêm',
      art: 'plan'
    };
    appState.customWords.unshift(newWord);
    saveLocalState();
    renderTopicSelectors();
    applyFlashcardFilters();
    refreshCurrentView();
    e.target.reset();
    wordModal.classList.add('hidden');
    showToast(`Đã thêm "${newWord.term}" vào sổ tay!`, 'mint');
  });

  // CSV / JSON Import & Export
  document.getElementById('download-template-btn').addEventListener('click', () => {
    downloadCSV('mau_tu_vung_ielts.csv', [
      ['term', 'type', 'pos', 'ipa', 'vi', 'field', 'example', 'exampleVi', 'tip'],
      ['recycle', 'keyword', 'v', '/ˌriːˈsaɪ.kəl/', 'tái chế', 'general', 'Remember to recycle glass and paper containers.', 'Hãy nhớ tái chế hộp thủy tinh và giấy.', 'Collocation: recycle waste / plastic']
    ]);
    showToast('Đã tải file mẫu CSV!', 'sky');
  });

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const rows = [['topic', 'term', 'type', 'pos', 'ipa', 'vi', 'field', 'status', 'example', 'tip']];
    getScopedVocab().forEach(v => {
      rows.push([v.topicName, v.term, v.type, v.pos, v.ipa, v.vi, v.field, isLearned(v.uid) ? 'Đã thuộc' : 'Chưa thuộc', v.example, v.tip]);
    });
    downloadCSV('so_tay_ielts_tien_do.csv', rows);
    showToast('Đã xuất danh sách từ & tiến độ ra file CSV!', 'mint');
  });

  document.getElementById('import-file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(reader.result);
          if (parsed && parsed.name && Array.isArray(parsed.vocab)) {
            const id = slugifyTopic(parsed.id || parsed.name) + '-' + Date.now().toString().slice(-3);
            appState.customTopics.push({ ...parsed, id });
            saveLocalState();
            setActiveTopic(id);
            showToast(`Đã nạp chủ đề "${parsed.name}" (${parsed.vocab.length} từ)!`, 'mint');
          } else {
            showToast('File JSON chủ đề chưa đúng định dạng.', 'pink');
          }
        } else {
          const lines = reader.result.split(/\r?\n/).filter(l => l.trim());
          const targetTopicId = appState.activeTopicId !== 'all' ? appState.activeTopicId : (getAllTopics()[0]?.id || 'changing-plans');
          let added = 0;
          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map(c => c.replace(/^"|"$/g, '').trim());
            if (cols[0] && cols[4]) {
              appState.customWords.unshift({
                id: 'csv_' + Date.now() + '_' + i,
                topicId: targetTopicId,
                term: cols[0],
                type: cols[1] === 'collocation' ? 'collocation' : 'keyword',
                pos: cols[2] || 'n/v',
                ipa: cols[3] || '',
                vi: cols[4],
                field: cols[5] || 'general',
                related: [],
                example: cols[6] || '',
                exampleVi: cols[7] || '',
                tip: cols[8] || 'Nhập từ file CSV.',
                day: 'CSV',
                art: 'study'
              });
              added++;
            }
          }
          saveLocalState();
          renderTopicSelectors();
          applyFlashcardFilters();
          refreshCurrentView();
          showToast(`Đã nạp ${added} từ vựng từ file CSV!`, 'mint');
        }
      } catch (err) {
        showToast('Không đọc được file này. Hãy kiểm tra định dạng CSV/JSON.', 'pink');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  });

  // Modal: Settings & Full Progress Backup
  const settingsModal = document.getElementById('settings-modal');
  const openSettings = () => {
    document.getElementById('settings-username').value = appState.userName;
    document.getElementById('settings-goal').value = appState.goalTitle;
    document.getElementById('settings-accent').value = appState.accent;
    settingsModal.classList.remove('hidden');
  };
  document.getElementById('btn-open-settings').addEventListener('click', openSettings);
  document.getElementById('edit-profile-trigger').addEventListener('click', openSettings);
  document.getElementById('close-settings-btn').addEventListener('click', () => settingsModal.classList.add('hidden'));

  document.getElementById('settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    appState.userName = document.getElementById('settings-username').value.trim() || 'Hoàng';
    appState.goalTitle = document.getElementById('settings-goal').value.trim() || 'Mục tiêu IELTS A1 → A1+';
    appState.accent = document.getElementById('settings-accent').value || 'en-GB';
    saveLocalState();
    settingsModal.classList.add('hidden');
    refreshCurrentView();
    showToast('Đã lưu cài đặt sổ tay! ✨', 'mint');
  });

  document.getElementById('btn-export-backup').addEventListener('click', () => {
    downloadJSON(`sotay-ielts-backup-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      data: JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    });
    showToast('Đã tải xuống file sao lưu tiến độ!', 'sky');
  });

  document.getElementById('input-import-backup').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const payload = parsed.data || parsed;
        if (!payload || typeof payload !== 'object') throw new Error('Invalid');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        loadLocalState();
        renderTopicSelectors();
        applyFlashcardFilters();
        refreshCurrentView();
        settingsModal.classList.add('hidden');
        showToast('Khôi phục toàn bộ tiến độ thành công! 🎉', 'mint');
      } catch (err) {
        showToast('File sao lưu không hợp lệ.', 'pink');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  });
}

/* Boot Application */
document.addEventListener('DOMContentLoaded', async () => {
  loadLocalState();
  bindAllEvents();
  try {
    await loadRemoteTopics(false);
  } catch (err) {
    console.error(err);
    showToast('Không thể tải data/topics.json (hãy mở qua link web hoặc server).', 'pink');
  }
  renderTopicSelectors();
  applyFlashcardFilters();
  switchTab('today');
});
