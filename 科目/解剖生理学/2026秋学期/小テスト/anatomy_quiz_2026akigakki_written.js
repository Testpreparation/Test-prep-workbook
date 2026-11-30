/**
 * 解剖学 2026秋学期 小テスト（記述式）
 * 出典：解剖学 秋.pdf（全8ページ）
 * 問題文・選択肢の表記は原文を維持し、記述入力用に登録。
 */
(function () {
  'use strict';
  const questions = [
    { id: 1, category: "神経系", q: "サーカディアンリズムの発振体として知られる神経核・神経領域はどれか？（視交叉上核・視床下部外側野・後外側腹側核・視索前核）", keyword: "視交叉上核", enableKeyboard: true, exp: "PDF原文の選択肢を含めて記述式に収録。" },
    { id: 2, category: "神経系", q: "視床下部の機能ではないものを選べ（体温調節中枢・摂食中枢・飲水中枢・嚥下中枢・睡眠中枢）", keyword: "嚥下中枢", enableKeyboard: true, exp: "嚥下中枢は主に延髄にある。" },
    { id: 3, category: "神経系", q: "海馬で短期記憶が形成される際、記憶情報が伝わる順に以下の4つを並べよ（CA1・CA3・歯状回・苔状線維）", keyword: "歯状回→苔状線維→CA3→CA1", enableKeyboard: true, exp: "歯状回から苔状線維を介してCA3、CA1へ情報が伝わる。" },
    { id: 4, category: "神経系", q: "以下のうち、パペッツ回路を構成する要素ではないものはどれか？（海馬・視床前核・外側膝状体・乳頭体・脳弓）", keyword: "外側膝状体", enableKeyboard: true, exp: "外側膝状体は視覚情報の中継に関わり、パペッツ回路の構成要素ではない。" },
    { id: 5, category: "神経系", q: "プリオン病の一種と考えられているものはどれか（パーキンソン病・水頭症・ハンチントン病・前頭側頭型認知症・クロイツフェルトヤコブ病）", keyword: "クロイツフェルト・ヤコブ病", enableKeyboard: true, exp: "クロイツフェルト・ヤコブ病はプリオン病である。" },
    { id: 6, category: "神経系", q: "第9脳神経（舌咽神経）の神経核は、（中脳・橋・延髄・脊髄）にある", keyword: "延髄", enableKeyboard: true, exp: "舌咽神経の神経核は延髄にある。" },
    { id: 7, category: "神経系", q: "脊髄神経の後枝は（感覚神経・運動神経・感覚神経と運動神経）で構成される", keyword: "感覚神経と運動神経", enableKeyboard: true, exp: "後枝は感覚線維と運動線維を含む混合枝である。" },
    { id: 8, category: "神経系", q: "薬指と小指の皮膚感覚を支配している脊髄神経は、第（1・3・5・8・10）胸神経である", keyword: "", enableKeyboard: true, exp: "PDF原文の「胸神経」をそのまま収録。正答判定用の答えは未設定。" },
    { id: 9, category: "神経系", q: "以下の脳神経で副交感性の線維を持たないものはどれか（動眼神経・三叉神経・顔面神経・舌咽神経・迷走神経）", keyword: "三叉神経", enableKeyboard: true, exp: "副交感性線維を持つ脳神経は動眼・顔面・舌咽・迷走神経。" },
    { id: 10, category: "神経系", q: "（予習確認問題）硬膜下血腫は、主に（動脈・静脈）が損傷して生じる脳内出血である", keyword: "静脈", enableKeyboard: true, exp: "硬膜下血腫は架橋静脈の損傷が代表的な原因。" },
    { id: 11, category: "運動器", q: "新生児の頭蓋の骨と骨の間の膜性結合を（泉門・仙門・窓門）と呼ぶ", keyword: "泉門", enableKeyboard: true, exp: "新生児の頭蓋骨間にある膜性部分は泉門。" },
    { id: 12, category: "運動器", q: "顎関節と胸鎖関節の関節の中に存在し、関節への衝撃を吸収する機能をもつ構造物のことを（　　　　　　　　　）と呼ぶ", keyword: "関節円板", enableKeyboard: true, exp: "関節円板は関節面の適合性を高め、衝撃を分散する。" },
    { id: 13, category: "神経系", q: "右図のようなMRI所見（三日月状）がみられた場合の脳内出血はどれか（硬膜外血腫・硬膜下血腫・クモ膜下出血）", keyword: "硬膜下血腫", enableKeyboard: true, exp: "三日月状の血腫は硬膜下血腫の典型的所見。PDF掲載図を参照。" },
    { id: 14, category: "運動器", q: "（予習確認問題）軸椎（第2頸椎）にある大きな突起を（　　　　　　　　　）と呼ぶ", keyword: "歯突起", enableKeyboard: true, exp: "軸椎の上方にある突起は歯突起。" },
    { id: 15, category: "感覚器", q: "眼球で角膜に覆われた黒目の部分に含まれないものを1つ選べ（瞳孔・涙腺・虹彩）", keyword: "涙腺", enableKeyboard: true, exp: "角膜越しに見える黒目は虹彩と瞳孔。涙腺は含まれない。" },
    { id: 16, category: "感覚器", q: "舌の前2/3の味覚を支配する脳神経を1つ選べ（舌神経・顔面神経・迷走神経・舌咽神経）", keyword: "顔面神経", enableKeyboard: true, exp: "舌前2/3の味覚は顔面神経の鼓索神経を介する。" },
    { id: 17, category: "感覚器", q: "近くを見る時に生じる動きを1つ選べ（番号に丸を付けよ）。①毛様体筋が収縮し、水晶体が薄くなる ②毛様体筋が収縮し、水晶体が厚くなる ③毛様体筋がゆるみ、水晶体が薄くなる ④毛様体筋がゆるみ、水晶体が厚くなる", keyword: "②", enableKeyboard: true, exp: "近見時は毛様体筋が収縮し、水晶体が厚くなる。" },
    { id: 18, category: "感覚器", q: "以下の皮膚の感覚受容器のうち、侵害受容器を1つ選べ（ルフィニ小体・マイスネル小体・パチニ小体・自由神経終末）", keyword: "自由神経終末", enableKeyboard: true, exp: "侵害受容器は主に自由神経終末。" },
    { id: 19, category: "感覚器", q: "鼓膜に付くのは（アブミ骨・ツチ骨・キヌタ骨）である", keyword: "ツチ骨", enableKeyboard: true, exp: "ツチ骨の柄が鼓膜に付着する。" },
    { id: 20, category: "感覚器", q: "平衡斑の石が乗っている部分を（平行砂膜・有毛細胞・耳石膜・クプラ）と呼ぶ", keyword: "耳石膜", enableKeyboard: true, exp: "耳石は耳石膜上に存在する。" },
    { id: 21, category: "皮膚", q: "全身に分布する汗腺を（　　　　　　）汗腺と呼ぶ", keyword: "エクリン", enableKeyboard: true, exp: "エクリン汗腺は全身に広く分布し、体温調節に関与する。" },
    { id: 22, category: "皮膚", q: "真皮乳頭に存在する感覚受容器は（パチニ小体・マイスネル小体・ルフィニ小体）である", keyword: "マイスネル小体", enableKeyboard: true, exp: "マイスネル小体は真皮乳頭層に存在する。" },
    { id: 23, category: "運動器", q: "ヤコビー線は（腸骨稜・恥骨・脊椎・第1腰椎）の上縁を結ぶ線で、腰椎穿刺の指標として使われる", keyword: "腸骨稜", enableKeyboard: true, exp: "左右の腸骨稜の最も高い点を結ぶ線。" },
    { id: 24, category: "運動器", q: "腰椎穿刺の体表指標であるヤコビー線の高さに存在しないものはどれか（脊髄終糸・脊髄神経・脊髄・椎骨）", keyword: "脊髄", enableKeyboard: true, exp: "成人の脊髄本体は通常L1〜L2付近で終わる。" },
    { id: 25, category: "神経系", q: "脊髄の後索を走る後索路のうち、上肢の感覚を大脳皮質に伝える神経経路はどれか（薄束・楔状束・脊髄視床路・外側皮質脊髄路）", keyword: "楔状束", enableKeyboard: true, exp: "上肢からの識別性触覚・振動覚・位置覚は楔状束を上行する。" },
    { id: 26, category: "神経系", q: "右図のAとBの神経路の名称を記せ（2問）。注：Aは側索、Bは前索を下行しています。A（　　　　　　　　　） B（　　　　　　　　　）", keyword: "A：外側皮質脊髄路、B：前皮質脊髄路", enableKeyboard: true, exp: "Aは側索を下行する外側皮質脊髄路、Bは前索を下行する前皮質脊髄路。PDF掲載図を参照。" },
    { id: 27, category: "神経系", q: "小脳における小脳核と歯状核の関係は以下のどれですか？（小脳核とは歯状核は同じものである・小脳核と歯状核は別物である・小脳核の1種として歯状核が存在する）", keyword: "小脳核の1種として歯状核が存在する", enableKeyboard: true, exp: "歯状核は小脳深部核の一つ。" },
    { id: 28, category: "神経系", q: "橋核の出す横橋線維は中小脳脚経由で小脳にたどり着くと、（　　　　　　　　　）という名称に変わる", keyword: "苔状線維", enableKeyboard: true, exp: "橋核由来の線維は小脳皮質で苔状線維として終止する。" },
    { id: 29, category: "神経系", q: "中脳下丘は（視覚中枢・視覚反射中枢・聴覚中枢・聴覚反射中枢）である", keyword: "聴覚反射中枢", enableKeyboard: true, exp: "下丘は聴覚情報の中継と聴覚反射に関与する。" },
    { id: 30, category: "神経系", q: "パーキンソン病の典型的症状ではないのはどれか？（安静時振戦・無動・小刻み歩行・失語）", keyword: "失語", enableKeyboard: true, exp: "失語はパーキンソン病の典型的症状ではない。" },
    { id: 31, category: "神経系", q: "小脳皮質は（2・3・5・6）層構造である", keyword: "3", enableKeyboard: true, exp: "小脳皮質は分子層、プルキンエ細胞層、顆粒層の3層。" },
    { id: 32, category: "神経系", q: "筑波大の櫻井武先生が発見した睡眠・覚醒を制御する神経ペプチドの名称は（ドーパミン・オレキシン・ドパトパ・ナルコレプシン）である", keyword: "オレキシン", enableKeyboard: true, exp: "オレキシンは覚醒の維持に重要な神経ペプチド。" },
    { id: 33, category: "神経系", q: "脳脊髄液がクモ膜下腔に出る際に通過する部位の名称は（クモ膜顆粒・モンロー孔・ルシュカ孔・脳槽）である", keyword: "ルシュカ孔", enableKeyboard: true, exp: "第四脳室からクモ膜下腔への流出路の一つは外側口（ルシュカ孔）。" },
    { id: 34, category: "神経系", q: "内頸動脈から分岐しない動脈はどれか（前大脳動脈・中大脳動脈・後大脳動脈・眼動脈）", keyword: "後大脳動脈", enableKeyboard: true, exp: "後大脳動脈は主に脳底動脈から分岐する。" },
    { id: 35, category: "神経系", q: "一次聴覚野はどの脳葉にあるか（前頭葉・頭頂葉・後頭葉・側頭葉・辺縁葉）", keyword: "側頭葉", enableKeyboard: true, exp: "一次聴覚野は側頭葉の横側頭回に位置する。" },
    { id: 36, category: "神経系", q: "症状として食行動の異常がみられやすいのは？（Alzheimer型認知症・Lewy小体型認知症・前頭側頭型認知症）", keyword: "前頭側頭型認知症", enableKeyboard: true, exp: "前頭側頭型認知症では食行動の変化がみられることがある。" },
    { id: 37, category: "神経系", q: "（予習確認問題）運動神経線維と感覚神経線維の両方をもつ脳神経はどれか？（嗅神経・視神経・外転神経・迷走神経）", keyword: "迷走神経", enableKeyboard: true, exp: "迷走神経は運動・感覚・副交感性線維を含む混合神経。" }
  ];
  window.QUIZ_DB = window.QUIZ_DB || {};
  window.QUIZ_DB.anatomy_quiz_2026_autumn_written = questions;
  window.getAnatomyQuizQuestionsAutumnWritten = function () { return questions; };
})();