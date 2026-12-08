/* 平成28年度 秋学期 生理学試験：長文問題の分割追加
 * 既存の過去問データは変更せず、このファイルから追加分だけを合流する。
 */
(function () {
  const addedQuestions = [
    // 問5：膵液と消化酵素（空欄ごとに分割）
    { q: "問5-分割1 膵液に含まれ、炭水化物を分解する酵素には（　　　）がある。", enableKeyboard: true, answer: "アミラーゼ", exp: "膵液に含まれる炭水化物分解酵素はアミラーゼです。" },
    { q: "問5-分割2 アミラーゼは（　　　）を麦芽糖にまで分解する。", enableKeyboard: true, answer: "でんぷん", exp: "アミラーゼはでんぷんを分解します。" },
    { q: "問5-分割3 麦芽糖は小腸絨毛壁にある（　　　）によって分解される。", enableKeyboard: true, answer: "マルターゼ", exp: "麦芽糖は小腸絨毛壁にあるマルターゼによって分解されます。" },
    { q: "問5-分割4 マルターゼによって麦芽糖は（　　　）まで分解され吸収される。", enableKeyboard: true, answer: "グルコース", exp: "麦芽糖はグルコースに分解されます。" },
    { q: "問5-分割5 脂肪を分解する酵素は（　　　）という。", enableKeyboard: true, answer: "リパーゼ", exp: "脂肪を分解する酵素はリパーゼです。" },
    { q: "問5-分割6 リパーゼは脂肪を分解して（　　　）とグリセリンにする。", enableKeyboard: true, answer: "脂肪酸", exp: "原問題の語群では脂肪酸とグリセリンが対応します。" },
    { q: "問5-分割7 リパーゼは脂肪を分解して脂肪酸と（　　　）にする。", enableKeyboard: true, answer: "グリセリン", exp: "原問題の語群では脂肪酸とグリセリンが対応します。" },
    { q: "問5-分割8 脂肪の分解作用は胆汁中にある（　　　）で促進される。", enableKeyboard: true, answer: "胆汁酸塩", exp: "原問題の語群では胆汁酸塩が該当します。" },
    { q: "問5-分割9 （　　　）を分解する酵素は3種ある。", enableKeyboard: true, answer: "タンパク質", exp: "原問題ではタンパク質を分解する酵素について問われています。" },
    { q: "問5-分割10 エンテロキナーゼによって、まず（　　　）が作られる。", enableKeyboard: true, answer: "トリプシン", exp: "エンテロキナーゼはトリプシノーゲンをトリプシンに活性化します。" },
    { q: "問5-分割11 トリプシンは他の前駆物質に作用し、（　　　）を作る。", enableKeyboard: true, answer: "キモトリプシン", exp: "トリプシンは他の膵酵素前駆物質の活性化に関与します。" },
    { q: "問5-分割12 トリプシンは他の前駆物質に作用し、（　　　）を作る。", enableKeyboard: true, answer: "カルボキシペプチターゼ", exp: "原問題の語群にあるもう一つの酵素はカルボキシペプチターゼです。" },

    // 問8：飲水量と尿量の調節（空欄ごとに分割。選択肢のカッコは選択式）
    { q: "問8-分割1 飲水量が少なくなると血漿量が（増加、減少）する。", options: ["増加", "減少"], answers: [1], exp: "飲水量が少なくなると血漿量は減少します。" },
    { q: "問8-分割2 飲水量が少なくなると浸透圧濃度が（上昇、低下）する。", options: ["上昇", "低下"], answers: [0], exp: "飲水量が少なくなると血漿浸透圧濃度は上昇します。" },
    { q: "問8-分割3 下垂体後葉からの（　　　）分泌は、血漿浸透圧濃度に比例する。", enableKeyboard: true, answer: "バソプレシン", exp: "下垂体後葉からバソプレシン（抗利尿ホルモン）が分泌されます。" },
    { q: "問8-分割4 血漿の浸透圧濃度の変化を感受する部位は、脳の（大脳皮質、視床下部、延髄）である。", options: ["大脳皮質", "視床下部", "延髄"], answers: [1], exp: "浸透圧の変化を感受する受容器は視床下部にあります。" },
    { q: "問8-分割5 血漿の浸透圧濃度の変化を感受する（　　　）受容器がある。", enableKeyboard: true, answer: "浸透圧", exp: "血漿浸透圧濃度の変化を感受する浸透圧受容器です。" },
    { q: "問8-分割6 受容細胞の興奮は（血流、軸索）によって下垂体後葉に伝達される。", options: ["血流", "軸索"], answers: [1], exp: "受容細胞の興奮は軸索によって伝達されます。" },
    { q: "問8-分割7 このホルモンは腎の（　　　）管に作用し、水の透過性を高める。", enableKeyboard: true, answer: "集合", exp: "バソプレシンは集合管の水透過性を高めます。" },
    { q: "問8-分割8 水の透過性が高まることで（再吸収、分泌）が促進される。", options: ["再吸収", "分泌"], answers: [0], exp: "水の再吸収が促進されます。" },
    { q: "問8-分割9 水の再吸収が促進されると、尿量は（増加、減少）する。", options: ["増加", "減少"], answers: [1], exp: "水の再吸収が促進されると尿量は減少します。" },
    { q: "問8-分割10 口渇感を引き起こす部位を（　　　）中枢ともいう。", enableKeyboard: true, answer: "口渇", exp: "口渇感を引き起こす部位は口渇中枢とも呼ばれます。" },
    { q: "問8-分割11 水を飲むことによって血漿量を（増加、減少）させることができる。", options: ["増加", "減少"], answers: [0], exp: "水を飲むと血漿量は増加します。" },
    { q: "問8-分割12 水を飲むことによって浸透圧濃度を（上昇、低下）させることができる。", options: ["上昇", "低下"], answers: [1], exp: "水を飲むと血漿浸透圧濃度は低下します。" }
  ];

  const previousGetter = window.getPhysiologyAutumnPastQuestions;
  window.getPhysiologyAutumnPastQuestions = function () {
    const original = typeof previousGetter === "function" ? previousGetter() : [];
    const copy = Array.isArray(original) ? original.slice() : [];
    const additions = addedQuestions.map(q => ({
      ...q,
      options: q.options ? q.options.slice() : undefined,
      answers: q.answers ? q.answers.slice() : undefined
    }));
    return copy.concat(additions);
  };
})();
