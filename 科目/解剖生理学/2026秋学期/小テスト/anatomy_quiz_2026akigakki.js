/** 解剖学 2026秋学期 小テスト（選択式）PDF全8ページ・全37問 */
(function(){'use strict';
const questions=[
  {
    "id": 1,
    "category": "解剖学",
    "question": "サーカディアンリズムの発振体として知られる神経核・神経領域はどれか？",
    "options": [
      "視交叉上核",
      "視床下部外側野",
      "後外側腹側核",
      "視索前核"
    ],
    "correctIndex": 0,
    "explanation": "正答：視交叉上核"
  },
  {
    "id": 2,
    "category": "解剖学",
    "question": "視床下部の機能ではないものを選べ。",
    "options": [
      "体温調節中枢",
      "摂食中枢",
      "飲水中枢",
      "嚥下中枢",
      "睡眠中枢"
    ],
    "correctIndex": 3,
    "explanation": "正答：嚥下中枢"
  },
  {
    "id": 3,
    "category": "解剖学",
    "question": "海馬で短期記憶が形成される際、記憶情報が伝わる順に以下の4つを並べよ（CA1・CA3・歯状回・苔状線維）。",
    "options": [
      "歯状回→苔状線維→CA3→CA1",
      "CA1→CA3→苔状線維→歯状回",
      "苔状線維→歯状回→CA1→CA3"
    ],
    "correctIndex": 0,
    "explanation": "正答：歯状回→苔状線維→CA3→CA1"
  },
  {
    "id": 4,
    "category": "解剖学",
    "question": "以下のうち、パペッツ回路を構成する要素ではないものはどれか？",
    "options": [
      "海馬",
      "視床前核",
      "外側膝状体",
      "乳頭体",
      "脳弓"
    ],
    "correctIndex": 2,
    "explanation": "正答：外側膝状体"
  },
  {
    "id": 5,
    "category": "解剖学",
    "question": "プリオン病の一種と考えられているものはどれか。",
    "options": [
      "パーキンソン病",
      "水頭症",
      "ハンチントン病",
      "前頭側頭型認知症",
      "クロイツフェルト・ヤコブ病"
    ],
    "correctIndex": 4,
    "explanation": "正答：クロイツフェルト・ヤコブ病"
  },
  {
    "id": 6,
    "category": "解剖学",
    "question": "第9脳神経（舌咽神経）の神経核は、（中脳・橋・延髄・脊髄）にある。",
    "options": [
      "中脳",
      "橋",
      "延髄",
      "脊髄"
    ],
    "correctIndex": 2,
    "explanation": "正答：延髄"
  },
  {
    "id": 7,
    "category": "解剖学",
    "question": "脊髄神経の後枝は（感覚神経・運動神経・感覚神経と運動神経）で構成される。",
    "options": [
      "感覚神経",
      "運動神経",
      "感覚神経と運動神経"
    ],
    "correctIndex": 2,
    "explanation": "正答：感覚神経と運動神経"
  },
  {
    "id": 8,
    "category": "解剖学",
    "question": "薬指と小指の皮膚感覚を支配している脊髄神経は、第（1・3・5・8・10）胸神経である。",
    "options": [
      "第1胸神経",
      "第3胸神経",
      "第5胸神経",
      "第8胸神経",
      "第10胸神経"
    ],
    "correctIndex": null,
    "explanation": "PDF原文の表記を維持。正答は未確定のため採点対象の正答設定を保留。"
  },
  {
    "id": 9,
    "category": "解剖学",
    "question": "以下の脳神経で副交感性の線維を持たないものはどれか。",
    "options": [
      "動眼神経",
      "三叉神経",
      "顔面神経",
      "舌咽神経",
      "迷走神経"
    ],
    "correctIndex": 1,
    "explanation": "正答：三叉神経"
  },
  {
    "id": 10,
    "category": "解剖学",
    "question": "（予習確認問題）硬膜下血腫は、主に（動脈・静脈）が損傷して生じる脳内出血である。",
    "options": [
      "動脈",
      "静脈"
    ],
    "correctIndex": 1,
    "explanation": "正答：静脈"
  },
  {
    "id": 11,
    "category": "解剖学",
    "question": "新生児の頭蓋の骨と骨の間の膜性結合を（泉門・仙門・窓門）と呼ぶ。",
    "options": [
      "泉門",
      "仙門",
      "窓門"
    ],
    "correctIndex": 0,
    "explanation": "正答：泉門"
  },
  {
    "id": 12,
    "category": "解剖学",
    "question": "顎関節と胸鎖関節の関節の中に存在し、関節への衝撃を吸収する機能をもつ構造物のことを（　　　　　）と呼ぶ。",
    "options": [
      "関節円板",
      "関節唇",
      "滑液包"
    ],
    "correctIndex": 0,
    "explanation": "正答：関節円板"
  },
  {
    "id": 13,
    "category": "解剖学",
    "question": "右図のようなMRI所見（三日月状）がみられた場合の脳内出血はどれか。",
    "options": [
      "硬膜外血腫",
      "硬膜下血腫",
      "クモ膜下出血"
    ],
    "correctIndex": 1,
    "explanation": "正答：硬膜下血腫"
  },
  {
    "id": 14,
    "category": "解剖学",
    "question": "（予習確認問題）軸椎（第2頸椎）にある大きな突起を（　　　　　）と呼ぶ。",
    "options": [
      "歯突起",
      "横突起",
      "棘突起"
    ],
    "correctIndex": 0,
    "explanation": "正答：歯突起"
  },
  {
    "id": 15,
    "category": "解剖学",
    "question": "眼球で角膜に覆われた黒目の部分に含まれないものを1つ選べ。",
    "options": [
      "瞳孔",
      "涙腺",
      "虹彩"
    ],
    "correctIndex": 1,
    "explanation": "正答：涙腺"
  },
  {
    "id": 16,
    "category": "解剖学",
    "question": "舌の前2/3の味覚を支配する脳神経を1つ選べ。",
    "options": [
      "舌神経",
      "顔面神経",
      "迷走神経",
      "舌咽神経"
    ],
    "correctIndex": 1,
    "explanation": "正答：顔面神経"
  },
  {
    "id": 17,
    "category": "解剖学",
    "question": "近くを見る時に生じる動きを1つ選べ（番号に丸を付けよ）。",
    "options": [
      "①毛様体筋が収縮し、水晶体が薄くなる",
      "②毛様体筋が収縮し、水晶体が厚くなる",
      "③毛様体筋がゆるみ、水晶体が薄くなる",
      "③毛様体筋がゆるみ、水晶体が厚くなる"
    ],
    "correctIndex": 1,
    "explanation": "正答：②"
  },
  {
    "id": 18,
    "category": "解剖学",
    "question": "以下の皮膚の感覚受容器のうち、侵害受容器を1つ選べ。",
    "options": [
      "ルフィニ小体",
      "マイスネル小体",
      "パチニ小体",
      "自由神経終末"
    ],
    "correctIndex": 3,
    "explanation": "正答：自由神経終末"
  },
  {
    "id": 19,
    "category": "解剖学",
    "question": "鼓膜に付くのは（アブミ骨・ツチ骨・キヌタ骨）である。",
    "options": [
      "アブミ骨",
      "ツチ骨",
      "キヌタ骨"
    ],
    "correctIndex": 1,
    "explanation": "正答：ツチ骨"
  },
  {
    "id": 20,
    "category": "解剖学",
    "question": "平衡斑の石が乗っている部分を（平行砂膜・有毛細胞・耳石膜・クプラ）と呼ぶ。",
    "options": [
      "平行砂膜",
      "有毛細胞",
      "耳石膜",
      "クプラ"
    ],
    "correctIndex": 2,
    "explanation": "正答：耳石膜"
  },
  {
    "id": 21,
    "category": "解剖学",
    "question": "全身に分布する汗腺を（　　　　　）汗腺と呼ぶ。",
    "options": [
      "エクリン",
      "アポクリン"
    ],
    "correctIndex": 0,
    "explanation": "正答：エクリン"
  },
  {
    "id": 22,
    "category": "解剖学",
    "question": "真皮乳頭に存在する感覚受容器は（パチニ小体・マイスネル小体・ルフィニ小体）である。",
    "options": [
      "パチニ小体",
      "マイスネル小体",
      "ルフィニ小体"
    ],
    "correctIndex": 1,
    "explanation": "正答：マイスネル小体"
  },
  {
    "id": 23,
    "category": "解剖学",
    "question": "ヤコビー線は（腸骨稜・恥骨・脊髄・第1腰椎）の上縁を結ぶ線で、腰椎穿刺の指標として使われる。",
    "options": [
      "腸骨稜",
      "恥骨",
      "脊髄",
      "第1腰椎"
    ],
    "correctIndex": 0,
    "explanation": "正答：腸骨稜"
  },
  {
    "id": 24,
    "category": "解剖学",
    "question": "腰椎穿刺の体表指標であるヤコビー線の高さに存在しないものはどれか。",
    "options": [
      "脊髄終糸",
      "脊髄神経",
      "脊髄",
      "椎骨"
    ],
    "correctIndex": 2,
    "explanation": "正答：脊髄"
  },
  {
    "id": 25,
    "category": "解剖学",
    "question": "後索路の後索を走る神経路のうち、上肢の感覚を大脳皮質に伝える神経経路はどれか。",
    "options": [
      "薄束",
      "楔状束",
      "脊髄視床路",
      "外側皮質脊髄路"
    ],
    "correctIndex": 1,
    "explanation": "正答：楔状束"
  },
  {
    "id": 26,
    "category": "解剖学",
    "question": "右図のAとBの神経路の名称を記せ（2問）。注：Aは側索、Bは前索を下行しています。",
    "options": [
      "A：外側皮質脊髄路、B：前皮質脊髄路",
      "A：前皮質脊髄路、B：外側皮質脊髄路",
      "A：脊髄視床路、B：薄束"
    ],
    "correctIndex": 0,
    "explanation": "正答：A：外側皮質脊髄路、B：前皮質脊髄路"
  },
  {
    "id": 27,
    "category": "解剖学",
    "question": "小脳における小脳核と歯状核の関係は以下のどれですか？",
    "options": [
      "小脳核とは歯状核は同じものである",
      "小脳核と歯状核は別物である",
      "小脳核の1種として歯状核が存在する"
    ],
    "correctIndex": 2,
    "explanation": "正答：小脳核の1種として歯状核が存在する"
  },
  {
    "id": 28,
    "category": "解剖学",
    "question": "橋核の出す横橋線維は中小脳脚経由で小脳にたどり着くと、（　　　　　）という名称に変わる。",
    "options": [
      "苔状線維",
      "登上線維",
      "平行線維"
    ],
    "correctIndex": 0,
    "explanation": "正答：苔状線維"
  },
  {
    "id": 29,
    "category": "解剖学",
    "question": "中脳下丘は（視覚中枢・視覚反射中枢・聴覚中枢・聴覚反射中枢）である。",
    "options": [
      "視覚中枢",
      "視覚反射中枢",
      "聴覚中枢",
      "聴覚反射中枢"
    ],
    "correctIndex": 3,
    "explanation": "正答：聴覚反射中枢"
  },
  {
    "id": 30,
    "category": "解剖学",
    "question": "パーキンソン病の典型的症状ではないのはどれか？",
    "options": [
      "安静時振戦",
      "無動",
      "小刻み歩行",
      "失語"
    ],
    "correctIndex": 3,
    "explanation": "正答：失語"
  },
  {
    "id": 31,
    "category": "解剖学",
    "question": "小脳皮質は（2・3・5・6）層構造である。",
    "options": [
      "2層",
      "3層",
      "5層",
      "6層"
    ],
    "correctIndex": 1,
    "explanation": "正答：3層"
  },
  {
    "id": 32,
    "category": "解剖学",
    "question": "筑波大の櫻井武先生が発見した睡眠・覚醒を制御する神経ペプチドの名称は（ドーパミン・オレキシン・ドパトパ・ナルコレプシン）である。",
    "options": [
      "ドーパミン",
      "オレキシン",
      "ドパトパ",
      "ナルコレプシン"
    ],
    "correctIndex": 1,
    "explanation": "正答：オレキシン"
  },
  {
    "id": 33,
    "category": "解剖学",
    "question": "脳脊髄液がクモ膜下腔に出る際に通過する部位の名称は（クモ膜顆粒・モンロー孔・ルシュカ孔・脳槽）である。",
    "options": [
      "クモ膜顆粒",
      "モンロー孔",
      "ルシュカ孔",
      "脳槽"
    ],
    "correctIndex": 2,
    "explanation": "正答：ルシュカ孔"
  },
  {
    "id": 34,
    "category": "解剖学",
    "question": "内頸動脈から分岐しない動脈はどれか。",
    "options": [
      "前大脳動脈",
      "中大脳動脈",
      "後大脳動脈",
      "眼動脈"
    ],
    "correctIndex": 2,
    "explanation": "正答：後大脳動脈"
  },
  {
    "id": 35,
    "category": "解剖学",
    "question": "一次聴覚野はどの脳葉にあるか（前頭葉・頭頂葉・後頭葉・側頭葉・辺縁葉）。",
    "options": [
      "前頭葉",
      "頭頂葉",
      "後頭葉",
      "側頭葉",
      "辺縁葉"
    ],
    "correctIndex": 3,
    "explanation": "正答：側頭葉"
  },
  {
    "id": 36,
    "category": "解剖学",
    "question": "症状として食行動の異常がみられやすいのは？",
    "options": [
      "Alzheimer型認知症",
      "Lewy小体型認知症",
      "前頭側頭型認知症"
    ],
    "correctIndex": 2,
    "explanation": "正答：前頭側頭型認知症"
  },
  {
    "id": 37,
    "category": "解剖学",
    "question": "（予習確認問題）運動神経線維と感覚神経線維の両方をもつ脳神経はどれか？",
    "options": [
      "嗅神経",
      "視神経",
      "外転神経",
      "迷走神経"
    ],
    "correctIndex": 3,
    "explanation": "正答：迷走神経"
  }
];
window.QUIZ_DB=window.QUIZ_DB||{};
window.QUIZ_DB.anatomy_quiz_2026_autumn=questions;
window.getAnatomyQuizQuestionsAutumn=function(){return questions;};
})();