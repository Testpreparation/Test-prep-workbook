(() => {
  'use strict';

  const API = 'https://nurse-line-system.onrender.com';
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const userAgent = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(userAgent);
  const canUsePushContext = !isIOS || isStandalone;
  const isSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  const getSession = () => localStorage.getItem('nurse_line_user_session') || '';
  const getDevicePlatform = () => isIOS ? 'ios' : isAndroid ? 'android' : 'other';
  const getDeviceName = () => {
    const ua = navigator.userAgent || '';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/iPad/i.test(ua)) return 'iPad';
    if (/Android/i.test(ua)) return 'Android端末';
    return 'ブラウザ端末';
  };

  const decodeBase64Url = value => {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
  };

  async function disablePush(button, status) {
    const session = getSession();
    if (!session) {
      status.textContent = '先にLINEログインを完了してください。';
      return;
    }
    button.disabled = true;
    button.textContent = '解除しています…';
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        status.textContent = 'この端末にはPush通知の登録がありません。';
        return;
      }
      const response = await fetch(API + '/api/push/subscribe', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + session
        },
        body: JSON.stringify({ endpoint: subscription.endpoint })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.message || '通知登録を解除できませんでした。');
      await subscription.unsubscribe();
      status.textContent = 'この端末のプッシュ通知登録を解除しました。LINE通知は引き続き利用できます。';
      button.textContent = 'プッシュ通知を有効にする';
    } catch (error) {
      console.warn('[Nurse＋ Push] disable failed:', error);
      status.textContent = error.message || '通知登録の解除に失敗しました。';
    } finally {
      button.disabled = false;
      if (button.textContent === '解除しています…') button.textContent = 'この端末の通知を解除する';
    }
  }

  async function enablePush(button, status) {
    const session = getSession();
    if (!session) {
      status.textContent = '先にLINEログインを完了してください。';
      return;
    }
    if (isIOS && !isStandalone) {
      status.textContent = 'iPhoneではNurse＋をホーム画面に追加し、追加したアプリから設定してください。';
      return;
    }
    if (!isSupported) {
      status.textContent = 'この端末・ブラウザではプッシュ通知を利用できません。LINE通知を引き続き利用します。';
      return;
    }

    button.disabled = true;
    button.textContent = '設定しています…';
    try {
      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission;
      if (permission !== 'granted') {
        status.textContent = '通知が許可されていません。LINE通知を引き続き利用します。';
        return;
      }

      const keyResponse = await fetch(API + '/api/push/public-key', { cache: 'no-store' });
      const keyData = await keyResponse.json();
      if (!keyResponse.ok || !keyData.success || !keyData.publicKey) {
        throw new Error(keyData.message || '通知設定を取得できませんでした。');
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeBase64Url(keyData.publicKey)
        });
      }

      const saveResponse = await fetch(API + '/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + session
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          deviceName: getDeviceName(),
          platform: getDevicePlatform(),
          homeScreenInstalled: isStandalone
        })
      });
      const saveData = await saveResponse.json().catch(() => ({}));
      if (!saveResponse.ok || !saveData.success) throw new Error(saveData.message || '通知設定を保存できませんでした。');
      status.textContent = keyData.routingEnabled
        ? 'この端末でプッシュ通知を受け取れます。LINE通知は重複しないよう自動で切り替わります。'
        : 'この端末の登録が完了しました。現在は切替準備中のため、LINE通知も届く場合があります。';
      button.textContent = '通知は有効です';
    } catch (error) {
      console.warn('[Nurse＋ Push] setup failed:', error);
      status.textContent = error.message || '通知設定に失敗しました。LINE通知を引き続き利用します。';
    } finally {
      button.disabled = false;
      if (button.textContent === '設定しています…') button.textContent = 'プッシュ通知を有効にする';
    }
  }

  // LINEログイン完了後、既に通知許可済みなら購読情報を自動でサーバーへ同期する。
  // 許可ダイアログはここでは表示しない。ユーザーが明示的に許可した端末だけを登録する。
  let automaticSyncInProgress = false;
  async function syncPushAfterLogin() {
    if (automaticSyncInProgress || !canUsePushContext || !isSupported) return;
    if (!getSession() || Notification.permission !== 'granted') return;
    automaticSyncInProgress = true;
    const silentButton = { disabled: false, textContent: '' };
    const silentStatus = { textContent: '' };
    try {
      await enablePush(silentButton, silentStatus);
      if (silentStatus.textContent && !silentStatus.textContent.includes('受け取れます')) {
        console.warn('[Nurse＋ Push] automatic sync:', silentStatus.textContent);
      }
    } finally {
      automaticSyncInProgress = false;
    }
  }

  // LINEログインが別タブ・ポップアップから完了した場合も、元画面で購読を同期する。
  window.addEventListener('nurse-line-login-success', () => {
    window.setTimeout(syncPushAfterLogin, 0);
  });

  // 既にログイン済み・通知許可済みでアプリを再度開いた場合も購読状態を補正する。
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncPushAfterLogin, { once: true });
  } else {
    window.setTimeout(syncPushAfterLogin, 0);
  }

  function renderNotificationSettings() {
    const body = document.getElementById('np-settings-detail-body');
    if (!body || document.getElementById('np-push-settings-control')) return;

    const panel = document.createElement('div');
    panel.id = 'np-push-settings-control';
    panel.className = 'mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700';
    const heading = document.createElement('div');
    heading.className = 'text-sm font-semibold';
    heading.textContent = '端末のプッシュ通知';
    const description = document.createElement('p');
    description.className = 'mt-2 text-xs leading-6 text-slate-500';
    description.textContent = isIOS
      ? (isStandalone ? 'ホーム画面に追加したNurse＋で通知を許可すると、端末の通知として受け取れます。' : 'iPhoneではNurse＋をホーム画面に追加してから、追加したアプリで通知を設定してください。')
      : isAndroid
        ? 'Androidではホーム画面への追加は不要です。対応ブラウザで通知を許可すると、この端末で受け取れます。'
        : 'この端末で通知を許可すると、Nurse＋のお知らせを端末の通知として受け取れます。';
    const status = document.createElement('p');
    status.className = 'mt-2 text-xs leading-5 text-slate-600';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mt-3 w-full rounded-lg bg-violet-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60';
    button.textContent = 'プッシュ通知を有効にする';
    button.disabled = !canUsePushContext || !isSupported;
    const disableButton = document.createElement('button');
    disableButton.type = 'button';
    disableButton.className = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-60';
    disableButton.textContent = 'この端末の通知を解除する';
    disableButton.hidden = true;
    disableButton.addEventListener('click', () => disablePush(disableButton, status));
    if (canUsePushContext && isSupported) {
      navigator.serviceWorker.ready.then(registration => registration.pushManager.getSubscription()).then(subscription => {
        if (subscription) disableButton.hidden = false;
      }).catch(() => {});
    }
    if (!getSession()) status.textContent = 'LINEログインが必要です。';
    else if (!canUsePushContext) status.textContent = 'iPhoneではホーム画面に追加したアプリから設定できます。';
    else if (!isSupported) status.textContent = 'この端末・ブラウザはプッシュ通知に対応していません。';
    else if (Notification.permission === 'denied') status.textContent = '通知がブロックされています。端末またはブラウザの設定から許可してください。';
    else if (Notification.permission === 'granted') status.textContent = '通知の許可は有効です。下のボタンからこの端末を登録できます。';
    button.addEventListener('click', () => enablePush(button, status));
    panel.append(heading, description, status, button, disableButton);
    body.appendChild(panel);
  }

  function showFirstOpenPrompt() {
    if (!canUsePushContext || !isSupported) return;
    if (Notification.permission !== 'default') return;
    if (localStorage.getItem('nurse_plus_push_onboarding_dismissed') === '1') return;
    if (document.getElementById('np-push-first-open-prompt')) return;

    const overlay = document.createElement('div');
    overlay.id = 'np-push-first-open-prompt';
    overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-5';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'np-push-first-open-title');

    const dialog = document.createElement('div');
    dialog.className = 'w-full max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-2xl';
    const title = document.createElement('h2');
    title.id = 'np-push-first-open-title';
    title.className = 'text-lg font-bold';
    title.textContent = '通知を受け取りますか？';
    const message = document.createElement('p');
    message.className = 'mt-3 text-sm leading-6 text-slate-600';
    message.textContent = 'Nurse＋からのお知らせや学習に関する通知を、この端末で受け取れます。許可すると端末の通知として届きます。';
    const status = document.createElement('p');
    status.className = 'mt-3 text-xs leading-5 text-slate-500';
    const allow = document.createElement('button');
    allow.type = 'button';
    allow.className = 'mt-5 w-full rounded-lg bg-violet-700 px-4 py-3 text-sm font-semibold text-white';
    allow.textContent = '通知を許可する';
    const later = document.createElement('button');
    later.type = 'button';
    later.className = 'mt-2 w-full rounded-lg px-4 py-2.5 text-sm font-medium text-slate-500';
    later.textContent = 'あとで';
    later.addEventListener('click', () => {
      localStorage.setItem('nurse_plus_push_onboarding_dismissed', '1');
      overlay.remove();
    });
    allow.addEventListener('click', async () => {
      if (getSession()) {
        await enablePush(allow, status);
      } else {
        const permission = await Notification.requestPermission();
        status.textContent = permission === 'granted'
          ? '通知を許可しました。LINEログイン後、通知設定からこの端末を登録できます。'
          : '通知は許可されませんでした。LINE通知は引き続き利用できます。';
      }
      if (Notification.permission !== 'default') {
        localStorage.setItem('nurse_plus_push_onboarding_dismissed', '1');
        overlay.remove();
      }
    });
    dialog.append(title, message, status, allow, later);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showFirstOpenPrompt, { once: true });
  } else {
    showFirstOpenPrompt();
  }

  // 設定詳細は app-core.js が動的に描画するため、クリック属性に依存せず
  // 「通知設定」画面が開いたことをタイトルの変化で検知してPush操作を追加する。
  function observeNotificationSettings() {
    const title = document.getElementById('np-settings-detail-title');
    if (!title || title.dataset.pushObserverAttached === '1') return;
    title.dataset.pushObserverAttached = '1';
    const renderIfNotifications = () => {
      if (title.textContent.trim() === '通知設定') {
        window.setTimeout(renderNotificationSettings, 0);
      }
    };
    new MutationObserver(renderIfNotifications).observe(title, {
      childList: true,
      characterData: true,
      subtree: true
    });
    renderIfNotifications();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeNotificationSettings, { once: true });
  } else {
    observeNotificationSettings();
  }

  document.addEventListener('click', event => {
    const target = event.target && event.target.closest
      ? event.target.closest('.np-settings-entry')
      : null;
    if (!target || !(target.getAttribute('onclick') || '').includes('notifications')) return;
    window.setTimeout(renderNotificationSettings, 80);
  });

})();