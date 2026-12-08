/* 平成28年度 秋学期 生理学試験（収録：問1・問3・問4） */
(function () {
  const questions = [
    // 問1：原文の選択式（全11問）
    { q: "問1-1 成人男性の体液量は体重の何％か。", options: ["a. 8", "b. 20", "c. 40", "d. 60"], answer: 3, exp: "成人男性の体液量は体重の約60％です。" },
    { q: "問1-2 ペプシンを含むものはどれか。", options: ["a. 唾液", "b. 胃液", "c. 膵液", "d. 胆汁"], answer: 1, exp: "ペプシンは胃液に含まれるタンパク質分解酵素です。" },
    { q: "問1-3 1日の尿量で正常なのはどれか。", options: ["a. 0.5ℓ", "b. 1.5ℓ", "c. 5.0ℓ", "d. 10ℓ"], answer: 1, exp: "成人の1日尿量は一般に約1〜2Lです。" },
    { q: "問1-4 ステロイドホルモンはどれか。", options: ["a. グルカゴン", "b. エストロゲン", "c. アドレナリン", "d. サイロキシン"], answer: 1, exp: "エストロゲンはステロイドホルモンです。" },
    { q: "問1-5 血糖の調節に関与しないのはどれか。", options: ["a. 甲状腺ホルモン", "b. グルカゴン", "c. 成長ホルモン", "d. オキシトシン"], answer: 3, exp: "オキシトシンは子宮収縮や射乳に関与し、血糖調節を主な作用としません。" },
    { q: "問1-6 インスリンの働きでないのはどれか。", options: ["a. グリコーゲンの合成", "b. 蛋白質の合成", "c. 脂肪から糖への転化", "d. 細胞内への糖の取込み"], answer: 2, exp: "インスリンは糖の取り込みやグリコーゲン・蛋白質合成を促進します。" },
    { q: "問1-7 甲状腺ホルモンについて正しいのはどれか。", options: ["a. ヨードを含む。", "b. 基礎代謝を亢進する。", "c. 寒冷刺激により分泌が抑制される。", "d. 下垂体からの刺激ホルモンにより分泌が促進される。"], answer: 1, exp: "基礎代謝を亢進する作用を選択肢の正答として設定しています。注：a・dも生理学的には正しい記述に該当するため、原試験の単一選択指定と選択肢内容に不整合の可能性があります。", reviewNote: "原試験の正答要確認：a・b・dはいずれも正しい内容。" },
    { q: "問1-8 クリアランス値が糸球体濾過量を表わす物質はどれか。", options: ["a. グルコース", "b. イヌリン", "c. パラアミノ馬尿酸", "d. 尿素"], answer: 1, exp: "イヌリンは糸球体で自由に濾過され、尿細管で再吸収・分泌されないためGFRの指標となります。" },
    { q: "問1-9 糸球体濾過量を増加させるのはどれか。", options: ["a. ボーマンのう内圧の上昇", "b. 糸球体血圧の上昇", "c. 血漿タンパク質の増加", "d. 腎血流量の減少"], answer: 1, exp: "糸球体血圧の上昇は糸球体濾過圧を高め、GFRを増加させます。" },
    { q: "問1-10 コレシストキニンの働きで正しいのはどれか。", options: ["a. 胃液の分泌促進", "b. 胆のうの収縮", "c. Oddi の括約筋の収縮", "d. 膵液の分泌抑制"], answer: 1, exp: "コレシストキニンは胆のうを収縮させ、Oddi括約筋を弛緩させます。" },
    { q: "問1-11 セクレチンの働きで正しいのはどれか。", options: ["a. 膵液の分泌促進", "b. 胃液の分泌促進", "c. 胆のうの収縮", "d. 胃酸の分泌促進"], answer: 0, exp: "セクレチンは膵液（重炭酸イオンに富む）の分泌を促進します。" },

    // 問3：原文の語群選択式（同じ選択肢を繰り返し使用可）
    { q: "問3-1 （　）分泌低下はアジソン病を引き起こす。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 1, exp: "糖質コルチコイドの分泌低下は副腎皮質機能低下症（アジソン病）に関係します。" },
    { q: "問3-2 （　）副腎髄質より分泌される。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 2, exp: "アドレナリンは副腎髄質から分泌されます。" },
    { q: "問3-3 （　）排卵後分泌量が増加し、他の卵胞の成熟を抑制する。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 8, exp: "排卵後は黄体からプロゲステロンが多く分泌されます。" },
    { q: "問3-4 （　）分泌低下はテタニーを引き起こす。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 3, exp: "パラソルモンの分泌低下は低カルシウム血症を招き、テタニーの原因となります。" },
    { q: "問3-5 （　）分泌過剰はクッシング症候群を引き起こす。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 1, exp: "糖質コルチコイドの過剰はクッシング症候群を引き起こします。" },
    { q: "問3-6 （　）分娩時に子宮筋を収縮させる。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 4, exp: "オキシトシンは分娩時の子宮筋収縮を促進します。" },
    { q: "問3-7 （　）幼児期の分泌不足はクレチン病を引き起こす。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 0, exp: "幼児期の甲状腺ホルモン不足は発育・発達に影響します。" },
    { q: "問3-8 （　）分泌過剰はバセドウ病を引き起こす。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 0, exp: "バセドウ病では甲状腺ホルモンが過剰になります。" },
    { q: "問3-9 （　）膵臓のランゲルハンス島 α 細胞より分泌される。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 6, exp: "ランゲルハンス島α細胞はグルカゴンを分泌します。" },
    { q: "問3-10 （　）排卵前に分泌が増加し、子宮内膜を増殖させる。", options: ["a. サイロキシン", "b. 糖質コルチコイド", "c. アドレナリン", "d. パラソルモン", "e. オキシトシン", "f. インスリン", "g. グルカゴン", "h. エストロゲン", "i. プロゲステロン"], answer: 7, exp: "エストロゲンは排卵前に増加し、子宮内膜の増殖を促します。" },

    // 問4：〇／誤りを選択。誤りの場合は正しい語句も入力
    { q: "問4-1）迷走神経（　　　　　）の興奮によって、胃の運動および胃液の分泌が促進する。", answerMode: "truefalse-term", answer: true, correctTerm: "", exp: "正しい記述です。迷走神経は副交感神経として胃の運動・分泌を促進します。" },
    { q: "問4-2）胃の主細胞からは HCl（　　　　　）が分泌される。", answerMode: "truefalse-term", answer: false, correctTerm: "ペプシノゲン", exp: "誤り。胃の主細胞はペプシノゲンを分泌し、HClは壁細胞から分泌されます。" },
    { q: "問4-3）ブドウ糖（　　　　　）、アミノ酸などの栄養物質は近位尿細管で完全に再吸収されるため、通常尿中に出現しない。", answerMode: "truefalse-term", answer: true, correctTerm: "", exp: "正常な状態ではブドウ糖やアミノ酸は近位尿細管でほぼ完全に再吸収されます。" },
    { q: "問4-4）ガストリンは胃液の分泌を抑制（　　　　　　　　）する。", answerMode: "truefalse-term", answer: false, correctTerm: "促進", exp: "誤り。ガストリンは胃液分泌を促進します。" },
    { q: "問4-5）十二指腸に酸性のびじゅうが入ってくるとガストリン（　　　　　　　　　）が分泌される。", answerMode: "truefalse-term", answer: false, correctTerm: "セクレチン", exp: "誤り。十二指腸に酸性の内容物が入るとセクレチンが分泌されます。" },
    { q: "問4-6）アルドステロンの分泌により血漿 Na⁺濃度は低下（　　　　　　　　　）する。", answerMode: "truefalse-term", answer: false, correctTerm: "上昇", exp: "誤り。アルドステロンは腎でのNa⁺再吸収を促進します。" },
    { q: "問4-7）動脈血 pH が 7.20 はアシドーシス（　　　　　）である。", answerMode: "truefalse-term", answer: true, correctTerm: "", exp: "動脈血pH 7.20はアシデミア（アシドーシスの状態）です。" },
    { q: "問4-8）呼吸性アシドーシスは換気量の増加（　　　　　　　　　）で生ずる。", answerMode: "truefalse-term", answer: false, correctTerm: "低下", acceptedTerms: ["低下", "減少", "換気量の低下", "換気量の減少"], exp: "誤り。換気量の低下によりCO₂が貯留し、呼吸性アシドーシスが生じます。" },
    { q: "問4-9）糖尿病では代謝性アシドーシス（　　　　　　　　　）になる。", answerMode: "truefalse-term", answer: true, correctTerm: "", exp: "糖尿病性ケトアシドーシスでは代謝性アシドーシスになります。" },
    { q: "問4-10）代謝水（　　　　　）とは皮膚から蒸発する水分のことである。", answerMode: "truefalse-term", answer: false, correctTerm: "不感蒸泄", exp: "誤り。皮膚などから蒸発する水分は不感蒸泄です。代謝水は栄養素の代謝で生じる水です。" },
    { q: "問4-11）重炭酸塩緩衝系における塩基は CO₂（　　　　　　　　）である。", answerMode: "truefalse-term", answer: false, correctTerm: "HCO₃⁻（重炭酸イオン）", exp: "誤り。重炭酸塩緩衝系の塩基はHCO₃⁻です。" },
    { q: "問4-12）グルコースは能動輸送（　　　　　　　）で小腸壁に吸収される。", answerMode: "truefalse-term", answer: true, correctTerm: "", exp: "グルコースはNa⁺との共輸送（二次性能動輸送）などにより小腸上皮細胞へ取り込まれます。" },
    { q: "問4-13）小腸壁で吸収されたグルコース（　　　　　　　　　）はリンパ管に入り運ばれる。", answerMode: "truefalse-term", answer: false, correctTerm: "毛細血管", exp: "誤り。グルコースは小腸絨毛の毛細血管に入り、門脈を経て肝臓へ運ばれます。" },
    { q: "問4-14）副交感神経の興奮で内肛門括約筋は収縮（　　　　　　　　　）する。", answerMode: "truefalse-term", answer: false, correctTerm: "弛緩", exp: "誤り。排便時には副交感神経の作用で内肛門括約筋が弛緩します。" },
    { q: "問4-15）腎臓の機能的単位をニューロン（　　　　　　　　）という。", answerMode: "truefalse-term", answer: false, correctTerm: "ネフロン", exp: "誤り。腎臓の機能的単位はネフロンです。" },
    { q: "問4-16）同じ年齢、体重ならば、やせ型の方が体液量は少ない（　　　　　　　　　）。", answerMode: "truefalse-term", answer: false, correctTerm: "多い", exp: "誤り。一般に脂肪組織より除脂肪組織の方が水分含有率が高いため、同じ年齢・体重ならやせ型の方が体液量は多くなります。" }
  ];

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  window.getPhysiologyAutumnPastQuestions = function () {
    return shuffle(questions).map(q => {
      if (q.answerMode === "truefalse-term") return { ...q };
      return { ...q, options: q.options ? q.options.slice() : undefined };
    });
  };

  // 問4専用UI：正誤を選び、誤りの場合のみ正しい語句を記述する
  const originalRenderQuestion = window.renderQuestion;
  if (typeof originalRenderQuestion === "function") {
    window.renderQuestion = function () {
      originalRenderQuestion();
      const q = activeQuestions[currentQIndex];
      if (!q || !q.answerMode) return;
      const options = document.getElementById("quiz-options-container");
      const keyboard = document.getElementById("quiz-keyboard-input-container");
      const submit = document.getElementById("quiz-submit-multi-btn");
      if (options) {
        options.classList.remove("hidden");
        options.innerHTML = `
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
        options.querySelectorAll('input[name="physio-tf"]').forEach(el => el.addEventListener("change", () => {
          document.getElementById("physio-correct-term-wrap").classList.toggle("hidden", el.value !== "false" || !el.checked);
        }));
      }
      if (keyboard) keyboard.classList.add("hidden");
      if (submit) submit.classList.add("hidden");
    };
  }

  window.submitPhysiologyTrueFalseTerm = function () {
    if (isAnswered) return;
    const q = activeQuestions[currentQIndex];
    const selected = document.querySelector('input[name="physio-tf"]:checked');
    if (!q || !selected) { alert("正しい・誤りを選択してください。"); return; }
    const term = document.getElementById("physio-correct-term")?.value.trim() || "";
    if (selected.value === "false" && !term) { alert("正しい語句を入力してください。"); return; }
    if (selected.value === "true" && q.answer === false) {
      // 誤りなのに〇を選んだ場合も不正解として採点
    }
    stopQuizTimer();
    window.evaluatePhysiologyTrueFalseTerm(selected.value === "true", term, false);
  };

  window.evaluatePhysiologyTrueFalseTerm = function (selectedTrue, term, isTimeout) {
    const q = activeQuestions[currentQIndex];
    if (!q) return;
    isAnswered = true;
    const normalize = value => String(value || "").normalize("NFKC").toLowerCase().replace(/[\s　]/g, "").replace(/[。．、，]/g, "");
    const correct = !isTimeout && (selectedTrue === q.answer) &&
      (q.answer === true || [q.correctTerm, ...(q.acceptedTerms || [])].some(target => normalize(term) === normalize(target)));
    saveWeakQuestionResult(q, correct);
    if (correct) score++;
    const box = document.getElementById("quiz-feedback-box");
    const title = document.getElementById("quiz-feedback-title");
    const desc = document.getElementById("quiz-feedback-desc");
    box.className = correct
      ? "p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-200 text-xs leading-relaxed space-y-2 block"
      : "p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-200 text-xs leading-relaxed space-y-2 block";
    title.textContent = correct ? "✓ 正解！" : (isTimeout ? "⌛ 時間切れ..." : "✕ 不正解...");
    desc.textContent = (q.answer ? "正解：〇" : "正解：✕／正しい語句：" + q.correctTerm) + "。 " + (q.exp || "");
    document.querySelectorAll('input[name="physio-tf"], #physio-correct-term').forEach(el => el.disabled = true);
    document.getElementById("quiz-score-live").textContent = "正解: " + score;
    document.getElementById("quiz-next-btn").textContent =
      (currentQIndex + 1 >= activeQuestions.length) ? "結果を見る →" : "次へ進む →";
  };

  const originalTimeout = window.handleTimeout;
  if (typeof originalTimeout === "function") {
    window.handleTimeout = function () {
      const q = activeQuestions[currentQIndex];
      if (q && q.answerMode === "truefalse-term") {
        window.evaluatePhysiologyTrueFalseTerm(false, "", true);
        return;
      }
      originalTimeout();
    };
  }
})();
