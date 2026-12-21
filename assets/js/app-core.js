
    // ---------------------------------------------------------
    // 看護学方法論Ⅰ (lessonData) 取得用ヘルパー関数
    // ---------------------------------------------------------
    window.getNursingQuestions = function(roundVal) {
      if (typeof lessonData === 'undefined') return [];
      let results = [];
      if (roundVal === 'all' || !roundVal) {
        Object.keys(lessonData).forEach(key => {
          const roundNum = isNaN(parseInt(key, 10)) ? key : parseInt(key, 10);
          const items = lessonData[key].map(q => ({ ...q, round: roundNum }));
          results = results.concat(items);
        });
      } else {
        const key = roundVal.toString();
        if (lessonData[key]) {
          const roundNum = isNaN(parseInt(key, 10)) ? key : parseInt(key, 10);
          results = lessonData[key].map(q => ({ ...q, round: roundNum }));
        }
      }
      return results;
    };

    function selectNursingRound(selectedValue) {
      currentRound = (selectedValue === "all") ? null : selectedValue;
      if (typeof window.getNursingQuestions === "function") {
        const currentQuestions = window.getNursingQuestions(selectedValue);
        if (Array.isArray(currentQuestions) && currentQuestions.length > 0) {
          window.QUIZ_DB.nursing_method = currentQuestions;
        }
      }
      showStartScreen();
    }

    function selectBiochemistryFormat(format) {
      currentBiochemistryFormat = format;
      // 秋学期の選択式は専用キーへ事前登録し、春学期データとの混在を防ぐ。
      if (currentSubject && currentSubject.id === 'biochemistry' && currentSemester === '2026_autumn' && format === 'choice') {
        npPrimeBiochemistryAutumnChoiceData();
      }
      showStartScreen();
    }

    // =========================================================
    //  1. Firebase 設定
    // =========================================================
    const firebaseConfig = {
      databaseURL: "https://test-taisaku-7e433-default-rtdb.firebaseio.com/"
    };

    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();

    // OAuthで別ページを経由しても同じブラウザの訪問者IDを維持する
    let myPlayerId = localStorage.getItem('my_player_id') || sessionStorage.getItem('my_player_id');
    if (!myPlayerId) {
      myPlayerId = 'usr_' + Math.random().toString(36).substring(2, 9);
    }
    localStorage.setItem('my_player_id', myPlayerId);
    sessionStorage.setItem('my_player_id', myPlayerId);

    // ---------------------------------------------------------
    // 閲覧人数管理機能
    // ---------------------------------------------------------
    function getVisitorDeviceName() {
      const ua = navigator.userAgent || '';
      if (/iPhone/i.test(ua)) return 'iPhone';
      if (/iPad/i.test(ua)) return 'iPad';
      if (/Android/i.test(ua)) {
        const m = ua.match(/Android[^;)]*;\s*(?:[a-z]{2}(?:-[A-Z]{2})?;\s*)?([^;)]+?)(?:\s+Build\/[^;)]+)?[;)]/i);
        return m && m[1] ? `Android: ${m[1].trim()}` : 'Android端末';
      }
      if (/Windows/i.test(ua)) return 'Windows PC';
      if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
      if (/CrOS/i.test(ua)) return 'Chromebook';
      return '不明な端末';
    }

    function escapeVisitorHistoryText(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    let nurseSecurePastExamHistory = [];
    let nurseLastVisitorHistoryData = {};
    let pastExamMetadataProtectionRequested = false;
    async function protectPastExamMetadata() {
      const adminToken = sessionStorage.getItem('nurse_line_admin_session');
      if (!adminToken || pastExamMetadataProtectionRequested) return;
      pastExamMetadataProtectionRequested = true;
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/admin/past-exams/protect-metadata', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + adminToken }, cache: 'no-store'
        });
        if (!response.ok) pastExamMetadataProtectionRequested = false;
      } catch (error) {
        pastExamMetadataProtectionRequested = false;
        console.warn('[Nurse＋] 過去問保存情報の保護に失敗:', error);
      }
    }
    async function loadSecurePastExamHistory() {
      const adminToken = sessionStorage.getItem('nurse_line_admin_session');
      if (!adminToken) return;
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/admin/past-exam-history', {
          headers: { Authorization: 'Bearer ' + adminToken }, cache: 'no-store'
        });
        if (!response.ok) return;
        const result = await response.json();
        nurseSecurePastExamHistory = Array.isArray(result.items) ? result.items : [];
        renderVisitorHistory(nurseLastVisitorHistoryData);
      } catch (error) {
        console.warn('[Nurse＋] 過去問履歴の取得に失敗:', error);
      }
    }

    function renderVisitorHistory(data) {
      const el = document.getElementById('admin-visitor-history');
      if (!el) return;
      nurseLastVisitorHistoryData = data || {};
      const allRows = [
        ...Object.entries(data || {}).map(([id, v]) => ({id, ...v})),
        ...nurseSecurePastExamHistory.map((v, index) => ({
          id: 'secure-past-exam-' + index,
          visitorId: v.studentNumber || '',
          studentName: v.name || '',
          deviceName: '過去問ダウンロード',
          eventType: 'past_exam_download',
          examTitle: v.examTitle || '過去問',
          examSubject: v.examSubject || '',
          timestamp: v.timestamp || 0
        }))
      ];
      // 旧実装で作られた「visitorIdをキーにした記録」とpush記録が重複する場合、
      // push記録を残し、同じ訪問者の旧形式レコードだけ表示対象から除外する。
      const visitorIdsWithPushRecords = new Set(
        allRows.filter(row => row.visitorId && row.id !== row.visitorId).map(row => row.visitorId)
      );
      const visibleRows = allRows
        // 科目選択と、その後の詳細な選択内容の両方を履歴に表示する。
        .filter(row => !(row.visitorId && row.id === row.visitorId && visitorIdsWithPushRecords.has(row.visitorId)));
      // 過去問ダウンロード履歴は通常の閲覧イベント数に押し出されないよう、別枠で保持する。
      const pastExamRows = visibleRows.filter(row => row.eventType === 'past_exam_download');
      const otherRows = visibleRows
        .filter(row => row.eventType !== 'past_exam_download')
        .sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0))
        .slice(0, 100);
      const rows = [...otherRows, ...pastExamRows]
        .sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0));
      if (!rows.length) {
        el.innerHTML = '<div class="text-[11px] text-slate-500 text-center py-3">閲覧履歴はありません。</div>';
        return;
      }
      el.innerHTML = rows.map(v => {
        const d = v.timestamp ? new Date(v.timestamp) : null;
        const time = d && !isNaN(d) ? d.toLocaleString('ja-JP', {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '--';
        const lineName = v.lineName ? escapeVisitorHistoryText(v.lineName) : '';
        const deviceName = escapeVisitorHistoryText(v.deviceName || '不明な端末');
        const displayName = escapeVisitorHistoryText(v.lineName || v.studentName || v.name || v.displayName || v.deviceName || '不明な端末');
        const visitorId = escapeVisitorHistoryText(v.visitorId || '');
        let eventDetail = '';
        if (v.eventType === 'past_exam_download') {
          const title = escapeVisitorHistoryText(v.examTitle || '過去問');
          eventDetail = `<div class="text-[9px] text-violet-300 truncate">ダウンロード：${title}${v.examSubject ? ' ・ ' + escapeVisitorHistoryText(v.examSubject) : ''}</div>`;
        } else if (v.eventType === 'subject_select') {
          eventDetail = `<div class="text-[9px] text-sky-300 truncate">科目選択：${escapeVisitorHistoryText(v.subjectName || '科目')}</div>`;
        } else if (v.eventType === 'mode_select') {
          const subject = escapeVisitorHistoryText(v.subjectName || '科目');
          const mode = escapeVisitorHistoryText(v.modeName || 'モード不明');
          const semester = v.semester ? ' ・ ' + escapeVisitorHistoryText(v.semester === '2026_autumn' ? '秋学期' : v.semester === '2026_spring' ? '春学期' : v.semester) : '';
          const round = v.roundName ? ' ・ ' + escapeVisitorHistoryText(v.roundName) : '';
          eventDetail = `<div class="text-[9px] text-violet-300 truncate">モード選択：${subject} ・ ${mode}${semester}${round}</div>`;
        } else if (v.eventType === 'exam_start' || v.eventType === 'exam_abort' || v.eventType === 'exam_complete') {
          const subject = escapeVisitorHistoryText(v.subjectName || '科目');
          const semester = v.semester ? ' ・ ' + escapeVisitorHistoryText(v.semester === '2026_autumn' ? '秋学期' : v.semester === '2026_spring' ? '春学期' : v.semester) : '';
          const round = v.roundName ? ' ・ ' + escapeVisitorHistoryText(v.roundName) : '';
          const count = Number.isFinite(Number(v.questionCount)) && Number(v.questionCount) > 0 ? ' ・ ' + Number(v.questionCount) + '問' : '';
          const limit = Number.isFinite(Number(v.timeLimitSeconds)) && Number(v.timeLimitSeconds) > 0 ? ' ・ 制限時間' + Math.round(Number(v.timeLimitSeconds) / 60) + '分' : '';
          const elapsed = Number.isFinite(Number(v.elapsedSeconds)) && Number(v.elapsedSeconds) >= 0 ? ' ・ 経過' + Math.floor(Number(v.elapsedSeconds) / 60) + '分' + (Number(v.elapsedSeconds) % 60) + '秒' : '';
          const result = v.eventType === 'exam_complete' && Number.isFinite(Number(v.score)) && Number.isFinite(Number(v.total))
            ? ' ・ ' + Number(v.score) + '問／' + Number(v.total) + '問正解' : '';
          const label = v.eventType === 'exam_start' ? '本番モード開始' : v.eventType === 'exam_abort' ? '本番モード中断' : '本番モード完了';
          const color = v.eventType === 'exam_start' ? 'text-violet-300' : v.eventType === 'exam_abort' ? 'text-amber-300' : 'text-emerald-300';
          eventDetail = '<div class="text-[9px] ' + color + ' !whitespace-normal break-words leading-relaxed">' + label + '：' + subject + semester + round + count + limit + elapsed + result + '</div>';
        } else if (v.eventType === 'quiz_abort') {
          const subject = escapeVisitorHistoryText(v.subjectName || '科目');
          const mode = v.modeName ? ' ・ ' + escapeVisitorHistoryText(v.modeName) : '';
          const round = v.roundName ? ' ・ ' + escapeVisitorHistoryText(v.roundName) : '';
          eventDetail = `<div class="text-[9px] text-amber-300 truncate">演習中断：${subject}${mode}${round}</div>`;
        } else if (['lecture_open','lecture_start','lecture_exit','lecture_complete'].includes(v.eventType)) {
          const subject = escapeVisitorHistoryText(v.subjectName || '公衆衛生学');
          const round = v.roundName ? ' ・ ' + escapeVisitorHistoryText(v.roundName) : '';
          const labels = {lecture_open:'AI講義を開いた',lecture_start:'AI講義を再生',lecture_exit:'AI講義を離脱',lecture_complete:'AI講義を完了'};
          const colors = {lecture_open:'text-sky-300',lecture_start:'text-violet-300',lecture_exit:'text-amber-300',lecture_complete:'text-emerald-300'};
          eventDetail = '<div class="text-[9px] ' + colors[v.eventType] + ' truncate">' + labels[v.eventType] + '：' + subject + round + '</div>';
        } else if (v.eventType === 'quiz_complete') {
          const subject = escapeVisitorHistoryText(v.subjectName || '科目');
          const mode = v.modeName ? ' ・ ' + escapeVisitorHistoryText(v.modeName) : '';
          const result = Number.isFinite(Number(v.score)) && Number.isFinite(Number(v.total))
            ? `（${Number(v.total)}問中${Number(v.score)}問正解）` : '';
          const round = v.roundName ? ' ・ ' + escapeVisitorHistoryText(v.roundName) : '';
          eventDetail = `<div class="text-[9px] text-emerald-300 !whitespace-normal !overflow-visible !text-clip break-all leading-relaxed">演習完了：${subject}${mode}${round}${result}</div>`;
        }
        return `<div class="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
          <div class="flex-1 min-w-0"><div class="text-[11px] text-slate-200 truncate">${displayName}</div>${displayName !== deviceName ? `<div class="text-[9px] text-slate-500 truncate">${deviceName}</div>` : ''}${eventDetail}<div class="text-[9px] text-slate-600 font-mono truncate">${visitorId}</div></div>
          <div class="text-[9px] text-slate-500 whitespace-nowrap">${time}</div>
        </div>`;
      }).join('');
    }

    let nurseQuizSessionActive = false;
    let presenceHeartbeatTimer = null;
    let presenceAdminRefreshTimer = null;
    let presenceAdminRefreshInFlight = false;
    function promptAdminReauthentication() {
      sessionStorage.removeItem('nurse_line_admin_session');
      const modal = document.getElementById('modal-auth');
      if (!modal || !modal.classList.contains('hidden')) return;
      modal.style.zIndex = '130';
      openAuthModal();
      const errorMessage = document.getElementById('auth-error-msg');
      if (errorMessage) {
        errorMessage.textContent = '管理者セッションが切れました。再度ログインしてください。';
        errorMessage.classList.remove('hidden');
      }
    }
    async function refreshAdminPresence() {
      const adminToken = sessionStorage.getItem('nurse_line_admin_session');
      if (!adminToken) return;
      bindPresenceAdminRealtime();
      if (presenceAdminRefreshInFlight) return;
      if (!presenceAdminRefreshTimer) presenceAdminRefreshTimer = setInterval(refreshAdminPresence, 30000);
      presenceAdminRefreshInFlight = true;
      try {
        // 過去問ダウンロード履歴はアクセス状況の取得後に再取得し、
        // 最新の閲覧履歴データへ確実に統合して表示する。
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/admin/presence', {
          headers: { Authorization: 'Bearer ' + adminToken }, cache: 'no-store'
        });
        const onlineEl = document.getElementById('admin-current-online-count');
        const todayEl = document.getElementById('admin-today-visitor-count');
        if (response.status === 401) {
          if (onlineEl) onlineEl.textContent = '再ログインが必要';
          if (todayEl) todayEl.textContent = '再ログインが必要';
          promptAdminReauthentication();
          return;
        }
        if (!response.ok) {
          if (onlineEl) onlineEl.textContent = '取得失敗';
          if (todayEl) todayEl.textContent = '取得失敗';
          const detail = await response.json().catch(() => ({}));
          console.warn('[Nurse＋] アクセス状況APIが応答しません:', response.status, detail.message || '');
          return;
        }
        const result = await response.json();
        if (onlineEl) onlineEl.textContent = (Number(result.onlineCount) || 0) + ' 人';
        if (todayEl) todayEl.textContent = (Number(result.todayCount) || 0) + ' 人';
        presenceAdminRealtimeDevices=result.onlineDevices||[];
        renderAdminOnlineDevices(presenceAdminRealtimeDevices);
        nurseLastVisitorHistoryData = result.history || {};
        renderVisitorHistory(nurseLastVisitorHistoryData);
      } catch (error) {
        console.warn('[Nurse＋] 閲覧状況の取得に失敗:', error);
      } finally {
        // 過去問ダウンロード履歴はpresence APIの成否に関係なく独立して更新する。
        await loadSecurePastExamHistory();
        presenceAdminRefreshInFlight = false;
      }
    }
    function renderAdminOnlineDevices(devices) {
      const toggle = document.getElementById('admin-online-devices-toggle');
      const panel = document.getElementById('admin-online-devices-panel');
      const list = document.getElementById('admin-online-devices-list');
      const count = document.getElementById('admin-online-device-count');
      const chevron = document.getElementById('admin-online-devices-chevron');
      if (!toggle || !panel || !list || !count) return;
      const rows = Array.isArray(devices) ? devices : [];
      if(rows.some(device=>device&&device.visitorId))presenceAdminRealtimeDevices=rows;
      count.textContent = rows.length + '台';
      if (!toggle.dataset.bound) {
        toggle.addEventListener('click', () => {
          const expanded = toggle.getAttribute('aria-expanded') === 'true';
          toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          panel.classList.toggle('hidden', expanded);
          if (chevron) chevron.style.transform = expanded ? '' : 'rotate(180deg)';
          try { localStorage.setItem('nurse_admin_online_devices_expanded', expanded ? '0' : '1'); } catch (_) {}
        });
        toggle.dataset.bound = '1';
      }
      const expanded = (() => {
        try { return localStorage.getItem('nurse_admin_online_devices_expanded') === '1'; }
        catch (_) { return false; }
      })();
      toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      panel.classList.toggle('hidden', !expanded);
      if (chevron) chevron.style.transform = expanded ? 'rotate(180deg)' : '';
      if (!rows.length) {
        list.innerHTML = '<div class="text-[10px] text-slate-500 text-center py-3">現在接続中の端末はありません。</div>';
        return;
      }
      list.innerHTML = rows.map(device => {
        const displayName = escapeVisitorHistoryText(device.lineName || device.studentName || device.name || device.displayName || device.deviceName || '不明な端末');
        const deviceName = escapeVisitorHistoryText(device.deviceName || '不明な端末');
        const subjectName = escapeVisitorHistoryText(device.currentState?.subjectName || '');
        const modeName = escapeVisitorHistoryText(device.currentState?.modeName || '');
        const roundName = escapeVisitorHistoryText(device.currentState?.roundName || '');
        const presenceStatus=device.currentState?.status||'idle';
        const answeredCount=Math.max(0,Number(device.currentState?.answeredCount)||0);
        const totalCount=Math.max(0,Number(device.currentState?.totalCount)||0);
        const currentQuestion=Math.max(0,Number(device.currentState?.currentQuestion)||0);
        const isQuestionActivity = totalCount > 0 && !['PDF閲覧', 'AI講義'].includes(modeName);
        const progress=isQuestionActivity?Math.min(100,Math.round(answeredCount/totalCount*100)):0;
        const startedAt=Number(device.currentState?.startedAt)||0;
        const elapsedSeconds=startedAt&&(presenceStatus==='studying'||presenceStatus==='result')?Math.max(0,Math.floor((Date.now()-startedAt)/1000)):0;
        const elapsedText=elapsedSeconds?Math.floor(elapsedSeconds/60)+'分'+String(elapsedSeconds%60).padStart(2,'0')+'秒':'--';
        const activity = escapeVisitorHistoryText(device.currentState?.activityName || (presenceStatus === 'studying' ? '演習中'
          : presenceStatus === 'result' ? '結果確認中'
          : presenceStatus === 'selecting' ? '設定・問題選択中' : '待機中'));
        const lastSeen = Number(device.lastSeen);
        const time = Number.isFinite(lastSeen) && lastSeen > 0
          ? new Date(lastSeen).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '--:--';
        const detail = [subjectName, modeName, roundName].filter(Boolean).join(' ・ ');
        return '<div class="rounded-lg bg-slate-950 border border-slate-800 p-2.5 space-y-1.5">' +
          '<div class="flex items-center justify-between gap-3"><div class="min-w-0"><div class="text-[11px] text-slate-200 truncate">' + displayName + '</div>' +
          '<div class="text-[9px] text-slate-500 truncate">' + deviceName + '</div></div>' +
          '<div class="text-[9px] text-emerald-400 whitespace-nowrap">接続中 ・ ' + time + '</div></div>' +
          '<div class="flex items-center gap-2 text-[10px]"><span class="text-amber-300">' + activity + '</span>' +
          (detail ? '<span class="text-slate-400 truncate">' + detail + '</span>' : '') + '</div>' +
          ((presenceStatus === 'studying' || presenceStatus === 'result') && isQuestionActivity ? '<div class="pt-1 space-y-1"><div class="flex justify-between text-[10px] text-slate-300"><span>回答済み / 総問題数</span><span>' + answeredCount + ' / ' + totalCount + '問</span></div>' +
          '<div class="text-[10px] text-slate-300">' + (presenceStatus === 'studying'
            ? '現在：第' + (currentQuestion || '--') + '問目 / 全' + (totalCount || '--') + '問中（回答中）'
            : '演習終了：全' + (totalCount || '--') + '問') + ' ・ 進捗 ' + progress + '%</div>' +
          '<div class="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-emerald-500 rounded-full" style="width:' + progress + '%"></div></div>' +
          '<div class="text-[10px] text-slate-400">演習経過時間：' + elapsedText + '</div></div>' : '') + '</div>';
      }).join('');
    }

    const PRESENCE_SCREEN_LABELS = {
      'screen-dashboard': '待機中',
      'screen-dashboard-bottom-menu': '待機中',
      'screen-subjects': '科目選択中',
      'screen-bottom-menu-flashcard-subjects': '暗記カードの科目選択中',
      'screen-data-analysis': 'データ分析画面',
      'screen-past-exams': '過去問一覧画面',
      'screen-semester-select': '学期選択中',
      'screen-constitution-mode-select': 'モード選択中',
      'screen-physiology-mode-select': 'モード選択中',
      'screen-physiology-autumn-mode-select': 'モード選択中',
      'screen-anatomy-mode-select': 'モード選択中',
      'screen-anatomy-format-select': '解答形式選択中',
      'screen-nursing-overview-mode-select': 'モード選択中',
      'screen-publichealth-mode-select': 'モード選択中',
      'screen-publichealth-exercise-type': '演習形式選択中',
      'screen-publichealth-round-select': '回別選択中',
      'screen-phn-mode-select': 'モード選択中',
      'screen-pathology-mode-select': 'モード選択中',
      'screen-pathology-round-select': '回数選択中',
      'screen-pharmacology-mode-select': 'モード選択中',
      'screen-nursing-method-3-mode-select': 'モード選択中',
      'screen-nutrition-mode-select': 'モード選択中',
      'screen-nutrition-round-select': '小テスト選択中',
      'screen-nursing-mode-select': 'モード選択中',
      'screen-biochemistry-format-select': '解答形式選択中',
      'screen-time-select': '制限時間設定中',
      'screen-round-select': 'モード選択中',
      'screen-quiz-start': '演習開始前',
      'screen-public-health-people': '人物一覧を閲覧中',
      'screen-quiz-play': '演習中',
      'screen-quiz-result': '結果確認中'
    };
    function getPresenceScreenInfo() {
      const isVisible = element => !!(element && !element.classList.contains('hidden') &&
        getComputedStyle(element).display !== 'none');
      const examScreen = document.getElementById('np-exam-screen');
      if (isVisible(examScreen)) {
        return { screenId: 'np-exam-screen', activityName: '本番モード演習中' };
      }
      // 下部メニュー専用の画面・モーダルは通常画面IDと別管理のため先に判定する。
      const bottomSettings = document.getElementById('np-bottom-settings-modal');
      if (isVisible(bottomSettings)) {
        return { screenId: 'np-bottom-settings-modal', activityName: '設定画面' };
      }
      const noticeModal = document.getElementById('modal-notice');
      if (isVisible(noticeModal)) {
        return { screenId: 'modal-notice', activityName: 'お知らせ閲覧中' };
      }
      const bottomDashboard = document.getElementById('screen-dashboard-bottom-menu');
      if (isVisible(bottomDashboard)) {
        return { screenId: 'screen-dashboard-bottom-menu', activityName: '待機中' };
      }
      // 通常ホームも明示的に優先する。非表示切替が遅れた選択画面が残っていても待機中を維持する。
      const dashboard = document.getElementById('screen-dashboard');
      if (isVisible(dashboard)) {
        return { screenId: 'screen-dashboard', activityName: '待機中' };
      }
      const dataAnalysis = document.getElementById('screen-data-analysis');
      if (isVisible(dataAnalysis)) {
        return { screenId: 'screen-data-analysis', activityName: 'データ分析画面' };
      }
      const subjectScreen = document.getElementById('screen-subjects');
      if (isVisible(subjectScreen)) {
        const isFlashcardPage = currentSubjectPageIndex === 1 || flashcardOpenedFromBottomMenu;
        return {
          screenId: 'screen-subjects',
          activityName: isFlashcardPage ? '暗記カードの科目選択中' : '演習科目の選択中'
        };
      }
      // DOM上の並び順に依存せず、ラベル定義の順序で表示中画面を判定する。
      // ホーム画面は活動中として扱わず、待機中に統一する。
      const screen = Object.keys(PRESENCE_SCREEN_LABELS)
        .map(id => document.getElementById(id))
        .find(item => isVisible(item) && item.id !== 'screen-dashboard' &&
          item.id !== 'screen-dashboard-bottom-menu');
      return screen
        ? { screenId: screen.id, activityName: PRESENCE_SCREEN_LABELS[screen.id] }
        : { screenId: 'screen-dashboard', activityName: '待機中' };
    }

    // 科目情報は、科目に紐づく学習フロー画面を表示している間だけアクセス状況へ送る。
    function hasPresenceSubjectContext(screenInfo) {
      const subjectScreens = new Set([
        'screen-semester-select', 'screen-constitution-mode-select',
        'screen-physiology-mode-select', 'screen-physiology-autumn-mode-select',
        'screen-anatomy-mode-select', 'screen-anatomy-format-select',
        'screen-nursing-overview-mode-select', 'screen-publichealth-mode-select',
        'screen-publichealth-exercise-type', 'screen-publichealth-round-select',
        'screen-phn-mode-select', 'screen-pathology-mode-select',
        'screen-pathology-round-select', 'screen-pharmacology-mode-select',
        'screen-nursing-method-3-mode-select', 'screen-nutrition-mode-select',
        'screen-nutrition-round-select', 'screen-nursing-mode-select',
        'screen-biochemistry-format-select', 'screen-time-select',
        'screen-round-select', 'screen-quiz-start', 'screen-public-health-people',
        'screen-quiz-play', 'screen-quiz-result'
      ]);
      return !!(screenInfo && subjectScreens.has(screenInfo.screenId));
    }

    let presenceAdminRealtimeBound = false;
    let presenceAdminRealtimeDevices = [];
    let presenceClientStateOverride = null;
    function sendPresenceStudyProgress(override) {
      if (!myPlayerId || !/^usr_[a-z0-9]{5,20}$/i.test(String(myPlayerId))) return;
      const playScreen=document.getElementById('screen-quiz-play');
      const resultScreen=document.getElementById('screen-quiz-result');
      const studying=!!(playScreen&&!playScreen.classList.contains('hidden'));
      const showingResult=!!(resultScreen&&!resultScreen.classList.contains('hidden'));
      const total=(studying||showingResult)&&Array.isArray(activeQuestions)?activeQuestions.length:0;
      const answered=showingResult?total:(studying?Math.min(total,Math.max(0,currentQIndex+(isAnswered?1:0))):0);
      const screenInfo = getPresenceScreenInfo();
      const hasSubjectContext = hasPresenceSubjectContext(screenInfo);
      const currentState={status:showingResult?'result':(studying?'studying':(hasSubjectContext&&currentSubject?'selecting':'idle')),
        activityName:screenInfo.activityName,screenId:screenInfo.screenId,
        subjectName:hasSubjectContext?(currentSubject?.name||''):'',modeName:hasSubjectContext&&currentSubject?getCurrentStudyModeName():'',roundName:hasSubjectContext&&currentSubject?getCurrentStudyRoundLabel():'',
        answeredCount:answered,totalCount:total,currentQuestion:(studying||showingResult)&&total?Math.min(total,currentQIndex+1):0,
        startedAt:(studying||showingResult)?(Number(studySessionStartedAt)||Date.now()):0,...(override||{})};
      if (override) presenceClientStateOverride = currentState;
      fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/,'')+'/api/presence/state',{method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:myPlayerId,currentState}),keepalive:true,cache:'no-store'
      }).catch(error=>console.warn('[Nurse＋] 演習進捗の同期に失敗:',error));
    }
    window.sendPresenceStudyProgress=sendPresenceStudyProgress;
    let presenceAdminStreamController = null;
    let presenceAdminStreamStarting = false;
    async function bindPresenceAdminRealtime() {
      const adminToken = sessionStorage.getItem('nurse_line_admin_session');
      if (presenceAdminStreamStarting || (presenceAdminStreamController && !presenceAdminStreamController.signal.aborted) || !adminToken) return;
      presenceAdminStreamStarting = true;
      const controller = new AbortController(); presenceAdminStreamController = controller; presenceAdminRealtimeBound = true;
      try {
        while (!controller.signal.aborted && sessionStorage.getItem('nurse_line_admin_session') === adminToken) {
          try {
            const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/admin/presence/stream', { headers: { Authorization: 'Bearer ' + adminToken }, cache: 'no-store', signal: controller.signal });
            if (response.status === 401) { promptAdminReauthentication(); break; }
            if (!response.ok || !response.body) throw new Error('SSE接続失敗: ' + response.status);
            const reader = response.body.getReader(), decoder = new TextDecoder(); let buffer = '';
            while (!controller.signal.aborted) {
              const chunk = await reader.read(); if (chunk.done) break;
              buffer += decoder.decode(chunk.value, { stream: true }); const events = buffer.split('\n\n'); buffer = events.pop() || '';
              if (events.some(event => event.split('\n').some(line => line.trim() === 'event: presence'))) refreshAdminPresence();
            }
          } catch (error) { if (controller.signal.aborted) break; console.warn('[Nurse＋] Firebaseリアルタイム通知が切断されました。再接続します:', error); }
          if (!controller.signal.aborted) await new Promise(resolve => setTimeout(resolve, 3000));
        }
      } finally { if (presenceAdminStreamController === controller) presenceAdminStreamController = null; presenceAdminStreamStarting = false; presenceAdminRealtimeBound = false; }
    }

    function getCurrentStudyModeName() {
      const id = currentSubject?.id || '';
      const modes = {
        constitution: currentConstitutionMode === 'exercise' ? '演習問題' : '過去問',
        physiology: currentPhysiologyMode === 'quiz' ? '小テスト' : '過去問',
        anatomy: currentAnatomyFormat === 'written' ? '記述式' : (currentAnatomyMode === 'basic' ? '基礎問題' : '応用問題'),
        biochemistry: currentBiochemistryFormat === 'keyboard' ? 'キーボード入力' : currentBiochemistryFormat === 'fill' ? '穴埋め' : '選択式',
        gerontological_nursing_intro: currentNursingOverviewMode === 'quiz' ? '小テスト' : '演習問題',
        adult_nursing_intro: '演習問題',
        public_health_nursing: currentPublicHealthMode === 'quiz' ? '小テスト' : '演習問題',
        psychology: '演習問題',
        nursing_method: '演習問題',
        nutrition: currentNutritionMode === 'quiz' ? '小テスト' : '演習問題',
        pharmacology: currentPharmacologyMode === 'quiz' ? '小テスト' : '演習問題',
        pathology: currentPathologyMode === 'quiz' ? '小テスト' : '演習問題'
      };
      return modes[id] || '演習問題';
    }

    function getCurrentStudyRoundLabel() {
      const subjectId = currentSubject?.id;
      const round = subjectId === 'pathology'
        ? currentPathologyRound
        : subjectId === 'public_health'
          ? currentPublicHealthRound
          : subjectId === 'nutrition' && currentNutritionMode === 'quiz'
            ? currentNutritionRound
            : currentRound;
      return round !== null && round !== undefined && /^[0-9]+$/.test(String(round))
        ? '第' + String(round) + '回' : '';
    }

    function recordPresenceEvent(eventType, details = {}) {
      const lineSession = localStorage.getItem('nurse_line_user_session') || '';
      const payload = {
        visitorId: myPlayerId,
        eventType,
        subjectId: String(details.subjectId || '').slice(0, 80),
        subjectName: String(details.subjectName || '').slice(0, 100),
        modeName: String(details.modeName || '').slice(0, 60),
        semester: String(details.semester || '').slice(0, 30),
        roundName: String(details.roundName || '').slice(0, 30),
        score: Number.isFinite(Number(details.score)) ? Number(details.score) : null,
        total: Number.isFinite(Number(details.total)) ? Number(details.total) : null,
        questionCount: Number.isInteger(details.questionCount) ? details.questionCount : null,
        timeLimitSeconds: Number.isInteger(details.timeLimitSeconds) ? details.timeLimitSeconds : null,
        elapsedSeconds: Number.isInteger(details.elapsedSeconds) ? details.elapsedSeconds : null
      };
      const headers = { 'Content-Type': 'application/json' };
      if (lineSession) headers.Authorization = 'Bearer ' + lineSession;
      fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/presence/event', {
        method: 'POST', headers, body: JSON.stringify(payload), keepalive: true, cache: 'no-store'
      }).then(response => {
        if (!response.ok) console.warn('[Nurse＋] 操作履歴の保存に失敗:', response.status);
      }).catch(error => console.warn('[Nurse＋] 操作履歴を送信できませんでした:', error));
    }
    window.recordExamPresenceEvent = (eventType, details) => recordPresenceEvent(eventType, details);

    // アプリ／タブを閉じる、再読み込みするなど pagehide 時も演習中断として記録する。
    // visibilitychange はアプリ切替だけでも発火するため使用しない。
    window.addEventListener('pagehide', () => {
      const quizPlayScreen = document.getElementById('screen-quiz-play');
      if (!nurseQuizSessionActive || !quizPlayScreen || quizPlayScreen.classList.contains('hidden')) return;
      nurseQuizSessionActive = false;
      if (currentSubject) recordPresenceEvent('quiz_abort', {
        subjectId: currentSubject.id,
        subjectName: currentSubject.name,
        modeName: getCurrentStudyModeName(),
        semester: currentSemester,
        roundName: getCurrentStudyRoundLabel()
      });
    });

    function initVisitorTracking() {
      const lineSession = localStorage.getItem('nurse_line_user_session') || '';
      const requestHeaders = { 'Content-Type': 'application/json' };
      if (lineSession) requestHeaders.Authorization = 'Bearer ' + lineSession;
      fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/presence/visit', {
        method: 'POST', headers: requestHeaders, body: JSON.stringify({ visitorId: myPlayerId }), keepalive: true, cache: 'no-store'
      }).then(response => {
        if (!response.ok) console.warn('[Nurse＋] 閲覧記録APIが応答しません:', response.status);
      }).catch(error => console.warn('[Nurse＋] 閲覧記録を送信できませんでした:', error));
      if (!presenceHeartbeatTimer) {
        presenceHeartbeatTimer = setInterval(() => {
          const quizPlayScreen = document.getElementById('screen-quiz-play');
          const quizResultScreen = document.getElementById('screen-quiz-result');
          const examScreen = document.getElementById('np-exam-screen');
          const isStudying = !!(quizPlayScreen && !quizPlayScreen.classList.contains('hidden'));
          const isResult = !!(quizResultScreen && !quizResultScreen.classList.contains('hidden'));
          const isExamModeVisible = !!(examScreen && !examScreen.classList.contains('hidden'));
          const aiLecturePlayer = document.getElementById('screen-publichealth-ai-lecture-player');
          const isAiLectureOpen = !!(aiLecturePlayer && !aiLecturePlayer.classList.contains('hidden') && currentPublicHealthAiLecture);
          const screenInfo = getPresenceScreenInfo();
          const hasSubjectContext = hasPresenceSubjectContext(screenInfo);
          const isPastExamPdfOpen = !!(nursePastExamViewingWindow && !nursePastExamViewingWindow.closed);
          if (!isPastExamPdfOpen) {
            nursePastExamViewingWindow = null;
            nursePastExamViewingItem = null;
          }
          const currentState = isPastExamPdfOpen ? {
            status: 'studying', ...screenInfo,
            subjectName: nursePastExamViewingItem?.subject || '過去問',
            modeName: 'PDF閲覧',
            roundName: '',
            answeredCount: 0, totalCount: 0, currentQuestion: 0, startedAt: nursePastExamViewingStartedAt || Date.now(),
            activityName: '過去問閲覧中'
          } : (isAiLectureOpen ? {
            status: 'studying', ...screenInfo, subjectName: '公衆衛生学',
            modeName: 'AI講義', roundName: '第' + currentPublicHealthAiLecture + '回',
            answeredCount: 0, totalCount: 0, currentQuestion: 0, startedAt: Date.now(),
            activityName: 'AI講義視聴中',
            lectureRound: currentPublicHealthAiLecture,
            lectureCurrentTime: Math.floor(document.getElementById('publichealth-ai-lecture-video')?.currentTime || 0),
            lectureDuration: Math.floor(document.getElementById('publichealth-ai-lecture-video')?.duration || 0)
          } : (isExamModeVisible && presenceClientStateOverride ? { ...presenceClientStateOverride, ...screenInfo } : {
            status: isResult ? 'result' : (isStudying ? 'studying' : (hasSubjectContext && currentSubject ? 'selecting' : 'idle')),
            ...screenInfo,
            subjectName: hasSubjectContext ? (currentSubject?.name || '') : '',
            modeName: hasSubjectContext && currentSubject ? getCurrentStudyModeName() : '',
            roundName: hasSubjectContext && currentSubject ? getCurrentStudyRoundLabel() : '',
            answeredCount: isResult ? activeQuestions.length : (isStudying ? Math.min(activeQuestions.length, Math.max(0, currentQIndex + (isAnswered ? 1 : 0))) : 0),
            totalCount: (isStudying || isResult) && Array.isArray(activeQuestions) ? activeQuestions.length : 0,
            currentQuestion: (isStudying || isResult) && activeQuestions.length ? currentQIndex + 1 : 0,
            startedAt: (isStudying || isResult) ? Number(studySessionStartedAt) || Date.now() : 0
          }));
          fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/presence/heartbeat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ visitorId: myPlayerId, currentState }), keepalive: true, cache: 'no-store'
          }).then(response => {
            if (!response.ok) console.warn('[Nurse＋] オンライン状態の更新に失敗:', response.status);
          }).catch(error => console.warn('[Nurse＋] オンライン状態を更新できませんでした:', error));
        }, 5000);
      }
      if (sessionStorage.getItem('nurse_line_admin_session')) {
        refreshAdminPresence();
        bindPresenceAdminRealtime();
        if (!presenceAdminRefreshTimer) presenceAdminRefreshTimer = setInterval(refreshAdminPresence, 30000);
      }
      loadSecurePastExamHistory();
    }

    // ---------------------------------------------------------
    // お知らせ通知表示制御（アプリ内表示のみ。OS通知・Web Pushは使用しない）
    // ---------------------------------------------------------
    let currentNoticeItems = [];
    let knownNoticeIds = null;
    let noticeToastTimer = null;
    let noticeInitialSnapshotHandled = false;
    const noticeScheduleTimers = new Map();

    function scheduleNoticeBanner(item) {
      const id = String(item.id);
      if (noticeScheduleTimers.has(id)) return;
      const scheduledTime = item.scheduledAt ? new Date(item.scheduledAt).getTime() : NaN;
      if (!Number.isFinite(scheduledTime) || scheduledTime <= Date.now()) return;
      const wait = Math.min(scheduledTime - Date.now(), 2147480000);
      const timer = setTimeout(() => {
        noticeScheduleTimers.delete(id);
        if (Date.now() < scheduledTime) {
          scheduleNoticeBanner(item);
          return;
        }
        const unreadIds = new Set(getStoredNoticeIds('nurse_plus_read_notice_ids'));
        const dueUnread = currentNoticeItems.filter(current =>
          String(current.id) === id && !unreadIds.has(String(current.id))
        );
        if (dueUnread.length) showNoticeInAppToast(dueUnread, 10000);
      }, wait);
      noticeScheduleTimers.set(id, timer);
    }

    function getStoredNoticeIds(key) {
      try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value.map(String) : [];
      } catch (_) { return []; }
    }

    function setStoredNoticeIds(key, ids) {
      try { localStorage.setItem(key, JSON.stringify([...new Set(ids.map(String))])); } catch (_) {}
    }

    function updateNoticeIndicators() {
      const readIds = new Set(getStoredNoticeIds('nurse_plus_read_notice_ids'));
      const unread = currentNoticeItems.filter(item => !readIds.has(String(item.id)));
      const hasUnread = unread.length > 0;
      const redDot = document.getElementById('notice-red-dot');
      if (redDot) redDot.classList.toggle('hidden', !hasUnread);

      document.querySelectorAll('[data-np-bottom-nav="notices"]').forEach(button => {
        let dot = button.querySelector('.np-notice-unread-dot');
        if (hasUnread && !dot) {
          dot = document.createElement('span');
          dot.className = 'np-notice-unread-dot';
          dot.setAttribute('aria-label', '未読のお知らせあり');
          dot.style.cssText = 'position:absolute;top:7px;right:calc(50% - 20px);width:9px;height:9px;border-radius:50%;background:#ef4444;border:2px solid currentColor;';
          button.style.position = 'relative';
          button.appendChild(dot);
        } else if (!hasUnread && dot) dot.remove();
      });

      const dashboard = document.getElementById('screen-dashboard');
      const bottomMode = document.documentElement.classList.contains('np-bottom-menu-enabled');
      if (!bottomMode && dashboard) {
        let button = document.getElementById('np-dashboard-notice-button');
        if (!button) {
          button = document.createElement('button');
          button.id = 'np-dashboard-notice-button';
          button.type = 'button';
          button.setAttribute('aria-label', 'お知らせ');
          button.title = 'お知らせ';
          button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><span class="np-dashboard-notice-dot" aria-hidden="true"></span>';
          button.style.cssText = 'position:absolute;top:12px;right:12px;z-index:20;width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid rgba(245,158,11,.35);background:rgba(245,158,11,.10);color:#fcd34d;';
          button.addEventListener('click', openNoticeModal);
          dashboard.style.position = 'relative';
          dashboard.appendChild(button);
        }
        button.style.display = hasUnread ? 'flex' : 'none';
        const dot = button.querySelector('.np-dashboard-notice-dot');
        if (dot) dot.style.cssText = hasUnread ? 'position:absolute;top:3px;right:3px;width:9px;height:9px;border-radius:50%;background:#ef4444;border:2px solid #0f172a;' : 'display:none';
      }

      if (hasUnread && typeof navigator.setAppBadge === 'function') {
        navigator.setAppBadge(unread.length).catch(() => {});
      } else if (!hasUnread && typeof navigator.clearAppBadge === 'function') {
        navigator.clearAppBadge().catch(() => {});
      }
      return unread;
    }

    function showNoticeInAppToast(items, duration) {
      if (!Array.isArray(items) || !items.length) return;
      let toast = document.getElementById('np-inapp-notice-toast');
      if (!toast) {
        toast = document.createElement('button');
        toast.id = 'np-inapp-notice-toast';
        toast.type = 'button';
        toast.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:12px;right:12px;z-index:100010;max-width:520px;margin:0 auto;padding:13px 15px;border-radius:20px;border:1px solid rgba(255,255,255,.82);background:rgba(255,255,255,.78);color:#1f2937;text-align:left;box-shadow:0 10px 34px rgba(31,41,55,.14),inset 0 1px 0 rgba(255,255,255,.9);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);display:block;opacity:0;transform:translateY(-14px);transition:opacity .22s ease,transform .22s ease;';
        toast.innerHTML = '<span style="display:flex;align-items:center;gap:8px;font-size:11px;color:#64748b;font-weight:650"><span aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:25px;height:25px;border-radius:8px;background:rgba(245,158,11,.12);color:#b7791f;font-size:14px">🔔</span><span style="color:#334155">Nurse＋</span><span class="np-toast-time" style="margin-left:auto;color:#94a3b8;font-weight:400">お知らせ</span><span aria-hidden="true" style="font-size:16px;color:#94a3b8;margin-left:2px">×</span></span><span class="np-toast-title" style="display:block;margin-top:7px;font-size:13px;font-weight:700;color:#1f2937;letter-spacing:.01em"></span><span class="np-toast-body" style="display:block;margin-top:3px;font-size:11px;line-height:1.55;color:#64748b"></span>';
        toast.addEventListener('click', () => {
          hideNoticeInAppToast();
          openNoticeModal();
        });
        document.body.appendChild(toast);
      }
      const latest = items[0];
      const title = items.length > 1 ? '新しいお知らせが' + items.length + '件あります' : String(latest.title || '新しいお知らせがあります');
      const body = items.length > 1 ? 'タップしてお知らせを確認してください。' : String(latest.content || 'タップして内容を確認してください。');
      toast.querySelector('.np-toast-title').textContent = title;
      toast.querySelector('.np-toast-body').textContent = body.length > 100 ? body.slice(0, 100) + '…' : body;
      toast.style.display = 'block';
      requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateY(0)'; });
      if (noticeToastTimer) clearTimeout(noticeToastTimer);
      noticeToastTimer = setTimeout(hideNoticeInAppToast, duration);
    }

    function hideNoticeInAppToast() {
      const toast = document.getElementById('np-inapp-notice-toast');
      if (!toast) return;
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-14px)';
      if (noticeToastTimer) clearTimeout(noticeToastTimer);
      noticeToastTimer = setTimeout(() => { toast.style.display = 'none'; }, 220);
      noticeToastTimer = null;
    }

    function applyNoticeSnapshot(noticeArray) {
      currentNoticeItems = Array.isArray(noticeArray) ? noticeArray : [];
      const ids = currentNoticeItems.map(item => String(item.id));
      const storedReadIds = getStoredNoticeIds('nurse_plus_read_notice_ids');

      if (knownNoticeIds === null) {
        const legacyRead = localStorage.getItem('notice_read_status') === 'read';
        const savedKnown = getStoredNoticeIds('nurse_plus_known_notice_ids');
        if (legacyRead && !storedReadIds.length && !savedKnown.length) {
          setStoredNoticeIds('nurse_plus_read_notice_ids', ids);
        }
        knownNoticeIds = new Set(ids);
        setStoredNoticeIds('nurse_plus_known_notice_ids', ids);
        noticeInitialSnapshotHandled = true;
        const unread = updateNoticeIndicators();
        const immediatelyAvailable = unread.filter(item => {
          const scheduledTime = item.scheduledAt ? new Date(item.scheduledAt).getTime() : NaN;
          if (Number.isFinite(scheduledTime) && scheduledTime > Date.now()) {
            scheduleNoticeBanner(item);
            return false;
          }
          return true;
        });
        if (immediatelyAvailable.length) showNoticeInAppToast(immediatelyAvailable, 30000);
        return;
      }

      const newItems = currentNoticeItems.filter(item => !knownNoticeIds.has(String(item.id)));
      ids.forEach(id => knownNoticeIds.add(id));
      setStoredNoticeIds('nurse_plus_known_notice_ids', [...knownNoticeIds]);
      const unread = updateNoticeIndicators();
      newItems.forEach(item => scheduleNoticeBanner(item));
      const immediatelyAvailable = newItems.filter(item => {
        const scheduledTime = item.scheduledAt ? new Date(item.scheduledAt).getTime() : NaN;
        return !Number.isFinite(scheduledTime) || scheduledTime <= Date.now();
      });
      if (immediatelyAvailable.length) showNoticeInAppToast(immediatelyAvailable, 10000);
    }

    function openNoticeModal() {
      const modal = document.getElementById('modal-notice');
      if (modal) modal.classList.remove('hidden');
      setStoredNoticeIds('nurse_plus_read_notice_ids', currentNoticeItems.map(item => String(item.id)));
      localStorage.setItem('notice_read_status', 'read');
      updateNoticeIndicators();
      hideNoticeInAppToast();
    }
    function closeNoticeModal() {
      document.getElementById('modal-notice').classList.add('hidden');
    }

    // プッシュ通知をタップして既に開いているアプリへ戻った場合も、お知らせを表示する。
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', event => {
        if (event.data?.type === 'NURSE_PLUS_OPEN_NOTICE') openNoticeModal();
      });
    }
    // アプリが閉じている状態から通知をタップして起動した場合。
    if (new URLSearchParams(window.location.search).get('openNotice') === '1') {
      window.setTimeout(() => {
        openNoticeModal();
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('openNotice');
        window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }, 0);
    }

    // Nurse＋ AI/LINE連携API。サーバーURLのみ設定し、秘密鍵やLINEトークンは絶対に置かない。
    // デプロイしたサーバーのHTTPS URLを設定してください。
    const NURSE_LINE_API_BASE_URL = "https://nurse-line-system.onrender.com";
    let aiNoticeCurrentDraftId = null;

    function updateAiNoticeLengthStatus() {
      const content = document.getElementById('ai-notice-content');
      const status = document.getElementById('ai-notice-length-status');
      if (!content || !status) return;
      status.textContent = `本文 ${content.value.length} / 2000文字`;
      status.className = content.value.length > 2000 ? 'text-[10px] text-rose-400' : 'text-[10px] text-slate-500';
    }

    async function callNurseLineApi(path, payload, method = 'POST') {
      if (!NURSE_LINE_API_BASE_URL) {
        throw new Error('AI・LINEサーバーAPIが未設定です。別リポジトリのサーバーを構築してから接続してください。');
      }
      const sessionToken = sessionStorage.getItem('nurse_line_admin_session');
      if (!sessionToken) {
        throw new Error('サーバー管理者認証がありません。安全な管理者ログインを先に設定してください。');
      }
      const options = {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` }
      };
      if (method !== 'GET') options.body = JSON.stringify(payload || {});
      const response = await fetch(`${NURSE_LINE_API_BASE_URL.replace(/\/$/, '')}${path}`, options);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `サーバーエラー (${response.status})`);
      return data;
    }

    async function loadLineSendMode() {
      const status = document.getElementById('line-send-mode-status');
      try {
        const result = await callNurseLineApi('/api/line/send-mode', null, 'GET');
        renderLineSendMode(result.mode);
      } catch (err) {
        if (status) {
          status.textContent = 'モード取得失敗';
          status.className = 'text-[10px] text-rose-300';
        }
        console.error('LINE送信モードの取得に失敗しました:', err);
      }
    }

    function renderLineSendMode(mode) {
      const status = document.getElementById('line-send-mode-status');
      const buttons = {
        test: document.getElementById('line-send-mode-test-btn'),
        all: document.getElementById('line-send-mode-all-btn'),
        important: document.getElementById('line-send-mode-important-btn')
      };
      if (!status || Object.values(buttons).some(button => !button)) return;
      const labels = { test: 'テスト送信', all: '全員送信', important: '重要モード' };
      const activeClasses = {
        test: 'py-2 rounded-lg bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-700/60 text-emerald-200 text-xs font-semibold transition',
        all: 'py-2 rounded-lg bg-rose-900/60 hover:bg-rose-800/80 border border-rose-700/60 text-rose-200 text-xs font-semibold transition',
        important: 'py-2 rounded-lg bg-amber-900/60 hover:bg-amber-800/80 border border-amber-700/60 text-amber-200 text-xs font-semibold transition'
      };
      const inactiveClass = 'py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition';
      status.textContent = labels[mode] || labels.test;
      status.className = 'text-[10px] font-semibold ' + (mode === 'important' ? 'text-amber-300' : mode === 'all' ? 'text-rose-300' : 'text-emerald-300');
      Object.entries(buttons).forEach(([key, button]) => { button.className = key === mode ? activeClasses[key] : inactiveClass; });
    }

    async function setLineSendMode(mode) {
      if (!['test', 'all', 'important'].includes(mode)) return;
      const confirmations = {
        test: 'LINEの送信先を管理者本人だけに切り替えます。よろしいですか？',
        all: '通知設定を完了したユーザー全員への送信に切り替えます。よろしいですか？',
        important: '重要モードに切り替えます。通知設定が未完了のユーザーを含む全対象者へ配信されます。誤送信に十分注意してください。よろしいですか？'
      };
      if (!confirm(confirmations[mode])) return;

      const buttons = ['test', 'all', 'important'].map(key => document.getElementById('line-send-mode-' + key + '-btn'));
      buttons.forEach(button => { if (button) button.disabled = true; });
      try {
        const result = await callNurseLineApi('/api/line/send-mode', { mode });
        renderLineSendMode(result.mode);
        recordAdminOperation('LINE送信モード変更', result.mode === 'important' ? '重要モード' : result.mode === 'all' ? '全員送信' : 'テスト送信');
        alert(result.message || 'LINE送信モードを変更しました。');
      } catch (err) {
        console.error('LINE送信モードの変更に失敗しました:', err);
        alert(err.message || 'LINE送信モードを変更できませんでした。');
      } finally {
        buttons.forEach(button => { if (button) button.disabled = false; });
      }
    }

    async function generateAiNoticeDraft() {
      const btn = document.getElementById('ai-notice-generate-btn');
      const instruction = document.getElementById('ai-notice-instruction').value.trim();
      const tone = document.getElementById('ai-notice-tone').value;
      const countValue = document.getElementById('ai-notice-problem-count').value;
      const problemCount = countValue === '' ? null : Number(countValue);
      if (!instruction) { alert('AIへの指示・お知らせの目的を入力してください。'); return; }
      if (problemCount !== null && (!Number.isInteger(problemCount) || problemCount < 0)) { alert('問題数は0以上の整数で入力してください。'); return; }
      btn.disabled = true;
      const originalText = btn.textContent;
      btn.textContent = '下書きを作成中…';
      try {
        const result = await callNurseLineApi('/api/notices/draft', { instruction, tone, problemCount, appUrl: 'https://testpreparation.github.io/Test-prep-workbook/' });
        const draft = result.draft || result;
        document.getElementById('ai-notice-title').value = String(draft.title || '').slice(0, 100);
        document.getElementById('ai-notice-content').value = String(draft.content || '').slice(0, 2000);
        aiNoticeCurrentDraftId = draft.id || result.draftId || null;
        document.getElementById('ai-notice-draft-status').textContent = 'AI下書き・未承認';
        updateAiNoticeLengthStatus();
        saveAiNoticeDraft(false);
        alert('AI下書きを作成しました。公開・LINE配信前に内容を確認してください。');
      } catch (err) {
        console.error('AIお知らせ下書きの作成に失敗しました:', err);
        alert(err.message || 'AI下書きを作成できませんでした。');
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    }

    // 予約配信カレンダー：ブラウザ依存の yyyy/mm/dd 表示を避け、日付をカレンダー上で選択
    const noticeCalendarMonths = {};

    function noticeCalendarDateKey(year, monthIndex, day) {
      return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    function renderNoticeCalendar(prefix) {
      const dateInput = document.getElementById(`${prefix}-schedule-date`);
      const monthLabel = document.getElementById(`${prefix}-calendar-month`);
      const daysContainer = document.getElementById(`${prefix}-calendar-days`);
      const selectedLabel = document.getElementById(`${prefix}-calendar-selected`);
      if (!dateInput || !monthLabel || !daysContainer || !selectedLabel) return;

      const selectedDate = dateInput.value;
      let view = noticeCalendarMonths[prefix];
      if (!view) {
        const base = selectedDate ? new Date(`${selectedDate}T12:00:00`) : new Date();
        view = { year: base.getFullYear(), month: base.getMonth() };
        noticeCalendarMonths[prefix] = view;
      }
      monthLabel.textContent = `${view.year}年${view.month + 1}月`;
      selectedLabel.textContent = selectedDate
        ? `${Number(selectedDate.slice(5, 7))}月${Number(selectedDate.slice(8, 10))}日を選択中`
        : '日付未選択';
      const openValue = document.getElementById(`${prefix}-calendar-open-value`);
      const selectedTime = document.getElementById(`${prefix}-schedule-time`)?.value || '';
      if (openValue) openValue.textContent = selectedDate
        ? `${Number(selectedDate.slice(5, 7))}月${Number(selectedDate.slice(8, 10))}日（${new Date(`${selectedDate}T12:00:00`).toLocaleDateString('ja-JP', { weekday: 'short' })}）${selectedTime ? ` ${selectedTime}` : ''}`
        : '日付を選択してください';

      const firstWeekday = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
      const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
      const today = new Date();
      const todayKey = noticeCalendarDateKey(today.getFullYear(), today.getMonth(), today.getDate());
      let html = '';
      for (let i = 0; i < firstWeekday; i++) html += '<span class="h-9"></span>';
      for (let day = 1; day <= daysInMonth; day++) {
        const key = noticeCalendarDateKey(view.year, view.month, day);
        const isSelected = key === selectedDate;
        const isToday = key === todayKey;
        const weekday = (firstWeekday + day - 1) % 7;
        const weekendClass = weekday === 5 ? ' text-sky-200' : weekday === 6 ? ' text-rose-200' : ' text-slate-200';
        const selectedClass = isSelected ? ' bg-amber-500 text-slate-950 border-amber-300 font-bold shadow' : isToday ? ' border-amber-400/80 bg-amber-950/40 font-semibold' : ' border-transparent bg-slate-800/80 hover:bg-slate-700';
        const accent = prefix === 'ai-notice' && !isSelected ? ' ring-0' : '';
        html += `<button type="button" onclick="selectNoticeCalendarDate('${prefix}','${key}')" aria-label="${view.year}年${view.month + 1}月${day}日" aria-pressed="${isSelected}" class="h-9 w-full rounded-lg border text-xs transition ${selectedClass}${isSelected ? '' : weekendClass}${accent}">${day}</button>`;
      }
      daysContainer.innerHTML = html;
    }

    function toggleNoticeCalendar(prefix) {
      const panel = document.getElementById(`${prefix}-calendar-panel`);
      const trigger = document.getElementById(`${prefix}-calendar-open-label`);
      if (!panel || !trigger) return;
      const willOpen = panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) { renderNoticeCalendar(prefix); renderNoticeTimePicker(prefix); }
    }

    function moveNoticeCalendar(prefix, amount) {
      const current = noticeCalendarMonths[prefix] || (() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; })();
      const moved = new Date(current.year, current.month + amount, 1);
      noticeCalendarMonths[prefix] = { year: moved.getFullYear(), month: moved.getMonth() };
      renderNoticeCalendar(prefix);
    }

    function selectNoticeCalendarDate(prefix, dateValue) {
      const input = document.getElementById(`${prefix}-schedule-date`);
      if (!input) return;
      input.value = dateValue;
      const date = new Date(`${dateValue}T12:00:00`);
      noticeCalendarMonths[prefix] = { year: date.getFullYear(), month: date.getMonth() };
      renderNoticeCalendar(prefix);
      // Keep the combined date-and-time panel open so the user can choose both together.
      syncNoticeSchedule(prefix);
    }

    function selectNoticeCalendarToday(prefix) {
      const today = new Date();
      selectNoticeCalendarDate(prefix, noticeCalendarDateKey(today.getFullYear(), today.getMonth(), today.getDate()));
    }

    function renderNoticeTimePicker(prefix) {
      const input = document.getElementById(`${prefix}-schedule-time`);
      const hourWheel = document.getElementById(`${prefix}-hour-wheel`);
      const minuteWheel = document.getElementById(`${prefix}-minute-wheel`);
      if (!input || !hourWheel || !minuteWheel) return;
      const selectedHour = input.value ? Number(input.value.slice(0, 2)) : 9;
      const selectedMinute = input.value ? Number(input.value.slice(3, 5)) : 0;
      const buildItems = (count, suffix) => '<div class="notice-time-wheel-spacer"></div>' +
        Array.from({ length: count }, (_, n) => {
          const value = String(n).padStart(2, '0');
          return `<div class="notice-time-wheel-item" data-value="${value}" role="option" aria-selected="false">${value}${suffix}</div>`;
        }).join('') + '<div class="notice-time-wheel-spacer"></div>';
      if (!hourWheel.dataset.ready) {
        hourWheel.innerHTML = buildItems(24, '時');
        minuteWheel.innerHTML = buildItems(60, '分');
        hourWheel.dataset.ready = '1';
        minuteWheel.dataset.ready = '1';
        hourWheel.scrollTop = selectedHour * 36;
        minuteWheel.scrollTop = selectedMinute * 36;
      }
      const setSelected = (wheel, selected) => {
        wheel.querySelectorAll('.notice-time-wheel-item').forEach((item, index) => {
          const active = index === selected;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-selected', String(active));
        });
      };
      setSelected(hourWheel, selectedHour);
      setSelected(minuteWheel, selectedMinute);
    }

    function handleNoticeWheelScroll(prefix, unit) {
      const wheel = document.getElementById(`${prefix}-${unit}-wheel`);
      const input = document.getElementById(`${prefix}-schedule-time`);
      if (!wheel || !input || wheel.dataset.scrollLock === '1') return;
      const index = Math.max(0, Math.min(unit === 'hour' ? 23 : 59, Math.round(wheel.scrollTop / 36)));
      const items = wheel.querySelectorAll('.notice-time-wheel-item');
      items.forEach((item, i) => {
        const active = i === index;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-selected', String(active));
      });
      const currentHour = input.value ? input.value.slice(0, 2) : '09';
      const currentMinute = input.value ? input.value.slice(3, 5) : '00';
      input.value = `${unit === 'hour' ? String(index).padStart(2, '0') : currentHour}:${unit === 'minute' ? String(index).padStart(2, '0') : currentMinute}`;
      syncNoticeSchedule(prefix);
    }

    function updateNoticeTimeFromSelects(prefix) {
      // Retained for compatibility with any existing callers.
      const input = document.getElementById(`${prefix}-schedule-time`);
      if (!input) return;
      renderNoticeTimePicker(prefix);
      syncNoticeSchedule(prefix);
    }

    function toggleNoticeTimePicker(prefix) {
      // Date and time are now selected together in the calendar panel.
      toggleNoticeCalendar(prefix);
    }

    function selectNoticeTime(prefix, value) {
      const input = document.getElementById(`${prefix}-schedule-time`);
      if (!input) return;
      input.value = value;
      renderNoticeTimePicker(prefix);
      syncNoticeSchedule(prefix);
    }

    function syncNoticeSchedule(prefix) {
      const dateInput = document.getElementById(`${prefix}-schedule-date`);
      const timeInput = document.getElementById(`${prefix}-schedule-time`);
      const hiddenInput = document.getElementById(`${prefix}-scheduled-at`);
      const preview = document.getElementById(`${prefix}-schedule-preview`);
      if (!dateInput || !timeInput || !hiddenInput) return;
      renderNoticeCalendar(prefix);
      renderNoticeTimePicker(prefix);
      if (dateInput.value && timeInput.value) {
        hiddenInput.value = `${dateInput.value}T${timeInput.value}`;
        if (preview) preview.textContent = `配信予定：${new Date(hiddenInput.value).toLocaleString('ja-JP', { dateStyle: 'full', timeStyle: 'short' })}`;
      } else {
        hiddenInput.value = '';
        if (preview) {
          const partial = Boolean(dateInput.value || timeInput.value);
          preview.textContent = partial ? '日付と時刻を両方選択してください' : (prefix === 'admin-notice' ? '配信予定：今すぐ' : '配信予定：即時配信設定に従う');
        }
      }
    }

    function noticeScheduleIsComplete(prefix) {
      const dateInput = document.getElementById(`${prefix}-schedule-date`);
      const timeInput = document.getElementById(`${prefix}-schedule-time`);
      return Boolean(dateInput && timeInput && (dateInput.value === timeInput.value || (dateInput.value && timeInput.value)));
    }

    function clearNoticeSchedule(prefix) {
      const dateInput = document.getElementById(`${prefix}-schedule-date`);
      const timeInput = document.getElementById(`${prefix}-schedule-time`);
      if (dateInput) dateInput.value = '';
      if (timeInput) timeInput.value = '';
      renderNoticeCalendar(prefix);
      renderNoticeTimePicker(prefix);
      syncNoticeSchedule(prefix);
    }

    function restoreNoticeScheduleControls(prefix, value) {
      const dateInput = document.getElementById(`${prefix}-schedule-date`);
      const timeInput = document.getElementById(`${prefix}-schedule-time`);
      const hiddenInput = document.getElementById(`${prefix}-scheduled-at`);
      if (!dateInput || !timeInput || !hiddenInput) return;
      hiddenInput.value = value || '';
      if (value) {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
          const pad = n => String(n).padStart(2, '0');
          dateInput.value = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
          timeInput.value = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
        }
      } else {
        dateInput.value = '';
        timeInput.value = '';
      }
      renderNoticeCalendar(prefix);
      renderNoticeTimePicker(prefix);
      syncNoticeSchedule(prefix);
    }

    function saveAiNoticeDraft(showMessage = true) {
      syncNoticeSchedule('ai-notice');
      const title = document.getElementById('ai-notice-title').value.trim();
      const content = document.getElementById('ai-notice-content').value.trim();
      if (!title && !content) { if (showMessage) alert('保存する下書きがありません。'); return; }
      const draft = {
        id: aiNoticeCurrentDraftId || `local_${Date.now()}`,
        title, content,
        tone: document.getElementById('ai-notice-tone').value,
        instruction: document.getElementById('ai-notice-instruction').value.trim(),
        scheduledAt: document.getElementById('ai-notice-scheduled-at').value || null,
        updatedAt: Date.now(),
        status: 'draft'
      };
      aiNoticeCurrentDraftId = draft.id;
      try {
        localStorage.setItem('nurse_plus_ai_notice_draft', JSON.stringify(draft));
        document.getElementById('ai-notice-draft-status').textContent = 'この端末に下書き保存済み';
        if (showMessage) alert('下書きをこの端末に保存しました。※端末・ブラウザ間では同期されません。');
      } catch (err) {
        console.error('下書き保存に失敗しました:', err);
        if (showMessage) alert('下書きを保存できませんでした。');
      }
    }

    function restoreAiNoticeDraft() {
      try {
        const raw = localStorage.getItem('nurse_plus_ai_notice_draft');
        if (!raw) return;
        const draft = JSON.parse(raw);
        if (!draft || typeof draft !== 'object') return;
        document.getElementById('ai-notice-title').value = draft.title || '';
        document.getElementById('ai-notice-content').value = draft.content || '';
        document.getElementById('ai-notice-tone').value = draft.tone || 'polite';
        document.getElementById('ai-notice-instruction').value = draft.instruction || '';
        restoreNoticeScheduleControls('ai-notice', draft.scheduledAt || '');
        aiNoticeCurrentDraftId = draft.id || null;
        document.getElementById('ai-notice-draft-status').textContent = '保存済み下書きを復元';
        updateAiNoticeLengthStatus();
      } catch (err) { console.warn('AIお知らせ下書きを復元できませんでした:', err); }
    }

    function previewAiNoticeDraft() {
      syncNoticeSchedule('ai-notice');
      const title = document.getElementById('ai-notice-title').value.trim();
      const content = document.getElementById('ai-notice-content').value.trim();
      if (!title || !content) { alert('プレビューするタイトルと本文を入力してください。'); return; }
      if (content.length > 2000) { alert('本文が2000文字を超えています。短くしてください。'); return; }
      document.getElementById('ai-notice-preview-title').textContent = title;
      document.getElementById('ai-notice-preview-content').textContent = content;
      const schedule = document.getElementById('ai-notice-scheduled-at').value;
      document.getElementById('ai-notice-preview-schedule').textContent = schedule ? `配信予定：${new Date(schedule).toLocaleString('ja-JP')}` : '配信予定：今すぐ（LINE送信モードに従う）';
      document.getElementById('ai-notice-preview').classList.remove('hidden');
    }

    async function approveAndQueueAiNotice() {
      syncNoticeSchedule('ai-notice');
      if (!noticeScheduleIsComplete('ai-notice')) { alert('予約配信する場合は、日付と時刻の両方を選択してください。'); return; }
      const title = document.getElementById('ai-notice-title').value.trim();
      const content = document.getElementById('ai-notice-content').value.trim();
      const scheduledValue = document.getElementById('ai-notice-scheduled-at').value || '';
      const scheduledAt = scheduledValue ? new Date(scheduledValue).toISOString() : null;
      if (!title || !content) { alert('タイトルと本文を入力してください。'); return; }
      if (title.length > 100 || content.length > 2000) { alert('タイトルは100文字以内、本文は2000文字以内にしてください。'); return; }
      previewAiNoticeDraft();
      if (!confirm('プレビューを確認しましたか？ 承認するとサーバー側で公開とLINE配信予約を行います。')) return;
      try {
        const result = await callNurseLineApi('/api/notices/approve', {
          draftId: aiNoticeCurrentDraftId,
          title, content, scheduledAt,
          approvedAt: new Date().toISOString(),
          appUrl: 'https://testpreparation.github.io/Test-prep-workbook/',
          approvalRequired: true,
          target: 'all_followers'
        });
        document.getElementById('ai-notice-draft-status').textContent = '承認済み・サーバー受付済み';
        localStorage.removeItem('nurse_plus_ai_notice_draft');
        alert(result.message || '承認を受け付けました。配信状況はサーバー側の履歴で確認してください。');
      } catch (err) {
        console.error('AIお知らせの承認・配信予約に失敗しました:', err);
        alert(err.message || '承認・配信予約に失敗しました。安全のため公開処理は実行していません。');
      }
    }

    document.addEventListener('DOMContentLoaded', () => {
      const aiContent = document.getElementById('ai-notice-content');
      if (aiContent) aiContent.addEventListener('input', updateAiNoticeLengthStatus);
      restoreAiNoticeDraft();
      renderNoticeCalendar('admin-notice');
      renderNoticeCalendar('ai-notice');
      syncNoticeSchedule('admin-notice');
      syncNoticeSchedule('ai-notice');
    });

    async function postAdminNotice() {
      const titleInput = document.getElementById('admin-notice-title');
      const contentInput = document.getElementById('admin-notice-content');
      syncNoticeSchedule('admin-notice');
      if (!noticeScheduleIsComplete('admin-notice')) { alert('予約配信する場合は、日付と時刻の両方を選択してください。'); return; }
      const scheduleInput = document.getElementById('admin-notice-scheduled-at');

      const title = titleInput.value.trim();
      const content = contentInput.value.trim();
      const scheduleValue = scheduleInput ? scheduleInput.value : '';
      const imageInput = document.getElementById('admin-notice-image');
      const selectedImage = imageInput && imageInput.files ? imageInput.files[0] : null;

      // 画像のみの場合はLINEへ送信するだけ。Nurse＋内や送信履歴には保存しない。
      if (selectedImage) {
        if (title || content) {
          alert('画像のみを送る場合は、タイトルと本文を空欄にしてください。');
          return;
        }
        if (!['image/jpeg', 'image/png'].includes(selectedImage.type)) {
          alert('JPEGまたはPNG画像を選択してください。');
          return;
        }
        if (selectedImage.size > 10 * 1024 * 1024) {
          alert('画像は10MB以下にしてください。');
          return;
        }
        let imageScheduledAt = null;
        if (scheduleValue) {
          const localDate = new Date(scheduleValue);
          if (!Number.isFinite(localDate.getTime()) || localDate.getTime() <= Date.now()) {
            alert('LINE配信日時は現在より後の日時を選択してください。');
            return;
          }
          imageScheduledAt = localDate.toISOString();
        }
        const imageConfirmText = imageScheduledAt
          ? `画像のみをLINEへ配信予約します。配信日時：${new Date(imageScheduledAt).toLocaleString('ja-JP')}。Nurse＋内や送信履歴には保存されません。よろしいですか？`
          : '画像のみをLINEへ送信します。Nurse＋内や送信履歴には保存されません。よろしいですか？';
        if (!confirm(imageConfirmText)) return;
        try {
          const sessionToken = sessionStorage.getItem('nurse_line_admin_session');
          if (!sessionToken) throw new Error('サーバー管理者認証がありません。再度ログインしてください。');
          const apiPath = imageScheduledAt ? '/api/notices/schedule-image' : '/api/notices/send-image';
          const requestHeaders = {
            'Content-Type': selectedImage.type,
            'Authorization': `Bearer ${sessionToken}`
          };
          if (imageScheduledAt) requestHeaders['X-Scheduled-At'] = imageScheduledAt;
          const response = await fetch(`${NURSE_LINE_API_BASE_URL.replace(/\/$/, '')}${apiPath}`, {
            method: 'POST',
            headers: requestHeaders,
            body: selectedImage
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(result.message || result.error || `サーバーエラー (${response.status})`);
          recordAdminOperation('LINE画像配信', imageScheduledAt ? '配信予約' : '即時配信');
          alert(result.message || (imageScheduledAt ? '画像のみの配信を予約しました。' : '画像のみをLINEへ送信しました。'));
          imageInput.value = '';
          clearNoticeSchedule('admin-notice');
          return;
        } catch (err) {
          console.error('画像のみのLINE送信に失敗しました:', err);
          alert(err.message || '画像送信に失敗しました。');
          return;
        }
      }

      if (!title || !content) {
        alert("お知らせのタイトルと本文を入力してください。");
        return;
      }

      let scheduledAt = null;
      if (scheduleValue) {
        const localDate = new Date(scheduleValue);
        if (!Number.isFinite(localDate.getTime()) || localDate.getTime() <= Date.now()) {
          alert('LINE配信日時は現在より後の日時を選択してください。');
          return;
        }
        scheduledAt = localDate.toISOString();
      }

      const noticeData = {
        title: title,
        content: content,
        timestamp: Date.now(),
        published: true,
        scheduledAt: scheduledAt
      };

      const confirmation = scheduledAt
        ? `Nurse＋内には今すぐ投稿し、LINEは ${new Date(scheduledAt).toLocaleString('ja-JP')} に配信予約します。よろしいですか？`
        : 'Nurse＋内に投稿し、LINEへ今すぐ配信します。よろしいですか？';
      if (!confirm(confirmation)) return;

      try {
        if (scheduledAt) {
          const lineResult = await callNurseLineApi('/api/notices/schedule', {
            title,
            content,
            scheduledAt,
            appUrl: 'https://testpreparation.github.io/Test-prep-workbook/?openExternalBrowser=1'
          });
          const lineNoticeId = lineResult.id || null;
          if (!lineNoticeId) throw new Error('LINE配信予約IDを取得できなかったため、アプリ内への保存を中止しました。');
          noticeData.lineNoticeId = lineNoticeId;
        } else {
          await callNurseLineApi('/api/generate-notice', { title, content, url: 'https://testpreparation.github.io/Test-prep-workbook/?openExternalBrowser=1' });
        }
        await callNurseLineApi('/api/admin/notices', noticeData);
        recordAdminOperation('お知らせ投稿', scheduledAt ? 'LINE配信予約：' + new Date(scheduledAt).toLocaleString('ja-JP') : '即時配信');

        alert(scheduledAt
          ? `お知らせを投稿しました。LINE配信は ${new Date(scheduledAt).toLocaleString('ja-JP')} に予約しました。`
          : "お知らせを投稿し、LINEへ送信しました。");
        titleInput.value = '';
        contentInput.value = '';
        clearNoticeSchedule('admin-notice');
      } catch (err) {
        console.error("お知らせの送信に失敗しました:", err);
        alert(err.message || "お知らせの送信に失敗しました。");
      }
    }

    function closeAdminNoticeEditor() {
      const editor = document.getElementById('admin-notice-edit-modal');
      if (editor) editor.remove();
    }

    async function editAdminNotice(noticeId) {
      try {
        const noticeResult = await callNurseLineApi(`/api/admin/notices/${encodeURIComponent(noticeId)}`, null, 'GET');
        const item = noticeResult.item;
        if (!item || !item.lineNoticeId || !item.scheduledAt) {
          alert('LINE配信予約IDがないため、このお知らせは安全に編集できません。');
          return;
        }
        if (new Date(item.scheduledAt).getTime() <= Date.now()) {
          alert('配信予定時刻を過ぎたお知らせは編集できません。');
          return;
        }

        const pad = value => String(value).padStart(2, '0');
        const scheduledDate = new Date(item.scheduledAt);
        const localValue = `${scheduledDate.getFullYear()}-${pad(scheduledDate.getMonth() + 1)}-${pad(scheduledDate.getDate())}T${pad(scheduledDate.getHours())}:${pad(scheduledDate.getMinutes())}`;
        const escapeHtml = value => String(value == null ? '' : value)
          .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

        closeAdminNoticeEditor();
        const editor = document.createElement('div');
        editor.id = 'admin-notice-edit-modal';
        editor.className = 'fixed inset-0 z-[10000] flex items-center justify-center bg-black/75 p-3';
        editor.innerHTML = `
          <section class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-2xl space-y-4">
            <div class="flex items-start justify-between gap-3">
              <div><h3 class="text-base font-semibold text-white">予約お知らせを編集</h3><p class="mt-1 text-xs text-slate-400">下書きとして内容を整え、保存時に反映します。</p></div>
              <button type="button" id="admin-notice-edit-close" class="rounded-lg px-3 py-1.5 text-sm text-slate-200 border border-slate-500 hover:bg-slate-700">閉じる</button>
            </div>
            <label class="block space-y-1"><span class="text-xs font-medium text-slate-300">タイトル</span>
              <input id="admin-notice-edit-title" maxlength="100" value="${escapeHtml(item.title || '')}" class="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-400" />
            </label>
            <label class="block space-y-1"><span class="text-xs font-medium text-slate-300">本文</span>
              <textarea id="admin-notice-edit-content" rows="8" maxlength="2000" class="w-full resize-y rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm leading-relaxed text-white outline-none focus:border-sky-400" placeholder="お知らせ本文を入力">${escapeHtml(item.content || '')}</textarea>
              <div id="admin-notice-edit-count" class="text-right text-[11px] text-slate-500"></div>
            </label>
            <label class="block space-y-1"><span class="text-xs font-medium text-slate-300">LINE配信日時</span>
              <input id="admin-notice-edit-scheduled-at" type="datetime-local" value="${localValue}" class="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-400" />
            </label>
            <p class="text-[11px] text-slate-500">保存すると、Nurse＋内のお知らせとLINE配信予約の両方が更新されます。配信済みの内容は編集できません。</p>
            <div class="flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button type="button" id="admin-notice-edit-cancel" class="rounded-lg border border-slate-500 px-4 py-2 text-sm text-slate-200 hover:bg-slate-700">キャンセル</button>
              <button type="button" id="admin-notice-edit-save" class="rounded-lg border border-sky-400 bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-sky-500">変更を保存</button>
            </div>
          </section>`;
        document.body.appendChild(editor);

        const titleInput = editor.querySelector('#admin-notice-edit-title');
        const contentInput = editor.querySelector('#admin-notice-edit-content');
        const scheduleInput = editor.querySelector('#admin-notice-edit-scheduled-at');
        const count = editor.querySelector('#admin-notice-edit-count');
        const saveButton = editor.querySelector('#admin-notice-edit-save');
        const updateCount = () => { count.textContent = `本文 ${contentInput.value.length} / 2000文字`; };
        updateCount();
        contentInput.addEventListener('input', updateCount);
        editor.querySelector('#admin-notice-edit-close').addEventListener('click', closeAdminNoticeEditor);
        editor.querySelector('#admin-notice-edit-cancel').addEventListener('click', closeAdminNoticeEditor);
        editor.addEventListener('click', event => { if (event.target === editor) closeAdminNoticeEditor(); });

        saveButton.addEventListener('click', async () => {
          const title = titleInput.value.trim();
          const content = contentInput.value.trim();
          const scheduleValue = scheduleInput.value;
          const newScheduledAt = new Date(scheduleValue);
          if (!title || !content || title.length > 100 || content.length > 2000) {
            alert('タイトルと本文を入力してください（タイトル100文字以内、本文2000文字以内）。');
            return;
          }
          if (!scheduleValue || !Number.isFinite(newScheduledAt.getTime()) || newScheduledAt.getTime() <= Date.now()) {
            alert('現在より後の配信日時を選択してください。');
            return;
          }
          if (!confirm('下書きの内容で保存し、Nurse＋内のお知らせとLINE配信予約を更新しますか？')) return;

          saveButton.disabled = true;
          saveButton.textContent = '保存中…';
          saveButton.classList.add('opacity-60', 'cursor-not-allowed');
          try {
            const result = await callNurseLineApi(`/api/notices/${encodeURIComponent(item.lineNoticeId)}`, {
              title, content, scheduledAt: newScheduledAt.toISOString()
            }, 'PATCH');
            await callNurseLineApi(`/api/admin/notices/${encodeURIComponent(noticeId)}`, {
              title, content, scheduledAt: newScheduledAt.toISOString()
            }, 'PATCH');
            recordAdminOperation('お知らせ編集', 'LINE配信予約を更新：' + new Date(newScheduledAt).toLocaleString('ja-JP'));
            closeAdminNoticeEditor();
            alert(result.message || 'お知らせとLINE配信予約を更新しました。');
          } catch (err) {
            console.error('お知らせの編集に失敗しました:', err);
            alert(err.message || 'お知らせを保存できませんでした。入力内容はそのまま残しています。');
            saveButton.disabled = false;
            saveButton.textContent = '変更を保存';
            saveButton.classList.remove('opacity-60', 'cursor-not-allowed');
          }
        });
      } catch (err) {
        console.error('お知らせ編集画面を開けませんでした:', err);
        alert(err.message || 'お知らせ編集画面を開けませんでした。');
      }
    }

    async function deleteAdminNotice(noticeId) {
      if (!confirm("このお知らせを消去しますか？")) return;
      try {
        await callNurseLineApi(`/api/admin/notices/${encodeURIComponent(noticeId)}`, null, 'DELETE');
        alert("お知らせを削除しました。");
      } catch (err) {
        console.error("お知らせの削除に失敗しました:", err);
        alert(err.message || "削除に失敗しました。");
      }
    }

    // ---------------------------------------------------------
    // データ形式の自動補正ヘルパー
    // ---------------------------------------------------------
    function normalizeQuestion(item) {
      if (!item) return null;

      const qText = item.q || item.question || item.title || item.text || "問題文がありません";

      let opts = item.options || item.opts || item.choices || item.answers || [];
      if (!Array.isArray(opts)) {
        opts = [];
      }

      let correctAnswers = [];
      const rawAns = item.correctAnswers !== undefined ? item.correctAnswers : (item.answers !== undefined ? item.answers : (item.answer !== undefined ? item.answer : (item.correct !== undefined ? item.correct : (item.ans !== undefined ? item.ans : item.correctIndex))));
     
      if (Array.isArray(rawAns)) {
        if (rawAns.length > 0 && typeof rawAns[0] === 'string' && opts.length > 0) {
          correctAnswers = rawAns.map(ansText => opts.indexOf(ansText)).filter(idx => idx !== -1);
          if (correctAnswers.length === 0) {
            correctAnswers = rawAns.map(v => parseInt(v, 10)).filter(v => !isNaN(v));
          }
        } else {
          correctAnswers = rawAns.map(v => parseInt(v, 10)).filter(v => !isNaN(v));
        }
      } else if (typeof rawAns === 'number') {
        correctAnswers = [rawAns];
      } else if (typeof rawAns === 'string') {
        const parsed = parseInt(rawAns, 10);
        if (!isNaN(parsed)) {
          correctAnswers = [parsed];
        } else if (opts.length > 0) {
          const foundIdx = opts.indexOf(rawAns);
          if (foundIdx !== -1) correctAnswers = [foundIdx];
        }
      }

      let wordBoxData = item.wordBox || item.wordGroup || item.words || null;
      let imgData = item.image || item.img || null;

      const expText = item.exp || item.explanation || item.desc || item.detail || "解説はありません。";

      return {
        ...item,
        id: item.id || (() => {
          const source = `${qText}::${opts.join('\u001f')}`;
          let hash = 2166136261;
          for (let i = 0; i < source.length; i++) {
            hash ^= source.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
          }
          return `q_${(hash >>> 0).toString(36)}`;
        })(),
        q: qText,
        options: opts,
        answers: correctAnswers,
        image: imgData,
        wordBox: wordBoxData,
        isMultiple: correctAnswers.length > 1,
        exp: expText,
        enableKeyboard: !!item.enableKeyboard,
        keyword: item.keyword || (typeof rawAns === 'string' && isNaN(parseInt(rawAns, 10)) ? rawAns : "")
      };
    }

    const defaultSubjects = [
      { id: "psychology", name: "心理学", code: "PSY", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: true, hasRounds: true, fixedCount: null },
      { id: "mind_behavior", name: "こころと行動", code: "MND", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: true, hasRounds: false, fixedCount: null },
      { id: "medical_intro", name: "医療概論", code: "MED", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "physiology", name: "生理学", code: "PHY", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, hasPhysiologyModes: true, fixedCount: null },
      { id: "biochemistry", name: "生化学", code: "BIO", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, hasBiochemistryFormats: true, fixedCount: null },
      { id: "microbiology", name: "微生物学", code: "MIC", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: true, hasRounds: false, fixedCount: null },
      { id: "anatomy", name: "解剖学", code: "ANA", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, hasAnatomyModes: true, fixedCount: null },
      { id: "nursing_method", name: "看護学方法論Ⅰ", code: "NUR Ⅰ", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: true, hasRounds: false, hasNursingModes: true, fixedCount: null },
      { id: "public_health_nursing", name: "公衆衛生看護学概論", code: "PHN", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, hasPHNModes: true, fixedCount: null },
      { id: "public_health", name: "公衆衛生学", code: "PUB", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, hasPublicHealthModes: true, fixedCount: null },
      { id: "nutrition", name: "栄養学", code: "NUT", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "pathology", name: "病理学", code: "PAT", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "medical_welfare", name: "医療福祉概論", code: "MWL", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "constitution", name: "日本国憲法", code: "CON", visible: true, flashcardVisible: true, semesterSetting: "autumn", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "pharmacology", name: "薬理学", code: "PHA", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "statistics", name: "統計学", code: "STA", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "nursing_method_3", name: "看護学方法論Ⅲ", code: "NUR Ⅲ", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "nursing_method_4", name: "看護学方法論Ⅳ", code: "NUR Ⅳ", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "gerontological_nursing_intro", name: "老年看護学概論", code: "GER", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null },
      { id: "adult_nursing_intro", name: "成人看護学概論", code: "ADN", visible: true, flashcardVisible: true, semesterSetting: "all", status: "available", isFixed: false, hasRounds: false, fixedCount: null }
    ];

    const SUBJECTS_CACHE_KEY = 'nurse_plus_subjects_cache_v1';
    let subjects = (() => {
      try {
        const cached = JSON.parse(localStorage.getItem(SUBJECTS_CACHE_KEY) || 'null');
        if (!Array.isArray(cached)) return [...defaultSubjects];
        const merged = [...cached];
        defaultSubjects.forEach(subject => { if (!merged.some(item => item && item.id === subject.id)) merged.push({ ...subject }); });
        return merged;
      } catch (_) {
        return [...defaultSubjects];
      }
    })();
    let currentSubject = null;
    let currentSemester = null;
    let currentNursingOverviewMode = 'exercise';
    let currentRound = null;
    let currentPhysiologyMode = 'past';
    let currentAnatomyMode = 'basic';
    let currentAnatomyFormat = 'choice';
    let currentPublicHealthMode = 'exercise';
    let currentPublicHealthExerciseType = 'choice';
    let currentPublicHealthRound = 'all';
    let currentConstitutionMode = 'past';
    let currentPHNMode = 'basic';
    let currentNursingMode = 'rounds';
    let currentPharmacologyMode = 'exercise';
    let currentPathologyMode = 'exercise';
    let currentPathologyRound = null;
    let currentNursingMethod3Mode = 'practice';
    let currentNutritionMode = 'exercise';
    let currentNutritionRound = '1';
    let currentBiochemistryFormat = 'choice';
    let activeQuestions = [];
    let currentQIndex = 0;
    let score = 0;
    let isAnswered = false;
    let prioritizeWeakQuestions = false;
    let selectedIndices = new Set();
    let dragulaInstance = null;

    let quizTimer = null;
    let quizTimerDeadline = null;
    let studySessionStartedAt = 0;
    let timeLeft = 30;
    let QUIZ_LIMIT_TIME = 30;

    let editingSubjectId = null;
    let editingCategory = 'quiz'; // 'quiz' か 'flashcard'
    let editingQuestionsList = [];
    let editingSelectedRound = 'choice';

    // ---------------------------------------------------------
    //  暗記カード専用 状態変数 & ステップ遷移
    // ---------------------------------------------------------
    let currentSubjectPageIndex = 0;
    let flashcardAllList = [];         // 該当科目の全専用カード
    let flashcardUnlearnedList = [];   // 未学習＆表示設定のカードのみ
    let flashcardCurrentIndex = 0;
    let isFlashcardFlipped = false;
    let currentFlashcardSubject = null;
    let flashcardMode = 0;             // 0: [表:単語 / 裏:意味], 1: [表:意味 / 裏:単語]
    let flashcardSubjectLocked = false;
    let flashcardOpenedFromBottomMenu = false;
    let currentFlashcardUnit = 'all';

    function getAverageAccuracy(subjectId) {
      const subject = (subjects || []).find(item => item && item.id === subjectId);
      const modeKeys = typeof window.evoModeDefs === 'function' && subject
        ? window.evoModeDefs(subject).map(mode => `history_accuracy_${subjectId}_${mode.key}`)
        : [`history_accuracy_${subjectId}_all`];
      const allowedKeys = new Set([`history_accuracy_${subjectId}`, ...modeKeys]);
      const records = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || ![...allowedKeys].some(base => key === base || key.startsWith(base + '_'))) continue;
        try {
          const stored = JSON.parse(localStorage.getItem(key) || '[]');
          if (Array.isArray(stored)) {
            stored.forEach(value => {
              const accuracy = Number(value);
              if (Number.isFinite(accuracy) && accuracy >= 0 && accuracy <= 100) records.push(accuracy);
            });
          }
        } catch (error) {
          console.warn('[Nurse+] 正答率履歴を読み込めませんでした:', key, error);
        }
      }
      if (!records.length) return null;
      return Math.round(records.reduce((sum, value) => sum + value, 0) / records.length);
    }

    // =========================================================
    //  スライドページ切り替え機能
    // =========================================================
    function switchSubjectPage(pageIdx) {
      // 科目一覧は演習問題のみ。暗記カードへのページ切替は無効化する。
      currentSubjectPageIndex = 0;
      const track = document.getElementById('subjects-slider-track');
      if (track) track.style.transform = 'translateX(0%)';
    }

    function initSubjectPageSwipe() {
      const screenEl = document.getElementById('screen-subjects');
      if (!screenEl) return;

      let startX = 0;
      let startY = 0;
      let isDragging = false;

      screenEl.addEventListener('touchstart', (e) => {
        if (screenEl.classList.contains('hidden')) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        isDragging = true;
      }, { passive: true });

      screenEl.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        if (screenEl.classList.contains('hidden')) { isDragging = false; return; }
        if (flashcardSubjectLocked) { isDragging = false; return; }
        isDragging = false;
        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const diffX = endX - startX;
        const diffY = endY - startY;

        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
          if (diffX < 0 && currentSubjectPageIndex === 0) {
            switchSubjectPage(1);
          } else if (diffX > 0 && currentSubjectPageIndex === 1) {
            switchSubjectPage(0);
          }
        }
      }, { passive: true });
    }

    // ---------------------------------------------------------
    //  暗記カード専用データ取得 (専用外部ファイル flashcard_data.js または biochemistry_flashcard_data.js から読み込み)
    // ---------------------------------------------------------
    function fetchFlashcardDataForSubject(subjectId) {
      if (subjectId === 'nutrition' && (!window.FLASHCARD_DB || !Array.isArray(window.FLASHCARD_DB.nutrition) || window.FLASHCARD_DB.nutrition.length === 0) && Array.isArray(window.NUTRITION_FLASHCARD_DATA) && window.NUTRITION_FLASHCARD_DATA.length > 0) {
        return window.NUTRITION_FLASHCARD_DATA;
      }
      if (subjectId === 'biochemistry' && typeof window.getBiochemistryFlashcardQuestions === 'function') {
        const bioFC = window.getBiochemistryFlashcardQuestions();
        if (Array.isArray(bioFC) && bioFC.length > 0) {
          return bioFC;
        }
      }
      if (subjectId === 'nutrition' && typeof window.getNutritionFlashcardQuestions === 'function') {
        const nutritionFC = window.getNutritionFlashcardQuestions();
        if (Array.isArray(nutritionFC) && nutritionFC.length > 0) {
          return nutritionFC;
        }
      }
      if (window.FLASHCARD_DB && Array.isArray(window.FLASHCARD_DB[subjectId]) && window.FLASHCARD_DB[subjectId].length > 0) {
        return window.FLASHCARD_DB[subjectId];
      }
      return [];
    }

    // ---------------------------------------------------------
    //  2ページ目: 暗記カード ステッピング構造・画面遷移制御
    // ---------------------------------------------------------
    
    function backToFlashcardStep(stepNum) {
      if (stepNum === 1 && flashcardOpenedFromBottomMenu) {
        hideAllScreens();
        document.getElementById('screen-bottom-menu-flashcard-subjects')?.classList.remove('hidden');
        renderBottomMenuFlashcardSubjectList();
        return;
      }
      document.getElementById('fc-step-1-subject-select').classList.add('hidden');
      document.getElementById('fc-step-2-dashboard').classList.add('hidden');
      document.getElementById('fc-step-3-time').classList.add('hidden');
      document.getElementById('fc-step-3-count').classList.add('hidden');
      
      const step4 = document.getElementById('fc-step-4-play');
      step4.classList.add('hidden');
      step4.classList.remove('flex');

      if (stepNum === 1) {
        flashcardSubjectLocked = false;
        const dots = document.getElementById('subject-page-dots');
        if (dots) dots.classList.remove('hidden');
        document.getElementById('fc-step-1-subject-select').classList.remove('hidden');
        renderFlashcardSubjectList();
      } else if (stepNum === 2) {
        document.getElementById('fc-step-2-dashboard').classList.remove('hidden');
        updateFlashcardDashboardUI();
      }
    }

    function showBottomMenuFlashcardSubjects() {
      flashcardOpenedFromBottomMenu = true;
      hideAllScreens();

      // 下部メニューモードのホームを確実に隠し、暗記カード一覧へ画面遷移する。
      document.getElementById('screen-dashboard-bottom-menu')?.classList.add('hidden');
      document.getElementById('screen-dashboard')?.classList.add('hidden');
      // データ分析の追加パネルは hideAllScreens() の対象外なので、暗記カードへ移る際に隠す。
      document.getElementById('screen-analytics-addition')?.classList.add('hidden');
      const flashcardScreen = document.getElementById('screen-bottom-menu-flashcard-subjects');
      if (flashcardScreen) flashcardScreen.classList.remove('hidden');

      renderBottomMenuFlashcardSubjectList();
      // ホーム側のスクロール位置を引き継がず、一覧の先頭を表示する。
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function returnToBottomMenuHome() {
      flashcardOpenedFromBottomMenu = false;
      showDashboard();
    }

    function renderBottomMenuFlashcardSubjectList() {
      const container = document.getElementById('bottom-menu-flashcard-subject-list-container');
      if (!container) return;

      const visibleSubjects = subjects.filter(s => s.status !== 'preparing' && s.visible !== false && s.flashcardVisible !== false);
      if (!visibleSubjects.length) {
        container.innerHTML = '<div class="col-span-2 md:col-span-3 text-center py-8 text-xs text-slate-500">利用可能な暗記カード科目がありません。</div>';
        return;
      }

      container.innerHTML = visibleSubjects.map(s => {
        const cards = fetchFlashcardDataForSubject(s.id).filter(item => item.visible !== false);
        const learnedSet = getLearnedWordsSet(s.id);
        const total = cards.length;
        const learned = Math.min(learnedSet.size, total);
        return `
          <button type="button" onclick="openBottomMenuFlashcardSubject('${s.id}')" class="card-item w-full min-w-0 p-3 rounded-xl text-left flex items-center justify-between gap-2 group" style="height:54px!important;min-height:54px!important;max-height:54px!important;box-sizing:border-box">
            <div class="flex items-center gap-2 min-w-0" style="flex:1 1 auto;min-width:0;gap:6px">
              <span class="shrink-0 px-1.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[9px] font-bold" style="font-size:9px!important">${s.code}</span>
              <div class="min-w-0" style="min-width:0">
                <div class="text-[8px] leading-tight font-medium text-slate-100 group-hover:text-amber-300 transition" style="font-size:8px!important;white-space:nowrap!important" data-np-text-scale-exclude="true">${s.name}</div>
                <div class="text-[9px] text-slate-500 mt-0.5">暗記カード ${total}枚</div>
              </div>
            </div>
            <div class="shrink-0 text-right" style="flex-shrink:0;min-width:42px">
              <div class="text-[9px] text-slate-500">習得</div>
              <div class="text-[11px] font-mono font-semibold text-amber-400">${learned}/${total}</div>
            </div>
          </button>
        `;
      }).join('');
    }

    function openBottomMenuFlashcardSubject(subjectId) {
      const subject = subjects.find(s => s.id === subjectId);
      if (!subject || subject.status === 'preparing') return;
      flashcardOpenedFromBottomMenu = true;
      hideAllScreens();
      document.getElementById('screen-subjects').classList.remove('hidden');

      // 既存の暗記カード設定・プレイ画面を再利用し、科目選択ページだけを表示する。
      currentSubjectPageIndex = 1;
      const track = document.getElementById('subjects-slider-track');
      if (track) track.style.transform = 'translateX(-50%)';
      const dot1 = document.getElementById('dot-page-1');
      const dot2 = document.getElementById('dot-page-2');
      if (dot1) dot1.className = 'w-2.5 h-2.5 rounded-full bg-slate-700 hover:bg-slate-600 transition-all duration-300';
      if (dot2) dot2.className = 'w-2.5 h-2.5 rounded-full bg-amber-500 transition-all duration-300';

      selectFlashcardSubject(subjectId);
    }

    function renderFlashcardSubjectList() {
      const container = document.getElementById('flashcard-subject-list-container');
      if (!container) return;

      const visibleSubjects = subjects.filter(s => s.status !== 'preparing' && s.visible !== false && s.flashcardVisible !== false);
      
      if (visibleSubjects.length === 0) {
        container.innerHTML = `<div class="text-center py-8 text-xs text-slate-500">利用可能な暗記カード科目がありません。</div>`;
        return;
      }

      container.innerHTML = visibleSubjects.map(s => {
        const fcData = fetchFlashcardDataForSubject(s.id).filter(item => item.visible !== false);
        const learnedSet = getLearnedWordsSet(s.id);
        const totalCount = fcData.length;
        const learnedCount = Math.min(learnedSet.size, totalCount);
        const progressPercent = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

        return `
          <button onclick="selectFlashcardSubject('${s.id}')" class="card-item w-full p-3.5 rounded-xl text-left flex items-center justify-between group">
            <div class="flex items-center gap-3">
              <span class="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[10.5px] font-bold">${s.code}</span>
              <div>
                <div class="text-xs font-medium text-slate-100 group-hover:text-amber-300 transition">${s.name}</div>
                <div class="text-[10px] text-slate-400 font-light mt-0.5">全${totalCount}単語 (達成率: ${progressPercent}%)</div>
              </div>
            </div>
            <span class="text-amber-500/80 group-hover:text-amber-400 transition text-xs font-medium">選択 →</span>
          </button>
        `;
      }).join('');
    }

    function selectFlashcardSubject(subjectId) {
      flashcardSubjectLocked = true;
      const dots = document.getElementById('subject-page-dots');
      if (dots) dots.classList.add('hidden');
      currentFlashcardSubject = subjects.find(s => s.id === subjectId);
      if (!currentFlashcardSubject) return;

      loadFlashcardData();
      currentFlashcardUnit = 'all';
      backToFlashcardStep(2);
    }

    function getBiochemistryFlashcardUnit(cardId) {
      const number = Number(String(cardId || '').match(/(\d+)$/)?.[1]);
      if (!Number.isFinite(number)) return 'other';
      if (number === 4 || number === 10) return 'lipid';
      if (number <= 10) return 'foundation';
      if (number <= 18) return 'carbohydrate';
      if (number <= 28) return 'lipid';
      if (number <= 37) return 'protein';
      if (number <= 48) return 'enzyme';
      if (number <= 60) return 'nucleic';
      if (number <= 72) return 'gene_energy';
      return 'glycolysis';
    }

    const BIOCHEMISTRY_FLASHCARD_UNITS = [
      { id: 'all', title: 'すべての単元', description: '全カードをまとめて学習' },
      { id: 'foundation', title: '第1単元｜生体の基礎', description: '細胞・体液・代謝の基礎' },
      { id: 'carbohydrate', title: '第2単元｜糖質', description: '糖の構造・性質' },
      { id: 'lipid', title: '第3単元｜脂質', description: '脂肪酸・脂質の種類と働き' },
      { id: 'protein', title: '第4単元｜タンパク質', description: 'アミノ酸・タンパク質の構造' },
      { id: 'enzyme', title: '第5単元｜酵素', description: '酵素の性質・調節' },
      { id: 'nucleic', title: '第6単元｜核酸', description: 'DNA・RNA・染色体' },
      { id: 'gene_energy', title: '第7単元｜遺伝子発現・エネルギー代謝', description: '転写・翻訳・ATP・アセチルCoA' },
      { id: 'glycolysis', title: '第8単元｜糖代謝', description: '解糖系・TCA回路・電子伝達系' }
    ];

    function getCurrentFlashcardCards() {
      const visible = flashcardAllList.filter(item => item.visible !== false);
      if (!currentFlashcardSubject || currentFlashcardSubject.id !== 'biochemistry' || currentFlashcardUnit === 'all') return visible;
      return visible.filter(item => getBiochemistryFlashcardUnit(item.id) === currentFlashcardUnit);
    }

    function selectBiochemistryFlashcardUnit(unitId) {
      if (!BIOCHEMISTRY_FLASHCARD_UNITS.some(unit => unit.id === unitId)) return;
      currentFlashcardUnit = unitId;
      updateFlashcardDashboardUI();
    }

    function changeBiochemistryFlashcardUnit(unitId) {
      selectBiochemistryFlashcardUnit(unitId);
    }

    function getLearnedStorageKey(subjectId) {
      return `flashcard_learned_${subjectId}`;
    }

    function getLearnedWordsSet(subjectId) {
      const raw = localStorage.getItem(getLearnedStorageKey(subjectId));
      if (!raw) return new Set();
      try {
        const stored = JSON.parse(raw);
        return new Set(Array.isArray(stored) ? stored : []);
      } catch (error) {
        console.warn('[Nurse+] 暗記カードの習得履歴を読み込めませんでした:', subjectId, error);
        return new Set();
      }
    }

    function saveLearnedWordsSet(subjectId, setObj) {
      localStorage.setItem(getLearnedStorageKey(subjectId), JSON.stringify(Array.from(setObj)));
    }

    function loadFlashcardData() {
      if (!currentFlashcardSubject) return;
      const subId = currentFlashcardSubject.id;

      const rawFcData = fetchFlashcardDataForSubject(subId);

      flashcardAllList = rawFcData.map((item, i) => ({
        id: item.id || `card_${i}_${(item.word || '').substring(0, 8)}`,
        word: item.word || "単語",
        meaning: item.meaning || "意味",
        exp: item.exp || "解説はありません。",
        visible: item.visible !== false
      }));

      const learnedSet = getLearnedWordsSet(subId);
      flashcardUnlearnedList = flashcardAllList.filter(item => item.visible !== false && !learnedSet.has(item.id));
    }

    function updateFlashcardDashboardUI() {
      if (!currentFlashcardSubject) return;

      document.getElementById('fc-dash-subject-title').textContent = currentFlashcardSubject.name;

      const validList = getCurrentFlashcardCards();
      const total = validList.length;
      const learnedSet = getLearnedWordsSet(currentFlashcardSubject.id);
      const learnedCount = validList.filter(item => learnedSet.has(item.id)).length;
      const unit = currentFlashcardSubject.id === 'biochemistry' ? BIOCHEMISTRY_FLASHCARD_UNITS.find(item => item.id === currentFlashcardUnit) : null;
      const unitSelect = document.getElementById('fc-biochemistry-unit-select');
      if (unitSelect) {
        unitSelect.classList.toggle('hidden', currentFlashcardSubject.id !== 'biochemistry');
        if (currentFlashcardSubject.id === 'biochemistry') unitSelect.value = currentFlashcardUnit;
      }
      const titleEl = document.getElementById('fc-dash-subject-title');
      if (titleEl) titleEl.textContent = currentFlashcardSubject.name + (unit ? '｜' + unit.title : '');
      const progressPercent = total > 0 ? Math.round((learnedCount / total) * 100) : 0;

      document.getElementById('fc-dash-learned-count').textContent = learnedCount;
      document.getElementById('fc-dash-total-count').textContent = total;
      document.getElementById('fc-dash-progress-percent').textContent = `${progressPercent}%`;
      document.getElementById('fc-dash-progress-bar').style.width = `${progressPercent}%`;

      // 問題がない場合の警告表示 ＆ 設定進出ボタンの有効/無効制御
      const goBtn = document.getElementById('fc-go-step3-btn');
      const warningEl = document.getElementById('fc-no-questions-warning');

      if (total === 0) {
        if (goBtn) goBtn.disabled = true;
        if (warningEl) warningEl.classList.remove('hidden');
      } else {
        if (goBtn) goBtn.disabled = false;
        if (warningEl) warningEl.classList.add('hidden');
      }

      // スイッチ状態同期
      const toggleSwitch = document.getElementById('fc-mode-toggle-switch');
      if (toggleSwitch) {
        toggleSwitch.checked = (flashcardMode === 1);
      }
      updateToggleLabelUI(flashcardMode);
    }

    function toggleFlashcardModeSwitch(isChecked) {
      flashcardMode = isChecked ? 1 : 0;
      updateToggleLabelUI(flashcardMode);
    }

    function updateToggleLabelUI(mode) {
      const titleEl = document.getElementById('fc-toggle-status-title');
      if (!titleEl) return;
      if (mode === 0) {
        titleEl.textContent = "表: 単語 → 裏: 意味";
        titleEl.className = "text-xs font-bold text-slate-200";
      } else {
        titleEl.textContent = "表: 意味 → 裏: 単語";
        titleEl.className = "text-xs font-bold text-amber-400";
      }
    }

    // ステップ3-A（目標秒数選択画面）へ遷移
    function goToFlashcardTimeSetting() {
      const validList = getCurrentFlashcardCards();
      if (validList.length === 0) {
        alert("この科目には暗記カードが登録されていません。");
        return;
      }

      document.getElementById('fc-step-2-dashboard').classList.add('hidden');
      document.getElementById('fc-step-3-count').classList.add('hidden');
      document.getElementById('fc-step-3-time').classList.remove('hidden');
      document.getElementById('fc-time-subject-title').textContent = `${currentFlashcardSubject.name} - 秒数設定`;
    }

    // ステップ3-B（枚数選択画面）へ遷移
    function goToFlashcardCountSetting() {
      document.getElementById('fc-step-3-time').classList.add('hidden');
      document.getElementById('fc-step-3-count').classList.remove('hidden');
      document.getElementById('fc-count-subject-title').textContent = `${currentFlashcardSubject.name} - 枚数設定`;
    }

    function startFlashcardPlay() {
      const validList = getCurrentFlashcardCards();
      if (validList.length === 0) {
        alert("この科目には暗記カードが登録されていません。");
        backToFlashcardStep(2);
        return;
      }

      document.getElementById('fc-step-3-count').classList.add('hidden');
      const playStep = document.getElementById('fc-step-4-play');
      playStep.classList.remove('hidden');
      playStep.classList.add('flex');

      const reqCount = parseInt(document.getElementById('fc-count-slider').value, 10) || 10;
      
      const learnedSetForUnit = getLearnedWordsSet(currentFlashcardSubject.id);
      let list = getCurrentFlashcardCards().filter(item => !learnedSetForUnit.has(item.id));
      if (list.length === 0) {
        const shouldReset = confirm(`「${currentFlashcardSubject.name}」はすべての単語を覚えています。記憶状態をリセットして、もう一度学習しますか？`);
        if (!shouldReset) {
          document.getElementById('fc-step-4-play').classList.add('hidden');
          document.getElementById('fc-step-4-play').classList.remove('flex');
          document.getElementById('fc-step-3-count').classList.remove('hidden');
          return;
        }
        const learnedToKeep = getLearnedWordsSet(currentFlashcardSubject.id);
        getCurrentFlashcardCards().forEach(item => learnedToKeep.delete(item.id));
        saveLearnedWordsSet(currentFlashcardSubject.id, learnedToKeep);
        loadFlashcardData();
        list = getCurrentFlashcardCards();
      }

      const countToTake = Math.min(reqCount, list.length);
      list = list.sort(() => Math.random() - 0.5).slice(0, countToTake);
      flashcardUnlearnedList = list;

      flashcardCurrentIndex = 0;
      isFlashcardFlipped = false;

      renderFlashcardUI();
    }

    function renderFlashcardUI() {
      const cardEl = document.getElementById('flashcard-card');
      const qText = document.getElementById('flashcard-question-text');
      const aText = document.getElementById('flashcard-answer-text');
      const expText = document.getElementById('flashcard-exp-text');
      const progressNum = document.getElementById('flashcard-progress-num');

      const frontLabel = document.getElementById('fc-front-label');
      const backLabel = document.getElementById('fc-back-label');

      if (cardEl) {
        cardEl.classList.remove('rotate-y-180');
        isFlashcardFlipped = false;
      }

      const cardContainer = document.querySelector('#fc-step-4-play .perspective-1000');
      const buttons = document.getElementById('fc-action-buttons');
      const completedMsg = document.getElementById('fc-completed-msg');

      if (!flashcardUnlearnedList || flashcardUnlearnedList.length === 0) {
        if (cardContainer) cardContainer.classList.add('hidden');
        if (buttons) buttons.classList.add('hidden');
        if (completedMsg) completedMsg.classList.remove('hidden');
        return;
      } else {
        if (cardContainer) cardContainer.classList.remove('hidden');
        if (buttons) buttons.classList.remove('hidden');
        if (completedMsg) completedMsg.classList.add('hidden');
      }

      const item = flashcardUnlearnedList[flashcardCurrentIndex];
      if (!item) return;

      if (progressNum) {
        progressNum.textContent = `${flashcardCurrentIndex + 1} / ${flashcardUnlearnedList.length}`;
      }

      const wordStr = item.word || "単語";
      const meaningStr = item.meaning || "意味";
      const expStr = item.exp || "解説はありません。";

      if (flashcardMode === 0) {
        if (frontLabel) frontLabel.textContent = "WORD";
        if (backLabel) backLabel.textContent = "MEANING";

        if (qText) qText.textContent = wordStr;
        if (aText) aText.textContent = meaningStr;
        if (expText) expText.textContent = expStr;
      } else {
        if (frontLabel) frontLabel.textContent = "MEANING";
        if (backLabel) backLabel.textContent = "WORD";

        if (qText) qText.textContent = meaningStr;
        if (aText) aText.textContent = wordStr;
        if (expText) expText.textContent = expStr;
      }
    }

    function flipFlashcard() {
      const cardEl = document.getElementById('flashcard-card');
      if (!cardEl || flashcardUnlearnedList.length === 0) return;

      isFlashcardFlipped = !isFlashcardFlipped;
      if (isFlashcardFlipped) {
        cardEl.classList.add('rotate-y-180');
      } else {
        cardEl.classList.remove('rotate-y-180');
      }
    }

    function markCurrentCardLearned() {
      if (!currentFlashcardSubject || flashcardUnlearnedList.length === 0) return;

      const currentCard = flashcardUnlearnedList[flashcardCurrentIndex];
      if (!currentCard) return;

      const subId = currentFlashcardSubject.id;
      const learnedSet = getLearnedWordsSet(subId);
      learnedSet.add(currentCard.id);
      saveLearnedWordsSet(subId, learnedSet);

      nextFlashcard();
    }

    function nextFlashcard() {
      if (flashcardUnlearnedList.length === 0) return;
      if (flashcardCurrentIndex + 1 >= flashcardUnlearnedList.length) {
        const cardContainer = document.querySelector('#fc-step-4-play .perspective-1000');
        const buttons = document.getElementById('fc-action-buttons');
        const completedMsg = document.getElementById('fc-completed-msg');
        if (cardContainer) cardContainer.classList.add('hidden');
        if (buttons) buttons.classList.add('hidden');
        if (completedMsg) completedMsg.classList.remove('hidden');
        return;
      }
      flashcardCurrentIndex = flashcardCurrentIndex + 1;
      renderFlashcardUI();
    }

    function resetLearnedWordsForCurrentSubject() {
      if (!currentFlashcardSubject) return;
      const unitCards = getCurrentFlashcardCards();
      const unitLabel = currentFlashcardSubject.id === 'biochemistry' && currentFlashcardUnit !== 'all'
        ? BIOCHEMISTRY_FLASHCARD_UNITS.find(unit => unit.id === currentFlashcardUnit)?.title
        : currentFlashcardSubject.name;
      if (confirm(`「${unitLabel}」の記憶状態をリセットしますか？`)) {
        const learnedSet = getLearnedWordsSet(currentFlashcardSubject.id);
        unitCards.forEach(item => learnedSet.delete(item.id));
        saveLearnedWordsSet(currentFlashcardSubject.id, learnedSet);
        loadFlashcardData();
        updateFlashcardDashboardUI();
        alert("記憶状態をリセットしました。");
      }
    }

    function openLearnedWordsModal() {
      if (!currentFlashcardSubject) return;

      const subId = currentFlashcardSubject.id;
      const learnedSet = getLearnedWordsSet(subId);
      const learnedList = flashcardAllList.filter(item => learnedSet.has(item.id) && (currentFlashcardSubject.id !== 'biochemistry' || currentFlashcardUnit === 'all' || getBiochemistryFlashcardUnit(item.id) === currentFlashcardUnit));

      const container = document.getElementById('learned-words-list-container');
      
      if (learnedList.length === 0) {
        container.innerHTML = `<div class="text-center py-6 text-slate-500">まだ覚えた単語はありません。「覚えた！」ボタンを押すと一覧に追加されます。</div>`;
      } else {
        container.innerHTML = learnedList.map(item => `
          <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center gap-2">
            <div class="space-y-0.5 overflow-hidden">
              <div class="font-bold text-amber-400 text-xs truncate">${item.word}</div>
              <div class="text-[11px] text-slate-300 font-light truncate">${item.meaning}</div>
            </div>
            <button onclick="unmarkLearnedWord('${item.id}')" class="px-2 py-1 bg-slate-800 hover:bg-rose-900 text-rose-300 border border-slate-700 rounded text-[10px] shrink-0 transition">
              未修得に戻す
            </button>
          </div>
        `).join('');
      }

      document.getElementById('modal-learned-words').classList.remove('hidden');
    }

    function unmarkLearnedWord(cardId) {
      if (!currentFlashcardSubject) return;
      const subId = currentFlashcardSubject.id;
      const learnedSet = getLearnedWordsSet(subId);
      learnedSet.delete(cardId);
      saveLearnedWordsSet(subId, learnedSet);

      openLearnedWordsModal();
      loadFlashcardData();
      updateFlashcardDashboardUI();
    }

    function closeLearnedWordsModal() {
      document.getElementById('modal-learned-words').classList.add('hidden');
    }

    // =========================================================
    //  管理者モーダル制御機能
    // =========================================================
    function openAdminAuthFromSettings() {
      const modal = document.getElementById('modal-auth');
      const input = document.getElementById('admin-password-input');
      const errorMessage = document.getElementById('auth-error-msg');
      if (!modal || !input || !errorMessage) {
        console.error('管理者認証画面の表示に必要な要素が見つかりません。');
        return;
      }
      if (typeof window.closeBottomMenuSettings === 'function') window.closeBottomMenuSettings();
      closeUserSettings();
      closeNavDrawer();

      // 同じアプリ起動中は sessionStorage の管理者セッションを再利用する。
      // sessionStorage はアプリのページセッション終了時に破棄される。
      const existingAdminSession = sessionStorage.getItem('nurse_line_admin_session');
      if (existingAdminSession) {
        closeAuthModal();
        openAdminModal();
        return;
      }

      closeAdminModal();
      modal.style.zIndex = '130';
      openAuthModal();
    }

    function openAuthModal() {
      const modal = document.getElementById('modal-auth');
      const input = document.getElementById('admin-password-input');
      const errorMessage = document.getElementById('auth-error-msg');
      if (!modal || !input || !errorMessage) return;
      modal.classList.remove('hidden');
      input.value = '';
      errorMessage.textContent = '';
      errorMessage.classList.add('hidden');
      window.setTimeout(() => input.focus(), 50);
    }

    function closeAuthModal() {
      const modal = document.getElementById('modal-auth');
      if (modal) modal.classList.add('hidden');
    }

    async function submitPassword() {
      const input = document.getElementById('admin-password-input');
      const errorMessage = document.getElementById('auth-error-msg');
      const submitButton = document.getElementById('admin-auth-submit');
      if (!input || !errorMessage || !submitButton || submitButton.disabled) return;
      const pwd = input.value;
      if (!pwd) {
        errorMessage.textContent = 'パスワードを入力してください。';
        errorMessage.classList.remove('hidden');
        input.focus();
        return;
      }
      submitButton.disabled = true;
      submitButton.textContent = '認証中…';
      errorMessage.classList.add('hidden');
      const authController = new AbortController();
      const authTimeout = setTimeout(() => authController.abort(), 60000);
      try {
        const apiBase = NURSE_LINE_API_BASE_URL.replace(/\/$/, '');
        const response = await fetch(apiBase + '/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pwd }),
          signal: authController.signal
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || typeof result.token !== 'string' || !result.token) {
          errorMessage.textContent = result.message || ('認証に失敗しました（HTTP ' + response.status + '）。');
          errorMessage.classList.remove('hidden');
          return;
        }
        sessionStorage.setItem('nurse_line_admin_session', result.token);
        closeAuthModal();
        openAdminModal();
      } catch (err) {
        console.error('管理者認証に失敗しました:', err);
        errorMessage.textContent = err && err.name === 'AbortError'
          ? '認証サーバーから60秒以内に応答がありませんでした。少し待ってから再度お試しください。'
          : 'サーバーに接続できません。接続先またはサーバーの状態を確認してください。';
        errorMessage.classList.remove('hidden');
      } finally {
        clearTimeout(authTimeout);
        submitButton.disabled = false;
        submitButton.textContent = '認証する';
      }
    }

    const ADMIN_OPERATION_LOG_KEY = 'nurse_plus_admin_operation_log_v1';

    function getAdminOperationLog() {
      try {
        const value = JSON.parse(localStorage.getItem(ADMIN_OPERATION_LOG_KEY) || '[]');
        return Array.isArray(value) ? value : [];
      } catch (_) { return []; }
    }

    function recordAdminOperation(action, detail) {
      try {
        const log = getAdminOperationLog();
        log.unshift({ timestamp: new Date().toLocaleString('ja-JP'), action: String(action || '管理操作'), detail: String(detail || '') });
        localStorage.setItem(ADMIN_OPERATION_LOG_KEY, JSON.stringify(log.slice(0, 50)));
        renderAdminOperationLog();
      } catch (error) { console.warn('管理者操作履歴を保存できませんでした。', error); }
    }

    function renderAdminOperationLog() {
      const container = document.getElementById('admin-operation-log');
      if (!container) return;
      const entries = getAdminOperationLog();
      container.replaceChildren();
      if (!entries.length) {
        const empty = document.createElement('div');
        empty.className = 'text-[11px] text-slate-500 text-center py-3';
        empty.textContent = '履歴はまだありません。';
        container.appendChild(empty);
        return;
      }
      entries.forEach(entry => {
        const row = document.createElement('div');
        row.className = 'rounded-lg border border-slate-800 bg-slate-950/60 p-2.5';
        const time = document.createElement('div');
        time.className = 'text-[9px] text-slate-500';
        time.textContent = entry.timestamp || '';
        const action = document.createElement('div');
        action.className = 'mt-1 text-[11px] font-semibold text-slate-200';
        action.textContent = entry.action || '管理操作';
        const detail = document.createElement('div');
        detail.className = 'mt-0.5 text-[10px] text-slate-400 break-words';
        detail.textContent = entry.detail || '';
        row.append(time, action, detail);
        container.appendChild(row);
      });
    }

    function clearAdminOperationLog() {
      if (!confirm('この端末に保存された管理者操作履歴を消去しますか？')) return;
      localStorage.removeItem(ADMIN_OPERATION_LOG_KEY);
      renderAdminOperationLog();
    }

    let notificationRoutingRefreshTimer = null;

    function startNotificationRoutingAutoRefresh() {
      if (notificationRoutingRefreshTimer) clearInterval(notificationRoutingRefreshTimer);
      notificationRoutingRefreshTimer = setInterval(() => {
        const modal = document.getElementById('modal-admin');
        if (!modal || modal.classList.contains('hidden')) {
          clearInterval(notificationRoutingRefreshTimer);
          notificationRoutingRefreshTimer = null;
          return;
        }
        refreshNotificationRoutingStatus();
      }, 5000);
    }

    async function refreshNotificationRoutingStatus() {
      const token = sessionStorage.getItem('nurse_line_admin_session');
      const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value == null ? '--' : String(value);
      };
      if (!token) {
        console.warn('[Nurse＋] 管理者認証が必要です。再ログインしてください。');
        return;
      }
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/admin/direct-routing-status', {
          headers: { Authorization: 'Bearer ' + token },
          cache: 'no-store'
        });
        const result = await response.json().catch(() => ({}));
        if (response.status === 401) {
          console.warn('[Nurse＋] 管理者セッションの有効期限が切れています。再ログインしてください。');
          return;
        }
        if (!response.ok || !result.success) {
          throw new Error(result.message || '振り分け状況を取得できませんでした。');
        }
        setText('admin-routing-recipient-count', result.recipientCount);
        setText('admin-routing-push-count', result.pushEligibleUserCount);
        setText('admin-routing-line-count', result.lineFallbackUserCount);
        setText('admin-routing-unfollowed-count', result.unfollowedUserCount);
        setText('admin-routing-login-count', result.lineLoginUserCount + '人（履歴 ' + result.historyUserCount + '人）');
        setText('admin-routing-friend-count', result.friendRecordCount);
        setText('admin-routing-line-id-count', result.lineIdCapturedUserCount);
        setText('admin-routing-setup-count', result.notificationSetupCompletedUserCount);
        setText('admin-routing-setup-incomplete-count', result.notificationSetupIncompleteUserCount);
        setText('admin-routing-subscription-count', result.pushSubscribedUserCount);
        setText('admin-routing-enabled', result.directRoutingEnabled ? '有効' : '無効');
        const warning = document.getElementById('admin-routing-coverage-warning');
        if (warning) {
          warning.textContent = result.legacyOaFollowerCoverageVerifiable === false
            ? '注意：未認証のLINE公式アカウントでは既存友だち全員のIDを照合できません。ここに表示される人数は把握済みの対象のみで、未把握の友だちが残っている可能性があります。'
            : '既存LINE友だちの対象範囲を確認できています。';
        }
        setText('admin-routing-updated-at', '最終確認：' + new Date().toLocaleString('ja-JP'));
      } catch (error) {
        console.warn('[Nurse＋] 通知振り分け状況の取得に失敗:', error);
      }
    }

    function formatNurseMaintenanceEndTime(timestamp) {
      const date = new Date(Number(timestamp));
      if (!Number.isFinite(date.getTime())) return '未設定';
      return date.toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    function setNurseMaintenanceDefaultEndTime() {
      const input = document.getElementById('admin-maintenance-end-input');
      if (!input || input.value) return;
      const date = new Date(Date.now() + 2 * 60 * 60 * 1000);
      date.setMinutes(Math.ceil(date.getMinutes() / 5) * 5, 0, 0);
      const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
      input.value = local.toISOString().slice(0, 16);
    }

    async function refreshNurseMaintenanceStatus() {
      const statusEl = document.getElementById('admin-maintenance-status');
      const startButton = document.getElementById('admin-maintenance-start');
      const stopButton = document.getElementById('admin-maintenance-stop');
      const endEl = document.getElementById('admin-maintenance-end');
      const endInput = document.getElementById('admin-maintenance-end-input');
      const updateButton = document.getElementById('admin-maintenance-update');
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL + '/api/maintenance/status', { cache: 'no-store' });
        if (!response.ok) throw new Error('status ' + response.status);
        const state = await response.json();
        if (statusEl) { const expiredCanExtend = state.enabled !== true && Number(state.expiredAt || 0) > 0; statusEl.textContent = state.enabled ? '実施中' : expiredCanExtend ? '終了（延長可能）' : '停止中'; statusEl.className = state.enabled || expiredCanExtend ? 'text-[10px] text-amber-300' : 'text-[10px] text-emerald-300'; }
        if (startButton) {
          startButton.disabled = state.enabled === true;
          startButton.textContent = state.enabled === true ? 'メンテナンス中' : 'メンテナンス開始';
        }
        if (stopButton) stopButton.disabled = state.enabled !== true;
        if (updateButton) updateButton.disabled = state.enabled !== true;
        [15, 30, 60].forEach(minutes => {
          const extendButton = document.getElementById('admin-maintenance-extend-' + minutes);
          if (extendButton) extendButton.disabled = state.enabled !== true && !(Number(state.expiredAt || 0) > 0);
        });
        if (endEl) endEl.textContent = state.enabled && state.endAt ? formatNurseMaintenanceEndTime(state.endAt) : '未設定';
        if (endInput && state.enabled && state.endAt) {
          const date = new Date(Number(state.endAt));
          const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
          endInput.value = local.toISOString().slice(0, 16);
        } else if (!state.enabled) setNurseMaintenanceDefaultEndTime();
      } catch (error) {
        if (statusEl) { statusEl.textContent = '確認できません'; statusEl.className = 'text-[10px] text-rose-300'; }
        console.warn('[Nurse＋] メンテナンス状態の取得に失敗:', error);
      }
    }

    async function startNurseMaintenance() {
      const button = document.getElementById('admin-maintenance-start');
      const input = document.getElementById('admin-maintenance-end-input');
      const endAt = input && input.value ? new Date(input.value).getTime() : NaN;
      if (!Number.isFinite(endAt) || endAt <= Date.now()) {
        alert('現在より後の終了予定時刻を設定してください。');
        return;
      }
      if (button) button.disabled = true;
      try {
        const result = await callNurseLineApi('/api/admin/maintenance/start', { endAt });
        if (!result.deviceToken) throw new Error('開始端末の認証情報を受け取れませんでした。');
        localStorage.setItem('nurse_plus_maintenance_device_token', result.deviceToken);
        await refreshNurseMaintenanceStatus();
        alert('メンテナンスを開始しました。この端末は引き続き利用できます。');
      } catch (error) {
        alert(error.message || 'メンテナンスを開始できませんでした。');
      } finally { if (button) button.disabled = false; }
    }

    async function updateNurseMaintenanceEndTime() {
      const button = document.getElementById('admin-maintenance-update');
      const input = document.getElementById('admin-maintenance-end-input');
      const endAt = input && input.value ? new Date(input.value).getTime() : NaN;
      if (!Number.isFinite(endAt) || endAt <= Date.now()) {
        alert('現在より後の終了予定日時を設定してください。');
        return;
      }
      if (button) button.disabled = true;
      try {
        const result = await callNurseLineApi('/api/admin/maintenance/update-end-time', { endAt });
        await refreshNurseMaintenanceStatus();
        alert('終了予定を ' + formatNurseMaintenanceEndTime(result.endAt) + ' に更新しました。');
      } catch (error) {
        alert(error.message || '終了予定を更新できませんでした。');
      } finally {
        if (button) button.disabled = false;
        await refreshNurseMaintenanceStatus();
      }
    }

    async function extendNurseMaintenance(minutes) {
      if (![15, 30, 60].includes(Number(minutes))) return;
      try {
        const result = await callNurseLineApi('/api/admin/maintenance/extend', { minutes: Number(minutes) });
        await refreshNurseMaintenanceStatus();
        if (result.endAt) alert('終了予定を ' + formatNurseMaintenanceEndTime(result.endAt) + ' に延長しました。');
      } catch (error) {
        alert(error.message || '延長できませんでした。');
      }
    }

    async function stopNurseMaintenance() {
      const button = document.getElementById('admin-maintenance-stop');
      if (!confirm('メンテナンスを終了し、全員が利用できる状態に戻しますか？')) return;
      if (button) button.disabled = true;
      try {
        await callNurseLineApi('/api/admin/maintenance/stop');
        localStorage.removeItem('nurse_plus_maintenance_device_token');
        await refreshNurseMaintenanceStatus();
        alert('メンテナンスを終了しました。');
      } catch (error) {
        alert(error.message || 'メンテナンスを終了できませんでした。');
      } finally { if (button) button.disabled = false; }
    }
    function openAdminModal() {
      const modal = document.getElementById('modal-admin');
      if (!modal) {
        console.error('管理者メニューの表示先 (#modal-admin) が見つかりません。');
        return;
      }
      modal.classList.remove('hidden');
      setNurseMaintenanceDefaultEndTime();
      refreshNurseMaintenanceStatus();
      try { renderAdminDragList(); }
      catch (err) { console.error('管理者メニューの初期表示に失敗しました:', err); }
      renderAdminOperationLog();
      loadLineSendMode();
      refreshNotificationRoutingStatus();
      startNotificationRoutingAutoRefresh();
      loadSupportMessages();
      if (typeof refreshAdminPresence === 'function') refreshAdminPresence();
      if (typeof loadPastExamAdminList === 'function') loadPastExamAdminList();
      if (typeof loadSecurePastExamHistory === 'function') loadSecurePastExamHistory();
      if (typeof protectPastExamMetadata === 'function') protectPastExamMetadata();
    }

    function closeAdminModal() {
      document.getElementById('modal-admin').classList.add('hidden');
      if (notificationRoutingRefreshTimer) {
        clearInterval(notificationRoutingRefreshTimer);
        notificationRoutingRefreshTimer = null;
      }
    }

    let subjectsSaveQueue = Promise.resolve();
    function saveSubjectsToStorage() {
      try { localStorage.setItem(SUBJECTS_CACHE_KEY, JSON.stringify(subjects)); } catch (_) {}
      const snapshot = subjects.map(subject => ({ ...subject }));
      subjectsSaveQueue = subjectsSaveQueue.catch(() => {}).then(() =>
        callNurseLineApi('/api/admin/subjects', { subjects: snapshot }, 'PUT')
      ).catch(error => {
        console.error('[Nurse＋] 科目データの保存に失敗:', error);
        alert(error.message || '科目データの保存に失敗しました。');
        return null;
      });
      return subjectsSaveQueue;
    }

    // 管理者メニュー一覧レンダリング
    function renderAdminDragList() {
      const container = document.getElementById('admin-drag-container');
      if (!container) return;

      container.innerHTML = subjects.map((s, idx) => {
        const semSetting = s.semesterSetting || 'all';
        const isFcVisible = (s.flashcardVisible !== false);

        return `
        <div data-id="${s.id}" class="drag-item p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="drag-handle cursor-grab active:cursor-grabbing text-slate-500 hover:text-amber-400 text-base">☰</span>
            <span class="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[10px] font-bold">${s.code}</span>
            <span class="text-xs font-medium text-slate-200">${s.name}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select onchange="updateSubjectSemesterSetting(${idx}, this.value)" class="bg-slate-900 border border-slate-700 text-slate-300 text-[11px] rounded-lg px-2 py-1 focus:outline-none focus:border-amber-500">
              <option value="all" ${semSetting === 'all' ? 'selected' : ''}>学期: 両方</option>
              <option value="spring" ${semSetting === 'spring' ? 'selected' : ''}>学期: 春のみ</option>
              <option value="autumn" ${semSetting === 'autumn' ? 'selected' : ''}>学期: 秋のみ</option>
            </select>

            <!-- 演習問題 表示/非表示切替 -->
            <button onclick="toggleSubjectVisibility(${idx})" class="px-2.5 py-1 ${s.visible !== false ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-300 border-slate-600'} border rounded-lg text-[11px] transition">
              ${s.visible !== false ? '演習: 表示' : '演習: 非表示'}
            </button>

            <!-- 暗記カード 表示/非表示切替 -->
            <button onclick="toggleSubjectFlashcardVisibilityDirect(${idx})" class="px-2.5 py-1 ${isFcVisible ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' : 'bg-slate-800 text-slate-300 border-slate-600'} border rounded-lg text-[11px] transition">
              ${isFcVisible ? '暗記: 表示' : '暗記: 非表示'}
            </button>

            <button onclick="openQuestionsEditorModal('${s.id}')" class="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-[11px] transition">
              編集
            </button>
            <button onclick="deleteSubject(${idx})" class="px-2 py-1 bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded-lg text-[11px] transition">
              削除
            </button>
          </div>
        </div>
      `;
      }).join('');

      if (dragulaInstance) dragulaInstance.destroy();
      dragulaInstance = dragula([container], {
        moves: (el, container, handle) => handle.classList.contains('drag-handle')
      });

      dragulaInstance.on('drop', () => {
        const newOrderIds = Array.from(container.children).map(child => child.getAttribute('data-id'));
        subjects.sort((a, b) => newOrderIds.indexOf(a.id) - newOrderIds.indexOf(b.id));
        saveSubjectsToStorage();
        recordAdminOperation('科目の並び替え', '科目一覧の表示順を変更');
      });
    }

    function updateSubjectSemesterSetting(idx, value) {
      subjects[idx].semesterSetting = value;
      saveSubjectsToStorage();
      recordAdminOperation('科目の学期設定', (subjects[idx].name || subjects[idx].id) + '：' + ({all:'春・秋',spring:'春のみ',autumn:'秋のみ'}[value] || value));
    }

    function toggleSubjectVisibility(idx) {
      subjects[idx].visible = !(subjects[idx].visible !== false);
      saveSubjectsToStorage();
      recordAdminOperation('演習表示設定', (subjects[idx].name || subjects[idx].id) + '：' + (subjects[idx].visible !== false ? '表示' : '非表示'));
      renderAdminDragList();
    }

    // 管理者一覧からの直接 暗記カード表示非表示切り替え
    function toggleSubjectFlashcardVisibilityDirect(idx) {
      subjects[idx].flashcardVisible = !(subjects[idx].flashcardVisible !== false);
      saveSubjectsToStorage();
      recordAdminOperation('暗記カード表示設定', (subjects[idx].name || subjects[idx].id) + '：' + (subjects[idx].flashcardVisible !== false ? '表示' : '非表示'));
      renderAdminDragList();
      renderFlashcardSubjectList();
    }

    function deleteSubject(idx) {
      const targetSubject = subjects[idx];
      if (!targetSubject) return;

      if (confirm(`科目「${targetSubject.name}」を削除しますか？\n（問題データおよび履歴も削除されます）`)) {
        const subId = targetSubject.id;
        subjects.splice(idx, 1);
        saveSubjectsToStorage();
        recordAdminOperation('科目削除', targetSubject.name || targetSubject.id);

        Promise.all([
          callNurseLineApi(`/api/admin/quiz_db/${encodeURIComponent(subId)}`, null, 'DELETE'),
          callNurseLineApi(`/api/admin/flashcard_db/${encodeURIComponent(subId)}`, null, 'DELETE')
        ]).catch(error => {
          console.error('[Nurse＋] 科目データの削除に失敗:', error);
          alert(error.message || '科目データの削除に失敗しました。');
        });
        if (window.QUIZ_DB[subId]) delete window.QUIZ_DB[subId];
        if (window.FLASHCARD_DB[subId]) delete window.FLASHCARD_DB[subId];

        renderAdminDragList();
        renderSubjectList();
      }
    }

    function addNewSubject() {
      const nameInput = document.getElementById('new-subject-name');
      const codeInput = document.getElementById('new-subject-code');

      const name = nameInput.value.trim();
      const code = codeInput.value.trim().toUpperCase();

      if (!name || !code) {
        alert("科目名とコードを入力してください。");
        return;
      }

      const id = "sub_" + Date.now();
      subjects.push({
        id: id,
        name: name,
        code: code,
        visible: true,
        flashcardVisible: true,
        semesterSetting: "all",
        status: "available",
        isFixed: false,
        hasRounds: false,
        fixedCount: null
      });

      window.QUIZ_DB[id] = [];
      window.FLASHCARD_DB[id] = [];
      saveSubjectsToStorage();

      nameInput.value = '';
      codeInput.value = '';
      renderAdminDragList();
      alert(`科目「${name}」を追加しました。`);
    }

    function resetAllDataToDefault() {
      if (confirm("全ての科目の平均正答率履歴データを削除しますか？")) {
        // 科目別・モード別の履歴と日別推移をまとめて削除する。
        // 学習セッションや週間・月間レポートの記録は、この操作では削除しない。
        subjects.forEach(s => {
          if (!s || !s.id) return;
          const exactKey = `history_accuracy_${s.id}`;
          localStorage.removeItem(exactKey);
          const modePrefix = `history_accuracy_${s.id}_`;
          const dailyPrefix = `history_accuracy_daily_${s.id}_`;
          const keysToRemove = [];
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith(modePrefix) || key.startsWith(dailyPrefix))) keysToRemove.push(key);
          }
          keysToRemove.forEach(key => localStorage.removeItem(key));
        });
        alert("平均正答率データをリセットしました。");
        renderSubjectList();
      }
    }

    // ---------------------------------------------------------
    // 管理者用：演習問題 ＆ 暗記カード 専用編集機能
    // ---------------------------------------------------------
    function toggleAiGeneratorPanel() {
      const panel = document.getElementById('ai-generator-panel');
      const icon = document.getElementById('ai-panel-toggle-icon');
      if (panel.classList.contains('hidden')) {
        panel.classList.remove('hidden');
        icon.textContent = '▲ 閉じる';
      } else {
        panel.classList.add('hidden');
        icon.textContent = '▼ 開発';
      }
    }

    // ★ Gemini AIによる問題生成機能（構造化出力 responseSchema を適用し、確実に動作するよう改修）
    async function generateQuestionWithGemini() {
      const imgInput = document.getElementById('ai-input-image');
      const textInput = document.getElementById('ai-input-text');
      const countSelect = document.getElementById('ai-generate-count-select');
      const btn = document.getElementById('ai-generate-btn');
      const loading = document.getElementById('ai-generate-loading');

      const text = textInput ? textInput.value.trim() : '';
      const file = imgInput && imgInput.files && imgInput.files[0];
      const count = parseInt(countSelect ? countSelect.value : "1", 10) || 1;

      if (!file && !text) {
        alert("画像を選択するか、テキスト指示を入力してください。");
        return;
      }

      btn.disabled = true;
      btn.classList.add('opacity-50');
      loading.classList.remove('hidden');

      try {
        let contentsParts = [];
        let base64Img = "";

        if (file) {
          base64Img = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });

          const base64Data = base64Img.split(',')[1];
          const mimeType = file.type || 'image/jpeg';
          contentsParts.push({
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          });
        }

        const isKeyboardMode = (editingSubjectId === 'biochemistry' && (editingSelectedRound === 'keyboard' || editingSelectedRound === 'db:biochemistry_keyboard'));

        let responseSchema;
        if (isKeyboardMode) {
          responseSchema = {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                q: { type: "STRING" },
                keyword: { type: "STRING" },
                exp: { type: "STRING" }
              },
              required: ["q", "keyword", "exp"]
            }
          };
        } else {
          responseSchema = {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                q: { type: "STRING" },
                options: {
                  type: "ARRAY",
                  items: { type: "STRING" }
                },
                answers: {
                  type: "ARRAY",
                  items: { type: "INTEGER" }
                },
                exp: { type: "STRING" }
              },
              required: ["q", "options", "answers", "exp"]
            }
          };
        }

        const promptText = isKeyboardMode 
          ? `提示された画像またはテキストの内容から、記述式（キーボード入力用）問題を【 ${count} 問 】生成してください。補足: ${text || "重要ポイントから作成してください。"}`
          : `提示された画像またはテキストの内容から、四肢択一問題を【 ${count} 問 】生成してください。補足: ${text || "重要ポイントから作成してください。"}`;

        contentsParts.push({ text: promptText });

        const requestBody = {
          contents: [{ parts: contentsParts }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: responseSchema
          }
        };

        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          throw new Error(`APIエラー (Status ${response.status})`);
        }

        const data = await response.json();
        const resText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

        if (!resText) {
          throw new Error("AIから有効な応答を受信できませんでした。");
        }

        let cleanJsonStr = resText.replace(/```json/gi, '').replace(/```/g, '').trim();
        const startIdx = cleanJsonStr.indexOf('[');
        const endIdx = cleanJsonStr.lastIndexOf(']');
        if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
          cleanJsonStr = cleanJsonStr.substring(startIdx, endIdx + 1);
        }

        let questionsArray;
        try {
          questionsArray = JSON.parse(cleanJsonStr);
        } catch (parseErr) {
          console.error("Parse Error JSON Text:", resText);
          throw new Error("AI応答のJSON解析に失敗しました。");
        }

        if (!Array.isArray(questionsArray)) {
          questionsArray = [questionsArray];
        }

        let addedCount = 0;
        questionsArray.forEach(parsedQ => {
          if (!parsedQ || !parsedQ.q) return;

          if (isKeyboardMode) {
            editingQuestionsList.unshift({
              q: parsedQ.q,
              keyword: parsedQ.keyword || "",
              exp: parsedQ.exp || "AIによって生成された記述問題です。",
              image: base64Img || "",
              enableKeyboard: true,
              options: [],
              answers: [],
              round: editingSelectedRound || null
            });
          } else {
            editingQuestionsList.unshift({
              q: parsedQ.q,
              options: Array.isArray(parsedQ.options) ? parsedQ.options : ["選択肢1", "選択肢2", "選択肢3", "選択肢4"],
              answers: Array.isArray(parsedQ.answers) ? parsedQ.answers : [0],
              exp: parsedQ.exp || "AIによって生成された問題です。",
              image: base64Img || "",
              enableKeyboard: false,
              round: editingSelectedRound || null
            });
          }
          addedCount++;
        });

        renderEditorQuestionsList();
        alert(`✨ Gemini AIが ${addedCount} 問の問題を正常に作成・追加しました！`);
        
        if (imgInput) imgInput.value = '';
        if (textInput) textInput.value = '';
        toggleAiGeneratorPanel();

      } catch (err) {
        console.error("AI問題生成処理エラー:", err);
        alert("AIによる問題生成に失敗しました: " + err.message);
      } font-light;
      loading.classList.add('hidden');
    }

    function openQuestionsEditorModal(subjectId) {
      editingSubjectId = subjectId;
      const editorSearch = document.getElementById('editor-question-search');
      if (editorSearch) editorSearch.value = '';
      editingCategory = 'quiz';
      const sub = subjects.find(s => s.id === subjectId);
      document.getElementById('editor-subject-title').textContent = `${sub ? sub.name : '科目'} - 問題編集`;

      switchEditorCategory('quiz');
      document.getElementById('modal-questions-editor').classList.remove('hidden');
    }

    function switchEditorCategory(cat) {
      editingCategory = cat;

      const tabQuiz = document.getElementById('editor-tab-quiz');
      const tabFC = document.getElementById('editor-tab-flashcard');
      const fcSubVisibilityWrap = document.getElementById('editor-flashcard-subject-visibility-wrap');
      const aiWrapper = document.getElementById('editor-ai-panel-wrapper');
      const desc = document.getElementById('editor-type-desc');

      if (cat === 'quiz') {
        tabQuiz.className = "w-1/2 py-2 rounded-lg text-xs font-bold transition text-center bg-amber-500 text-slate-950";
        tabFC.className = "w-1/2 py-2 rounded-lg text-xs font-bold transition text-center text-slate-400 hover:text-slate-200";
        fcSubVisibilityWrap.classList.add('hidden');
        aiWrapper.classList.remove('hidden');
        desc.textContent = "通常のテスト演習問題の文言、選択肢、解説を編集します。";
      } else {
        tabQuiz.className = "w-1/2 py-2 rounded-lg text-xs font-bold transition text-center text-slate-400 hover:text-slate-200";
        tabFC.className = "w-1/2 py-2 rounded-lg text-xs font-bold transition text-center bg-amber-500 text-slate-950";
        fcSubVisibilityWrap.classList.remove('hidden');
        aiWrapper.classList.add('hidden');
        desc.textContent = "暗記カード専用問題（単語・意味・表示/非表示）を編集します。";

        const sub = subjects.find(s => s.id === editingSubjectId);
        const toggleSwitch = document.getElementById('editor-fc-subject-toggle-switch');
        if (sub && toggleSwitch) {
          toggleSwitch.checked = (sub.flashcardVisible !== false);
        }
      }

      setupEditorModeSelector();
      loadQuestionsForEditor();
    }

    function toggleSubjectFlashcardVisibility(isChecked) {
      const sub = subjects.find(s => s.id === editingSubjectId);
      if (sub) {
        sub.flashcardVisible = isChecked;
        saveSubjectsToStorage();
      }
    }

    function setupEditorModeSelector() {
      const modeSelector = document.getElementById('editor-mode-selector-container');
      const modeSelect = document.getElementById('editor-mode-select');
      const sub = subjects.find(s => s.id === editingSubjectId);

      if (editingCategory === 'flashcard') {
        modeSelector.classList.add('hidden');
        editingSelectedRound = null;
        return;
      }

      if (editingSubjectId === 'biochemistry' || (sub && sub.hasBiochemistryFormats)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="db:biochemistry">春学期・選択式問題</option>
          <option value="db:biochemistry_2026_autumn">秋学期・選択式問題</option>
          <option value="db:biochemistry_keyboard">記述式（キーボード入力）問題</option>
          <option value="db:biochemistry_fill">穴埋め式問題</option>
        `;
        editingSelectedRound = 'db:biochemistry_2026_autumn';
        modeSelect.value = editingSelectedRound;
      } else if (editingSubjectId === 'anatomy' || (sub && sub.hasAnatomyModes)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="db:anatomy_quiz_2026_autumn">秋学期・小テスト（選択式）</option>
          <option value="db:anatomy_quiz_2026_autumn_written">秋学期・小テスト（記述式）</option>
          <option value="db:anatomy_practice_2026_autumn">秋学期・練習問題（選択式）</option>
          <option value="db:anatomy_practice_2026_autumn_written">秋学期・練習問題（記述式）</option>
          <option value="db:anatomy_integrated_2026_autumn">秋学期・統合問題（選択式）</option>
          <option value="db:anatomy_integrated_2026_autumn_written">秋学期・統合問題（記述式）</option>
          <option value="db:anatomy">春学期・練習問題</option>
          <option value="db:anatomy_applied">春学期・応用問題</option>
        `;
        editingSelectedRound = 'db:anatomy_quiz_2026_autumn';
        modeSelect.value = editingSelectedRound;
      } else if (editingSubjectId === 'nutrition') {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="db:nutrition_quiz_2026_autumn_round1">秋学期・小テスト 第1回</option>
          <option value="db:nutrition_quiz_2026_autumn_round2">秋学期・小テスト 第2回</option>
        `;
        editingSelectedRound = 'db:nutrition_quiz_2026_autumn_round1';
        modeSelect.value = editingSelectedRound;
      } else if (editingSubjectId === 'physiology' || (sub && sub.hasPhysiologyModes)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="physiology_2026_spring_past">春学期・過去問</option>
          <option value="physiology_2026_spring_quiz">春学期・小テスト</option>
          <option value="physiology_2026_autumn_past">秋学期・過去問</option>
          <option value="physiology_2026_autumn_quiz">秋学期・小テスト</option>
        `;
        editingSelectedRound = 'physiology_2026_autumn_past';
        modeSelect.value = editingSelectedRound;
      } else if (editingSubjectId === 'gerontological_nursing_intro' || editingSubjectId === 'adult_nursing_intro') {
        const prefix = editingSubjectId;
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = editingSubjectId === 'gerontological_nursing_intro'
          ? `<option value="db:${prefix}_2026_spring">春学期・演習問題</option><option value="db:${prefix}_2026_autumn">秋学期・演習問題</option><option value="db:${prefix}_quiz_2026_spring">春学期・小テスト</option><option value="db:${prefix}_quiz_2026_autumn">秋学期・小テスト</option>`
          : `<option value="db:${prefix}_2026_spring">春学期・演習問題</option><option value="db:${prefix}_2026_autumn">秋学期・演習問題</option>`;
        editingSelectedRound = `db:${prefix}_2026_spring`;
        modeSelect.value = editingSelectedRound;
      } else if (editingSubjectId === 'public_health' || (sub && sub.hasPublicHealthModes)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="db:public_health_exercise_round1">演習問題・第1回（20問）</option>
          <option value="db:public_health_exercise_round2">演習問題・第2回（20問）</option>
          <option value="db:public_health_exercise_round3">演習問題・第3回（20問）</option>
          <option value="db:public_health_exercise_round4">演習問題・第4回（20問）</option>
          <option value="db:public_health_exercise_round5">演習問題・第5回（20問）</option>
          <option value="db:public_health_exercise_round6">演習問題・第6回（20問）</option>
          <option value="db:public_health_exercise_round7">演習問題・第7回（20問）</option>
          <option value="db:public_health_exercise_round8">演習問題・第8回（20問）</option>
          <option value="db:public_health_national">模擬国家試験</option>
          <option value="db:public_health_selfstudy">自習問題</option>
          <option value="db:public_health_person">人物問題</option>
        `;
        editingSelectedRound = 'db:public_health_exercise_round1';
        modeSelect.value = editingSelectedRound;
      } else if (editingSubjectId === 'public_health_nursing' || (sub && sub.hasPHNModes)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="basic">練習問題</option>
          <option value="exercise">演習問題</option>
        `;
        editingSelectedRound = 'basic';
        modeSelect.value = 'basic';
      } else if (editingSubjectId === 'nursing_method' || (sub && sub.hasNursingModes)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = `
          <option value="1">第1回演習問題</option>
          <option value="2">第2回演習問題</option>
          <option value="3">第3回演習問題</option>
          <option value="4">第4回演習問題</option>
          <option value="5">第5回演習問題</option>
          <option value="6">第6回演習問題</option>
          <option value="7">第7回演習問題</option>
          <option value="8">第8回演習問題</option>
          <option value="9">第9回演習問題</option>
          <option value="10">第10回演習問題</option>
          <option value="quiz">小テスト演習問題</option>
        `;
        editingSelectedRound = '1';
        modeSelect.value = '1';
      } else if (editingSubjectId === 'psychology' || (sub && sub.hasRounds)) {
        modeSelector.classList.remove('hidden');
        modeSelect.innerHTML = Array.from({length: 10}, (_, i) => `<option value="${i+1}">第${i+1}回</option>`).join('') + `<option value="quiz">小テスト</option>`;
        editingSelectedRound = '1';
        modeSelect.value = '1';
      } else {
        modeSelector.classList.add('hidden');
        editingSelectedRound = null;
      }
    }

    function changeEditorMode(roundVal) {
      editingSelectedRound = roundVal;
      const editorSearch = document.getElementById('editor-question-search');
      if (editorSearch) editorSearch.value = '';
      loadQuestionsForEditor();
    }

    function loadQuestionsForEditor() {
      if (editingCategory === 'flashcard') {
        const rawFc = fetchFlashcardDataForSubject(editingSubjectId);
        editingQuestionsList = rawFc.map((item, idx) => ({
          id: item.id || `fc_${editingSubjectId}_${idx}`,
          word: item.word || "単語",
          meaning: item.meaning || "意味",
          exp: item.exp || "解説はありません。",
          visible: item.visible !== false
        }));
        renderEditorQuestionsList();
        return;
      }

      let rawData = [];

      if (editingSelectedRound && editingSelectedRound.startsWith('db:')) {
        const dbKey = editingSelectedRound.slice(3);
        rawData = window.QUIZ_DB[dbKey] || [];
        if (editingSubjectId === 'biochemistry' && dbKey === 'biochemistry_2026_autumn' && rawData.length === 0 && typeof window.getBiochemistryQuestionsAutumn === 'function') {
          rawData = window.getBiochemistryQuestionsAutumn();
          if (Array.isArray(rawData) && rawData.length) window.QUIZ_DB[dbKey] = rawData;
        }
        const anatomyLoaders = {
          anatomy_quiz_2026_autumn: 'getAnatomyQuizQuestionsAutumn',
          anatomy_practice_2026_autumn: 'getAnatomyPracticeQuestionsAutumn',
          anatomy_integrated_2026_autumn: 'getAnatomyIntegratedQuestionsAutumn'
        };
        if (editingSubjectId === 'anatomy' && anatomyLoaders[dbKey] && rawData.length === 0 && typeof window[anatomyLoaders[dbKey]] === 'function') {
          rawData = window[anatomyLoaders[dbKey]]();
          if (Array.isArray(rawData) && rawData.length) window.QUIZ_DB[dbKey] = rawData;
        }
      } else if (editingSubjectId === 'biochemistry') {
        const dbKey = (editingSelectedRound === 'keyboard') ? 'biochemistry_keyboard' : 'biochemistry';
        rawData = window.QUIZ_DB[dbKey] || [];
        if (rawData.length === 0 && typeof window.getBiochemistryQuestions === 'function') rawData = window.getBiochemistryQuestions();
      } else if (editingSubjectId === 'physiology') {
        const physiologyEditorKey = ['physiology_2026_spring_past', 'physiology_2026_spring_quiz',
          'physiology_2026_autumn_past', 'physiology_2026_autumn_quiz'].includes(editingSelectedRound)
          ? editingSelectedRound : 'physiology_2026_autumn_past';
        const isSpring = physiologyEditorKey.includes('2026_spring');
        const isQuiz = physiologyEditorKey.endsWith('_quiz');
        const getter = isSpring
          ? window.getPhysiologyQuestions
          : (isQuiz ? window.getPhysiologyQuestionsAutumnQuiz : window.getPhysiologyAutumnPastQuestions);
        const fetched = typeof getter === 'function'
          ? (isSpring ? getter(isQuiz ? 'quiz' : 'past') : getter())
          : [];
        const savedData = window.QUIZ_DB[physiologyEditorKey];
        // 学期別キーに保存されたデータだけを編集対象にする。
        // 旧キー physiology_past / physiology_quiz は春学期データとの混在を避けるため参照しない。
        if (Array.isArray(fetched) && fetched.length > 0) rawData = fetched;
        if (Array.isArray(savedData) && savedData.length > 0) rawData = savedData;
      } else if (editingSubjectId === 'public_health') {
        const dbKey = `public_health_${editingSelectedRound || 'past'}`;
        rawData = window.QUIZ_DB[dbKey] || [];
      } else if (editingSubjectId === 'public_health_nursing') {
        const dbKey = `public_health_nursing_${editingSelectedRound || 'basic'}`;
        rawData = window.QUIZ_DB[dbKey] || [];
      } else if (editingSubjectId === 'nursing_method' && typeof window.getNursingQuestions === 'function') {
        const fetched = window.getNursingQuestions(editingSelectedRound || 'all');
        if (fetched && fetched.length > 0) rawData = fetched;
      } else if (editingSubjectId === 'psychology' && typeof window.getQuestions === 'function') {
        const fetched = window.getQuestions(editingSelectedRound || 'all');
        if (fetched && fetched.length > 0) rawData = fetched;
      } else {
        rawData = window.QUIZ_DB[editingSubjectId] || [];
      }

      if (editingSubjectId === 'physiology' || editingSubjectId === 'biochemistry' || editingSubjectId === 'public_health' || editingSubjectId === 'public_health_nursing') {
        editingQuestionsList = [...rawData];
      } else if (editingSelectedRound) {
        editingQuestionsList = rawData.filter(q => q.round == editingSelectedRound);
      } else {
        editingQuestionsList = [...rawData];
      }

      editingQuestionsList = editingQuestionsList.map(q => normalizeQuestion(q)).filter(Boolean);
      renderEditorQuestionsList();
    }

    function renderEditorQuestionsList() {
      const container = document.getElementById('editor-questions-list');
      if (!container) return;
      const searchInput = document.getElementById('editor-question-search');
      if (searchInput && searchInput.dataset.searchBound !== 'true') {
        searchInput.addEventListener('input', renderEditorQuestionsList);
        searchInput.dataset.searchBound = 'true';
      }
      const searchQuery = (searchInput?.value || '').trim().toLocaleLowerCase();
      const filteredItems = editingQuestionsList
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => {
          const searchable = editingCategory === 'flashcard'
            ? [item.word, item.meaning, item.exp].join(' ')
            : [item.q, Array.isArray(item.options) ? item.options.join(' ') : ''].join(' ');
          return searchable.toLocaleLowerCase().includes(searchQuery);
        });


      if (editingCategory === 'flashcard') {
        if (editingQuestionsList.length === 0 || filteredItems.length === 0) {
          const message = editingQuestionsList.length === 0
            ? '暗記カードが登録されていません。「＋ 問題を追加」から追加できます。'
            : '検索条件に一致する暗記カードはありません。';
          container.innerHTML = `<div class="p-6 text-center text-slate-500 text-xs">${message}</div>`;
          return;
        }

        container.innerHTML = filteredItems.map(({ item, index: idx }) => `
          <div class="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 relative">
            <div class="flex justify-between items-center pb-2 border-b border-slate-800">
              <span class="text-xs font-bold text-amber-400 font-mono">カード ${idx + 1}</span>
              <div class="flex items-center gap-2">
                <button onclick="toggleFlashcardCardVisibility(${idx})" class="px-2 py-0.5 rounded text-[10px] font-bold transition ${item.visible !== false ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-500 border border-slate-700'}">
                  ${item.visible !== false ? '表示' : '非表示'}
                </button>
                <button onclick="removeQuestionFromEditor(${idx})" class="text-xs text-rose-400 hover:text-rose-300 transition">削除</button>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-[10px] text-amber-400 font-medium block">表面（単語・用語）:</label>
              <input type="text" value="${item.word || ''}" onchange="updateEditorQData(${idx}, 'word', this.value)" placeholder="例: 心筋梗塞" class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500">
            </div>

            <div class="space-y-1">
              <label class="text-[10px] text-amber-400 font-medium block">裏面（意味・定義）:</label>
              <textarea onchange="updateEditorQData(${idx}, 'meaning', this.value)" placeholder="例: 冠動脈の閉塞により心筋細胞が壊死する病態..." class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500 h-16">${item.meaning || ''}</textarea>
            </div>

            <div class="space-y-1">
              <label class="text-[10px] text-slate-400 block">補足解説:</label>
              <textarea onchange="updateEditorQData(${idx}, 'exp', this.value)" placeholder="例: 心電図ではST上昇がみられる..." class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500 h-14">${item.exp || ''}</textarea>
            </div>
          </div>
        `).join('');
        return;
      }

      if (editingQuestionsList.length === 0 || filteredItems.length === 0) {
        const message = editingQuestionsList.length === 0
          ? '問題が登録されていません。「＋ 問題を追加」から追加できます。'
          : '検索条件に一致する問題はありません。';
        container.innerHTML = `<div class="p-6 text-center text-slate-500 text-xs">${message}</div>`;
        return;
      }

      const isBiochemistryKeyboard = (editingSubjectId === 'biochemistry' && (editingSelectedRound === 'keyboard' || editingSelectedRound === 'db:biochemistry_keyboard'));

      container.innerHTML = filteredItems.map(({ item: q, index: idx }) => {
        const isKeyboardMode = isBiochemistryKeyboard || q.enableKeyboard;

        return `
        <div class="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 relative">
          <div class="flex justify-between items-center pb-2 border-b border-slate-800">
            <span class="text-xs font-bold text-amber-400 font-mono">第 ${idx + 1} 問</span>
            <button onclick="removeQuestionFromEditor(${idx})" class="text-xs text-rose-400 hover:text-rose-300 transition">削除</button>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] text-slate-400 block">問題文:</label>
            <textarea onchange="updateEditorQData(${idx}, 'q', this.value)" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500 h-16">${q.q}</textarea>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] text-slate-400 block">画像:</label>
            <input type="file" accept="image/*" onchange="handleImageFileUpload(${idx}, this)" class="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-amber-500/10 file:text-amber-300 hover:file:bg-amber-500/20 cursor-pointer">
            ${q.image ? `
              <div class="mt-2 flex items-center gap-3">
                <img src="${q.image}" class="max-h-20 rounded border border-slate-700 object-contain">
                <button onclick="removeEditorImage(${idx})" class="px-2 py-1 bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded text-[10px] transition">画像を削除</button>
              </div>
            ` : ''}
          </div>

          ${!isKeyboardMode ? `
            <div class="space-y-1">
              <label class="text-[10px] text-slate-400 block">選択肢 (カンマ区切り):</label>
              <input type="text" value="${(q.options || []).join(', ')}" onchange="updateEditorQData(${idx}, 'options', this.value)" placeholder="選択肢1, 選択肢2, 選択肢3, 選択肢4" class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500">
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="text-[10px] text-slate-400 block">正解の番号 (0始まり, 複数可):</label>
                <input type="text" value="${(q.answers || []).join(', ')}" onchange="updateEditorQData(${idx}, 'answers', this.value)" placeholder="例: 0 または 0, 2" class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500 font-mono">
              </div>
              <div>
                <label class="text-[10px] text-slate-400 block">キーボード解答対応:</label>
                <select onchange="updateEditorQData(${idx}, 'enableKeyboard', this.value === 'true')" class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500">
                  <option value="false" ${!q.enableKeyboard ? 'selected' : ''}>無効 (選択肢)</option>
                  <option value="true" ${q.enableKeyboard ? 'selected' : ''}>有効 (記述入力)</option>
                </select>
              </div>
            </div>
          ` : ''}

          <div class="space-y-1">
            <label class="text-[10px] text-slate-400 block">記述用正解キーワード (省略時は正解選択肢を判定):</label>
            <input type="text" value="${q.keyword || ''}" onchange="updateEditorQData(${idx}, 'keyword', this.value)" placeholder="例: クエン酸回路" class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500">
          </div>

          <div class="space-y-1">
            <label class="text-[10px] text-slate-400 block">解説:</label>
            <textarea onchange="updateEditorQData(${idx}, 'exp', this.value)" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-500 h-14">${q.exp || ''}</textarea>
          </div>
        </div>
      `;
      }).join('');
    }

    function toggleFlashcardCardVisibility(idx) {
      if (!editingQuestionsList[idx]) return;
      editingQuestionsList[idx].visible = !(editingQuestionsList[idx].visible !== false);
      renderEditorQuestionsList();
    }

    function handleImageFileUpload(idx, input) {
      const file = input.files && input.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(e) {
        updateEditorQData(idx, 'image', e.target.result);
        renderEditorQuestionsList();
      };
      reader.readAsDataURL(file);
    }

    function removeEditorImage(idx) {
      updateEditorQData(idx, 'image', '');
      renderEditorQuestionsList();
    }

    function updateEditorQData(idx, field, value) {
      if (!editingQuestionsList[idx]) return;

      if (field === 'options') {
        editingQuestionsList[idx].options = value.split(',').map(s => s.trim()).filter(Boolean);
      } else if (field === 'answers') {
        editingQuestionsList[idx].answers = value.split(',').map(s => parseInt(s.trim(), 10)).filter(v => !isNaN(v));
      } else {
        editingQuestionsList[idx][field] = value;
      }
    }

    function addNewQuestionToEditor() {
      if (editingCategory === 'flashcard') {
        editingQuestionsList.push({
          id: `fc_${editingSubjectId}_${Date.now()}`,
          word: "新規単語",
          meaning: "単語の意味を入力してください",
          exp: "補足解説を入力してください",
          visible: true
        });
      } else {
        const isKeyboard = (editingSubjectId === 'biochemistry' && (editingSelectedRound === 'keyboard' || editingSelectedRound === 'db:biochemistry_keyboard'));
        editingQuestionsList.push({
          q: "新しい問題文を入力してください",
          options: isKeyboard ? [] : ["選択肢1", "選択肢2", "選択肢3", "選択肢4"],
          answers: isKeyboard ? [] : [0],
          exp: "解説を入力してください",
          image: "",
          enableKeyboard: isKeyboard,
          keyword: "",
          round: editingSelectedRound || null
        });
      }
      renderEditorQuestionsList();
    }

    function removeQuestionFromEditor(idx) {
      if (confirm("この問題を削除しますか？")) {
        editingQuestionsList.splice(idx, 1);
        renderEditorQuestionsList();
      }
    }

    function saveEditedQuestions() {
      if (!editingSubjectId) return;

      if (editingCategory === 'flashcard') {
        window.FLASHCARD_DB[editingSubjectId] = [...editingQuestionsList];
        callNurseLineApi(`/api/admin/flashcard_db/${encodeURIComponent(editingSubjectId)}`, { data: editingQuestionsList }, 'PUT').then(() => {
          alert("暗記カードデータをFirebaseに保存しました。");
          closeQuestionsEditorModal();
        }).catch(err => {
          console.error("暗記カード保存エラー:", err);
          alert("暗記カードデータの保存に失敗しました。");
        });
        return;
      }

      let saveDbKey = editingSubjectId;
      if (editingSelectedRound && editingSelectedRound.startsWith('db:')) {
        saveDbKey = editingSelectedRound.slice(3);
      } else if (editingSubjectId === 'biochemistry') {
        saveDbKey = (editingSelectedRound === 'keyboard') ? 'biochemistry_keyboard' : 'biochemistry';
      } else if (editingSubjectId === 'physiology' && editingSelectedRound) {
        saveDbKey = ['physiology_2026_spring_past', 'physiology_2026_spring_quiz',
          'physiology_2026_autumn_past', 'physiology_2026_autumn_quiz'].includes(editingSelectedRound)
          ? editingSelectedRound : 'physiology_2026_autumn_past';
      } else if (editingSubjectId === 'public_health' && editingSelectedRound) {
        saveDbKey = `public_health_${editingSelectedRound}`;
      } else if (editingSubjectId === 'public_health_nursing' && editingSelectedRound) {
        saveDbKey = `public_health_nursing_${editingSelectedRound}`;
      }

      let rawData = window.QUIZ_DB[saveDbKey] || [];

      if ((editingSelectedRound && editingSelectedRound.startsWith('db:')) || editingSubjectId === 'physiology' || editingSubjectId === 'biochemistry' || editingSubjectId === 'public_health' || editingSubjectId === 'public_health_nursing') {
        rawData = [...editingQuestionsList];
      } else if (editingSelectedRound) {
        rawData = rawData.filter(q => q.round != editingSelectedRound);
        rawData = rawData.concat(editingQuestionsList);
      } else {
        rawData = [...editingQuestionsList];
      }

      window.QUIZ_DB[saveDbKey] = rawData;
      npScheduleQuizStarRefresh();
      npRefreshQuizStars();
      renderSubjectList();
      callNurseLineApi(`/api/admin/quiz_db/${encodeURIComponent(saveDbKey)}`, { data: rawData }, 'PUT').then(() => {
        npRefreshQuizStars();
        renderSubjectList();
        alert("演習テスト問題をFirebaseに保存しました。");
        closeQuestionsEditorModal();
      }).catch(err => {
        console.error("問題保存エラー:", err);
        alert("問題データの保存に失敗しました。");
      });
    }

    function closeQuestionsEditorModal() {
      document.getElementById('modal-questions-editor').classList.add('hidden');
    }

    // =========================================================
    //  初期化・リアルタイム同期
    // =========================================================
    window.addEventListener('DOMContentLoaded', () => {
      // 最初にホームを表示する。訪問記録やFirebase同期の失敗で起動全体を止めない。
      document.documentElement.classList.add('np-bottom-menu-enabled');
      try { localStorage.setItem('nurse_plus_bottom_menu_enabled', 'true'); } catch (_) {}
      const initialDashboard = document.getElementById('screen-dashboard-bottom-menu');
      try {
        showDashboard();
      } catch (error) {
        console.error('[Nurse＋] ホーム画面の初期表示に失敗:', error);
        if (initialDashboard) initialDashboard.classList.remove('hidden');
      }

      // 以下はホーム表示に必須ではない初期化。個別に失敗を隔離する。
      try { initVisitorTracking(); }
      catch (error) { console.warn('[Nurse＋] 訪問記録の初期化をスキップ:', error); }
      try { initRealtimeSync(); }
      catch (error) { console.warn('[Nurse＋] Firebaseリアルタイム同期の初期化をスキップ:', error); }
      try { initSubjectPageSwipe(); }
      catch (error) { console.warn('[Nurse＋] 科目ページ操作の初期化をスキップ:', error); }

      try {
        if (localStorage.getItem('notice_read_status') === 'read') {
          const redDot = document.getElementById('notice-red-dot');
          if (redDot) redDot.classList.add('hidden');
        }
      } catch (error) {
        console.warn('[Nurse＋] お知らせ既読状態の読み込みをスキップ:', error);
      }

      const startBtn = document.getElementById("startButton");
      if (startBtn) {
        startBtn.addEventListener("click", () => {
          const selectedValue = document.getElementById("roundSelect").value;
          currentRound = (selectedValue === "all") ? null : selectedValue;

          if (currentSubject.id === 'psychology' && typeof window.getQuestions === "function") {
            const currentQuestions = window.getQuestions(selectedValue, currentSemester);
            if (Array.isArray(currentQuestions) && currentQuestions.length > 0) {
              window.QUIZ_DB.psychology = currentQuestions;
            }
          } else if (currentSubject.id === 'pharmacology') {
            if (currentPharmacologyMode === 'nurse_national_6years') {
              if (typeof window.getPharmacologyNurseNational6YearsQuestions === 'function') {
                window.QUIZ_DB.pharmacology = window.getPharmacologyNurseNational6YearsQuestions();
              }
            } else {
              const key = `pharmacology_${currentPharmacologyMode}_${currentSemester === '2026_autumn' ? '2026_autumn' : '2026_spring'}`;
              if (Array.isArray(window.QUIZ_DB[key])) window.QUIZ_DB.pharmacology = window.QUIZ_DB[key];
            }
          } else if (currentSubject.id === 'gerontological_nursing_intro' || currentSubject.id === 'adult_nursing_intro') {
        showNursingOverviewModeSelectionScreen();
      } else if (currentSubject.id === 'nursing_method_3') {
            const key = `nursing_method_3_${currentNursingMethod3Mode}_${currentSemester === '2026_autumn' ? '2026_autumn' : '2026_spring'}`;
            if (Array.isArray(window.QUIZ_DB[key])) window.QUIZ_DB.nursing_method_3 = window.QUIZ_DB[key];
          } else if (currentSubject.id === 'nursing_method' && typeof window.getNursingQuestions === "function") {
            const currentQuestions = window.getNursingQuestions(selectedValue, currentSemester);
            if (Array.isArray(currentQuestions) && currentQuestions.length > 0) {
              window.QUIZ_DB.nursing_method = currentQuestions;
            }
          }
          showStartScreen();
        });
      }
    });

    function initRealtimeSync() {
      db.ref('subjects').on('value', (snapshot) => {
        const val = snapshot.val();
        if (val && Array.isArray(val)) {
          subjects = [...val];
          // Firebase側の既存一覧で、コードに追加済みの標準科目が消えないよう不足分だけ補完する。
          let addedDefaultSubjects = false;
          defaultSubjects.forEach(defaultSubject => {
            if (!subjects.some(subject => subject && subject.id === defaultSubject.id)) {
              subjects.push({ ...defaultSubject });
              addedDefaultSubjects = true;
            }
          });
          try { localStorage.setItem(SUBJECTS_CACHE_KEY, JSON.stringify(subjects)); } catch (_) {}
          // 不足科目があった場合のみ保存し、既存の表示設定・並び順は変更しない。
          if (addedDefaultSubjects) saveSubjectsToStorage();
        } else {
          saveSubjectsToStorage();
        }
        renderSubjectList();
        if (currentSubjectPageIndex === 1) {
          renderFlashcardSubjectList();
        }
        if (!document.getElementById('modal-admin').classList.contains('hidden')) {
          renderAdminDragList();
        }
      });

      db.ref('quiz_db').on('value', (snapshot) => {
        const val = snapshot.val();
        if (val) {
          Object.keys(val).forEach(subId => {
            if (subId === 'pharmacology_nurse_national_6years') return;
            if (subId === 'nutrition_exercise_2026_autumn') return;
            if (subId === 'biochemistry_fill') return;
            window.QUIZ_DB[subId] = val[subId];
          });
          // Firebaseの問題データが届いた後、ホーム科目カードの星も必ず再判定する。
          npScheduleQuizStarRefresh();
          renderSubjectList();
          requestAnimationFrame(() => {
            npRefreshQuizStars();
            renderSubjectList();
          });
        } else {
          // 初回の空レスポンスでも、後続の読み込み完了時に再描画できるようにする。
          npRefreshQuizStars();
          renderSubjectList();
        }
      });

      db.ref('flashcard_db').on('value', (snapshot) => {
        const val = snapshot.val();
        if (val) {
          Object.keys(val).forEach(subId => {
            window.FLASHCARD_DB[subId] = val[subId];
          });
        }
      });

      db.ref('notices').on('value', (snapshot) => {
        const val = snapshot.val();
        const container = document.getElementById('notice-list-container');
        const adminManageContainer = document.getElementById('admin-notice-manage-list');
        const noticeArray = val ? Object.keys(val).map(key => ({
          id: key,
          ...val[key]
        })).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)) : [];
        applyNoticeSnapshot(noticeArray);

        if (val) {
          if (container) {
            container.innerHTML = noticeArray.map(item => `
              <div class="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div class="text-[10px] text-amber-400 font-mono">${item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'お知らせ'}</div>
                <div class="font-semibold text-slate-100">${item.title}</div>
                <p class="text-slate-400 text-[11px] font-light whitespace-pre-wrap">${item.content}</p>
              </div>
            `).join('');
          }

          if (adminManageContainer) {
            adminManageContainer.innerHTML = noticeArray.map(item => `
              <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                <div class="overflow-hidden pr-2">
                  <div class="text-[10px] text-amber-400/80 font-mono">${item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}</div>
                  <div class="text-xs font-medium text-slate-200 truncate">${item.title}</div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${item.lineNoticeId && item.scheduledAt && new Date(item.scheduledAt).getTime() > Date.now() ? `<button onclick="editAdminNotice('${item.id}')" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white border border-sky-400 rounded-md text-[10px] font-semibold shadow-sm transition">編集</button>` : ''}
                  <button onclick="deleteAdminNotice('${item.id}')" class="px-2 py-1 bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded text-[10px] font-medium transition">
                    削除
                  </button>
                </div>
              </div>
            `).join('');
          }

        } else {
          if (container) {
            container.innerHTML = '<div class="text-slate-500 text-[11px] text-center py-3">現在、投稿されたお知らせはありません。</div>';
          }
          if (adminManageContainer) {
            adminManageContainer.innerHTML = `<div class="text-slate-500 text-[11px] text-center py-2">現在、投稿されたお知らせはありません。</div>`;
          }
        }
      });
    }

    function prepareDrawerSettingsDropdown() {
      const content = document.getElementById('drawer-settings-content');
      const accordion = document.getElementById('settings-accordion');
      const modal = document.getElementById('user-settings-modal');
      if (content && accordion && accordion.parentElement !== content) {
        content.appendChild(accordion);
      }
      if (modal) modal.classList.add('hidden');
    }

    function openUserSettings() {
      prepareDrawerSettingsDropdown();
      const drawerSettings = document.getElementById('drawer-settings-accordion');
      const toggle = document.getElementById('drawer-settings-toggle');
      const content = document.getElementById('drawer-settings-content');
      if (!drawerSettings || !content) return;
      drawerSettings.open = !drawerSettings.open;
      if (toggle) toggle.setAttribute('aria-expanded', String(drawerSettings.open));
      content.setAttribute('aria-hidden', String(!drawerSettings.open));
      const chevron = document.getElementById('drawer-settings-chevron');
      if (chevron) chevron.style.transform = drawerSettings.open ? 'rotate(180deg)' : '';
    }

    function closeUserSettings() {
      const overlay = document.getElementById('user-settings-overlay');
      const modal = document.getElementById('user-settings-modal');
      if (overlay) overlay.classList.add('hidden');
      if (modal) modal.classList.add('hidden');
      closeThemeSettingsPage();
      closeSettingsDetail();
    }

    function openThemeSettingsPage() {
      const overlay = document.getElementById('np-theme-settings-overlay');
      const modal = document.getElementById('np-theme-settings-modal');
      if (!overlay || !modal) return;
      // Theme settings must appear above both the hamburger drawer and bottom-menu settings.
      overlay.style.zIndex = '120';
      modal.style.zIndex = '121';
      overlay.classList.remove('hidden');
      modal.classList.remove('hidden');
    }

    function closeThemeSettingsPage() {
      const overlay = document.getElementById('np-theme-settings-overlay');
      const modal = document.getElementById('np-theme-settings-modal');
      if (overlay) overlay.classList.add('hidden');
      if (modal) modal.classList.add('hidden');
    }

    // 文字サイズ設定は文字だけに反映し、remベースのモーダル寸法は拡大しない
    function applyNurseTextScale(value) {
      const scale = Math.max(0.85, Math.min(1.2, Number(value) / 100 || 1));
      const root = document.documentElement;
      root.style.fontSize = '100%';
      root.dataset.npTextScale = String(scale);
      window.__nurseTextScale = scale;

      // 100% はCSS本来の文字サイズをそのまま使う。
      // 初期表示時に計算済みサイズをインライン指定すると、
      // CSSの読み込み順によって科目名などのサイズが固定されるため。
      if (scale === 1) return;

      const excluded = 'script,style,link,meta,svg,path,input,textarea,select,option';
      const applyTo = (element) => {
        if (!(element instanceof HTMLElement) || element.matches(excluded) || element.closest('[data-np-text-scale-exclude]')) return;
        if (!element.dataset.npBaseFontSize) {
          const current = parseFloat(getComputedStyle(element).fontSize) || 16;
          element.dataset.npBaseFontSize = String(current / (window.__nurseTextScale || 1));
        }
        element.style.fontSize = (Number(element.dataset.npBaseFontSize) * scale) + 'px';
      };
      document.querySelectorAll('body *').forEach(applyTo);
    }
    if (!window.__nurseTextScaleObserver) {
      window.__nurseTextScaleObserver = new MutationObserver(records => {
        const scale = Number(document.documentElement.dataset.npTextScale || 1);
        if (scale === 1) return;
        records.forEach(record => record.addedNodes.forEach(node => {
          if (!(node instanceof HTMLElement)) return;
          applyNurseTextScale(scale * 100);
        }));
      });
      window.__nurseTextScaleObserver.observe(document.documentElement, { childList: true, subtree: true });
      document.addEventListener('DOMContentLoaded', () => {
        applyNurseTextScale(Number(document.documentElement.dataset.npTextScale || 1) * 100);
      }, { once: true });
    }

    function openSettingsDetail(type) {
      const overlay = document.getElementById('np-settings-detail-overlay');
      const modal = document.getElementById('np-settings-detail-modal');
      const title = document.getElementById('np-settings-detail-title');
      const body = document.getElementById('np-settings-detail-body');
      if (!overlay || !modal || !title || !body) return;
      const loggedIn = Boolean(localStorage.getItem('nurse_line_user_session'));
      const noticeEnabled = localStorage.getItem('nurse_plus_in_app_notices') !== 'off';
      const textSize = Number(localStorage.getItem('nurse_plus_text_size') || 100);
      const lineAccountName = (localStorage.getItem('nurse_line_user_name') || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      const reducedMotion = document.documentElement.classList.contains('np-accessibility-reduced-motion');
      const getStudyKeys = () => {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('history_accuracy_') || ['study_days','study_streak','study_last_date','evo_today_done'].includes(key))) keys.push(key);
        }
        return keys;
      };
      const pages = {
        account: {
          title: 'アカウント',
          body: '<div class="rounded-xl border border-violet-100 bg-violet-50/70 p-3"><div class="font-semibold text-slate-700">LINEアカウント情報</div><p class="mt-2 text-sm">LINE表示名：<span class="font-semibold">' + (lineAccountName || '取得できていません') + '</span></p><p class="mt-1 text-sm">LINEログイン状態：' + (loggedIn ? 'ログイン済み' : '未ログイン') + '</p><p class="mt-1 text-xs text-slate-500">表示名はLINE連携時に取得した情報です。表示名を変更する場合はLINE側のプロフィールを変更してください。</p><a href="https://nurse-line-system.onrender.com/auth/line" class="mt-3 inline-flex rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm text-emerald-700">LINEログイン／連携 ↗</a>' + (loggedIn ? '<button type="button" id="np-account-line-unlink" class="mt-3 w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-700">LINE連携を解除</button><p class="mt-2 text-xs text-slate-500">この端末のLINEログイン情報のみ解除します。学習記録は削除されません。</p>' : '') + '</div><div class="mt-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><div class="font-semibold text-slate-700">複数端末で同期</div><p class="mt-1 text-sm text-slate-600">LINEログインした端末間で学習履歴を共有します。</p><button type="button" id="np-account-sync" class="mt-3 np-settings-entry"><span>今すぐ同期</span><span aria-hidden="true">↻</span></button><p id="np-account-sync-status" class="mt-2 text-xs text-slate-500" role="status" aria-live="polite">' + (loggedIn ? '同期するにはサーバー側のFirebase設定が必要です。' : '同期するには先にLINEログインしてください。') + '</p></div>'
        },
        audio: {
          title: 'オーディオ',
          body: '<p>操作音や正解・不正解のサウンドを自分好みに調整できます。設定はこの端末に保存されます。</p><div class="mt-3 space-y-3"><label class="flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><span><span class="block font-medium text-slate-700">効果音</span><span class="block text-xs text-slate-500 mt-1">タップ・選択・画面操作・正解・不正解のサウンド</span></span><input id="quiz-sfx-toggle" type="checkbox" role="switch" aria-label="効果音" class="np-toggle-switch" ' + (npAudio.sfx ? 'checked' : '') + '></label><label class="flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><span><span class="block font-medium text-slate-700">桑名モード</span><span class="block text-xs text-slate-500 mt-1">ON：今回追加したWAV ／ OFF：従来の効果音</span></span><input id="quiz-answer-voice-toggle" type="checkbox" role="switch" aria-label="桑名モード" class="np-toggle-switch" ' + (npAudio.answerVoice ? 'checked' : '') + '></label><label class="block rounded-xl border border-violet-100 bg-violet-50/70 p-3"><span class="flex items-center justify-between gap-3"><span class="font-medium text-slate-700">音量</span><span id="quiz-audio-volume-label" class="text-xs text-slate-500">' + Math.round(npAudio.volume * 100) + '%</span></span><input id="quiz-audio-volume" type="range" min="0" max="100" value="' + Math.round(npAudio.volume * 100) + '" class="mt-3 w-full accent-violet-500" aria-label="音量"></label><button type="button" id="quiz-audio-mute" class="w-full rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-semibold text-violet-700">' + (npAudio.muted ? '音をオンにする' : 'すべての音をオフにする') + '</button></div><p class="mt-3 text-xs text-slate-500">BGMは使用せず、操作音と正解・不正解の効果音のみ再生します。端末の設定やブラウザの仕様により、最初の操作が必要な場合があります。</p>'
        },
        notifications: {
          title: '通知設定',
          body: '<p>アプリ内のお知らせ表示に関する設定です。</p><label class="mt-3 flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><span><span class="block font-medium text-slate-700">アプリ内のお知らせ</span><span class="block text-xs text-slate-500 mt-1">この端末の設定を保存します。</span></span><input id="np-notice-toggle" type="checkbox" role="switch" aria-label="アプリ内のお知らせ" class="np-toggle-switch" ' + (noticeEnabled ? 'checked' : '') + '></label><p class="mt-3 text-xs text-slate-500">公式LINEからの配信設定は変更しません。</p>'
        },
        sync: {
          title: '学習状況を同期',
          body: '<p>LINEログインした端末間で、保存済みの学習記録を同期できます。</p><div class="mt-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><p class="font-medium text-slate-700">同期状態</p><p class="mt-1">' + (loggedIn ? 'LINEログイン済みです。データ分析画面の「今すぐ同期」から同期を実行できます。' : '同期するには先にLINEログインしてください。') + '</p></div><button type="button" onclick="closeSettingsDetail();openSettingsDetail(\'account\')" class="mt-3 np-settings-entry"><span>アカウント設定を開く</span><span aria-hidden="true">›</span></button>'
        },
        privacy: {
          title: 'プライバシー',
          body: '<p>このページでは、Nurse＋で扱う情報と利用目的について説明します。</p><div class="mt-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><div class="font-semibold text-slate-700">1. 取り扱う情報</div><ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600"><li>LINE連携時に取得するLINE表示名とログイン状態に関する情報</li><li>アプリの利用日時やアクセス回数などの利用履歴</li><li>端末に保存される演習結果、正答率、学習状況などの学習記録</li></ul><p class="mt-2 text-xs text-slate-500">アクセス履歴と学習内容の記録は別の目的で扱います。アクセス履歴には、解答した問題の内容を記録しません。</p></div><div class="mt-3 rounded-xl border border-violet-100 bg-white p-3"><div class="font-semibold text-slate-700">2. 利用目的</div><ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600"><li>LINEログイン状態やアカウント連携の確認</li><li>演習結果の表示、間違えた問題の復習、正答率や学習状況の分析</li><li>対応している機能での学習記録の同期</li><li>アクセス状況の把握と、アプリの保守・改善</li></ul></div><div class="mt-3 rounded-xl border border-violet-100 bg-white p-3"><div class="font-semibold text-slate-700">3. 保存と外部サービス</div><p class="mt-1 text-sm text-slate-600">学習記録の一部は利用中の端末のブラウザ内に保存されます。LINEログインや学習状況の同期など、機能に応じてLINEおよびアプリのサーバーやデータベースなどの外部サービスを利用します。外部サービス側で扱われる情報は、それぞれのサービスの規約・プライバシーポリシーにも従います。</p><p class="mt-2 text-sm text-slate-600">端末の共有やブラウザデータの消去により、保存状態が変わる場合があります。</p></div><div class="mt-3 rounded-xl border border-violet-100 bg-white p-3"><div class="font-semibold text-slate-700">4. 第三者提供</div><p class="mt-1 text-sm text-slate-600">法令に基づく場合などを除き、個人情報を本人の同意なく第三者へ提供しないよう取り扱います。機能提供に必要な範囲で外部サービスを利用する場合があります。</p></div><div class="mt-3 rounded-xl border border-violet-100 bg-white p-3"><div class="font-semibold text-slate-700">5. 確認・削除</div><p class="mt-1 text-sm text-slate-600">この端末に保存された対象の学習記録は、データ管理から削除できます。削除後は元に戻せません。LINEログイン情報やサーバー側の記録は、端末の学習記録を削除しても別途残る場合があります。</p><button type="button" onclick="openSettingsDetail(\'data\')" class="mt-3 np-settings-entry"><span>データ管理を開く</span><span aria-hidden="true">›</span></button></div><p class="mt-3 text-xs text-slate-500">この説明はNurse＋内の情報の扱いを案内するものです。情報の利用方法に関するお問い合わせは、公式LINEからご連絡ください。</p><a href="https://lin.ee/PUMfCax" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-700">公式LINEでお問い合わせ ↗</a>'
        },
        data: {
          title: 'データ管理',
          body: '<p>この端末に保存された学習記録の管理と、アプリのキャッシュ更新ができます。</p><div class="mt-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><div class="font-medium text-slate-700">学習記録</div><p class="mt-1">保存項目数：' + getStudyKeys().length + '件</p></div><button type="button" id="np-clear-app-cache" class="mt-3 w-full rounded-lg border border-violet-200 bg-violet-50 px-3 py-2.5 text-sm font-semibold text-violet-700">アプリのキャッシュをクリア</button><p class="mt-2 text-xs text-slate-500">古い画面が表示される場合に使用します。キャッシュとService Workerを更新します。学習記録やLINEログイン情報は削除しません。</p><p id="np-clear-app-cache-status" class="mt-2 text-xs text-slate-500" role="status" aria-live="polite"></p><button type="button" id="np-delete-study-data" class="mt-4 w-full rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">この端末の学習記録を削除</button><p class="mt-2 text-xs text-slate-500">削除すると対象記録を元に戻せません。LINEログイン情報は削除しません。</p>'
        },
        accessibility: {
          title: 'アクセシビリティ',
          body: '<p>文字の大きさをスライダーで調整できます。設定はこの端末に保存されます。</p><label class="mt-3 block rounded-xl border border-violet-100 bg-violet-50/70 p-3"><span class="flex items-center justify-between gap-3 font-medium text-slate-700"><span>文字サイズ</span><strong id="np-text-size-value">' + textSize + '%</strong></span><input id="np-text-size-slider" type="range" min="85" max="120" step="5" value="' + textSize + '" class="mt-3 w-full accent-violet-500" aria-label="文字サイズ"></label><p class="mt-2 text-xs text-slate-500">小さめ 85% ～ 標準 100% ～ 大きめ 120%</p><label class="mt-2 flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3"><span class="font-medium text-slate-700">アニメーションを減らす</span><input id="np-reduced-motion-toggle" type="checkbox" class="h-4 w-4 accent-violet-500" ' + (reducedMotion ? 'checked' : '') + '></label>'
        },
        help: {
          title: 'ヘルプ・サポート',
          body: "<div class=\"rounded-xl border border-violet-100 bg-violet-50/70 p-4\"><div class=\"font-semibold text-slate-700\">Nurse＋の使い方</div><p class=\"mt-1 text-sm text-slate-600\">科目別の問題演習、暗記カード、自分で作るマイ単語帳を利用できる看護学習サポートアプリです。利用できる科目・学期・問題形式は、アプリ内に表示される内容をご確認ください。</p><button type=\"button\" onclick=\"window.openNursePlusTutorial&&window.openNursePlusTutorial(0)\" class=\"mt-3 w-full rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-semibold text-violet-700\">チュートリアルを開く</button></div><div class=\"mt-3 rounded-xl border border-violet-100 bg-white p-3\"><div class=\"font-semibold text-slate-700\">学習を始める</div><ol class=\"mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-600\"><li>ホームまたは左上のメニューから科目を選びます。</li><li>科目内に表示される学期・問題形式・モードを選びます。選択式、記述式、穴埋め式、小テスト、演習問題など、利用できる内容は科目ごとに異なります。</li><li>画面の案内に従って回答し、結果や解説を確認して復習します。</li></ol></div><div class=\"mt-3 rounded-xl border border-violet-100 bg-white p-3\"><div class=\"font-semibold text-slate-700\">主な学習機能</div><div class=\"mt-2 space-y-3 text-sm text-slate-600\"><p><b class=\"text-slate-700\">暗記カード：</b>登録済みのカードを表面・裏面で確認し、用語や知識を復習します。通常の問題演習とは別の機能です。</p><p><b class=\"text-slate-700\">マイ単語帳：</b>左上メニューから開き、複数の単語帳を作成できます。単語・読み方・意味・メモ・例文・画像・タグ・別名を登録し、カードデザインも単語帳ごとに設定できます。</p><p><b class=\"text-slate-700\">マイ単語帳の学習：</b>選択式・記述式・○×式・組み合わせ式・暗記確認式に対応し、複数形式のミックスや出題方向・出題数・出題対象を設定できます。不正解の単語は苦手として自動記録されます。</p><p><b class=\"text-slate-700\">習得判定：</b>単語帳ごとに連続正解回数を設定できます。マイ単語帳では学習履歴・累計正答率・学習回数を保存せず、苦手単語の状態を管理します。</p><p><b class=\"text-slate-700\">マイ単語帳の保存：</b>未ログイン時は利用端末に保存し、LINEログイン中はアカウントごとに保存します。</p><p><b class=\"text-slate-700\">データ分析：</b>対応する問題演習の記録や正答率などを振り返ります。マイ単語帳の学習成績とは別管理です。</p></div></div><div class=\"mt-3 rounded-xl border border-violet-100 bg-white p-3\"><div class=\"font-semibold text-slate-700\">画面・設定について</div><div class=\"mt-2 space-y-2 text-sm text-slate-600\"><p><b class=\"text-slate-700\">左上メニュー：</b>学習ホーム、データ分析、個人演習、早押し対戦、マイ単語帳、チュートリアルなどへ移動します。</p><p><b class=\"text-slate-700\">下部メニュー：</b>設定 → 一般 → テーマ・外観でオン／オフを切り替えます。表示される項目はホーム、データ分析、お知らせ、設定です。</p><p><b class=\"text-slate-700\">アカウント：</b>LINEログイン状態や連携情報を確認します。機能ごとに保存・同期の対象が異なります。</p><p><b class=\"text-slate-700\">通知設定：</b>アプリ内のお知らせの表示を設定します。公式LINEからの配信設定とは別です。</p><p><b class=\"text-slate-700\">データ管理：</b>この端末に保存された対象の学習記録やアプリのキャッシュを管理します。削除前に説明を確認してください。</p><p><b class=\"text-slate-700\">アクセシビリティ：</b>文字サイズやアニメーションを調整します。</p></div></div><div class=\"mt-3 rounded-xl border border-violet-200 bg-violet-50/60 p-4\"><div class=\"font-semibold text-slate-700\">お問い合わせ・サポート</div><p class=\"mt-1 text-sm text-slate-600\">使い方でわからないこと、不具合の報告、改善のご要望などはNurse＋公式LINEからお問い合わせください。</p><a href=\"https://lin.ee/PUMfCax\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"mt-3 flex w-full items-center justify-center rounded-xl border border-violet-300 bg-violet-100 px-4 py-3 text-sm font-semibold text-violet-800\">公式LINEでお問い合わせ ↗</a></div>"
        },
        info: {
          title: 'アプリ情報',
          body: "<div class=\"overflow-hidden rounded-2xl border border-violet-100 bg-white\"><div class=\"bg-gradient-to-br from-violet-100 via-fuchsia-50 to-sky-50 p-5 text-center\"><div class=\"mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white bg-white/90 text-3xl font-bold text-violet-600 shadow-sm\">＋</div><div class=\"mt-3 text-xs font-semibold tracking-[.22em] text-violet-500\">NURSE PLUS</div><h3 class=\"mt-1 text-2xl font-bold text-slate-800\">Nurse＋</h3><p class=\"mt-1 text-sm text-slate-600\">看護学習サポート</p><p class=\"mt-3 text-xs leading-5 text-slate-500\">科目別の問題演習・暗記カード・オリジナル単語帳を利用できるWebアプリ</p></div><div class=\"divide-y divide-slate-100 px-4\"><div class=\"flex items-start justify-between gap-4 py-3\"><span class=\"text-sm text-slate-500\">アプリ名</span><span class=\"text-right text-sm font-semibold text-slate-700\">Nurse＋</span></div><div class=\"flex items-start justify-between gap-4 py-3\"><span class=\"text-sm text-slate-500\">アプリの種類</span><span class=\"text-right text-sm font-semibold text-slate-700\">学習用Webアプリ</span></div><div class=\"flex items-start justify-between gap-4 py-3\"><span class=\"text-sm text-slate-500\">利用方法</span><span class=\"text-right text-sm font-semibold text-slate-700\">ブラウザから利用</span></div></div></div><div class=\"mt-4\"><h3 class=\"mb-2 text-sm font-bold text-slate-700\">主な機能</h3><div class=\"grid grid-cols-2 gap-2\"><div class=\"rounded-xl border border-violet-100 bg-violet-50/70 p-3\"><div class=\"text-lg text-violet-600\">▤</div><div class=\"mt-1 text-sm font-semibold text-slate-700\">科目別の問題演習</div><p class=\"mt-1 text-xs leading-5 text-slate-500\">科目・学期ごとの問題形式や小テストに取り組む</p></div><div class=\"rounded-xl border border-fuchsia-100 bg-fuchsia-50/70 p-3\"><div class=\"text-lg text-fuchsia-600\">▧</div><div class=\"mt-1 text-sm font-semibold text-slate-700\">暗記カード</div><p class=\"mt-1 text-xs leading-5 text-slate-500\">登録済みのカードで用語や知識を復習</p></div><div class=\"rounded-xl border border-sky-100 bg-sky-50/70 p-3\"><div class=\"text-lg text-sky-600\">▤</div><div class=\"mt-1 text-sm font-semibold text-slate-700\">マイ単語帳</div><p class=\"mt-1 text-xs leading-5 text-slate-500\">自分の単語帳・カードを作成して複数形式で学習</p></div><div class=\"rounded-xl border border-emerald-100 bg-emerald-50/70 p-3\"><div class=\"text-lg text-emerald-600\">▥</div><div class=\"mt-1 text-sm font-semibold text-slate-700\">データ分析</div><p class=\"mt-1 text-xs leading-5 text-slate-500\">対応する問題演習の記録や正答率を確認</p></div><div class=\"rounded-xl border border-amber-100 bg-amber-50/70 p-3\"><div class=\"text-lg text-amber-600\">⚙</div><div class=\"mt-1 text-sm font-semibold text-slate-700\">表示・操作設定</div><p class=\"mt-1 text-xs leading-5 text-slate-500\">テーマ、下部メニュー、音量、文字サイズなどを調整</p></div></div></div><div class=\"mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3\"><h3 class=\"text-sm font-semibold text-slate-700\">ご利用について</h3><p class=\"mt-1 text-xs leading-5 text-slate-600\">利用できる科目・学期・問題形式は更新されます。最新の利用可能な内容は、アプリ内の科目一覧・各モードの表示をご確認ください。マイ単語帳は未ログイン時は端末ごと、LINEログイン中はアカウントごとに保存されます。</p></div><div class=\"mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-4\"><h3 class=\"text-sm font-semibold text-slate-700\">お問い合わせ</h3><p class=\"mt-1 text-xs leading-5 text-slate-600\">使い方の質問、不具合の報告、改善のご要望は公式LINEからご連絡ください。</p><a href=\"https://lin.ee/PUMfCax\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"mt-3 flex w-full items-center justify-center rounded-xl border border-violet-300 bg-white px-4 py-3 text-sm font-semibold text-violet-700\">公式LINEでお問い合わせ ↗</a></div>"
        }
      };
      const page = pages[type];
      if (!page) return;
      title.textContent = page.title;
      body.innerHTML = page.body;
      if (type === 'audio') npUpdateAudioUI();
      overlay.classList.remove('hidden');
      modal.classList.remove('hidden');
      body.querySelector('#np-account-line-unlink')?.addEventListener('click', () => {
        if (!window.confirm('この端末のLINE連携を解除しますか？学習記録やアプリ設定は削除されません。')) return;
        localStorage.removeItem('nurse_line_user_name');
        localStorage.removeItem('nurse_line_user_id');
        localStorage.removeItem('nurse_line_user_session');
        window.NURSE_LINE_USER_NAME = '';
        window.NURSE_LINE_SESSION = '';
        openSettingsDetail('account');
      });
      body.querySelector('#np-support-form')?.addEventListener('submit', submitSupportInquiry);
      body.querySelector('#np-notice-toggle')?.addEventListener('change', event => {
        localStorage.setItem('nurse_plus_in_app_notices', event.target.checked ? 'on' : 'off');
        const toggle = event.target;
        toggle.classList.remove('np-just-enabled', 'np-just-disabled');
        void toggle.offsetWidth;
        if (toggle.checked) {
          toggle.classList.add('np-just-enabled');
          window.setTimeout(() => toggle.classList.remove('np-just-enabled'), 900);
        } else {
          toggle.classList.add('np-just-disabled');
          window.setTimeout(() => toggle.classList.remove('np-just-disabled'), 400);
        }
      });
      body.querySelector('#np-text-size-slider')?.addEventListener('input', event => {
        const value = Number(event.target.value);
        applyNurseTextScale(value);
        localStorage.setItem('nurse_plus_text_size', String(value));
        const output = body.querySelector('#np-text-size-value');
        if (output) output.textContent = value + '%';
      });
      body.querySelector('#np-reduced-motion-toggle')?.addEventListener('change', event => {
        document.documentElement.classList.toggle('np-accessibility-reduced-motion', event.target.checked);
        localStorage.setItem('nurse_plus_reduced_motion', event.target.checked ? 'on' : 'off');
      });
      body.querySelector('#np-clear-app-cache')?.addEventListener('click', async event => {
        const button = event.currentTarget;
        const status = body.querySelector('#np-clear-app-cache-status');
        if (!window.confirm('アプリのキャッシュをクリアして、最新版を読み込み直しますか？学習記録とLINEログイン情報は削除しません。')) return;
        button.disabled = true;
        button.textContent = 'キャッシュをクリア中…';
        if (status) status.textContent = 'キャッシュとアプリの更新設定を確認しています。';
        try {
          if ('caches' in window) {
            const cacheNames = await caches.keys();
            await Promise.all(cacheNames
              .filter(name => name.startsWith('nurse-plus-pwa-'))
              .map(name => caches.delete(name)));
          }
          if ('serviceWorker' in navigator) {
            const registrations = await navigator.serviceWorker.getRegistrations();
            await Promise.all(registrations
              .filter(registration => {
                const scriptURL = registration.active?.scriptURL || registration.waiting?.scriptURL || registration.installing?.scriptURL || '';
                return scriptURL.startsWith(location.origin + '/Test-prep-workbook/');
              })
              .map(registration => registration.unregister()));
          }
          if (status) status.textContent = '完了しました。最新版を読み込み直します…';
          const refreshUrl = new URL(location.href);
          refreshUrl.searchParams.set('np_cache_refresh', String(Date.now()));
          window.setTimeout(() => location.replace(refreshUrl.toString()), 350);
        } catch (error) {
          console.error('[Nurse＋] アプリのキャッシュクリアに失敗しました:', error);
          if (status) status.textContent = '自動クリアに失敗しました。SafariのWebサイトデータから消去してください。';
          button.disabled = false;
          button.textContent = 'もう一度キャッシュをクリア';
        }
      });
      body.querySelector('#np-delete-study-data')?.addEventListener('click', () => {
        if (!window.confirm('この端末の学習記録を削除しますか？この操作は取り消せません。')) return;
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (
            key.startsWith('history_accuracy_') ||
            [
              'study_days',
              'study_streak',
              'study_last_date',
              'evo_today_done',
              'nurse_plus_study_sessions',
              'nurse_plus_accuracy_baseline',
              'nurse_plus_sync_owned_records',
              'nurse_plus_sync_last_cloud_records'
            ].includes(key)
          )) keys.push(key);
        }
        keys.forEach(key => localStorage.removeItem(key));
        closeSettingsDetail();
        openSettingsDetail('data');
      });
    }

    async function submitSupportInquiry(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const submitButton = form.querySelector('#np-support-submit');
      const status = form.querySelector('#np-support-status');
      const payload = {
        category: form.querySelector('#np-support-category')?.value || '',
        subject: form.querySelector('#np-support-subject')?.value || '',
        message: form.querySelector('#np-support-message')?.value || '',
        contact: form.querySelector('#np-support-contact')?.value || ''
      };
      if (!submitButton || !status) return;
      submitButton.disabled = true;
      submitButton.textContent = '送信中…';
      status.classList.remove('hidden');
      status.className = 'text-xs text-slate-500';
      status.textContent = '問い合わせを送信しています。';
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/support/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) throw new Error(result.message || '送信できませんでした。');
        status.className = 'text-xs text-emerald-700';
        status.textContent = result.message || '問い合わせを送信しました。';
        form.reset();
      } catch (error) {
        status.className = 'text-xs text-rose-600';
        status.textContent = error.message || '送信できませんでした。時間をおいて再度お試しください。';
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = '問い合わせを送信';
      }
    }

    async function loadSupportMessages() {
      const container = document.getElementById('admin-support-messages');
      if (!container) return;
      container.textContent = '問い合わせを読み込み中…';
      try {
        const result = await callNurseLineApi('/api/support/messages', null, 'GET');
        const messages = Array.isArray(result.messages) ? result.messages : [];
        container.replaceChildren();
        if (!messages.length) {
          const empty = document.createElement('div');
          empty.className = 'text-[11px] text-slate-500 text-center py-3';
          empty.textContent = '問い合わせはまだありません。';
          container.appendChild(empty);
          return;
        }
        messages.forEach(item => {
          const card = document.createElement('article');
          card.className = 'rounded-lg border border-slate-700 bg-slate-950/70 p-3 space-y-2';
          const top = document.createElement('div');
          top.className = 'flex flex-wrap items-center justify-between gap-2';
          const category = document.createElement('span');
          category.className = 'text-[10px] font-semibold text-violet-300';
          category.textContent = item.category || 'お問い合わせ';
          const state = document.createElement('span');
          state.className = 'text-[10px] text-amber-300';
          state.textContent = ({ new: '未確認', read: '確認済み', resolved: '対応済み' })[item.status] || '未確認';
          top.append(category, state);
          const subject = document.createElement('div');
          subject.className = 'text-xs font-semibold text-slate-100 break-words';
          subject.textContent = item.subject || '(件名なし)';
          const date = document.createElement('div');
          date.className = 'text-[10px] text-slate-500';
          date.textContent = item.createdAt ? new Date(item.createdAt).toLocaleString('ja-JP') : '';
          const message = document.createElement('p');
          message.className = 'whitespace-pre-wrap break-words text-xs leading-5 text-slate-300';
          message.textContent = item.message || '';
          card.append(top, subject, date, message);
          if (item.contact) {
            const contact = document.createElement('p');
            contact.className = 'break-words text-[10px] text-slate-400';
            contact.textContent = '返信先：' + item.contact;
            card.appendChild(contact);
          }
          const actions = document.createElement('div');
          actions.className = 'flex flex-wrap gap-2';
          [['read', '確認済みにする'], ['resolved', '対応済みにする']].forEach(([statusValue, label]) => {
            if (item.status === statusValue || (statusValue === 'read' && item.status === 'resolved')) return;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[10px] text-slate-200 hover:bg-slate-800';
            button.textContent = label;
            button.addEventListener('click', async () => {
              button.disabled = true;
              try {
                await callNurseLineApi('/api/support/messages/' + encodeURIComponent(item.id) + '/status', { status: statusValue }, 'PATCH');
                loadSupportMessages();
              } catch (error) {
                alert(error.message || '問い合わせ状態を更新できませんでした。');
                button.disabled = false;
              }
            });
            actions.appendChild(button);
          });
          card.appendChild(actions);
          container.appendChild(card);
        });
      } catch (error) {
        container.textContent = error.message || '問い合わせ一覧を取得できませんでした。';
      }
    }

    function closeSettingsDetail() {
      const overlay = document.getElementById('np-settings-detail-overlay');
      const modal = document.getElementById('np-settings-detail-modal');
      if (overlay) overlay.classList.add('hidden');
      if (modal) modal.classList.add('hidden');
    }

    // LINE連携が完了したら、開いたままのアカウント設定だけを即時更新する。
    window.addEventListener('nurse-line-login-success', () => {
      const modal = document.getElementById('np-settings-detail-modal');
      const title = document.getElementById('np-settings-detail-title');
      if (modal && !modal.classList.contains('hidden') && title?.textContent === 'アカウント') {
        openSettingsDetail('account');
      }
    });

    function toggleDrawerSettings(event) {
      if (event) event.preventDefault();
      openUserSettings();
    }

    function toggleNavDrawer() {
      const drawer = document.getElementById('nav-drawer');
      const overlay = document.getElementById('nav-overlay');
      if (!drawer || !overlay) return;
      const isOpen = !drawer.classList.contains('-translate-x-full');
      if (isOpen) {
        closeNavDrawer();
      } else {
        closeUserSettings();
        drawer.classList.remove('-translate-x-full');
        overlay.classList.remove('hidden');
      }
    }

    function closeNavDrawer() {
      const drawer = document.getElementById('nav-drawer');
      const overlay = document.getElementById('nav-overlay');
      if (drawer) drawer.classList.add('-translate-x-full');
      if (overlay) overlay.classList.add('hidden');
      closeUserSettings();
    }

    try {
      document.documentElement.classList.toggle('np-accessibility-large-text', localStorage.getItem('nurse_plus_large_text') === 'on');
      document.documentElement.classList.toggle('np-accessibility-reduced-motion', localStorage.getItem('nurse_plus_reduced_motion') === 'on');
    } catch (_) {}
    document.addEventListener('DOMContentLoaded', prepareDrawerSettingsDropdown, { once: true });

    const evoModeDefs = s => {
      if (s.id === 'biochemistry' || s.hasBiochemistryFormats) return [{key:'biochemistry_choice',label:'選択式'},{key:'biochemistry_fill',label:'穴埋め式'},{key:'biochemistry_keyboard',label:'記述式'}];
      if (s.id === 'physiology' || s.hasPhysiologyModes) return [{key:'past',label:'過去問'},{key:'quiz',label:'小テスト'}];
      if (s.id === 'anatomy' || s.hasAnatomyModes) return [{key:'basic',label:'練習問題'},{key:'applied',label:'応用問題'}];
      if (s.id === 'public_health' || s.hasPublicHealthModes) return [{key:'exercise',label:'演習問題'},{key:'national',label:'模擬国家試験'},{key:'selfstudy',label:'自習問題'},{key:'person',label:'人物問題'}];
      if (s.id === 'public_health_nursing' || s.hasPHNModes) return [{key:'basic',label:'練習問題'},{key:'exercise',label:'演習問題'}];
      if (s.id === 'pharmacology') return [{key:'exercise',label:'演習問題'},{key:'past',label:'過去問'},{key:'nurse_national_6years',label:'過去6年看護師国家試験'}];
      if (s.id === 'nursing_method_3') return [{key:'practice',label:'練習問題'},{key:'quiz',label:'小テスト'},{key:'exercise',label:'演習問題'}];
      if (s.id === 'pathology') {
        const labels = {practice:'小テスト練習',exercise:'演習問題',quiz:'小テスト',range:'小テスト範囲'};
        return Object.entries(labels).flatMap(([mode,label]) =>
          Array.from({length:13},(_,index)=>({key:`${mode}_r${index+1}`,label:`${label} 第${index+1}回`}))
        );
      }
      return [{key:'all',label:'通常'}];
    };
    window.evoModeDefs = evoModeDefs;

    function evoReadHistoryRecords(baseKey) {
      const keys = [baseKey];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(baseKey + '_')) keys.push(key);
      }
      return keys.flatMap(key => readStoredArray(key));
    }

    function evoGetStats() {
      const rows=[]; let attempts=0, sum=0, best=null;
      (subjects||[]).filter(s=>s.visible!==false && s.status!=='preparing').forEach(s=>{
        evoModeDefs(s).forEach(m=>{
          const rec=evoReadHistoryRecords(`history_accuracy_${s.id}_${m.key}`);
          if(rec.length){ const avg=Math.round(rec.reduce((a,b)=>a+b,0)/rec.length); rows.push({s,mode:m,avg}); attempts+=rec.length; sum+=rec.reduce((a,b)=>a+b,0); best=Math.max(best??0,...rec); }
        });
      });
      rows.sort((a,b)=>a.avg-b.avg);
      return {rows,attempts,avg:attempts?Math.round(sum/attempts):null,best};
    }

    let evoConditionDateIndex = 0;

    function evoGetConditionDates(){
      const dates = new Set();
      (subjects||[]).filter(s=>s.visible!==false && s.status!=='preparing').forEach(s=>{
        evoModeDefs(s).forEach(m=>{
          const rec = evoReadHistoryRecords(`history_accuracy_daily_${s.id}_${m.key}`);
          rec.forEach(x=>{ if(x && x.date) dates.add(x.date); });
        });
      });
      return Array.from(dates).sort((a,b)=>{
        const pa=a.split('/').map(Number), pb=b.split('/').map(Number);
        return new Date(pb[0],pb[1]-1,pb[2]) - new Date(pa[0],pa[1]-1,pa[2]);
      });
    }

    function evoRenderCondition(){
      const box=document.getElementById('evo-subjects');
      if(!box) return;
      const dates=evoGetConditionDates();
      if(evoConditionDateIndex >= dates.length) evoConditionDateIndex=Math.max(0,dates.length-1);
      const selectedDate=dates[evoConditionDateIndex];
      const dateEl=document.getElementById('evo-condition-date');
      const prevEl=document.getElementById('evo-condition-prev');
      const nextEl=document.getElementById('evo-condition-next');
      if(dateEl) dateEl.textContent=selectedDate || '履歴';
      if(prevEl) prevEl.disabled=!dates.length || evoConditionDateIndex>=dates.length-1;
      if(nextEl) nextEl.disabled=!dates.length || evoConditionDateIndex<=0;
      if(prevEl) prevEl.classList.toggle('opacity-40', prevEl.disabled);
      if(nextEl) nextEl.classList.toggle('opacity-40', nextEl.disabled);

      const conditionRows=[];
      (subjects||[]).filter(s=>s.visible!==false && s.status!=='preparing').forEach(s=>{
        evoModeDefs(s).forEach(m=>{
          if(selectedDate){
            const rec=evoReadHistoryRecords(`history_accuracy_daily_${s.id}_${m.key}`);
            const dayRec=rec.filter(x=>x && x.date===selectedDate);
            if(dayRec.length){
              const avg=Math.round(dayRec.reduce((a,b)=>a+Number(b.accuracy||0),0)/dayRec.length);
              conditionRows.push({s,mode:m,avg});
            }
          }else{
            const rec=evoReadHistoryRecords(`history_accuracy_${s.id}_${m.key}`);
            if(rec.length){
              const avg=Math.round(rec.reduce((a,b)=>a+Number(b||0),0)/rec.length);
              conditionRows.push({s,mode:m,avg});
            }
          }
        });
      });
      conditionRows.sort((a,b)=>a.s.name.localeCompare(b.s.name,'ja') || a.mode.label.localeCompare(b.mode.label,'ja'));
      box.innerHTML=conditionRows.length?conditionRows.map(x=>`<div><div class="flex justify-between text-[10px] mb-1"><span class="text-slate-300 truncate pr-2">${x.s.name} <span class="text-slate-500">/ ${x.mode.label}</span></span><span class="font-mono ${x.avg<70?'text-rose-400':'text-amber-400'}">${x.avg}%</span></div><div class="evo-progress"><span style="width:${x.avg}%"></span></div></div>`).join(''):`<div class="text-[11px] text-slate-500 text-center py-4">${selectedDate?'この日の演習履歴がありません。':'まだ演習履歴がありません。'}</div>`;
    }

    function evoConditionPrevDate(){
      const dates=evoGetConditionDates();
      if(evoConditionDateIndex < dates.length-1){ evoConditionDateIndex++; evoRenderCondition(); }
    }

    function evoConditionNextDate(){
      const dates=evoGetConditionDates();
      if(evoConditionDateIndex > 0){ evoConditionDateIndex--; evoRenderCondition(); }
    }

    function evoGetFirstAccuracyRecorded() {
      const byDate = {};
      Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('history_accuracy_daily_')) return;
        try {
          const records = JSON.parse(localStorage.getItem(key) || '[]');
          records.forEach(record => {
            if (!record || !record.date || !Number.isFinite(Number(record.accuracy))) return;
            if (!byDate[record.date]) byDate[record.date] = { sum: 0, count: 0 };
            byDate[record.date].sum += Number(record.accuracy);
            byDate[record.date].count += 1;
          });
        } catch (_) {}
      });
      const dates = Object.keys(byDate).sort((a, b) => {
        const pa = a.split('/').map(Number), pb = b.split('/').map(Number);
        return new Date(pa[0], pa[1] - 1, pa[2]) - new Date(pb[0], pb[1] - 1, pb[2]);
      });
      if (!dates.length) return null;
      const first = byDate[dates[0]];
      return Math.round(first.sum / first.count);
    }

    function evoRecordStudyCompletion(now, result) {
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
      const days = JSON.parse(localStorage.getItem('study_days') || '[]');
      if (!days.includes(dateStr)) {
        days.push(dateStr);
        if (days.length > 1000) days.splice(0, days.length - 1000);
        localStorage.setItem('study_days', JSON.stringify(days));
      }
      const previousDate = localStorage.getItem('study_last_date');
      let streak = Number(localStorage.getItem('study_streak') || 0);
      if (previousDate !== dateStr) {
        if (previousDate) {
          const previousParts = previousDate.split('/').map(Number);
          const previousDay = new Date(previousParts[0], previousParts[1] - 1, previousParts[2]);
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const diffDays = Math.round((today - previousDay) / 86400000);
          streak = diffDays === 1 ? streak + 1 : 1;
        } else {
          streak = 1;
        }
        localStorage.setItem('study_last_date', dateStr);
        localStorage.setItem('study_streak', String(streak));
      }

      if (localStorage.getItem('nurse_plus_accuracy_baseline') === null) {
        const firstRecordedAccuracy = evoGetFirstAccuracyRecorded();
        localStorage.setItem('nurse_plus_accuracy_baseline', String(firstRecordedAccuracy === null ? result.accRate : firstRecordedAccuracy));
      }
      const sessions = JSON.parse(localStorage.getItem('nurse_plus_study_sessions') || '[]');
      sessions.push({
        date: dateStr,
        timestamp: `${dateStr} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        score: Number(result.score || 0),
        total: Number(result.total || 0),
        accuracy: Number(result.accRate || 0),
        durationSeconds: Number(result.durationSeconds || 0)
      });
      if (sessions.length > 1000) sessions.splice(0, sessions.length - 1000);
      localStorage.setItem('nurse_plus_study_sessions', JSON.stringify(sessions));
    }

    function evoGetAccuracyTrendData() {
      const subjectList = Array.isArray(subjects) ? subjects : (Array.isArray(defaultSubjects) ? defaultSubjects : []);
      const subjectData = [];
      const allDates = new Set();

      subjectList.forEach(subject => {
        if (!subject || !subject.id) return;
        const byDate = {};
        const prefix = `history_accuracy_daily_${subject.id}_`;
        Object.keys(localStorage).forEach(key => {
          if (!key.startsWith(prefix)) return;
          try {
            const records = JSON.parse(localStorage.getItem(key) || '[]');
            if (!Array.isArray(records)) return;
            records.forEach(record => {
              if (!record || !record.date || !Number.isFinite(Number(record.accuracy))) return;
              if (!byDate[record.date]) byDate[record.date] = { sum: 0, count: 0 };
              byDate[record.date].sum += Number(record.accuracy);
              byDate[record.date].count += 1;
              allDates.add(record.date);
            });
          } catch (_) {}
        });
        const daily = {};
        Object.entries(byDate).forEach(([date, item]) => {
          daily[date] = Math.round(item.sum / item.count);
        });
        if (Object.keys(daily).length) {
          subjectData.push({
            id: subject.id,
            name: subject.name || subject.code || subject.id,
            daily
          });
        }
      });

      const sortDate = (a, b) => {
        const pa = a.split('/').map(Number), pb = b.split('/').map(Number);
        return new Date(pa[0], pa[1] - 1, pa[2]) - new Date(pb[0], pb[1] - 1, pb[2]);
      };
      const dates = Array.from(allDates).sort(sortDate).slice(-7);
      const daily = dates.map(date => {
        const values = subjectData
          .filter(subject => Number.isFinite(subject.daily[date]))
          .map(subject => subject.daily[date]);
        return {
          date,
          accuracy: values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null
        };
      });
      const subjectsWithAverages = subjectData.map(subject => {
        const values = dates.filter(date => Number.isFinite(subject.daily[date])).map(date => subject.daily[date]);
        return {
          id: subject.id,
          name: subject.name,
          daily: subject.daily,
          accuracy: values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0,
          records: values.length
        };
      });
      return { subjects: subjectsWithAverages, dates, daily };
    }

    function evoRenderAccuracyTrend() {
      const box = document.getElementById('evo-accuracy-trend');
      const summary = document.getElementById('evo-trend-summary');
      if (!box) return;
      const chart = evoGetAccuracyTrendData();
      const data = chart.subjects;
      if (!data.length || !chart.dates.length) {
        box.style.gridTemplateColumns = '';
        box.style.display = '';
        box.innerHTML = '<div class="col-span-7 text-center text-[11px] text-slate-500 py-8">まだ演習履歴がありません。</div>';
        if (summary) summary.textContent = '演習を完了すると、科目別の縦棒と日別の正答率推移が表示されます。';
        return;
      }

      const width = 1000;
      const plotTop = 12;
      const baseline = 112;
      const plotHeight = baseline - plotTop;
      const colors = ['#60a5fa', '#34d399', '#fbbf24', '#fb7185', '#c084fc', '#22d3ee', '#f97316', '#a3e635', '#f472b6', '#818cf8'];
      const lineColor = '#e879f9';
      const dayWidth = width / chart.dates.length;
      const groupWidth = dayWidth * 0.72;
      const barGap = 2;
      const barWidth = Math.max(3, Math.min(18, (groupWidth - barGap * Math.max(0, data.length - 1)) / data.length));
      const yFor = value => baseline - (Math.max(0, Math.min(100, value)) / 100) * plotHeight;
      const bars = [];
      chart.dates.forEach((date, dayIndex) => {
        const groupStart = dayIndex * dayWidth + (dayWidth - (data.length * barWidth + Math.max(0, data.length - 1) * barGap)) / 2;
        data.forEach((subject, subjectIndex) => {
          const value = subject.daily[date];
          if (!Number.isFinite(value)) return;
          const height = Math.max(2, baseline - yFor(value));
          const x = groupStart + subjectIndex * (barWidth + barGap);
          bars.push(`<rect x="${x}" y="${baseline - height}" width="${barWidth}" height="${height}" rx="2" fill="${colors[subjectIndex % colors.length]}" opacity="0.88"><title>${subject.name}: ${value}%（${date}）</title></rect>`);
        });
      });
      const subjectLines = data.map((subject, subjectIndex) => {
        const color = colors[subjectIndex % colors.length];
        const points = chart.dates.map((date, index) => Number.isFinite(subject.daily[date]) ? (index + 0.5) * dayWidth + ',' + yFor(subject.daily[date]) : null);
        const segments = [];
        let segment = [];
        points.forEach(point => { if (point) segment.push(point); else { if (segment.length > 1) segments.push(segment); segment = []; } });
        if (segment.length > 1) segments.push(segment);
        const lines = segments.map(pointsInSegment => '<polyline points="' + pointsInSegment.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"></polyline>').join('');
        const dots = chart.dates.map((date, index) => { const value = subject.daily[date]; if (!Number.isFinite(value)) return ''; return '<circle cx="' + ((index + 0.5) * dayWidth) + '" cy="' + yFor(value) + '" r="3.5" fill="' + color + '" stroke="#ffffff" stroke-width="1"><title>' + subject.name + ': ' + value + '% (' + date + ')</title></circle>'; }).join('');
        return lines + dots;
      }).join('');
      const overallPoints = chart.daily.map((item, index) => Number.isFinite(item.accuracy) ? (index + 0.5) * dayWidth + ',' + yFor(item.accuracy) : null);
      const overallSegments = [];
      let overallSegment = [];
      overallPoints.forEach(point => { if (point) overallSegment.push(point); else { if (overallSegment.length > 1) overallSegments.push(overallSegment); overallSegment = []; } });
      if (overallSegment.length > 1) overallSegments.push(overallSegment);
      const overallLine = overallSegments.map(pointsInSegment => '<polyline points="' + pointsInSegment.join(' ') + '" fill="none" stroke="' + lineColor + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 3" vector-effect="non-scaling-stroke"></polyline>').join('');
      const overallDots = chart.daily.map((item, index) => Number.isFinite(item.accuracy) ? '<circle cx="' + ((index + 0.5) * dayWidth) + '" cy="' + yFor(item.accuracy) + '" r="4" fill="' + lineColor + '" stroke="#ffffff" stroke-width="1.5"><title>全体正答率: ' + item.accuracy + '% (' + item.date + ')</title></circle>' : '').join('');
      const dateLabels = chart.dates.map((date, index) => {
        const parts = date.split('/');
        const label = parts.length === 3 ? `${parts[1]}/${parts[2]}` : date;
        return `<text x="${(index + 0.5) * dayWidth}" y="132" text-anchor="middle" font-size="12" fill="#94a3b8">${label}</text>`;
      }).join('');

      box.style.display = 'block';
      box.style.gridTemplateColumns = '';
      box.style.minHeight = '0';
      box.classList.add('relative');
      box.innerHTML = `
        <svg aria-label="日別・科目別正答率の縦棒と科目別正答率の折れ線グラフ" role="img" viewBox="0 0 ${width} 140" preserveAspectRatio="none" class="block w-full" style="height:150px;overflow:visible">
          <line x1="0" y1="${baseline}" x2="${width}" y2="${baseline}" stroke="#64748b" stroke-opacity="0.35" stroke-width="1"></line>
          ${bars.join('')}
          ${subjectLines}
          ${overallLine}
          ${overallDots}
          ${dateLabels}
        </svg>
        <div class="flex flex-wrap gap-x-3 gap-y-1 mt-3">
          ${data.map((subject, index) => `<span class="inline-flex items-center gap-1 text-[9px] text-slate-400"><span class="inline-block w-2 h-2 rounded-sm" style="background:${colors[index % colors.length]}"></span>${subject.name}</span>`).join('')}
          <span class="inline-flex items-center gap-1 text-[9px] text-slate-400"><span class="inline-block w-3 border-t-2 border-dashed" style="border-color:${lineColor}"></span>全体正答率</span>
        </div>`;
      if (summary) {
        const best = data.reduce((a, b) => b.accuracy > a.accuracy ? b : a);
        const lowest = data.reduce((a, b) => b.accuracy < a.accuracy ? b : a);
        summary.textContent = data.length > 1
          ? `縦棒・折れ線ともに科目別の正答率（直近${chart.dates.length}学習日）。科目平均の最高：${best.name} ${best.accuracy}%／最低：${lowest.name} ${lowest.accuracy}%`
          : `縦棒・折れ線ともに${data[0].name}の日別正答率（直近${chart.dates.length}学習日）。`;
      }
    }

    function evoRenderGrowth() {
      const startEl = document.getElementById('evo-growth-start');
      const currentEl = document.getElementById('evo-growth-current');
      const deltaEl = document.getElementById('evo-growth-delta');
      const note = document.getElementById('evo-growth-note');
      if (!startEl || !currentEl || !deltaEl) return;
      const baselineRaw = localStorage.getItem('nurse_plus_accuracy_baseline');
      const stats = evoGetStats();
      if (baselineRaw === null || stats.avg === null) {
        startEl.textContent = '--'; currentEl.textContent = '--'; deltaEl.textContent = '--';
        if (note) note.textContent = '最初の演習を完了すると成長記録が始まります。';
        return;
      }
      const baseline = Number(baselineRaw);
      const delta = stats.avg - baseline;
      startEl.textContent = `${baseline}%`;
      currentEl.textContent = `${stats.avg}%`;
      deltaEl.textContent = `${delta > 0 ? '+' : ''}${delta}pt`;
      deltaEl.className = `text-lg font-mono font-bold ${delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-rose-400' : 'text-slate-300'}`;
      if (note) note.textContent = '保存されている最古の正答率記録と、演習履歴の平均を比較しています。';
    }

    function evoScrollRecentStudyCarousel(index) {
      const carousel = document.getElementById('evo-recent-study-carousel');
      if (!carousel) return;
      carousel.scrollTo({ left: index * carousel.clientWidth, behavior: 'smooth' });
      const dots = carousel.parentElement ? carousel.parentElement.querySelectorAll('[aria-label="カルーセルのページ"] button') : [];
      dots.forEach((dot, dotIndex) => {
        dot.classList.add('bg-white');
        dot.classList.toggle('opacity-100', dotIndex === index);
        dot.classList.toggle('opacity-40', dotIndex !== index);
      });
    }

    function evoRenderSubjectBarLineChart(now = new Date()) {
      const recordsEl = document.getElementById('evo-recent-7d-records');
      const analyticsScreen = document.getElementById('screen-analytics-addition');
      if (!recordsEl && !analyticsScreen) return;
      let chartCard = document.getElementById('evo-subject-bar-line-chart-card');
      if (!chartCard) {
        chartCard = document.createElement('section');
        chartCard.id = 'evo-subject-bar-line-chart-card';
        chartCard.className = 'evo-card mb-4';
        chartCard.innerHTML = '<div class="flex items-start justify-between gap-3 mb-3"><div><div class="text-xs font-semibold text-slate-200">科目別正答率の推移</div><div class="text-[10px] text-slate-500 mt-1">直近7日間・科目別</div></div><span class="evo-chip">7 DAYS</span></div><div id="evo-subject-bar-line-chart"></div><p id="evo-subject-bar-line-chart-note" class="text-[10px] text-slate-500 mt-2">科目ごとに色分け：縦棒と折れ線で表示</p>';
      }
      // グラフは「データ分析」画面内の統計カードの下、
      // 「直近7日間の学習記録」セクションの直上へ配置する。
      // recordsElは別画面側の要素なので、配置先の判定には使わない。
      if (analyticsScreen) {
        const recentSection = Array.from(analyticsScreen.querySelectorAll('section'))
          .find(section => section.querySelector('h3')?.textContent.trim() === '直近7日間の学習記録');
        if (recentSection) {
          recentSection.parentNode.insertBefore(chartCard, recentSection);
        } else {
          // 分析画面のDOM再構築中のみ、画面内末尾へ退避する。
          analyticsScreen.appendChild(chartCard);
        }
      } else {
        const recentCard = recordsEl ? (recordsEl.closest('.evo-card') || recordsEl.parentElement) : null;
        if (recentCard && recentCard.parentNode) {
          recentCard.parentNode.insertBefore(chartCard, recentCard);
        } else if (recordsEl && recordsEl.parentNode) {
          recordsEl.parentNode.insertBefore(chartCard, recordsEl);
        }
      }
      const box = document.getElementById('evo-subject-bar-line-chart');
      const note = document.getElementById('evo-subject-bar-line-chart-note');
      if (!box) return;
      const toKey = date => `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
      const dates = Array.from({length:7}, (_, i) => toKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i)));
      const list = Array.isArray(subjects) ? subjects : (Array.isArray(defaultSubjects) ? defaultSubjects : []);
      const colors = ['#60a5fa','#34d399','#fbbf24','#fb7185','#c084fc','#22d3ee','#f97316','#a3e635','#f472b9','#818cf8','#fb923c','#2dd4bf'];
      const data = [];
      list.forEach(subject => {
        if (!subject || !subject.id) return;
        const daily = {};
        dates.forEach(date => { daily[date] = null; });
        Object.keys(localStorage).forEach(key => {
          if (!key.startsWith(`history_accuracy_daily_${subject.id}_`)) return;
          try {
            const saved = JSON.parse(localStorage.getItem(key) || '[]');
            if (!Array.isArray(saved)) return;
            saved.forEach(record => {
              if (!record || !dates.includes(record.date) || !Number.isFinite(Number(record.accuracy))) return;
              daily[record.date] = daily[record.date] === null ? Number(record.accuracy) : (daily[record.date] + Number(record.accuracy)) / 2;
            });
          } catch (_) {}
        });
        if (dates.some(date => Number.isFinite(daily[date]))) data.push({name:subject.name || subject.code || subject.id, daily});
      });
      if (!data.length) {
        box.innerHTML = '<div class="text-center text-[11px] text-slate-500 py-5">まだ科目別の正答率記録がありません。</div>';
        if (note) note.textContent = '演習履歴が保存されると、科目ごとの縦棒と折れ線が表示されます。';
        return;
      }
      const width=700, height=220, left=28, right=8, top=12, bottom=34;
      const plotW=width-left-right, plotH=height-top-bottom, base=top+plotH;
      const x=i=>left+(i+.5)*(plotW/7), y=v=>top+(100-Math.max(0,Math.min(100,v)))*plotH/100;
      const dayW=plotW/7, groupW=dayW*.76, gap=2;
      const barW=Math.max(3,Math.min(16,(groupW-gap*Math.max(0,data.length-1))/data.length));
      let bars='', lines='', legend='';
      [0,50,100].forEach(v=>{bars+=`<line x1="${left}" y1="${y(v)}" x2="${width-right}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${left-5}" y="${y(v)+4}" fill="#94a3b8" text-anchor="end" font-size="10">${v}</text>`;});
      dates.forEach((date,di)=>{
        const start=left+di*dayW+(dayW-(data.length*barW+Math.max(0,data.length-1)*gap))/2;
        data.forEach((subject,si)=>{
          const v=subject.daily[date]; if(!Number.isFinite(v)) return;
          const color=colors[si%colors.length], bx=start+si*(barW+gap);
          bars+=`<rect class="evo-subject-chart-bar" x="${bx}" y="${y(v)}" width="${barW}" height="${Math.max(1,base-y(v))}" rx="2" fill="${color}" opacity=".36"><title>${subject.name}: ${Math.round(v)}%（${date}）</title></rect>`;
        });
        const label=date.split('/').slice(1).join('/');
        bars+=`<text x="${x(di)}" y="${height-12}" fill="#94a3b8" text-anchor="middle" font-size="10">${label}</text>`;
      });
      data.forEach((subject,si)=>{
        const color=colors[si%colors.length];
        const points=dates.map((date,i)=>{
          const value=subject.daily[date];
          if(!Number.isFinite(value)) return null;
          const groupStart=left+i*dayW+(dayW-(data.length*barW+Math.max(0,data.length-1)*gap))/2;
          const barCenter=groupStart+si*(barW+gap)+barW/2;
          return {x:barCenter,y:y(value),v:value,date};
        });
        let segment=[];
        const flush=()=>{if(segment.length>1) lines+=`<polyline points="${segment.map(p=>p.x+','+p.y).join(' ')}" fill="none" class="evo-subject-chart-line" stroke="${color}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;segment=[];};
        points.forEach(p=>{if(!p){flush();return;}segment.push(p);lines+=`<circle class="evo-subject-chart-point" cx="${p.x}" cy="${p.y}" r="3" fill="${color}" stroke="#fff" stroke-width="1"><title>${subject.name}: ${Math.round(p.v)}%（${p.date}）</title></circle>`;});
        flush();
        legend+=`<span class="inline-flex items-center gap-1.5 text-[10px] text-slate-400"><span class="inline-block w-2 h-2 rounded-full" style="background:${color}"></span>${subject.name}</span>`;
      });
      box.innerHTML=`<svg role="img" aria-label="直近7日間の科目別正答率。縦棒と折れ線を科目ごとに色分け" viewBox="0 0 ${width} ${height}" class="block w-full" style="height:auto;max-height:260px;overflow:visible">${bars}${data.length?lines:''}</svg><div class="flex flex-wrap gap-x-3 gap-y-1.5 mt-3">${legend}</div>`;
      // Infographic motion: draw thin trend lines, raise bars from the baseline, then reveal data points.
      // Respect the user's reduced-motion accessibility preference.
      const chartSvg = box.querySelector('svg');
      const reduceChartMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (chartSvg && !reduceChartMotion) {
        chartSvg.querySelectorAll('.evo-subject-chart-bar').forEach((bar, index) => {
          bar.style.transformBox = 'fill-box';
          bar.style.transformOrigin = 'center bottom';
          bar.style.transform = 'scaleY(0)';
          bar.style.opacity = '0.12';
          bar.style.transition = 'transform 900ms cubic-bezier(.22,1,.36,1) ' + Math.min(index * 28, 560) + 'ms, opacity 500ms ease ' + Math.min(index * 28, 560) + 'ms';
          requestAnimationFrame(() => requestAnimationFrame(() => {
            bar.style.transform = 'scaleY(1)';
            bar.style.opacity = '.36';
          }));
        });
        chartSvg.querySelectorAll('.evo-subject-chart-line').forEach((line, index) => {
          try {
            const length = line.getTotalLength();
            if (!Number.isFinite(length) || length <= 0) return;
            line.style.strokeDasharray = String(length);
            line.style.strokeDashoffset = String(length);
            line.style.transition = 'stroke-dashoffset 1250ms cubic-bezier(.22,1,.36,1) ' + Math.min(index * 140, 700) + 'ms';
            requestAnimationFrame(() => requestAnimationFrame(() => { line.style.strokeDashoffset = '0'; }));
          } catch (_) {}
        });
        chartSvg.querySelectorAll('.evo-subject-chart-point').forEach((point, index) => {
          point.style.transformBox = 'fill-box';
          point.style.transformOrigin = 'center';
          point.style.transform = 'scale(.25)';
          point.style.opacity = '0';
          point.style.transition = 'transform 420ms cubic-bezier(.22,1,.36,1) ' + (Math.min(index * 55, 900) + 550) + 'ms, opacity 350ms ease ' + (Math.min(index * 55, 900) + 550) + 'ms';
          requestAnimationFrame(() => requestAnimationFrame(() => {
            point.style.transform = 'scale(1)';
            point.style.opacity = '1';
          }));
        });
      }
      if(note) note.textContent='縦棒：各日の正答率／細い折れ線：科目ごとの推移。記録のない日は線でつないでいません。';
    }
    // 追加分析画面の描画完了後からも呼び出せるように公開する。
    window.evoRenderSubjectBarLineChart = evoRenderSubjectBarLineChart;

    function evoRenderRecentStudyCarousel(now = new Date()) {
      const accuracyEl = document.getElementById('evo-recent-7d-accuracy');
      const summaryEl = document.getElementById('evo-recent-7d-summary');
      const recordsEl = document.getElementById('evo-recent-7d-records');
      if (!accuracyEl || !summaryEl || !recordsEl) return;
      evoRenderSubjectBarLineChart(now);
      let allSessions = [];
      try {
        const saved = JSON.parse(localStorage.getItem('nurse_plus_study_sessions') || '[]');
        if (Array.isArray(saved)) allSessions = saved;
      } catch (_) {}
      const toKey = date => `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
      const startKey = toKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
      const endKey = toKey(now);
      const sessions = allSessions.filter(item => item && item.date && item.date >= startKey && item.date <= endKey)
        .sort((a, b) => String(b.timestamp || b.date).localeCompare(String(a.timestamp || a.date)));
      const totalQuestions = sessions.reduce((sum, item) => sum + Math.max(0, Number(item.total || 0)), 0);
      const totalCorrect = sessions.reduce((sum, item) => sum + Math.max(0, Number(item.score || 0)), 0);
      accuracyEl.textContent = totalQuestions ? `${Math.round(totalCorrect / totalQuestions * 100)}%` : '--';
      summaryEl.textContent = sessions.length
        ? `演習${sessions.length}回・${totalQuestions}問を集計`
        : '直近7日間の記録はまだありません。演習を完了すると集計されます。';
      if (!sessions.length) {
        recordsEl.innerHTML = '<p class="text-[10px] text-slate-500">直近7日間の学習記録はありません。</p>';
        return;
      }
      recordsEl.innerHTML = sessions.slice(0, 5).map(item => {
        const date = String(item.timestamp || item.date);
        const total = Math.max(0, Number(item.total || 0));
        const score = Math.max(0, Number(item.score || 0));
        const accuracy = total ? Math.round(score / total * 100) : Number(item.accuracy || 0);
        return '<div class="flex items-center justify-between gap-3 rounded-lg bg-slate-800/40 px-3 py-2"><div><div class="font-medium text-slate-200">' + date + '</div><div class="mt-0.5 text-[10px] text-slate-500">' + total + '問中 ' + score + '問正解</div></div><div class="shrink-0 font-mono font-semibold text-amber-400">' + accuracy + '%</div></div>';
      }).join('');
    }

    window.evoStudyReportPeriod = window.evoStudyReportPeriod || 'month';

    function evoSetReportPeriod(period) {
      window.evoStudyReportPeriod = period === 'week' ? 'week' : 'month';
      evoRenderMonthlyReport(new Date());
    }

    function evoRenderMonthlyReport(now = new Date()) {
      const label = document.getElementById('evo-month-label');
      const title = document.getElementById('evo-report-title');
      const sessionsEl = document.getElementById('evo-month-sessions');
      const questionsEl = document.getElementById('evo-month-questions');
      const accuracyEl = document.getElementById('evo-month-accuracy');
      const accuracyLabel = document.getElementById('evo-report-accuracy-label');
      const timeEl = document.getElementById('evo-month-time');
      const note = document.getElementById('evo-month-note');
      const monthButton = document.getElementById('evo-report-month-button');
      const weekButton = document.getElementById('evo-report-week-button');
      if (!sessionsEl || !questionsEl || !accuracyEl || !timeEl) return;

      const period = window.evoStudyReportPeriod === 'week' ? 'week' : 'month';
      const year = now.getFullYear(), month = now.getMonth();
      let sessions = [];
      if (period === 'week') {
        const end = new Date(year, month, now.getDate());
        const start = new Date(year, month, now.getDate() - 6);
        const toKey = date => `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
        const startKey = toKey(start), endKey = toKey(end);
        sessions = JSON.parse(localStorage.getItem('nurse_plus_study_sessions') || '[]')
          .filter(item => item && item.date && item.date >= startKey && item.date <= endKey);
        if (label) label.textContent = '直近7日';
        if (title) title.textContent = '自分専用の学習レポート';
        if (accuracyLabel) accuracyLabel.textContent = '週間正答率';
        if (note) note.textContent = sessions.length
          ? '直近7日間の演習完了時に保存された記録を集計しています。'
          : '直近7日間の記録はまだありません。演習を完了すると集計されます。';
      } else {
        sessions = JSON.parse(localStorage.getItem('nurse_plus_study_sessions') || '[]')
          .filter(item => item && item.date && item.date.startsWith(`${year}/${String(month + 1).padStart(2, '0')}/`));
        if (label) label.textContent = `${year}年${month + 1}月`;
        if (title) title.textContent = '自分専用の学習レポート';
        if (accuracyLabel) accuracyLabel.textContent = '月間正答率';
        if (note) note.textContent = sessions.length
          ? '演習完了時に保存された記録を集計しています。学習時間は演習開始から完了までの経過時間です。'
          : '今月の記録はまだありません。演習を完了すると集計されます。';
      }
      if (monthButton) {
        monthButton.setAttribute('aria-pressed', String(period === 'month'));
        monthButton.className = `px-3 py-1.5 rounded-lg border text-[10px] font-medium transition ${period === 'month' ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-slate-800/40 border-slate-700/50 text-slate-400'}`;
      }
      if (weekButton) {
        weekButton.setAttribute('aria-pressed', String(period === 'week'));
        weekButton.className = `px-3 py-1.5 rounded-lg border text-[10px] font-medium transition ${period === 'week' ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-slate-800/40 border-slate-700/50 text-slate-400'}`;
      }

      const totalQuestions = sessions.reduce((sum, item) => sum + Number(item.total || 0), 0);
      const totalCorrect = sessions.reduce((sum, item) => sum + Number(item.score || 0), 0);
      const totalSeconds = sessions.reduce((sum, item) => sum + Number(item.durationSeconds || 0), 0);
      const hours = Math.floor(totalSeconds / 3600), minutes = Math.floor((totalSeconds % 3600) / 60);
      sessionsEl.textContent = String(sessions.length);
      questionsEl.textContent = String(totalQuestions);
      accuracyEl.textContent = totalQuestions ? `${Math.round(totalCorrect / totalQuestions * 100)}%` : '--';
      timeEl.textContent = hours ? `${hours}時間${minutes}分` : `${minutes}分`;
    }

    function renderDashboard() {
      const st=evoGetStats();
      const today = new Date();
      const todayStr = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
      const streak=Number(localStorage.getItem('study_streak')||0);
      const done=Number(localStorage.getItem('evo_today_done')||0);
      const streakEl=document.getElementById('evo-streak'); if(streakEl) streakEl.textContent=streak;
      const left=document.getElementById('evo-mission-left'); if(left) left.textContent=Math.max(0,10-done);
      const doneEl=document.getElementById('evo-mission-done'); if(doneEl) doneEl.textContent=`${Math.min(done,10)}問完了`;
      const prog=document.getElementById('evo-mission-progress'); if(prog) prog.style.width=`${Math.min(done,10)*10}%`;
      const ta=document.getElementById('evo-total-attempts'); if(ta) ta.textContent=st.attempts;
      const av=document.getElementById('evo-avg'); if(av) av.textContent=st.avg===null?'--':`${st.avg}%`;
      const be=document.getElementById('evo-best'); if(be) be.textContent=st.best===null?'--':`${st.best}%`;
      evoConditionDateIndex=0;
      evoRenderCondition();
      evoRenderAccuracyTrend();
      evoRenderGrowth();
    }

    function showDashboard(){
      closeAuthModal();
      closeAdminModal();
      const root = document.documentElement;
      // ホームの種類は保存済みモードのルートクラスだけを基準に決定する。
      const bottomMenuEnabled = true;
      root.classList.add('np-bottom-menu-enabled');
      hideAllScreens();
      const standardHome = document.getElementById('screen-dashboard');
      const bottomMenuHome = document.getElementById('screen-dashboard-bottom-menu');
      // 以前のホーム状態を残さず、選択されたホームだけを表示する。
      standardHome?.classList.add('hidden');
      bottomMenuHome?.classList.add('hidden');
      standardHome?.classList.toggle('np-bottom-menu-home', bottomMenuEnabled);
      bottomMenuHome?.classList.toggle('np-bottom-menu-home', bottomMenuEnabled);
      const activeHome = bottomMenuEnabled ? bottomMenuHome : standardHome;
      activeHome?.classList.remove('hidden');
      renderSubjectList();
      // ホームへ戻った直後にFirebaseへ待機中の状態を送信する。
      sendPresenceStudyProgress();
    }
    // 画面外の戻るボタン・下部ナビ・PWA履歴からも同じホーム遷移を使えるよう公開する。
    window.showDashboard = showDashboard;
    function openAiLectureSubjects(){
      // 通常の入口はホームに限定し、AI講義内からの戻り操作も許可する。
      const home = document.getElementById('screen-dashboard-bottom-menu');
      const aiScreens = [
        'screen-ai-lecture-subjects',
        'screen-publichealth-ai-lectures',
        'screen-publichealth-ai-lecture-player',
        'screen-pharmacology-ai-lectures',
        'screen-pharmacology-ai-lecture-player'
      ];
      const fromHome = !!home && !home.classList.contains('hidden');
      const fromAiLecture = aiScreens.some(id => {
        const screen = document.getElementById(id);
        return screen && !screen.classList.contains('hidden');
      });
      if (!fromHome && !fromAiLecture) return;
      hideAllScreens();
      const screen = document.getElementById('screen-ai-lecture-subjects');
      if (screen) screen.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'auto' });
      updateStudyBreadcrumb();
    }
    window.openAiLectureSubjects = openAiLectureSubjects;
    function filterAiLectureSubjects(value){
      const query = String(value || '').normalize('NFKC').toLowerCase().replace(/[\\s　]/g, '');
      const list = document.getElementById('ai-lecture-subject-list');
      if (!list) return;
      const buttons = Array.from(list.querySelectorAll('[data-ai-subject]'));
      let visible = 0;
      buttons.forEach(button => {
        const name = String(button.dataset.aiSubject || '').normalize('NFKC').toLowerCase().replace(/[\\s　]/g, '');
        const match = !query || name.includes(query);
        button.classList.toggle('hidden', !match);
        if (match) visible++;
      });
      document.getElementById('ai-lecture-subject-empty')?.classList.toggle('hidden', visible > 0);
    }

    function showDataAnalysis(){
      hideAllScreens();
      const el=document.getElementById('screen-data-analysis');
      if(el) el.classList.remove('hidden');
      if (window.NursePlusAnalyticsAddition && typeof window.NursePlusAnalyticsAddition.open === 'function') {
        window.NursePlusAnalyticsAddition.open();
      } else {
        const originalAnalytics = document.getElementById('screen-analytics-addition');
        if (originalAnalytics) originalAnalytics.classList.remove('hidden');
        if (window.NursePlusAnalyticsAddition && typeof window.NursePlusAnalyticsAddition.render === 'function') {
          window.NursePlusAnalyticsAddition.render();
        }
      }
      evoRenderGrowth();
      // 追加分析画面の open() が別セクションへスクロールするため、
      // 正答率推移を含むデータ分析画面を最後に表示位置へ戻す。
      if (el) requestAnimationFrame(() => {
        if (el.isConnected && !el.classList.contains('hidden')) {
          el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      });
    }
    function evoStartPractice(){
      showSubjectScreen();
      const first=(subjects||[]).find(s=>s.visible!==false && s.status!=='preparing');
      if(first) selectSubject(first.id);
    }
    function evoOpenWeak(){ showSubjectScreen(); }
    function evoOpenWrong() {
      const entries = getWrongQuestionReviewRecords().filter(item => item && Number(item.wrongCount || 0) > Number(item.correctCount || 0) && item.question);
      const previous = document.getElementById('nurse-plus-wrong-review-modal');
      if (previous) previous.remove();
      const overlay = document.createElement('div');
      overlay.id = 'nurse-plus-wrong-review-modal';
      overlay.className = 'fixed inset-0 z-[99990] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      const card = document.createElement('div');
      card.className = 'w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl';
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-3 border-b border-slate-700 pb-3';
      const title = document.createElement('h2');
      title.className = 'serif-title text-lg text-slate-100';
      title.textContent = '間違えた問題の復習';
      const close = document.createElement('button');
      close.type = 'button'; close.className = 'rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-800'; close.textContent = '✕';
      close.addEventListener('click', () => overlay.remove());
      header.append(title, close);
      card.appendChild(header);
      const intro = document.createElement('p');
      intro.className = 'my-3 text-xs leading-5 text-slate-400';
      intro.textContent = '間違いが正解回数を上回る問題を科目・モード別にまとめました。復習で正解を重ねると、対象から外れていきます。';
      card.appendChild(intro);
      if (!entries.length) {
        const empty = document.createElement('div');
        empty.className = 'rounded-xl border border-slate-700 bg-slate-800/50 p-5 text-center text-sm text-slate-300';
        empty.textContent = '復習する問題はまだありません。問題演習で間違えた問題がここに保存されます。';
        card.appendChild(empty);
      } else {
        const groups = new Map();
        entries.forEach(item => {
          const groupKey = item.context && item.context.historyKey ? item.context.historyKey : item.subjectId;
          if (!groups.has(groupKey)) groups.set(groupKey, []);
          groups.get(groupKey).push(item);
        });
        groups.forEach(group => {
          const first = group[0];
          const section = document.createElement('section');
          section.className = 'mt-3 rounded-xl border border-slate-700 bg-slate-800/40 p-3';
          const groupTitle = document.createElement('div');
          groupTitle.className = 'text-sm font-semibold text-slate-100';
          groupTitle.textContent = first.subjectName || first.subjectId || '科目';
          const mode = document.createElement('div');
          mode.className = 'mt-1 text-[10px] text-slate-400';
          mode.textContent = (first.context && first.context.modeLabel ? first.context.modeLabel : '演習') + ' ・ 復習対象 ' + group.length + '問';
          section.append(groupTitle, mode);
          group.slice(0, 3).forEach(item => {
            const preview = document.createElement('p');
            preview.className = 'mt-2 text-[11px] leading-5 text-slate-300';
            preview.textContent = '・' + String(item.question.q || '問題文なし').slice(0, 100);
            section.appendChild(preview);
          });
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'mt-3 w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition';
          button.textContent = 'この科目・モードを復習する';
          button.addEventListener('click', () => evoLaunchWrongReview(group, overlay));
          section.appendChild(button);
          card.appendChild(section);
        });
      }
      overlay.addEventListener('click', event => { if (event.target === overlay) overlay.remove(); });
      overlay.appendChild(card);
      document.body.appendChild(overlay);
      close.focus();
    }

    function evoLaunchWrongReview(group, overlay) {
      if (!Array.isArray(group) || !group.length) return;
      const first = group[0];
      const context = first.context || {};
      const targetSubject = (subjects || []).find(subject => subject.id === first.subjectId);
      if (!targetSubject) {
        alert('この問題の科目を見つけられませんでした。科目一覧を開いてください。');
        return;
      }
      currentSubject = targetSubject;
      currentSemester = context.semester || currentSemester;
      currentRound = context.round ?? null;
      currentPathologyRound = context.pathologyRound ?? null;
      currentPathologyMode = context.pathologyMode || currentPathologyMode;
      currentBiochemistryFormat = context.biochemistryFormat || currentBiochemistryFormat;
      currentPhysiologyMode = context.physiologyMode || currentPhysiologyMode;
      currentAnatomyMode = context.anatomyMode || currentAnatomyMode;
      currentPublicHealthMode = context.publicHealthMode || currentPublicHealthMode;
      currentPHNMode = context.phnMode || currentPHNMode;
      currentPharmacologyMode = context.pharmacologyMode || currentPharmacologyMode;
      currentNursingMethod3Mode = context.nursingMethod3Mode || currentNursingMethod3Mode;
      currentConstitutionMode = context.constitutionMode || currentConstitutionMode;
      activeQuestions = group.map(item => JSON.parse(JSON.stringify(item.question)));
      currentQIndex = 0;
      score = 0;
      prioritizeWeakQuestions = false;
      if (overlay) overlay.remove();
      hideAllScreens();
      const quizScreen = document.getElementById('screen-quiz-play');
      if (quizScreen) quizScreen.classList.remove('hidden');
      renderQuestion();
    }

    function updateStudyBreadcrumb() {
      const nav = document.getElementById('study-breadcrumbs');
      const list = document.getElementById('study-breadcrumb-list');
      if (!nav || !list) return;

      const screenStages = [
        ['screen-semester-select', '学期選択'],
        ['screen-constitution-mode-select', 'モード選択'],
        ['screen-physiology-mode-select', 'モード選択'],
        ['screen-physiology-autumn-mode-select', 'モード選択'],
        ['screen-anatomy-mode-select', 'モード選択'],
        ['screen-anatomy-format-select', '出題形式'],
        ['screen-nursing-overview-mode-select', 'モード選択'],
        ['screen-publichealth-mode-select', 'モード選択'],
        ['screen-public-health-people', '人物一覧'],
        ['screen-phn-mode-select', 'モード選択'],
        ['screen-pathology-mode-select', 'モード選択'],
        ['screen-pathology-round-select', '回数選択'],
        ['screen-pharmacology-mode-select', 'モード選択'],
        ['screen-nursing-mode-select', 'モード選択'],
        ['screen-nursing-method-3-mode-select', 'モード選択'],
        ['screen-nutrition-mode-select', 'モード選択'],
        ['screen-nutrition-round-select', '回数選択'],
        ['screen-biochemistry-format-select', '出題形式'],
        ['screen-time-select', '制限時間'],
        ['screen-round-select', '出題モード'],
        ['screen-quiz-start', '演習開始']
      ];
      const activeStage = screenStages.find(([id]) => {
        const screen = document.getElementById(id);
        return screen && !screen.classList.contains('hidden');
      });

      // パンくずが表示される学習画面では、同じ移動先のヘッダー戻るボタンを重ねて表示しない。
      const breadcrumbStageActive = Boolean(activeStage && currentSubject);
      screenStages.forEach(([id]) => {
        const screen = document.getElementById(id);
        if (!screen) return;
        screen.querySelectorAll('button[onclick]').forEach((button) => {
          const action = button.getAttribute('onclick') || '';
          const duplicatesBreadcrumb = /showSubjectScreen\(|showSemesterSelectionScreen\(|showPathologyModeSelectionScreen\(/.test(action);
          if (!duplicatesBreadcrumb) return;
          button.classList.toggle('hidden', breadcrumbStageActive && id === activeStage[0]);
        });
      });

      if (!activeStage || !currentSubject) {
        nav.classList.add('hidden');
        list.replaceChildren();
        return;
      }

      nav.classList.remove('hidden');
      list.replaceChildren();

      const addCrumb = (label, onClick, current = false) => {
        const item = document.createElement('li');
        item.className = 'flex items-center gap-2';
        if (list.children.length) {
          const separator = document.createElement('span');
          separator.className = 'text-violet-300';
          separator.textContent = '›';
          separator.setAttribute('aria-hidden', 'true');
          item.appendChild(separator);
        }
        if (onClick && !current) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'rounded-md px-1 py-1 text-violet-700 hover:bg-violet-50 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400';
          button.textContent = label;
          button.addEventListener('click', onClick);
          item.appendChild(button);
        } else {
          const text = document.createElement('span');
          text.className = current ? 'px-1 py-1 font-semibold text-slate-700' : 'px-1 py-1 text-slate-500';
          text.textContent = label;
          if (current) text.setAttribute('aria-current', 'step');
          item.appendChild(text);
        }
        list.appendChild(item);
      };

      const isBottomMenuMode = document.documentElement.classList.contains('np-bottom-menu-enabled');
      addCrumb(isBottomMenuMode ? 'ホーム' : '科目一覧', isBottomMenuMode ? showDashboard : showSubjectScreen);
      addCrumb(currentSubject.name, showSemesterSelectionScreen);
      if (activeStage[0] !== 'screen-semester-select' && currentSemester) {
        const semesterLabel = currentSemester === '2026_spring' ? '2026春学期' : '2026秋学期';
        addCrumb(semesterLabel, () => selectSemester(currentSemester));
      }
      addCrumb(activeStage[1], null, true);
    }

    function hideAllScreens() {
      const aiLecturePlayerScreen = document.getElementById('screen-publichealth-ai-lecture-player');
      if (currentPublicHealthAiLecture && aiLecturePlayerScreen && !aiLecturePlayerScreen.classList.contains('hidden')) closePublicHealthAiLecture();
      const pharmacologyAiLecturePlayerScreen = document.getElementById('screen-pharmacology-ai-lecture-player');
      if (currentPharmacologyAiLecture && pharmacologyAiLecturePlayerScreen && !pharmacologyAiLecturePlayerScreen.classList.contains('hidden')) closePharmacologyAiLecture();
      const quizPlayScreen = document.getElementById('screen-quiz-play');
      if (nurseQuizSessionActive && quizPlayScreen && !quizPlayScreen.classList.contains('hidden')) {
        nurseQuizSessionActive = false;
        if (currentSubject) recordPresenceEvent('quiz_abort', {
          subjectId: currentSubject.id,
          subjectName: currentSubject.name,
          modeName: getCurrentStudyModeName(),
          semester: currentSemester,
          roundName: getCurrentStudyRoundLabel()
        });
      }
      document.getElementById('screen-past-exams')?.classList.add('hidden');
      document.getElementById('screen-ai-lecture-subjects')?.classList.add('hidden');
      document.getElementById('study-breadcrumbs')?.classList.add('hidden');
      stopQuizTimer();
      const dashboard = document.getElementById('screen-dashboard');
      if (dashboard) dashboard.classList.add('hidden');
      const bottomMenuDashboard = document.getElementById('screen-dashboard-bottom-menu');
      if (bottomMenuDashboard) bottomMenuDashboard.classList.add('hidden');
      const bottomMenuFlashcards = document.getElementById('screen-bottom-menu-flashcard-subjects');
      if (bottomMenuFlashcards) bottomMenuFlashcards.classList.add('hidden');
      const dataAnalysis = document.getElementById('screen-data-analysis');
      if (dataAnalysis) dataAnalysis.classList.add('hidden');
      document.getElementById('screen-subjects').classList.add('hidden');
      document.getElementById('screen-semester-select').classList.add('hidden');
      document.getElementById('screen-constitution-mode-select').classList.add('hidden');
      ['screen-physiology-mode-select', 'screen-physiology-autumn-mode-select'].forEach(id => {
        const screen = document.getElementById(id);
        if (screen) {
          screen.classList.add('hidden');
          screen.style.setProperty('display', 'none', 'important');
        }
      });
      document.getElementById('screen-anatomy-mode-select').classList.add('hidden');
      document.getElementById('screen-publichealth-mode-select').classList.add('hidden');
      document.getElementById('screen-publichealth-ai-lectures')?.classList.add('hidden');
      document.getElementById('screen-publichealth-ai-lecture-player')?.classList.add('hidden');
      document.getElementById('screen-publichealth-exercise-type')?.classList.add('hidden');
      document.getElementById('screen-publichealth-round-select')?.classList.add('hidden');
      document.getElementById('screen-phn-mode-select').classList.add('hidden');
      document.getElementById('screen-pathology-mode-select').classList.add('hidden');
      document.getElementById('screen-pathology-round-select').classList.add('hidden');
      document.getElementById('screen-pharmacology-mode-select').classList.add('hidden');
      document.getElementById('screen-pharmacology-ai-lectures')?.classList.add('hidden');
      document.getElementById('screen-pharmacology-ai-lecture-player')?.classList.add('hidden');
      document.getElementById('screen-nursing-mode-select').classList.add('hidden');
      document.getElementById('screen-nursing-overview-mode-select')?.classList.add('hidden');
      document.getElementById('screen-nursing-method-3-mode-select').classList.add('hidden');
      document.getElementById('screen-nutrition-mode-select').classList.add('hidden');
      document.getElementById('screen-nutrition-round-select').classList.add('hidden');
      document.getElementById('screen-biochemistry-format-select').classList.add('hidden');
      document.getElementById('screen-anatomy-format-select').classList.add('hidden');
      document.getElementById('screen-anatomy-format-select').style.setProperty('display', 'none', 'important');
      document.getElementById('screen-time-select').classList.add('hidden');
      document.getElementById('screen-round-select').classList.add('hidden');
      document.getElementById('screen-quiz-start').classList.add('hidden');
      document.getElementById('screen-quiz-play').classList.add('hidden');
      document.getElementById('screen-quiz-result').classList.add('hidden');
      document.getElementById('screen-public-health-people')?.classList.add('hidden');
    }

    function showSubjectScreen() {
      hideAllScreens();
      document.getElementById('screen-subjects').classList.remove('hidden');
      document.getElementById('study-breadcrumbs')?.classList.add('hidden');

      // 科目一覧は演習問題のみを表示する。
      const track = document.getElementById('subjects-slider-track');
      if (track) track.style.transform = 'translateX(0%)';
      switchSubjectPage(0);
      renderSubjectList();
    }
    // 共通ナビゲーションから科目一覧へ戻る処理も同じ関数に集約する。
    window.showSubjectScreen = showSubjectScreen;

    // 問題データの有無を、暗記カードとは分離して判定する。
    function npHasQuizData(keys) {
      const db = window.QUIZ_DB || {};
      return keys.some(key => {
        const questions = db[key];
        if (!Array.isArray(questions) || questions.length === 0) return false;
        // 問題データは科目ごとに形式が異なるため、q/question/text の
        // 特定フィールドに依存せず、空でない問題配列を「問題あり」と判定する。
        return true;
      });
    }
    function npQuizKeysForSubject(subjectId) {
      const db = window.QUIZ_DB || {};
      const exact = {
        psychology:['psychology'], mind_behavior:['mind_behavior'], medical_intro:['medical_intro'],
        microbiology:['microbiology'], anatomy: currentSemester === '2026_autumn' ? ['anatomy_quiz_2026_autumn','anatomy_quiz_2026_autumn_written','anatomy_practice_2026_autumn','anatomy_integrated_2026_autumn'] : ['anatomy','anatomy_applied'], physiology:['physiology_2026_spring_star','physiology_2026_autumn_past_star','physiology_2026_autumn_quiz_star'],
        biochemistry:['biochemistry','biochemistry_2026_autumn','biochemistry_keyboard','biochemistry_fill'], nursing_method:['nursing_method'],
        public_health_nursing:['public_health_nursing','public_health_nursing_basic','public_health_nursing_exercise',...Object.keys(db).filter(k=>/^public_health_nursing_/.test(k))],
        public_health:['public_health','public_health_exercise','public_health_national','public_health_selfstudy','public_health_person'],
        nutrition:['nutrition','nutrition_exercise_2026_spring','nutrition_quiz_2026_spring','nutrition_exercise_2026_autumn','nutrition_quiz_2026_autumn','nutrition_quiz_2026_autumn_round1','nutrition_quiz_2026_autumn_round2'],
        pathology:['pathology',...Object.keys(db).filter(k=>/^pathology_(range|exercise|quiz|practice)_/.test(k))],
        pharmacology:['pharmacology','pharmacology_past_2026_spring','pharmacology_exercise_2026_spring','pharmacology_past_2026_autumn','pharmacology_exercise_2026_autumn','pharmacology_nurse_national_6years'],
        nursing_method_3:['nursing_method_3',...Object.keys(db).filter(k=>/^nursing_method_3_(practice|quiz|exercise)_2026_(spring|autumn)$/.test(k))],
        nursing_method_4:['nursing_method_4'], medical_welfare:['medical_welfare'], constitution:['constitution_past_2026_autumn','constitution_exercise_2026_autumn'], statistics:['statistics'],
        gerontological_nursing_intro:['gerontological_nursing_intro_2026_spring','gerontological_nursing_intro_2026_autumn','gerontological_nursing_intro_quiz_2026_spring','gerontological_nursing_intro_quiz_2026_autumn'],
        adult_nursing_intro:['adult_nursing_intro_2026_spring','adult_nursing_intro_2026_autumn']
      };
      return exact[subjectId] || [subjectId];
    }
    // 秋学期の生化学選択式データを星判定より前に専用キーへ登録する。
    function npPrimeBiochemistryAutumnChoiceData() {
      window.QUIZ_DB = window.QUIZ_DB || {};
      if (Array.isArray(window.QUIZ_DB.biochemistry_2026_autumn) && window.QUIZ_DB.biochemistry_2026_autumn.length > 0) return;
      if (typeof window.getBiochemistryQuestionsAutumn !== 'function') return;
      try {
        const questions = window.getBiochemistryQuestionsAutumn();
        if (Array.isArray(questions) && questions.length > 0) {
          window.QUIZ_DB.biochemistry_2026_autumn = questions;
        }
      } catch (error) {
        console.warn('[Nurse＋] 秋学期生化学の選択式問題を読み込めませんでした:', error);
      }
    }

    // 日本国憲法は取得関数から問題配列を返すため、星判定前に専用キーへ登録する。
    function npPrimeConstitutionQuizData(mode) {
      window.QUIZ_DB = window.QUIZ_DB || {};
      const modes = mode ? [mode] : ['past', 'exercise'];
      modes.forEach(selectedMode => {
        const key = `constitution_${selectedMode}_2026_autumn`;
        if (Array.isArray(window.QUIZ_DB[key]) && window.QUIZ_DB[key].length > 0) return;
        const getterName = selectedMode === 'exercise'
          ? 'getConstitutionExerciseQuestionsAutumn'
          : 'getConstitutionPastQuestionsAutumn';
        if (typeof window[getterName] !== 'function') return;
        try {
          const questions = window[getterName]();
          if (Array.isArray(questions)) window.QUIZ_DB[key] = questions;
        } catch (error) {
          console.warn('[Nurse＋] 日本国憲法の星判定用データを読み込めませんでした:', error);
        }
      });
    }

    function npHasSubjectQuiz(subjectId) {
      // ホーム表示時点で生理学の問題データを準備し、科目カードに星を表示する。
      if (subjectId === 'physiology') npPrimePhysiologyQuizData();
      // 遅延登録される問題データは星判定の前に準備する。
      if (subjectId === 'public_health_nursing') npPrimePublicHealthNursingQuizData();
      if (subjectId === 'biochemistry' && currentSemester === '2026_autumn') npPrimeBiochemistryAutumnChoiceData();
      if (subjectId === 'constitution') npPrimeConstitutionQuizData();
      return npHasQuizData(npQuizKeysForSubject(subjectId));
    }
    function npQuizKeysForSelection(button) {
      const click=button.getAttribute('onclick')||'';
      const semester=currentSemester==='2026_autumn'?'2026_autumn':'2026_spring';
      const modeFrom=(fn)=>{const m=click.match(new RegExp(fn+"\\('([^']+)'\\)"));return m?m[1]:'';};
      if(click.includes('selectConstitutionMode(')){const m=modeFrom('selectConstitutionMode');npPrimeConstitutionQuizData(m);return [`constitution_${m}_2026_autumn`];}
      if(click.includes("selectAnatomyFormat('choice')")) return ['anatomy_quiz_2026_autumn'];
      if(click.includes("selectAnatomyFormat('written')")) return ['anatomy_quiz_2026_autumn_written'];
      if(click.includes("selectBiochemistryFormat('choice')")) return currentSemester === '2026_autumn' ? ['biochemistry_2026_autumn'] : ['biochemistry'];
      if(click.includes("selectBiochemistryFormat('keyboard')")) return ['biochemistry_keyboard'];
      if(click.includes("selectBiochemistryFormat('fill')")) return ['biochemistry_fill'];
      if(click.includes('selectPathologyMode(')){
        const mode=modeFrom('selectPathologyMode');
        const prefix=`pathology_${mode}_${semester}`;
        // 病理学の小テスト練習・演習問題は回数ごとのキーで登録されているため、
        // モード選択では該当学期・モードの各回に問題データがあるかをまとめて判定する。
        const roundKeys=Object.keys(window.QUIZ_DB||{}).filter(key=>key.startsWith(prefix+'_round'));
        return [prefix, `pathology_${mode}`, ...roundKeys];
      }
      if(click.includes('selectPathologyRound(')){const n=(click.match(/selectPathologyRound\((\d+)\)/)||[])[1];const mode=currentPathologyMode==='practice'?'practice':currentPathologyMode==='exercise'?'exercise':'quiz';return [`pathology_${mode}_${semester}_round${n}`];}
      if(click.includes('selectAutumnPhysiologyMode(')) {
        const mode = modeFrom('selectAutumnPhysiologyMode');
        return [mode === 'quiz' ? 'physiology_2026_autumn_quiz_star' : 'physiology_2026_autumn_past_star'];
      }
      if(click.includes('selectPhysiologyMode(')) return ['physiology_2026_spring_star'];
      if(click.includes('selectAnatomyMode(')){
        const mode=modeFrom('selectAnatomyMode');
        if(semester==='2026_autumn') return [`anatomy_${mode}_2026_autumn`];
        return mode==='practice'?['anatomy_applied']:['anatomy'];
      }
      if(click.includes('selectPublicHealthMode(')){const m=modeFrom('selectPublicHealthMode');return m==='past'?['public_health','public_health_past']:[`public_health_${m}`];}
      if(click.includes('selectPHNMode(')){
        const m=modeFrom('selectPHNMode');
        const semesterKey=currentSemester==='2026_autumn'?'2026_autumn':'2026_spring';
        const modeKey=m==='basic'?'basic':m;
        return [
          `public_health_nursing_${modeKey}_${semesterKey}`,
          `public_health_nursing_${modeKey}`,
          ...(m==='basic'?['public_health_nursing']:[])
        ];
      }
      if(click.includes('selectPharmacologyMode(')){const m=modeFrom('selectPharmacologyMode');return m==='nurse_national_6years'?['pharmacology_nurse_national_6years']:[`pharmacology_${m}_${semester}`, 'pharmacology'];}
      if(click.includes('selectNutritionMode(')){const m=modeFrom('selectNutritionMode');if(m==='quiz'&&semester==='2026_autumn')return ['nutrition_quiz_2026_autumn_round1','nutrition_quiz_2026_autumn_round2'];const modeKey=m==='exercise'?'exercise':'quiz';return [`nutrition_${modeKey}_${semester}`];}
      if(click.includes('selectNutritionRound(')){const round=modeFrom('selectNutritionRound');return [`nutrition_quiz_2026_autumn_round${round}`];}
      if(click.includes('selectNursingMethod3Mode(')){const m=modeFrom('selectNursingMethod3Mode');const modeKey=m==='practice'?'practice':m==='exercise'?'exercise':'quiz';return [`nursing_method_3_${modeKey}_${semester}`];}
      if(click.includes('selectNursingRound(')){const round=modeFrom('selectNursingRound');const questions=typeof window.getNursingQuestions==='function'?window.getNursingQuestions(round):[];return Array.isArray(questions)&&questions.length>0?['nursing_method']:[];}
      if(click.includes('selectSubject(')){const m=click.match(/selectSubject\('([^']+)'\)/);return npQuizKeysForSubject(m?m[1]:'');}
      return null;
    }
    function npPrimePhysiologyQuizData() {
      window.QUIZ_DB = window.QUIZ_DB || {};
      const loaders = [
        ['getPhysiologyQuestions', 'physiology_2026_spring_star', 'past'],
        ['getPhysiologyAutumnPastQuestions', 'physiology_2026_autumn_past_star', null],
        ['getPhysiologyQuestionsAutumnQuiz', 'physiology_2026_autumn_quiz_star', null]
      ];
      loaders.forEach(([fnName, key, mode]) => {
        // 既に読み込み済みの配列は再生成せず、そのまま星判定に使う。
        if (Array.isArray(window.QUIZ_DB[key]) && window.QUIZ_DB[key].length > 0) return;
        // 秋学期過去問は管理者編集後のFirebase保存データを優先する。
        if (key === 'physiology_2026_autumn_past_star' &&
            Array.isArray(window.QUIZ_DB.physiology_past) &&
            window.QUIZ_DB.physiology_past.length > 0) {
          window.QUIZ_DB[key] = window.QUIZ_DB.physiology_past;
          return;
        }
        if (typeof window[fnName] !== 'function') return;
        try {
          const questions = mode === null ? window[fnName]() : window[fnName](mode);
          window.QUIZ_DB[key] = Array.isArray(questions) ? questions : [];
        } catch (error) {
          console.warn('[Nurse＋] 生理学の星判定用データを読み込めませんでした:', fnName, error);
          window.QUIZ_DB[key] = [];
        }
      });
    }

    function npRefreshQuizStars() {
      npPrimePhysiologyQuizData();
      npPrimePublicHealthNursingQuizData();
      const addStar=(button,yes,label='問題あり')=>{
        if(!button)return;
        button.querySelectorAll(':scope > .np-quiz-star').forEach(el=>el.remove());
        if(!yes)return;
        if(!button.style.position && !button.classList.contains('relative'))button.classList.add('relative');
        const star=document.createElement('span');
        star.className='np-quiz-star';
        star.setAttribute('aria-label',label);
        star.textContent='★';
        star.style.cssText='position:absolute;left:8px;bottom:6px;font-size:9px;line-height:1;color:#8b72a8;pointer-events:none;z-index:2;';
        button.appendChild(star);
      };
      document.querySelectorAll('#screen-semester-select button[id^="semester-"]').forEach(button=>{
        const semester=button.id.includes('autumn')?'2026_autumn':'2026_spring';
        const subject=currentSubject&&currentSubject.id;
        const keys = subject === 'physiology'
          ? [semester === '2026_autumn' ? 'physiology_2026_autumn_past_star' : 'physiology_2026_spring_star']
          : npQuizKeysForSubject(subject).filter(k=>k.includes(semester)||!/^.*2026_(spring|autumn)/.test(k));
        addStar(button,npHasQuizData(keys));
      });
      ['screen-constitution-mode-select','screen-physiology-mode-select','screen-physiology-autumn-mode-select','screen-anatomy-mode-select','screen-publichealth-mode-select','screen-phn-mode-select','screen-pathology-mode-select','screen-pathology-round-select','screen-pharmacology-mode-select','screen-nursing-method-3-mode-select','screen-nutrition-mode-select','screen-nutrition-round-select','screen-nursing-mode-select','screen-biochemistry-format-select','screen-anatomy-format-select'].forEach(id=>{
        const screen=document.getElementById(id);
        if(!screen)return;
        screen.querySelectorAll('button[onclick]').forEach(button=>{
          const keys=npQuizKeysForSelection(button);
          const isAiLecture= id==='screen-publichealth-mode-select' && button.getAttribute('onclick')?.includes("selectPublicHealthMode('ai_lecture')");
          if(keys || isAiLecture)addStar(button,isAiLecture || npHasQuizData(keys),isAiLecture?'講義あり':'問題あり');
        });
      });
      const roundScreen=document.getElementById('screen-round-select');
      if(roundScreen&&!roundScreen.classList.contains('hidden')){
        const select=roundScreen.querySelector('#roundSelect');
        const old=roundScreen.querySelector('.np-quiz-star-round');
        if(old)old.remove();
        if(select){
          const wrapper=select.parentElement;
          const current=select.value||'1';
          const keys=currentSubject&&currentSubject.id==='nursing_method'?['nursing_method']:npQuizKeysForSubject(currentSubject&&currentSubject.id);
          if(npHasQuizData(keys)){
            const star=document.createElement('span');star.className='np-quiz-star-round';star.textContent='★';
            star.setAttribute('aria-label','問題あり');star.style.cssText='color:#8b72a8;font-size:13px;line-height:1;flex-shrink:0;';
            wrapper.insertBefore(star,select);
          }
        }
      }
    }

    // 公衆衛生看護学概論はモード選択後に初めて問題配列へ登録される場合があるため、
    // ホーム表示前に各学期のデータを登録し、初回から科目カードの星を判定できるようにする。
    function npPrimePublicHealthNursingQuizData() {
      // 秋学期の既存データファイルが公開している取得関数を使う。
      // 同じデータを問題画面で登録する既存処理は変更しない。
      window.QUIZ_DB = window.QUIZ_DB || {};
      const loaders = [
        ['getPublicHealthNursingExerciseQuestionsAutumn', 'public_health_nursing_exercise_2026_autumn'],
        ['getPublicHealthNursingBasicQuestionsAutumn', 'public_health_nursing_basic_2026_autumn']
      ];
      loaders.forEach(([fnName, key]) => {
        if (Array.isArray(window.QUIZ_DB[key]) && window.QUIZ_DB[key].length > 0) return;
        if (typeof window[fnName] !== 'function') return;
        try {
          const questions = window[fnName]();
          if (Array.isArray(questions) && questions.length > 0) window.QUIZ_DB[key] = questions;
        } catch (error) {
          console.warn('[Nurse＋] 公衆衛生看護学概論の星判定用データを読み込めませんでした:', fnName, error);
        }
      });
    }

    // Re-check stars after asynchronously loaded quiz data arrives, including on the initial home screen.
    let npStarRefreshScheduled = false;
    function npScheduleQuizStarRefresh() {
      if (npStarRefreshScheduled) return;
      npStarRefreshScheduled = true;
      Promise.resolve().then(() => {
        npStarRefreshScheduled = false;
        npRefreshQuizStars();
        if (typeof renderSubjectList === 'function') renderSubjectList();
      });
    }

    function renderSubjectList() {
      const containers = [
        { element: document.getElementById('subject-list-container'), count: document.getElementById('subject-count-display') },
        { element: document.getElementById('bottom-menu-subject-list-container'), count: document.getElementById('bottom-menu-subject-count') }
      ].filter(target => target.element);
      const visibleSubjects = subjects.filter(s => s.visible !== false);
      containers.forEach(target => {
        if (target.count) target.count.textContent = `全${visibleSubjects.length}科目`;
        target.element.innerHTML = visibleSubjects.map(s => {
        const isPrep = s.status === 'preparing';
        const isPhysiology = s.id === 'physiology';
        const isAnatomy = s.id === 'anatomy';
        const isPublicHealth = s.id === 'public_health';
        const isPHN = s.id === 'public_health_nursing';
        const isNursing = s.id === 'nursing_method';
        const isBiochemistry = s.id === 'biochemistry';
        const statusLabel = isPrep ? '【準備中】' : (s.hasPhysiologyModes || isPhysiology ? '過去問・小テスト対応' : (s.hasAnatomyModes || isAnatomy ? '練習問題・応用問題対応' : (s.hasPublicHealthModes || isPublicHealth ? '過去問・演習問題・人物問題対応' : (s.hasPHNModes || isPHN ? '練習問題・演習問題対応' : (s.hasBiochemistryFormats || isBiochemistry ? '選択式・記述式対応' : (s.hasNursingModes || isNursing ? '12回別問題・問題数選択可' : (s.hasRounds ? '全13回 小テスト対応' : (s.fixedCount ? `過去問演習（${s.fixedCount}問固定）` : '過去問演習・問題数選択可'))))))));
       
        const avgAcc = isPrep ? null : getAverageAccuracy(s.id);
        const avgDisplay = (avgAcc !== null) ? `${avgAcc}%` : '-- %';

        const subjectHasQuiz = !isPrep && npHasSubjectQuiz(s.id);
        return `
          <div class="w-full h-full min-w-0">
            <button onclick="selectSubject('${s.id}')" ${isPrep ? 'disabled' : ''} class="card-item w-full ${target.element.id === 'bottom-menu-subject-list-container' ? 'h-[54px] p-3' : 'h-full min-h-[88px] p-4'} rounded-xl text-left flex items-center justify-between group relative" ${target.element.id === 'bottom-menu-subject-list-container' ? 'style="height: 54px !important; min-height: 54px !important; max-height: 54px !important; box-sizing: border-box;"' : ''}>
              ${subjectHasQuiz ? '<span class="np-quiz-star absolute left-[8px] bottom-[6px] text-[9px] leading-none pointer-events-none" style="color:#8b72a8" aria-label="問題あり">★</span>' : ''}
              <div class="flex items-center gap-2 min-w-0">
                <span class="shrink-0 px-1.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono ${target.element.id === 'bottom-menu-subject-list-container' ? 'text-[9px]' : 'text-[11px]'} font-bold" ${target.element.id === 'bottom-menu-subject-list-container' ? 'style="font-size: 9px !important;"' : ''}>${s.code}</span>
                <div class="min-w-0">
                  <div class="${target.element.id === 'bottom-menu-subject-list-container' ? 'text-[8px] leading-tight whitespace-nowrap' : 'text-sm'} font-medium text-slate-100 group-hover:text-amber-300 transition" ${target.element.id === 'bottom-menu-subject-list-container' ? 'style="font-size: 8px !important; white-space: nowrap !important;" data-np-text-scale-exclude="true"' : ''}>${s.name}</div>
                  ${target.element.id === 'bottom-menu-subject-list-container' ? '' : `<div class="text-[11px] ${isPrep ?  'text-amber-500/80 font-semibold' : 'text-slate-400 font-light'} mt-0.5">${statusLabel}</div>`}
                </div>
              </div>
              <div class="${target.element.id === 'bottom-menu-subject-list-container' ? 'grid grid-cols-[44px_12px] items-center gap-2 shrink-0' : 'flex items-center gap-2 shrink-0'}" ${target.element.id === 'bottom-menu-subject-list-container' ? 'style="display: grid; grid-template-columns: 44px 12px; align-items: center; column-gap: 8px; flex-shrink: 0;"' : ''}>
                <div class="${target.element.id === 'bottom-menu-subject-list-container' ? 'w-[44px] text-right' : 'text-right'}" ${target.element.id === 'bottom-menu-subject-list-container' ? 'style="width: 44px; text-align: right;"' : ''}>
                  <div class="${target.element.id === 'bottom-menu-subject-list-container' ? 'text-[10.5px]' : 'text-[10px]'} text-slate-500 font-light">${target.element.id === 'bottom-menu-subject-list-container' ? '平均' : '平均正答率'}</div>
                  <div class="${target.element.id === 'bottom-menu-subject-list-container' ? 'text-[11.5px]' : 'text-xs'} font-mono font-semibold ${avgAcc !== null ? 'text-amber-400' : 'text-slate-600'}">${avgDisplay}</div>
                </div>
                <span class="${target.element.id === 'bottom-menu-subject-list-container' ? 'w-3 text-center' : ''} text-slate-500 group-hover:text-amber-400 transition text-sm" ${target.element.id === 'bottom-menu-subject-list-container' ? 'style="width: 12px; text-align: center; justify-self: center;"' : ''}>${isPrep ? '🔒' : '→'}</span>
              </div>
            </button>
          </div>
        `;
        }).join('') + (target.element.id === 'bottom-menu-subject-list-container' ? '<button type="button" onclick="showBottomMenuFlashcardSubjects()" class="col-span-2 md:col-span-3 w-full px-4 py-3 flex items-center justify-center gap-2 rounded-xl bg-emerald-100 text-emerald-900 text-sm font-semibold"><span>暗記カード</span><span aria-hidden="true">→</span></button>' : '');
      });
    }

    function selectSubject(subjectId) {
      currentNursingOverviewMode = 'exercise';
      currentSubject = subjects.find(s => s.id === subjectId);
      if (!currentSubject || currentSubject.status === 'preparing') return;

      recordPresenceEvent('subject_select', {
        subjectId: currentSubject.id,
        subjectName: currentSubject.name
      });
      showSemesterSelectionScreen();
    }

    function showSemesterSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-semester-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
      document.getElementById('semester-subject-title').textContent = `${currentSubject.name} - 学期選択`;

      const springBtn = document.getElementById('semester-spring-btn');
      const autumnBtn = document.getElementById('semester-autumn-btn');

      const setting = currentSubject.id === 'constitution' ? 'autumn' : (currentSubject.semesterSetting || 'all');

      if (setting === 'spring') {
        springBtn.classList.remove('hidden');
        autumnBtn.classList.add('hidden');
      } else if (setting === 'autumn') {
        springBtn.classList.add('hidden');
        autumnBtn.classList.remove('hidden');
      } else {
        springBtn.classList.remove('hidden');
        autumnBtn.classList.remove('hidden');
      }
    }

    function selectSemester(semester) {
      if (currentSubject?.id === 'constitution' && semester !== '2026_autumn') return;
      currentSemester = semester;

      if (currentSubject.id === 'gerontological_nursing_intro' || currentSubject.id === 'adult_nursing_intro') {
        showNursingOverviewModeSelectionScreen();
      } else if (currentSubject.id === 'constitution') {
        showConstitutionModeSelectionScreen();
      } else if (currentSubject.id === 'physiology' || currentSubject.hasPhysiologyModes) {
        if (semester === '2026_autumn') showAutumnPhysiologyModeSelectionScreen();
        else showPhysiologyModeSelectionScreen();
      } else if (currentSubject.id === 'anatomy' || currentSubject.hasAnatomyModes) {
        showAnatomyModeSelectionScreen();
      } else if (currentSubject.id === 'public_health' || currentSubject.hasPublicHealthModes) {
        showPublicHealthModeSelectionScreen();
      } else if (currentSubject.id === 'public_health_nursing' || currentSubject.hasPHNModes) {
        showPHNModeSelectionScreen();
      } else if (currentSubject.id === 'biochemistry' || currentSubject.hasBiochemistryFormats) {
        showBiochemistryFormatSelectionScreen();
      } else if (currentSubject.id === 'pharmacology') {
        showPharmacologyModeSelectionScreen();
      } else if (currentSubject.id === 'pathology') {
        showPathologyModeSelectionScreen();
      } else if (currentSubject.id === 'nursing_method_3') {
        showNursingMethod3ModeSelectionScreen();
      } else if (currentSubject.id === 'nutrition') {
        showNutritionModeSelectionScreen();
      } else if (currentSubject.id === 'nursing_method' || currentSubject.hasNursingModes) {
        showNursingModeSelectionScreen();
      } else if (currentSubject.hasRounds) {
        showRoundSelectionScreen();
      } else {
        currentRound = null;
        showStartScreen();
      }
    }

    function showConstitutionModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-constitution-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectConstitutionMode(mode) {
      currentConstitutionMode = mode === 'exercise' ? 'exercise' : 'past';
      showStartScreen();
    }

    function showBiochemistryFormatSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-biochemistry-format-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function showPhysiologyModeSelectionScreen() {
      hideAllScreens();
      const screen = document.getElementById('screen-physiology-mode-select');
      if (screen) {
        screen.classList.remove('hidden');
        screen.style.removeProperty('display');
      }
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectPhysiologyMode(mode) {
      currentPhysiologyMode = mode;
      showStartScreen();
    }

    // 2026秋学期は春学期と独立したモード選択・開始処理を使用する。
    function showAutumnPhysiologyModeSelectionScreen() {
      hideAllScreens();
      const screen = document.getElementById('screen-physiology-autumn-mode-select');
      if (screen) {
        screen.classList.remove('hidden');
        screen.style.removeProperty('display');
      }
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectAutumnPhysiologyMode(mode) {
      currentPhysiologyMode = mode === 'quiz' ? 'quiz' : 'past';
      showStartScreen();
    }

    function showAnatomyModeSelectionScreen() {
      hideAllScreens();
      const screen = document.getElementById('screen-anatomy-mode-select');
      const buttons = screen.querySelectorAll('button[onclick^="selectAnatomyMode("]');
      const autumn = currentSemester === '2026_autumn';
      if (buttons[0]) {
        buttons[0].querySelector('.text-sm').textContent = autumn ? '小テスト' : '練習問題';
        const description = buttons[0].querySelector('[class*="text-[11px]"]');
        if (description) description.textContent = autumn ? '秋学期の小テスト問題' : '春学期の練習問題';
        buttons[0].setAttribute('onclick', "selectAnatomyMode('quiz')");
      }
      if (buttons[1]) {
        buttons[1].querySelector('.text-sm').textContent = autumn ? '練習問題' : '応用問題';
        const description = buttons[1].querySelector('[class*="text-[11px]"]');
        if (description) description.textContent = autumn ? '秋学期の練習問題' : '春学期の応用問題';
        buttons[1].setAttribute('onclick', autumn ? "selectAnatomyMode('practice')" : "selectAnatomyMode('practice')");
      }
      if (buttons[2]) buttons[2].classList.toggle('hidden', !autumn);
      screen.classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectAnatomyMode(mode) {
      currentAnatomyMode = mode;
      if (currentSemester === '2026_autumn') {
        showAnatomyFormatSelectionScreen();
      } else {
        showStartScreen();
      }
    }

    function showAnatomyFormatSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-anatomy-format-select').classList.remove('hidden');
      document.getElementById('screen-anatomy-format-select').style.removeProperty('display');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectAnatomyFormat(format) {
      currentAnatomyFormat = format === 'written' ? 'written' : 'choice';
      showStartScreen();
    }

    function showNursingOverviewModeSelectionScreen() {
      hideAllScreens();
      const screen = document.getElementById('screen-nursing-overview-mode-select');
      if (screen) screen.classList.remove('hidden');
      const quizModeButton = document.getElementById('nursing-overview-quiz-mode-button');
      if (quizModeButton) quizModeButton.classList.toggle('hidden', currentSubject?.id !== 'gerontological_nursing_intro');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectNursingOverviewMode(mode = 'exercise') {
      currentNursingOverviewMode = currentSubject?.id === 'gerontological_nursing_intro' && mode === 'quiz' ? 'quiz' : 'exercise';
      showStartScreen();
    }

    function showPublicHealthModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-publichealth-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function showPublicHealthExerciseTypeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-publichealth-exercise-type')?.classList.remove('hidden');
      updateStudyBreadcrumb();
    }

    function showPublicHealthRoundSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-publichealth-round-select')?.classList.remove('hidden');
      updateStudyBreadcrumb();
    }

    function selectPublicHealthExerciseType(type) {
      currentPublicHealthExerciseType = type;
      if (type === 'written') {
        currentPublicHealthRound = 'written';
        showStartScreen();
      } else {
        showPublicHealthRoundSelectionScreen();
      }
    }

    function selectPublicHealthRound(round) {
      currentPublicHealthRound = String(round);
      currentPublicHealthExerciseType = 'choice';
      showStartScreen();
    }

    function selectPublicHealthMode(mode) {
      currentPublicHealthMode = mode;
      if (mode === 'ai_lecture') {
        showPublicHealthAiLectures();
      } else if (mode === 'exercise') {
        currentPublicHealthExerciseType = 'choice';
        currentPublicHealthRound = 'all';
        showPublicHealthExerciseTypeSelectionScreen();
      } else {
        showStartScreen();
      }
    }

    let currentPublicHealthAiLecture = null;
    const PUBLIC_HEALTH_AI_VIDEO_URLS = {
      1: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.1._.mp4',
      2: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.2._.mp4',
      3: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.3._.mp4',
      4: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.4._.mp4',
      5: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.5._.mp4',
      6: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.6._.mp4',
      7: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.7._.mp4',
      8: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v2/_.8._.mp4'
    };
    const publicHealthAiLectureDurationsSeconds = {};
    const PUBLIC_HEALTH_AI_DURATION_CACHE_KEY = 'nurse_public_health_ai_lecture_durations_v1';
    const publicHealthAiDurationProbeVideos = {};
    try {
      const cachedDurations = JSON.parse(localStorage.getItem(PUBLIC_HEALTH_AI_DURATION_CACHE_KEY) || '{}');
      for (let round = 1; round <= 8; round++) {
        const seconds = Number(cachedDurations[String(round)]);
        if (Number.isFinite(seconds) && seconds > 0) publicHealthAiLectureDurationsSeconds[round] = seconds;
      }
    } catch (_) {}
    function preloadPublicHealthAiLectureDurations() {
      renderPublicHealthAiLectureDurations();
      for (let round = 1; round <= 8; round++) {
        if (publicHealthAiLectureDurationsSeconds[round] > 0 || publicHealthAiDurationProbeVideos[round]) continue;
        const probe = document.createElement('video');
        publicHealthAiDurationProbeVideos[round] = probe;
        probe.preload = 'metadata';
        probe.crossOrigin = 'anonymous';
        probe.onloadedmetadata = () => {
          const seconds = Number(probe.duration);
          if (!Number.isFinite(seconds) || seconds <= 0) return;
          publicHealthAiLectureDurationsSeconds[round] = seconds;
          try {
            const cached = JSON.parse(localStorage.getItem(PUBLIC_HEALTH_AI_DURATION_CACHE_KEY) || '{}');
            cached[String(round)] = seconds;
            localStorage.setItem(PUBLIC_HEALTH_AI_DURATION_CACHE_KEY, JSON.stringify(cached));
          } catch (_) {}
          renderPublicHealthAiLectureDurations();
        };
        probe.onerror = () => { delete publicHealthAiDurationProbeVideos[round]; };
        probe.src = PUBLIC_HEALTH_AI_VIDEO_URLS[round];
        probe.load();
      }
    }
    function formatPublicHealthAiLectureDuration(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return '全体時間を取得中';
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.round(seconds % 60);
      return minutes + '分' + String(remainingSeconds).padStart(2, '0') + '秒';
    }
    function formatPublicHealthAiLectureClock(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
      const total = Math.floor(seconds);
      return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
    }
    function renderPublicHealthAiLectureDurations() {
      for (let round = 1; round <= 8; round++) {
        const seconds = publicHealthAiLectureDurationsSeconds[round] || 0;
        const label = document.getElementById('publichealth-ai-lecture-duration-' + round);
        if (label) label.textContent = '動画全体 ' + formatPublicHealthAiLectureDuration(seconds);
      }
    }
    const PUBLIC_HEALTH_AI_PROGRESS_KEY = 'nurse_public_health_ai_lecture_progress_v2';
    let publicHealthAiProgressTimer = null;
    let publicHealthAiLastSavedTime = 0;
    let publicHealthAiCompletingSegment = false;
    let publicHealthAiMetadataReady = false;

    function getPublicHealthAiProgress() {
      try {
        const value = JSON.parse(localStorage.getItem(PUBLIC_HEALTH_AI_PROGRESS_KEY) || '{}');
        return value && typeof value === 'object' ? value : {};
      } catch (_) { return {}; }
    }
    function savePublicHealthAiProgress(round, currentTime, duration, completed) {
      if (!round || !Number.isFinite(currentTime)) return;
      const progress = getPublicHealthAiProgress();
      progress[String(round)] = {
        currentTime: Math.max(0, currentTime),
        duration: Number.isFinite(duration) ? Math.max(0, duration) : 0,
        completed: !!completed,
        updatedAt: Date.now()
      };
      try { localStorage.setItem(PUBLIC_HEALTH_AI_PROGRESS_KEY, JSON.stringify(progress)); } catch (_) {}
      renderPublicHealthAiLectureProgress();
    }
    function renderPublicHealthAiLectureProgress() {
      const progress = getPublicHealthAiProgress();
      for (let round = 1; round <= 8; round++) {
        const item = progress[String(round)] || {};
        const duration = Number(item.duration) || 0;
        const currentTime = Number(item.currentTime) || 0;
        const percent = item.completed ? 100 : (duration > 0 ? Math.min(99, Math.floor(currentTime / duration * 100)) : 0);
        const label = document.getElementById('publichealth-ai-lecture-progress-' + round);
        const bar = document.getElementById('publichealth-ai-progress-bar-' + round);
        if (label) label.textContent = item.completed ? '視聴完了' : (currentTime > 0 ? '続きから再生 ・ ' + percent + '%' : '未視聴');
        if (bar) bar.style.width = percent + '%';
      }
    }
    function getPublicHealthAiVideo() {
      return document.getElementById('publichealth-ai-lecture-video');
    }
    function clearPublicHealthAiProgressTimer() {
      if (publicHealthAiProgressTimer) window.clearInterval(publicHealthAiProgressTimer);
      publicHealthAiProgressTimer = null;
    }
    function saveCurrentPublicHealthAiVideoProgress(completed = false, forcedTime = null) {
      const video = getPublicHealthAiVideo();
      if (!currentPublicHealthAiLecture || !video || !publicHealthAiMetadataReady) return;
      const currentTime = Number.isFinite(forcedTime) ? forcedTime : video.currentTime;
      const duration = video.duration;
      if (Number.isFinite(currentTime) && Number.isFinite(duration) && duration > 0) {
        publicHealthAiLastSavedTime = currentTime;
        savePublicHealthAiProgress(currentPublicHealthAiLecture, currentTime, duration, completed);
      }
    }
    function startPublicHealthAiProgressTimer() {
      clearPublicHealthAiProgressTimer();
      publicHealthAiProgressTimer = window.setInterval(() => {
        const video = getPublicHealthAiVideo();
        if (!currentPublicHealthAiLecture || !video || video.paused || !publicHealthAiMetadataReady) return;
        const currentTime = video.currentTime;
        if (Number.isFinite(video.duration) && video.duration > 0 && Math.floor(currentTime / 5) > Math.floor(publicHealthAiLastSavedTime / 5)) {
          saveCurrentPublicHealthAiVideoProgress(false);
        }
      }, 1000);
    }
    function togglePublicHealthAiPlayback() {
      const video = getPublicHealthAiVideo();
      if (!video || (!video.src && !video.querySelector('source[type="video/mp4"]')?.src)) return;
      if (video.paused) {
        const status = document.getElementById('publichealth-ai-lecture-status');
        video.play().catch(error => {
          if (status) status.textContent = '再生を開始できませんでした。もう一度再生ボタンを押してください。';
        });
      } else {
        video.pause();
      }
    }
    function setPublicHealthAiPlaybackRate(rate) {
      const video = getPublicHealthAiVideo();
      const value = Number(rate);
      if (video && [0.5,0.75,1,1.25,1.5,1.75,2].includes(value)) video.playbackRate = value;
    }
    function showPublicHealthAiLectures() {
      hideAllScreens();
      document.getElementById('screen-publichealth-ai-lectures')?.classList.remove('hidden');
      renderPublicHealthAiLectureProgress();
      preloadPublicHealthAiLectureDurations();
      updateStudyBreadcrumb();
    }
    function goToNextPublicHealthAiLecture() {
      if (!currentPublicHealthAiLecture) return;
      if (currentPublicHealthAiLecture >= 8) {
        showPublicHealthAiLectures();
        return;
      }
      openPublicHealthAiLecture(currentPublicHealthAiLecture + 1);
    }
    // 公衆衛生学AI講義の用語検索インデックス（動画内の秒数）
    const PUBLIC_HEALTH_AI_SEARCH_INDEX = [["ウィンスロー",1,43],["公衆衛生",1,36],["WHO",1,194],["健康の定義",1,559],["ヘルスプロモーション",8,392],["憲法第25条",1,247],["健康の改善",1,142],["健康の保持",1,157],["サービスの改善",1,173],["ヒポクラテス",2,33],["ジョン・スノー",2,58],["平均寿命",2,239],["健康寿命",2,521],["年齢調整死亡率",2,178],["疫学",3,26],["分析疫学",3,358],["介入研究",3,83],["横断研究",3,116],["相対危険度",3,163],["感度",3,190],["標準治療",3,276],["環境基本法",4,48],["感染症法",4,287],["感染源",4,217],["感染経路",4,27],["感受性",4,27],["ワクチン",4,651],["健康日本21",5,21],["健康増進法",5,21],["ポピュレーションアプローチ",5,619],["母子健康手帳",6,44],["地域包括ケア",6,385],["健康危機管理",6,17],["作業環境管理",7,66],["作業管理",7,74],["健康管理",7,82],["労働安全衛生法",5,426],["ストレスチェック",7,254],["自殺対策",7,274],["社会保障",8,0],["社会保険",8,35],["社会福祉",1,494],["公的扶助",8,44],["メディケア",8,149],["メディケイド",8,157],["NHS",8,137],["モラルハザード",8,378],["逆選択",8,378],["診療報酬",8,223],["特異度",3,204,"得意度"],["陽性的中度",3,212,"陽性反応適中度"],["症例対照研究",3,124,"省例対象研究"],["コホート研究",3,136,"古法と研究"],["人口静態統計",2,333,"人工生態統計"],["人口動態統計",2,341,"人口動体統計"],["保健所",5,72,"保険所"],["市町村保健センター",5,54,"市町村保険センター"],["特定健康診査",5,403,"特定健康審査"],["特定保健指導",5,418,"特定保険指導"],["母子保健法",6,31,"母子保険法"],["介護保険",6,118],["後期高齢者医療制度",6,133],["トリアージ",6,401,"治療の優先順位"],["合計特殊出生率",2,163,"合計特殊出勝率"],["出生率",2,189,"出勝率"],["死因",2,270],["がん",5,171,"癌"],["水俣病",4,86,"南股病"],["新潟水俣病",4,96],["イタイイタイ病",4,111,"遺体遺体病"],["四日市ぜんそく",4,120,"四日速"],["飛沫感染",4,255,"渋感線"],["空気感染",4,255,"空気感線"],["不顕性感染",4,273,"ふキラ感染"],["1類感染症",4,340],["2類感染症",4,349],["3類感染症",4,367],["4類感染症",4,376],["5類感染症",4,386],["自然受動免疫",4,773],["一次予防",5,222],["二次予防",5,231],["三次予防",5,516],["ハイリスクアプローチ",5,528],["喫煙率",5,310],["糖尿病",5,344],["高齢化社会",6,87],["高齢社会",6,95],["健康危機管理基本指針",6,157],["災害派遣医療チーム",6,239],["エコノミークラス症候群",6,248],["フレイル",6,475],["サルコペニア",6,475],["PTSD",6,540],["職業病",7,111],["労働基準法",7,159],["労災保険",7,172],["精神衛生法",7,202],["精神保健法",7,210],["精神保健福祉法",7,219],["セルフケア",7,243],["国民皆保険",8,63],["フリーアクセス",8,70],["高額療養費制度",8,78],["医療費",8,99],["社会保険方式",8,129],["自己負担",8,200],["年齢調整",2,178],["保健統計",2,333],["疫学の定義",3,26],["標準化死亡比",2,178],["人口",2,333],["災害",6,187]];
    function normalizePublicHealthAiSearchText(value) {
      return String(value || "").normalize("NFKC").toLowerCase().replace(/[\s　。、・「」『』（）()!?？,，]/g, "");
    }
    function searchPublicHealthAiTranscript(value) {
      const container = document.getElementById("publichealth-ai-search-results");
      if (!container) return;
      container.replaceChildren();
      const query = normalizePublicHealthAiSearchText(value);
      if (!query) return;
      const matches = PUBLIC_HEALTH_AI_SEARCH_INDEX.filter(item => {
        const searchable = normalizePublicHealthAiSearchText([item[0], item[3] || ""].join(" "));
        return searchable.includes(query) || query.includes(searchable);
      }).slice(0, 30);
      if (!matches.length) {
        const empty = document.createElement("p");
        empty.className = "text-xs text-slate-400 py-2";
        empty.textContent = "該当する用語は見つかりませんでした。文字起こしの誤変換や表記違いにより検索できない場合があります。";
        container.appendChild(empty);
        return;
      }
      const titles = ["理念","歴史・保健統計","疫学","環境・感染症","地域・成人保健","母子・高齢者・危機管理","産業・精神保健","社会保障・医療制度"];
      matches.forEach(item => {
        const [term, round, transcriptSeconds] = item;
        const videoOffsets = [-38,12,73,135,204,267,326,375];
        const seconds = Math.max(0, transcriptSeconds + videoOffsets[round - 1]);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "w-full flex items-center justify-between gap-3 rounded-lg border border-slate-700/70 bg-slate-900/60 px-3 py-2.5 text-left hover:border-amber-500/60 transition";
        button.onclick = () => openPublicHealthAiLecture(round, seconds);
        const label = document.createElement("span");
        label.className = "min-w-0";
        const name = document.createElement("span");
        name.className = "block text-xs font-medium text-slate-100";
        name.textContent = term;
        const location = document.createElement("span");
        location.className = "block text-[10px] text-slate-400 mt-0.5";
        location.textContent = "第" + round + "回 " + titles[round - 1];
        const time = document.createElement("span");
        time.className = "shrink-0 text-xs font-mono text-amber-400";
        time.textContent = formatPublicHealthAiLectureClock(seconds);
        label.append(name, location);
        button.append(label, time);
        container.appendChild(button);
      });
    }

    async function openPublicHealthAiLecture(round, startAtSeconds = null) {
      hideAllScreens();
      currentPublicHealthAiLecture = Number(round);
      const nextButton = document.getElementById('publichealth-ai-next-lecture');
      if (nextButton) nextButton.classList.add('hidden');
      document.getElementById('screen-publichealth-ai-lecture-player')?.classList.remove('hidden');
      const lectureTitles = [
  "理念",
  "歴史・保健統計",
  "疫学",
  "環境・感染症",
  "地域・成人保健",
  "母子・高齢者・危機管理",
  "産業・精神保健",
  "社会保障・医療制度"
];
      document.getElementById('publichealth-ai-lecture-title').textContent = lectureTitles[Number(round) - 1] || 'AI講義';
      const status = document.getElementById('publichealth-ai-lecture-status');
      const video = getPublicHealthAiVideo();
      if (!video) {
        status.textContent = '動画プレーヤーを表示できませんでした。';
        return;
      }
      status.textContent = 'GitHubの動画ファイルを読み込んでいます...';
      clearPublicHealthAiProgressTimer();
      video.pause();
      video.onloadedmetadata = () => {
        if (currentPublicHealthAiLecture !== Number(round)) return;
        publicHealthAiMetadataReady = true;
        const savedItem = getPublicHealthAiProgress()[String(round)] || {};
        const savedTime = startAtSeconds !== null && Number.isFinite(Number(startAtSeconds))
          ? Number(startAtSeconds)
          : (savedItem.completed ? 0 : (Number(savedItem.currentTime) || 0));
        const safeTime = Math.min(Math.max(0, savedTime), Math.max(0, video.duration - 0.5));
        try { video.currentTime = safeTime; } catch (_) {}
        publicHealthAiLastSavedTime = safeTime;
        publicHealthAiLectureDurationsSeconds[Number(round)] = video.duration;
        renderPublicHealthAiLectureDurations();
        const rateSelect = document.querySelector('#screen-publichealth-ai-lecture-player select[aria-label="再生速度"]');
        video.playbackRate = Number(rateSelect?.value) || 1;
        status.textContent = '動画を読み込みました。再生できます。';
      };
      video.onseeking = () => {
        if (currentPublicHealthAiLecture !== Number(round) || !publicHealthAiMetadataReady) return;
        const target = Math.max(0, Math.min(video.currentTime, video.duration - 0.5));
        if (Math.abs(target - video.currentTime) > 0.25) {
          try { video.currentTime = target; } catch (_) {}
        }
      };
      video.oncanplay = () => {
        if (currentPublicHealthAiLecture === Number(round) && video.paused) {
          status.textContent = '動画を読み込みました。再生できます。';
        }
      };
      video.onplay = () => {
        if (currentPublicHealthAiLecture !== Number(round)) return;
        recordPresenceEvent('lecture_start', {
          subjectId: 'public_health', subjectName: '公衆衛生学',
          modeName: 'AI講義', semester: currentSemester, roundName: '第' + round + '回'
        });
        startPublicHealthAiProgressTimer();
        status.textContent = '講義を再生中です。';
      };
      video.onpause = () => {
        if (currentPublicHealthAiLecture !== Number(round)) return;
        if (publicHealthAiCompletingSegment) {
          publicHealthAiCompletingSegment = false;
          clearPublicHealthAiProgressTimer();
          return;
        }
        saveCurrentPublicHealthAiVideoProgress(false);
        clearPublicHealthAiProgressTimer();
        if (!video.ended) status.textContent = '一時停止中です。';
      };
      video.onended = () => {
        if (currentPublicHealthAiLecture !== Number(round)) return;
        saveCurrentPublicHealthAiVideoProgress(true);
        clearPublicHealthAiProgressTimer();
        recordPresenceEvent('lecture_complete', {
          subjectId: 'public_health', subjectName: '公衆衛生学',
          modeName: 'AI講義', semester: currentSemester, roundName: '第' + round + '回'
        });
        status.textContent = 'この講義の視聴が完了しました。';
        const nextButton = document.getElementById('publichealth-ai-next-lecture');
        if (nextButton) {
          nextButton.textContent = Number(round) >= 8 ? '講義一覧へ戻る' : '次の講義へ';
          nextButton.classList.remove('hidden');
        }
      };
      video.onerror = () => {
        if (currentPublicHealthAiLecture !== Number(round)) return;
        const mediaError = video.error;
        const code = mediaError?.code || 0;
        const messages = {
          1: '動画の読み込みが中断されました。通信状態を確認してください。',
          2: '動画の通信に失敗しました。GitHubの動画URLまたは通信状態を確認してください。',
          3: '動画のデコードに失敗しました。MP4の映像・音声形式を確認してください。',
          4: 'この端末で再生できない動画形式、または取得できない動画ファイルです。MP4の形式と配信設定を確認してください。'
        };
        status.textContent = (messages[code] || '動画を読み込めませんでした。') + '（MediaError ' + code + '）';
      };
      video.onwaiting = () => {
        if (currentPublicHealthAiLecture === Number(round)) status.textContent = '動画を読み込んでいます...';
      };
      publicHealthAiMetadataReady = false;
      const videoSource = video.querySelector('source[type="video/mp4"]');
      if (!videoSource) {
        status.textContent = '動画ソースを設定できませんでした。';
        return;
      }
      videoSource.src = PUBLIC_HEALTH_AI_VIDEO_URLS[Number(round)] || '';
      video.load();
      recordPresenceEvent('lecture_open', {
        subjectId: 'public_health', subjectName: '公衆衛生学',
        modeName: 'AI講義', semester: currentSemester, roundName: '第' + round + '回'
      });
      updateStudyBreadcrumb();
    }
    function closePublicHealthAiLecture() {
      const video = getPublicHealthAiVideo();
      if (currentPublicHealthAiLecture) {
        saveCurrentPublicHealthAiVideoProgress(false);
        recordPresenceEvent('lecture_exit', {
          subjectId: 'public_health', subjectName: '公衆衛生学',
          modeName: 'AI講義', semester: currentSemester, roundName: '第' + currentPublicHealthAiLecture + '回'
        });
      }
      clearPublicHealthAiProgressTimer();
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.querySelector('source[type="video/mp4"]')?.removeAttribute('src');
        video.load();
        video.onloadedmetadata = video.oncanplay = video.onplay = video.onpause = null;
        video.onended = video.onerror = video.onwaiting = video.onseeking = null;
      }
      publicHealthAiMetadataReady = false;
      currentPublicHealthAiLecture = null;
    }
    window.addEventListener('pagehide', () => {
      saveCurrentPublicHealthAiVideoProgress(false);
      if (currentPublicHealthAiLecture) recordPresenceEvent('lecture_exit', {
        subjectId: 'public_health', subjectName: '公衆衛生学',
        modeName: 'AI講義', semester: currentSemester, roundName: '第' + currentPublicHealthAiLecture + '回'
      });
    });

    const publicHealthPeopleEntries = [
      ['エドウィン・チャドウィック','【関連年：1842年・1848年】労働人口集団の衛生状態に関する報告書（サニタリーレポート）を著し、疾病予防は社会の責任であると主張。1848年には世界最初の公衆衛生法が制定された。'],
      ['ジョン・スノウ','【関連年：1854年】ロンドンのコレラ流行時、患者の分布と井戸の位置を調査し、汚染された飲用水が感染源であると推測。ブロードストリートのポンプを封鎖して流行を食い止め、疫学の父と呼ばれる。'],
      ['ウィンスロー','【関連年：1920年】公衆衛生を、地域社会の組織的な努力によって疾病を予防し、寿命を延長し、身体的・精神的健康と能率の増進を図る科学・技術と定義した。'],
      ['ジェフリー・ローズ','集団全体に働きかけて健康リスクの分布を改善する「ポピュレーション・アプローチ」を提唱した。'],
      ['ロベルト・コッホ','【関連年：1882年・1884年】細菌が病気の原因となることを示し、1882年に結核菌、1884年にコレラ菌を発見した。病原体を特定する「コッホの条件」でも知られる。'],
      ['ルイ・パスツール','【関連年：1870年ごろ以降】病原体説と実験医学を進め、瘴気説と対立した。コッホらとともに感染症の原因を病原体から捉える考え方を発展させた。'],
      ['ナイチンゲール','看護病院の環境改善に尽力し、空気中のミアズマが病気の原因になると考えて病室の換気を重視した。'],
      ['マックス・フォン・ペッテンコーフェル','【関連年：1850〜1900年ごろ】薬学・医学・化学の知識を総合し、人々が健康に生活するために必要な知識を考える衛生学を創始した。'],
      ['ルドルフ・フィルヒョウ','【関連年：1850〜1900年ごろ】病理学者であり改革派政治家として、公衆衛生の改善を強く訴えた。ベルリンの近代的な上下水道整備にも尽力した。'],
      ['ヨハン・ペーター・フランク','【関連年：1800年ごろ】「完全なる医学的警察制度（完全なる医事行政体系）」を論述し、衛生・社会医学に基づく保健サービスと、衛生への行政介入の重要性を示した。'],
      ['アントニ・ファン・レーウェンフック','【関連年：17世紀】オランダの人物。自作の顕微鏡を使って世界で初めて細菌を発見した。'],
      ['アンドレアス・ヴェサリウス','【関連年：1543年】『ファブリカ（人体構造論）』を著し、人体の構造を解剖学的にまとめた。'],
      ['アレクサンダー・フレミング','【関連年：1928年・1940年代】1928年にペニシリンを発見。その後、1940年代に精製と大量生産が可能となり、抗生物質の実用化につながった。'],
      ['コロンブス','【関連年：15世紀】イタリア出身の探検家。欧州と南北アメリカとの交流を通じ、じゃがいもやたばこなどを広める一方、梅毒・結核・天然痘などの感染症の広がりにも関係した（一部は現在も論争がある）。'],
      ['カリコ／ワイスマン','【関連年：2023年】mRNAワクチンの開発に貢献した。mRNAワクチンはCOVID-19に対して2020年に実用化され、両者は2023年にノーベル生理学・医学賞を受賞した。'],
      ['ヴィルヘルム・レントゲン','X線を発見した。X線は医療分野のX線検査やCT検査などに利用される電離放射線である。'],
      ['ヒポクラテス','【関連年代：古代ギリシア】病気は汚れた空気などから発生するという瘴気説（ミアズマ）を提唱したとされる。'],
      ['長与専斎','【関連年：1875年】内務省衛生局長となり、司薬場の建設、医制の制定、防疫・検疫制度の導入などを進め、日本の衛生行政の基礎を築いた。「衛生」をドイツ語hygieneの訳語として用いた。'],
      ['高木兼寛','イギリスに留学した海軍軍医。白米中心の食事が脚気の原因と考え、玄米やパンを取り入れた食事改善を実践し、軍艦乗組員の脚気や壊血病の予防に成功した。'],
      ['森林太郎（森鴎外）','ドイツに留学して衛生学を学び、陸軍省医務局長（軍医）などを務めた。脚気対策では脚気細菌説をとり、栄養説を主張した高木兼寛と対立した。'],
      ['呉秀三','【関連年：1900年】精神病者監護法のもとで行われていた私宅監置の実態を調査。1府14県で364の私宅監置例を報告し、精神病者監護法を批判した。'],
      ['北里柴三郎','破傷風菌の純粋培養に成功し、ペスト菌の発見でも知られる細菌学者。'],
      ['志賀潔','赤痢菌を発見した細菌学者。'],
      ['鈴木梅太郎','米ぬかから脚気に有効な成分オリザニンを抽出した。']
    ];

    function renderPublicHealthPeopleList(query = '') {
      const list = document.getElementById('public-health-people-list');
      if (!list) return;
      const q = String(query || '').trim().toLocaleLowerCase();
      const entries = publicHealthPeopleEntries.filter(([name, detail]) =>
        !q || (name + ' ' + detail).toLocaleLowerCase().includes(q)
      );
      list.innerHTML = entries.length ? entries.map(([name, detail]) =>
        '<article class="p-3 rounded-xl bg-slate-900/60 border border-slate-700/70">' +
        '<h3 class="text-sm font-semibold text-slate-100">' + name + '</h3>' +
        '<p class="text-xs text-slate-400 mt-1 leading-relaxed">' + detail + '</p></article>'
      ).join('') : '<p class="text-center text-xs text-slate-500 py-6">該当する人物はありません。</p>';
    }

    function openPublicHealthPeopleList() {
      hideAllScreens();
      const screen = document.getElementById('screen-public-health-people');
      if (screen) screen.classList.remove('hidden');
      const search = document.getElementById('public-health-people-search');
      if (search) search.value = '';
      renderPublicHealthPeopleList();
      updateStudyBreadcrumb();
    }

    function filterPublicHealthPeopleList() {
      const search = document.getElementById('public-health-people-search');
      renderPublicHealthPeopleList(search ? search.value : '');
    }

    function closePublicHealthPeopleList() {
      showStartScreen();
    }

    function showPHNModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-phn-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectPHNMode(mode) {
      currentPHNMode = mode;
      showStartScreen();
    }

    function showPathologyModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-pathology-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function showPathologyRoundSelectionScreen() {
  hideAllScreens();

  const modeLabel =
    currentPathologyMode === 'quiz'
      ? '小テスト'
      : currentPathologyMode === 'practice'
        ? '小テスト練習'
        : '演習問題';

  document.getElementById('pathology-round-select-label').textContent =
    `${modeLabel}：回数を選択してください`;

  document.getElementById('screen-pathology-round-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
}

    function selectPathologyMode(mode) {
      currentPathologyMode = mode;
      showPathologyRoundSelectionScreen();
    }

    function selectPathologyRound(round) {
      currentPathologyRound = round;
      currentRound = round;
      showStartScreen();
    }

    function showPharmacologyAiLectures() {
      hideAllScreens();
      document.getElementById('screen-pharmacology-ai-lectures')?.classList.remove('hidden');
      renderPharmacologyAiLectureCards();
      renderPharmacologyAiLectureProgress();
      preloadPharmacologyAiLectureDurations();
      updateStudyBreadcrumb();
    }

    let currentPharmacologyAiLecture = null;
    const PHARMACOLOGY_AI_VIDEO_URLS = {
      ...Object.fromEntries(Array.from({ length: 15 }, (_, index) => [index + 1, ""])),
      3: 'https://github.com/Testpreparation/Test-prep-workbook/releases/download/lecture-video-v3/_.3_.7._._.mp4'
    };
    function renderPharmacologyAiLectureCards() {
      const screen = document.getElementById('screen-pharmacology-ai-lectures');
      const grid = screen?.querySelector('.grid.grid-cols-2');
      if (!grid) return;
      const cards = Array.from(grid.querySelectorAll('button[onclick^="openPharmacologyAiLecture("]'));
      const getRound = card => Number(card.getAttribute('onclick').replace('openPharmacologyAiLecture(', '').replace(')', '')) || 0;
      cards.sort((a, b) => getRound(a) - getRound(b));
      cards.forEach(card => {
        const round = getRound(card);
        const hasVideo = !!PHARMACOLOGY_AI_VIDEO_URLS[round];
        card.classList.toggle('hidden', !hasVideo);
        if (hasVideo) {
          card.style.removeProperty('display');
        } else {
          card.style.setProperty('display', 'none', 'important');
        }
        grid.appendChild(card);
      });
    }
    const pharmacologyAiLectureDurationsSeconds = {};
    const PHARMACOLOGY_AI_DURATION_CACHE_KEY = 'nurse_pharmacology_ai_lecture_durations_v1';
    const pharmacologyAiDurationProbeVideos = {};
    try {
      const cachedDurations = JSON.parse(localStorage.getItem(PHARMACOLOGY_AI_DURATION_CACHE_KEY) || '{}');
      for (let round = 1; round <= 15; round++) {
        const seconds = Number(cachedDurations[String(round)]);
        if (Number.isFinite(seconds) && seconds > 0) pharmacologyAiLectureDurationsSeconds[round] = seconds;
      }
    } catch (_) {}
    function preloadPharmacologyAiLectureDurations() {
      renderPharmacologyAiLectureDurations();
      for (let round = 1; round <= 15; round++) {
        if (pharmacologyAiLectureDurationsSeconds[round] > 0 || pharmacologyAiDurationProbeVideos[round] || !PHARMACOLOGY_AI_VIDEO_URLS[round]) continue;
        const probe = document.createElement('video');
        pharmacologyAiDurationProbeVideos[round] = probe;
        probe.preload = 'metadata';
        probe.crossOrigin = 'anonymous';
        probe.onloadedmetadata = () => {
          const seconds = Number(probe.duration);
          if (!Number.isFinite(seconds) || seconds <= 0) return;
          pharmacologyAiLectureDurationsSeconds[round] = seconds;
          try {
            const cached = JSON.parse(localStorage.getItem(PHARMACOLOGY_AI_DURATION_CACHE_KEY) || '{}');
            cached[String(round)] = seconds;
            localStorage.setItem(PHARMACOLOGY_AI_DURATION_CACHE_KEY, JSON.stringify(cached));
          } catch (_) {}
          renderPharmacologyAiLectureDurations();
        };
        probe.onerror = () => { delete pharmacologyAiDurationProbeVideos[round]; };
        probe.src = PHARMACOLOGY_AI_VIDEO_URLS[round];
        probe.load();
      }
    }
    function formatPharmacologyAiLectureDuration(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return '未登録';
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.round(seconds % 60);
      return minutes + '分' + String(remainingSeconds).padStart(2, '0') + '秒';
    }
    function formatPharmacologyAiLectureClock(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
      const total = Math.floor(seconds);
      return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
    }
    function renderPharmacologyAiLectureDurations() {
      for (let round = 1; round <= 15; round++) {
        const seconds = pharmacologyAiLectureDurationsSeconds[round] || 0;
        const label = document.getElementById('pharmacology-ai-lecture-duration-' + round);
        if (label) label.textContent = '動画全体 ' + formatPharmacologyAiLectureDuration(seconds);
      }
    }
    const PHARMACOLOGY_AI_PROGRESS_KEY = 'nurse_pharmacology_ai_lecture_progress_v2';
    let pharmacologyAiProgressTimer = null;
    let pharmacologyAiLastSavedTime = 0;
    let pharmacologyAiCompletingSegment = false;
    let pharmacologyAiMetadataReady = false;

    function getPharmacologyAiProgress() {
      try {
        const value = JSON.parse(localStorage.getItem(PHARMACOLOGY_AI_PROGRESS_KEY) || '{}');
        return value && typeof value === 'object' ? value : {};
      } catch (_) { return {}; }
    }
    function savePharmacologyAiProgress(round, currentTime, duration, completed) {
      if (!round || !Number.isFinite(currentTime)) return;
      const progress = getPharmacologyAiProgress();
      progress[String(round)] = {
        currentTime: Math.max(0, currentTime),
        duration: Number.isFinite(duration) ? Math.max(0, duration) : 0,
        completed: !!completed,
        updatedAt: Date.now()
      };
      try { localStorage.setItem(PHARMACOLOGY_AI_PROGRESS_KEY, JSON.stringify(progress)); } catch (_) {}
      renderPharmacologyAiLectureProgress();
    }
    function renderPharmacologyAiLectureProgress() {
      const progress = getPharmacologyAiProgress();
      for (let round = 1; round <= 15; round++) {
        const item = progress[String(round)] || {};
        const duration = Number(item.duration) || 0;
        const currentTime = Number(item.currentTime) || 0;
        const percent = item.completed ? 100 : (duration > 0 ? Math.min(99, Math.floor(currentTime / duration * 100)) : 0);
        const label = document.getElementById('pharmacology-ai-lecture-progress-' + round);
        const bar = document.getElementById('pharmacology-ai-progress-bar-' + round);
        if (label) label.textContent = item.completed ? '視聴完了' : (currentTime > 0 ? '続きから再生 ・ ' + percent + '%' : '未視聴');
        if (bar) bar.style.width = percent + '%';
      }
    }
    function getPharmacologyAiVideo() {
      return document.getElementById('pharmacology-ai-lecture-video');
    }
    function clearPharmacologyAiProgressTimer() {
      if (pharmacologyAiProgressTimer) window.clearInterval(pharmacologyAiProgressTimer);
      pharmacologyAiProgressTimer = null;
    }
    function saveCurrentPharmacologyAiVideoProgress(completed = false, forcedTime = null) {
      const video = getPharmacologyAiVideo();
      if (!currentPharmacologyAiLecture || !video || !pharmacologyAiMetadataReady) return;
      const currentTime = Number.isFinite(forcedTime) ? forcedTime : video.currentTime;
      const duration = video.duration;
      if (Number.isFinite(currentTime) && Number.isFinite(duration) && duration > 0) {
        pharmacologyAiLastSavedTime = currentTime;
        savePharmacologyAiProgress(currentPharmacologyAiLecture, currentTime, duration, completed);
      }
    }
    function startPharmacologyAiProgressTimer() {
      clearPharmacologyAiProgressTimer();
      pharmacologyAiProgressTimer = window.setInterval(() => {
        const video = getPharmacologyAiVideo();
        if (!currentPharmacologyAiLecture || !video || video.paused || !pharmacologyAiMetadataReady) return;
        const currentTime = video.currentTime;
        if (Number.isFinite(video.duration) && video.duration > 0 && Math.floor(currentTime / 5) > Math.floor(pharmacologyAiLastSavedTime / 5)) {
          saveCurrentPharmacologyAiVideoProgress(false);
        }
      }, 1000);
    }
    function togglePharmacologyAiPlayback() {
      const video = getPharmacologyAiVideo();
      if (!video || (!video.src && !video.querySelector('source[type="video/mp4"]')?.src)) return;
      if (video.paused) {
        const status = document.getElementById('pharmacology-ai-lecture-status');
        video.play().catch(error => {
          if (status) status.textContent = '再生を開始できませんでした。もう一度再生ボタンを押してください。';
        });
      } else {
        video.pause();
      }
    }
    function setPharmacologyAiPlaybackRate(rate) {
      const video = getPharmacologyAiVideo();
      const value = Number(rate);
      if (video && [0.5,0.75,1,1.25,1.5,1.75,2].includes(value)) video.playbackRate = value;
    }
    function showPharmacologyAiLectures() {
      hideAllScreens();
      document.getElementById('screen-pharmacology-ai-lectures')?.classList.remove('hidden');
      renderPharmacologyAiLectureCards();
      renderPharmacologyAiLectureProgress();
      preloadPharmacologyAiLectureDurations();
      updateStudyBreadcrumb();
    }
    function goToNextPharmacologyAiLecture() {
      if (!currentPharmacologyAiLecture) return;
      if (currentPharmacologyAiLecture >= 15) {
        showPharmacologyAiLectures();
        return;
      }
      openPharmacologyAiLecture(currentPharmacologyAiLecture + 1);
    }
    // 薬理学AI講義の用語検索インデックス（動画内の秒数）
    const PHARMACOLOGY_AI_SEARCH_INDEX = [];
    function normalizePharmacologyAiSearchText(value) {
      return String(value || "").normalize("NFKC").toLowerCase().replace(/[\s　。、・「」『』（）()!?？,，]/g, "");
    }
    function searchPharmacologyAiTranscript(value) {
      const container = document.getElementById("pharmacology-ai-search-results");
      if (!container) return;
      container.replaceChildren();
      const query = normalizePharmacologyAiSearchText(value);
      if (!query) return;
      const matches = PHARMACOLOGY_AI_SEARCH_INDEX.filter(item => {
        const searchable = normalizePharmacologyAiSearchText([item[0], item[3] || ""].join(" "));
        return searchable.includes(query) || query.includes(searchable);
      }).slice(0, 30);
      if (!matches.length) {
        const empty = document.createElement("p");
        empty.className = "text-xs text-slate-400 py-2";
        empty.textContent = "該当する用語は見つかりませんでした。文字起こしの誤変換や表記違いにより検索できない場合があります。";
        container.appendChild(empty);
        return;
      }
      const titles = Array.from({ length: 15 }, (_, index) => "第" + (index + 1) + "回");
      matches.forEach(item => {
        const [term, round, transcriptSeconds] = item;
        const videoOffsets = Array(15).fill(0);
        const seconds = Math.max(0, transcriptSeconds + videoOffsets[round - 1]);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "w-full flex items-center justify-between gap-3 rounded-lg border border-slate-700/70 bg-slate-900/60 px-3 py-2.5 text-left hover:border-amber-500/60 transition";
        button.onclick = () => openPharmacologyAiLecture(round, seconds);
        const label = document.createElement("span");
        label.className = "min-w-0";
        const name = document.createElement("span");
        name.className = "block text-xs font-medium text-slate-100";
        name.textContent = term;
        const location = document.createElement("span");
        location.className = "block text-[10px] text-slate-400 mt-0.5";
        location.textContent = "第" + round + "回 " + titles[round - 1];
        const time = document.createElement("span");
        time.className = "shrink-0 text-xs font-mono text-amber-400";
        time.textContent = formatPharmacologyAiLectureClock(seconds);
        label.append(name, location);
        button.append(label, time);
        container.appendChild(button);
      });
    }

    async function openPharmacologyAiLecture(round, startAtSeconds = null) {
      hideAllScreens();
      currentPharmacologyAiLecture = Number(round);
      const nextButton = document.getElementById('pharmacology-ai-next-lecture');
      if (nextButton) nextButton.classList.add('hidden');
      document.getElementById('screen-pharmacology-ai-lecture-player')?.classList.remove('hidden');
      const lectureTitles = Array.from({ length: 15 }, (_, index) => "第" + (index + 1) + "回");
      document.getElementById('pharmacology-ai-lecture-title').textContent = lectureTitles[Number(round) - 1] || 'AI講義';
      const status = document.getElementById('pharmacology-ai-lecture-status');
      const video = getPharmacologyAiVideo();
      if (!video) {
        status.textContent = '動画プレーヤーを表示できませんでした。';
        return;
      }
      status.textContent = 'GitHubの動画ファイルを読み込んでいます...';
      clearPharmacologyAiProgressTimer();
      video.pause();
      video.onloadedmetadata = () => {
        if (currentPharmacologyAiLecture !== Number(round)) return;
        pharmacologyAiMetadataReady = true;
        const savedItem = getPharmacologyAiProgress()[String(round)] || {};
        const savedTime = startAtSeconds !== null && Number.isFinite(Number(startAtSeconds))
          ? Number(startAtSeconds)
          : (savedItem.completed ? 0 : (Number(savedItem.currentTime) || 0));
        const safeTime = Math.min(Math.max(0, savedTime), Math.max(0, video.duration - 0.5));
        try { video.currentTime = safeTime; } catch (_) {}
        pharmacologyAiLastSavedTime = safeTime;
        pharmacologyAiLectureDurationsSeconds[Number(round)] = video.duration;
        renderPharmacologyAiLectureDurations();
        const rateSelect = document.querySelector('#screen-pharmacology-ai-lecture-player select[aria-label="再生速度"]');
        video.playbackRate = Number(rateSelect?.value) || 1;
        status.textContent = '動画を読み込みました。再生できます。';
      };
      video.onseeking = () => {
        if (currentPharmacologyAiLecture !== Number(round) || !pharmacologyAiMetadataReady) return;
        const target = Math.max(0, Math.min(video.currentTime, video.duration - 0.5));
        if (Math.abs(target - video.currentTime) > 0.25) {
          try { video.currentTime = target; } catch (_) {}
        }
      };
      video.oncanplay = () => {
        if (currentPharmacologyAiLecture === Number(round) && video.paused) {
          status.textContent = '動画を読み込みました。再生できます。';
        }
      };
      video.onplay = () => {
        if (currentPharmacologyAiLecture !== Number(round)) return;
        recordPresenceEvent('lecture_start', {
          subjectId: 'pharmacology', subjectName: '薬理学',
          modeName: 'AI講義', semester: currentSemester, roundName: '第' + round + '回'
        });
        startPharmacologyAiProgressTimer();
        status.textContent = '講義を再生中です。';
      };
      video.onpause = () => {
        if (currentPharmacologyAiLecture !== Number(round)) return;
        if (pharmacologyAiCompletingSegment) {
          pharmacologyAiCompletingSegment = false;
          clearPharmacologyAiProgressTimer();
          return;
        }
        saveCurrentPharmacologyAiVideoProgress(false);
        clearPharmacologyAiProgressTimer();
        if (!video.ended) status.textContent = '一時停止中です。';
      };
      video.onended = () => {
        if (currentPharmacologyAiLecture !== Number(round)) return;
        saveCurrentPharmacologyAiVideoProgress(true);
        clearPharmacologyAiProgressTimer();
        recordPresenceEvent('lecture_complete', {
          subjectId: 'pharmacology', subjectName: '薬理学',
          modeName: 'AI講義', semester: currentSemester, roundName: '第' + round + '回'
        });
        status.textContent = 'この講義の視聴が完了しました。';
        const nextButton = document.getElementById('pharmacology-ai-next-lecture');
        if (nextButton) {
          nextButton.textContent = Number(round) >= 15 ? '講義一覧へ戻る' : '次の講義へ';
          nextButton.classList.remove('hidden');
        }
      };
      video.onerror = () => {
        if (currentPharmacologyAiLecture !== Number(round)) return;
        const mediaError = video.error;
        const code = mediaError?.code || 0;
        const messages = {
          1: '動画の読み込みが中断されました。通信状態を確認してください。',
          2: '動画の通信に失敗しました。GitHubの動画URLまたは通信状態を確認してください。',
          3: '動画のデコードに失敗しました。MP4の映像・音声形式を確認してください。',
          4: 'この端末で再生できない動画形式、または取得できない動画ファイルです。MP4の形式と配信設定を確認してください。'
        };
        status.textContent = (messages[code] || '動画を読み込めませんでした。') + '（MediaError ' + code + '）';
      };
      video.onwaiting = () => {
        if (currentPharmacologyAiLecture === Number(round)) status.textContent = '動画を読み込んでいます...';
      };
      pharmacologyAiMetadataReady = false;
      const videoSource = video.querySelector('source[type="video/mp4"]');
      if (!videoSource) {
        status.textContent = '動画ソースを設定できませんでした。';
        return;
      }
      const registeredVideoUrl = PHARMACOLOGY_AI_VIDEO_URLS[Number(round)];
      if (!registeredVideoUrl) {
        status.textContent = 'この回の講義動画は、動画ファイル登録後に再生できます。';
        updateStudyBreadcrumb();
        return;
      }
      videoSource.src = registeredVideoUrl;
      video.load();
      recordPresenceEvent('lecture_open', {
        subjectId: 'pharmacology', subjectName: '薬理学',
        modeName: 'AI講義', semester: currentSemester, roundName: '第' + round + '回'
      });
      updateStudyBreadcrumb();
    }
    function closePharmacologyAiLecture() {
      const video = getPharmacologyAiVideo();
      if (currentPharmacologyAiLecture) {
        saveCurrentPharmacologyAiVideoProgress(false);
        recordPresenceEvent('lecture_exit', {
          subjectId: 'pharmacology', subjectName: '薬理学',
          modeName: 'AI講義', semester: currentSemester, roundName: '第' + currentPharmacologyAiLecture + '回'
        });
      }
      clearPharmacologyAiProgressTimer();
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.querySelector('source[type="video/mp4"]')?.removeAttribute('src');
        video.load();
        video.onloadedmetadata = video.oncanplay = video.onplay = video.onpause = null;
        video.onended = video.onerror = video.onwaiting = video.onseeking = null;
      }
      pharmacologyAiMetadataReady = false;
      currentPharmacologyAiLecture = null;
    }
    window.addEventListener('pagehide', () => {
      saveCurrentPharmacologyAiVideoProgress(false);
      if (currentPharmacologyAiLecture) recordPresenceEvent('lecture_exit', {
        subjectId: 'pharmacology', subjectName: '薬理学',
        modeName: 'AI講義', semester: currentSemester, roundName: '第' + currentPharmacologyAiLecture + '回'
      });
    });



    function showPharmacologyModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-pharmacology-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectPharmacologyMode(mode) {
      currentPharmacologyMode = mode;
      currentRound = null;
      if (mode === 'ai_lecture') {
        showPharmacologyAiLectures();
        return;
      }
      showStartScreen();
    }

    function showNursingMethod3ModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-nursing-method-3-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectNursingMethod3Mode(mode) {
      currentNursingMethod3Mode = mode;
      currentRound = null;
      showStartScreen();
    }

    function showNutritionModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-nutrition-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectNutritionMode(mode) {
      currentNutritionMode = mode;
      currentRound = null;
      if (mode === 'quiz') {
        showNutritionRoundSelectionScreen();
        return;
      }
      showStartScreen();
    }

    function showNutritionRoundSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-nutrition-round-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectNutritionRound(round) {
      currentNutritionRound = String(round);
      currentRound = currentNutritionRound;
      showStartScreen();
    }

    function showNursingModeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-nursing-mode-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
    }

    function selectNursingMode(mode) {
      currentNursingMode = mode;
      showRoundSelectionScreen();
    }

    function showRoundSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-round-select').classList.remove('hidden');
      updateStudyBreadcrumb();
      npRefreshQuizStars();
      document.getElementById('round-subject-title').textContent = `${currentSubject.name} モード選択`;

      const roundBackBtn = document.getElementById('round-back-btn');
      if (currentSubject.id === 'nursing_method' || currentSubject.hasNursingModes) {
        roundBackBtn.onclick = () => showNursingModeSelectionScreen();
      } else {
        roundBackBtn.onclick = () => showSemesterSelectionScreen();
      }
    }

    let npExamModeSelected = false;

    function npGetExamModeEligibleQuestions() {
      if (!currentSubject || !window.QUIZ_DB) return [];
      const id = currentSubject.id;
      const isAutumn = currentSemester === '2026_autumn';
      let dataKey = id;

      // startQuiz() と同じ選択モードのデータキーを参照する。
      if (id === 'physiology' && isAutumn) {
        dataKey = 'physiology';
      } else if (id === 'constitution') {
        dataKey = `constitution_${currentConstitutionMode}_2026_autumn`;
      } else if (id === 'gerontological_nursing_intro' || id === 'adult_nursing_intro') {
        dataKey = id === 'gerontological_nursing_intro' && currentNursingOverviewMode === 'quiz'
          ? `${id}_quiz_${isAutumn ? '2026_autumn' : '2026_spring'}`
          : `${id}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
      } else if (id === 'anatomy') {
        dataKey = isAutumn
          ? `anatomy_${currentAnatomyMode}_2026_autumn${currentAnatomyFormat === 'written' ? '_written' : ''}`
          : (currentAnatomyMode === 'practice' || currentAnatomyMode === 'applied' ? 'anatomy_applied' : 'anatomy');
      } else if (id === 'public_health') {
        dataKey = currentPublicHealthMode === 'exercise'
          ? (currentPublicHealthExerciseType === 'written' ? 'public_health_exercise_written'
            : `public_health_exercise_${currentPublicHealthRound === 'all' ? 'all' : 'round' + currentPublicHealthRound}`)
          : `public_health_${currentPublicHealthMode}`;
      } else if (id === 'public_health_nursing') {
        dataKey = `public_health_nursing_${currentPHNMode}`;
      } else if (id === 'biochemistry' && currentBiochemistryFormat === 'keyboard') {
        dataKey = window.QUIZ_DB.biochemistry_keyboard?.length ? 'biochemistry_keyboard' : 'biochemistry';
      } else if (id === 'biochemistry' && isAutumn && currentBiochemistryFormat !== 'fill') {
        dataKey = 'biochemistry_2026_autumn';
      } else if (id === 'biochemistry' && currentBiochemistryFormat === 'fill') {
        dataKey = 'biochemistry_fill';
      } else if (id === 'nursing_method_3') {
        dataKey = `nursing_method_3_${currentNursingMethod3Mode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
      } else if (id === 'pathology') {
        dataKey = `pathology_${currentPathologyMode}_${isAutumn ? '2026_autumn' : '2026_spring'}_round${currentPathologyRound}`;
      } else if (id === 'pharmacology') {
        dataKey = currentPharmacologyMode === 'nurse_national_6years'
          ? 'pharmacology_nurse_national_6years'
          : `pharmacology_${currentPharmacologyMode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
      } else if (id === 'nutrition') {
        dataKey = currentNutritionMode === 'quiz' && isAutumn
          ? `nutrition_quiz_2026_autumn_round${currentNutritionRound}`
          : `nutrition_${currentNutritionMode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
      }

      let raw = window.QUIZ_DB[dataKey];
      if (!Array.isArray(raw) || raw.length === 0) return [];
      let selected = [...raw];
      if ((currentSubject.hasRounds || currentSubject.hasNursingModes || id === 'pathology') && currentRound !== null) {
        const roundQuestions = selected.filter(q => q && q.round == currentRound);
        if (roundQuestions.length) selected = roundQuestions;
      }
      const normalized = selected.filter(q =>
        q && (Array.isArray(q.options) || Array.isArray(q.opts) || Array.isArray(q.choices)))
        .map(q => normalizeQuestion(q)).filter(Boolean);
      return normalized.filter(q => !q.enableKeyboard && !q.wordBox && q.answerMode !== 'truefalse-term' &&
        Array.isArray(q.options) && q.options.length >= 2 &&
        q.options.every(option => typeof option === 'string' || typeof option === 'number') &&
        Array.isArray(q.answers) && q.answers.length > 0 &&
        q.answers.every(a => Number.isInteger(a) && a >= 0 && a < q.options.length));
    }

    function npUpdateExamModeVisibility() {
      const section = document.getElementById('exam-mode-setting');
      const toggle = document.getElementById('exam-mode-toggle');
      if (!section || !toggle) return;
      // 対応可否にかかわらずトグルは表示し、ON操作時に理由を案内する。
      section.classList.remove('hidden');
      section.style.setProperty('display', 'block', 'important');
      toggle.checked = !!npExamModeSelected;
      const timeSetting = document.getElementById('normal-time-limit-setting');
      if (timeSetting) timeSetting.classList.remove('hidden');
      const examTimeSetting = document.getElementById('exam-mode-time-limit');
      if (examTimeSetting) examTimeSetting.classList.add('hidden');
      const countSetting = document.getElementById('combined-count-selector');
      if (countSetting) countSetting.classList.toggle('hidden', !!currentSubject?.fixedCount);
    }

    function toggleExamMode(enabled) {
      const toggle = document.getElementById('exam-mode-toggle');
      if (!enabled) {
        npExamModeSelected = false;
        const timeSetting = document.getElementById('normal-time-limit-setting');
        if (timeSetting) timeSetting.classList.remove('hidden');
        const examTimeSetting = document.getElementById('exam-mode-time-limit');
        if (examTimeSetting) examTimeSetting.classList.add('hidden');
        const countSetting = document.getElementById('combined-count-selector');
        if (countSetting) countSetting.classList.toggle('hidden', !!currentSubject?.fixedCount);
        return;
      }
      const eligibleCount = npGetExamModeEligibleQuestions().length;
      if (eligibleCount < 50) {
        npExamModeSelected = false;
        if (toggle) toggle.checked = false;
        alert('この科目・出題範囲は本番モードに非対応です。\n本番モードには、対応形式の問題が50問必要です。');
        const timeSetting = document.getElementById('normal-time-limit-setting');
        if (timeSetting) timeSetting.classList.remove('hidden');
        const examTimeSetting = document.getElementById('exam-mode-time-limit');
        if (examTimeSetting) examTimeSetting.classList.add('hidden');
        const countSetting = document.getElementById('combined-count-selector');
        if (countSetting) countSetting.classList.toggle('hidden', !!currentSubject?.fixedCount);
        return;
      }
      const accepted = confirm('本番モードでは、50問を30分で解答します。\n\n・試験中は正解・不正解と解説は表示されません。\n・回答は試験終了まで変更できます。\n・50問の回答完了または30分経過で自動提出されます。\n・終了後に採点結果と解説を確認できます。\n・試験中は通常モードへ切り替えられません。\n\n本番モードを開始する設定にしますか？');
      npExamModeSelected = accepted;
      if (toggle) toggle.checked = accepted;
      const timeSetting = document.getElementById('normal-time-limit-setting');
      if (timeSetting) timeSetting.classList.toggle('hidden', accepted);
      const examTimeSetting = document.getElementById('exam-mode-time-limit');
      if (examTimeSetting) examTimeSetting.classList.toggle('hidden', !accepted);
      const countSetting = document.getElementById('combined-count-selector');
      if (countSetting) countSetting.classList.toggle('hidden', accepted || !!currentSubject?.fixedCount);
    }

    function showTimeSelectionScreen() {
      hideAllScreens();
      document.getElementById('screen-time-select').classList.remove('hidden');
      npUpdateExamModeVisibility();
      updateStudyBreadcrumb();
      document.getElementById('time-subject-title').textContent = `${currentSubject.name} 演習設定`;

      const countSelector = document.getElementById('combined-count-selector');
      if (countSelector) countSelector.classList.toggle('hidden', !!currentSubject.fixedCount);

      const backBtn = document.getElementById('time-back-btn');
      if (currentSubject.id === 'biochemistry' || currentSubject.hasBiochemistryFormats) {
        backBtn.onclick = () => showBiochemistryFormatSelectionScreen();
      } else {
        backBtn.onclick = () => showStartScreen();
      }
    }

    function updateTimeSliderValue(val) {
      document.getElementById('time-slider-display').textContent = val;
      QUIZ_LIMIT_TIME = parseInt(val, 10);
      document.querySelectorAll('[data-time-option]').forEach(button => {
        const selected = button.dataset.timeOption === String(val);
        button.classList.toggle('border-amber-500', selected);
        button.classList.toggle('bg-amber-500/10', selected);
        button.classList.toggle('font-semibold', selected);
        button.classList.toggle('text-amber-400', selected);
        button.classList.toggle('border-slate-700', !selected);
        button.classList.toggle('text-slate-300', !selected);
      });
    }

    function selectPracticeTime(val) {
      const slider = document.getElementById('time-select-slider');
      if (slider) slider.value = String(val);
      updateTimeSliderValue(val);
    }

    function selectPracticeCount(val) {
      const slider = document.getElementById('quiz-count-slider');
      if (slider) slider.value = String(val);
      updateSliderValue(val);
    }

    function proceedToCountOrStart() {
      startQuiz();
    }

    function showCountSelectionScreen() {
      // 旧画面への遷移要求も統合設定画面へ集約する。
      showTimeSelectionScreen();
    }

    function showStartScreen() {
      hideAllScreens();
      document.getElementById('screen-quiz-start').classList.remove('hidden');
      updateStudyBreadcrumb();

      const titleEl = document.getElementById('quiz-subject-title');
      const headingEl = document.getElementById('start-screen-heading');
      const descEl = document.getElementById('start-screen-desc');
      const countContainer = document.getElementById('count-selector-container');
      const backBtn = document.getElementById('start-back-btn');
      const peopleListButton = document.getElementById('public-health-people-list-btn');
      if (peopleListButton) peopleListButton.classList.add('hidden');

      if (currentSubject.id === 'constitution') {
        backBtn.onclick = () => showConstitutionModeSelectionScreen();
        const modeTitle = currentConstitutionMode === 'past' ? '過去問' : '演習問題';
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = `日本国憲法の${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'biochemistry' || currentSubject.hasBiochemistryFormats) {
        backBtn.onclick = () => showBiochemistryFormatSelectionScreen();
        const fmtTitle = currentBiochemistryFormat === 'keyboard' ? '記述式' : (currentBiochemistryFormat === 'fill' ? '穴埋式' : '選択式');
        titleEl.textContent = `${currentSubject.name} - ${fmtTitle}`;
        headingEl.textContent = `${currentSubject.name}（${fmtTitle}）`;
        descEl.textContent = currentBiochemistryFormat === 'keyboard'
          ? `生化学のキーボード入力（記述式）問題が出題されます。`
          : (currentBiochemistryFormat === 'fill'
            ? `生化学の穴埋式（キーボード入力）問題が出題されます。`
            : `生化学の選択式問題が出題されます。`);
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'physiology' || currentSubject.hasPhysiologyModes) {
        backBtn.onclick = () => currentSemester === '2026_autumn'
          ? showAutumnPhysiologyModeSelectionScreen()
          : showPhysiologyModeSelectionScreen();
        const modeTitle = currentPhysiologyMode === 'quiz' ? '小テスト' : '過去問';
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = currentPhysiologyMode === 'quiz'
          ? `生理学の小テスト問題が出題されます。`
          : `生理学の過去問演習問題が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'anatomy' || currentSubject.hasAnatomyModes) {
        backBtn.onclick = () => currentSemester === '2026_autumn' ? showAnatomyFormatSelectionScreen() : showAnatomyModeSelectionScreen();
        const modeTitle = currentSemester === '2026_autumn'
          ? (currentAnatomyMode === 'quiz' ? '小テスト' : currentAnatomyMode === 'integrated' ? '統合問題' : '練習問題')
          : (currentAnatomyMode === 'practice' || currentAnatomyMode === 'applied' ? '応用問題' : '練習問題');
        const anatomyFormatLabel = currentSemester === '2026_autumn' && currentAnatomyFormat === 'written' ? '記述式' : '選択式';
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}（${anatomyFormatLabel}）`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}・${anatomyFormatLabel}）`;
        descEl.textContent = `${currentSubject.name}の${modeTitle}・${anatomyFormatLabel}問題が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'public_health' || currentSubject.hasPublicHealthModes) {
        backBtn.onclick = () => currentPublicHealthMode === 'exercise'
          ? (currentPublicHealthExerciseType === 'written' ? showPublicHealthExerciseTypeSelectionScreen() : showPublicHealthRoundSelectionScreen())
          : showPublicHealthModeSelectionScreen();
        if (peopleListButton) peopleListButton.classList.toggle('hidden', currentPublicHealthMode !== 'person');
        const modeTitle = currentPublicHealthMode === 'exercise'
          ? (currentPublicHealthExerciseType === 'written' ? '記述問題' : (currentPublicHealthRound === 'all' ? '選択問題・全ての回' : `選択問題・第${currentPublicHealthRound}回`))
          : (currentPublicHealthMode === 'selfstudy' ? '自習問題' : (currentPublicHealthMode === 'person' ? '人物問題' : '模擬国家試験'));
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = `公衆衛生学の${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'public_health_nursing' || currentSubject.hasPHNModes) {
        backBtn.onclick = () => showPHNModeSelectionScreen();
        const modeTitle = currentPHNMode === 'basic' ? '練習問題' : '演習問題';
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = `公衆衛生看護学概論の${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');

     
      } else if (currentSubject.id === 'pathology') {
        backBtn.onclick = () => showPathologyRoundSelectionScreen();

        const modeTitle =
          currentPathologyMode === 'quiz'
            ? '小テスト'
            : currentPathologyMode === 'practice'
              ? '小テスト練習'
              : currentPathologyMode === 'range'
                ? '小テスト範囲'
                : '演習問題';

        titleEl.textContent = `${currentSubject.name} - 第${currentPathologyRound}回${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（第${currentPathologyRound}回${modeTitle}）`;
        descEl.textContent = `病理学の第${currentPathologyRound}回${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');


      } else if (currentSubject.id === 'pharmacology') {
        backBtn.onclick = () => showPharmacologyModeSelectionScreen();
        const modeTitle = currentPharmacologyMode === 'nurse_national_6years' ? '過去6年看護師国家試験' : (currentPharmacologyMode === 'past' ? '過去問' : '演習問題');
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = `薬理学の${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'nursing_method_3') {
        backBtn.onclick = () => showNursingMethod3ModeSelectionScreen();
        const modeTitle = currentNursingMethod3Mode === 'practice' ? '練習問題' : (currentNursingMethod3Mode === 'quiz' ? '小テスト' : '演習問題');
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = `${currentSubject.name}の${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'nutrition') {
        backBtn.onclick = () => currentNutritionMode === 'quiz' ? showNutritionRoundSelectionScreen() : showNutritionModeSelectionScreen();
        const modeTitle = currentNutritionMode === 'exercise' ? '演習問題' : `小テスト・第${currentNutritionRound}回`;
        titleEl.textContent = `${currentSubject.name} - ${modeTitle}`;
        headingEl.textContent = `${currentSubject.name}（${modeTitle}）`;
        descEl.textContent = `${currentSubject.name}の${modeTitle}が出題されます。`;
        countContainer.classList.add('hidden');

      } else if (currentSubject.id === 'nursing_method' || currentSubject.hasNursingModes) {
        backBtn.onclick = () => showNursingModeSelectionScreen();
        if (currentRound === 'quiz') {
          titleEl.textContent = `${currentSubject.name} - 小テスト`;
          headingEl.textContent = `小テスト 演習`;
          descEl.textContent = `小テストの問題が出題されます。次へ進んで時間と問題数を選択してください。`;
          countContainer.classList.add('hidden');
        } else if (currentRound) {
          titleEl.textContent = `${currentSubject.name} - 第${currentRound}回`;
          headingEl.textContent = `第 ${currentRound} 回 演習`;
          descEl.textContent = `第${currentRound}回の演習を開始します。次へ進んで時間と問題数を選択してください。`;
          countContainer.classList.add('hidden');
        } else {
          titleEl.textContent = `${currentSubject.name} - 総合練習問題`;
          headingEl.textContent = `総合練習問題`;
          descEl.textContent = `全範囲の中からランダムに問題が出題されます。次へ進んで時間と問題数を選択してください。`;
          countContainer.classList.add('hidden');
        }
      } else if (currentSubject.hasRounds) {
        backBtn.onclick = () => showRoundSelectionScreen();
        if (currentRound) {
          titleEl.textContent = `${currentSubject.name} - 第${currentRound}回`;
          headingEl.textContent = `第 ${currentRound} 回 演習`;
          descEl.textContent = `第${currentRound}回の演習を開始します。次へ進んで時間と問題数を選択してください。`;
          countContainer.classList.add('hidden');
        } else {
          titleEl.textContent = `${currentSubject.name} - 総合練習問題`;
          headingEl.textContent = `総合練習問題`;
          descEl.textContent = `全範囲の中からランダムに問題が出題されます。次へ進んで時間と問題数を選択してください。`;
          countContainer.classList.add('hidden');
        }
      } else {
        backBtn.onclick = () => showSemesterSelectionScreen();
        titleEl.textContent = currentSubject.name;
        headingEl.textContent = `${currentSubject.name} 演習問題`;
       
        descEl.textContent = `データベースから問題が出題されます。次へ進んで時間と問題数を選択してください。`;
        countContainer.classList.add('hidden');
      }

      updateHighscoreDisplay();
    }

    function handleStartScreenSubmit() {
      showTimeSelectionScreen();
    }

    function updateSliderValue(val) {
      document.getElementById('slider-count-display').textContent = val;
      document.querySelectorAll('[data-count-option]').forEach(button => {
        const selected = button.dataset.countOption === String(val);
        button.classList.toggle('border-amber-500', selected);
        button.classList.toggle('bg-amber-500/10', selected);
        button.classList.toggle('font-semibold', selected);
        button.classList.toggle('text-amber-400', selected);
        button.classList.toggle('border-slate-700', !selected);
        button.classList.toggle('text-slate-300', !selected);
      });
    }

    function getHighscoreKey() {
      let modeSuffix = '';
      if (currentSemester) {
        modeSuffix += `_${currentSemester}`;
      }
      if (currentSubject.id === 'constitution') {
        modeSuffix += `_${currentConstitutionMode}`;
      } else if (currentSubject.id === 'biochemistry' || currentSubject.hasBiochemistryFormats) {
        modeSuffix += `_${currentBiochemistryFormat}`;
      } else if (currentSubject.id === 'physiology' || currentSubject.hasPhysiologyModes) {
        modeSuffix += `_${currentPhysiologyMode}`;
      } else if (currentSubject.id === 'anatomy' || currentSubject.hasAnatomyModes) {
        modeSuffix += `_${currentAnatomyMode}`;
      } else if (currentSubject.id === 'public_health' || currentSubject.hasPublicHealthModes) {
        modeSuffix += `_${currentPublicHealthMode}`;
      } else if (currentSubject.id === 'public_health_nursing' || currentSubject.hasPHNModes) {
        modeSuffix += `_${currentPHNMode}`;
      } else if (currentSubject.id === 'pharmacology') {
        modeSuffix += `_${currentPharmacologyMode}`;
      } else if (currentSubject.id === 'nursing_method_3') {
        modeSuffix += `_${currentNursingMethod3Mode}`;
      } else if (currentSubject.id === 'pathology') {
        modeSuffix += `_${currentPathologyMode}`;
        if (currentPathologyRound) modeSuffix += `_r${currentPathologyRound}`;
      } else if (currentRound) {
        modeSuffix += `_r${currentRound}`;
      }
      return `highscore_${currentSubject.id}${modeSuffix}`;
    }

    function updateHighscoreDisplay() {
      const key = getHighscoreKey();
      const saved = localStorage.getItem(key);
      const badge = document.getElementById('start-screen-highscore');
      badge.textContent = (saved !== null) ? `${saved}%` : "未挑戦";
    }

    function getWeakQuestionStatsKey() {
      return `weak_question_stats_${getAttemptHistoryKey()}`;
    }

    function getWeakQuestionId(q) {
      if (!q) return '';
      if (q.id !== undefined && q.id !== null && String(q.id).trim() !== '') return `id:${String(q.id)}`;
      return `q:${String(q.q || '').trim()}`;
    }

    function getWeakQuestionStats() {
      try {
        const raw = JSON.parse(localStorage.getItem(getWeakQuestionStatsKey()) || '{}');
        return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
      } catch (e) {
        return {};
      }
    }

    const WRONG_QUESTION_REVIEW_STORAGE_KEY = 'nurse_plus_wrong_questions_v1';

    function getWrongQuestionReviewRecords() {
      try {
        const value = JSON.parse(localStorage.getItem(WRONG_QUESTION_REVIEW_STORAGE_KEY) || '[]');
        return Array.isArray(value) ? value : [];
      } catch (_) { return []; }
    }

    function getQuestionReviewContext() {
      let modeLabel = '通常';
      if (currentSubject.id === 'constitution') modeLabel = currentConstitutionMode === 'past' ? '過去問' : '演習問題';
      else if (currentSubject.id === 'biochemistry') modeLabel = currentBiochemistryFormat === 'fill' ? '穴埋め式' : currentBiochemistryFormat === 'keyboard' ? '記述式' : '選択式';
      else if (currentSubject.id === 'physiology' || currentSubject.hasPhysiologyModes) modeLabel = currentPhysiologyMode === 'quiz' ? '小テスト' : '過去問';
      else if (currentSubject.id === 'anatomy' || currentSubject.hasAnatomyModes) modeLabel = currentAnatomyMode === 'applied' ? '応用問題' : '練習問題';
      else if (currentSubject.id === 'public_health' || currentSubject.hasPublicHealthModes) modeLabel = ({past:'過去問',exercise:'演習問題',national:'模擬国家試験'})[currentPublicHealthMode] || '演習';
      else if (currentSubject.id === 'public_health_nursing' || currentSubject.hasPHNModes) modeLabel = currentPHNMode === 'exercise' ? '演習問題' : '練習問題';
      else if (currentSubject.id === 'pharmacology') modeLabel = currentPharmacologyMode === 'nurse_national_6years' ? '看護師国家試験過去6年分' : currentPharmacologyMode === 'past' ? '過去問' : '演習問題';
      else if (currentSubject.id === 'nursing_method_3') modeLabel = currentNursingMethod3Mode === 'quiz' ? '小テスト' : '練習問題';
      else if (currentSubject.id === 'pathology') modeLabel = (currentPathologyMode === 'practice' ? '小テスト練習' : '演習問題') + (currentPathologyRound ? ' 第' + currentPathologyRound + '回' : '');
      return {
        subjectId: currentSubject.id,
        subjectName: currentSubject.name || currentSubject.id,
        historyKey: getAttemptHistoryKey(),
        modeLabel,
        semester: currentSemester,
        round: currentRound,
        pathologyRound: currentPathologyRound,
        pathologyMode: currentPathologyMode,
        biochemistryFormat: currentBiochemistryFormat,
        physiologyMode: currentPhysiologyMode,
        anatomyMode: currentAnatomyMode,
        publicHealthMode: currentPublicHealthMode,
        phnMode: currentPHNMode,
        pharmacologyMode: currentPharmacologyMode,
        nursingMethod3Mode: currentNursingMethod3Mode,
        constitutionMode: currentConstitutionMode
      };
    }

    function saveWrongQuestionReviewRecord(q, isCorrect) {
      const questionId = getWeakQuestionId(q);
      if (!questionId || !currentSubject) return;
      const context = getQuestionReviewContext();
      const key = context.historyKey + '::' + questionId;
      const records = getWrongQuestionReviewRecords();
      let record = records.find(item => item && item.key === key);
      const question = {
        id: q.id,
        q: String(q.q || ''),
        options: Array.isArray(q.options) ? q.options.slice() : [],
        answers: Array.isArray(q.answers) ? q.answers.slice() : [],
        answer: q.answer,
        correctAnswer: q.correctAnswer,
        keyword: q.keyword,
        exp: q.exp || q.explanation || '',
        image: q.image || '',
        wordBox: q.wordBox || null,
        isMultiple: !!q.isMultiple,
        enableKeyboard: !!q.enableKeyboard
      };
      if (!record) {
        record = { key, questionId, subjectId: context.subjectId, subjectName: context.subjectName, context, question, wrongCount: 0, correctCount: 0 };
        records.unshift(record);
      } else {
        record.context = context;
        record.question = question;
        record.subjectName = context.subjectName;
      }
      if (isCorrect) record.correctCount = Number(record.correctCount || 0) + 1;
      else record.wrongCount = Number(record.wrongCount || 0) + 1;
      record.lastAnsweredAt = Date.now();
      localStorage.setItem(WRONG_QUESTION_REVIEW_STORAGE_KEY, JSON.stringify(records.slice(0, 300)));
    }

    window.NursePlusWrongQuestions = window.NursePlusWrongQuestions || {};
    window.NursePlusWrongQuestions.getAll = getWrongQuestionReviewRecords;

    function getQuestionPeerId(question) {
      const source = String(question?.id || question?.q || question?.question || question?.text || '');
      let hash = 2166136261;
      for (let i = 0; i < source.length; i++) { hash ^= source.charCodeAt(i); hash = Math.imul(hash, 16777619); }
      return (hash >>> 0).toString(36);
    }

    const RECENT_QUESTION_ANSWERS_KEY = 'nurse_plus_recent_question_answers_v1';
    const RECENT_QUESTION_WINDOW_MS = 60 * 60 * 1000;

    function getRecentQuestionAnswers() {
      const cutoff = Date.now() - RECENT_QUESTION_WINDOW_MS;
      try {
        const saved = JSON.parse(localStorage.getItem(RECENT_QUESTION_ANSWERS_KEY) || '[]');
        const recent = Array.isArray(saved) ? saved.filter(item => item && Number(item.at) >= cutoff) : [];
        if (recent.length !== saved.length) localStorage.setItem(RECENT_QUESTION_ANSWERS_KEY, JSON.stringify(recent));
        return recent;
      } catch (_) {
        return [];
      }
    }

    function recordRecentQuestionAnswer(question, isCorrect) {
      if (!currentSubject || !question) return;
      const key = currentSubject.id + ':' + getQuestionPeerId(question);
      const recent = getRecentQuestionAnswers();
      recent.push({ key, correct: !!isCorrect, at: Date.now() });
      localStorage.setItem(RECENT_QUESTION_ANSWERS_KEY, JSON.stringify(recent.slice(-10000)));
    }

    function getQuestionFrequencyWeight(question, stats) {
      const key = currentSubject.id + ':' + getQuestionPeerId(question);
      const item = stats.get(key);
      if (!item || item.total < 5) return 1;
      const accuracy = item.correct / item.total * 100;
      if (accuracy >= 80) return 0.55;
      if (accuracy < 50) return 1.8;
      return 1;
    }

    async function loadQuestionPeerAccuracy(question, isCorrect, targetId) {
      const target = document.getElementById(targetId || 'quiz-question-peer-rate');
      if (!target || !currentSubject || !question) return;
      target.textContent = '全体の平均正答率を集計中…';
      target.classList.remove('hidden');
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/quiz-statistics/question', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: myPlayerId,
            subjectId: currentSubject.id,
            semester: currentSemester || '',
            modeName: getCurrentStudyModeName(),
            round: getCurrentStudyRoundLabel(),
            questionId: getQuestionPeerId(question),
            correct: !!isCorrect
          }),
          cache: 'no-store'
        });
        if (!response.ok) throw new Error('statistics unavailable');
        const result = await response.json();
        if (!result.success || !Number.isFinite(Number(result.averageAccuracy))) throw new Error('invalid statistics');
        target.textContent = '全体の平均正答率 ' + Math.round(result.averageAccuracy) + '%';
      } catch (_) {
        target.classList.add('hidden');
      }
    }

    function saveWeakQuestionResult(q, isCorrect) {
      recordRecentQuestionAnswer(q, isCorrect);
      const key = getWeakQuestionId(q);
      if (!key) return;
      const stats = getWeakQuestionStats();
      if (!stats[key]) stats[key] = { correct: 0, wrong: 0 };
      if (isCorrect) stats[key].correct++;
      else stats[key].wrong++;
      localStorage.setItem(getWeakQuestionStatsKey(), JSON.stringify(stats));
      saveWrongQuestionReviewRecord(q, isCorrect);
      loadQuestionPeerAccuracy(q, isCorrect);
    }

    function isWeakQuestion(q, stats) {
      const item = stats[getWeakQuestionId(q)];
      return !!item && Number(item.wrong || 0) > Number(item.correct || 0);
    }

    const npAudio={ctx:null,master:null,sfx:localStorage.getItem('nurse_plus_audio_sfx')!=='off',volume:Math.max(0,Math.min(1,Number(localStorage.getItem('nurse_plus_audio_volume')??25)/100)),muted:localStorage.getItem('nurse_plus_audio_muted')==='on',answerVoice:localStorage.getItem('nurse_plus_audio_answer_voice')!=='off'};
    function npInitAudio(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!npAudio.ctx){npAudio.ctx=new AC();npAudio.master=npAudio.ctx.createGain();npAudio.master.gain.value=npAudio.muted?0:npAudio.volume;npAudio.master.connect(npAudio.ctx.destination);}if(npAudio.ctx.state==='suspended')npAudio.ctx.resume().catch(()=>{});return npAudio.ctx;}
    function npTone(freq,dur,vol,delay=0){const c=npInitAudio();if(!c||npAudio.muted||!npAudio.sfx)return;const t=c.currentTime+delay;const voice=(ratio,level,wave,cutoff,attack=.012,release=.1,detune=0)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type=wave;o.frequency.setValueAtTime(freq*ratio,t);o.detune.setValueAtTime(detune,t);filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,t);filter.Q.value=.55;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,vol*level),t+attack);g.gain.setTargetAtTime(.0001,t+Math.min(dur*.52,.16),Math.max(.025,release));o.connect(filter);filter.connect(g);g.connect(npAudio.master);o.onended=()=>{try{o.disconnect();filter.disconnect();g.disconnect();}catch(e){}};o.start(t);o.stop(t+dur+.12);};voice(1,.72,'sine',4200,.012,Math.max(.04,dur*.18));voice(2,.14,'sine',5200,.008,Math.max(.04,dur*.16),2);if(dur>.09)voice(.5,.09,'triangle',1300,.02,Math.max(.04,dur*.22),-2);}
    function npUiSound(kind='tap'){if(npAudio.muted||!npAudio.sfx)return;const sets={tap:[[880,.045,.008,0],[1174.66,.065,.006,.025]],select:[[659.25,.075,.012,0],[987.77,.1,.009,.045]],open:[[523.25,.1,.011,0],[659.25,.12,.012,.045],[783.99,.16,.009,.09]],close:[[783.99,.07,.009,0],[587.33,.1,.01,.035]],next:[[698.46,.075,.011,0],[880,.1,.012,.045],[1046.5,.12,.008,.09]],success:[[659.25,.16,.018,0],[830.61,.19,.017,.065],[987.77,.23,.016,.13],[1318.51,.29,.012,.21]],error:[[392,.12,.014,0],[311.13,.17,.015,.055],[261.63,.22,.011,.12]],toggle:[[659.25,.07,.009,0],[987.77,.09,.009,.035]],start:[[523.25,.1,.012,0],[659.25,.12,.013,.07],[783.99,.14,.012,.14],[1046.5,.22,.01,.22]],back:[[698.46,.075,.009,0],[523.25,.12,.01,.05]],nav:[[587.33,.07,.009,0],[783.99,.1,.009,.045]],submit:[[587.33,.08,.01,0],[783.99,.1,.012,.05],[1174.66,.16,.012,.12]],finish:[[523.25,.1,.01,0],[659.25,.12,.012,.06],[783.99,.15,.014,.12],[1046.5,.2,.014,.2],[1318.51,.26,.01,.3]],card:[[1046.5,.06,.007,0],[1396.91,.1,.008,.035]],settings:[[659.25,.07,.008,0],[880,.1,.008,.04],[1174.66,.13,.007,.09]]};(sets[kind]||sets.tap).forEach(n=>npTone(n[0],n[1],n[2],n[3]));}
    const npAnswerAudio={correct:new Audio('/Test-prep-workbook/assets/audio/correct_sound_voice_sfx.wav?v=20261215-12'),incorrect:new Audio('/Test-prep-workbook/assets/audio/incorrect_sound_voice_sfx.wav?v=20261215-12')};
    Object.values(npAnswerAudio).forEach(audio=>{audio.preload='auto';audio.load();});
    function npAnswerSound(ok){
      if(npAudio.muted||!npAudio.sfx)return;
      // 同一回答処理が重複して呼ばれた場合の二重発音を抑止する。
      const now=Date.now();
      if(npAudio._lastAnswerSoundAt&&now-npAudio._lastAnswerSoundAt<450)return;
      npAudio._lastAnswerSoundAt=now;
      if(!npAudio.answerVoice){npUiSound(ok?'success':'error');return;}
      const audio=ok?npAnswerAudio.correct:npAnswerAudio.incorrect;
      const requestId=(audio._npAnswerRequestId||0)+1;
      audio._npAnswerRequestId=requestId;
      const playWav=()=>{
        if(audio._npAnswerRequestId!==requestId||npAudio.muted||!npAudio.sfx||!npAudio.answerVoice)return;
        audio.pause();
        audio.currentTime=0;
        const context=npAudio.ctx||npInitAudio();
        if(context){
          // MediaElementSource接続後は必ずAudioContext経由で再生する。
          // resume失敗時にHTMLAudioへ直接切り替えると、停止中のContextに
          // 音声が流れ続けて無音になるため、再開完了後だけ再生する。
          if(!audio._npAnswerAudioSource){
            const source=context.createMediaElementSource(audio);
            const gain=context.createGain();
            gain.gain.value=0.10;
            source.connect(gain);
            gain.connect(npAudio.master);
            audio._npAnswerAudioSource=source;
            audio._npAnswerAudioGain=gain;
          }
          audio._npAnswerAudioGain.gain.setValueAtTime(0.10,context.currentTime);
          audio.volume=1;
        }else{
          audio.volume=0.10;
        }
        const playback=audio.play();
        if(playback&&typeof playback.catch==='function')playback.catch(()=>{});
      };
      const context=npInitAudio();
      if(context&&context.state==='suspended'){
        context.resume().then(()=>{
          if(context.state==='running')playWav();
        }).catch(()=>{});
      }else{
        playWav();
      }
    }
    function npResultChime(percentage){
      if(npAudio.muted||!npAudio.sfx)return;
      const rate=Math.max(0,Math.min(100,Math.round(Number(percentage)||0)));
      let notes;
      if(rate>=100){
        notes=[[1046.5,.1,.012,0],[1318.51,.12,.013,.07],[1567.98,.18,.014,.15],[2093,.28,.012,.25]];
      }else if(rate>=80){
        notes=[[880,.1,.011,0],[1174.66,.13,.012,.08],[1567.98,.18,.011,.17]];
      }else if(rate>=60){
        notes=[[698.46,.1,.009,0],[880,.12,.009,.09]];
      }else{
        notes=[[523.25,.12,.008,0],[392,.16,.009,.1]];
      }
      notes.forEach(n=>npTone(n[0],n[1],n[2],n[3]));
    }
    function npAnimateAccuracy(target, correctCount, questionCount){
      const el=document.getElementById('final-score-val');
      if(!el)return Promise.resolve(0);
      // 採点処理から渡された正答数・総問題数を唯一の正本として使う。
      // 結果タイトルのDOMは表示更新タイミングに左右されるため計算根拠にしない。
      const parsedCorrect=Number(correctCount),parsedTotal=Number(questionCount);
      const validCounts=Number.isFinite(parsedCorrect)&&Number.isFinite(parsedTotal)&&parsedTotal>0&&parsedCorrect>=0&&parsedCorrect<=parsedTotal;
      const supplied=Number(target);
      const calculated=validCounts?Math.round(parsedCorrect/parsedTotal*100):NaN;
      const goal=Math.max(0,Math.min(100,Number.isFinite(calculated)?calculated:(Number.isFinite(supplied)&&supplied>=0&&supplied<=100?Math.round(supplied):0)));
      if(el._npAccuracyFrame)cancelAnimationFrame(el._npAccuracyFrame);
      if(el._npAccuracyFallback)clearTimeout(el._npAccuracyFallback);
      // 先行アニメーションをキャンセルしたPromiseは null で完了させ、旧結果での上書きを防ぐ。
      if(el._npAccuracyResolve)el._npAccuracyResolve(null);
      const runId=(Number(el._npAccuracyRunId)||0)+1;
      el._npAccuracyRunId=runId;
      el._npAccuracyGoal=goal;
      el.style.removeProperty('transform');
      el.style.removeProperty('opacity');
      el.style.removeProperty('transition');
      el.textContent='0';
      return new Promise(resolve=>{
        el._npAccuracyResolve=resolve;
        const started=performance.now(),duration=1900;
        let lastTick=-1,completed=false;
        const finish=()=>{
          if(el._npAccuracyRunId!==runId||completed)return;
          completed=true;
          if(el._npAccuracyFrame)cancelAnimationFrame(el._npAccuracyFrame);
          el._npAccuracyFrame=null;
          // アニメーション完了時に、計算済みの正答率を必ず最終値として固定する。
          el.textContent=String(goal);
          // カウントアップ完了後に一瞬だけ数値を弾ませ、結果発表のメリハリを付ける。
          // 数値や採点には触れず、transform のみを短くアニメーションする。
          if (typeof el.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.animate(
              [
                { transform: 'scale(1)' },
                { transform: 'scale(1.14)', offset: 0.38 },
                { transform: 'scale(1)' }
              ],
              { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }
            );
          }
          if(el._npAccuracyFallback)clearTimeout(el._npAccuracyFallback);
          el._npAccuracyFallback=null;
          el._npAccuracyResolve=null;
          npResultChime(goal);
          resolve(goal);
        };
        el._npAccuracyFallback=setTimeout(finish,duration+500);
        const frame=now=>{
          if(el._npAccuracyRunId!==runId||completed)return;
          const p=Math.min(1,Math.max(0,(now-started)/duration));
          const eased=1-Math.pow(1-p,3.4);
          const value=p>=1?goal:Math.round(goal*eased);
          el.textContent=String(value);
          const tick=Math.floor(value/4);
          if(tick>lastTick&&p<1){
            lastTick=tick;
            if(tick>0&&npAudio.sfx&&!npAudio.muted)npTone(520+Math.min(520,tick*18),.045,.0028,0);
          }
          if(p<1)el._npAccuracyFrame=requestAnimationFrame(frame);
          else{el._npAccuracyFrame=null;finish();}
        };
        el._npAccuracyFrame=requestAnimationFrame(frame);
      });
    }
    function npUpdateAudioUI(){const s=document.getElementById('quiz-sfx-toggle'),av=document.getElementById('quiz-answer-voice-toggle'),v=document.getElementById('quiz-audio-volume'),m=document.getElementById('quiz-audio-mute');if(s)s.checked=npAudio.sfx;if(av)av.checked=npAudio.answerVoice;if(v)v.value=Math.round(npAudio.volume*100);const label=document.getElementById('quiz-audio-volume-label');if(label)label.textContent=Math.round(npAudio.volume*100)+'%';if(m)m.textContent=npAudio.muted?'音をオンにする':'すべての音をオフにする';}
    (function(){const unlockAudio=()=>{npInitAudio();};document.addEventListener('pointerdown',unlockAudio,{passive:true});document.addEventListener('touchstart',unlockAudio,{passive:true});document.addEventListener('keydown',unlockAudio);document.addEventListener('change',e=>{const t=e.target;if(t.id==='quiz-sfx-toggle'){npAudio.sfx=t.checked;localStorage.setItem('nurse_plus_audio_sfx',t.checked?'on':'off');if(npAudio.sfx)npUiSound('toggle');}if(t.id==='quiz-answer-voice-toggle'){npAudio.answerVoice=t.checked;localStorage.setItem('nurse_plus_audio_answer_voice',t.checked?'on':'off');if(npAudio.sfx&&!npAudio.muted)npUiSound('toggle');}if(t.id==='quiz-audio-volume'){npAudio.volume=Number(t.value)/100;localStorage.setItem('nurse_plus_audio_volume',String(Number(t.value)));const label=document.getElementById('quiz-audio-volume-label');if(label)label.textContent=t.value+'%';if(npAudio.master&&npAudio.ctx)npAudio.master.gain.setTargetAtTime(npAudio.muted?0:npAudio.volume,npAudio.ctx.currentTime,.1);}});document.addEventListener('click',e=>{const mute=e.target.closest&&e.target.closest('#quiz-audio-mute');if(mute){npAudio.muted=!npAudio.muted;localStorage.setItem('nurse_plus_audio_muted',npAudio.muted?'on':'off');if(npAudio.master&&npAudio.ctx)npAudio.master.gain.setTargetAtTime(npAudio.muted?0:npAudio.volume,npAudio.ctx.currentTime,.08);npUpdateAudioUI();if(!npAudio.muted)npUiSound('toggle');return;}const target=e.target.closest&&e.target.closest('button,[role="button"],input[type="radio"],input[type="checkbox"],a[href]');if(!target||target.disabled||target.id==='quiz-sfx-toggle'||target.id==='quiz-audio-volume')return;if(target.matches('input[type="radio"],input[type="checkbox"]')){npUiSound('select');return;}if(target.closest('#quiz-options-container,[data-question-option],.quiz-option,.quiz-opt-btn')){npUiSound('select');return;}if(target.matches('#quiz-next-btn')){npUiSound('next');return;}if(target.matches('#quiz-submit-multi-btn,#quiz-keyboard-input-container button')){npUiSound('submit');return;}if(target.matches('[aria-expanded="true"],[data-state="open"]')){npUiSound('close');return;}if(target.matches('[aria-expanded="false"],[data-state="closed"]')){npUiSound('open');return;}if(target.matches('a[href]')){npUiSound('nav');return;}const label=(target.getAttribute('aria-label')||target.innerText||target.textContent||'').trim().replace(/\s+/g,' ').slice(0,50);if(/開始|スタート|挑戦する|演習を始める|はじめる/.test(label)){npUiSound('start');return;}if(/結果を見る|完了|終了|提出|確定/.test(label)){npUiSound('finish');return;}if(/戻る|ホーム|閉じる|キャンセル/.test(label)){npUiSound('back');return;}if(/設定|オーディオ|テーマ|通知/.test(label)){npUiSound('settings');return;}if(/科目|モード|選択|カード/.test(label)){npUiSound('nav');return;}npUiSound('tap');});})();
    function startQuiz() {
      npInitAudio(); npUpdateAudioUI();
      prioritizeWeakQuestions = !!document.getElementById('weak-question-toggle')?.checked;
      if (currentSubject) {
        recordPresenceEvent('mode_select', {
          subjectId: currentSubject.id,
          subjectName: currentSubject.name,
          modeName: getCurrentStudyModeName(),
          semester: currentSemester,
          roundName: getCurrentStudyRoundLabel()
        });
      }
      const isAutumn = (currentSemester === '2026_autumn');

      if (currentSubject.id === 'gerontological_nursing_intro' || currentSubject.id === 'adult_nursing_intro') {
        const semesterKey = currentSemester === '2026_autumn' ? '2026_autumn' : '2026_spring';
        const dataKey = currentSubject.id === 'gerontological_nursing_intro' && currentNursingOverviewMode === 'quiz'
          ? `${currentSubject.id}_quiz_${semesterKey}`
          : `${currentSubject.id}_${semesterKey}`;
        window.QUIZ_DB[currentSubject.id] = Array.isArray(window.QUIZ_DB[dataKey]) ? window.QUIZ_DB[dataKey] : [];
      }

      if (currentSubject.id === 'psychology') {
        const fnName = isAutumn ? 'getQuestionsAutumn' : 'getQuestions';
        if (typeof window[fnName] === 'function') {
          const psychData = window[fnName](currentRound ? currentRound.toString() : 'all');
          if (Array.isArray(psychData) && psychData.length > 0) {
            window.QUIZ_DB.psychology = psychData;
          }
        } else if (typeof window.getQuestions === 'function') {
          const psychData = window.getQuestions(currentRound ? currentRound.toString() : 'all', currentSemester);
          if (Array.isArray(psychData) && psychData.length > 0) window.QUIZ_DB.psychology = psychData;
        }
      }

      if (currentSubject.id === 'nursing_method') {
        const fnName = isAutumn ? 'getNursingQuestionsAutumn' : 'getNursingQuestions';
        if (typeof window[fnName] === 'function') {
          const nursingData = window[fnName](currentRound ? currentRound.toString() : 'all');
          if (Array.isArray(nursingData) && nursingData.length > 0) {
            window.QUIZ_DB.nursing_method = nursingData;
          }
        } else if (typeof window.getNursingQuestions === 'function') {
          const nursingData = window.getNursingQuestions(currentRound ? currentRound.toString() : 'all', currentSemester);
          if (Array.isArray(nursingData) && nursingData.length > 0) window.QUIZ_DB.nursing_method = nursingData;
        }
      }

      if (currentSubject.id === 'microbiology') {
        const fnName = isAutumn ? 'getMicrobiologyQuestionsAutumn' : 'getMicrobiologyQuestions';
        if (typeof window[fnName] === 'function') {
          const microData = window[fnName]();
          if (Array.isArray(microData) && microData.length > 0) window.QUIZ_DB.microbiology = microData;
        }
      }

      if (currentSubject.id === 'medical_intro') {
        const fnName = isAutumn ? 'getMedicineQuestionsAutumn' : 'getMedicineQuestions';
        if (typeof window[fnName] === 'function') {
          const medData = window[fnName]();
          if (Array.isArray(medData) && medData.length > 0) window.QUIZ_DB.medical_intro = medData;
        }
      }

      if (currentSubject.id === 'mind_behavior') {
        const fnName = isAutumn ? 'getMindBehaviorQuestionsAutumn' : 'getMindBehaviorQuestions';
        if (typeof window[fnName] === 'function') {
          const mindData = window[fnName]();
          if (Array.isArray(mindData) && mindData.length > 0) window.QUIZ_DB.mind_behavior = mindData;
        }
      }

      if (currentSubject.id === 'physiology') {
        if (isAutumn) {
          const getter = currentPhysiologyMode === 'past'
            ? 'getPhysiologyAutumnPastQuestions'
            : 'getPhysiologyQuestionsAutumnQuiz';
          const autumnKey = currentPhysiologyMode === 'past'
            ? 'physiology_2026_autumn_past' : 'physiology_2026_autumn_quiz';
          const legacyKey = currentPhysiologyMode === 'past' ? 'physiology_past' : 'physiology_quiz';
          const savedAutumnData = window.QUIZ_DB[autumnKey] || window.QUIZ_DB[legacyKey];
          const autumnData = Array.isArray(savedAutumnData) && savedAutumnData.length > 0
            ? savedAutumnData
            : (typeof window[getter] === 'function' ? window[getter]() : []);
          window.QUIZ_DB.physiology = Array.isArray(autumnData) ? autumnData : [];
        } else {
          const springKey = currentPhysiologyMode === 'past'
            ? 'physiology_2026_spring_past' : 'physiology_2026_spring_quiz';
          const savedSpringData = window.QUIZ_DB[springKey];
          const springData = Array.isArray(savedSpringData) && savedSpringData.length > 0
            ? savedSpringData
            : (typeof window.getPhysiologyQuestions === 'function'
              ? window.getPhysiologyQuestions(currentPhysiologyMode) : []);
          if (Array.isArray(springData)) window.QUIZ_DB.physiology = springData;
        }
      }

      if (currentSubject.id === 'nursing_method_3') {
        if (currentNursingMethod3Mode === 'practice' && isAutumn && typeof window.loadNursingMethod3Practice2026Autumn === 'function') {
          window.loadNursingMethod3Practice2026Autumn();
        }
        const key = `nursing_method_3_${currentNursingMethod3Mode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
        if (Array.isArray(window.QUIZ_DB[key]) && window.QUIZ_DB[key].length > 0) {
          window.QUIZ_DB.nursing_method_3 = window.QUIZ_DB[key];
        }
      }

      if (currentSubject.id === 'nutrition') {
        const key = currentNutritionMode === 'quiz' && isAutumn
          ? `nutrition_quiz_2026_autumn_round${currentNutritionRound}`
          : `nutrition_${currentNutritionMode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
        if (Array.isArray(window.QUIZ_DB[key])) {
          window.QUIZ_DB.nutrition = window.QUIZ_DB[key];
        }
      }

      if (currentSubject.id === 'constitution' && isAutumn) {
        const getter = currentConstitutionMode === 'past'
          ? 'getConstitutionPastQuestionsAutumn'
          : 'getConstitutionExerciseQuestionsAutumn';
        if (typeof window[getter] === 'function') {
          const questions = window[getter]();
          if (Array.isArray(questions)) {
            window.QUIZ_DB[`constitution_${currentConstitutionMode}_2026_autumn`] = questions;
          }
        }
      }

      if (currentSubject.id === 'public_health') {
        const modeSuffix = currentPublicHealthMode.charAt(0).toUpperCase() + currentPublicHealthMode.slice(1);
        const fnName = isAutumn ? `getPublicHealth${modeSuffix}QuestionsAutumn` : `getPublicHealth${modeSuffix}Questions`;
        if (typeof window[fnName] === 'function') {
          const phData = window[fnName]();
          if (Array.isArray(phData) && phData.length > 0) {
            window.QUIZ_DB[`public_health_${currentPublicHealthMode}`] = phData;
          }
        }
      }

      if (currentSubject.id === 'public_health_nursing') {
        const modeSuffix = currentPHNMode.charAt(0).toUpperCase() + currentPHNMode.slice(1);
        const fnName = isAutumn ? `getPublicHealthNursing${modeSuffix}QuestionsAutumn` : `getPublicHealthNursing${modeSuffix}Questions`;
        if (typeof window[fnName] === 'function') {
          const phnData = window[fnName]();
          if (Array.isArray(phnData) && phnData.length > 0) {
            window.QUIZ_DB[`public_health_nursing_${currentPHNMode}`] = phnData;
          }
        }
      }

      if (currentSubject.id === 'biochemistry') {
        const fnName = (isAutumn && typeof window.getBiochemistryQuestionsAutumn === 'function')
          ? 'getBiochemistryQuestionsAutumn'
          : 'getBiochemistryQuestions';
        if (typeof window[fnName] === 'function') {
          const bioData = window[fnName]();
          if (Array.isArray(bioData) && bioData.length > 0) {
            window.QUIZ_DB[isAutumn ? 'biochemistry_2026_autumn' : 'biochemistry'] = bioData;
          }
        }
      }

      if (currentSubject.id === 'biochemistry' && currentBiochemistryFormat === 'fill') {
        if (typeof window.getBiochemistryFillQuestions === 'function') {
          const fillData = window.getBiochemistryFillQuestions();
          if (Array.isArray(fillData)) window.QUIZ_DB.biochemistry_fill = fillData;
        }
      }

      if (currentSubject.id === 'anatomy') {
        if (isAutumn) {
          const autumnAnatomyModes = {
            quiz: { key: 'anatomy_quiz_2026_autumn', getter: 'getAnatomyQuizQuestionsAutumn' },
            practice: { key: 'anatomy_practice_2026_autumn', getter: 'getAnatomyPracticeQuestionsAutumn' },
            integrated: { key: 'anatomy_integrated_2026_autumn', getter: 'getAnatomyIntegratedQuestionsAutumn' }
          };
          const selected = autumnAnatomyModes[currentAnatomyMode];
          if (selected && typeof window[selected.getter] === 'function') {
            const data = window[selected.getter]();
            if (Array.isArray(data)) window.QUIZ_DB[selected.key] = data;
          }
        } else if (currentAnatomyMode === 'practice' || currentAnatomyMode === 'applied') {
          const fnName = 'getAnatomyAppliedQuestions';
          if (typeof window[fnName] === 'function') {
            const data = window[fnName]();
            if (Array.isArray(data) && data.length > 0) window.QUIZ_DB.anatomy_applied = data;
          }
        } else {
          const fnName = 'getAnatomyQuestions';
          if (typeof window[fnName] === 'function') {
            const data = window[fnName]();
            if (Array.isArray(data) && data.length > 0) window.QUIZ_DB.anatomy = data;
          }
        }
      }

     
      let targetDbKey = currentSubject.id;
      if (currentSubject.id === 'physiology' && isAutumn) {
        targetDbKey = 'physiology';
      } else if (currentSubject.id === 'constitution') {
        targetDbKey = `constitution_${currentConstitutionMode}_2026_autumn`;
        // 日本国憲法の専用データはPDF由来の answerOptions 形式なので、
        // 共通クイズ形式（q / options / answers）へ変換して登録する。
        const constitutionGetter = currentConstitutionMode === 'exercise'
          ? window.getConstitutionExerciseQuestionsAutumn
          : window.getConstitutionPastQuestionsAutumn;
        if (typeof constitutionGetter === 'function') {
          const constitutionData = constitutionGetter();
          if (Array.isArray(constitutionData)) {
            window.QUIZ_DB[targetDbKey] = constitutionData.map(item => {
              const answerOptions = Array.isArray(item.answerOptions) ? item.answerOptions : [];
              return {
                ...item,
                q: item.q || item.question || '',
                options: answerOptions.length
                  ? answerOptions.map(option => typeof option === 'string' ? option : String(option.text || ''))
                  : (Array.isArray(item.options) ? item.options : []),
                answers: answerOptions.length
                  ? answerOptions.reduce((indexes, option, index) => {
                      if (option && option.isCorrect) indexes.push(index);
                      return indexes;
                    }, [])
                  : (Array.isArray(item.answers) ? item.answers : []),
                exp: answerOptions.map(option => option && option.rationale).filter(Boolean).join('\n') || item.exp || item.explanation || ''
              };
            });
          }
        }
      } else if (currentSubject.id === 'gerontological_nursing_intro' || currentSubject.id === 'adult_nursing_intro') {
        targetDbKey = currentSubject.id === 'gerontological_nursing_intro' && currentNursingOverviewMode === 'quiz'
          ? `${currentSubject.id}_quiz_${isAutumn ? '2026_autumn' : '2026_spring'}`
          : `${currentSubject.id}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
      } else if (currentSubject.id === 'anatomy') {
        targetDbKey = isAutumn
          ? `anatomy_${currentAnatomyMode}_2026_autumn${currentAnatomyFormat === 'written' ? '_written' : ''}`
          : (currentAnatomyMode === 'practice' || currentAnatomyMode === 'applied' ? 'anatomy_applied' : 'anatomy');
      } else if (currentSubject.id === 'public_health') {
        targetDbKey = currentPublicHealthMode === 'exercise'
          ? (currentPublicHealthExerciseType === 'written'
              ? 'public_health_exercise_written'
              : `public_health_exercise_${currentPublicHealthRound === 'all' ? 'all' : 'round' + currentPublicHealthRound}`)
          : `public_health_${currentPublicHealthMode}`;
      } else if (currentSubject.id === 'public_health_nursing') {
        targetDbKey = `public_health_nursing_${currentPHNMode}`;
      } else if (currentSubject.id === 'biochemistry' && currentBiochemistryFormat === 'keyboard') {
        targetDbKey = (window.QUIZ_DB.biochemistry_keyboard && window.QUIZ_DB.biochemistry_keyboard.length > 0) ? 'biochemistry_keyboard' : 'biochemistry';
      } else if (currentSubject.id === 'biochemistry' && isAutumn && currentBiochemistryFormat !== 'fill') {
        targetDbKey = 'biochemistry_2026_autumn';
      } else if (currentSubject.id === 'biochemistry' && currentBiochemistryFormat === 'fill') {
        targetDbKey = 'biochemistry_fill';
      } else if (currentSubject.id === 'nursing_method_3') {
        targetDbKey = `nursing_method_3_${currentNursingMethod3Mode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
     
} else if (currentSubject.id === 'pathology') {
  if (currentPathologyMode === 'practice') {
    targetDbKey = `pathology_practice_${isAutumn ? '2026_autumn' : '2026_spring'}_round${currentPathologyRound}`;
  } else if (currentPathologyMode === 'exercise') {
    targetDbKey = `pathology_exercise_${isAutumn ? '2026_autumn' : '2026_spring'}_round${currentPathologyRound}`;
  
  } else {
    targetDbKey = `pathology_${currentPathologyMode}_${isAutumn ? '2026_autumn' : '2026_spring'}_round${currentPathologyRound}`;
  }

      } else if (currentSubject.id === 'pharmacology' && currentPharmacologyMode === 'nurse_national_6years') {
        targetDbKey = 'pharmacology_nurse_national_6years';
      }
      else if (currentSubject.id === 'pharmacology') {
        targetDbKey = `pharmacology_${currentPharmacologyMode}_${isAutumn ? '2026_autumn' : '2026_spring'}`;
      }



     let rawData = window.QUIZ_DB[targetDbKey] || [];

// 公衆衛生学の人物問題では、既存問題を保持したまま人物ごとの追加問題を毎回生成する。
if (
  currentSubject.id === 'public_health' &&
  currentPublicHealthMode === 'person' &&
  typeof window.getPublicHealthPersonRandomQuestions === 'function'
) {
  const randomPersonQuestions = window.getPublicHealthPersonRandomQuestions();
  if (Array.isArray(randomPersonQuestions)) {
    rawData = [...rawData, ...randomPersonQuestions];
  }
}


if (rawData.length === 0) {
  alert("該当科目の問題が登録されていません。");
  return;
}

// 出題する問題一覧を作成
if (
  (currentSubject.hasRounds ||
   currentSubject.hasNursingModes ||
   currentSubject.id === 'pathology') &&
  currentRound !== null
) {
  list = rawData.filter(q => q.round == currentRound);
  if (list.length === 0) list = [...rawData];
} else {
  list = [...rawData];
}

// 病理学の小テスト練習に○・×の選択肢を追加
if (targetDbKey.startsWith('pathology_practice_')) {
  list = list.map(q => ({
    ...q,
    options: ['○', '×']
  }));
}

// 問題データを整える
list = list.map(q => {
  const normalized = normalizeQuestion(q);
  if (npExamModeSelected && normalized) {
    normalized._npExamExplicitOptions = !!(Array.isArray(q.options) || Array.isArray(q.opts) || Array.isArray(q.choices));
  }
  return normalized;
}).filter(Boolean);

      if (currentSubject.id === 'biochemistry' && currentBiochemistryFormat === 'keyboard') {
        list = list.map(q => ({
          ...q,
          enableKeyboard: true
        }));
      }

      if (currentSubject.id === 'biochemistry' && currentBiochemistryFormat === 'fill') {
        list = list.map(q => ({
          ...q,
          enableKeyboard: true
        }));
      }

      list = list.map(q => {
        if (!q.options || q.options.length <= 1) return q;
       
        const correctOptTexts = q.answers.map(idx => q.options[idx]).filter(Boolean);
        const shuffledOpts = [...q.options].sort(() => Math.random() - 0.5);
        const newAnsIndices = correctOptTexts.map(text => shuffledOpts.indexOf(text)).filter(idx => idx !== -1);

        return {
          ...q,
          options: shuffledOpts,
          answers: newAnsIndices
        };
      });

      if (!npExamModeSelected) {
        const recentStats = new Map();
        getRecentQuestionAnswers().forEach(item => {
          const stat = recentStats.get(item.key) || { correct: 0, total: 0 };
          stat.total++;
          if (item.correct) stat.correct++;
          recentStats.set(item.key, stat);
        });
        list = list.map(question => ({
          question,
          randomOrder: -Math.log(Math.max(Number.EPSILON, Math.random())) / getQuestionFrequencyWeight(question, recentStats)
        })).sort((a, b) => a.randomOrder - b.randomOrder).map(item => item.question);
      } else {
        list = list.sort(() => Math.random() - 0.5);
      }

      if (prioritizeWeakQuestions && !npExamModeSelected) {
        const weakStats = getWeakQuestionStats();
        const weakList = list.filter(q => isWeakQuestion(q, weakStats));
        const normalList = list.filter(q => !isWeakQuestion(q, weakStats));
        list = [...weakList, ...normalList];
      }

      if (npExamModeSelected) {
        const examQuestions = list.filter(q => q._npExamExplicitOptions === true && !q.enableKeyboard && !q.wordBox && q.answerMode !== 'truefalse-term' &&
          Array.isArray(q.options) && q.options.length >= 2 &&
          q.options.every(option => typeof option === 'string' || typeof option === 'number') &&
          Array.isArray(q.answers) && q.answers.length > 0 &&
          q.answers.every(a => Number.isInteger(a) && a >= 0 && a < q.options.length));
        if (examQuestions.length < 50 || !window.NursePlusExamMode?.validQuestions(examQuestions)) {
          alert('本番モードに必要な形式の問題を50問確保できませんでした。通常モードで開始してください。');
          npExamModeSelected = false;
          const examToggle = document.getElementById('exam-mode-toggle');
          if (examToggle) examToggle.checked = false;
          return;
        }
        npExamModeSelected = false;
        window.NursePlusExamMode.setExitHandler(() => showTimeSelectionScreen());
        const examStarted = window.NursePlusExamMode.start(examQuestions.slice(0, 50), currentSubject.name, {
          subjectId: currentSubject.id,
          semester: currentSemester,
          roundName: getCurrentStudyRoundLabel()
        });
        if (examStarted) {
          hideAllScreens();
          nurseQuizSessionActive = false;
        }
        return;
      }

      let reqCount = currentSubject.fixedCount || (parseInt(document.getElementById('quiz-count-slider')?.value) || 10);
      list = list.slice(0, Math.min(reqCount, list.length));

      activeQuestions = list;
      currentQIndex = 0;
      score = 0;
      studySessionStartedAt = Date.now();

      hideAllScreens();
      document.getElementById('screen-quiz-play').classList.remove('hidden');
      nurseQuizSessionActive = true;
      renderQuestion();
      sendPresenceStudyProgress();
    }

    function renderQuestion() {
      isAnswered = false;
      selectedIndices.clear();
      const q = activeQuestions[currentQIndex];
      const total = activeQuestions.length;

      document.getElementById('quiz-progress-text').textContent = `QUESTION ${currentQIndex + 1} / ${total}`;
      sendPresenceStudyProgress();
      document.getElementById('quiz-score-live').textContent = `正解: ${score}`;
     
      const qNumText = `Q${currentQIndex + 1}` + (q.isMultiple ? ` 【複数選択問題 (${q.answers.length}つ選択)】` : '');
      document.getElementById('quiz-question-number').textContent = qNumText;
      const fillNumbers = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
      if (currentBiochemistryFormat === 'fill' && currentSubject.id === 'biochemistry') {
        let fillIndex = 0;
        const fillQuestionText = String(q.q || '').replace(/（[①②③④⑤⑥⑦⑧⑨⑩]）|\([①②③④⑤⑥⑦⑧⑨⑩]\)/g, () => {
          const num = fillNumbers[fillIndex++];
          return num ? `（${num}）` : '（　）';
        });
        document.getElementById('quiz-question-text').textContent = fillQuestionText;
      } else {
        document.getElementById('quiz-question-text').textContent = q.q;
      }

      const imgContainer = document.getElementById('quiz-image-container');
      const imgEl = document.getElementById('quiz-image');
      if (q.image) {
        imgEl.src = q.image;
        imgContainer.classList.remove('hidden');
      } else {
        imgEl.src = '';
        imgContainer.classList.add('hidden');
      }

      const wbContainer = document.getElementById('quiz-wordbox-container');
      const wbContent = document.getElementById('quiz-wordbox-content');
      if (q.wordBox) {
        wbContainer.classList.remove('hidden');
        if (Array.isArray(q.wordBox)) {
          wbContent.innerHTML = q.wordBox.map(w => `<span class="inline-block px-2 py-0.5 m-0.5 rounded bg-slate-900 border border-slate-700/80 font-mono">${w}</span>`).join(' ');
        } else {
          wbContent.textContent = q.wordBox;
        }
      } else {
        wbContainer.classList.add('hidden');
        wbContent.innerHTML = '';
      }

      const fbBox = document.getElementById('quiz-feedback-box');
      fbBox.className = "hidden p-4 rounded-xl border text-xs leading-relaxed space-y-2";

      const submitBtn = document.getElementById('quiz-submit-multi-btn');
      const container = document.getElementById('quiz-options-container');
      const kbContainer = document.getElementById('quiz-keyboard-input-container');

      if (q.answerMode === 'truefalse-term') {
        container.classList.remove('hidden');
        kbContainer.classList.add('hidden');
        submitBtn.classList.add('hidden');
        container.innerHTML = `
          <div class="space-y-3">
            <p class="text-xs text-amber-300 font-medium">正しい場合は「〇」、誤りの場合は「✕」を選択してください。</p>
            <div class="grid grid-cols-2 gap-3">
              <label class="flex items-center gap-2 p-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-100"><input type="radio" name="physio-tf" value="true"> 正しい（〇）</label>
              <label class="flex items-center gap-2 p-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-100"><input type="radio" name="physio-tf" value="false"> 誤り（✕）</label>
            </div>
            <div id="physio-correct-term-wrap" class="hidden space-y-2">
              <label for="physio-correct-term" class="text-xs text-slate-300">正しい語句を記述</label>
              <input id="physio-correct-term" type="text" placeholder="正しい語句を入力" class="w-full px-3 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm">
            </div>
            <button type="button" onclick="submitPhysiologyTrueFalseTerm()" class="w-full px-5 py-3 bg-amber-700 hover:bg-amber-600 text-amber-50 font-semibold rounded-xl text-sm">解答する</button>
          </div>`;
        container.querySelectorAll('input[name="physio-tf"]').forEach(el => el.addEventListener('change', () => {
          const wrap = document.getElementById('physio-correct-term-wrap');
          if (wrap) wrap.classList.toggle('hidden', el.value !== 'false' || !el.checked);
        }));
      } else if (q.enableKeyboard) {
        container.classList.add('hidden');
        submitBtn.classList.add('hidden');
        if (currentBiochemistryFormat === 'fill' && currentSubject.id === 'biochemistry') {
          kbContainer.classList.remove('hidden');
          const fillTargets = String(q.answer || '').split('、').map(v => v.trim()).filter(Boolean);
          kbContainer.innerHTML = `
            <p class="text-xs text-amber-400 font-medium">（①）などの空欄に入力してください。</p>
            <div class="space-y-2 mt-3">
              ${fillTargets.map((_, i) => {
                const num = fillNumbers[i];
                return `<label for="fill-answer-${num}" class="flex items-center gap-2 text-sm text-slate-200"><span class="shrink-0 font-semibold text-amber-300">${num}</span><input type="text" id="fill-answer-${num}" data-fill-number="${num}" class="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500" aria-label="${num}の解答" autocomplete="off" onkeydown="if(event.key==='Enter') submitKeyboardAnswer()"></label>`;
              }).join('')}
            </div>
            <button onclick="submitKeyboardAnswer()" class="w-full px-5 py-3 bg-amber-700 hover:bg-amber-600 text-amber-50 font-semibold rounded-xl text-sm transition shadow-lg mt-4">解答する</button>
          `;
          const firstFillInput = kbContainer.querySelector('[id^="fill-answer-"]');
          if (firstFillInput) firstFillInput.focus();
        } else {
          kbContainer.classList.remove('hidden');
          kbContainer.innerHTML = `
            <p class="text-xs text-amber-400 font-medium">正しい用語・文字を入力してください。</p>
            <div class="flex gap-2">
              <input type="text" id="quiz-keyboard-input" placeholder="例: 用語または文字を入力" onkeydown="if(event.key==='Enter') submitKeyboardAnswer()" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-500">
              <button onclick="submitKeyboardAnswer()" class="px-5 py-2.5 bg-amber-700 hover:bg-amber-600 text-amber-50 font-semibold rounded-xl text-xs transition shadow-lg shrink-0">解答</button>
            </div>
          `;
          const kbInput = document.getElementById('quiz-keyboard-input');
          kbInput.value = '';
          kbInput.disabled = false;
        }
      } else {
        container.classList.remove('hidden');
        kbContainer.classList.add('hidden');

        if (q.isMultiple) {
          submitBtn.classList.remove('hidden');
          container.innerHTML = q.options.map((opt, idx) => `
            <button id="opt-btn-${idx}" onclick="toggleOptionSelect(${idx})" class="quiz-opt-btn w-full p-3.5 rounded-xl border border-slate-700/60 bg-slate-900/60 text-slate-200 text-xs text-left hover:bg-slate-800 transition flex items-center gap-3">
              <span id="opt-check-${idx}" class="w-4 h-4 rounded border border-slate-600 bg-slate-950 flex items-center justify-center font-bold text-[10px] text-amber-400 shrink-0"></span>
              <span>${opt}</span>
            </button>
          `).join('');
        } else {
          submitBtn.classList.add('hidden');
          container.innerHTML = q.options.map((opt, idx) => `
            <button onclick="handleSingleAnswer(${idx})" class="quiz-opt-btn w-full p-3.5 rounded-xl border border-slate-700/60 bg-slate-900/60 text-slate-200 text-xs text-left hover:bg-slate-800 transition flex items-center justify-between">
              <span>${opt}</span>
              <span class="opt-mark hidden font-bold"></span>
            </button>
          `).join('');
        }
      }

      startQuizTimer();
    }

    function toggleOptionSelect(idx) {
      if (isAnswered) return;
      const btn = document.getElementById(`opt-btn-${idx}`);
      const check = document.getElementById(`opt-check-${idx}`);

      if (selectedIndices.has(idx)) {
        selectedIndices.delete(idx);
        btn.classList.remove('border-amber-500/80', 'bg-amber-950/30');
        check.textContent = '';
        check.classList.remove('border-amber-500');
      } else {
        selectedIndices.add(idx);
        btn.classList.add('border-amber-500/80', 'bg-amber-950/30');
        check.textContent = '✓';
        check.classList.add('border-amber-500');
      }
    }

    function startQuizTimer() {
      stopQuizTimer();
      timeLeft = Math.max(0, Number(QUIZ_LIMIT_TIME) || 0);
      quizTimerDeadline = performance.now() + timeLeft * 1000;
      updateTimerBarUI();

      // 経過回数ではなく単調増加時計の期限から残り時間を算出し、
      // バックグラウンド復帰時や端末負荷によるタイマーのずれを防ぐ。
      quizTimer = setInterval(() => {
        timeLeft = Math.max(0, (quizTimerDeadline - performance.now()) / 1000);
        updateTimerBarUI();

        if (timeLeft <= 0) {
          stopQuizTimer();
          handleTimeout();
        }
      }, 50);
    }

    function stopQuizTimer() {
      if (quizTimer) {
        clearInterval(quizTimer);
        quizTimer = null;
      }
      quizTimerDeadline = null;
    }

    function updateTimerBarUI() {
      const bar = document.getElementById('quiz-timer-bar');
      if (!bar) return;

      const limit = Math.max(0, Number(QUIZ_LIMIT_TIME) || 0);
      const percentage = limit > 0
        ? Math.min(100, Math.max(0, (timeLeft / limit) * 100))
        : 0;

      // 実際の進捗率を幅へ反映する。transform は親要素や端末の描画条件で
      // 空バーに見えることがあるため使わず、幅そのものを更新する。
      bar.style.display = 'block';
      bar.style.height = '100%';
      bar.style.minWidth = percentage > 0 ? '1px' : '0';
      bar.style.width = percentage + '%';
      bar.style.transform = 'none';
      bar.style.opacity = '1';
      bar.style.visibility = 'visible';

      // Tailwindクラスの動的切り替えに依存せず、3段階の色を直接指定する。
      // 特に初期の緑色がCSSの生成・優先順位で消える問題を防ぐ。
      bar.classList.remove('bg-rose-500', 'bg-amber-500', 'bg-emerald-500');
      if (percentage <= 16.6) {
        bar.style.backgroundColor = '#f43f5e';
      } else if (percentage <= 33.3) {
        bar.style.backgroundColor = '#f59e0b';
      } else {
        bar.style.backgroundColor = '#10b981';
      }
    }

    function handleTimeout() {
      if (isAnswered) return;
      const q = activeQuestions[currentQIndex];
      if (q.answerMode === 'truefalse-term') {
        evaluatePhysiologyTrueFalseTerm(false, '', true);
      } else if (q.enableKeyboard) {
        if (currentBiochemistryFormat === 'fill' && currentSubject.id === 'biochemistry') {
          evaluateFillAnswers([], true);
        } else {
          evaluateKeyboardAnswer("", true);
        }
      } else if (q.isMultiple) {
        evaluateAnswers([], true);
      } else {
        evaluateAnswers([-1], true);
      }
    }

    function submitPhysiologyTrueFalseTerm() {
      if (isAnswered) return;
      const q = activeQuestions[currentQIndex];
      const selected = document.querySelector('input[name="physio-tf"]:checked');
      if (!q || !selected) { alert('正しい・誤りを選択してください。'); return; }
      const term = document.getElementById('physio-correct-term')?.value.trim() || '';
      if (selected.value === 'false' && !term) { alert('正しい語句を入力してください。'); return; }
      stopQuizTimer();
      evaluatePhysiologyTrueFalseTerm(selected.value === 'true', term, false);
    }

    function evaluatePhysiologyTrueFalseTerm(selectedTrue, term, isTimeout) {
      const q = activeQuestions[currentQIndex];
      if (!q || isAnswered) return;
      isAnswered = true;
      sendPresenceStudyProgress();
      const normalize = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[\s　]/g, '').replace(/[。．、，]/g, '');
      const correct = !isTimeout && selectedTrue === q.answer &&
        (q.answer === true || [q.correctTerm, ...(q.acceptedTerms || [])].some(target => normalize(term) === normalize(target)));
      saveWeakQuestionResult(q, correct);
      if (correct) score++;
      const box = document.getElementById('quiz-feedback-box');
      const title = document.getElementById('quiz-feedback-title');
      const desc = document.getElementById('quiz-feedback-desc');
      box.className = correct
        ? 'p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-200 text-xs leading-relaxed space-y-2 block'
        : 'p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-200 text-xs leading-relaxed space-y-2 block';
      title.textContent = correct ? '✓ 正解！' : (isTimeout ? '⌛ 時間切れ...' : '✕ 不正解...');
      desc.textContent = (q.answer ? '正解：〇' : '正解：✕／正しい語句：' + q.correctTerm) + '。 ' + (q.exp || '');
      document.querySelectorAll('input[name="physio-tf"], #physio-correct-term').forEach(el => el.disabled = true);
      document.getElementById('quiz-score-live').textContent = '正解: ' + score;
      document.getElementById('quiz-next-btn').textContent =
        (currentQIndex + 1 >= activeQuestions.length) ? '結果を見る →' : '次へ進む →';
    }

    function handleSingleAnswer(selectedIdx) {
      if (isAnswered) return;
      stopQuizTimer();
      evaluateAnswers([selectedIdx], false);
    }

    function submitMultipleAnswers() {
      if (isAnswered) return;
      if (selectedIndices.size === 0) {
        alert("1つ以上の選択肢を選んでください。");
        return;
      }
      stopQuizTimer();
      evaluateAnswers(Array.from(selectedIndices), false);
    }

    function submitKeyboardAnswer() {
      if (isAnswered) return;
      if (currentBiochemistryFormat === 'fill' && currentSubject.id === 'biochemistry') {
        const inputs = Array.from(document.querySelectorAll('[id^="fill-answer-"]')).sort((a, b) => {
          const order = (el) => String(el.dataset.fillNumber || '').charCodeAt(0);
          return order(a) - order(b);
        });
        const values = inputs.map(input => input.value.trim());
        stopQuizTimer();
        evaluateFillAnswers(values, false);
        return;
      }
      const inputEl = document.getElementById('quiz-keyboard-input');
      const val = inputEl.value.trim();
      if (!val) {
        alert("回答を入力してください。");
        return;
      }
      stopQuizTimer();
      evaluateKeyboardAnswer(val, false);
    }

    function evaluateFillAnswers(userTexts, isTimeout) {
      isAnswered = true;
      sendPresenceStudyProgress();
      const q = activeQuestions[currentQIndex];
      const inputs = Array.from(document.querySelectorAll('[id^="fill-answer-"]')).sort((a, b) => {
        const order = (el) => String(el.dataset.fillNumber || '').charCodeAt(0);
        return order(a) - order(b);
      });
      inputs.forEach(input => input.disabled = true);

      const normalizeStr = (str) => {
        if (!str || typeof str !== 'string') return '';
        return str.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xfee0))
                  .replace(/◯|〇|O|o/g, '〇')
                  .toLowerCase()
                  .replace(/\s+/g, '');
      };

      const targets = String(q.answer || '').split('、').map(v => v.trim());
      let isCorrect = !isTimeout && userTexts.length === targets.length;
      if (isCorrect) {
        for (let i = 0; i < targets.length; i++) {
          const normUser = normalizeStr(userTexts[i]);
          const normTarget = normalizeStr(targets[i]);
          if (!normUser || !normTarget || normUser !== normTarget) {
            isCorrect = false;
            break;
          }
        }
      }

      if(npAudio.sfx&&!npAudio.muted)npAnswerSound(isCorrect);
      saveWeakQuestionResult(q, isCorrect);

      const fbBox = document.getElementById('quiz-feedback-box');
      const fbTitle = document.getElementById('quiz-feedback-title');
      const fbDesc = document.getElementById('quiz-feedback-desc');
      let answerIndex = 0;
      const answeredQuestionText = String(q.q || '').replace(/（[①②③④⑤⑥⑦⑧⑨⑩]）|\([①②③④⑤⑥⑦⑧⑨⑩]\)/g, () => {
        const correct = targets[answerIndex] || '';
        answerIndex++;
        return `（${correct}）`;
      });
      document.getElementById('quiz-question-text').textContent = answeredQuestionText;

      if (isCorrect) {
        score++;
        fbBox.className = "p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = "✓ 正解！";
      } else {
        fbBox.className = "p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = isTimeout ? "⌛ 時間切れ..." : "✕ 不正解...";
      }
      if (currentBiochemistryFormat === 'fill' && currentSubject.id === 'biochemistry') {
        fbDesc.innerHTML = `<div class="font-semibold text-amber-300">正解：${q.correctAnswer || q.answer || ""}</div><div class="mt-1">解説：${q.explanation || q.exp || "解説はありません。"}</div>`;
      } else {
        fbDesc.textContent = q.exp || "解説はありません。";
      }
      document.getElementById('quiz-score-live').textContent = `正解: ${score}`;
      document.getElementById('quiz-next-btn').textContent = (currentQIndex + 1 >= activeQuestions.length) ? "結果を見る →" : "次へ進む →";
    }

    function evaluateKeyboardAnswer(userText, isTimeout) {
      isAnswered = true;
      sendPresenceStudyProgress();
      const q = activeQuestions[currentQIndex];
      const kbInput = document.getElementById('quiz-keyboard-input');
      const fbBox = document.getElementById('quiz-feedback-box');
      const fbTitle = document.getElementById('quiz-feedback-title');
      const fbDesc = document.getElementById('quiz-feedback-desc');
      if (kbInput) kbInput.disabled = true;

      const normalizeStr = value => String(value || '').normalize('NFKC').toLowerCase()
        .replace(/[\\s\\u3000]/g, '').replace(/[。．、，,;；:：]/g, '');
      const normUser = normalizeStr(userText);
      const rawKeywords = Array.isArray(q.keyword) ? q.keyword : (q.keyword ? [q.keyword] : []);
      const keywords = rawKeywords.map(normalizeStr).filter(word => word.length >= 2);
      let matched = [];
      if (!isTimeout && normUser) {
        matched = keywords.filter(word => normUser.includes(word) || word.includes(normUser));
      }
      const ratio = keywords.length ? matched.length / keywords.length : 0;
      const partialScore = (!isTimeout && normUser && keywords.length) ? ratio : 0;
      const isCorrect = partialScore >= 0.5 || (!keywords.length && !isTimeout && normUser && normalizeStr(q.answer) === normUser);

      if (npAudio.sfx && !npAudio.muted) npAnswerSound(isCorrect);
      saveWeakQuestionResult(q, isCorrect);
      score += partialScore;
      if (isCorrect) {
        fbBox.className = "p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = "✓ 正解！";
      } else if (partialScore > 0) {
        fbBox.className = "p-4 rounded-xl border border-amber-500/40 bg-amber-950/30 text-amber-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = `△ 部分点：${Math.round(partialScore * 100)}％`;
      } else {
        fbBox.className = "p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = isTimeout ? "⌛ 時間切れ..." : "✕ 不正解...";
      }
      const modelAnswer = q.answer ? `<div class="mt-2">模範解答：${q.answer}</div>` : '';
      const matchedText = keywords.length ? `<div class="mt-1">キーワード一致：${matched.length}/${keywords.length}</div>` : '';
      fbDesc.innerHTML = `${matchedText}<div class="mt-1">${q.exp || "解説はありません。"}</div>${modelAnswer}`;
      document.getElementById('quiz-score-live').textContent = `得点: ${score.toFixed(1)}`;
      document.getElementById('quiz-next-btn').textContent = (currentQIndex + 1 >= activeQuestions.length) ? "結果を見る →" : "次へ進む →";
    }

    function evaluateAnswers(userSelectedArray, isTimeout) {
      isAnswered = true;
      sendPresenceStudyProgress();
      const q = activeQuestions[currentQIndex];
      const buttons = document.querySelectorAll('.quiz-opt-btn');
      const submitBtn = document.getElementById('quiz-submit-multi-btn');
      const fbBox = document.getElementById('quiz-feedback-box');
      const fbTitle = document.getElementById('quiz-feedback-title');
      const fbDesc = document.getElementById('quiz-feedback-desc');

      submitBtn.classList.add('hidden');

      const correctSorted = [...q.answers].sort((a,b) => a-b).join(',');
      const userSorted = [...userSelectedArray].filter(v => v >= 0).sort((a,b) => a-b).join(',');
      const isCorrect = (!isTimeout && userSorted.length > 0 && correctSorted === userSorted);

      if(npAudio.sfx&&!npAudio.muted)npAnswerSound(isCorrect);
      saveWeakQuestionResult(q, isCorrect);

      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        const isTargetCorrect = q.answers.includes(idx);
        const isUserChosen = userSelectedArray.includes(idx);

        if (isTargetCorrect) {
          btn.classList.add(
            'bg-emerald-900/90',
            'border-2',
            'border-emerald-400',
            'ring-2',
            'ring-emerald-400/70',
            'ring-inset',
            'text-emerald-50',
            'shadow-[0_0_0_2px_rgba(52,211,153,0.16)]'
          );
          const badge = document.createElement('span');
          badge.className = 'shrink-0 ml-2 rounded-md border border-emerald-200 bg-emerald-300 px-2 py-1 text-[10px] font-extrabold tracking-wide text-emerald-950';
          badge.textContent = '✓ 正解';
          btn.appendChild(badge);
        } else if (isUserChosen) {
          btn.classList.add(
            'bg-rose-900/90',
            'border-2',
            'border-rose-300',
            'ring-2',
            'ring-rose-400/70',
            'ring-inset',
            'text-rose-50',
            'shadow-[0_0_0_2px_rgba(251,113,133,0.16)]'
          );
          const badge = document.createElement('span');
          badge.className = 'shrink-0 ml-2 rounded-md border border-rose-200 bg-rose-300 px-2 py-1 text-[10px] font-extrabold tracking-wide text-rose-950';
          badge.textContent = '✕ あなたの回答';
          btn.appendChild(badge);
        } else {
          btn.classList.add('opacity-50');
        }
      });

      if (isCorrect) {
        score++;
        fbBox.className = "p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = "✓ 正解！";
      } else {
        fbBox.className = "p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-200 text-xs leading-relaxed space-y-2 block";
        fbTitle.textContent = isTimeout ? "⌛ 時間切れ..." : "✕ 不正解...";
      }

      fbDesc.textContent = q.exp || "解説はありません。";
      document.getElementById('quiz-score-live').textContent = `正解: ${score}`;
      document.getElementById('quiz-next-btn').textContent = (currentQIndex + 1 >= activeQuestions.length) ? "結果を見る →" : "次へ進む →";
    }

    function nextQuestion() {
      currentQIndex++;
      sendPresenceStudyProgress();
      if (currentQIndex >= activeQuestions.length) {
        showResultScreen();
      } else {
        renderQuestion();
      }
    }

    function quitQuiz() {
      if (confirm("現在の演習を終了してホーム画面へ戻りますか？")) {
        stopQuizTimer();
        if (nurseQuizSessionActive) {
          nurseQuizSessionActive = false;
          if (currentSubject) recordPresenceEvent('quiz_abort', {
            subjectId: currentSubject.id,
            subjectName: currentSubject.name,
            modeName: getCurrentStudyModeName(),
            semester: currentSemester,
            roundName: getCurrentStudyRoundLabel()
          });
        }
        // 保存済みの下部メニューモードに応じたホームを表示する。
        showDashboard();
      }
    }

    function getAttemptHistoryKey() {
      let modeSuffix = '';
      if (currentSemester) {
        modeSuffix += `_${currentSemester}`;
      }
      if (currentSubject.id === 'constitution') {
        modeSuffix += `_${currentConstitutionMode}`;
      } else if (currentSubject.id === 'biochemistry' || currentSubject.hasBiochemistryFormats) {
        modeSuffix += `_${currentBiochemistryFormat}`;
      } else if (currentSubject.id === 'physiology' || currentSubject.hasPhysiologyModes) {
        modeSuffix += `_${currentPhysiologyMode}`;
      } else if (currentSubject.id === 'anatomy' || currentSubject.hasAnatomyModes) {
        modeSuffix += `_${currentAnatomyMode}`;
      } else if (currentSubject.id === 'public_health' || currentSubject.hasPublicHealthModes) {
        modeSuffix += `_${currentPublicHealthMode}`;
      } else if (currentSubject.id === 'public_health_nursing' || currentSubject.hasPHNModes) {
        modeSuffix += `_${currentPHNMode}`;
      } else if (currentSubject.id === 'pharmacology') {
        modeSuffix += `_${currentPharmacologyMode}`;
      } else if (currentSubject.id === 'nursing_method_3') {
        modeSuffix += `_${currentNursingMethod3Mode}`;
      } else if (currentSubject.id === 'pathology') {
        modeSuffix += `_${currentPathologyMode}`;
        if (currentPathologyRound) modeSuffix += `_r${currentPathologyRound}`;
      } else if (currentRound) {
        modeSuffix += `_r${currentRound}`;
      }
      return `attempt_history_${currentSubject.id}${modeSuffix}`;
    }

    function readStoredArray(key) {
      try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value : [];
      } catch (error) {
        console.warn('[Nurse+] 保存済み履歴を読み込めませんでした:', key, error);
        return [];
      }
    }

    let quizPeerStatisticsRequestVersion = 0;

    function getQuizQuestionSetFingerprint() {
      const questions = (Array.isArray(activeQuestions) ? activeQuestions : [])
        .map(question => String(question?.id || question?.question || question?.q || question?.text || JSON.stringify(question)))
        .sort();
      const source = questions.join('\n');
      let hash = 2166136261;
      for (let index = 0; index < source.length; index++) {
        hash ^= source.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(36);
    }

    async function loadQuizPeerStatistics(details) {
      const target = document.getElementById('quiz-peer-statistics');
      if (!target || !currentSubject || !details || details.total < 1) return;
      const requestVersion = ++quizPeerStatisticsRequestVersion;
      target.classList.add('hidden');
      try {
        const response = await fetch(NURSE_LINE_API_BASE_URL.replace(/\/$/, '') + '/api/quiz-statistics/record', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: myPlayerId,
            subjectId: currentSubject.id,
            semester: currentSemester || '',
            mode: details.mode,
            modeName: details.modeName,
            round: details.round,
            questionSet: getQuizQuestionSetFingerprint(),
            score: details.score,
            total: details.total
          }),
          cache: 'no-store'
        });
        if (!response.ok) return;
        const result = await response.json();
        if (requestVersion !== quizPeerStatisticsRequestVersion || !result.success || !Number.isFinite(Number(result.participants)) || result.participants < 1) return;

        const averageCorrect = Number(result.averageCorrect);
        const averageAccuracy = Number(result.averageAccuracy);
        if (!Number.isFinite(averageCorrect) || !Number.isFinite(averageAccuracy)) return;

        const selfAccuracy = Math.max(0, Math.min(100, details.score / details.total * 100));
        const peerAccuracy = Math.max(0, Math.min(100, averageAccuracy));
        const selfBar = document.getElementById('quiz-peer-self-bar');
        const peerBar = document.getElementById('quiz-peer-average-bar');
        const selfValue = document.getElementById('quiz-peer-self-value');
        const peerValue = document.getElementById('quiz-peer-average-value');
        const diffEl = document.getElementById('quiz-peer-difference');
        const countEl = document.getElementById('quiz-peer-count');

        if (selfBar) selfBar.style.width = selfAccuracy + '%';
        if (peerBar) peerBar.style.width = peerAccuracy + '%';
        if (selfValue) selfValue.textContent = details.score + ' / ' + details.total + '問（' + Math.round(selfAccuracy) + '%）';
        if (peerValue) peerValue.textContent = averageCorrect + ' / ' + details.total + '問（' + peerAccuracy + '%）';

        const difference = Math.round((details.score - averageCorrect) * 10) / 10;
        if (diffEl) {
          if (difference > 0) {
            diffEl.textContent = '平均より +' + difference + '問';
            diffEl.className = 'text-sm font-bold text-emerald-300';
          } else if (difference < 0) {
            diffEl.textContent = '平均より ' + difference + '問';
            diffEl.className = 'text-sm font-bold text-amber-300';
          } else {
            diffEl.textContent = '全体平均と同じ';
            diffEl.className = 'text-sm font-bold text-sky-300';
          }
        }
        if (countEl) countEl.textContent = '比較対象 ' + Number(result.participants) + '人';
        target.classList.remove('hidden');
      } catch (error) {
        console.warn('[Nurse＋] 全プレイヤー平均の取得に失敗:', error);
      }
    }

    function showResultScreen() {
      stopQuizTimer();
      nurseQuizSessionActive = false;
      hideAllScreens();
      document.getElementById('screen-quiz-result').classList.remove('hidden');
      sendPresenceStudyProgress();

      const total = activeQuestions.length;
      const accRate = total > 0 ? Math.round((score / total) * 100) : 0;

      if (currentSubject) {
        recordPresenceEvent('quiz_complete', {
          subjectId: currentSubject.id,
          subjectName: currentSubject.name,
          modeName: getCurrentStudyModeName(),
          semester: currentSemester,
          roundName: getCurrentStudyRoundLabel(),
          score,
          total
        });
      }

      document.getElementById('result-score-title').textContent = `全${total}問中 ${score}問正解`;
      // 正答率のカウントアップが完了するまで、結果コメント・演出・効果音の発表を待つ。
      const evalText = document.getElementById('final-eval-text');
      npAnimateAccuracy(accRate, score, total).then(finalAccuracy => {
        // 再実行でキャンセルされた古いアニメーションは、発表や表示を更新しない。
        if (finalAccuracy === null) return;
        if (accRate === 100) {
          evalText.textContent = "素晴らしい！満点達成です！";
          if (typeof confetti === 'function') {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
          }
          npUiSound('success');
        } else if (accRate >= 80) {
          evalText.textContent = "合格ライン達成！大変優秀です。";
          npUiSound('success');
        } else if (accRate >= 60) {
          evalText.textContent = "あと一歩！間違えた箇所を復習しましょう。";
          npUiSound('select');
        } else {
          evalText.textContent = "繰り返し練習して基礎を固めましょう。";
          npUiSound('close');
        }
      });

      const key = getHighscoreKey();
      const prevBest = localStorage.getItem(key);
      const newRecordBadge = document.getElementById('new-record-badge');

      if (prevBest === null || accRate > parseInt(prevBest, 10)) {
        localStorage.setItem(key, accRate);
        newRecordBadge.classList.remove('hidden');
        npTone(1318.51,.18,.016,.12); npTone(1760,.24,.014,.22);
      } else {
        newRecordBadge.classList.add('hidden');
      }

      let conditionMode = 'all';
      if (currentSubject.id === 'constitution') conditionMode = currentConstitutionMode;
      else if (currentSubject.id === 'biochemistry' || currentSubject.hasBiochemistryFormats) conditionMode = `biochemistry_${currentBiochemistryFormat}`;
      else if (currentSubject.id === 'physiology' || currentSubject.hasPhysiologyModes) conditionMode = currentPhysiologyMode;
      else if (currentSubject.id === 'anatomy' || currentSubject.hasAnatomyModes) conditionMode = currentAnatomyMode;
      else if (currentSubject.id === 'public_health' || currentSubject.hasPublicHealthModes) conditionMode = currentPublicHealthMode;
      else if (currentSubject.id === 'public_health_nursing' || currentSubject.hasPHNModes) conditionMode = currentPHNMode;
      else if (currentSubject.id === 'pharmacology') conditionMode = currentPharmacologyMode;
      else if (currentSubject.id === 'nursing_method_3') conditionMode = currentNursingMethod3Mode;
      else if (currentSubject.id === 'pathology') conditionMode = `${currentPathologyMode}_r${currentPathologyRound || 'all'}`;
      const historyModeKey = currentSemester ? `${conditionMode}_${currentSemester}` : conditionMode;
      loadQuizPeerStatistics({
        mode: conditionMode,
        modeName: getCurrentStudyModeName(),
        round: getCurrentStudyRoundLabel(),
        score,
        total
      });
      const historyKey = `history_accuracy_${currentSubject.id}_${historyModeKey}`;
      const history = readStoredArray(historyKey);
      history.push(accRate);
      if (history.length > 20) history.shift();
      localStorage.setItem(historyKey, JSON.stringify(history));

      const now = new Date();
      const dailyHistoryKey = `history_accuracy_daily_${currentSubject.id}_${historyModeKey}`;
      const dailyHistory = readStoredArray(dailyHistoryKey);
      dailyHistory.push({ date: `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`, accuracy: accRate });
      if (dailyHistory.length > 100) dailyHistory.shift();
      localStorage.setItem(dailyHistoryKey, JSON.stringify(dailyHistory));

      const durationSeconds = studySessionStartedAt ? Math.max(0, Math.round((Date.now() - studySessionStartedAt) / 1000)) : 0;
      studySessionStartedAt = 0;
      evoRecordStudyCompletion(now, { score, total, accRate, durationSeconds });

      const attemptKey = getAttemptHistoryKey();
      const attemptHistory = readStoredArray(attemptKey);
      
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      attemptHistory.unshift({
        score: score,
        total: total,
        accRate: accRate,
        timestamp: dateStr
      });

      if (attemptHistory.length > 10) {
        attemptHistory.pop();
      }
      localStorage.setItem(attemptKey, JSON.stringify(attemptHistory));

      const historyListContainer = document.getElementById('quiz-attempt-history-list');
      if (historyListContainer) {
        historyListContainer.innerHTML = attemptHistory.map((item, idx) => `
          <div class="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between text-xs">
            <div class="flex items-center gap-2">
              <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400">#${attemptHistory.length - idx}</span>
              <span class="text-slate-400 text-[11px] font-mono">${item.timestamp}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-slate-300 font-mono">${item.score} / ${item.total}問正解</span>
              <span class="font-bold font-mono ${item.accRate >= 80 ? 'text-emerald-400' : (item.accRate >= 60 ? 'text-amber-400' : 'text-rose-400')}">${item.accRate}%</span>
            </div>
          </div>
        `).join('');
      }
    }

// =========================================================
// Nurse＋ 過去問ダウンロード
// 一覧は全科目共通。PDF本体・メタデータはサーバーAPI経由で取得。
// =========================================================
let nursePastExamItems = [];
let nursePastExamReturnScreenId = '';
let nursePastExamReturnScrollY = 0;
let nursePastExamPreviewParent = null;
let nursePastExamPreviewNextSibling = null;

function escapePastExamHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getPastExamApiBase() {
  return NURSE_LINE_API_BASE_URL.replace(/\/$/, '');
}

let pastExamAuthToken = sessionStorage.getItem('nurse_past_exam_token') || '';
let pastExamAuthExpiresAt = Number(sessionStorage.getItem('nurse_past_exam_expires_at') || 0);

function showPastExamStudentNumberDialog(errorMessage = '') {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.id = 'np-past-exam-auth-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:100500;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.42);';
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'np-past-exam-auth-title');
    dialog.style.cssText = 'box-sizing:border-box;width:min(100%,340px);padding:22px 20px 16px;border-radius:12px;background:#fff;color:#202124;box-shadow:0 8px 28px rgba(0,0,0,.24);font-family:Arial,sans-serif;';
    const title = document.createElement('div');
    title.id = 'np-past-exam-auth-title';
    title.textContent = '学籍番号を入力してください。';
    title.style.cssText = 'font-size:16px;line-height:1.5;margin-bottom:6px;color:#202124;';
    const hint = document.createElement('div');
    hint.textContent = '7桁で入力してください。';
    hint.style.cssText = 'font-size:12px;line-height:1.5;margin-bottom:12px;color:#5f6368;';
    const input = document.createElement('input');
    input.type = 'password';
    input.inputMode = 'numeric';
    input.pattern = '[0-9]*';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', '学籍番号');
    input.setAttribute('maxlength', '7');
    input.addEventListener('input', () => {
      input.value = input.value.replace(/[^0-9]/g, '');
    });
    input.style.cssText = 'box-sizing:border-box;width:100%;height:38px;padding:6px 8px;border:0;border-bottom:2px solid #777;border-radius:0;background:transparent;color:#202124;font-size:16px;outline:none;';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;margin-top:22px;';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'キャンセル';
    cancel.style.cssText = 'min-width:76px;padding:9px 12px;border:0;border-radius:6px;background:transparent;color:#5f6368;font-size:14px;font-weight:600;';
    const submit = document.createElement('button');
    submit.type = 'button';
    submit.textContent = 'OK';
    submit.style.cssText = 'min-width:56px;padding:9px 14px;border:0;border-radius:6px;background:#1a73e8;color:#fff;font-size:14px;font-weight:600;';
    actions.append(cancel, submit);
    let validationError = null;
    if (errorMessage) {
      validationError = document.createElement('div');
      validationError.textContent = errorMessage;
      validationError.style.cssText = 'margin-top:12px;color:#d93025;font-size:13px;line-height:1.4;';
    }
    dialog.append(title, hint, input);
    if (validationError) dialog.appendChild(validationError);
    dialog.appendChild(actions);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    let finished = false;
    const finish = (value) => {
      if (finished) return;
      finished = true;
      overlay.remove();
      resolve(value);
    };
    const submitValue = () => {
      if (input.value.length !== 7) {
        if (!validationError) {
          validationError = document.createElement('div');
          validationError.style.cssText = 'margin-top:12px;color:#d93025;font-size:13px;line-height:1.4;';
          dialog.insertBefore(validationError, actions);
        }
        validationError.textContent = '7桁で入力してください。';
        input.focus();
        return;
      }
      finish(input.value);
    };
    cancel.addEventListener('click', () => finish(null));
    submit.addEventListener('click', submitValue);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); submitValue(); }
      if (event.key === 'Escape') { event.preventDefault(); finish(null); }
    });
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) finish(null);
    });
    requestAnimationFrame(() => input.focus());
  });
}

async function ensurePastExamAuthenticated() {
  if (pastExamAuthToken && pastExamAuthExpiresAt > Date.now() + 30000) return pastExamAuthToken;
  pastExamAuthToken = '';
  pastExamAuthExpiresAt = 0;
  sessionStorage.removeItem('nurse_past_exam_token');
  sessionStorage.removeItem('nurse_past_exam_expires_at');

  let errorMessage = '';
  while (true) {
    const studentNumber = await showPastExamStudentNumberDialog(errorMessage);
    if (studentNumber === null) {
      const cancelError = new Error('認証をキャンセルしました。');
      cancelError.code = 'PAST_EXAM_AUTH_CANCELLED';
      throw cancelError;
    }
    const response = await fetch(getPastExamApiBase() + '/api/past-exams/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentNumber: studentNumber.trim(), visitorId: myPlayerId }),
      cache: 'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.success && data.token) {
      pastExamAuthToken = data.token;
      pastExamAuthExpiresAt = Number(data.expiresAt) || (Date.now() + 8 * 60 * 60 * 1000);
      sessionStorage.setItem('nurse_past_exam_token', pastExamAuthToken);
      sessionStorage.setItem('nurse_past_exam_expires_at', String(pastExamAuthExpiresAt));
      return pastExamAuthToken;
    }
    if (response.status === 401) {
      errorMessage = '学籍番号が間違えています。もう一度入力してください。';
      continue;
    }
    throw new Error(data.message || '認証を利用できません。時間をおいて再度お試しください。');
  }
}
async function fetchPastExamFile(id, download) {
  const token = await ensurePastExamAuthenticated();
  const url = getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(id) + '/file' + (download ? '?download=1' : '');
  const response = await fetch(url, { method: 'GET', headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
  if (response.status === 401) {
    pastExamAuthToken = '';
    pastExamAuthExpiresAt = 0;
    sessionStorage.removeItem('nurse_past_exam_token');
    sessionStorage.removeItem('nurse_past_exam_expires_at');
    throw new Error('認証の有効期限が切れました。もう一度お試しください。');
  }
  if (!response.ok) throw new Error('PDFを取得できませんでした。');
  const disposition = response.headers.get('Content-Disposition') || '';
  const encodedFilename = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  let filename = '';
  if (encodedFilename) {
    try { filename = decodeURIComponent(encodedFilename.replace(/^"|"$/g, '')); } catch (_) {}
  }
  if (!filename) filename = disposition.match(/filename="([^"]+)"/i)?.[1] || '';
  return { blob: await response.blob(), filename };
}

async function downloadPastExam(id) {
  const item = nursePastExamItems.find(row => row.id === id);
  if (!item) return;
  if (item.showTeacherWarning && !window.confirm('現在の担当教員と異なります。閲覧しますか？')) return;
  try {
    const file = await fetchPastExamFile(id, true);
    const objectUrl = URL.createObjectURL(file.blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    const downloadTitle = String(item?.title || '過去問').trim().replace(/[\\/:*?"<>|]/g, '_').replace(/\.pdf$/i, '');
    anchor.download = file.filename || ((downloadTitle || '過去問') + '.pdf');
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  } catch (error) {
    if (error.code !== 'PAST_EXAM_AUTH_CANCELLED') {
      alert(error.message || 'ダウンロードできませんでした。');
    }
  }
}

async function fetchPastExamList() {
  const token = await ensurePastExamAuthenticated();
  const response = await fetch(getPastExamApiBase() + '/api/past-exams', {
    method: 'GET', cache: 'no-store', headers: { Authorization: 'Bearer ' + token }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) throw new Error(data.message || '過去問一覧を取得できませんでした。');
  nursePastExamItems = Array.isArray(data.items) ? data.items : [];
  return nursePastExamItems;
}

function openPastExamsScreen() {
  const currentScreen = Array.from(document.querySelectorAll('[id^="screen-"]'))
    .find(element => !element.classList.contains('hidden') && getComputedStyle(element).display !== 'none');
  nursePastExamReturnScreenId = currentScreen?.id || '';
  nursePastExamReturnScrollY = window.scrollY || 0;
  hideAllScreens();
  closeAdminModal();
  const screen = document.getElementById('screen-past-exams');
  if (screen) screen.classList.remove('hidden');
  const search = document.getElementById('past-exam-search');
  if (search) search.value = '';
  closePastExamPreview();
  loadPastExamList();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function closePastExamsScreen() {
  closePastExamPreview();
  hideAllScreens();
  const returnScreen = document.getElementById(nursePastExamReturnScreenId);
  if (returnScreen) {
    returnScreen.classList.remove('hidden');
    window.scrollTo({ top: nursePastExamReturnScrollY || 0, behavior: 'auto' });
  } else if (typeof window.showDashboard === 'function') {
    window.showDashboard();
  }
}

async function loadPastExamList() {
  const list = document.getElementById('past-exam-list');
  const count = document.getElementById('past-exam-count');
  if (!list) return;
  list.innerHTML = '<div class="text-center py-10 text-xs text-slate-500">過去問を読み込んでいます...</div>';
  if (count) count.textContent = '読み込み中...';
  try {
    await fetchPastExamList();
    renderPastExamList();
  } catch (error) {
    if (error.code === 'PAST_EXAM_AUTH_CANCELLED') {
      hideAllScreens();
      const returnScreen = document.getElementById(nursePastExamReturnScreenId);
      if (returnScreen) {
        returnScreen.classList.remove('hidden');
        window.scrollTo({ top: nursePastExamReturnScrollY, behavior: 'auto' });
      }
      return;
    }
    list.innerHTML = '<div class="rounded-xl border border-rose-500/20 bg-rose-950/20 p-4 text-center text-xs text-rose-300">' + escapePastExamHtml(error.message) + '</div>';
    if (count) count.textContent = '取得できません';
  }
}

function renderPastExamList() {
  const list = document.getElementById('past-exam-list');
  const count = document.getElementById('past-exam-count');
  if (!list) return;
  const query = (document.getElementById('past-exam-search')?.value || '').trim().toLocaleLowerCase();
  const filtered = nursePastExamItems.filter(item =>
    [item.title, item.subject, item.year, item.semester].join(' ').toLocaleLowerCase().includes(query)
  );
  if (count) count.textContent = '新しい順';
  if (!filtered.length) {
    list.innerHTML = '<div class="rounded-xl border border-slate-200 bg-white p-7 text-center text-sm text-slate-500">' +
      (nursePastExamItems.length ? '検索条件に一致する過去問はありません。' : '過去問はまだ登録されていません。') +
      '</div>';
    return;
  }
  list.innerHTML = filtered.map(item => {
    const id = escapePastExamHtml(item.id);
    const title = escapePastExamHtml(item.title);
    const subject = escapePastExamHtml(item.subject);
    const period = escapePastExamHtml([item.year, item.semester].filter(Boolean).join(' ・ '));
    const fileUrl = getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(item.id) + '/file';
    return `<article class="w-full min-w-0 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div class="flex w-full min-w-0 items-center gap-2.5 px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5">
        <button type="button" data-exam-id="${id}" onclick="previewPastExam(this.dataset.examId)" aria-label="${title}を開く" class="!bg-transparent !border-0 !shadow-none appearance-none min-w-0 flex-1 flex items-center gap-2.5 p-0 m-0 text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400">
          <svg class="w-10 h-12 sm:w-12 sm:h-14 shrink-0 text-[#a21f20]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 2h8l6 6v13a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.8V9h5.2"/></svg>
          <span class="min-w-0 flex-1 block">
            <span class="block text-sm sm:text-lg font-bold text-slate-950 leading-snug break-words">${title}</span>
            <span class="block mt-0.5 text-xs sm:text-sm text-[#95869f] leading-snug break-words">${subject}${period ? ' ・ ' + period : ''} ・ PDF</span>
          </span>
        </button>
        <button type="button" data-exam-id="${id}" onclick="downloadPastExam(this.dataset.examId)" aria-label="${title}をダウンロード" class="w-9 h-9 sm:w-10 sm:h-10 shrink-0 inline-flex items-center justify-center rounded-full text-[#95869f] hover:bg-violet-50 hover:text-[#786687] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400">
          <svg class="w-6 h-6 sm:w-7 sm:h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>
        </button>
      </div>
    </article>`;
  }).join('');
}

function filterPastExams() {
  renderPastExamList();
}

// ダウンロード履歴は認証済みPDF取得API側で暗号化して記録する。
function recordPastExamDownload() {}

let nursePastExamViewingWindow = null;
let nursePastExamViewingItem = null;
let nursePastExamViewingStartedAt = 0;

async function previewPastExam(id) {
  const item = nursePastExamItems.find(row => row.id === id);
  if (!item) return;
  if (item.showTeacherWarning && !window.confirm('現在の担当教員と異なります。閲覧しますか？')) return;
  const opened = window.open('about:blank', '_blank');
  try {
    const token = await ensurePastExamAuthenticated();
    const response = await fetch(getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(id) + '/view-ticket', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.ticket) throw new Error(data.message || 'PDFを開けませんでした。');
    const previewTitle = String(item.title || '過去問').trim().replace(/[\\/:*?"<>|\r\n]/g, '_').replace(/\.pdf$/i, '') || '過去問';
    const url = getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(id) + '/file/' + encodeURIComponent(previewTitle + '.pdf') + '?ticket=' + encodeURIComponent(data.ticket);
    if (opened) {
      opened.location.replace(url);
      nursePastExamViewingWindow = opened;
      nursePastExamViewingItem = { subject: String(item.subject || '') };
      nursePastExamViewingStartedAt = Date.now();
      if (typeof window.sendPresenceStudyProgress === 'function') {
        window.sendPresenceStudyProgress({
          status: 'studying',
          activityName: '過去問閲覧中',
          subjectName: String(item.subject || '過去問'),
          modeName: 'PDF閲覧',
          roundName: ''
        });
      }
    } else {
      window.location.href = url;
    }
  } catch (error) {
    if (opened) opened.close();
    if (nursePastExamViewingWindow === opened) {
      nursePastExamViewingWindow = null;
      nursePastExamViewingItem = null;
      nursePastExamViewingStartedAt = 0;
    }
    if (error.code !== 'PAST_EXAM_AUTH_CANCELLED') {
      alert(error.message || 'PDFを開けませんでした。');
    }
  }
}

function closePastExamPreview() {
  const panel = document.getElementById('past-exam-preview');
  const frame = document.getElementById('past-exam-preview-frame');
  if (frame) frame.src = 'about:blank';
  if (panel) {
    panel.classList.add('hidden');
    panel.style.display = 'none';
    if (nursePastExamPreviewParent) {
      nursePastExamPreviewParent.insertBefore(panel, nursePastExamPreviewNextSibling);
      nursePastExamPreviewParent = null;
      nursePastExamPreviewNextSibling = null;
    }
  }
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}

function getPastExamAdminHeaders() {
  const token = sessionStorage.getItem('nurse_line_admin_session');
  if (!token) throw new Error('管理者認証の有効期限が切れています。再度ログインしてください。');
  return { Authorization: 'Bearer ' + token };
}

async function loadPastExamAdminList() {
  const container = document.getElementById('admin-past-exam-list');
  if (!container) return;
  container.innerHTML = '<div class="text-[10px] text-slate-500 text-center py-2">読み込み中...</div>';
  try {
    const response = await fetch(getPastExamApiBase() + '/api/admin/past-exams', {
      method: 'GET', cache: 'no-store', headers: getPastExamAdminHeaders()
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.message || '過去問一覧を取得できませんでした。');
    nursePastExamItems = Array.isArray(data.items) ? data.items : [];
    if (!nursePastExamItems.length) {
      container.innerHTML = '<div class="text-[10px] text-slate-500 text-center py-3">登録済みの過去問はありません。</div>';
      return;
    }
    container.innerHTML = nursePastExamItems.map(item => {
      const id = escapePastExamHtml(item.id);
      const title = escapePastExamHtml(item.title);
      const detail = escapePastExamHtml([item.subject, item.year, item.semester].filter(Boolean).join(' ・ '));
      const statusLabel = item.status === 'scheduled' ? '予約中' : item.status === 'publishing' ? '公開処理中' : '公開済み';
      const statusDetail = item.status === 'scheduled' && item.scheduledAt
        ? '公開予定：' + escapePastExamHtml(new Date(item.scheduledAt).toLocaleString('ja-JP'))
        : statusLabel;
      return '<div class="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2">' +
        '<div class="flex items-center justify-between gap-2"><div class="text-xs font-medium text-slate-100 break-words">' + title + '</div><span class="shrink-0 rounded-full px-2 py-1 text-[9px] ' + (item.status === 'scheduled' ? 'bg-cyan-950/60 text-cyan-200 border border-cyan-800/50' : item.status === 'publishing' ? 'bg-amber-950/60 text-amber-200 border border-amber-800/50' : 'bg-emerald-950/50 text-emerald-200 border border-emerald-800/40') + '">' + statusLabel + '</span></div>' +
        '<div class="text-[10px] text-slate-500">' + detail + '</div>' +
        '<div class="text-[10px] text-cyan-200">' + statusDetail + '</div>' +
        '<div class="flex flex-wrap gap-2">' +
          '<button type="button" onclick="editPastExam(\'' + id + '\')" class="px-2.5 py-1.5 rounded-md bg-slate-800 text-slate-300 text-[10px]">情報編集</button>' +
          '<button type="button" onclick="replacePastExamPdf(\'' + id + '\')" class="px-2.5 py-1.5 rounded-md bg-violet-900/40 border border-violet-700/40 text-violet-200 text-[10px]">PDF差し替え</button>' +
          '<button type="button" onclick="deletePastExam(\'' + id + '\')" class="px-2.5 py-1.5 rounded-md bg-rose-950/40 border border-rose-800/40 text-rose-300 text-[10px]">削除</button>' +
        '</div></div>';
    }).join('');
  } catch (error) {
    container.innerHTML = '<div class="text-[10px] text-rose-300 text-center py-2">' + escapePastExamHtml(error.message) + '</div>';
  }
}

async function uploadPastExam() {
  const title = document.getElementById('past-exam-title')?.value.trim() || '';
  const subject = document.getElementById('past-exam-subject')?.value.trim() || '';
  const year = document.getElementById('past-exam-year')?.value.trim() || '';
  const semester = document.getElementById('past-exam-semester')?.value.trim() || '';
  const scheduledAtInput = document.getElementById('past-exam-scheduled-at');
  const scheduledAtValue = scheduledAtInput?.value || '';
  const scheduledAt = scheduledAtValue ? new Date(scheduledAtValue) : null;
  const fileInput = document.getElementById('past-exam-file');
  const file = fileInput?.files?.[0];
  const status = document.getElementById('past-exam-admin-status');
  const button = document.getElementById('past-exam-upload-btn');
  if (!title || !subject || !year || !semester || !file) {
    if (status) status.textContent = 'タイトル・科目・年度・学期・PDFをすべて指定してください。';
    return;
  }
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    if (status) status.textContent = 'PDFファイルを選択してください。';
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    if (status) status.textContent = 'PDFは20MB以下にしてください。';
    return;
  }
  if (scheduledAtValue && (!scheduledAt || !Number.isFinite(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now())) {
    if (status) status.textContent = '公開予約日時は現在より後の日時を指定してください。';
    return;
  }
  if (button) { button.disabled = true; button.textContent = scheduledAt ? '予約登録中...' : '登録中...'; }
  if (status) status.textContent = scheduledAt ? 'PDFを保存し、公開予約を登録しています...' : 'PDFを保存しています...';
  try {
    const headers = getPastExamAdminHeaders();
    headers['Content-Type'] = 'application/pdf';
    if (scheduledAt) headers['X-Scheduled-At'] = scheduledAt.toISOString();
    headers['X-Exam-Title'] = encodeURIComponent(title);
    headers['X-Exam-Subject'] = encodeURIComponent(subject);
    headers['X-Exam-Year'] = encodeURIComponent(year);
    headers['X-Exam-Semester'] = encodeURIComponent(semester);
    headers['X-Show-Teacher-Warning'] = document.getElementById('past-exam-show-teacher-warning')?.checked ? 'true' : 'false';
    const response = await fetch(getPastExamApiBase() + '/api/past-exams', { method: 'POST', headers, body: file });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.message || 'PDFの登録に失敗しました。');
    ['past-exam-title','past-exam-subject','past-exam-year','past-exam-semester','past-exam-scheduled-at'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    const warningCheckbox = document.getElementById('past-exam-show-teacher-warning');
    if (warningCheckbox) warningCheckbox.checked = false;
    if (fileInput) fileInput.value = '';
    if (status) status.textContent = scheduledAt
      ? '公開予約を登録しました。指定日時に公開し、LINE通知を送信します。'
      : '登録しました。利用者の一覧にも反映され、LINE通知を送信しました。';
    await loadPastExamAdminList();
  } catch (error) {
    if (status) status.textContent = error.message;
  } finally {
    if (button) { button.disabled = false; button.textContent = '＋ PDFを登録する'; }
  }
}

async function editPastExam(id) {
  const item = nursePastExamItems.find(row => row.id === id);
  if (!item) return;
  const title = prompt('過去問タイトル', item.title || '');
  if (title === null) return;
  const subject = prompt('科目名', item.subject || '');
  if (subject === null) return;
  const year = prompt('年度', item.year || '');
  if (year === null) return;
  const semester = prompt('学期', item.semester || '');
  if (semester === null) return;

  const previous = document.getElementById('nurse-plus-past-exam-warning-setting');
  if (previous) previous.remove();
  const overlay = document.createElement('div');
  overlay.id = 'nurse-plus-past-exam-warning-setting';
  overlay.className = 'fixed inset-0 z-[99990] flex items-center justify-center bg-slate-950/80 p-4';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  const panel = document.createElement('div');
  panel.className = 'w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-4';
  const label = document.createElement('label');
  label.className = 'flex items-center gap-2 text-sm text-slate-200';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'accent-amber-500';
  checkbox.checked = item.showTeacherWarning === true;
  label.append(checkbox, document.createTextNode('選択時に担当教員の注意を表示する'));
  const actions = document.createElement('div');
  actions.className = 'flex justify-end gap-2';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs';
  cancel.textContent = 'キャンセル';
  cancel.addEventListener('click', () => overlay.remove());
  const save = document.createElement('button');
  save.type = 'button';
  save.className = 'px-3 py-2 rounded-lg bg-cyan-700 text-white text-xs';
  save.textContent = '保存';
  save.addEventListener('click', async () => {
    save.disabled = true;
    save.textContent = '保存中...';
    try {
      const headers = getPastExamAdminHeaders();
      headers['Content-Type'] = 'application/json';
      const response = await fetch(getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(id), {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          title: title.trim(),
          subject: subject.trim(),
          year: year.trim(),
          semester: semester.trim(),
          showTeacherWarning: checkbox.checked
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.message || '情報を更新できませんでした。');
      overlay.remove();
      await loadPastExamAdminList();
    } catch (error) {
      alert(error.message);
      save.disabled = false;
      save.textContent = '保存';
    }
  });
  actions.append(cancel, save);
  panel.append(label, actions);
  overlay.addEventListener('click', event => {
    if (event.target === overlay) overlay.remove();
  });
  overlay.appendChild(panel);
  document.body.appendChild(overlay);
}
function replacePastExamPdf(id) {
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = 'application/pdf,.pdf';
  picker.onchange = async () => {
    const file = picker.files?.[0];
    if (!file) return;
    if ((file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) || file.size > 20 * 1024 * 1024) {
      alert('20MB以下のPDFファイルを選択してください。');
      return;
    }
    if (!confirm('この過去問のPDFを差し替えますか？')) return;
    try {
      const headers = getPastExamAdminHeaders();
      headers['Content-Type'] = 'application/pdf';
      const response = await fetch(getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(id) + '/file', { method: 'PUT', headers, body: file });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.message || 'PDFの差し替えに失敗しました。');
      await loadPastExamAdminList();
      alert('PDFを差し替えました。');
    } catch (error) { alert(error.message); }
  };
  picker.click();
}

async function deletePastExam(id) {
  const item = nursePastExamItems.find(row => row.id === id);
  if (!item || !confirm('「' + item.title + '」を削除しますか？利用者の一覧からも削除されます。')) return;
  try {
    const headers = getPastExamAdminHeaders();
    const response = await fetch(getPastExamApiBase() + '/api/past-exams/' + encodeURIComponent(id), { method: 'DELETE', headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.message || '削除に失敗しました。');
    await loadPastExamAdminList();
  } catch (error) { alert(error.message); }
}

