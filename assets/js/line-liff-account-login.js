(() => {
  'use strict';

  const LIFF_ID = '2012051898-BwVNMnxE';
  const LIFF_LOGIN_URL = 'https://liff.line.me/' + LIFF_ID;
  const API_BASE = 'https://nurse-line-system.onrender.com';
  const PENDING_KEY = 'nurse_line_liff_account_login_pending';

  function showStatus(message, isError = false) {
    const old = document.getElementById('nurse-line-liff-account-status');
    if (old) old.remove();
    const notice = document.createElement('div');
    notice.id = 'nurse-line-liff-account-status';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    notice.textContent = message;
    notice.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100001;max-width:calc(100vw - 32px);padding:14px 20px;border-radius:14px;background:' + (isError ? '#991b1b' : '#166534') + ';color:#fff;font-size:14px;font-weight:700;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.24);';
    document.body.appendChild(notice);
    window.setTimeout(() => notice.remove(), 4500);
  }

  document.addEventListener('click', event => {
    const link = event.target && event.target.closest
      ? event.target.closest('a[href="' + LIFF_LOGIN_URL + '"]')
      : null;
    if (!link) return;
    try {
      localStorage.setItem(PENDING_KEY, '1');
    } catch (_) {
      event.preventDefault();
      showStatus('LINE連携の準備ができませんでした。ブラウザ設定を確認してください。', true);
    }
  }, true);

  let pending = false;
  try {
    pending = localStorage.getItem(PENDING_KEY) === '1';
  } catch (_) {}
  if (!pending) return;

  const fail = message => {
    try { localStorage.removeItem(PENDING_KEY); } catch (_) {}
    showStatus(message || 'LINE連携に失敗しました。もう一度お試しください。', true);
  };

  (async () => {
    try {
      if (!window.liff || typeof window.liff.init !== 'function') {
        throw new Error('LINE連携を起動できませんでした。画面を再読み込みしてください。');
      }
      await window.liff.init({ liffId: LIFF_ID });
      if (!window.liff.isLoggedIn()) {
        window.liff.login({ redirectUri: window.location.href });
        return;
      }
      const idToken = window.liff.getIDToken();
      if (!idToken) {
        throw new Error('LINE認証情報を取得できません。LIFFのopenidスコープを確認してください。');
      }
      const response = await fetch(API_BASE + '/api/line/liff-account-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ idToken })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success || !result.lineSession || !result.lineUserId) {
        throw new Error(result.message || 'LINE連携に失敗しました。');
      }

      localStorage.setItem('nurse_line_user_name', result.lineName || '');
      localStorage.setItem('nurse_line_user_id', result.lineUserId);
      localStorage.setItem('nurse_line_user_session', result.lineSession);
      window.NURSE_LINE_USER_NAME = result.lineName || '';
      window.NURSE_LINE_SESSION = result.lineSession;
      localStorage.removeItem(PENDING_KEY);
      const firstLoginModal = document.getElementById('nurse-line-first-login-modal');
      if (firstLoginModal) firstLoginModal.remove();
      window.dispatchEvent(new CustomEvent('nurse-line-login-success', {
        detail: { name: result.lineName || '', userId: result.lineUserId }
      }));
      window.history.replaceState({}, document.title, window.location.pathname);
      showStatus('LINE連携が完了しました。');
      fetch(API_BASE + '/api/user/visit', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + result.lineSession },
        cache: 'no-store'
      }).catch(error => console.warn('[Nurse＋] LINE利用履歴の記録に失敗:', error));
    } catch (error) {
      console.error('[Nurse＋] LIFFアカウント連携に失敗:', error);
      fail(error.message);
    }
  })();
})();