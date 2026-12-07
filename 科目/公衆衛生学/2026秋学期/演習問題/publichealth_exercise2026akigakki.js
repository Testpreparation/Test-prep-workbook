// 公衆衛生学・演習問題（2026年度 秋学期）
// 問題文・選択肢・解説は提供された原文を保持し、既存のQUIZ_DB形式へ変換して登録する。
window.QUIZ_DB = window.QUIZ_DB || {};

(function () {
  const sourceQuestions = [
  {
    "questionNumber": 1,
    "question": "公衆衛生の3つの側面について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 公衆衛生の3つの側面は、健康の改善、健康の保持、サービスの改善である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 「健康の保持（Health protection）」には、健康教育やライフスタイルの改善が含まれる．",
        "isCorrect": true,
        "rationale": "健康教育・ライフスタイルは「健康の改善」に含まれる。"
      },
      {
        "text": "③ 「健康の保持」には、感染症サーベイランスとコントロールが含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 「健康の改善（Health improvement）」には、健康格差の是正が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 「サービスの改善（Improving services）」には、根拠に基づいた医療が含まれる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 2,
    "question": "WHO憲章（1948年）の健康の定義について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 健康を「良好な状態」というプラス面から捉えている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 健康とは、身体的にも精神的にも社会的にもすべて良好な状態である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 健康とは、単に疾病や虚弱でないということではない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 健康とは、身体的・精神的に良好な状態を指し、社会的な側面は含まれない．",
        "isCorrect": true,
        "rationale": "WHOの定義は身体・精神に加えて社会的側面（social well-being）を含めて総合的に健康を捉えている。"
      },
      {
        "text": "⑤ WHOの目的は、世界の人々ができる限り高い水準の健康に到達することである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 3,
    "question": "日本国憲法第25条について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 保健所の設置とその業務を直接規定している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 労働条件の最低基準を定め、労働者の生存権を保障している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 生存権を定め、国は社会福祉・社会保障・公衆衛生の向上および増進に努めなければならないとしている．",
        "isCorrect": true,
        "rationale": "第25条は生存権の規定。労働基準法は第27条第2項に基づく。保健所は地域保健法が規定する。"
      },
      {
        "text": "④ 国民に健康の保持を義務として課している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 大日本帝国憲法から引き継がれた規定である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 4,
    "question": "疾病の予防について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 小学校での禁煙教育は、一次予防にあたる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 二次予防とは、早期発見・早期治療のことである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 特定健診による生活習慣病の早期発見は、一次予防にあたる．",
        "isCorrect": true,
        "rationale": "特定健診・検診による早期発見は二次予防。"
      },
      {
        "text": "④ 乳幼児への予防接種は、一次予防にあたる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 脳卒中後のリハビリテーションは、三次予防にあたる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 5,
    "question": "ウィンスローによる公衆衛生の定義（1920年）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 公衆衛生は科学であり技術であるとした．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 公衆衛生は、医療費の削減を目的とするとした．",
        "isCorrect": true,
        "rationale": "定義に「医療費の削減」は含まれない。"
      },
      {
        "text": "③ 身体的および精神的健康と能率の増進をはかることを目的とするとした．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 疾病を予防し、寿命を延長することを目的とするとした．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 組織化された地域社会の努力を通じて行うとした．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 6,
    "question": "公衆衛生の考え方について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 公衆衛生の方法は、医療機関で行う診療行為に限られる．",
        "isCorrect": true,
        "rationale": "公衆衛生は「みんなが健康に生活できるようにする取り組み」であり、方法は問わない（法制度、環境整備、教育、医療など）。"
      },
      {
        "text": "② 何が最適な方法かは、その国や地域の状況によって異なる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ できるだけ多くの人が健康になること（死なないこと）を目指す．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 病気やけがを未然に防ぐ予防を重視する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 駅へのホームドア設置も事故予防として公衆衛生の取り組みである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 7,
    "question": "健康格差について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 個人の生活習慣のみで説明できる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 社会経済的地位によって健康状態に差があることをいう．",
        "isCorrect": true,
        "rationale": "日本でも教育歴による全死因死亡率格差は約1.5倍と報告されている。家庭環境、所得、職業、医療サービスの利用、ヘルスリテラシーなど多くの要因が関与する。"
      },
      {
        "text": "③ 日本では研究・対策・データが十分に蓄積されている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 国民皆保険制度のある国では生じない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 教育歴による全死因死亡率の差は、日本ではほとんど認められない．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 8,
    "question": "公衆衛生活動の基本について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 保健サービスまたは保健事業が、公衆衛生活動の基本のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 人口統計および保健統計が、公衆衛生活動の基本のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 試験検査と環境保健が、公衆衛生活動の基本のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 保健医療福祉計画と行政が、公衆衛生活動の基本のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 個々の患者に対する手術療法が、公衆衛生活動の基本のひとつである．",
        "isCorrect": true,
        "rationale": "基本は、統計、試験検査と環境保健、保健サービス・事業、計画と行政の4つ。"
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の理念"
    ]
  },
  {
    "questionNumber": 9,
    "question": "ペストの流行と検疫について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 14世紀に欧州でペスト（黒死病）が大流行した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② ペストの流行は、検疫の発祥に関連している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ ペスト流行地からの旅人を14日間隔離したことが、検疫の始まりである．",
        "isCorrect": true,
        "rationale": "40日間の隔離が検疫の語源。"
      },
      {
        "text": "④ ペスト流行地からの旅人は、40日間隔離された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 検疫を意味する quarantine の語源は、イタリア語の quarantina（40日）に由来する．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 10,
    "question": "近代公衆衛生の確立（イギリス）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① チャドウィックの「サニタリーレポート」（1842年）は、疾病の予防は個人の責任であると主張した．",
        "isCorrect": true,
        "rationale": "サニタリーレポートは「疾病の予防は社会の責任である」と主張した。"
      },
      {
        "text": "② 改正救貧法（新救貧法、1834年）は国家の統制による画一的な救貧政策であった．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ エリザベス救貧法（1601年）は教区を単位としていた．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 世界最初の「公衆衛生法」は1848年に制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 産業革命後、都市への人口流入により環境が悪化し、コレラなどの悪疫が流行した．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 11,
    "question": "日本の公衆衛生の歴史について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 「保健所法」は1947年に全面改正され、保健所が公衆衛生の第一線機関となった．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 1958年の国民健康保険法の改正により、同年に国民皆保険が達成された．",
        "isCorrect": true,
        "rationale": "1958年の改正で全市町村に国民健康保険事業の実施が義務化され、国民皆保険の達成は1961年。"
      },
      {
        "text": "③ 「医制」（1874年）は日本最初の衛生法規である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 「地域保健法」は1994年に成立し、市町村の役割がさらに重視された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 1858年に江戸に種痘所が設置され、西洋医学所を経て東京帝国大学医学部となった．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 12,
    "question": "わが国の公衆衛生の歴史について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 市町村保健センターは、1978年から整備が推進された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 老人保健法（1983年）は、地域保健法（1994年）より後に施行された．",
        "isCorrect": true,
        "rationale": "老人保健法（1983年）は地域保健法（1994年）より前。"
      },
      {
        "text": "③ 地域保健法は、保健所法を全面改正して1994年に成立した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 後期高齢者医療制度は、2008年に創設された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 国民皆保険は、1961年に達成された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 13,
    "question": "国勢調査（人口静態統計）と人口動態統計について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 人口動態統計は、出生・死亡・死産・婚姻・離婚を把握する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 国勢調査は、ある一時点の人口構成を表し、出生率・死亡率の分母となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 国勢調査は総務省統計局が5年ごとに実施する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 国勢調査は住民全員を対象とする全数調査である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 人口動態統計は、5年に1回、世帯を対象とした調査票により実施される．",
        "isCorrect": true,
        "rationale": "人口動態統計は厚生労働省が実施し、戸籍などの届出をもとに1年間の事象を把握する。"
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 14,
    "question": "戸籍法に基づく届出について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 死亡は、死亡が明らかになってから7日以内に届け出る．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 出生届には、出生証明書を添付する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 出生・死亡の届出をもとに、人口動態統計が作成される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 死亡届には、死亡診断書または死体検案書を添付する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 出生は、出生日から7日以内に届け出る．",
        "isCorrect": true,
        "rationale": "出生は14日以内、死亡は7日以内。"
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 15,
    "question": "乳児死亡率について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 国別・地域別の比較のための健康状態、衛生水準を表す指標となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 出生前後の医療レベル、母体の健康状態、出生後の生活環境の影響を強く受ける．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 分母には、その年の人口を用いる．",
        "isCorrect": true,
        "rationale": "分母は出生数。"
      },
      {
        "text": "④ 分子には、生後1年未満の死亡数を用いる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 出生1,000人あたりの値で表す．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 16,
    "question": "合計特殊出生率について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 現在の年齢別出生率が続いた場合に、1人の女性が一生の間に生む子どもの数に相当する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 15〜49歳の女性の年齢別出生率を合計したものである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 2.1を下回ると将来人口は減少するとされる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 将来の人口の増減を示す指標となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 人口を維持するには、合計特殊出生率が2.1を上回ると将来人口は減少する．",
        "isCorrect": true,
        "rationale": "人口置換水準は2.1前後。2.1を「下回る」と将来人口が減少する。"
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 17,
    "question": "年齢調整死亡率について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 現在、わが国の年齢調整には昭和60年（1985年）モデル人口が用いられている．",
        "isCorrect": true,
        "rationale": "約30年間用いられた昭和60年モデル人口は、平成27年（2015年）モデル人口に変更された。"
      },
      {
        "text": "② 年齢調整死亡率は、各年齢階級死亡率の重みづけ平均（加重平均）である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 年齢構成の異なる集団の死亡率を比較する場合に用いる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 粗死亡率は、高齢者の増加により高くなる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 直接法では基準（モデル）人口を用いて年齢構成をそろえる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 18,
    "question": "平均寿命・健康寿命について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 2023年の日本人の健康寿命は、男性72.57歳、女性75.45歳である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 平均寿命は、0歳時の平均余命である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 健康寿命は、平均寿命よりも長い．",
        "isCorrect": true,
        "rationale": "健康余命＋要介護期間＝平均余命であり、健康寿命は平均寿命より短い。"
      },
      {
        "text": "④ 平均余命は、ある年齢の人が平均してあと何年生きられるかの期待値である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 2023年の日本人の平均寿命は、男性81.09歳、女性87.14歳である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 19,
    "question": "有病率と罹患率について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 有病率は、対策の優先順位を決める参考になる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 罹患率は、疾患の経時的変化のモニターに有用である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 有病率は、一定期間内の新規発症者数を表す．",
        "isCorrect": true,
        "rationale": "新規発生を表すのは罹患率（発生率）。有病率は一時点の「割合」。"
      },
      {
        "text": "④ 有病率は、ある時点の集団内の疾患をもつ人の割合で、静態的な観察である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 罹患率は、一定期間における新規発症者数を人口で除したものである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 20,
    "question": "がん統計における死亡率・罹患率の算出について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 総人口とは、外国人を含めた日本の人口である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 死亡については、日本人についての集計値（人口動態統計）が通常用いられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 罹患については、外国人を含めた集計値が通常用いられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 日本人人口とは、日本人だけの人口である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 死亡率の算出には総人口、罹患率の算出には日本人人口が用いられる．",
        "isCorrect": true,
        "rationale": "死亡率は日本人人口、罹患率は総人口。"
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 21,
    "question": "世界保健機関（WHO）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 6つの地域事務局がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 本部はスイスのジュネーブにある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 日本は東南アジア地域事務局の管轄下にある．",
        "isCorrect": true,
        "rationale": "日本は西太平洋地域事務局の管轄下にある。"
      },
      {
        "text": "④ 目標は「世界の全ての人々ができる限り高い水準の健康に到達すること」である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 国際連合の保健衛生に関する専門機関である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "公衆衛生の歴史・保健統計"
    ]
  },
  {
    "questionNumber": 22,
    "question": "疫学の定義・目的について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 集団の罹患率の把握、疾患対策の樹立、対策の効果の測定に用いられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 根拠に基づく医療・看護（EBM／EBN）に科学的根拠を与える手法である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 疾病の予防、寿命の延伸、生活の質の向上を目的とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 人間集団における健康状態と関連要因の分布を明らかにする学問である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 疫学は、個人を対象として疾病の原因を明らかにする学問である．",
        "isCorrect": true,
        "rationale": "疫学の対象は個人ではなく人間集団である。"
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 23,
    "question": "疫学研究のデザインの分類について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① ランダム化比較試験は、介入疫学に分類される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 生態学的研究は、分析疫学に分類される．",
        "isCorrect": true,
        "rationale": "生態学的研究・横断研究は記述疫学。"
      },
      {
        "text": "③ 症例対照研究は、分析疫学に分類される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ コホート研究は、分析疫学に分類される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 横断研究は、記述疫学に分類される．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 24,
    "question": "コホート研究と症例対照研究について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 症例対照研究は、後向き研究デザインである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② コホート研究では、両群の罹患率または死亡率を比較する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 症例対照研究では、曝露群と非曝露群の罹患率を直接比較して相対危険度を求める．",
        "isCorrect": true,
        "rationale": "症例対照研究では罹患率を直接求められないため、オッズ比で関連の強さを評価する。"
      },
      {
        "text": "④ 症例対照研究では、症例群と対照群で過去の曝露の割合を比較し、オッズ比を求める．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ コホート研究では、曝露群と非曝露群を前向きに追跡する．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 25,
    "question": "疫学研究における誤差について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 健康労働者バイアスは、選択バイアスに分類される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 脱落バイアスは、選択バイアスに分類される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 想起バイアスは、選択バイアスに分類される．",
        "isCorrect": true,
        "rationale": "想起バイアスは情報バイアス。"
      },
      {
        "text": "④ 偶然誤差は、理想的な状況でも偶然におこるものである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 測定バイアスは、情報バイアスに分類される．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 26,
    "question": "交絡について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 交絡因子は、要因とアウトカムの中間因子である．",
        "isCorrect": true,
        "rationale": "交絡因子の3条件：①アウトカムに影響する、②要因と関連がある、③要因とアウトカムの中間因子でない。"
      },
      {
        "text": "② 交絡は因果関係の判定を妨げる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 交絡因子はアウトカムに影響を与える．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 交絡因子は要因と関連がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 疫学において性と年齢は常に交絡因子として扱われる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 27,
    "question": "信頼性と妥当性について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 内的妥当性は、研究方法の妥当性を表す．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 信頼性は、結果がどの程度安定しているかを表す．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 妥当性は、目的とする真の値をとらえているかを表す．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 理想は、信頼性・妥当性がともに高いことである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 外的妥当性とは、研究方法そのものが妥当であることをいう．",
        "isCorrect": true,
        "rationale": "外的妥当性は研究結果の汎用性に関する妥当性。研究方法の妥当性は内的妥当性。"
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 28,
    "question": "疫学の効果指標について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① オッズ比は、2つのオッズの比である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 相対危険度は、曝露群の罹患リスクの非曝露群の罹患リスクに対する比である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 寄与危険割合は、曝露群の患者のうち曝露によって罹患した者の割合である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 寄与危険度は、曝露群と非曝露群の罹患リスクの差である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 寄与危険割合は、曝露群と非曝露群の罹患リスクの比である．",
        "isCorrect": true,
        "rationale": "寄与危険割合＝(IR1−IR0)/IR1。比は相対危険度。"
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 29,
    "question": "年齢調整の方法について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 直接法には、年齢別死亡数と年齢別人口が必要である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 間接法は、年齢別人口と総死亡数がわかれば算出できる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 間接法では、標準化死亡比（SMR）を算出する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 直接法では、基準集団の年齢階級別死亡率を用いて期待死亡数を算出する．",
        "isCorrect": true,
        "rationale": "基準集団の年齢階級別死亡率から期待死亡数を求め、観察死亡数との比（SMR）を出すのは間接法。"
      },
      {
        "text": "⑤ 年齢構成の違いの影響を制御する目的で用いる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 30,
    "question": "スクリーニング検査の指標について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 特異度は、疾病なしの人を正しく陰性と判定する割合である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 感度は、疾病ありの人を正しく陽性と判定する割合である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 感度の高い検査で陰性ならば、診断は除外的であり、一次スクリーニングに適する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 特異度の高い検査で陽性ならば、診断は確定的であり、二次スクリーニングに適する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 有病率が低いほど、陽性反応的中度は高くなる．",
        "isCorrect": true,
        "rationale": "有病率が低いと偽陽性が多くなり、陽性反応的中度は低下する。"
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 31,
    "question": "がん検診について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 導入の判断には、重篤性、治療法の有無、費用対効果なども考慮する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 偽陽性者への不必要な検査や過剰診断は、不利益に含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 長期的な運用には、精度管理体制の充実が必要である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ がん検診の主な利益は、集団全体のがん死亡率を下げることである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 検査の感度・特異度が高ければ、他の条件にかかわらず導入すべきである．",
        "isCorrect": true,
        "rationale": "感度・特異度だけでなく、死亡率の低下、治療法、費用対効果などを総合的に判断する。"
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 32,
    "question": "根拠に基づく医療（EBM）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 医療者の経験や専門技能を統合する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 患者の価値観や希望を統合する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ EBMは、研究データ（エビデンス）のみに基づいて意思決定を行う．",
        "isCorrect": true,
        "rationale": "EBMは、科学的根拠・医療者の経験・患者の価値観の3要素を統合して最善の医療を目指すプロセス。"
      },
      {
        "text": "④ 1990年代初頭にカナダのマクマスター大学の研究者らによって提唱された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 最新の最善の科学的根拠を用いる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 33,
    "question": "標準治療について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 「一般的に広く行われている治療」の意味で使われることもある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 臨床試験で従来の標準治療より優れていると証明されれば、新たな標準治療となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 開発中の治療は、臨床試験で効果や副作用が評価される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 科学的根拠に基づき、現在利用できる最良の治療であることが示された治療をいう．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 最先端の治療は、常に標準治療より優れている．",
        "isCorrect": true,
        "rationale": "最先端治療が最も優れているとは限らない。"
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 34,
    "question": "医学・健康情報の情報源について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① PubMedは、アメリカ国立医学図書館（NLM）が提供する文献データベースである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 新聞記事は、必ず出典をたどることができる．",
        "isCorrect": true,
        "rationale": "新聞・一般雑誌の記事は出典がたどれないこともある。"
      },
      {
        "text": "③ 医学論文（原著）は、基本的に査読を経て出版される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 近年の政府統計は、政府統計の総合窓口（e-Stat）で入手できる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 公的データは項目と数値が中心であり、自分で統計解析をする必要がある．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "疫学"
    ]
  },
  {
    "questionNumber": 35,
    "question": "公害について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 典型7公害には、悪臭が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 典型7公害には、地盤の沈下が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 公害は、産業活動や人の日常生活により生じる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 典型7公害には、地球温暖化が含まれる．",
        "isCorrect": true,
        "rationale": "典型7公害：大気汚染、水質汚濁、土壌汚染、騒音、振動、地盤沈下、悪臭。"
      },
      {
        "text": "⑤ 公害は、加害者や被害者が不特定多数である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 36,
    "question": "わが国の公害に関連する以下の文章について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 水俣病は、熊本県水俣湾沿岸地域で生物濃縮を経た有機水銀による中毒である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 四日市ぜんそくは、硫黄酸化物による大気汚染である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 水俣病は、カドミウムによる土壌汚染である．",
        "isCorrect": true,
        "rationale": "水俣病はメチル水銀中毒。"
      },
      {
        "text": "④ 新潟水俣病は、阿賀野川流域で発生した有機水銀中毒である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ イタイイタイ病は、富山県神通川流域で発生したカドミウム中毒である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 37,
    "question": "パリ協定について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① オゾン層保護のためフロンの全廃を定めている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 2005年に採択された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 先進国のみに温室効果ガスの削減目標を課している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 世界平均気温の上昇を2℃より十分低く保ち、1.5℃に抑える努力を追求することを掲げている．",
        "isCorrect": true,
        "rationale": "2015年採択・2016年発効。すべての国が削減目標を5年ごとに提出・更新する。"
      },
      {
        "text": "⑤ 削減目標は10年ごとに提出・更新する．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 38,
    "question": "オゾン層の破壊について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① オゾン層は成層圏にあり、有害な紫外線を吸収する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 南極上空にオゾンホールが確認された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ フロンがオゾン層を破壊している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 有害な紫外線（UVB）の増加により、皮膚がん・白内障・免疫機能低下が起こりうる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ オゾン層は対流圏（地上10km未満）にあり、可視光線を吸収する．",
        "isCorrect": true,
        "rationale": "オゾン層は成層圏（地上10〜30km）にあり、有害な紫外線を吸収する。"
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 39,
    "question": "水の安全性について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 日本の水道普及率は98%台である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 衛生上の措置として、遊離残留塩素0.1mg/L以上の保持が義務付けられている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 水道水質基準は、水道法により規定されている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ レジオネラ菌は、循環型浴槽やエアコンの冷却塔で増殖する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ クリプトスポリジウムは塩素消毒が有効である．",
        "isCorrect": true,
        "rationale": "クリプトスポリジウムは塩素に強い耐性をもち、塩素消毒が無効である。"
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 40,
    "question": "大気汚染について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 光化学オキシダントは、二酸化硫黄と一酸化炭素が反応して生成される．",
        "isCorrect": true,
        "rationale": "光化学オキシダントは、二酸化窒素と炭化水素類が紫外線で光化学反応を起こして生成される（主にオゾン）。"
      },
      {
        "text": "② 光化学オキシダントは光化学スモッグの原因となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ PM2.5は粒径2.5μm以下で、呼吸器・心肺疾患への影響が大きい．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 浮遊粒子状物質は、粒径10μm以下の粒子である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 二酸化窒素は、化石燃料の燃焼、特に自動車からの排出が問題である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 41,
    "question": "環境・食品に関する法律について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 食品安全基本法は、BSEの国内発生を背景に2003年に制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 廃棄物処理法は、1970年に制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 土壌汚染対策法は、2002年に制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 環境基本法は、1953年に戦後の環境悪化を背景に制定された．",
        "isCorrect": true,
        "rationale": "環境基本法は1993年。"
      },
      {
        "text": "⑤ 食品安全委員会は、内閣府に設置されている．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 42,
    "question": "食品の安全管理について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① ポジティブリスト制度は2006年から導入された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② HACCPに沿った衛生管理は、2021年から原則すべての食品等事業者に義務化された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 残留農薬のポジティブリスト制度は、使用を禁止する農薬を列挙する方式である．",
        "isCorrect": true,
        "rationale": "使用禁止物質を列挙するのはネガティブリスト。ポジティブリストは、残留を認める農薬のみ列挙する方式。"
      },
      {
        "text": "④ 基準が規定されていない農薬には、一律基準（0.01ppm）が適用される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 食品安全委員会は内閣府に設置されている．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 43,
    "question": "廃棄物の処理について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 産業廃棄物には、燃えがら・汚泥・がれき類などがある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 一般廃棄物は、市町村の責任で処理する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 産業廃棄物は、排出した事業者の責任で処理する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 産業廃棄物は、市町村の責任で処理される．",
        "isCorrect": true,
        "rationale": "廃棄物処理法（1970年）により責任の所在が区分されている。"
      },
      {
        "text": "⑤ 感染性廃棄物は、原則として施設内で滅菌・消毒後に非感染性廃棄物として処理する．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 44,
    "question": "感染経路について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 媒介動物感染は、直接伝播に分類される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 飛沫感染は、直径5μm以下の粒子による感染である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 空気感染は、直径5μm以上の粒子による感染である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 水系感染は、年齢・性差が顕著である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 胎盤感染は垂直感染のひとつで、梅毒や風疹などが含まれる．",
        "isCorrect": true,
        "rationale": "飛沫は5μm以上・飛散距離1m程度、空気（飛沫核）感染は5μm以下。媒介動物感染は間接伝播。水系感染は年齢・性差がない。"
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 45,
    "question": "ワクチンについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 生ワクチンは、感染性を失わせた病原体の全体または一部である．",
        "isCorrect": true,
        "rationale": "生ワクチンは病原性を弱めた生きた病原体。"
      },
      {
        "text": "② 不活化ワクチンは、感染性を失わせた病原体の全体または一部である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 予防接種は、人工能動免疫の例である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ トキソイドは、細菌毒素を無毒化したものである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ mRNAワクチンは、抗原の設計情報をもつmRNAを投与し、体内で抗原を一時的に産生させる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 46,
    "question": "流行に関する用語について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① パンデミックは、世界的な大流行をいう．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② パンデミックは、特定の地域で普段から継続的に発生する状態をいう．",
        "isCorrect": true,
        "rationale": "パンデミックは世界的大流行。"
      },
      {
        "text": "③ アウトブレイクは、疾患が通常の発生率以上に発生することをいう．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ エンデミックは、特定の地域で普段から継続的に発生する風土病をいう．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ エピデミックは、限定された期間に特定の集団や地域で多発することをいう．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 47,
    "question": "インフルエンザのパンデミックについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① スペインかぜは、1918年に発生した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② アジアかぜは、1957年に発生した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 20世紀には、3回のパンデミックが発生した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 香港かぜは、1957年に発生した．",
        "isCorrect": true,
        "rationale": "香港かぜは1968年。"
      },
      {
        "text": "⑤ 2009年に、新型インフルエンザ（H1N1）がパンデミックとなった．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 48,
    "question": "新興感染症・再興感染症について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① SARSは、新興感染症である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② HIV/AIDSは、新興感染症である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ マラリアは、再興感染症である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 新型コロナウイルス感染症は、新興感染症である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 結核は、新興感染症である．",
        "isCorrect": true,
        "rationale": "結核は再興感染症。"
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 49,
    "question": "感染症法の改正について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 2006年の改正で、「人権を尊重」から「人権に配慮」へ改められた．",
        "isCorrect": true,
        "rationale": "2006年の改正で「人権に配慮」から「人権を尊重」へ（最小限度の措置の原則を明記）。"
      },
      {
        "text": "② 2007年の改正で、結核が感染症法に位置づけられた．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 2008年の改正で、「新型インフルエンザ等感染症」類型が創設された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 2003年の改正は、SARSへの対応の教訓を踏まえ、四類型から五類型に変更した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 感染症法は1998年に制定された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 50,
    "question": "検疫について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 海外から来航する船舶・航空機および入国者を対象とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 検疫法に基づいて実施される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 水際対策ともいわれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 検疫は、国内に常在する感染症の蔓延防止を主な目的とする．",
        "isCorrect": true,
        "rationale": "検疫は国内に常在しない感染症の侵入を防ぐ。"
      },
      {
        "text": "⑤ 国内に常在しない感染症の病原体の侵入を防止する．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 51,
    "question": "院内感染（医療関連感染）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 針刺し事故は、特に注意すべき院内感染のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② MRSAは、メチシリン耐性黄色ブドウ球菌である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 日和見感染は、健康な宿主に強毒の病原体が感染して発症する．",
        "isCorrect": true,
        "rationale": "日和見感染は免疫力が低下した宿主に起こる。"
      },
      {
        "text": "④ 多剤耐性菌は、抗菌薬が効きにくくなった細菌である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 菌交代現象は、抗菌薬使用後のカンジダ症などである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 52,
    "question": "性感染症について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 梅毒は、胎盤を通じた感染をしない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 性器クラミジア感染症は、日本では男女ともに最多である．",
        "isCorrect": true,
        "rationale": "主な5疾病：梅毒、性器ヘルペス、尖圭コンジローマ、淋菌感染症、性器クラミジア感染症。"
      },
      {
        "text": "③ 若年者への予防教育は不要である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 性感染症の主な5疾病に、麻疹が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 性器に潰瘍があると、HIVに感染しにくい．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "健康と環境・感染症対策"
    ]
  },
  {
    "questionNumber": 53,
    "question": "保健所と市町村保健センターについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 市町村保健センターは、広域的・専門的な業務を担う行政機関である．",
        "isCorrect": true,
        "rationale": "保健所は広域的・専門的、市町村保健センターは地域的・一般的な業務を担う。"
      },
      {
        "text": "② 保健所の設置主体には、都道府県、指定都市、中核市、政令市、特別区がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 保健所は、地域保健法に基づいて設置される行政機関である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 市町村保健センターは、地域住民に身近な保健サービスを行う施設である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 保健所長は、原則として医師である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 54,
    "question": "地域保健法について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 身近で利用頻度の高いサービスの権限を、都道府県から市町村に移譲した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 母子保健などの身近なサービスの権限が、市町村から都道府県に移譲された．",
        "isCorrect": true,
        "rationale": "権限移譲は都道府県から市町村へ。"
      },
      {
        "text": "③ 老人保健サービスと実施主体が一本化された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 生活者の立場を重視した地域保健の体系構築を基本的考え方とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 1994年に「保健所法」を全面改正して制定された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 55,
    "question": "ハイリスクアプローチとポピュレーションアプローチについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 地域住民全体の血圧を低下させる取り組みは、ポピュレーションアプローチである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② ハイリスクアプローチは、健康リスクの高い者に焦点を絞った働きかけである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 高血圧者への薬物療法は、ポピュレーションアプローチである．",
        "isCorrect": true,
        "rationale": "薬物療法はハイリスクアプローチ。"
      },
      {
        "text": "④ ポピュレーションアプローチは、人口集団全体への働きかけである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ ハイリスクとポピュレーションを同時にとらえることが重要である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 56,
    "question": "医療計画について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 保健所が策定し、根拠法は健康増進法である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 都道府県が策定し、根拠法は医療法である．",
        "isCorrect": true,
        "rationale": "医療計画は医療法に基づき都道府県が策定し、保健医療圏、基準病床数、疾病・事業ごとの医療提供体制などを定める。"
      },
      {
        "text": "③ 基準病床数は定めず、病床の削減のみ定める．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 国が全国一律の計画を策定し、都道府県は策定しない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 市町村が策定し、根拠法は地域保健法である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 57,
    "question": "国民健康づくり対策について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 第2次国民健康づくり対策（アクティブ80ヘルスプラン）は、1978年に開始された．",
        "isCorrect": true,
        "rationale": "アクティブ80ヘルスプランは1988年。"
      },
      {
        "text": "② 健康日本21（第三次）は、2024年度から2035年度までの国民健康づくり運動である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 健康日本21は、2000年に開始された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 健康日本21（第二次）の計画期間は、2013年〜2022年度である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 第1次国民健康づくり対策は、1978年に開始された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 58,
    "question": "健康日本21（第三次）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 健康寿命の延伸と健康格差の縮小を最終目標としている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 食塩摂取量の目標は、平均12g／日である．",
        "isCorrect": true,
        "rationale": "食塩摂取量の目標は平均7g／日。"
      },
      {
        "text": "③ 野菜摂取量の目標は、平均350g／日である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 個人の生活習慣改善だけでなく、社会環境の整備も進める．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 「誰一人取り残さない健康づくり」を基本的な方向のひとつとしている．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 59,
    "question": "「健康増進法」について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 国民の栄養改善その他の健康増進を図り、国民保健の向上を目的とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 保健所の設置を規定している．",
        "isCorrect": true,
        "rationale": "保健所の設置は地域保健法。"
      },
      {
        "text": "③ 国民健康・栄養調査の実施を規定している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 2003年に施行された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 「健康日本21」を法制化し、都道府県・市区町村の健康増進計画の策定を規定している．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 60,
    "question": "ヘルスプロモーションについて正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 「人々が自らの健康をコントロールし、改善できるようにするプロセス」と定義され、1986年のオタワ憲章で示された．",
        "isCorrect": true,
        "rationale": "ヘルスプロモーションは、健康づくり支援のための社会全体による環境整備を含む。"
      },
      {
        "text": "② 三次予防のみを重視する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 個人の疾病の早期発見のみを目的とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 1948年のWHO憲章で初めて示された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 行政の取り組みを中心とし、住民参画は想定しない．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 61,
    "question": "生活習慣病について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 生活習慣病は、加齢に着目した概念である．",
        "isCorrect": true,
        "rationale": "加齢に着目したのは「成人病」。生活習慣病は生活習慣の改善による一次予防に着目する。"
      },
      {
        "text": "② 慢性閉塞性肺疾患（COPD）や歯周病も含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 生活習慣病は生活習慣の改善による一次予防に着目した概念である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ かつての「成人病」は加齢に着目した概念であった．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 食習慣、運動習慣、休養、喫煙、飲酒などが発症・進行に関与する疾患群である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 62,
    "question": "たばこ規制枠組条約（FCTC）について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 喫煙率を数値で規定する国際条約である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 加熱式たばこのみを規制対象とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ たばこ製品の包装・表示について、有害影響の警告表示や含有物の表示などを定めている．",
        "isCorrect": true,
        "rationale": "日本のパッケージは海外（写真付き警告表示）と異なる。"
      },
      {
        "text": "④ 2005年にWHOの下で発効し、包装に関する規定は含まない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 受動喫煙対策については一切規定しない．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 63,
    "question": "糖尿病について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 高血糖が慢性的に持続する代謝疾患である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 健康日本21（第三次）では、治療継続者の割合の増加を目標としている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 生活習慣との関連が深く、保健対策の効果が期待される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 糖尿病の3大合併症は、網膜症、腎症、神経障害である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 糖尿病性神経障害が、人工透析導入の最大の原因である．",
        "isCorrect": true,
        "rationale": "人工透析の最大の原因は糖尿病腎症。"
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 64,
    "question": "特定健康診査・特定保健指導について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 特定健診の実施主体は、医療保険者である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 特定保健指導は、「動機付け支援」と「積極的支援」の2区分のみで構成される．",
        "isCorrect": true,
        "rationale": "特定保健指導は、情報提供・動機付け支援・積極的支援の3区分。特定健診が「リスクを見つける仕組み」、特定保健指導が「行動変容を支援する仕組み」。"
      },
      {
        "text": "③ 特定健診は、メタボリックシンドロームに着目している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 特定健診は、40〜74歳の医療保険の加入者全員を対象とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 特定健診は、高齢者医療確保法に基づく．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 65,
    "question": "わが国のがん対策・統計について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 全国がん登録は2016年に開始された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 胃がんの死亡率は、東北・北陸など日本海側で高い傾向がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 肝がんの死亡率は、東北・北陸など日本海側で高い傾向がある．",
        "isCorrect": true,
        "rationale": "肝がんは九州・西日本で高い傾向がある。"
      },
      {
        "text": "④ がん年齢調整死亡率は多くの部位で低下しているが、すい臓がんなどでは増加傾向にある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 全がんの5年相対生存率（2018年診断例）は64.8%である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "地域保健・成人保健"
    ]
  },
  {
    "questionNumber": 66,
    "question": "母子保健・子育て支援に関する法律・計画について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 少子化社会対策基本法は、2003年に制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② エンゼルプランは、1994年に策定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 母子保健法は、1965年に制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 児童虐待防止法は、1994年に制定された．",
        "isCorrect": true,
        "rationale": "児童虐待防止法は2000年。"
      },
      {
        "text": "⑤ 児童福祉法は、1947年に制定された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 67,
    "question": "こども家庭庁について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 2023年4月1日に創設された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 児童虐待防止や障害児支援も推進している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 「こどもまんなか社会」の実現を目指している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 子ども関連施策を集約する「司令塔」として位置づけられている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 母子保健は、引き続き厚生労働省のみが担当している．",
        "isCorrect": true,
        "rationale": "母子保健、子育て支援、少子化対策、児童福祉、児童虐待防止、障害児支援などをこども家庭庁が推進する。"
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 68,
    "question": "母子保健法に基づく市町村のサービスについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 市町村は、妊娠の届出をした者に母子健康手帳を交付する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 妊娠した者は、すみやかに市町村長に届け出る．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 新生児訪問指導は、保健師などが実施する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 母子健康手帳は、都道府県が交付する．",
        "isCorrect": true,
        "rationale": "母子健康手帳の交付は市町村の業務。"
      },
      {
        "text": "⑤ 1歳6か月児・3歳児健康診査は、市町村が実施主体である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 69,
    "question": "わが国の少子化の背景について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 未婚化・晩婚化が背景にある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 経済的不安が背景にある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 価値観の多様化が背景にある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 乳児死亡率の上昇が背景にある．",
        "isCorrect": true,
        "rationale": "乳児死亡率は戦後著しく低下した。"
      },
      {
        "text": "⑤ 仕事と子育ての両立困難が背景にある．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 70,
    "question": "わが国の晩婚化について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 2024年の平均初婚年齢は、夫が31.1歳である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 晩婚化は、少子化の背景要因のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 2024年の平均初婚年齢は、妻が29.8歳である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 2024年の平均初婚年齢は、夫が34.0歳、妻が32.4歳である．",
        "isCorrect": true,
        "rationale": "2024年は夫31.1歳、妻29.8歳。"
      },
      {
        "text": "⑤ 未婚化・晩婚化により、結婚する人の割合が低下している．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 71,
    "question": "高齢者保健の法制度について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 地域包括ケアシステムは1994年に創設された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 介護保険法は1989年に施行された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 老人保健法は2006年に廃止され、高齢者医療確保法に移行した．",
        "isCorrect": true,
        "rationale": "老人福祉法1963年、老人保健法1983年、介護保険法2000年施行、高齢者虐待防止法2006年施行、地域包括ケアの創設は2012年の介護保険法改正。"
      },
      {
        "text": "④ 高齢者虐待防止法は2000年に施行された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 老人福祉法は1983年に制定された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 72,
    "question": "介護保険制度について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① サービス利用者は所得に応じて1〜3割を自己負担する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 第1号被保険者は65歳以上、第2号被保険者は40〜64歳である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 保険者は、市町村および特別区である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 要介護認定の申請先は保健所である．",
        "isCorrect": true,
        "rationale": "申請先は市町村（特別区）の窓口。"
      },
      {
        "text": "⑤ 2000年4月に施行された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 73,
    "question": "要介護認定について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 一次判定は、主治医意見書をもとに介護認定審査会が行う．",
        "isCorrect": true,
        "rationale": "一次判定はコンピュータ、二次判定で主治医意見書・特記事項が追加される。"
      },
      {
        "text": "② 訪問調査（概況調査、基本調査74項目）が行われる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 要介護認定は、市町村（特別区）に申請する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 二次判定は、市町村（特別区）が設置する介護認定審査会が行う．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 一次判定は、コンピュータで行われる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 74,
    "question": "地域包括ケアシステムについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 5つの視点には、医療・介護が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 5つの視点には、教育が含まれる．",
        "isCorrect": true,
        "rationale": "5つの視点：医療・介護・予防・住まい・生活支援。"
      },
      {
        "text": "③ 高齢者が住み慣れた地域で、最期まで自分らしい暮らしを続けられるようにする仕組みである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 5つの視点には、予防が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 5つの視点には、住まいが含まれる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 75,
    "question": "高齢者の健康問題について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 独居高齢者の増加により、社会的孤立が問題となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 認知症では、アルツハイマー病が最も多い．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 誤嚥性肺炎は、嚥下機能の低下が原因となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 認知症のうち最も多いのは、血管性認知症である．",
        "isCorrect": true,
        "rationale": "認知症で最も多いのはアルツハイマー病。"
      },
      {
        "text": "⑤ フレイル・サルコペニアは、転倒・骨折・要介護のリスクを高める．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 76,
    "question": "健康危機管理について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① COVID-19への対応は、健康危機管理の代表的な事例である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 健康危機管理指針は1997年に策定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 健康危機管理の対象には、感染症、食品安全、飲料水安全、児童虐待などが含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 地域健康危機管理ガイドラインは2001年に策定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 国立健康危機管理研究機構（JIHS）は、2020年に国立感染症研究所のみを改組して設立された．",
        "isCorrect": true,
        "rationale": "JIHSは2025年に、国立感染症研究所と国立国際医療研究センターが統合して発足した。"
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 77,
    "question": "原子力災害について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 福島第一原子力発電所事故（2011年）は、INESレベル7であった．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 東海村JCO臨界事故（1999年）は、INESレベル7であった．",
        "isCorrect": true,
        "rationale": "JCO臨界事故はレベル4。"
      },
      {
        "text": "③ 東海村JCO臨界事故を受け、原子力災害対策特別措置法が制定された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 原子力発電所事故では、外部被ばくに加え、吸入・経口摂取による内部被ばくが問題となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ チェルノブイリ原子力発電所事故（1986年）は、INESレベル7であった．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 78,
    "question": "災害弱者・災害時要援護者について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 災害弱者（CWAP）には、高齢者が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 災害弱者（CWAP）には、貧困者・病人・障害者が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 災害時要援護者には、外国人や妊婦も含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 災害弱者（CWAP）には、既往のない壮年期の成人が含まれる．",
        "isCorrect": true,
        "rationale": "CWAP：子ども・女性・高齢者・貧困者・病人・障害者。"
      },
      {
        "text": "⑤ 災害弱者（CWAP）には、子どもと女性が含まれる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 79,
    "question": "災害発生から復興までの時期と対応について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 緊急対策期（〜72時間）には、仮設住宅対策が中心となる．",
        "isCorrect": true,
        "rationale": "仮設住宅対策は復旧・復興対策期の課題。"
      },
      {
        "text": "② 初動体制の確立は、災害発生後24時間以内が重要である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 緊急対策期は、生命・安全の確保や外部支援者の調整が中心である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 復旧・復興対策期は、仮設住宅対策や地域の再建、メンタルケアが必要となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 応急対策期（〜1か月）は、避難所生活での衛生管理・感染症対策が重要である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 80,
    "question": "被災者の情緒的反応について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 幻滅期は2か月〜2年間で、孤独・引きこもり・否定主義などがみられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 再建期は、喪失の受容や人生再建の模索の時期である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ ハネムーン期は2〜24週間で、強烈な連帯感や復旧への熱意がみられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 英雄期は被災後3週間くらいで、連帯感や楽観主義がみられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ ハネムーン期は、孤独、引きこもり、アルコール・薬物乱用が現れやすい時期である．",
        "isCorrect": true,
        "rationale": "孤独・引きこもり等は幻滅期。"
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 81,
    "question": "外傷後ストレス障害（PTSD）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 自然災害、戦争体験、事故などの強い精神的外傷後に生じる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 阪神・淡路大震災の被災者や地下鉄サリン事件の被害者に多くみられた．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 外傷体験の直後に起こる急性反応を指す．",
        "isCorrect": true,
        "rationale": "直後に起こる急性反応ではなく、遅れて発症する。"
      },
      {
        "text": "④ 外傷経験から1〜2週間から数か月経って発症する遅延反応である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 回避・再体験・過覚醒を症状とする．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 82,
    "question": "わが国の災害と法律・対応について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 阪神・淡路大震災を契機に、「災害対策基本法」が制定された．",
        "isCorrect": true,
        "rationale": "災害対策基本法の契機は伊勢湾台風（1959年）。"
      },
      {
        "text": "② 阪神・淡路大震災では、仮設住宅で高齢者の孤立化が進んだ．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 阪神・淡路大震災では、PTSDなど精神科領域の医療ニーズが増加した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 伊勢湾台風（1959年）は、「災害対策基本法」制定の契機となった．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 東日本大震災では、津波被害に加えて原子力災害が発生した．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 83,
    "question": "災害対策基本法について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 地方公共団体は、地域防災計画を毎年検討し、必要時に修正する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 地域防災計画は、一度策定すれば見直す必要はない．",
        "isCorrect": true,
        "rationale": "地域防災計画は毎年の検討と必要時の修正が求められる。"
      },
      {
        "text": "③ 国、都道府県、市町村、指定公共機関が防災計画の策定・実施に関与する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 防災会議や災害対策本部の設置を規定している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 防災基本計画、防災業務計画、地域防災計画を規定している．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 84,
    "question": "救援者のストレスについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 救援チームでミーティングを行い、ストレスに対処する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 基本的ストレスは、特殊な状況下での共同生活によるものである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 自らがストレス状況にいることを意識することが大切である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 外傷性ストレスは、不快で危険な環境での長時間の救援活動によるものである．",
        "isCorrect": true,
        "rationale": "外傷性ストレスは生命の危険を伴う出来事への遭遇。"
      },
      {
        "text": "⑤ 累積性ストレスは、不快で危険な環境での長時間の救援活動によるものである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "母子保健・高齢者保健・健康危機管理・災害保健"
    ]
  },
  {
    "questionNumber": 85,
    "question": "労働衛生管理について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 作業管理は、作業を適正に行うことにより健康障害の発生を予防することである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 各管理の技術的事項は、衛生管理者が担当する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 賃金管理は、労働衛生管理に含まれる．",
        "isCorrect": true,
        "rationale": "賃金は労働基準法の領域。"
      },
      {
        "text": "④ 作業環境管理は、有害要因を取り除いて良好な作業環境を確保することである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 健康管理は、健康診断とその事後措置、健康指導により健康障害を未然に防ぐことである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 86,
    "question": "労働衛生管理の具体例について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 健康管理の例として、健康診断の事後措置がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 作業管理の例として、作業環境測定がある．",
        "isCorrect": true,
        "rationale": "作業環境測定は作業環境管理。"
      },
      {
        "text": "③ 作業管理の例として、腰痛予防のための作業姿勢がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 作業管理の例として、VDT作業の注意がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 作業環境管理の例として、発生源の密閉がある．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 87,
    "question": "労働安全衛生法に基づく産業保健の体制について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 産業医は、常時50人以上の労働者を使用する事業場で選任される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 産業医は、事業者に対して勧告する権限をもつ．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 衛生推進者は、常時100人以上の労働者を使用する事業場で選任される．",
        "isCorrect": true,
        "rationale": "衛生推進者は常時10〜49人の労働者を使用する事業場で選任される。"
      },
      {
        "text": "④ 産業医は、少なくとも月1回職場巡視を行う．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 衛生管理者は、常時50人以上の労働者を使用する事業場で選任義務があり、少なくとも毎週1回職場巡視を行う．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 88,
    "question": "労働安全衛生法に基づく健康診断について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 定期健康診断は、全ての労働者に対して年1回実施する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 特殊健康診断は、有害業務に従事する労働者に対し、基本的に6か月以内ごとに1回実施する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 特殊健康診断は、すべての労働者に対して年1回実施する．",
        "isCorrect": true,
        "rationale": "特殊健診は粉じん、有機溶剤、特定化学物質、石綿、鉛、放射線、高圧室内・潜水などの有害業務従事者が対象。"
      },
      {
        "text": "④ 一般健康診断には、雇入れ時の健康診断が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 海外派遣労働者（6か月以上派遣される者）にも一般健康診断を行う．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 89,
    "question": "2014年の労働安全衛生法改正について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 胆管がん事案などの労働災害の状況を踏まえた改正である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 36協定制度が創設された．",
        "isCorrect": true,
        "rationale": "36協定は労働基準法に基づく。"
      },
      {
        "text": "③ ストレスチェック制度が創設された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 化学物質管理のあり方が見直された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 受動喫煙防止対策が推進された．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 90,
    "question": "労働基準法について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 1947年に制定され、日本国憲法第27条第2項に基づく．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 労働時間が6時間を超える場合は45分以上、8時間を超える場合は1時間以上の休憩を与える．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 原則として、1日8時間、週40時間を超えて労働させてはならない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 法定労働時間を超えて労働させる場合は、36協定を締結して労働基準監督署に届け出る必要がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 使用者は、毎週少なくとも2日の休日を与えなければならない．",
        "isCorrect": true,
        "rationale": "休日は毎週少なくとも1日、または4週間で4日以上。"
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 91,
    "question": "労働基準法の「賃金支払いの5原則」について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 賃金は、出来高に応じて随時支払う．",
        "isCorrect": true,
        "rationale": "5原則：通貨払い、直接払い、全額払い、毎月1回以上払い、一定期日払い。"
      },
      {
        "text": "② 賃金は、直接労働者に支払う．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 賃金は、毎月1回以上、一定の期日を定めて支払う．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 賃金は、全額を支払う．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 賃金は、通貨で支払う．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 92,
    "question": "労働災害について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 業務上疾病の最多は、じん肺である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 業務中の負傷のみをいい、通勤中の災害は含まれない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 労働災害による死傷者数は、近年急速に増加している．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 業務上の事由または通勤による負傷・疾病・障害・死亡をいい、認定されれば労働者災害補償保険法による労災補償の対象となる．",
        "isCorrect": true,
        "rationale": "業務上疾病で最も多いのは災害性腰痛（ぎっくり腰等）。労働災害による死傷者数は徐々に減少してきた。"
      },
      {
        "text": "⑤ 労働基準法に基づき、保険料は労働者が全額負担する．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 93,
    "question": "「労働者の心の健康の保持増進のための指針」の4つのケアについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① セルフケアとは、産業医による専門的な面接指導のことである．",
        "isCorrect": true,
        "rationale": "セルフケアは従業員自身によるストレスへの気づきと対処。"
      },
      {
        "text": "② 事業場は、「心の健康づくり計画」を策定する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ ラインによるケアは、管理監督者による職場環境等の改善と相談対応である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 事業場外資源によるケアには、従業員支援プログラム（EAP）などがある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 事業場内産業保健スタッフ等によるケアは、産業医や衛生管理者などによる専門的ケアである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 94,
    "question": "わが国の精神保健の歴史について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 精神病者監護法（1900年）は、任意入院制度を新設した．",
        "isCorrect": true,
        "rationale": "任意入院制度は精神保健法（1987年）で新設。"
      },
      {
        "text": "② 精神衛生法（1950年）は、私宅監置を禁止した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 精神保健法（1987年）は、人権擁護を重視し、任意入院制度を新設した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 精神保健福祉法（1995年）は、精神障害者保健福祉手帳制度を設けた．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 精神病院法（1919年）は、精神病院の設置の促進を求めた．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 95,
    "question": "精神保健福祉法（1995年）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 障害者の社会参加を目的に明示した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 私宅監置を制度として開始した．",
        "isCorrect": true,
        "rationale": "私宅監置は1900年の精神病者監護法で行われ、1950年の精神衛生法で禁止された。"
      },
      {
        "text": "③ 市町村の精神障害者社会復帰事業の実施など、市町村の役割が明示された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 通院患者リハビリテーション事業が法定化された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 精神障害者保健福祉手帳制度が設けられた．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 96,
    "question": "障害者施策に関する法律について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 障害者自立支援法（2006年）は、障害者の定義に難病等を追加した．",
        "isCorrect": true,
        "rationale": "難病等の追加は総合支援法（2013年）。"
      },
      {
        "text": "② 精神障害者保健福祉手帳制度は、1995年に設けられた．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 障害者自立支援法（2006年）は、身体・知的・精神の3障害を一元化した．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 障害者基本法（1993年）は、精神障害者を初めて障害者と位置づけた．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 障害者総合支援法（2013年）は、障害者の定義に難病等を追加した．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 97,
    "question": "精神保健の関係機関・職種について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 精神保健福祉センターは、すべての都道府県・指定都市に設置されている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 精神保健福祉センターは、市町村に設置され、住民に直接サービスを提供する．",
        "isCorrect": true,
        "rationale": "精神保健福祉センターは都道府県レベルで保健所を技術面から支える専門機関。"
      },
      {
        "text": "③ 精神保健福祉士は、「精神保健福祉士法」（1998年）で法制化された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 精神保健福祉センターは、保健所の活動を技術面から指導・援助する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 保健所は、地域における精神保健福祉活動の第一線機関である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 98,
    "question": "自殺の危険因子として誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 男性であること",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 精神障害（気分障害、アルコール依存など）",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 女性であること",
        "isCorrect": true,
        "rationale": "危険因子には、男性、精神障害、社会経済要因（失業・借金・離婚）、飲酒・喫煙、致死性の高い手段へのアクセスなどがある。"
      },
      {
        "text": "④ 失業や借金",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 致死性の高い自殺手段へのアクセス",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 99,
    "question": "わが国の自殺について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 男性の自殺死亡率は、60歳前後に大きなピークがある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 自殺の統計には、厚生労働省（人口動態統計）と警察庁によるものがある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 自殺手段で最も多いのは縊死（首つり）である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 自殺の手段で最も多いのは飛降りである．",
        "isCorrect": true,
        "rationale": "縊死が最多で、2番目が飛降り。"
      },
      {
        "text": "⑤ 自殺の原因として、男女とも「健康問題」が最も多い．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 100,
    "question": "自殺対策の枠組みについて誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 危機介入には、自殺の危険のある人の早期発見・治療が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 事後ケアには、企図者・家族・遺族へのサポートケアが含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ セーフティネットの構築も、枠組みのひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 予防には、自殺予防に関する知識の普及やうつ・アルコール対策が含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 事後ケアには、いのちの電話による相談が含まれる．",
        "isCorrect": true,
        "rationale": "いのちの電話は危機介入。"
      }
    ],
    "hint": "",
    "tags": [
      "産業保健・精神保健"
    ]
  },
  {
    "questionNumber": 101,
    "question": "社会保障制度について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 「社会保障制度に関する勧告」（1950年）で、4本柱が示された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 社会保険は、健康保険・厚生年金保険・介護保険・雇用保険・労災保険からなる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 公衆衛生および医療は、社会保障の4本柱のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 社会保障の4本柱は、社会保険・社会福祉・公的扶助・学校教育である．",
        "isCorrect": true,
        "rationale": "4本目は公衆衛生（医療を含む）。"
      },
      {
        "text": "⑤ 公的扶助（生活保護）は、社会保障の4本柱のひとつである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 102,
    "question": "公的扶助（生活保護）について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 保険料を拠出した者のみが給付を受けることができる．",
        "isCorrect": true,
        "rationale": "保険料の拠出を前提とするのは社会保険。公的扶助は公費で賄われる。"
      },
      {
        "text": "② 資力調査（ミーンズテスト）がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 社会保障の4本柱のひとつである．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 8つの扶助のうち、医療扶助が最も多い（約半額）．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 最低生活水準を満たせない場合に給付される最後の手段である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 103,
    "question": "社会保障制度の機能について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 社会保険は、高所得者から高額の保険料を徴収し、給付を平等にするなど所得再分配に寄与する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② リスク分散機能は、病気などの不確実なリスクの影響を社会全体で小さくする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 所得再分配機能は、所得格差を縮小させる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 所得再分配機能は、所得格差を拡大させる機能である．",
        "isCorrect": true,
        "rationale": "所得再分配は格差を縮小させる。"
      },
      {
        "text": "⑤ セーフティネット機能は、貧困の原因となる病気などに備える．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 104,
    "question": "日本の診療報酬について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 国（厚生労働大臣）が点数を定め、1点＝10円で、原則2年に1回改定される．",
        "isCorrect": true,
        "rationale": "診療報酬は公定価格で全国一律。医療機関は自らの意思で医療費を設定できない。"
      },
      {
        "text": "② 1点＝100円で、毎年改定される．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 診療報酬は、患者が医療機関に直接支払う全額である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 医療機関が自由に価格を設定できる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 保険者ごとに異なる点数が定められる．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 105,
    "question": "わが国の医療制度の特徴について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 国民皆保険により、日本に住む人は強制的に医療保険に加入する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 医療費の財源は、主に保険料である（社会保険方式）．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 保険診療は、現物給付となっている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 自由標榜制とは、患者が診療科を自由に選択できることをいう．",
        "isCorrect": true,
        "rationale": "自由標榜制は医師が診療科を自由に標榜できること。"
      },
      {
        "text": "⑤ フリーアクセスとは、患者が受診する医療機関を自由に選択できることをいう．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 106,
    "question": "医療保険について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 共済組合には、公務員・私立学校教職員が加入する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 組合管掌健康保険は、主として農業者・自営業者が加入する．",
        "isCorrect": true,
        "rationale": "組合健保は主として大企業の被用者。"
      },
      {
        "text": "③ 協会けんぽは、主として中小企業の被用者とその家族が加入する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 被用者保険は、人口の約3分の2を占める．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 国民健康保険の保険者は、市町村と特別区である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 107,
    "question": "後期高齢者医療制度について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 対象は、70歳以上の全員である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 運営主体は、市町村単独である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 財源の約5割は、被保険者の保険料である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 2000年に創設された．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 対象は、75歳以上の者と、65〜74歳で一定の障害がある者である．",
        "isCorrect": true,
        "rationale": "運営主体は都道府県（後期高齢者医療広域連合）。財源は公費約5割、後期高齢者支援金約4割、高齢者の保険料約1割。2008年創設。"
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 108,
    "question": "医療機関について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 診療所は入院病床を20床以上有する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 病院は20床以上の入院病床を有し、診療所は無床または19床以下である．",
        "isCorrect": true,
        "rationale": "病院と診療所は病床数で区別される。"
      },
      {
        "text": "③ 病院は主に外来診療のみを行う施設である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 診療所の設置には、病院と異なり医師免許が不要である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 病院は10床以上、診療所は無床または9床以下である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 109,
    "question": "公的医療保険の給付について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 人間ドックは、原則として給付対象外である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 帝王切開などの異常分娩の治療は、保険適用となる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 美容整形は、原則として給付対象外である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 正常分娩は、公的医療保険の給付対象である．",
        "isCorrect": true,
        "rationale": "正常分娩は疾病の治療目的でなく給付対象外。"
      },
      {
        "text": "⑤ 正常分娩には、出産育児一時金（原則50万円）による経済的支援がある．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 110,
    "question": "混合診療について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 保険診療のみを組み合わせた診療をいう．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 差額ベッド代は、評価療養に含まれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 原則として自由に認められている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 原則禁止であるが、評価療養や選定療養など一定の場合に限り例外的に認められている．",
        "isCorrect": true,
        "rationale": "評価療養には先進医療など、選定療養には差額ベッド代などがある。"
      },
      {
        "text": "⑤ 例外は一切認められていない．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 111,
    "question": "医療経済について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① モラルハザードとは、保険により患者の支払う価格が低いため、必要以上に医療サービスを望む現象である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② 逆選択とは、不健康な人ほど手厚い保険に加入する傾向をいう．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 逆選択とは、保険に入っているために必要以上の医療サービスを消費することである．",
        "isCorrect": true,
        "rationale": "必要以上の消費はモラルハザード。"
      },
      {
        "text": "④ 日本では国民皆保険のため、医療保険の逆選択は起こり得ない．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ リスク選択とは、保険者が低リスクの人だけに保険プランを売ろうとすることである．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 112,
    "question": "医療費の支払い方式について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 定額払い（包括払い）は、医療行為を多くするほど医療機関の収入が増える．",
        "isCorrect": true,
        "rationale": "定額払いは医療行為を減らすほど収入が増える。"
      },
      {
        "text": "② 定額払いでは、必要な医療が抑制される可能性がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 出来高払いは、医療行為を多くするほど収入が増える．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 出来高払いでは、不必要な治療や投薬が行われる可能性がある．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ DPCは、一部の入院で導入された包括支払い方式である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 113,
    "question": "アメリカの医療制度について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 国民皆保険制度はなく、無保険者がいる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "② メディケイド（Medicaid）は、低所得者向けの公的医療保険である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 民間医療保険が中心である．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 高額な医療費により、自己破産に至る例が社会問題となっている．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ メディケア（Medicare）は、低所得者向けの公的医療保険である．",
        "isCorrect": true,
        "rationale": "メディケアは高齢者・障害者向け、メディケイドは低所得者向け。"
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 114,
    "question": "イギリスの医療制度について誤っているのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 主な財源は保険料であり、医療機関は自由に受診できる．",
        "isCorrect": true,
        "rationale": "財源は税。GPのゲートキーパー制で、専門医・入院までの待機時間の長さが課題。"
      },
      {
        "text": "② NHS（国民保健サービス）と呼ばれる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 国民は居住地近くの一般家庭医（GP）に登録する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 税を財源として、ほぼ無料で医療サービスを提供する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ 専門医や大病院の受診には、原則としてGPの紹介が必要である．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  },
  {
    "questionNumber": 115,
    "question": "医療財源について正しいのはどれか．１つ選べ．",
    "answerOptions": [
      {
        "text": "① 日本、ドイツ、フランスは保険料を主な財源とし、イギリスやカナダは税を財源としている．",
        "isCorrect": true,
        "rationale": "社会保険制度では保険料を払った人に給付を受ける権利が生じる。"
      },
      {
        "text": "② 税を主とするシステムでは、税の支払いと給付を受ける権利が直結する．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "③ 日本、ドイツ、フランスは税を主な財源とする．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "④ 社会保険制度では、保険料を払わなくても同じ給付を受けられる．",
        "isCorrect": false,
        "rationale": ""
      },
      {
        "text": "⑤ イギリス、カナダは保険料を主な財源とする．",
        "isCorrect": false,
        "rationale": ""
      }
    ],
    "hint": "",
    "tags": [
      "社会保障制度・医療制度"
    ]
  }
];

  // アプリ共通形式への変換処理。問題文・選択肢・解説の内容は変更しない。
  // アプリ側の秋学期モード切替から呼び出せる取得関数を公開し、
  // 既存のQUIZ_DBキーにも登録して従来の読み込み経路との互換性を保つ。
  function convertPublicHealthExerciseQuestionsAutumn() {
    return sourceQuestions.map(item => {
      const options = item.answerOptions.map(option => option.text);
      const answers = item.answerOptions
        .map((option, index) => option.isCorrect === true ? index : -1)
        .filter(index => index !== -1);
      const correctRationales = item.answerOptions
        .filter(option => option.isCorrect === true)
        .map(option => option.rationale || "");
      return {
        id: item.questionNumber,
        q: item.question,
        question: item.question,
        options,
        answers,
        answer: answers[0],
        exp: correctRationales.join("\\n"),
        hint: item.hint || "",
        tags: Array.isArray(item.tags) ? item.tags.slice() : [],
        optionRationales: item.answerOptions.map(option => option.rationale || ""),
        enableKeyboard: false
      };
    });
  }

  // app-core.js が秋学期の演習問題を読み込む際に使用する公開関数。
  window.getPublicHealthExerciseQuestionsAutumn = convertPublicHealthExerciseQuestionsAutumn;

  // 既存画面・科目一覧との互換性を保つため、従来のキーにも登録する。
  window.QUIZ_DB = window.QUIZ_DB || {};
  window.QUIZ_DB.public_health_exercise = window.getPublicHealthExerciseQuestionsAutumn();
})();
