(() => {
  'use strict';
  const API = 'https://nurse-line-system.onrender.com/api/battle';
  const state = { code:'', token:'', playerId:'', room:null, subjects:[], poll:null, clock:null, questionId:'', selected:new Set(), sending:false, ready:false };
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  async function request(path, body, method) {
    const response = await fetch(API + path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: { 'Content-Type':'application/json', ...(state.token ? { Authorization:'Bearer ' + state.token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache:'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.message || '通信に失敗しました。');
    return data;
  }
  function stopPolling() {
    if (state.poll) clearInterval(state.poll);
    if (state.clock) clearInterval(state.clock);
    state.poll = state.clock = null;
  }
  function saveSession() {
    try { sessionStorage.setItem('np_knowledge_race_session', JSON.stringify({ code:state.code, token:state.token, playerId:state.playerId })); } catch (_) {}
  }
  function clearSavedSession() { try { sessionStorage.removeItem('np_knowledge_race_session'); } catch (_) {} }
  function restoreSession() {
    try { const saved=JSON.parse(sessionStorage.getItem('np_knowledge_race_session')||'null'); if(saved&&/^\\d{6}$/.test(saved.code)&&saved.token&&saved.playerId){state.code=saved.code;state.token=saved.token;state.playerId=saved.playerId;return true;} } catch (_) {}
    return false;
  }
  function closeGame() {
    stopPolling();
    const root = $('np-battle-overlay');
    if (root) root.remove();
    state.code=''; state.token=''; state.playerId=''; state.room=null; state.questionId=''; state.selected.clear(); state.sending=false; state.ready=false;
  }
  function showMessage(message) {
    const el = $('np-battle-message');
    if (el) { el.textContent = message; el.hidden = !message; }
  }
  function createOverlay() {
    let root = $('np-battle-overlay');
    if (root) root.remove();
    root = document.createElement('div');
    root.id = 'np-battle-overlay';
    root.className = 'np-battle-overlay';
    root.innerHTML = '<section class="np-battle-shell" role="dialog" aria-modal="true" aria-label="正解数レース"><header class="np-battle-header"><div><div class="np-battle-eyebrow">NURSE＋ MULTIPLAYER</div><h2>正解数レース</h2></div><button type="button" class="np-battle-close" id="np-battle-close" aria-label="閉じる">×</button></header><div id="np-battle-content" class="np-battle-content"></div></section>';
    document.body.appendChild(root);
    $('np-battle-close').addEventListener('click', closeGame);
    root.addEventListener('click', e => { if (e.target === root) closeGame(); });
    return root;
  }
  async function loadSubjects() {
    const data = await request('/subjects', null, 'GET');
    state.subjects = data.subjects || [];
  }
  function renderHome() {
    const content = $('np-battle-content');
    content.innerHTML = '<p class="np-battle-lead">同じ科目から別々の問題に挑戦。先に10問正解した人の勝ち！</p><div class="np-battle-card"><label for="np-battle-name">プレイヤー名</label><input id="np-battle-name" maxlength="24" placeholder="プレイヤー1"><label for="np-battle-subject">対戦する科目</label><select id="np-battle-subject"><option value="">科目を選択</option>' + state.subjects.map(s => '<option value="' + escapeHtml(s.id) + '">' + escapeHtml(s.name) + '（' + s.questionCount + '問以上）</option>').join('') + '</select><button type="button" class="np-battle-primary" id="np-battle-create">ルームを作成</button></div><div class="np-battle-separator"><span>または</span></div><div class="np-battle-card"><label for="np-battle-code">ルーム番号</label><input id="np-battle-code" inputmode="numeric" maxlength="6" placeholder="6桁の番号"><button type="button" class="np-battle-secondary" id="np-battle-join">ルームに参加</button></div><p id="np-battle-message" class="np-battle-message" hidden></p><p class="np-battle-note">1問20秒・2人対戦・先に10問正解で勝利</p>';
    $('np-battle-create').addEventListener('click', createRoom);
    $('np-battle-join').addEventListener('click', joinRoom);
  }
  function playerName() { return ($('np-battle-name')?.value || '').trim() || 'プレイヤー'; }
  async function createRoom() {
    try {
      const subjectId = $('np-battle-subject').value;
      if (!subjectId) return showMessage('対戦する科目を選択してください。');
      $('np-battle-create').disabled = true;
      const data = await request('/rooms', { subjectId, name:playerName() });
      state.code=data.code; state.token=data.token; state.playerId=data.playerId; saveSession();
      startPolling();
      await refreshRoom();
    } catch(e) { showMessage(e.message); if ($('np-battle-create')) $('np-battle-create').disabled=false; }
  }
  async function joinRoom() {
    try {
      const code = ($('np-battle-code').value || '').replace(/\D/g,'');
      if (!/^\d{6}$/.test(code)) return showMessage('6桁のルーム番号を入力してください。');
      $('np-battle-join').disabled = true;
      const data = await request('/rooms/' + code + '/join', { name:playerName() });
      state.code=data.code; state.token=data.token; state.playerId=data.playerId; saveSession();
      startPolling();
      await refreshRoom();
    } catch(e) { showMessage(e.message); if ($('np-battle-join')) $('np-battle-join').disabled=false; }
  }
  function startPolling() {
    stopPolling();
    state.poll=setInterval(refreshRoom,1500);
    state.clock=setInterval(updateTimer,250);
  }
  async function ready() {
    try {
      state.ready=true;
      await request('/rooms/' + state.code + '/ready', {});
      await refreshRoom();
    } catch(e) { state.ready=false; showMessage(e.message); }
  }
  async function refreshRoom() {
    if (!state.code || !state.token) return;
    try {
      const data=await request('/rooms/' + state.code,null,'GET');
      state.room=data.room;
      renderRoom();
    } catch(e) {
      if (e.message.includes('有効期限') || e.message.includes('見つから')) { stopPolling(); showMessage(e.message); }
    }
  }
  function scoreMarkup(room) {
    return '<div class="np-battle-scores">' + room.players.map(p => '<div class="np-battle-player"><div class="np-battle-player-top"><span>' + escapeHtml(p.name) + (p.isYou?'（あなた）':'') + '</span><strong>' + p.score + '<small> / 10</small></strong></div><div class="np-battle-track"><span style="width:' + Math.min(100,p.progress*10) + '%"></span></div></div>').join('') + '</div>';
  }
  function renderRoom() {
    const room=state.room, content=$('np-battle-content');
    if (!room || !content) return;
    if (room.status==='finished') return renderResult(room);
    let html='<div class="np-battle-room-meta"><span>ルーム番号</span><strong>' + escapeHtml(room.code) + '</strong><button type="button" id="np-battle-copy">コピー</button></div><p class="np-battle-subject">' + escapeHtml(room.subject.name) + '</p>' + scoreMarkup(room);
    if (room.status==='waiting') {
      html += '<div class="np-battle-wait"><div class="np-battle-spinner"></div><h3>対戦相手を待っています</h3><p>相手にルーム番号を共有してください。2人そろったら準備完了を押してください。</p><div class="np-battle-ready-list">' + room.players.map(p=>'<span>'+(p.ready?'✓ ':'○ ')+escapeHtml(p.name)+'</span>').join('')+'</div><button type="button" class="np-battle-primary" id="np-battle-ready" ' + (state.ready?'disabled':'') + '>' + (state.ready?'準備完了・相手を待っています':'準備完了') + '</button></div>';
    } else if (room.status==='paused') {
      const left=Math.max(0,Math.ceil((room.pauseDeadline-Date.now())/1000));
      html += '<div class="np-battle-wait"><div class="np-battle-spinner"></div><h3>相手の再接続を待っています</h3><p>30秒以内に再接続すると対戦を再開します。</p><strong class="np-battle-countdown">' + left + '秒</strong></div>';
    } else if (room.status==='active') {
      const q=room.ownQuestion;
      html += '<div class="np-battle-question-head"><span>あなたの問題</span><strong id="np-battle-time">20</strong></div><div class="np-battle-question"><div class="np-battle-qno">QUESTION ' + room.questionNumber + '</div><h3>' + escapeHtml(q?.q || '問題を読み込んでいます') + '</h3><p class="np-battle-select-hint">' + (q?.isMultiple?'正しいものをすべて選択':'正しいものを1つ選択') + '</p><div class="np-battle-options">' + (q?.options || []).map((option,index)=>'<button type="button" class="np-battle-option" data-answer="' + index + '">' + '<span class="np-battle-option-no">' + (index+1) + '</span><span>' + escapeHtml(option) + '</span></button>').join('') + '</div><button type="button" id="np-battle-submit" class="np-battle-primary" disabled>回答する</button><p class="np-battle-feedback" id="np-battle-feedback"></p></div>';
    }
    content.innerHTML=html;
    $('np-battle-copy')?.addEventListener('click',()=>navigator.clipboard?.writeText(room.code).then(()=>showMessage('ルーム番号をコピーしました。')).catch(()=>showMessage('コピーできませんでした。')));
    $('np-battle-ready')?.addEventListener('click',ready);
    if(room.status==='active'&&room.ownQuestion) bindQuestion(room);
    if(room.status==='active'&&room.feedback) {
      const feedback=$('np-battle-feedback');
      if(feedback){feedback.textContent=room.feedback.message+(room.feedback.explanation?' '+room.feedback.explanation:'');feedback.className='np-battle-feedback '+room.feedback.type;}
    }
  }
  function bindQuestion(room) {
    const q=room.ownQuestion;
    if(state.questionId!==q.id){state.questionId=q.id;state.selected.clear();state.sending=false;}
    document.querySelectorAll('.np-battle-option').forEach(button=>{
      const index=Number(button.dataset.answer);
      if(state.selected.has(index))button.classList.add('selected');
      button.addEventListener('click',()=>{
        if(state.sending)return;
        if(!q.isMultiple)state.selected.clear();
        if(state.selected.has(index))state.selected.delete(index);else state.selected.add(index);
        document.querySelectorAll('.np-battle-option').forEach(b=>b.classList.toggle('selected',state.selected.has(Number(b.dataset.answer))));
        $('np-battle-submit').disabled=state.selected.size===0;
      });
    });
    $('np-battle-submit').disabled=state.selected.size===0;
    $('np-battle-submit').addEventListener('click',submitAnswer);
    updateTimer();
  }
  async function submitAnswer() {
    if(state.sending||!state.questionId||!state.selected.size)return;
    state.sending=true;
    const button=$('np-battle-submit'); if(button){button.disabled=true;button.textContent='送信中…';}
    try { await request('/rooms/'+state.code+'/answer',{questionId:state.questionId,answers:[...state.selected]}); await refreshRoom(); }
    catch(e){showMessage(e.message);await refreshRoom();}
    finally{state.sending=false;}
  }
  function updateTimer() {
    const room=state.room;
    if(!room||room.status!=='active'||!room.answerDeadline)return;
    const el=$('np-battle-time');
    if(el){const seconds=Math.max(0,Math.ceil((room.answerDeadline-Date.now())/1000));el.textContent=seconds;el.classList.toggle('urgent',seconds<=5);}
  }
  function renderResult(room) {
    stopPolling();
    const win=room.result.winner===state.playerId;
    const content=$('np-battle-content');
    content.innerHTML='<div class="np-battle-result"><div class="np-battle-result-mark">' + (win?'🏆':'📘') + '</div><h3>' + (win?'あなたの勝利！':room.result.winner?'対戦終了':'引き分け') + '</h3><p>' + escapeHtml(room.subject.name) + '</p><div class="np-battle-result-score"><div><strong>' + room.result.ownScore + '</strong><span>あなた</span></div><div><strong>' + room.result.opponentScore + '</strong><span>相手</span></div></div></div><h3 class="np-battle-review-title">間違えた問題の復習（' + room.result.wrongQuestions.length + '問）</h3>' + (room.result.wrongQuestions.length?room.result.wrongQuestions.map((q,i)=>'<article class="np-battle-review"><strong>Q'+(i+1)+'. '+escapeHtml(q.q)+'</strong><p>正解：'+q.correctAnswers.map(n=>escapeHtml(q.options[n])).join('、')+'</p>'+(q.exp?'<p>'+escapeHtml(q.exp)+'</p>':'')+'</article>').join(''):'<p class="np-battle-note">間違えた問題はありません。全問正解です！</p>')+'<button type="button" class="np-battle-primary" id="np-battle-finish">閉じる</button>';
    $('np-battle-finish').addEventListener('click',()=>{clearSavedSession();closeGame();});
  }
  async function openGame() {
    createOverlay();
    $('np-battle-content').innerHTML='<p class="np-battle-loading">対戦状況を確認しています…</p>';
    if (restoreSession()) { startPolling(); await refreshRoom(); return; }
    $('np-battle-content').innerHTML='<p class="np-battle-loading">対戦できる科目を読み込んでいます…</p>';
    try { await loadSubjects(); renderHome(); }
    catch(e){$('np-battle-content').innerHTML='<p class="np-battle-message">'+escapeHtml(e.message)+'</p><button type="button" class="np-battle-secondary" id="np-battle-retry">再試行</button>';$('np-battle-retry')?.addEventListener('click',openGame);}
  }
  function installEntry() {
    const drawer=document.querySelector('#nav-drawer .mt-6.space-y-2\\.5') || document.querySelector('#nav-drawer .mt-6');
    if(drawer&&!$('np-battle-entry')){
      const button=document.createElement('button');
      button.id='np-battle-entry';button.type='button';button.className='w-full text-left px-4 py-3 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-300/40 text-violet-700 text-xs transition flex items-center gap-3';
      button.innerHTML='<span class="px-2 py-0.5 rounded bg-violet-500/10 border border-violet-300/40 font-mono text-violet-600 text-[10px] font-bold">VS</span><span class="font-medium">2人対戦（正解数レース）</span>';
      button.addEventListener('click',()=>{window.closeNavDrawer?.();openGame();});
      drawer.appendChild(button);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installEntry);else installEntry();
  document.addEventListener('click',event=>{if(event.target.closest('[onclick*="toggleNavDrawer"]'))setTimeout(installEntry,50);});
})();