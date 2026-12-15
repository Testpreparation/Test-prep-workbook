(() => {
  'use strict';
  const STORAGE_KEY = 'nurse_plus_exam_session_v1';
  const DURATION_MS = 30 * 60 * 1000;
  let state = null;
  let timerId = null;
  let exitHandler = () => { location.reload(); };

  const $ = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const validQuestions = questions => Array.isArray(questions) && questions.length >= 50 &&
    questions.every(q => q && q._npExamExplicitOptions === true && !q.enableKeyboard && !q.wordBox && q.answerMode !== 'truefalse-term' &&
      Array.isArray(q.options) && q.options.length >= 2 &&
      q.options.every(option => typeof option === 'string' || typeof option === 'number') &&
      Array.isArray(q.answers) && q.answers.length > 0 &&
      q.answers.every(a => Number.isInteger(a) && a >= 0 && a < q.options.length));

  function persist() {
    if (state) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  function recordHistory(eventType, extra = {}) {
    if (!state || typeof window.recordExamPresenceEvent !== 'function') return;
    window.recordExamPresenceEvent(eventType, {
      subjectId: state.subjectId || '',
      subjectName: state.subject || '',
      modeName: '本番モード',
      semester: state.semester || '',
      roundName: state.roundName || '',
      questionCount: 50,
      timeLimitSeconds: 1800,
      elapsedSeconds: Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000)),
      ...extra
    });
  }
  function removeTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }
  function getRoot() {
    let root = document.getElementById('np-exam-screen');
    if (!root) {
      root = $('main', 'np-exam-screen');
      root.id = 'np-exam-screen';
      root.setAttribute('aria-live', 'polite');
      document.body.appendChild(root);
    }
    return root;
  }
  function updateTimer() {
    if (!state) return;
    const left = Math.max(0, state.deadline - Date.now());
    const min = String(Math.floor(left / 60000)).padStart(2, '0');
    const sec = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
    const el = document.getElementById('np-exam-countdown');
    if (el) el.textContent = min + ':' + sec;
    if (left <= 0) finish(true);
  }
  function startTimer() {
    removeTimer();
    updateTimer();
    timerId = setInterval(updateTimer, 250);
  }
  function showQuestion() {
    if (!state) return;
    const root = getRoot();
    root.replaceChildren();
    root.classList.remove('hidden');
    const q = state.questions[state.index];
    const header = $('header', 'np-exam-header');
    const title = $('div', 'np-exam-title', state.subject || '本番モード');
    const headerActions = $('div', 'np-exam-header-actions');
    const timer = $('strong', 'np-exam-timer');
    timer.id = 'np-exam-countdown';
    const abort = $('button', 'np-exam-button secondary np-exam-abort', '中断');
    abort.type = 'button';
    abort.addEventListener('click', () => {
      if (!confirm('本番モードを中断して設定画面に戻りますか？\n回答内容は保存されません。')) return;
      recordHistory('exam_abort');
      state = null;
      removeTimer();
      localStorage.removeItem(STORAGE_KEY);
      root.classList.add('hidden');
      exitHandler();
    });
    headerActions.append(timer, abort);
    header.append(title, headerActions);
    const progress = $('p', 'np-exam-progress', '問題 ' + (state.index + 1) + ' / 50');
    const card = $('section', 'np-exam-card');
    card.append($('h2', 'np-exam-question', q.q || '問題文がありません'));
    if (q.image) {
      const img = $('img', 'np-exam-image');
      img.src = q.image;
      img.alt = '問題画像';
      card.append(img);
    }
    const options = $('div', 'np-exam-options');
    q.options.forEach((option, idx) => {
      const label = $('label', 'np-exam-option');
      const input = $('input');
      input.type = q.isMultiple ? 'checkbox' : 'radio';
      input.name = 'np-exam-answer';
      input.value = String(idx);
      input.checked = (state.answers[state.index] || []).includes(idx);
      input.addEventListener('change', () => {
        let selected = state.answers[state.index] || [];
        if (q.isMultiple) {
          selected = input.checked ? [...selected, idx] : selected.filter(x => x !== idx);
        } else selected = [idx];
        state.answers[state.index] = selected;
        persist();
        const allAnswered = state.answers.every((answer, questionIndex) => {
          const required = state.questions[questionIndex].answers.length;
          return Array.isArray(answer) && answer.length >= Math.max(1, required);
        });
        if (allAnswered) finish(false);
      });
      label.append(input, $('span', '', String(option)));
      options.append(label);
    });
    card.append(options);
    const nav = $('nav', 'np-exam-nav');
    const prev = $('button', 'np-exam-button secondary', '前の問題');
    prev.disabled = state.index === 0;
    prev.addEventListener('click', () => { state.index--; persist(); showQuestion(); });
    const next = $('button', 'np-exam-button', state.index === 49 ? '提出して終了' : '次の問題');
    next.addEventListener('click', () => {
      if (state.index === 49) {
        const unanswered = state.answers.filter(a => !Array.isArray(a) || !a.length).length;
        if (unanswered && !confirm('未回答が' + unanswered + '問あります。提出しますか？')) return;
        finish(false);
      } else { state.index++; persist(); showQuestion(); }
    });
    nav.append(prev, next);
    const jump = $('div', 'np-exam-jump');
    state.questions.forEach((_, i) => {
      const b = $('button', state.answers[i]?.length ? 'answered' : '', String(i + 1));
      b.type = 'button';
      b.setAttribute('aria-label', '問題 ' + (i + 1));
      b.addEventListener('click', () => { state.index = i; persist(); showQuestion(); });
      jump.append(b);
    });
    root.append(header, progress, card, nav, jump);
    updateTimer();
    if (typeof window.sendPresenceStudyProgress === 'function') {
      window.sendPresenceStudyProgress({
        status: 'studying', subjectName: state.subject || '本番モード', modeName: '本番モード',
        answeredCount: state.answers.filter(answer => Array.isArray(answer) && answer.length > 0).length,
        totalCount: 50, currentQuestion: state.index + 1, startedAt: state.startedAt
      });
    }
  }
  function finish(timeout) {
    if (!state || state.finished) return;
    removeTimer();
    state.finished = true;
    const questions = state.questions;
    const answers = state.answers;
    let score = 0;
    const rows = questions.map((q, i) => {
      const selected = answers[i] || [];
      const correct = selected.length === q.answers.length &&
        selected.every(a => q.answers.includes(a)) && q.answers.every(a => selected.includes(a));
      if (correct) score++;
      return { q, selected, correct, number: i + 1 };
    });
    state.result = { score, timeout: !!timeout, rows };
    recordHistory('exam_complete', { score, total: questions.length });
    localStorage.removeItem(STORAGE_KEY);
    state.result.metadata = { subjectId: state.subjectId, semester: state.semester, roundName: state.roundName };
    renderResult(state.result, state.subject, state.startedAt);
    state = null;
  }
  function loadExamQuestionPeerAccuracy(question, correct, subject, target, metadata) {
    const source = String(question?.id || question?.q || question?.question || question?.text || '');
    let hash = 2166136261;
    for (let i = 0; i < source.length; i++) { hash ^= source.charCodeAt(i); hash = Math.imul(hash, 16777619); }
    const questionId = (hash >>> 0).toString(36);
    fetch((window.NURSE_LINE_API_BASE_URL || 'https://nurse-line-system.onrender.com').replace(/\\/$/, '') + '/api/quiz-statistics/question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: localStorage.getItem('my_player_id') || sessionStorage.getItem('my_player_id') || '',
        subjectId: metadata.subjectId || '',
        semester: metadata.semester || '',
        modeName: '本番モード',
        round: metadata.roundName || '',
        questionId,
        correct: !!correct
      }),
      cache: 'no-store'
    }).then(response => response.ok ? response.json() : Promise.reject())
      .then(data => {
        if (!data.success || !Number.isFinite(Number(data.averageAccuracy))) throw new Error('invalid');
        target.textContent = '全体の平均正答率 ' + Math.round(data.averageAccuracy) + '%（' + data.participants + '人）';
      }).catch(() => target.remove());
  }

      content.append($('p', 'np-exam-explanation', row.q.exp || '解説はありません。'));
    const root = getRoot();
    root.replaceChildren();
    root.classList.remove('hidden');
    const heading = $('h1', 'np-exam-result-title', '本番モード 結果');
    const score = $('p', 'np-exam-score', result.score + ' / 50 問正解（' + Math.round(result.score / 50 * 100) + '%）');
    const note = $('p', 'np-exam-note', result.timeout ? '制限時間終了により自動提出されました。' : '試験を提出しました。');
    root.append(heading, $('p', 'np-exam-subject', subject || ''), score, note);
    const resultList = $('div', 'np-exam-result-list');
    result.rows.forEach(row => {
      const section = $('details', 'np-exam-result-item');
      const summary = $('summary', 'np-exam-result-summary');
      summary.append(
        $('span', 'np-exam-result-number', '第' + row.number + '問'),
        $('span', row.correct ? 'correct' : 'incorrect', row.correct ? '正解' : '不正解')
      );
      section.append(summary);
      const content = $('div', 'np-exam-result-content');
      content.append($('p', 'np-exam-result-question', row.q.q || '問題文がありません'));
      content.append($('p', 'np-exam-result-answer', 'あなたの回答：' + (row.selected.length ? row.selected.map(i => row.q.options[i]).join('、') : '未回答')));
      content.append($('p', 'np-exam-result-answer', '正解：' + row.q.answers.map(i => row.q.options[i]).join('、')));
      content.append($('p', 'np-exam-explanation', row.q.exp || '解説はありません。'));
      const peerRate = $('p', 'np-exam-peer-rate', '全体の平均正答率を集計中…');
      peerRate.style.cssText = 'margin:6px 0 0;color:#94a3b8;font-size:11px;line-height:1.4;';
      content.append(peerRate);
      loadExamQuestionPeerAccuracy(row.q, row.correct, subject, peerRate, result.metadata || {});
      section.append(content);
      resultList.append(section);
    });
    root.append(resultList);
    if (typeof window.sendPresenceStudyProgress === 'function') {
      window.sendPresenceStudyProgress({
        status: 'result', subjectName: subject || '本番モード', modeName: '本番モード',
        answeredCount: result.rows.filter(row => Array.isArray(row.selected) && row.selected.length > 0).length,
        totalCount: 50, currentQuestion: 50, startedAt: Number(startedAt) || Date.now()
      });
    }
    const exit = $('button', 'np-exam-button', '終了する');
    exit.addEventListener('click', () => {
      root.classList.add('hidden');
      exitHandler();
    });
    root.append(exit);
  }
  function start(questions, subject, metadata = {}) {
    if (!validQuestions(questions)) {
      alert('本番モードに対応した問題を50問確保できません。通常モードで開始してください。');
      return false;
    }
    state = {
      questions: questions.slice(0, 50).map(q => ({...q, options:[...q.options], answers:[...q.answers]})),
      answers: Array.from({length:50}, () => []),
      index: 0,
      startedAt: Date.now(),
      deadline: Date.now() + DURATION_MS,
      subject: subject || '本番モード',
      subjectId: metadata.subjectId || '',
      semester: metadata.semester || '',
      roundName: metadata.roundName || '',
      finished: false
    };
    persist();
    recordHistory('exam_start');
    showQuestion();
    startTimer();
    return true;
  }
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || saved.finished || !Array.isArray(saved.questions) || saved.questions.length !== 50 ||
          !Array.isArray(saved.answers) || saved.answers.length !== 50) return;
      if (saved.deadline <= Date.now()) {
        state = saved;
        finish(true);
        return;
      }
      state = saved;
      showQuestion();
      startTimer();
    } catch (_) { localStorage.removeItem(STORAGE_KEY); }
  }
  window.NursePlusExamMode = {
    validQuestions,
    start,
    restore,
    setExitHandler(fn) { if (typeof fn === 'function') exitHandler = fn; },
    clear() { state = null; removeTimer(); localStorage.removeItem(STORAGE_KEY); }
  };
  window.addEventListener('pagehide', () => {
    if (!state || state.finished || state.historyAbortRecorded) return;
    state.historyAbortRecorded = true;
    recordHistory('exam_abort');
  });
  document.addEventListener('DOMContentLoaded', restore, { once: true });
})();