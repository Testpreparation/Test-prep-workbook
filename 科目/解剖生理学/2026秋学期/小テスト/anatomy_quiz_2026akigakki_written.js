/** 解剖学 2026秋学期 小テスト（記述式）PDF全8ページ・全37問。選択形式の設問は記述回答できるよう問題文を調整。 */
(function(){'use strict';
const questions=[
  {
    "id": 1,
    "category": "解剖学",
    "q": "サーカディアンリズムの発振体として知られる神経核・神経領域の名称を記せ。",
    "keyword": "視交叉上核",
    "enableKeyboard": true,
    "exp": "正答：視交叉上核"
  },
  {
    "id": 2,
    "category": "解剖学",
    "q": "視床下部の機能ではないものの名称を、次の候補から記せ（体温調節中枢・摂食中枢・飲水中枢・嚥下中枢・睡眠中枢）。",
    "keyword": "嚥下中枢",
    "enableKeyboard": true,
    "exp": "正答：嚥下中枢"
  },
  {
    "id": 3,
    "category": "解剖学",
    "q": "海馬で短期記憶が形成される際、記憶情報が伝わる順に以下の4つを並べよ（CA1・CA3・歯状回・苔状線維）。",
    "keyword": "歯状回→苔状線維→CA3→CA1",
    "enableKeyboard": true,
    "exp": "正答：歯状回→苔状線維→CA3→CA1"
  },
  {
    "id": 4,
    "category": "解剖学",
    "q": "パペッツ回路を構成する要素ではないものの名称を、次の候補から記せ（海馬・視床前核・外側膝状体・乳頭体・脳弓）。",
    "keyword": "外側膝状体",
    "enableKeyboard": true,
    "exp": "正答：外側膝状体"
  },
  {
    "id": 5,
    "category": "解剖学",
    "q": "プリオン病の一種と考えられている疾患名を、次の候補から記せ（パーキンソン病・水頭症・ハンチントン病・前頭側頭型認知症・クロイツフェルト・ヤコブ病）。",
    "keyword": "クロイツフェルト・ヤコブ病",
    "enableKeyboard": true,
    "exp": "正答：クロイツフェルト・ヤコブ病"
  },
  {
    "id": 6,
    "category": "解剖学",
    "q": "第9脳神経（舌咽神経）の神経核は、（中脳・橋・延髄・脊髄）にある。",
    "keyword": "延髄",
    "enableKeyboard": true,
    "exp": "正答：延髄"
  },
  {
    "id": 7,
    "category": "解剖学",
    "q": "脊髄神経の後枝は（感覚神経・運動神経・感覚神経と運動神経）で構成される。",
    "keyword": "感覚神経と運動神経",
    "enableKeyboard": true,
    "exp": "正答：感覚神経と運動神経"
  },
  {
    "id": 8,
    "category": "解剖学",
    "q": "薬指と小指の皮膚感覚を支配している脊髄神経は、第（1・3・5・8・10）胸神経である。",
    "keyword": "",
    "enableKeyboard": true,
    "exp": "PDF原文の表記を維持。正答は未確定のため判定キーワードを未設定。"
  },
  {
    "id": 9,
    "category": "解剖学",
    "q": "副交感性の線維を持たない脳神経の名称を、次の候補から記せ（動眼神経・三叉神経・顔面神経・舌咽神経・迷走神経）。",
    "keyword": "三叉神経",
    "enableKeyboard": true,
    "exp": "正答：三叉神経"
  },
  {
    "id": 10,
    "category": "解剖学",
    "q": "（予習確認問題）硬膜下血腫は、主に（動脈・静脈）が損傷して生じる脳内出血である。",
    "keyword": "静脈",
    "enableKeyboard": true,
    "exp": "正答：静脈"
  },
  {
    "id": 11,
    "category": "解剖学",
    "q": "新生児の頭蓋の骨と骨の間の膜性結合を（泉門・仙門・窓門）と呼ぶ。",
    "keyword": "泉門",
    "enableKeyboard": true,
    "exp": "正答：泉門"
  },
  {
    "id": 12,
    "category": "解剖学",
    "q": "顎関節と胸鎖関節の関節の中に存在し、関節への衝撃を吸収する機能をもつ構造物のことを（　　　　　）と呼ぶ。",
    "keyword": "関節円板",
    "enableKeyboard": true,
    "exp": "正答：関節円板"
  },
  {
    "id": 13,
    "category": "解剖学",
    "q": "頭部画像で硬膜に沿う三日月状の血腫がみられた場合、該当する頭蓋内出血の名称を記せ（硬膜外血腫・硬膜下血腫・クモ膜下出血）。",
    "keyword": "硬膜下血腫",
    "enableKeyboard": true,
    "exp": "正答：硬膜下血腫"
  },
  {
    "id": 14,
    "category": "解剖学",
    "q": "（予習確認問題）軸椎（第2頸椎）にある大きな突起を（　　　　　）と呼ぶ。",
    "keyword": "歯突起",
    "enableKeyboard": true,
    "exp": "正答：歯突起"
  },
  {
    "id": 15,
    "category": "解剖学",
    "q": "眼球で角膜に覆われた黒目の部分に含まれないものの名称を記せ（瞳孔・涙腺・虹彩）。",
    "keyword": "涙腺",
    "enableKeyboard": true,
    "exp": "正答：涙腺"
  },
  {
    "id": 16,
    "category": "解剖学",
    "q": "舌の前2/3の味覚を支配する脳神経の名称を記せ（舌神経・顔面神経・迷走神経・舌咽神経）。",
    "keyword": "顔面神経",
    "enableKeyboard": true,
    "exp": "正答：顔面神経"
  },
  {
    "id": 17,
    "category": "解剖学",
    "q": "近くを見るとき、左右の眼球が内側に向く動きを何というか。",
    "keyword": "輻輳",
    "enableKeyboard": true,
    "exp": "正答：輻輳（両眼の内転）"
  },
  {
    "id": 18,
    "category": "解剖学",
    "q": "皮膚の感覚受容器のうち、侵害受容器に該当するものの名称を記せ（ルフィニ小体・マイスネル小体・パチニ小体・自由神経終末）。",
    "keyword": "自由神経終末",
    "enableKeyboard": true,
    "exp": "正答：自由神経終末"
  },
  {
    "id": 19,
    "category": "解剖学",
    "q": "鼓膜に付くのは（アブミ骨・ツチ骨・キヌタ骨）である。",
    "keyword": "ツチ骨",
    "enableKeyboard": true,
    "exp": "正答：ツチ骨"
  },
  {
    "id": 20,
    "category": "解剖学",
    "q": "平衡斑の石が乗っている部分を（平行砂膜・有毛細胞・耳石膜・クプラ）と呼ぶ。",
    "keyword": "耳石膜",
    "enableKeyboard": true,
    "exp": "正答：耳石膜"
  },
  {
    "id": 21,
    "category": "解剖学",
    "q": "全身に分布する汗腺を（　　　　　）汗腺と呼ぶ。",
    "keyword": "エクリン",
    "enableKeyboard": true,
    "exp": "正答：エクリン"
  },
  {
    "id": 22,
    "category": "解剖学",
    "q": "真皮乳頭に存在する感覚受容器は（パチニ小体・マイスネル小体・ルフィニ小体）である。",
    "keyword": "マイスネル小体",
    "enableKeyboard": true,
    "exp": "正答：マイスネル小体"
  },
  {
    "id": 23,
    "category": "解剖学",
    "q": "ヤコビー線は（腸骨稜・恥骨・脊髄・第1腰椎）の上縁を結ぶ線で、腰椎穿刺の指標として使われる。",
    "keyword": "腸骨稜",
    "enableKeyboard": true,
    "exp": "正答：腸骨稜"
  },
  {
    "id": 24,
    "category": "解剖学",
    "q": "腰椎穿刺の体表指標であるヤコビー線の高さに存在しないものの名称を記せ（脊髄終糸・脊髄神経・脊髄・椎骨）。",
    "keyword": "脊髄",
    "enableKeyboard": true,
    "exp": "正答：脊髄"
  },
  {
    "id": 25,
    "category": "解剖学",
    "q": "後索路の後索を走り、上肢の感覚を大脳皮質に伝える神経経路の名称を記せ（薄束・楔状束・脊髄視床路・外側皮質脊髄路）。",
    "keyword": "楔状束",
    "enableKeyboard": true,
    "exp": "正答：楔状束"
  },
  {
    "id": 26,
    "category": "解剖学",
    "q": "脊髄の側索を下行する皮質脊髄路と、前索を下行する皮質脊髄路の名称をそれぞれ記せ。",
    "keyword": "A：外側皮質脊髄路、B：前皮質脊髄路",
    "enableKeyboard": true,
    "exp": "正答：A：外側皮質脊髄路、B：前皮質脊髄路"
  },
  {
    "id": 27,
    "category": "解剖学",
    "q": "小脳における小脳核と歯状核の関係を説明せよ（小脳核とは歯状核は同じものである・小脳核と歯状核は別物である・小脳核の1種として歯状核が存在する）。",
    "keyword": "小脳核の1種として歯状核が存在する",
    "enableKeyboard": true,
    "exp": "正答：小脳核の1種として歯状核が存在する"
  },
  {
    "id": 28,
    "category": "解剖学",
    "q": "橋核の出す横橋線維は中小脳脚経由で小脳にたどり着くと、（　　　　　）という名称に変わる。",
    "keyword": "苔状線維",
    "enableKeyboard": true,
    "exp": "正答：苔状線維"
  },
  {
    "id": 29,
    "category": "解剖学",
    "q": "中脳下丘が担う機能を記せ（視覚中枢・視覚反射中枢・聴覚中枢・聴覚反射中枢）。",
    "keyword": "聴覚反射中枢",
    "enableKeyboard": true,
    "exp": "正答：聴覚反射中枢"
  },
  {
    "id": 30,
    "category": "解剖学",
    "q": "パーキンソン病の典型的症状ではないものの名称を記せ（安静時振戦・無動・小刻み歩行・失語）。",
    "keyword": "失語",
    "enableKeyboard": true,
    "exp": "正答：失語"
  },
  {
    "id": 31,
    "category": "解剖学",
    "q": "小脳皮質は（2・3・5・6）層構造である。",
    "keyword": "3層",
    "enableKeyboard": true,
    "exp": "正答：3層"
  },
  {
    "id": 32,
    "category": "解剖学",
    "q": "筑波大の櫻井武先生が発見した睡眠・覚醒を制御する神経ペプチドの名称は（ドーパミン・オレキシン・ドパトパ・ナルコレプシン）である。",
    "keyword": "オレキシン",
    "enableKeyboard": true,
    "exp": "正答：オレキシン"
  },
  {
    "id": 33,
    "category": "解剖学",
    "q": "脳脊髄液がクモ膜下腔に出る際に通過する部位の名称は（クモ膜顆粒・モンロー孔・ルシュカ孔・脳槽）である。",
    "keyword": "ルシュカ孔",
    "enableKeyboard": true,
    "exp": "正答：ルシュカ孔"
  },
  {
    "id": 34,
    "category": "解剖学",
    "q": "内頸動脈から分岐しない動脈の名称を記せ（前大脳動脈・中大脳動脈・後大脳動脈・眼動脈）。",
    "keyword": "後大脳動脈",
    "enableKeyboard": true,
    "exp": "正答：後大脳動脈"
  },
  {
    "id": 35,
    "category": "解剖学",
    "q": "一次聴覚野が存在する脳葉の名称を記せ（前頭葉・頭頂葉・後頭葉・側頭葉・辺縁葉）。",
    "keyword": "側頭葉",
    "enableKeyboard": true,
    "exp": "正答：側頭葉"
  },
  {
    "id": 36,
    "category": "解剖学",
    "q": "食行動の異常が症状としてみられやすい認知症の病型名を記せ（Alzheimer型認知症・Lewy小体型認知症・前頭側頭型認知症）。",
    "keyword": "前頭側頭型認知症",
    "enableKeyboard": true,
    "exp": "正答：前頭側頭型認知症"
  },
  {
    "id": 37,
    "category": "解剖学",
    "q": "（予習確認問題）運動神経線維と感覚神経線維の両方をもつ脳神経の名称を記せ（嗅神経・視神経・外転神経・迷走神経）。",
    "keyword": "迷走神経",
    "enableKeyboard": true,
    "exp": "正答：迷走神経"
  }
];
window.QUIZ_DB=window.QUIZ_DB||{};
window.QUIZ_DB.anatomy_quiz_2026_autumn_written=questions;
window.getAnatomyQuizQuestionsAutumnWritten=function(){return questions;};
})();