/**
 * 解剖学 2026秋学期 小テスト（選択式）
 * 出典：解剖学 秋.pdf
 */
(function () {
  'use strict';
  const questions = [
    { id: 1, category: "神経系", question: "サーカディアンリズムの発振体として知られる神経核・神経領域はどれか。", options: ["視交叉上核", "視床下部外側野", "後外側腹側核", "視索前核"], correctIndex: 0, explanation: "視交叉上核は視床下部にあり、概日リズム（サーカディアンリズム）の中枢として働く。" },
    { id: 2, category: "神経系", question: "視床下部の機能ではないものを選べ。", options: ["体温調節中枢", "摂食中枢", "飲水中枢", "嚥下中枢"], correctIndex: 3, explanation: "嚥下反射の中枢は主に延髄にある。視床下部は体温・摂食・飲水などの調節に関与する。" },
    { id: 3, category: "神経系", question: "以下のうち、パペッツ回路を構成する要素ではないものはどれか。", options: ["海馬", "視床前核", "外側腹側核", "乳頭体", "脳弓"], correctIndex: 2, explanation: "パペッツ回路には海馬、脳弓、乳頭体、乳頭体視床路、視床前核、帯状回などが関与する。外側腹側核は構成要素ではない。" },
    { id: 4, category: "神経系", question: "プリオン病の一種と考えられているものはどれか。", options: ["パーキンソン病", "水頭症", "ハンチントン病", "前頭側頭型認知症", "クロイツフェルト・ヤコブ病"], correctIndex: 4, explanation: "クロイツフェルト・ヤコブ病は異常プリオン蛋白が関与するプリオン病である。" },
    { id: 5, category: "神経系", question: "第9脳神経（舌咽神経）の神経核はどこにあるか。", options: ["中脳", "橋", "延髄", "脊髄"], correctIndex: 2, explanation: "舌咽神経の神経核は延髄に存在する。" },
    { id: 6, category: "神経系", question: "脊髄神経の後枝は何で構成されるか。", options: ["感覚神経", "運動神経", "感覚神経と運動神経"], correctIndex: 2, explanation: "脊髄神経の後枝は感覚線維と運動線維の両方を含む混合枝である。" },
    { id: 7, category: "神経系", question: "以下の脳神経で副交感性の線維を持たないものはどれか。", options: ["動眼神経", "三叉神経", "顔面神経", "舌咽神経", "迷走神経"], correctIndex: 1, explanation: "副交感性線維を含む脳神経は動眼・顔面・舌咽・迷走神経である。三叉神経自体は副交感性線維を持たない（他神経の節後線維が走行することはある）。" },
    { id: 8, category: "神経系", question: "新生児の頭蓋の骨と骨の間の膜性結合を何と呼ぶか。", options: ["前門", "仙門", "泉門"], correctIndex: 2, explanation: "新生児の頭蓋骨間にある膜性の隙間は泉門と呼ばれる。" },
    { id: 9, category: "神経系", question: "右図のようなMRI所見（三日月状）がみられた場合の脳内出血はどれか。", options: ["硬膜外血腫", "硬膜下血腫", "クモ膜下出血"], correctIndex: 1, explanation: "三日月状の血腫は典型的に硬膜下血腫でみられる。" },
    { id: 10, category: "感覚器", question: "眼球で角膜に覆われた黒目の部分に含まれないものを1つ選べ。", options: ["瞳孔", "涙腺", "虹彩"], correctIndex: 1, explanation: "黒目に見える部分は角膜越しに見える虹彩と瞳孔であり、涙腺は含まれない。" },
    { id: 11, category: "感覚器", question: "舌の前2/3の味覚を支配する脳神経を1つ選べ。", options: ["舌神経", "顔面神経", "迷走神経", "舌咽神経"], correctIndex: 1, explanation: "舌前2/3の味覚は顔面神経（鼓索神経）を介して伝わる。一般知覚は舌神経（三叉神経第3枝）が担う。" },
    { id: 12, category: "感覚器", question: "近くを見る時に生じる動きを1つ選べ。", options: ["毛様体筋が収縮し、水晶体が薄くなる", "毛様体筋が収縮し、水晶体が厚くなる", "毛様体筋がゆるみ、水晶体が薄くなる"], correctIndex: 1, explanation: "近見時は毛様体筋が収縮し、チン小帯が弛緩して水晶体が厚くなる。" },
    { id: 13, category: "感覚器", question: "以下の皮膚の感覚受容器のうち、侵害受容器を1つ選べ。", options: ["ルフィニ小体", "マイスネル小体", "パチニ小体", "自由神経終末"], correctIndex: 3, explanation: "侵害受容器は主に自由神経終末である。" },
    { id: 14, category: "感覚器", question: "平衡感覚の器官が集まっている部分を選べ。", options: ["半規管", "蝸牛", "前庭", "耳石器"], correctIndex: 2, explanation: "前庭には卵形嚢・球形嚢があり、半規管とともに平衡感覚に関与する。" },
    { id: 15, category: "感覚器", question: "真皮乳頭層に存在する感覚受容器はどれか。", options: ["パチニ小体", "マイスネル小体", "ルフィニ小体"], correctIndex: 1, explanation: "マイスネル小体は真皮乳頭層に存在し、軽い触覚に関与する。" },
    { id: 16, category: "運動器", question: "腰椎穿刺の体表指標であるヤコビー線の高さに存在しないものはどれか。", options: ["脊髄終糸", "脊髄神経", "脊髄", "椎骨"], correctIndex: 2, explanation: "ヤコビー線はおおむね第4腰椎の高さを示す。成人の脊髄本体は通常第1〜2腰椎付近で終わるため、この高さには存在しない。" },
    { id: 17, category: "神経系", question: "脊髄の後索を走る後索路のうち、上肢の感覚を大脳皮質に伝える神経経路はどれか。", options: ["薄束", "楔状束", "脊髄視床路", "外側皮質脊髄路"], correctIndex: 1, explanation: "上肢・体幹上部からの識別性触覚、振動覚、位置覚は楔状束を上行する。" },
    { id: 18, category: "神経系", question: "小脳における小脳核と歯状核の関係は以下のどれか。", options: ["小脳核と歯状核は同じものである", "小脳核と歯状核は別物である", "小脳核の1種として歯状核が存在する"], correctIndex: 2, explanation: "歯状核は小脳深部核（小脳核）の一つである。" },
    { id: 19, category: "神経系", question: "中脳下丘はどの中枢か。", options: ["視覚中枢", "視覚反射中枢", "聴覚中枢", "聴覚反射中枢"], correctIndex: 3, explanation: "中脳下丘は聴覚情報の中継と聴覚反射に関与する。" },
    { id: 20, category: "神経系", question: "パーキンソン病の典型的症状ではないものはどれか。", options: ["姿勢時振戦", "無動", "小刻み歩行", "失語"], correctIndex: 3, explanation: "無動や小刻み歩行などはパーキンソン病でみられる。失語は典型的な症状ではない。" },
    { id: 21, category: "神経系", question: "小脳皮質は何層構造であるか。", options: ["2層", "3層", "5層", "6層"], correctIndex: 1, explanation: "小脳皮質は分子層、プルキンエ細胞層、顆粒層の3層からなる。" },
    { id: 22, category: "神経系", question: "筑波大学の櫻井武先生が発見した睡眠・覚醒を制御する神経ペプチドの名称はどれか。", options: ["オレキシン", "オキシトシン", "ドパミン", "ナルコレプシン"], correctIndex: 0, explanation: "オレキシンは睡眠・覚醒、特に覚醒の維持に重要な神経ペプチドである。" },
    { id: 23, category: "神経系", question: "脳幹網様体から脊髄に伝達する神経路の名称はどれか。", options: ["上行性網様体賦活系", "網様体脊髄路", "皮質脊髄路", "脊髄視床路"], correctIndex: 1, explanation: "脳幹網様体から脊髄へ下行する経路は網様体脊髄路である。" },
    { id: 24, category: "神経系", question: "一次運動野はどの脳葉にあるか。", options: ["前頭葉", "頭頂葉", "側頭葉", "後頭葉"], correctIndex: 0, explanation: "一次運動野は前頭葉の中心前回に位置する。" },
    { id: 25, category: "神経系", question: "症状として食行動の異常がみられやすいのはどれか。", options: ["Alzheimer型認知症", "Lewy小体型認知症", "前頭側頭型認知症"], correctIndex: 2, explanation: "前頭側頭型認知症では脱抑制や常同行動とともに食行動の変化がみられることがある。" },
    { id: 26, category: "神経系", question: "運動神経線維と感覚神経線維の両方を含む脳神経はどれか。", options: ["嗅神経", "視神経", "外転神経", "迷走神経"], correctIndex: 3, explanation: "迷走神経は運動・感覚・副交感性線維を含む混合神経である。" }
    ,
    { id: 27, category: "感覚器", question: "鼓膜に付く耳小骨はどれか。", options: ["アブミ骨", "ツチ骨", "キヌタ骨"], correctIndex: 1, explanation: "ツチ骨の柄は鼓膜に付着し、振動をキヌタ骨、アブミ骨へ伝える。" },
    { id: 28, category: "感覚器", question: "平衡感覚の器官が集まっている部分はどれか。", options: ["半規管", "蝸牛", "前庭", "耳石器"], correctIndex: 2, explanation: "前庭には卵形嚢と球形嚢があり、平衡感覚に関与する。半規管も平衡感覚に関わる。" }
  ];
  window.QUIZ_DB = window.QUIZ_DB || {};
  window.QUIZ_DB.anatomy_quiz_2026_autumn = questions;
  window.getAnatomyQuizQuestionsAutumn = function () { return questions; };
})();