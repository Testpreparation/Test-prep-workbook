(() => {
  'use strict';
  const API = 'https://nurse-line-system.onrender.com';
  let subjects = [], dates = {}, monthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const daysLeft = date => {
    const [y,m,d] = date.split('-').map(Number);
    const target = Date.UTC(y,m-1,d), now = new Date();
    const today = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    return Math.ceil((target-today)/86400000);
  };
  async function load() {
    const response = await fetch(API + '/api/exam-dates', {cache:'no-store'});
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.message || '試験日程を取得できませんでした。');
    subjects = Array.isArray(data.subjects) ? data.subjects : [];
    dates = data.items && typeof data.items === 'object' ? data.items : {};
    renderCountdowns();
    renderCalendar();
    renderAdminList();
  }
  function countdownText(item) {
    const n = daysLeft(item.date);
    if (n < 0) return '試験終了';
    if (n === 0) return '本日試験';
    return '残り ' + n + '日';
  }
  function renderCountdowns() {
    const registered = subjects.filter(s => s && s.id && dates[s.id] && dates[s.id].date);
    document.querySelectorAll('[data-np-exam-subject-id]').forEach(node => {
      const id = node.getAttribute('data-np-exam-subject-id');
      const item = dates[id];
      let badge = node.querySelector('.np-exam-countdown');
      if (!item || !item.date) { badge?.remove(); return; }
      if (!badge) { badge = document.createElement('div'); badge.className = 'np-exam-countdown'; badge.style.cssText = 'display:block;font-size:10px;line-height:1.2;margin-top:2px;color:#527f91;white-space:nowrap;'; node.appendChild(badge); }
      const label = countdownText(item) + ' ・ ' + item.date.replaceAll('-','/');
      if (badge.textContent !== label) badge.textContent = label;
    });
    document.querySelectorAll('#bottom-menu-subject-list-container button[onclick*="selectSubject("]').forEach(card => {
      const match = card.getAttribute('onclick')?.match(/selectSubject\('([^']+)'\)/);
      if (!match) return;
      const item = dates[match[1]];
      let badge = card.querySelector('.np-exam-countdown');
      if (!item?.date) { badge?.remove(); return; }
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'np-exam-countdown';
        badge.style.cssText = 'display:block;position:absolute;left:21px;bottom:5px;font-size:8px !important;line-height:1; margin:0;color:#7895a0;letter-spacing:-0.2px;white-space:nowrap;pointer-events:none;max-width:calc(100% - 112px);overflow:hidden;text-overflow:ellipsis;';
        card.appendChild(badge);
      }
      const label = countdownText(item);
      if (badge.textContent !== label) badge.textContent = label;
    });
  }
  function ensureCalendarModal() {
    if (document.getElementById('np-exam-calendar-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'np-exam-calendar-modal';
    modal.className = 'hidden fixed inset-0 z-[95] bg-slate-950/90 backdrop-blur-sm p-3 flex items-center justify-center';
    modal.innerHTML = `<section class="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100">
      <header class="flex items-center justify-between mb-4"><h2 class="text-base font-semibold">試験カレンダー</h2><button type="button" data-close class="text-slate-400 px-2">✕</button></header>
      <div class="flex items-center justify-between mb-3"><button type="button" data-prev class="px-3 py-1 rounded bg-slate-800">‹</button><strong data-month class="text-sm"></strong><button type="button" data-next class="px-3 py-1 rounded bg-slate-800">›</button></div>
      <div class="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500 mb-1"><span>日</span><span>月</span><span>火</span><span>水</span><span>木</span><span>金</span><span>土</span></div>
      <div data-days class="grid grid-cols-7 gap-1"></div><div data-list class="mt-4 space-y-2"></div>
      <footer class="mt-4 text-right"><button type="button" data-close class="px-4 py-2 rounded-lg bg-slate-800 text-xs">閉じる</button></footer></section>`;
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) modal.classList.add('hidden'); });
    modal.querySelector('[data-prev]').addEventListener('click', () => { monthCursor.setMonth(monthCursor.getMonth()-1); renderCalendar(); });
    modal.querySelector('[data-next]').addEventListener('click', () => { monthCursor.setMonth(monthCursor.getMonth()+1); renderCalendar(); });
    document.body.appendChild(modal);
  }
  function renderCalendar() {
    const modal = document.getElementById('np-exam-calendar-modal');
    if (!modal) return;
    const y=monthCursor.getFullYear(), m=monthCursor.getMonth();
    modal.querySelector('[data-month]').textContent = y + '年' + (m+1) + '月';
    const first=new Date(y,m,1).getDay(), last=new Date(y,m+1,0).getDate();
    const days=modal.querySelector('[data-days]');
    days.innerHTML = Array.from({length:first},()=>'<span></span>').join('') + Array.from({length:last},(_,i)=>{
      const d=String(i+1).padStart(2,'0'), key=y+'-'+String(m+1).padStart(2,'0')+'-'+d;
      const entries=subjects.filter(s=>dates[s.id]?.date===key);
      return '<button type="button" data-date="'+key+'" class="min-h-10 rounded-lg border '+(entries.length?'border-sky-400/50 bg-sky-500/15 text-sky-200':'border-slate-800 text-slate-400')+' text-xs">'+(i+1)+(entries.length?'<span class="block text-[8px]">●</span>':'')+'</button>';
    }).join('');
    const list=modal.querySelector('[data-list]');
    const entries=subjects.filter(s=>dates[s.id]?.date && dates[s.id].date.slice(0,7)===y+'-'+String(m+1).padStart(2,'0')).sort((a,b)=>dates[a.id].date.localeCompare(dates[b.id].date));
    list.innerHTML=entries.length?entries.map(s=>'<div class="rounded-lg bg-slate-800/70 px-3 py-2 flex justify-between gap-3"><div><div class="text-xs font-medium">'+esc(s.name)+'</div><div class="text-[10px] text-slate-400">'+esc(dates[s.id].title||'試験')+'</div></div><div class="text-right shrink-0"><div class="text-xs text-sky-300">'+esc(dates[s.id].date)+'</div><div class="text-[10px] text-slate-400">'+esc(countdownText(dates[s.id]))+'</div></div></div>').join(''):'<p class="text-center text-[11px] text-slate-500 py-3">この月の試験予定はありません。</p>';
    days.querySelectorAll('[data-date]').forEach(btn=>btn.addEventListener('click',()=>{const date=btn.dataset.date;const item=subjects.filter(s=>dates[s.id]?.date===date);if(item.length)list.innerHTML=item.map(s=>'<div class="rounded-lg bg-slate-800 p-3 text-xs">'+esc(s.name)+'：'+esc(dates[s.id].title||'試験')+'</div>').join('');}));
  }
  function openCalendar(){ensureCalendarModal();renderCalendar();document.getElementById('np-exam-calendar-modal').classList.remove('hidden');}
  function ensureAdminPanel() {
    const modal=document.getElementById('modal-admin');
    if(!modal || document.getElementById('np-exam-admin-panel')) return;
    const panel=document.createElement('section');
    panel.id='np-exam-admin-panel';
    panel.className='p-4 rounded-xl bg-slate-900/80 border border-sky-500/25 space-y-3';
    panel.innerHTML='<div class="text-xs font-semibold text-sky-300">試験日程の登録・管理</div><p class="text-[10px] text-slate-400">登録した日程は全利用者に共通表示されます。</p><select id="np-exam-subject" class="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs"></select><input id="np-exam-date" type="date" class="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200"><input id="np-exam-title" maxlength="80" placeholder="試験名（任意）" class="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs"><button id="np-exam-save" type="button" class="w-full py-2 rounded-lg bg-sky-700 text-white text-xs">日程を保存</button><div id="np-exam-admin-list" class="space-y-2"></div>';
    const header=modal.querySelector('.glass-card > div');
    (header?.nextElementSibling || modal.querySelector('.glass-card')).before(panel);
    panel.querySelector('#np-exam-save').addEventListener('click',saveAdminDate);
  }
  function renderAdminList() {
    ensureAdminPanel();
    const select=document.getElementById('np-exam-subject'), list=document.getElementById('np-exam-admin-list');
    if(!select || !list) return;
    const current=select.value;
    select.innerHTML=subjects.filter(s=>s && s.id && s.visible!==false).map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('');
    if(subjects.some(s=>s.id===current)) select.value=current;
    const records=subjects.filter(s=>dates[s.id]?.date);
    list.innerHTML=records.length?records.map(s=>'<div class="flex items-center justify-between gap-2 rounded-lg bg-slate-950 px-3 py-2"><div class="min-w-0"><div class="text-[11px] text-slate-200">'+esc(s.name)+'</div><div class="text-[10px] text-slate-400">'+esc(dates[s.id].date)+' '+esc(dates[s.id].title||'')+'</div></div><button type="button" data-edit="'+esc(s.id)+'" class="text-[10px] text-sky-300">編集</button><button type="button" data-delete="'+esc(s.id)+'" class="text-[10px] text-rose-300">削除</button></div>').join(''):'<p class="text-[10px] text-slate-500">登録済みの日程はありません。</p>';
    list.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>{select.value=b.dataset.edit;document.getElementById('np-exam-date').value=dates[b.dataset.edit].date;document.getElementById('np-exam-title').value=dates[b.dataset.edit].title||'';}));
    list.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>saveAll(Object.entries(dates).filter(([id])=>id!==b.dataset.delete).map(([subjectId,v])=>({subjectId,date:v.date,title:v.title||''})))));
  }
  async function saveAll(items) {
    const token=sessionStorage.getItem('nurse_line_admin_session');
    if(!token) throw new Error('管理者ログインが必要です。');
    const r=await fetch(API+'/api/admin/exam-dates',{method:'PUT',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({items})});
    const d=await r.json();if(!r.ok||!d.success)throw new Error(d.message||'保存に失敗しました。');
    dates=d.items||{};renderCountdowns();renderCalendar();renderAdminList();
  }
  async function saveAdminDate() {
    const id=document.getElementById('np-exam-subject')?.value, date=document.getElementById('np-exam-date')?.value, title=document.getElementById('np-exam-title')?.value||'';
    if(!id||!date){alert('科目と試験日を入力してください。');return;}
    const items=Object.entries(dates).filter(([key])=>key!==id).map(([subjectId,v])=>({subjectId,date:v.date,title:v.title||''}));
    items.push({subjectId:id,date,title});
    try{await saveAll(items);alert('試験日程を保存しました。');}catch(e){alert(e.message);}
  }
  window.NursePlusExamCalendar={openCalendar,refresh:load};
  document.addEventListener('DOMContentLoaded',()=>{load().catch(e=>console.warn('[ExamCalendar]',e));const observer=new MutationObserver(()=>renderCountdowns());const start=()=>{['evo-subjects','bottom-menu-subject-list-container'].forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el,{childList:true,subtree:true});});};start();setTimeout(start,500);});
})();