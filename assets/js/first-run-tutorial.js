/* Nurse＋ first-use tutorial. Adds an isolated overlay; does not alter existing screens. */
(function () {
  'use strict';
  const STORAGE_KEY = 'nurse_plus_tutorial_seen_v1';
  const slides = [{"title":"Nurse＋へようこそ","lead":"科目ごとの問題演習・暗記カード・自分で作るマイ単語帳で学習できます。","screen":"home","points":["ホームまたは左上のメニューから使いたい機能を選びます。","科目や学期によって利用できる問題形式・モードは異なります。"]},{"title":"科目を選ぶ","lead":"学習したい科目を開き、表示されている学期や問題形式を確認します。","screen":"subjects","points":["科目カードを選ぶと、その科目の学習メニューへ進みます。","星マークは問題データが登録されている目印です。科目内の各モードでも確認してください。"]},{"title":"問題形式・モードを選ぶ","lead":"科目ごとに用意された問題形式から学習内容を選択します。","screen":"modes","points":["選択式・記述式・穴埋め式・小テスト・演習問題など、表示される項目は科目により異なります。","選択したモードの開始画面や案内に従って解答してください。"]},{"title":"問題を解いて復習する","lead":"問題に回答したら、結果や解説を確認して理解を深めます。","screen":"question","points":["画面の指示に従って回答します。回答方法や進み方は問題形式によって異なります。","間違えた問題や迷った問題は、解説を読み返して復習しましょう。"]},{"title":"暗記カード","lead":"登録済みのカードを使って、用語や知識を繰り返し確認できます。","screen":"flashcards","points":["暗記カードの科目を選び、カードの表面で問い・用語を確認します。","カードをめくって裏面の答えを確認します。暗記カードは問題演習とは別の機能です。"]},{"title":"マイ単語帳を使う","lead":"自分専用の単語帳を複数作成し、覚えたい言葉を登録できます。","screen":"vocabulary","points":["左上のメニューから「マイ単語帳」を開き、「新しい単語帳」を作成します。","単語・読み方・意味・メモ・例文・画像・タグ・別名を登録できます。","単語帳ごとにカードデザインや出題形式、出題方向・出題数を設定できます。"]},{"title":"マイ単語帳の学習・習得判定","lead":"選択式・記述式・○×式・組み合わせ式・暗記確認式で学習できます。","screen":"vocabulary","points":["複数の出題形式を選ぶと、形式をミックスして出題できます。","間違えた単語は苦手として自動記録され、苦手単語だけを選んで復習できます。","習得判定設定では連続正解回数を指定できます。学習履歴・累計正答率・学習回数は保存しません。"]},{"title":"マイ単語帳の保存先","lead":"ログイン状態に応じて、単語帳の保存先が切り替わります。","screen":"vocabulary","points":["ログインしていない場合は、この端末に保存されます。","LINEログイン中はアカウントごとに保存されます。"]},{"title":"データ分析","lead":"メニューまたは下部メニューから学習状況を確認できます。","screen":"analytics","points":["データ分析では、対応する問題演習の記録や正答率などを確認できます。","マイ単語帳の学習結果・累計正答率・学習回数を保存する機能ではありません。"]},{"title":"下部メニュー","lead":"下部メニューをオンにすると、画面下部から主要画面へ移動できます。","screen":"bottom","points":["ホーム：学習ホームへ戻ります。","データ分析：対応する学習状況を確認します。","お知らせ：アプリ内のお知らせを確認します。","設定：アプリの設定を開きます。下部メニューがオフの場合も左上メニューから移動できます。"]},{"title":"下部メニューの設定","lead":"設定の「テーマ・外観」から表示を切り替えられます。","screen":"toggle","points":["設定 → 一般 → テーマ・外観を開き、「下部メニュー」をオン／オフにします。","同じ画面でホワイト／ダークのテーマも切り替えられます。"]},{"title":"設定・ヘルプ","lead":"設定からアカウント、表示、通知、プライバシー、データ管理を確認できます。","screen":"settings","points":["アカウント：LINEログイン状態や連携情報を確認します。","一般：テーマ・外観、オーディオ、通知設定、アクセシビリティを設定します。","データ管理：この端末の学習記録やキャッシュを管理します。","ヘルプ・サポート／アプリ情報から説明をいつでも確認できます。"]},{"title":"いつでも見返せます","lead":"操作に迷ったら、左上のメニューからチュートリアルを開いてください。","screen":"menu","points":["チュートリアルは初回起動後だけでなく、必要なときにいつでも開けます。","利用できる科目・問題形式はアプリ内に表示される最新の内容をご確認ください。"]}];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function mockVisual(type) {
    const frame = (content, label='Nurse＋') => '<div class="npt-screen"><div class="npt-screen-head"><span class="npt-logo">＋</span><b>'+label+'</b><span class="npt-dots">•••</span></div>'+content+'</div>';
    if(type==='home'||type==='subjects') return frame('<div class="npt-mini-title">学習ホーム</div><div class="npt-card-grid"><div class="npt-subject">基礎看護学<span>科目</span></div><div class="npt-subject">人体の構造と機能<span>科目</span></div><div class="npt-subject">公衆衛生看護学概論<span>科目</span></div><div class="npt-subject">ほかの科目<span>科目</span></div></div><div class="npt-hint">科目カードを選択</div>');
    if(type==='star') return frame('<div class="npt-mini-title">科目カードの例</div><div class="npt-subject npt-wide">問題データがある科目 <span class="npt-star">★</span><small>星は問題データの目印</small></div><div class="npt-subject npt-wide">別の科目 <span class="npt-star npt-muted">★</span><small>星がない場合はモード画面も確認</small></div>');
    if(type==='modes') return frame('<div class="npt-mini-title">科目のモード（例）</div><div class="npt-mode">練習問題 <span>›</span></div><div class="npt-mode">演習問題 <span>›</span></div><div class="npt-mode">利用できる項目は科目により異なります</div>');
    if(type==='flashcards') return frame('<div class="npt-mini-title">暗記カード（説明用イメージ）</div><div class="npt-flashcard"><span>QUESTION / 表面</span><b>用語・問いを確認</b><small>まずは答えを思い出す</small></div><div class="npt-flashcard npt-flashcard-back"><span>ANSWER / 裏面</span><b>答え・説明を確認</b><small>覚えているか振り返る</small></div>');
    if(type==='question') return frame('<div class="npt-mini-title">問題画面（イメージ）</div><div class="npt-question">問題文を読んで、正しい選択肢を選びましょう。</div><div class="npt-option">○　選択肢 A</div><div class="npt-option">○　選択肢 B</div><div class="npt-option">○　選択肢 C</div><div class="npt-hint">回答後は解説を確認</div>');
    if(type==='analytics') return frame('<div class="npt-mini-title">データ分析</div><div class="npt-stat-row"><div class="npt-stat">演習記録</div><div class="npt-stat">正答率</div></div><div class="npt-hint">対応する問題演習の状況を確認</div>');
    if(type==='vocabulary') return frame('<div class="npt-mini-title">マイ単語帳</div><div class="npt-setting-row npt-highlight">単語帳を作成</div><div class="npt-setting-row">単語を登録・編集</div><div class="npt-setting-row">学習設定・カードデザイン</div><div class="npt-setting-row">習得判定・苦手単語</div><div class="npt-hint">端末保存／アカウント保存</div>');
     if(type==='bottom') return '<div class="npt-screen npt-bottom-example"><div class="npt-mini-title">画面下部のメニュー</div><div class="npt-nav"><span>⌂<small>ホーム</small></span><span>▥<small>データ分析</small></span><span>▤<small>お知らせ</small></span><span>⚙<small>設定</small></span></div></div>';
    if(type==='toggle') return frame('<div class="npt-mini-title">テーマ・外観</div><div class="npt-setting-row">ホワイト／ダーク <span>切り替え</span></div><div class="npt-setting-row npt-highlight">下部メニュー <span>オン／オフ</span></div><div class="npt-hint">設定 → 一般 → テーマ・外観</div>');
    if(type==='settings') return frame('<div class="npt-mini-title">設定</div><div class="npt-setting-row">アカウント <span>›</span></div><div class="npt-setting-row">一般 <span>›</span></div><div class="npt-setting-row indent">テーマ・外観</div><div class="npt-setting-row indent">オーディオ</div><div class="npt-setting-row indent">通知設定</div><div class="npt-setting-row indent">アクセシビリティ</div><div class="npt-setting-row">プライバシー <span>›</span></div><div class="npt-setting-row">データ管理 <span>›</span></div>');
    return frame('<div class="npt-mini-title">ナビゲーションメニュー</div><div class="npt-setting-row">学習ホーム</div><div class="npt-setting-row">データ分析</div><div class="npt-setting-row">個人演習（科目一覧）</div><div class="npt-setting-row">早押し対戦（2人マルチ）</div><div class="npt-setting-row npt-highlight">マイ単語帳</div><div class="npt-setting-row">チュートリアル</div><div class="npt-setting-row">設定</div>');
  }

  // Prefer the app's existing DOM for previews instead of drawing a second UI.
  // Clones are inert so tutorial previews cannot trigger app actions.
  function visual(type) {
    const sourceByType = {
      home: '#screen-dashboard',
      subjects: '#screen-subjects',
      star: '#screen-subjects',
      modes: '#screen-phn-mode-select',
      flashcards: '#flashcard-card',
      bottom: '#screen-dashboard-bottom-menu'
    };
    const selector = sourceByType[type];
    if (!selector) return mockVisual(type);
    const source = document.querySelector(selector);
    if (!source || !source.children.length) return mockVisual(type);
    const clone = source.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    clone.querySelectorAll('script, style, iframe, video, audio').forEach(node => node.remove());
    clone.querySelectorAll('*').forEach(node => {
      [...node.attributes].forEach(attr => {
        if (/^on/i.test(attr.name)) node.removeAttribute(attr.name);
      });
      if (node.matches('button, input, select, textarea, a')) {
        node.setAttribute('tabindex', '-1');
        if ('disabled' in node) node.disabled = true;
      }
    });
    clone.classList.remove('hidden');
    clone.style.display = 'block';
    clone.style.maxHeight = 'none';
    clone.style.overflow = 'visible';
    const wrap = document.createElement('div');
    wrap.className = 'npt-live-screen';
    wrap.setAttribute('aria-label', 'Nurse＋実画面のプレビュー');
    wrap.appendChild(clone);
    return '<div class="npt-screen npt-live-frame"><div class="npt-live-label">Nurse＋の画面を使用</div>' + wrap.outerHTML + '</div>';
  }
  function addMenuEntry() {
    const target = document.getElementById('nav-drawer');
    if (!target || document.getElementById('npt-open-from-menu')) return;
    const entry = document.createElement('button');
    entry.id='npt-open-from-menu'; entry.type='button'; entry.className='w-full text-left px-4 py-3 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 text-violet-200 text-xs transition flex items-center gap-3';
    entry.innerHTML='<span class="px-2 py-0.5 rounded bg-violet-500/20 border border-violet-500/40 font-mono text-violet-300 text-[10px] font-bold">GUIDE</span><span class="font-medium">チュートリアル</span>';
    entry.addEventListener('click', function(){ if(typeof closeNavDrawer==='function') closeNavDrawer(); openTutorial(0); });
    const menuList = target.querySelector('.mt-6.space-y-2\\.5');
    if (menuList) menuList.appendChild(entry);
    else target.firstElementChild?.appendChild(entry);
  }
  let current=0, returnFocus=null;
  function render() {
    const modal=document.getElementById('npt-tutorial-modal');
    if(!modal) return;
    const s=slides[current];
    modal.querySelector('.npt-count').textContent=(current+1)+' / '+slides.length;
    modal.querySelector('.npt-progress span').style.width=((current+1)/slides.length*100)+'%';
    modal.querySelector('.npt-title').textContent=s.title;
    modal.querySelector('.npt-lead').textContent=s.lead;
    modal.querySelector('.npt-visual').innerHTML=visual(s.screen);
    modal.querySelector('.npt-points').innerHTML=s.points.map(p=>'<li>'+esc(p)+'</li>').join('');
    modal.querySelector('.npt-prev').disabled=current===0;
    modal.querySelector('.npt-next').textContent=current===slides.length-1?'はじめる':'次へ';
    modal.querySelector('.npt-skip').textContent=current===slides.length-1?'閉じる':'スキップ';
  }
  function closeTutorial(markSeen=true) {
    const modal=document.getElementById('npt-tutorial-modal');
    if(!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('npt-tutorial-open');
    if(markSeen) { try { localStorage.setItem(STORAGE_KEY,'1'); } catch(_){} }
    if(returnFocus && typeof returnFocus.focus==='function') returnFocus.focus();
  }
  function openTutorial(index=0) {
    addMenuEntry();
    const modal=document.getElementById('npt-tutorial-modal');
    if(!modal) return;
    returnFocus=document.activeElement;
    current=Math.max(0,Math.min(index,slides.length-1));
    modal.classList.remove('hidden');
    document.body.classList.add('npt-tutorial-open');
    render();
    modal.querySelector('.npt-next').focus();
  }
  function init() {
    if(document.getElementById('npt-tutorial-modal')) return;
    const root=document.createElement('div');
    root.id='npt-tutorial-modal'; root.className='hidden';
    root.innerHTML='<div class="npt-backdrop" data-npt-close></div><section class="npt-dialog" role="dialog" aria-modal="true" aria-labelledby="npt-title"><header class="npt-header"><div><div class="npt-eyebrow">NURSE＋ START GUIDE</div><div class="npt-count" aria-live="polite"></div></div><button class="npt-close" type="button" aria-label="チュートリアルを閉じる">×</button></header><div class="npt-progress"><span></span></div><main class="npt-content"><h2 class="npt-title" id="npt-title"></h2><p class="npt-lead"></p><div class="npt-visual"></div><ul class="npt-points"></ul></main><footer class="npt-footer"><button type="button" class="npt-skip">スキップ</button><div class="npt-actions"><button type="button" class="npt-prev">戻る</button><button type="button" class="npt-next">次へ</button></div></footer></section>';
    document.body.appendChild(root);
    root.querySelector('.npt-close').addEventListener('click',()=>closeTutorial(true));
    root.querySelector('[data-npt-close]').addEventListener('click',()=>closeTutorial(true));
    root.querySelector('.npt-skip').addEventListener('click',()=>closeTutorial(true));
    root.querySelector('.npt-prev').addEventListener('click',()=>{if(current>0){current--;render();}});
    root.querySelector('.npt-next').addEventListener('click',()=>{if(current<slides.length-1){current++;render();}else closeTutorial(true);});
    document.addEventListener('keydown',e=>{if(root.classList.contains('hidden'))return;if(e.key==='Escape')closeTutorial(true);if(e.key==='ArrowRight'&&current<slides.length-1){current++;render();}if(e.key==='ArrowLeft'&&current>0){current--;render();}});
    addMenuEntry();
    // LINE初回ログイン案内とチュートリアルを同時に重ねない。
    // ログイン案内が閉じられた後に、未完了のチュートリアルを表示する。
    const scheduleTutorial = () => {
      const loginNotice = document.getElementById('nurse-line-first-login-modal');
      if (loginNotice) {
        if (root.dataset.nptWaitingForLoginNotice === '1') return;
        root.dataset.nptWaitingForLoginNotice = '1';
        const observer = new MutationObserver(() => {
          if (document.getElementById('nurse-line-first-login-modal')) return;
          observer.disconnect();
          delete root.dataset.nptWaitingForLoginNotice;
          scheduleTutorial();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        return;
      }
      try {
        if (localStorage.getItem(STORAGE_KEY) !== '1') {
          setTimeout(() => {
            if (!document.getElementById('nurse-line-first-login-modal')) openTutorial(0);
            else scheduleTutorial();
          }, 650);
        }
      } catch(_) {
        setTimeout(() => {
          if (!document.getElementById('nurse-line-first-login-modal')) openTutorial(0);
          else scheduleTutorial();
        }, 650);
      }
    };
    scheduleTutorial();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
  window.openNursePlusTutorial=openTutorial;
})();