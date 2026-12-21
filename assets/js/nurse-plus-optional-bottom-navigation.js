/* Optional bottom navigation + scoped notice scroll effects. */
(() => {
  const KEY = 'nurse_plus_bottom_menu_enabled';
  const root = document.documentElement;
  const getToggles = () => document.querySelectorAll('#np-bottom-menu-toggle, [data-np-bottom-menu-toggle]');

  function apply(enabled) {
    const bottomDashboard = document.getElementById('screen-dashboard-bottom-menu');
    const standardDashboard = document.getElementById('screen-dashboard');
    const wasOnHome = Boolean(
      (standardDashboard && !standardDashboard.classList.contains('hidden')) ||
      (bottomDashboard && !bottomDashboard.classList.contains('hidden'))
    );
    const studyScreenIds = [
      'screen-subjects', 'screen-ai-lecture-subjects', 'screen-bottom-menu-flashcard-subjects',
      'screen-semester-select', 'screen-physiology-mode-select',
      'screen-anatomy-mode-select', 'screen-publichealth-mode-select',
      'screen-public-health-people',
      'screen-phn-mode-select', 'screen-pathology-mode-select',
      'screen-pathology-round-select', 'screen-pharmacology-mode-select',
      'screen-nursing-mode-select', 'screen-nursing-method-3-mode-select',
      'screen-nutrition-mode-select', 'screen-biochemistry-format-select',
      'screen-time-select', 'screen-round-select', 'screen-count-select',
      'screen-quiz-start', 'screen-quiz-play', 'screen-quiz-result',
      'screen-multi-lobby', 'screen-multi-room', 'screen-multi-play'
    ];
    const studyIsVisible = studyScreenIds.some(id => {
      const screen = document.getElementById(id);
      return screen && !screen.classList.contains('hidden');
    });

    // モード設定をホームの唯一の定義として先に確定する。
    root.classList.toggle('np-bottom-menu-enabled', enabled);
    root.classList.toggle('np-bottom-menu-study-active', enabled && studyIsVisible);
    if (standardDashboard) standardDashboard.classList.toggle('np-bottom-menu-home', enabled);
    if (bottomDashboard) bottomDashboard.classList.toggle('np-bottom-menu-home', enabled);

    // ホーム上で切り替えた場合は、必ず新モードのホームを再構築する。
    if (wasOnHome && typeof window.showDashboard === 'function') {
      window.showDashboard();
    } else if (!enabled) {
      root.classList.remove('np-bottom-menu-study-active');
    }

    getToggles().forEach(control => { control.checked = true; control.disabled = true; });
    try { localStorage.setItem(KEY, String(enabled)); } catch (_) {}
    if (typeof window.syncStudyNavigationVisibility === 'function') {
      window.syncStudyNavigationVisibility();
    }
  }
  function init() {
    let enabled = true;
    try {
      localStorage.setItem(KEY, 'true');
      enabled = true;
    } catch (_) {}
    apply(enabled);
    getToggles().forEach(control => { control.checked = enabled; });
    // 保存済みの下部メニューモードなら、起動直後から専用ホームを表示する。
    if (typeof window.showDashboard === 'function') {
      window.showDashboard();
    }
    // Remove the temporary first-paint override only after the saved mode is applied.
    document.documentElement.classList.remove('np-bottom-menu-startup');
    document.getElementById('np-bottom-menu-startup-style')?.remove();
  }

  // Notice-only scroll reveal and quick-return header. Defaults stay visible if JS/CSS effects fail.
  function setupNoticeScrollEffects() {
    if (document.getElementById('np-notice-scroll-effects-style')) return;
    const style = document.createElement('style');
    style.id = 'np-notice-scroll-effects-style';
    style.textContent = `
      #modal-notice #notice-list-container > * {
        opacity: 1;
        transform: none;
      }
      #modal-notice #notice-list-container > *.np-notice-reveal-pending {
        opacity: 0;
        transform: translateY(24px);
      }
      #modal-notice #notice-list-container > *.np-notice-revealed {
        opacity: 1;
        transform: translateY(0);
        transition: opacity 480ms ease, transform 480ms cubic-bezier(.2,.75,.25,1);
      }
      /* Bottom-navigation notices close when another destination is selected. */
      #modal-notice.np-bottom-notice-mode .np-notice-retracting-header > button,
      #modal-notice.np-bottom-notice-mode > .glass-card > button[onclick*="closeNoticeModal"] {
        display: none !important;
      }
      #modal-notice .np-notice-retracting-header {
        transition: transform 220ms ease, opacity 220ms ease;
        will-change: transform;
      }
      #modal-notice .np-notice-retracting-header.np-notice-header-hidden {
        transform: translateY(-115%);
        opacity: .96;
      }
      /* In bottom-menu mode, keep the notice dialog fixed while only its list scrolls. */
      #modal-notice.np-bottom-notice-mode {
        overflow: hidden !important;
        align-items: center;
        overscroll-behavior: contain;
      }
      #modal-notice.np-bottom-notice-mode > .glass-card {
        display: flex;
        flex-direction: column;
        max-height: calc(100dvh - 2rem);
        min-height: 0;
        overflow: hidden;
      }
      #modal-notice.np-bottom-notice-mode #notice-list-container {
        flex: 1 1 auto;
        min-height: 0;
        max-height: none !important;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      #modal-notice.np-bottom-notice-mode .np-notice-retracting-header,
      #modal-notice.np-bottom-notice-mode .np-notice-retracting-header.np-notice-header-hidden {
        transform: none !important;
        opacity: 1 !important;
      }
      html.np-bottom-menu-enabled #np-bottom-navigation {
        z-index: 110;
      }
      @media (prefers-reduced-motion: reduce) {
        #modal-notice #notice-list-container > *,
        #modal-notice .np-notice-retracting-header {
          transition: none !important;
          transform: none !important;
          opacity: 1 !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function initNoticeEffects() {
    const modal = document.getElementById('modal-notice');
    const list = document.getElementById('notice-list-container');
    if (!modal || !list) return;
    setupNoticeScrollEffects();

    const header = modal.querySelector('.glass-card > .flex.justify-between');
    if (header && header.dataset.npNoticeHeaderBound !== '1') {
      header.dataset.npNoticeHeaderBound = '1';
      header.classList.add('np-notice-retracting-header');
    }

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove('np-notice-reveal-pending');
          entry.target.classList.add('np-notice-revealed');
          revealObserver.unobserve(entry.target);
        });
      }, { root: list, threshold: 0.08, rootMargin: '0px 0px -12px 0px' });

      const observeCards = () => {
        Array.from(list.children).forEach((card, index) => {
          if (card.dataset.npNoticeRevealBound === '1') return;
          card.dataset.npNoticeRevealBound = '1';
          card.classList.add('np-notice-reveal-pending');
          // Stagger subtly, without delaying visibility for long lists.
          card.style.transitionDelay = Math.min(index % 4, 3) * 45 + 'ms';
          revealObserver.observe(card);
        });
      };
      observeCards();
      if (list.dataset.npNoticeMutationBound !== '1') {
        list.dataset.npNoticeMutationBound = '1';
        new MutationObserver(observeCards).observe(list, { childList: true });
      }
    }

    if (list.dataset.npNoticeScrollBound !== '1') {
      list.dataset.npNoticeScrollBound = '1';
      let lastTop = list.scrollTop;
      let ticking = false;
      list.addEventListener('scroll', () => {
        if (!header || ticking || modal.classList.contains('np-bottom-notice-mode')) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const nextTop = list.scrollTop;
          const delta = nextTop - lastTop;
          if (nextTop < 12 || delta < -2) {
            header.classList.remove('np-notice-header-hidden');
          } else if (delta > 2 && nextTop > 12) {
            header.classList.add('np-notice-header-hidden');
          }
          lastTop = nextTop;
          ticking = false;
        });
      }, { passive: true });
    }
  }

  // The appearance/settings modal is created dynamically, so bind its toggle
  // at document level instead of relying on the control existing at page load.
  document.addEventListener('change', event => {
    const control = event.target;
    if (!control || (control.id !== 'np-bottom-menu-toggle' && !control.hasAttribute('data-np-bottom-menu-toggle'))) return;
    control.checked = true;
    control.disabled = true;
    apply(true);
  });

  // Keep the toggle state synchronized if the existing settings UI is mounted later.
  if ('MutationObserver' in window) {
    const settingsObserver = new MutationObserver(() => {
      const controls = getToggles();
      if (!controls.length) return;
      controls.forEach(control => { control.checked = true; control.disabled = true; });
    });
    settingsObserver.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }



  function closeBottomMenuSettings() {
    const overlay = document.getElementById('np-bottom-settings-overlay');
    const modal = document.getElementById('np-bottom-settings-modal');
    if (overlay) overlay.classList.add('hidden');
    if (modal) modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  function openBottomMenuSettings() {
    const source = document.getElementById('settings-accordion');
    if (!source) return;
    let overlay = document.getElementById('np-bottom-settings-overlay');
    let modal = document.getElementById('np-bottom-settings-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'np-bottom-settings-overlay';
      overlay.className = 'fixed inset-0 z-[100] bg-slate-950/65 backdrop-blur-sm';
      overlay.addEventListener('click', closeBottomMenuSettings);
      document.body.appendChild(overlay);
    }
    if (!modal) {
      modal = document.createElement('section');
      modal.id = 'np-bottom-settings-modal';
      modal.className = 'fixed z-[101] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-700 bg-slate-900/95 backdrop-blur-xl shadow-2xl p-5 text-slate-200 max-h-[85vh] overflow-y-auto';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', '設定');
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-3 pb-4 border-b border-slate-700';
      header.innerHTML = '<div><div class="text-[10px] tracking-[.2em] text-amber-400">SETTINGS</div><h2 class="text-xl mt-1">設定</h2><p class="text-xs text-slate-400 mt-1">下部メニュー専用の設定</p></div>';
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'rounded-lg p-2 text-slate-400 hover:text-white hover:bg-slate-800';
      close.setAttribute('aria-label', '設定を閉じる');
      close.textContent = '✕';
      close.addEventListener('click', closeBottomMenuSettings);
      header.appendChild(close);
      const content = document.createElement('div');
      content.id = 'np-bottom-settings-content';
      content.className = 'space-y-3 pt-4';
      const clonedSettings = source.cloneNode(true);
      clonedSettings.id = 'np-bottom-settings-accordion';
      clonedSettings.querySelectorAll('[id]').forEach(el => {
        if (el.id === 'np-bottom-menu-toggle') el.setAttribute('data-np-bottom-menu-toggle', '');
        el.removeAttribute('id');
      });
      clonedSettings.querySelectorAll('details').forEach(el => { el.open = false; });
      clonedSettings.querySelectorAll('button[onclick*="openThemeSettingsPage"]').forEach(el => el.id = 'np-bottom-theme-settings-card');
      content.appendChild(clonedSettings);
      const closeBottom = document.createElement('button');
      closeBottom.type = 'button';
      closeBottom.className = 'mt-5 w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 text-sm hover:bg-slate-700 transition';
      closeBottom.textContent = '閉じる';
      closeBottom.addEventListener('click', closeBottomMenuSettings);
      modal.append(header, content, closeBottom);
      document.body.appendChild(modal);
    } else {
      const content = document.getElementById('np-bottom-settings-content');
      if (content && !content.firstElementChild) {
        const clonedSettings = source.cloneNode(true);
        clonedSettings.id = 'np-bottom-settings-accordion';
        clonedSettings.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        content.appendChild(clonedSettings);
      }
    }
    if (typeof window.closeUserSettings === 'function') window.closeUserSettings();
    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  window.openBottomMenuSettings = openBottomMenuSettings;
  window.closeBottomMenuSettings = closeBottomMenuSettings;

  // Use capture phase so unrelated delegated handlers cannot swallow bottom-nav taps.
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
    const button = target && target.closest('#np-bottom-navigation [data-np-bottom-nav]');
    if (!button) return;

    event.preventDefault();
    event.stopPropagation();
    const destination = button.dataset.npBottomNav;
    // 設定ドロワーを開いたまま別の下部メニューへ移動しないように閉じる。
    if (destination !== 'other') {
      if (typeof window.closeBottomMenuSettings === 'function') window.closeBottomMenuSettings();
      if (typeof window.closeNavDrawer === 'function') window.closeNavDrawer();
      const drawer = document.getElementById('nav-drawer');
      if (drawer) drawer.classList.remove('np-bottom-settings-centered');
    }
    document.querySelectorAll('#np-bottom-navigation [data-np-bottom-nav]').forEach(item => {
      item.removeAttribute('aria-current');
    });
    button.setAttribute('aria-current', 'page');

    const noticeModal = document.getElementById('modal-notice');
    if (destination !== 'notices' && noticeModal && !noticeModal.classList.contains('hidden')) {
      if (typeof window.closeNoticeModal === 'function') window.closeNoticeModal();
      else noticeModal.classList.add('hidden');
      // The bottom-menu notice opener sets inline display:flex; clear it as well as
      // the hidden class so the legacy close-button version cannot remain over other screens.
      noticeModal.style.display = 'none';
      noticeModal.setAttribute('aria-hidden', 'true');
      noticeModal.classList.remove('np-bottom-notice-mode');
      document.body.classList.remove('overflow-hidden');
    }

    if (destination === 'home') {
      if (typeof window.showDashboard === 'function') {
        window.showDashboard();
      } else {
        const dashboard = document.getElementById('screen-dashboard');
        if (typeof window.hideAllScreens === 'function') window.hideAllScreens();
        if (dashboard) dashboard.classList.remove('hidden');
      }
      // Keep a dedicated hook for future bottom-menu-only layout refinements,
      // without changing the normal dashboard's current markup or appearance.
      const dashboard = document.getElementById('screen-dashboard');
      if (dashboard) {
        dashboard.classList.toggle('np-bottom-menu-home', root.classList.contains('np-bottom-menu-enabled'));
      }
      return;
    }

    if (destination === 'subject') {
      if (typeof window.showSubjectScreen === 'function') window.showSubjectScreen();
      return;
    }

    if (destination === 'other') {
      const drawer = document.getElementById('nav-drawer');
      const overlay = document.getElementById('nav-overlay');
      if (drawer) drawer.classList.remove('-translate-x-full');
      if (overlay) overlay.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
      return;
    }

    if (destination === 'analytics') {
      if (typeof window.showDataAnalysis === 'function') {
        window.showDataAnalysis();
      } else if (window.NursePlusAnalyticsAddition && typeof window.NursePlusAnalyticsAddition.open === 'function') {
        window.NursePlusAnalyticsAddition.open();
      } else {
        const host = document.getElementById('screen-data-analysis');
        const analyticsPanel = document.getElementById('screen-analytics-addition');
        if (typeof window.hideAllScreens === 'function') window.hideAllScreens();
        if (host) host.classList.remove('hidden');
        if (analyticsPanel) analyticsPanel.classList.remove('hidden');
      }
      return;
    }

    if (destination === 'settings') {
      // 下部メニュー専用の設定パネルを開き、バーガーメニューの表示状態には触れない。
      if (typeof window.openBottomMenuSettings === 'function') {
        window.openBottomMenuSettings();
      }
      return;
    }

    if (destination === 'notices') {
      const openedNoticeModal = document.getElementById('modal-notice');
      if (!openedNoticeModal) {
        console.warn('[Nurse＋] お知らせ画面の要素が見つかりません。');
        return;
      }

      // 既存の通知描画処理を利用し、表示・重なり順を明示する。
      if (typeof window.openNoticeModal === 'function') window.openNoticeModal();
      openedNoticeModal.classList.remove('hidden');
      openedNoticeModal.style.display = 'flex';
      openedNoticeModal.style.zIndex = '100';
      openedNoticeModal.setAttribute('aria-hidden', 'false');
      openedNoticeModal.classList.add('np-bottom-notice-mode');
      document.body.classList.add('overflow-hidden');
      window.requestAnimationFrame(initNoticeEffects);
      return;
    }
  }, true);
  // In bottom-menu mode, route any legacy notice trigger through the same
  // close-button-free notice presentation used by the bottom navigation.
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
    const trigger = target && target.closest('[onclick*="openNoticeModal"]');
    if (!trigger) return;
    if (root.classList.contains('np-bottom-menu-enabled') && !trigger.closest('#np-bottom-navigation')) {
      event.preventDefault();
      event.stopPropagation();
      const modal = document.getElementById('modal-notice');
      if (!modal) return;
      if (typeof window.openNoticeModal === 'function') window.openNoticeModal();
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
      modal.style.zIndex = '100';
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('np-bottom-notice-mode');
      document.body.classList.add('overflow-hidden');
      window.requestAnimationFrame(initNoticeEffects);
      return;
    }
    window.requestAnimationFrame(initNoticeEffects);
  }, true);
})();

  // Derive navigation visibility from the actual visible screen, not only from taps.
  function syncStudyNavigationVisibility() {
    const root = document.documentElement;
    const nav = document.getElementById('np-bottom-navigation');
    if (!nav) return;
    const studyScreenIds = [
      'screen-subjects', 'screen-ai-lecture-subjects', 'screen-bottom-menu-flashcard-subjects',
      'screen-semester-select', 'screen-physiology-mode-select',
      'screen-anatomy-mode-select', 'screen-publichealth-mode-select',
      'screen-public-health-people',
      'screen-phn-mode-select', 'screen-pathology-mode-select',
      'screen-pathology-round-select', 'screen-pharmacology-mode-select',
      'screen-nursing-mode-select', 'screen-nursing-method-3-mode-select',
      'screen-nutrition-mode-select', 'screen-biochemistry-format-select',
      'screen-time-select', 'screen-round-select', 'screen-count-select',
      'screen-quiz-start', 'screen-quiz-play', 'screen-quiz-result',
      'screen-multi-lobby', 'screen-multi-room', 'screen-multi-play'
    ];
    const bottomHome = document.getElementById('screen-dashboard-bottom-menu');
    const homeIsVisible = Boolean(bottomHome && !bottomHome.classList.contains('hidden'));
    const studyIsVisible = studyScreenIds.some(id => {
      const screen = document.getElementById(id);
      return screen && !screen.classList.contains('hidden');
    });

    const shouldStudyBeActive = root.classList.contains('np-bottom-menu-enabled') && !homeIsVisible && studyIsVisible;
    if (root.classList.contains('np-bottom-menu-study-active') !== shouldStudyBeActive) {
      root.classList.toggle('np-bottom-menu-study-active', shouldStudyBeActive);
    }

    const analytics = document.getElementById('screen-data-analysis');
    const analyticsVisible = Boolean(analytics && !analytics.classList.contains('hidden'));
    const noticeModal = document.getElementById('modal-notice');
    const noticesVisible = Boolean(noticeModal && !noticeModal.classList.contains('hidden') && noticeModal.getAttribute('aria-hidden') !== 'true');
    const settingsModal = document.getElementById('np-bottom-settings-modal');
    const settingsVisible = Boolean(settingsModal && !settingsModal.classList.contains('hidden'));
    const currentDestination = homeIsVisible ? 'home' :
      (analyticsVisible ? 'analytics' : (noticesVisible ? 'notices' : (settingsVisible ? 'settings' : null)));
    nav.querySelectorAll('[data-np-bottom-nav]').forEach(item => {
      if (currentDestination && item.dataset.npBottomNav === currentDestination) {
        item.setAttribute('aria-current', 'page');
      } else if (currentDestination || studyIsVisible) {
        item.removeAttribute('aria-current');
      }
    });
  }

  window.syncStudyNavigationVisibility = syncStudyNavigationVisibility;

  function bindStudyNavigationVisibility() {
    if (document.documentElement.dataset.npStudyNavVisibilityBound === '1') return;
    document.documentElement.dataset.npStudyNavVisibilityBound = '1';
    syncStudyNavigationVisibility();
    if (!('MutationObserver' in window)) return;
    const observer = new MutationObserver(syncStudyNavigationVisibility);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindStudyNavigationVisibility, { once: true });
  } else {
    bindStudyNavigationVisibility();
  }
