/**
 * 薬理学：看護師国家試験 過去6年分（秋学期用）
 *
 * 問題データは sourceQuestions 配列に直接追加してください。
 * 対象：看護師国家試験の過去6年分／秋学期のみ
 *
 * 入力形式（正解番号は1始まり）：
 * {
 *   id: "第115回-午前-問1",
 *   exam: "第115回",
 *   session: "午前",
 *   question: "問題文",
 *   choices: ["選択肢1", "選択肢2", "選択肢3", "選択肢4"],
 *   answer: [1], // 正解番号。複数正解は [1, 3]
 *   why: "正解の解説",
 *   choiceNotes: ["選択肢1の解説", "選択肢2の解説", "選択肢3の解説", "選択肢4の解説"]
 * }
 *
 * exam / session / choiceNotes は必要に応じて入力できます。
 * 既存の読み込み処理・ファイル名は変更しないでください。
 */
(function () {
  window.QUIZ_DB = window.QUIZ_DB || {};

  // ここに過去6年分の問題を直接追加する。
  const sourceQuestions = [
    // 問題データをこの下に追加
  ];

  // 入力形式（正解番号1始まり）をNurse＋の出題形式（answersは0始まり）へ変換する。
  function convertQuestion(question, index) {
    if (!question || typeof question !== "object") return null;

    const options = Array.isArray(question.choices)
      ? question.choices
      : Array.isArray(question.options) ? question.options
      : Array.isArray(question.opts) ? question.opts : [];

    const rawAnswer = question.answer !== undefined ? question.answer
      : question.answers !== undefined ? question.answers
      : question.correctAnswers;

    const answerList = Array.isArray(rawAnswer) ? rawAnswer : [rawAnswer];
    const answers = answerList
      .map(value => {
        if (typeof value === "string" && options.includes(value)) return options.indexOf(value);
        const number = Number(value);
        if (!Number.isInteger(number)) return -1;
        return question.answer !== undefined ? number - 1 : number;
      })
      .filter(value => value >= 0 && value < options.length);

    if (!question.question && !question.q && !question.text) {
      console.warn("[Nurse＋ 看護師国家試験過去6年] 問題文がないためスキップ:", question.id || index + 1);
      return null;
    }
    if (!options.length || !answers.length || answers.length !== answerList.length) {
      console.warn("[Nurse＋ 看護師国家試験過去6年] 選択肢または正解データに不備があるためスキップ:", question.id || index + 1);
      return null;
    }

    return {
      ...question,
      id: question.id || "pharmacology-nurse-national-6years-" + (index + 1),
      q: question.q || question.question || question.text || "",
      options,
      answers: [...new Set(answers)],
      exp: question.exp || question.why || question.explanation || question.desc || "解説はありません。",
      choiceNotes: Array.isArray(question.choiceNotes) ? question.choiceNotes : [],
      enableKeyboard: false
    };
  }

  window.getPharmacologyNurseNational6YearsQuestions = function () {
    return sourceQuestions.map(convertQuestion).filter(Boolean);
  };

  // 既存の秋学期の選択・出題処理が参照するキーへ登録する。
  window.QUIZ_DB.pharmacology_nurse_national_6years =
    window.getPharmacologyNurseNational6YearsQuestions();
})();
