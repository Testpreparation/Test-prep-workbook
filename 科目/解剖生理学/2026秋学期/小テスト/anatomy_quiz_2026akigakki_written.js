/**
 * 解剖学 2026秋学期 小テスト（記述式）
 * 出典：解剖学 秋.pdf
 * 問題文はPDFの表記を維持。解答は入力判定用。
 */
(function () {
  'use strict';
  const questions = [
    { id: 1, category: "神経系", q: "海馬で短期記憶が形成される際、記憶情報が伝わる順に以下の4つを並べよ（CA1・CA3・歯状回・苔状線維）。", keyword: "歯状回→苔状線維→CA3→CA1", enableKeyboard: true, exp: "歯状回の顆粒細胞の軸索である苔状線維がCA3へ投射し、CA3からCA1へ情報が伝わる。" },
    { id: 2, category: "神経系", q: "顎関節と胸鎖関節の関節の中に存在し、関節への衝撃を吸収する機能をもつ構造物のことを（　　　　　　　　　）と呼ぶ。", keyword: "関節円板", enableKeyboard: true, exp: "顎関節と胸鎖関節には関節円板があり、関節面の適合性を高め、衝撃を分散する。" },
    { id: 3, category: "運動器", q: "軸椎（第2頸椎）にある大きな突起を（　　　　　　　　　）と呼ぶ。", keyword: "歯突起", enableKeyboard: true, exp: "軸椎の上方には歯突起があり、環椎とともに頭部の回旋運動を可能にする。" },
    { id: 4, category: "皮膚", q: "全身に分布する汗腺を（　　　　　　）汗腺と呼ぶ。", keyword: "エクリン", enableKeyboard: true, exp: "エクリン汗腺は全身に広く分布し、体温調節に関与する。" },
    { id: 5, category: "運動器", q: "ヤコビー線は（　　　　　　）の上縁を結ぶ線で、腰椎穿刺の指標として使われる。", keyword: "腸骨稜", enableKeyboard: true, exp: "左右の腸骨稜の最も高い点を結ぶ線をヤコビー線といい、おおむね第4腰椎の高さを示す。" },
    { id: 6, category: "神経系", q: "橋核の出す神経線維は中小脳脚を走行し小脳にたどり着くと、（　　　　　　　　　）という名称に変わる。", keyword: "苔状線維", enableKeyboard: true, exp: "橋核からの橋小脳線維は中小脳脚を通って小脳皮質に入り、苔状線維として終止する。" }
  ];
  window.QUIZ_DB = window.QUIZ_DB || {};
  window.QUIZ_DB.anatomy_quiz_2026_autumn_written = questions;
  window.getAnatomyQuizQuestionsAutumnWritten = function () { return questions; };
})();