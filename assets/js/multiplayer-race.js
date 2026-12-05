(() => {
  'use strict';
  const API = (window.NURSE_LINE_API_BASE_URL || 'https://nurse-line-system.onrender.com').replace(/\/$/, '');
  const STORE_KEY = 'np_multiplayer_race_session';
  let session = null, state = null, pollTimer = null, busy = false;
  const css = "#np-race-overlay{position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.62);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:14px}#np-race-panel{width:min(100%,560px);max-height:min(92vh,850px);overflow:auto;background:#fff;border:1px solid #e9def5;border-radius:24px;box-shadow:0 24px 80px rgba(15,23,42,.28);color:#1e293b}#np-race-panel button:disabled{opacity:.5;cursor:not-allowed}.np-race-btn{width:100%;border-radius:13px;padding:12px 14px;font-size:13px;font-weight:700}.np-race-primary{background:#7560a5;color:#fff}.np-race-secondary{background:#f5f1fa;color:#5d4b7c;border:1px solid #e8def3}.np-race-input,.np-race-select{width:100%;border:1px solid #e5dced;border-radius:12px;padding:12px;background:#fff;color:#334155;font-size:14px}.np-race-option{display:block;width:100%;text-align:left;border:1px solid #e8e1ef;background:#fff;border-radius:13px;padding:13px;margin-top:9px;font-size:13px;color:#334155}.np-race-muted{color:#8b8298;font-size:11px}";
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  const overlay = document.createElement('div'); overlay.id = 'np-race-overlay';
  overlay.innerHTML = '<section id="np-race-panel" role="dialog" aria-modal="true" aria-label="正解数レース"><header style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #eee8f4"><div><div style="font-size:10px;letter-spacing:.2em;color:#9582b4;font-weight:700">NURSE＋ MULTIPLAYER</div><div style="font-size:19px;font-weight:800;margin-top:3px">正解数レース</div></div><button type="button" id="np-race-close" style="width:36px;height:36px;border-radius:50%;background:#f5f1fa;color:#716080;font-size:20px">×</button></header><main id="np-race-content" style="padding:20px"></main></section>';
  document.body.appendChild(overlay);
  const content = overlay.querySelector('#np-race-content');
  const closeButton = overlay.querySelector('#np-race-close');
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function show(html){content.innerHTML=html;}
  function save(){if(session)sessionStorage.setItem(STORE_KEY,JSON.stringify(session));else sessionStorage.removeItem(STORE_KEY);}
  function restore(){try{const x=JSON.parse(sessionStorage.getItem(STORE_KEY)||'null');if(x&&/^\d{6}$/.test(x.code)&&/^[a-f0-9]{64}$/i.test(x.token))session=x;}catch(_){}}
  function headers(){return session?{Authorization:'Bearer '+session.token}:{};}
  async function api(path,opts){const r=await fetch(API+path,{...opts,headers:{'Content-Type':'application/json',...(opts&&opts.headers||{})},cache:'no-store'});const d=await r.json().catch(()=>({}));if(!r.ok||d.success===false)throw new Error(d.message||'通信に失敗しました。');return d;}
  function error(e){content.insertAdjacentHTML('afterbegin','<div style="padding:10px 12px;border-radius:12px;background:#fff1f2;color:#be123c;font-size:12px;margin-bottom:12px">'+esc(e.message)+'</div>');}
  async function open(){overlay.style.display='flex';restore();if(session){try{state=await getState();render();poll();return;}catch(_){session=null;save();}}home();}
  function close(){overlay.style.display='none';}
  const SUBJECT_LABELS={psychology:'心理学',mind_behavior:'こころと行動',medical_intro:'医療概論',physiology:'生理学',biochemistry:'生化学',microbiology:'微生物学',anatomy:'解剖学',nursing_method:'看護学方法論Ⅰ',public_health_nursing:'公衆衛生看護学概論',public_health:'公衆衛生学',nutrition:'栄養学',pathology:'病理学',medical_welfare:'医療福祉概論',constitution:'日本国憲法',pharmacology:'薬理学',statistics:'統計学',nursing_method_3:'看護学方法論Ⅲ',nursing_method_4:'看護学方法論Ⅳ'};
  const SUBJECT_KEYS=Object.keys(SUBJECT_LABELS).sort((a,b)=>b.length-a.length);
  let localSubjectBanks=new Map();
  function canonicalSubject(key){return SUBJECT_KEYS.find(id=>key===id||key.startsWith(id+'_')||key.startsWith(id+'-'))||key;}
  function getLocalSubjectBanks(){
    const db=window.QUIZ_DB&&typeof window.QUIZ_DB==='object'?window.QUIZ_DB:{};
    const banks=new Map();
    Object.entries(db).forEach(([key,questions])=>{
      if(!Array.isArray(questions)||!questions.length)return;
      const id=canonicalSubject(key);
      const bank=banks.get(id)||{id,name:SUBJECT_LABELS[id]||id,questionCount:0,data:{}};
      bank.data[key]=questions;
      bank.questionCount+=questions.length;
      banks.set(id,bank);
    });
    return [...banks.values()].filter(item=>item.questionCount>=2).sort((a,b)=>a.name.localeCompare(b.name,'ja'));
  }
  async function home(){
    show('<div style="text-align:center;margin:3px 0 20px"><div style="font-size:13px;color:#74648d">友達と看護の問題で競争しよう</div><div class="np-race-muted" style="margin-top:5px">2人対戦・1問20秒・先に10問正解で勝利</div></div><div style="display:grid;gap:12px"><div style="padding:15px;border:1px solid #e9e1f1;border-radius:16px"><div style="font-weight:800;font-size:14px;margin-bottom:10px">ルームを作成</div><label class="np-race-muted">対戦する科目</label><select id="np-race-subject" class="np-race-select" style="margin-top:6px"><option>読み込み中...</option></select><button id="np-race-create" class="np-race-btn np-race-primary" style="margin-top:12px">ルームを作成する</button></div><div style="padding:15px;border:1px solid #e9e1f1;border-radius:16px"><div style="font-weight:800;font-size:14px;margin-bottom:10px">ルームに参加</div><input id="np-race-code" class="np-race-input" inputmode="numeric" maxlength="6" placeholder="6桁の部屋番号"><button id="np-race-join" class="np-race-btn np-race-secondary" style="margin-top:10px">参加する</button></div></div>');
    const sel=content.querySelector('#np-race-subject');
    localSubjectBanks=getLocalSubjectBanks();
    if(localSubjectBanks.length){
      sel.innerHTML=localSubjectBanks.map(item=>'<option value="'+esc(item.id)+'">'+esc(item.name)+'（'+Number(item.questionCount)+'問）</option>').join('');
    }else{
      try{const d=await api('/api/multiplayer/race/subjects');if(!d.subjects?.length)throw new Error('対戦できる問題がありません。');sel.innerHTML=d.subjects.map(item=>'<option value="'+esc(item.id)+'">'+esc(item.name)+'（'+Number(item.questionCount||0)+'問）</option>').join('');}
      catch(e){sel.innerHTML='<option value="">問題データを取得できません</option>';content.querySelector('#np-race-create').disabled=true;error(new Error('問題データを読み込めませんでした。アプリを再読み込みしてください。'));}
    }
    content.querySelector('#np-race-create').addEventListener('click',createRoom);content.querySelector('#np-race-join').addEventListener('click',joinRoom);
  }
  async function createRoom(){if(busy)return;busy=true;const b=content.querySelector('#np-race-create');b.disabled=true;try{const subjectId=content.querySelector('#np-race-subject').value;const bank=localSubjectBanks.find(item=>item.id===subjectId);const d=await api('/api/multiplayer/race/rooms',{method:'POST',body:JSON.stringify({subjectId,questionData:bank?.data||{}})});session={code:d.code,token:d.token,role:d.role};save();state=d.room;render();poll();}catch(e){error(e);b.disabled=false;}finally{busy=false;}}
  async function joinRoom(){if(busy)return;const code=content.querySelector('#np-race-code').value.trim();if(!/^\d{6}$/.test(code)){error(new Error('6桁の部屋番号を入力してください。'));return;}busy=true;const b=content.querySelector('#np-race-join');b.disabled=true;try{const d=await api('/api/multiplayer/race/rooms/'+code+'/join',{method:'POST',body:'{}'});session={code:d.code,token:d.token,role:d.role};save();state=d.room;render();poll();}catch(e){error(e);b.disabled=false;}finally{busy=false;}}
  async function getState(){return api('/api/multiplayer/race/rooms/'+session.code,{headers:headers()});}
  async function ready(){if(busy)return;busy=true;try{state=await api('/api/multiplayer/race/rooms/'+session.code+'/ready',{method:'POST',headers:headers(),body:'{}'});render();poll();}catch(e){error(e);}finally{busy=false;}}
  function poll(){stopPoll();pollTimer=setInterval(async()=>{if(!session||busy)return;try{state=await getState();render();if(state.status==='finished')stopPoll();}catch(e){if(/セッション|参加者/.test(e.message)){stopPoll();session=null;save();home();}}},1200);}
  function stopPoll(){if(pollTimer)clearInterval(pollTimer);pollTimer=null;}
  function leave(){stopPoll();session=null;state=null;save();home();}
  function render(){
    if(!state)return;
    if(state.status==='waiting'){
      show('<div style="text-align:center"><div class="np-race-muted">ルーム番号</div><div style="font-size:36px;font-weight:900;letter-spacing:.16em;color:#705a9b;margin:5px 0 8px">'+esc(state.code)+'</div><div style="font-size:13px;color:#756b80">'+esc(state.subject)+'で対戦します</div><div style="margin:18px 0;padding:14px;background:#f8f5fb;border-radius:14px;font-size:12px;color:#756b80">'+(state.opponent?'相手が参加しました。2人とも準備完了すると開始します。':'相手の参加を待っています。部屋番号を友達に共有してください。')+'</div><button id="np-race-copy" class="np-race-btn np-race-secondary" style="margin-bottom:9px">番号をコピー</button><button id="np-race-ready" class="np-race-btn np-race-primary" '+(state.me.ready||!state.opponent?'disabled':'')+'>'+(state.me.ready?'準備完了・相手を待っています':'準備完了')+'</button><button id="np-race-leave" class="np-race-btn np-race-secondary" style="margin-top:8px">ルームを閉じる</button></div>');
      content.querySelector('#np-race-copy').onclick=()=>navigator.clipboard?.writeText(state.code);content.querySelector('#np-race-ready').onclick=ready;content.querySelector('#np-race-leave').onclick=leave;return;
    }
    if(state.status==='paused'){const secs=Math.max(0,Math.ceil((Number(state.pausedUntil)-Date.now())/1000));show('<div style="text-align:center;padding:28px 8px"><div style="font-size:34px">⌛</div><div style="font-weight:800;font-size:17px;margin-top:10px">相手の再接続を待っています</div><div style="font-size:13px;color:#81778e;margin-top:8px">残り '+secs+' 秒</div><div class="np-race-muted" style="margin-top:5px">30秒以内に戻れば対戦を再開します。</div></div>');return;}
    if(state.status==='finished'){
      const won=state.result?.winner===session.role;const wrong=state.result?.myWrongQuestions||[];const rows=wrong.map((q,i)=>'<div style="padding:11px 0;border-top:1px solid #f0ebf5"><div style="font-size:12px;font-weight:700">'+(i+1)+'. '+esc(q.question)+'</div><div style="font-size:11px;color:#7c6a9d;margin-top:5px">正解：'+esc(q.options?.[q.correctIndex]||'')+'</div>'+(q.explanation?'<div style="font-size:11px;color:#81778e;margin-top:4px">'+esc(q.explanation)+'</div>':'')+'</div>').join('');
      show('<div style="text-align:center"><div style="font-size:42px">'+(won?'🏆':'📘')+'</div><div style="font-size:24px;font-weight:900;margin-top:5px;color:#6e5897">'+(won?'勝利！':'対戦終了')+'</div><div style="font-size:13px;color:#81778e;margin-top:6px">あなた '+state.me.score+'問 ／ 相手 '+(state.opponent?.score??'—')+'問</div><div class="np-race-muted" style="margin-top:4px">'+(state.result?.reason==='opponent_disconnected'?'相手の再接続が確認できませんでした。':state.result?.reason==='both_disconnected'?'両者の接続が切れたため対戦を終了しました。':'どちらかが10問正解しました。')+'</div></div><div style="margin-top:18px;padding-top:15px;border-top:1px solid #eee8f4"><div style="font-weight:800;font-size:13px;margin-bottom:9px">今回の復習（'+wrong.length+'問）</div>'+(rows||'<div class="np-race-muted">間違えた問題はありません。</div>')+'</div><button id="np-race-home" class="np-race-btn np-race-primary" style="margin-top:16px">閉じる</button>');
      content.querySelector('#np-race-home').onclick=leave;return;
    }
    if(state.status==='active'){
      const q=state.me.question;if(!q){show('<div style="text-align:center;padding:24px">次の問題を準備しています…</div>');return;}
      const left=Math.max(0,Math.ceil((Number(q.deadlineAt)-Date.now())/1000));const own=Number(state.me.score)||0;const opp=Number(state.opponent?.score)||0;
      const options=(q.options||[]).map((v,i)=>'<button type="button" class="np-race-option" data-answer="'+i+'">'+(i+1)+'. '+esc(v)+'</button>').join('');
      show('<div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:15px"><div style="flex:1"><div class="np-race-muted">あなた</div><div style="font-size:24px;font-weight:900;color:#6f5899">'+own+'<span style="font-size:11px;color:#9a91a4"> / 10</span></div><div style="height:6px;border-radius:9px;background:#eee9f4;overflow:hidden"><div style="height:100%;width:'+Math.min(100,own*10)+'%;background:#8a72b5"></div></div></div><div class="np-race-muted" style="align-self:center">VS</div><div style="flex:1;text-align:right"><div class="np-race-muted">相手</div><div style="font-size:24px;font-weight:900;color:#6f5899">'+opp+'<span style="font-size:11px;color:#9a91a4"> / 10</span></div><div style="height:6px;border-radius:9px;background:#eee9f4;overflow:hidden"><div style="height:100%;width:'+Math.min(100,opp*10)+'%;background:#c0afd9;margin-left:auto"></div></div></div></div><div style="display:flex;justify-content:space-between;margin-bottom:9px"><span class="np-race-muted">'+esc(state.subject)+'</span><span style="font-size:13px;font-weight:800;color:'+(left<=5?'#dc6473':'#76628f')+'">残り '+left+' 秒</span></div><div style="height:5px;background:#eee9f4;border-radius:8px;overflow:hidden;margin-bottom:16px"><div style="height:100%;width:'+(left/20*100)+'%;background:#9a83c2"></div></div><div style="font-size:15px;line-height:1.7;font-weight:800;color:#334155">'+esc(q.question)+'</div><div id="np-race-options">'+options+'</div><div class="np-race-muted" style="margin-top:12px;text-align:center">正解するとゲージが1つ進みます</div>');
      content.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(q.id,Number(b.dataset.answer)));
    }
  }
  async function answer(questionId,selectedIndex){if(busy)return;busy=true;content.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);try{state=await api('/api/multiplayer/race/rooms/'+session.code+'/answer',{method:'POST',headers:headers(),body:JSON.stringify({questionId,selectedIndex})});render();}catch(e){error(e);try{state=await getState();render();}catch(_){}}finally{busy=false;}}
  closeButton.onclick=close;overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session)getState().then(s=>{state=s;render();}).catch(()=>{});});
  // 対戦の起動ボタンはハンバーガーメニュー内にのみ配置する。
  window.NursePlusMultiplayerRace={open,close};
})();