 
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
          // 認証結果を元のNurse＋画面で受け取れたことを、画面上でも明示する。
          if (recordVisit) {
            const previousNotice = document.getElementById('nurse-line-login-success-notice');
            if (previousNotice) previousNotice.remove();
            const notice = document.createElement('div');
            notice.id = 'nurse-line-login-success-notice';
            notice.setAttribute('role', 'status');
            notice.setAttribute('aria-live', 'polite');
            notice.textContent = 'ログインが完了しました。';
            notice.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100000;max-width:calc(100vw - 32px);padding:14px 20px;border-radius:14px;background:#166534;color:#fff;font-size:14px;font-weight:700;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.24);';
            document.body.appendChild(notice);
            window.setTimeout(() => {
              notice.style.transition = 'opacity .25s ease, transform .25s ease';
              notice.style.opacity = '0';
              notice.style.transform = 'translate(-50%, 8px)';
              window.setTimeout(() => notice.remove(), 300);
            }, 3000);
          }
        };

        if (lineName || lineUserId || lineSession) saveLineLogin(lineName, lineUserId, lineSession);

        // LINE認証結果はサーバーの短期保管庫から取得する。window.openerに依存しない。
        let lineHandoffTimer = null;
        let activeHandoffId = null;
        let lineAuthWindow = null;
        const pollLineHandoff = async (handoffId) => {
          const startedAt = Date.now();
          const poll = async () => {
            if (activeHandoffId !== handoffId) return;
            try {
              const response = await fetch('https://nurse-line-system.onrender.com/api/line/handoff/' + handoffId, {
                cache: 'no-store',
                headers: { 'Accept': 'application/json' }
              });
              if (response.ok) {
                const data = await response.json();
                if (data && data.success && typeof data.lineSession === 'string' && data.lineSession) {
                  clearInterval(lineHandoffTimer);
                  lineHandoffTimer = null;
                  activeHandoffId = null;
                  localStorage.removeItem('nurse_line_pending_handoff');
                  // 元のNurse＋画面で認証結果を受け取れたら、認証用に開いた画面を閉じる。
                  if (lineAuthWindow && !lineAuthWindow.closed) {
                    try { lineAuthWindow.close(); } catch (_) {}
                  }
                  lineAuthWindow = null;
                  const settingsModal = document.getElementById('np-settings-detail-modal');
                  const settingsTitle = document.getElementById('np-settings-detail-title');
                  const keepAccountSettingsOpen = Boolean(
                    settingsModal &&
                    !settingsModal.classList.contains('hidden') &&
                    settingsTitle?.textContent === 'アカウント'
                  );
                  saveLineLogin(data.lineName, data.lineUserId, data.lineSession, true);
                  // アカウント設定を開いている場合はその場で表示を更新し、画面を維持する。
                  // それ以外は従来どおりNurse＋のホーム画面へ戻す。
                  if (!keepAccountSettingsOpen) {
                    window.location.replace(new URL('./', window.location.href).toString());
                  }
                  return;
                }
              } else if (response.status !== 404) {
                console.warn('LINE認証結果の取得に失敗:', response.status);
              }
            } catch (error) {
              console.warn('LINE認証結果の取得を再試行します:', error);
            }
            if (Date.now() - startedAt >= 10 * 60 * 1000) {
              clearInterval(lineHandoffTimer);
              lineHandoffTimer = null;
              activeHandoffId = null;
              localStorage.removeItem('nurse_line_pending_handoff');
              console.warn('LINE認証結果の受け取り期限が切れました。');
            }
          };
          if (lineHandoffTimer) clearInterval(lineHandoffTimer);
          activeHandoffId = handoffId;
          await poll();
          lineHandoffTimer = setInterval(poll, 1500);
        };
        const resumeLineHandoff = () => {
          const pending = localStorage.getItem('nurse_line_pending_handoff');
          if (pending && /^[a-f0-9]{32}$/.test(pending)) pollLineHandoff(pending);
        };
        const startLineLogin = () => {
          // 既存PWAを維持するため、認証は別ウィンドウで開き、結果は短期ハンドオフで受け取る。
          // window.openはユーザー操作の同期処理内で呼び、ポップアップブロックを避ける。
          if (lineHandoffTimer) {
            clearInterval(lineHandoffTimer);
            lineHandoffTimer = null;
          }
          activeHandoffId = null;
          localStorage.removeItem('nurse_line_pending_handoff');

          if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') {
            window.alert('安全な認証画面を準備できませんでした。Nurse＋を再読み込みしてお試しください。');
            return;
          }

          const randomBytes = new Uint8Array(16);
          window.crypto.getRandomValues(randomBytes);
          const handoffId = Array.from(randomBytes, byte => byte.toString(16).padStart(2, '0')).join('');
          const authUrl = 'https://nurse-line-system.onrender.com/auth/line/login?mode=popup&handoff=' + handoffId;

          localStorage.setItem('nurse_line_pending_handoff', handoffId);
          lineAuthWindow = window.open(authUrl, '_blank', 'popup=yes,width=520,height=720');

          if (!lineAuthWindow) {
            localStorage.removeItem('nurse_line_pending_handoff');
            window.alert('LINE認証画面を開けませんでした。ポップアップがブロックされていないか確認して、もう一度お試しください。');
            return;
          }

          // 元のPWA画面はそのまま残し、認証完了結果だけを受け取る。
          pollLineHandoff(handoffId);
        };

        window.addEventListener('pageshow', resumeLineHandoff);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') resumeLineHandoff();
        });
        resumeLineHandoff();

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
  