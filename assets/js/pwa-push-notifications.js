(() => {
  'use strict';

  const API = 'https://nurse-line-system.onrender.com';
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  const getSession = () => localStorage.getItem('nurse_line_user_session') || '';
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

  async function enablePush(button, status) {
    const session = getSession();
    if (!session) {
      status.textContent = '先にLINEログインを完了してください。';
      return;
    }
    if (!isStandalone) {
      status.textContent = 'ホーム画面に追加したNurse＋から設定してください。';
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
          deviceName: getDeviceName()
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
    description.textContent = isStandalone
      ? 'この端末で通知を許可すると、Nurse＋のお知らせを端末の通知として受け取れます。'
      : 'プッシュ通知を利用するには、Nurse＋をホーム画面に追加して、追加したアプリから設定してください。';
    const status = document.createElement('p');
    status.className = 'mt-2 text-xs leading-5 text-slate-600';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mt-3 w-full rounded-lg bg-violet-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60';
    button.textContent = 'プッシュ通知を有効にする';
    button.disabled = !isStandalone || !isSupported;
    if (!getSession()) status.textContent = 'LINEログインが必要です。';
    else if (!isStandalone) status.textContent = 'ホーム画面に追加したアプリから設定できます。';
    else if (!isSupported) status.textContent = 'この端末・ブラウザはプッシュ通知に対応していません。';
    else if (Notification.permission === 'denied') status.textContent = '通知がブロックされています。端末またはブラウザの設定から許可してください。';
    else if (Notification.permission === 'granted') status.textContent = '通知の許可は有効です。下のボタンからこの端末を登録できます。';
    button.addEventListener('click', () => enablePush(button, status));
    panel.append(heading, description, status, button);
    body.appendChild(panel);
  }

  document.addEventListener('click', event => {
    const target = event.target && event.target.closest
      ? event.target.closest('.np-settings-entry')
      : null;
    if (!target || !(target.getAttribute('onclick') || '').includes('notifications')) return;
    window.setTimeout(renderNotificationSettings, 80);
  });

  window.addEventListener('nurse-line-login-success', () => {
    const body = document.getElementById('np-settings-detail-body');
    if (body && body.dataset.settingsKey === 'notifications') {
      const old = document.getElementById('np-push-settings-control');
      if (old) old.remove();
      renderNotificationSettings();
    }
  });
})();