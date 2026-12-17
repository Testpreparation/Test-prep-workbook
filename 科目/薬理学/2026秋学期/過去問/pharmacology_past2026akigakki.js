/* 薬理学 2026年度秋学期 過去問データ
 * ここに問題を追加してください。
 * 入力形式：
 * {
 *   id: "問1",
 *   question: "問題文",
 *   choices: ["選択肢1", "選択肢2", ...],
 *   answer: [1], // 正解番号は1始まり。複数正解は [1, 3]
 *   why: "正解の解説",
 *   choiceNotes: ["選択肢1の解説", "選択肢2の解説", ...]
 * }
 */
(function () {
  window.QUIZ_DB = window.QUIZ_DB || {};

  // 問題データはこの配列に直接追加する。
  const sourceQuestions = [
    // { id: "問1", question: "問題文", choices: ["選択肢1", "選択肢2"], answer: [1], why: "解説" }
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
        // answerは1始まり、answers/correctAnswersは0始まりとして扱う。
        return question.answer !== undefined ? number - 1 : number;
      })
      .filter(value => value >= 0 && value < options.length);

    if (!options.length || !answers.length || answers.length !== answerList.length) {
      console.warn("[Nurse＋ 薬理学秋学期過去問] 問題データをスキップしました:", question.id || index + 1);
      return null;
    }

    return {
      ...question,
      id: question.id || "pharmacology-autumn-past-" + (index + 1),
      q: question.q || question.question || question.text || "",
      options,
      answers: [...new Set(answers)],
      exp: question.exp || question.why || question.explanation || question.desc || "解説はありません。",
      choiceNotes: Array.isArray(question.choiceNotes) ? question.choiceNotes : []
    };
  }

  window.getPharmacologyAutumnPastQuestions = function () {
    return sourceQuestions.map(convertQuestion).filter(Boolean);
  };

  // 既存の過去問選択・出題処理が参照するキーへ登録する。
  window.QUIZ_DB.pharmacology_past_2026_autumn =
    window.getPharmacologyAutumnPastQuestions();
})();
