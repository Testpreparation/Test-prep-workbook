(() => {
  'use strict';
  const API = 'https://nurse-line-system.onrender.com';
  const categories = [
    ['subject_material','科目・教材追加','book-open'],
    ['past_exam','問題・過去問','clipboard-list'],
    ['flashcard','暗記カード','layers'],
    ['improvement','機能改善','lightbulb'],
    ['bug','不具合報告','bug'],
    ['other','質問・その他','message-circle']
  ];
  const statuses = ['未対応','確認中','検討中','対応予定','対応済み'];
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const userToken = () => localStorage.getItem('nurse_line_user_session') || '';
  const adminToken = () => sessionStorage.getItem('nurse_line_admin_session') || '';
  async function api(path, options = {}, admin = false) {
    const token = admin ? adminToken() : userToken();
    if (!token) throw new Error(admin ? '管理者ログインが必要です。' : '投稿にはLINEログインが必要です。');
    const response = await fetch(API + path, {
      ...options,
      headers: { 'Content-Type':'application/json', Authorization:'Bearer ' + token, ...(options.headers || {}) },
      cache:'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.message || '通信に失敗しました。');
    return data;
  }
  function ensureModal() {
    if ($('np-suggestion-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'np-suggestion-overlay';
    overlay.className = 'hidden fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-sm p-3 flex items-center justify-center';
    overlay.innerHTML = `
      <section class="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl">
        <header class="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur">
          <div class="text-sm font-semibold" id="np-suggestion-heading">目安箱</div>
          <button type="button" id="np-suggestion-close" class="rounded-lg px-2.5 py-1.5 text-slate-500 hover:bg-slate-100" aria-label="閉じる">✕</button>
        </header>
        <div id="np-suggestion-content" class="space-y-3 p-3"></div>
      </section>`;
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.body.appendChild(overlay);
    $('np-suggestion-close').addEventListener('click', close);
  }
  function show(title, html) {
    ensureModal();
    $('np-suggestion-heading').textContent = title;
    $('np-suggestion-content').innerHTML = html;
    $('np-suggestion-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    const el = $('np-suggestion-overlay');
    if (el) el.classList.add('hidden');
    document.body.style.overflow = '';
  }
  const categoryTitle = key => (categories.find(x => x[0] === key) || [,'その他'])[1];
  function renderHome() {
    const categoryHtml = categories.map(([key,label,icon]) =>
      `<button type="button" data-category="${key}" class="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-left text-xs font-medium hover:border-violet-300 hover:bg-violet-50"><span class="text-violet-600">◈</span><span>${label}</span></button>`).join('');
    show('目安箱', `
      <p class="text-[11px] text-slate-500">ご意見・教材追加希望・不具合報告を送信できます。</p>
      <button id="np-suggestion-new" class="flex w-full items-center justify-between rounded-lg bg-violet-50 px-3 py-2.5 text-sm font-semibold text-violet-800"><span>＋ 新しく投稿する</span><span>›</span></button>
      <button id="np-suggestion-history" class="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium"><span>投稿履歴</span><span>›</span></button>
      <div class="flex items-center justify-between pt-1"><h3 class="text-xs font-semibold">カテゴリー</h3><span class="text-[10px] text-slate-400">選択して投稿</span></div>
      <div class="grid grid-cols-2 gap-2">${categoryHtml}</div>
      <p class="text-[10px] text-slate-400">匿名投稿でも、返信確認のため内部的にアカウントと紐づきます。</p>`);
    $('np-suggestion-new').onclick = () => renderForm('other');
    $('np-suggestion-history').onclick = renderHistory;
    document.querySelectorAll('[data-category]').forEach(btn => btn.onclick = () => renderForm(btn.dataset.category));
  }
  function renderForm(category) {
    const extra = category === 'subject_material' || category === 'past_exam' || category === 'flashcard'
      ? `<div class="grid grid-cols-2 gap-2">
          <label class="text-[10px] text-slate-500">科目名<input id="np-sug-subject" maxlength="100" class="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" placeholder="科目名（自由入力可）"></label>
          <label class="text-[10px] text-slate-500">教材の種類<select id="np-sug-type" class="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"><option value="">選択</option><option>講義動画</option><option>演習問題</option><option>暗記カード</option><option>資料PDF</option><option>その他</option></select></label>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <label class="text-[10px] text-slate-500">学期（任意）<input id="np-sug-semester" class="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" placeholder="例：2026年度前期"></label>
          <label class="text-[10px] text-slate-500">回・分野（任意）<input id="np-sug-round" class="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" placeholder="例：第1回"></label>
        </div>` : '';
    show('新しい投稿', `
      <form id="np-suggestion-form" class="space-y-2.5">
        <label class="block text-[10px] font-medium text-slate-500">カテゴリー
          <select id="np-sug-category" class="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs">${categories.map(([k,l])=>`<option value="${k}" ${k===category?'selected':''}>${l}</option>`).join('')}</select>
        </label>
        <label class="block text-[10px] font-medium text-slate-500">タイトル
          <input id="np-sug-title" required maxlength="100" class="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" placeholder="投稿のタイトル">
        </label>
        ${extra}
        <label class="block text-[10px] font-medium text-slate-500">詳しい内容
          <textarea id="np-sug-content" required maxlength="3000" rows="4" class="mt-1 w-full resize-y rounded-lg border border-slate-200 px-2.5 py-2 text-xs" placeholder="具体的な要望や状況を入力してください"></textarea>
        </label>
        <label class="flex items-center gap-2 text-xs"><input id="np-sug-anonymous" type="checkbox" class="rounded">匿名で投稿する</label>
        <p id="np-sug-anonymous-notice" class="hidden rounded-md border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-800">匿名で投稿した場合、管理者からの返信は届きません。</p>
        <p id="np-sug-error" class="text-[11px] text-rose-600"></p>
        <div class="flex gap-2"><button type="button" id="np-sug-back" class="w-1/3 rounded-lg border border-slate-200 py-2 text-xs">戻る</button><button class="flex-1 rounded-lg bg-violet-700 py-2 text-xs font-semibold text-white">投稿する</button></div>
      </form>`);
    $('np-sug-category').onchange = e => renderForm(e.target.value);
    $('np-sug-anonymous').onchange = e => $('np-sug-anonymous-notice').classList.toggle('hidden', !e.target.checked);
    $('np-sug-back').onclick = renderHome;
    $('np-suggestion-form').onsubmit = async e => {
      e.preventDefault();
      const button = e.submitter; button.disabled = true; button.textContent = '送信中…';
      try {
        const result = await api('/api/suggestions', { method:'POST', body:JSON.stringify({
          category:$('np-sug-category').value, title:$('np-sug-title').value,
          content:$('np-sug-content').value, anonymous:$('np-sug-anonymous').checked,
          subject:$('np-sug-subject')?.value || '', materialType:$('np-sug-type')?.value || '',
          semester:$('np-sug-semester')?.value || '', round:$('np-sug-round')?.value || ''
        })});
        show('投稿完了', `<div class="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">投稿を受け付けました。</div><p class="text-[11px] text-slate-500">${result.notificationSent ? '管理者への通知を送信しました。' : '投稿は保存されました。通知状況：' + esc(result.notificationMessage || '未確認')}</p><button id="np-sug-done" class="w-full rounded-lg bg-violet-700 py-2 text-xs font-semibold text-white">目安箱に戻る</button>`);
        $('np-sug-done').onclick = renderHome;
      } catch (error) {
        $('np-sug-error').textContent = error.message;
        button.disabled = false; button.textContent = '投稿する';
      }
    };
  }
  function statusBadge(status) {
    const color = status === '対応済み' ? 'bg-emerald-100 text-emerald-700' : status === '未対応' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700';
    return `<span class="rounded-full px-2 py-0.5 text-[10px] ${color}">${esc(status || '未対応')}</span>`;
  }
  async function renderHistory() {
    show('投稿履歴', '<p class="text-xs text-slate-500">読み込み中…</p>');
    try {
      const {items} = await api('/api/suggestions/mine');
      const rows = items.map(item => `<details data-history-item data-search="${esc([item.title,item.content,categoryTitle(item.category),item.subject,item.materialType].filter(Boolean).join(' '))}" data-status="${esc(item.status || '未対応')}" class="rounded-lg border border-slate-200 p-2.5"><summary class="flex cursor-pointer list-none items-center gap-2"><span class="min-w-0 flex-1 truncate text-xs font-medium">${esc(item.title)}</span>${statusBadge(item.status)}</summary><div class="mt-2 space-y-2 border-t border-slate-100 pt-2"><p class="text-[10px] text-slate-500">${esc(categoryTitle(item.category))} · ${new Date(item.createdAt).toLocaleString('ja-JP')}</p><p class="whitespace-pre-wrap text-xs">${esc(item.content)}</p>${Object.values(item.replies || {}).map(r=>`<div class="rounded-md bg-violet-50 p-2 text-xs"><b class="text-violet-800">管理者からの返信</b><p class="mt-1 whitespace-pre-wrap">${esc(r.content)}</p></div>`).join('') || '<p class="text-[10px] text-slate-400">返信はまだありません。</p>'}</div></details>`).join('');
      show('投稿履歴', `<div class="grid grid-cols-2 gap-2"><input id="np-sug-history-search" type="search" placeholder="投稿を検索…" class="min-w-0 rounded-lg border border-slate-200 px-2.5 py-2 text-xs"><select id="np-sug-history-status" class="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"><option value="">すべての状態</option>${statuses.map(s=>`<option>${s}</option>`).join('')}</select></div><div id="np-sug-history-list" class="space-y-2">${rows || '<p class="py-5 text-center text-xs text-slate-400">投稿はまだありません。</p>'}</div><p id="np-sug-history-empty" class="hidden py-4 text-center text-xs text-slate-400">該当する投稿がありません。</p><button id="np-sug-history-back" class="w-full rounded-lg border border-slate-200 py-2 text-xs">戻る</button>`);
      const filterHistory = () => {
        const q = String($('np-sug-history-search').value || '').normalize('NFKC').toLowerCase();
        const status = $('np-sug-history-status').value;
        let count = 0;
        document.querySelectorAll('[data-history-item]').forEach(card => {
          const match = (!q || card.dataset.search.normalize('NFKC').toLowerCase().includes(q)) && (!status || card.dataset.status === status);
          card.classList.toggle('hidden', !match);
          if (match) count++;
        });
        $('np-sug-history-empty').classList.toggle('hidden', count > 0 || !items.length);
      };
      $('np-sug-history-search').oninput = filterHistory;
      $('np-sug-history-status').onchange = filterHistory;
      $('np-sug-history-back').onclick = renderHome;
    } catch (error) { show('投稿履歴', `<p class="text-xs text-rose-600">${esc(error.message)}</p><button id="np-sug-history-back" class="w-full rounded-lg border py-2 text-xs">戻る</button>`); $('np-sug-history-back').onclick = renderHome; }
  }
  async function openAdmin() {
    show('目安箱管理', '<p class="text-xs text-slate-500">読み込み中…</p>');
    try {
      const {items} = await api('/api/admin/suggestions', {}, true);
      const unread = items.filter(x => !x.adminRead).length;
      const adminBadge = $('np-admin-suggestions-count'); if (adminBadge) adminBadge.textContent = unread ? '未確認 ' + unread : '確認済み';
      const counts = statuses.map(s => `<div class="rounded-md bg-slate-100 p-2 text-center"><b class="block text-base">${items.filter(x=>x.status===s).length}</b><span class="text-[9px] text-slate-500">${s}</span></div>`).join('');
      const rows = items.map(item => `<details data-suggestion-id="${esc(item.id)}" data-admin-search="${esc([item.title,item.content,categoryTitle(item.category),item.subject,item.materialType].filter(Boolean).join(' '))}" data-admin-status="${esc(item.status || '未対応')}" data-admin-category="${esc(item.category || '')}" class="rounded-lg border border-slate-200 p-2.5"><summary class="flex cursor-pointer list-none items-center gap-2"><span class="min-w-0 flex-1 truncate text-xs font-medium">${esc(item.title)}</span>${statusBadge(item.status)}${!item.adminRead?'<i class="h-2 w-2 rounded-full bg-rose-500"></i>':''}</summary><div class="mt-2 space-y-2 border-t border-slate-100 pt-2"><p class="text-[10px] text-slate-500">${esc(categoryTitle(item.category))} · ${new Date(item.createdAt).toLocaleString('ja-JP')} · ${item.anonymous?'匿名投稿':'通常投稿'}</p><p class="whitespace-pre-wrap text-xs">${esc(item.content)}</p><p class="text-[10px] text-slate-500">${esc([item.subject,item.materialType,item.semester,item.round].filter(Boolean).join(' · '))}</p><label class="block text-[10px] text-slate-500">対応状況<select data-status class="mt-1 w-full rounded-md border border-slate-200 p-2 text-xs">${statuses.map(s=>`<option ${s===item.status?'selected':''}>${s}</option>`).join('')}</select></label><textarea data-reply rows="2" class="w-full rounded-md border border-slate-200 p-2 text-xs" placeholder="管理者から返信"></textarea><div class="flex gap-2"><button data-reply-btn class="flex-1 rounded-md bg-violet-700 py-2 text-[10px] font-semibold text-white">状況・返信を保存</button><button data-delete class="rounded-md border border-rose-200 px-3 py-2 text-[10px] text-rose-600">削除</button></div></div></details>`).join('');
      show('目安箱管理', `<div class="grid grid-cols-5 gap-1">${counts}</div><div class="flex items-center justify-between"><span class="text-[11px] font-semibold">投稿 ${items.length}件</span><span class="text-[10px] text-rose-600">未確認 ${unread}件</span></div><div class="grid grid-cols-2 gap-2"><input id="np-sug-admin-search" type="search" placeholder="タイトル・内容を検索…" class="min-w-0 rounded-lg border border-slate-200 px-2.5 py-2 text-xs"><select id="np-sug-admin-status" class="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"><option value="">すべての状態</option>${statuses.map(s=>`<option>${s}</option>`).join('')}</select><select id="np-sug-admin-category" class="col-span-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs"><option value="">すべてのカテゴリー</option>${categories.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div><div id="np-sug-admin-list" class="space-y-2">${rows || '<p class="py-5 text-center text-xs text-slate-400">投稿はありません。</p>'}</div><p id="np-sug-admin-empty" class="hidden py-4 text-center text-xs text-slate-400">該当する投稿がありません。</p><button id="np-sug-admin-refresh" class="w-full rounded-lg border border-slate-200 py-2 text-xs">更新</button>`);
      const filterAdmin = () => {
        const q = String($('np-sug-admin-search').value || '').normalize('NFKC').toLowerCase();
        const status = $('np-sug-admin-status').value;
        const category = $('np-sug-admin-category').value;
        let count = 0;
        document.querySelectorAll('[data-suggestion-id]').forEach(card => {
          const match = (!q || card.dataset.adminSearch.normalize('NFKC').toLowerCase().includes(q)) && (!status || card.dataset.adminStatus === status) && (!category || card.dataset.adminCategory === category);
          card.classList.toggle('hidden', !match);
          if (match) count++;
        });
        $('np-sug-admin-empty').classList.toggle('hidden', count > 0 || !items.length);
      };
      $('np-sug-admin-search').oninput = filterAdmin;
      $('np-sug-admin-status').onchange = filterAdmin;
      $('np-sug-admin-category').onchange = filterAdmin;
      document.querySelectorAll('[data-suggestion-id]').forEach(card => {
        const id = card.dataset.suggestionId;
        card.addEventListener('toggle', async () => { if (card.open) { try { await api('/api/admin/suggestions/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({markRead:true})},true); } catch (_) {} } });
        card.querySelector('[data-reply-btn]').onclick = async () => {
          const status = card.querySelector('[data-status]').value;
          const reply = card.querySelector('[data-reply]').value.trim();
          try { await api('/api/admin/suggestions/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({status,...(reply?{reply}:{})})},true); openAdmin(); }
          catch(error){ alert(error.message); }
        };
        card.querySelector('[data-delete]').onclick = async () => {
          if (!confirm('この投稿を削除しますか？')) return;
          try { await api('/api/admin/suggestions/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({delete:true})},true); openAdmin(); }
          catch(error){ alert(error.message); }
        };
      });
      $('np-sug-admin-refresh').onclick = openAdmin;
      const requestedId = new URLSearchParams(window.location.search).get('suggestionId');
      if (requestedId) {
        const target = document.querySelector('[data-suggestion-id="' + CSS.escape(requestedId) + '"]');
        if (target) { target.open = true; target.scrollIntoView({behavior:'smooth',block:'center'}); }
      }
    } catch (error) {
      show('目安箱管理', `<p class="text-xs text-rose-600">${esc(error.message)}</p><button id="np-sug-admin-back" class="w-full rounded-lg border py-2 text-xs">閉じる</button>`);
      $('np-sug-admin-back').onclick = close;
    }
  }
  window.openSuggestionBox = () => { if (!userToken()) { alert('目安箱への投稿・履歴確認にはLINEログインが必要です。'); return; } renderHome(); };
  window.openAdminSuggestions = openAdmin;
  window.closeSuggestionBox = close;

  let adminBadgeTimer = null;
  async function refreshAdminBadge() {
    if (!adminToken()) return;
    try {
      const {items} = await api('/api/admin/suggestions', {}, true);
      const unread = items.filter(item => !item.adminRead).length;
      const badge = $('np-admin-suggestions-count');
      if (badge) badge.textContent = unread ? '未確認 ' + unread : '確認済み';
    } catch (_) {}
  }
  function observeAdminModal() {
    const modal = $('modal-admin');
    if (!modal || modal.dataset.suggestionObserver) return;
    modal.dataset.suggestionObserver = '1';
    const update = () => {
      const isOpen = !modal.classList.contains('hidden');
      if (isOpen) {
        refreshAdminBadge();
        if (!adminBadgeTimer) adminBadgeTimer = window.setInterval(refreshAdminBadge, 30000);
      } else if (adminBadgeTimer) {
        window.clearInterval(adminBadgeTimer);
        adminBadgeTimer = null;
      }
    };
    new MutationObserver(update).observe(modal, {attributes:true, attributeFilter:['class']});
    update();
  }
  function bindAdminButton() {
    const modal = $('modal-admin');
    if (!modal || $('np-admin-suggestions-button')) return;
    const header = modal.querySelector('.glass-card > div.flex.justify-between');
    if (!header) return;
    const button = document.createElement('button');
    button.id = 'np-admin-suggestions-button';
    button.type = 'button';
    button.className = 'flex w-full items-center justify-between rounded-lg border border-violet-300/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200';
    button.innerHTML = '<span>目安箱管理</span><span id="np-admin-suggestions-count" class="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] text-white">確認</span>';
    button.addEventListener('click', openAdmin);
    header.insertAdjacentElement('afterend', button);
  }
  function bindHomeIcons() {
    document.querySelectorAll('[aria-label="目安箱"]').forEach(icon => {
      if (icon.dataset.suggestionBound) return;
      const button = document.createElement('button');
      button.type = 'button'; button.className = icon.className; button.setAttribute('aria-label','目安箱を開く');
      button.innerHTML = icon.innerHTML; button.onclick = window.openSuggestionBox;
      icon.replaceWith(button); button.dataset.suggestionBound = '1';
    });
  }
  function observe() {
    bindAdminButton(); bindHomeIcons(); observeAdminModal();
    const notificationSuggestionId = new URLSearchParams(window.location.search).get('suggestionId');
    if (notificationSuggestionId && adminToken()) window.setTimeout(openAdmin, 350);
    const observer = new MutationObserver(() => { bindAdminButton(); bindHomeIcons(); });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observe, {once:true}); else observe();
})();