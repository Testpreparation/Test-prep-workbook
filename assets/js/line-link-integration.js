
    (() => {
      try {
        // LINE callback sends credentials in the URL fragment (#), not the query string (?).
        const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const queryParams = new URLSearchParams(window.location.search);
        const lineName = fragment.get('line_name') || queryParams.get('line_name');
        const lineUserId = fragment.get('line_user_id') || queryParams.get('line_user_id');
        const lineSession = fragment.get('line_session') || queryParams.get('line_session');
        const hasLineCallback = Boolean(lineName || lineUserId || lineSession);
        const saveLineLogin = (name, userId, session, recordVisit = false) => {
          if (name) localStorage.setItem('nurse_line_user_name', name);
          if (userId) localStorage.setItem('nurse_line_user_id', userId);
          if (session) {
            localStorage.setItem('nurse_line_user_session', session);
            window.NURSE_LINE_SESSION = session;
          }
          if (name) window.NURSE_LINE_USER_NAME = name;
          const firstLoginModal = document.getElementById('nurse-line-first-login-modal');
          if (firstLoginModal) firstLoginModal.remove();
          if (session && recordVisit) {
            fetch('https://nurse-line-system.onrender.com/api/user/visit', {
              method: 'POST',
              headers: { 'Authorization': 'Bearer ' + session }
            }).then(response => {
              if (!response.ok) console.warn('LINE利用履歴の記録に失敗:', response.status);
            }).catch(error => console.warn('LINE利用履歴の記録に失敗:', error));
          }
          window.dispatchEvent(new CustomEvent('nurse-line-login-success', {
            detail: { name: name || '', userId: userId || '' }
          }));
        };

        if (lineName || lineUserId || lineSession) saveLineLogin(lineName, lineUserId, lineSession);

        // iPhoneのホーム画面版では、認証ページへの同一画面遷移がSafariへ移ることがある。
        // 元のNurse＋画面を維持したまま認証用ウィンドウを開き、完了結果をpostMessageで受け取る。
        const startLineLogin = () => {
          const authUrl = 'https://nurse-line-system.onrender.com/auth/line?mode=popup';
          let authWindow = null;
          try {
            authWindow = window.open('about:blank', 'nurse-plus-line-login', 'popup,width=520,height=720');
          } catch (_) {}
          if (!authWindow) {
            // ポップアップが許可されない環境では従来の同一画面認証へフォールバックする。
            window.location.assign('https://nurse-line-system.onrender.com/auth/line');
            return;
          }
          authWindow.location.href = authUrl;
        };

        window.addEventListener('message', event => {
          if (event.origin !== 'https://nurse-line-system.onrender.com') return;
          const data = event.data;
          if (!data || data.type !== 'NURSE_LINE_LOGIN_SUCCESS') return;
          saveLineLogin(data.lineName, data.lineUserId, data.lineSession, true);
        });

        // 設定画面のLINE連携リンクも、初回ログインと同じ認証フローを使用する。
        document.addEventListener('click', event => {
          const link = event.target && event.target.closest
            ? event.target.closest('a[href^="https://nurse-line-system.onrender.com/auth/line"]')
            : null;
          if (!link) return;
          event.preventDefault();
          startLineLogin();
        }, true);
        if (hasLineCallback) {
          // 認証情報を含むLINEコールバック用パラメータだけをURLから除去し、
          // その他のクエリ・フラグメント情報は維持する。
          const callbackKeys = new Set(['line_name', 'line_user_id', 'line_session']);
          const removeCallbackParams = raw => raw.split('&').filter(part => {
            const rawKey = part.split('=')[0].replace(/\+/g, ' ');
            let key = rawKey;
            try { key = decodeURIComponent(rawKey); } catch (_) {}
            return !callbackKeys.has(key);
          }).join('&');
          const remainingQuery = removeCallbackParams(window.location.search.replace(/^\?/, ''));
          const remainingFragment = removeCallbackParams(window.location.hash.replace(/^#/, ''));
          const cleanUrl = window.location.pathname
            + (remainingQuery ? '?' + remainingQuery : '')
            + (remainingFragment ? '#' + remainingFragment : '');
          window.history.replaceState({}, document.title, cleanUrl);
          console.info('LINEログイン情報を保存しました。');
        }

        const savedName = localStorage.getItem('nurse_line_user_name');
        const savedSession = localStorage.getItem('nurse_line_user_session');
        if (savedSession) {
          fetch('https://nurse-line-system.onrender.com/api/user/visit', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + savedSession }
          }).then(response => {
            if (!response.ok) console.warn('LINE利用履歴の記録に失敗:', response.status);
          }).catch(error => console.warn('LINE利用履歴の記録に失敗:', error));
        }
        if (savedName) {
          window.NURSE_LINE_USER_NAME = savedName;
          console.info('保存済みLINE表示名:', savedName);

          // 訪問履歴の表示名は、次回の閲覧記録送信時にサーバーが
          // 署名検証済みLINEセッションから取得して保存する。Firebaseへ直接アクセスしない。
        }

        // 初回アクセス時、LINE未ログインならログイン案内を表示する。
        // ログイン済みなら再表示しない。お知らせ機能には触れない。
        document.addEventListener('DOMContentLoaded', () => {
          if (localStorage.getItem('nurse_line_user_name') && localStorage.getItem('nurse_line_user_session') && localStorage.getItem('nurse_line_user_id')) return;
          if (document.getElementById('nurse-line-first-login-modal')) return;

          const modal = document.createElement('div');
          modal.id = 'nurse-line-first-login-modal';
          modal.className = 'fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 p-4';
          modal.setAttribute('role', 'dialog');
          modal.setAttribute('aria-modal', 'true');
          modal.setAttribute('aria-labelledby', 'nurse-line-first-login-title');
          modal.innerHTML = `
            <div class="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
              <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-900/50 text-2xl">💬</div>
              <h2 id="nurse-line-first-login-title" class="mb-2 text-lg font-bold text-white">LINEログイン</h2>
              <p class="mb-5 text-sm leading-6 text-slate-300">初回はLINEログインすると、管理画面の訪問者履歴にLINEの表示名が表示されます。</p>
              <button id="nurse-line-first-login-button" type="button" class="mb-3 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500">LINEでログイン</button>
              <button id="nurse-line-first-login-later" type="button" class="w-full rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800">あとで</button>
              <p class="mt-3 text-[10px] leading-4 text-slate-500">ログインしなくてもアプリは利用できます。未ログインの場合、この案内は次回アクセス時にも表示されます。</p>
            </div>`;
          document.body.appendChild(modal);

          document.getElementById('nurse-line-first-login-button').addEventListener('click', startLineLogin);
          document.getElementById('nurse-line-first-login-later').addEventListener('click', () => {
            modal.remove();
          });
        });
      } catch (error) {
        console.warn('LINE連携情報を保存できませんでした。', error);
      }
    })();
  