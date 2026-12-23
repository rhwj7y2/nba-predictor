// 我的賽前分析（手寫紀錄，從 Notion 複製；網站不會自動同步，Notion 改了要重新複製）。
// 比賽頁在「留言」上面多一張「📝 賽前分析」卡片（預設收起），只有這裡有寫到的場次才出現。
// days["台灣日期"] = { games: { "客隊@主隊"（網站用的縮寫）: 那一場 } }
// 結果不用寫：比賽打完後網站用最終比分自動判定（app.js 的 gradePick），pick 要照這些寫法：總分大 231.5（或只寫「大 231.5」）/ PHI 小 120.5 / NYK 不讓分 / MEM +6.5
// 每場：pick = 選擇、odds = 賠率（只留紀錄，網站不顯示）、reasons = [[粗體小標, 內文], ...]（Notion 沒寫小標時，小標留空字串 ""）、counter = 反向
// en = 英文版的 pick / reasons / counter（網站切到 EN 時顯示；沒寫 en 的場次，英文版會顯示中文原文）
window.NBA_ANALYSIS = {
  days: {
    "2026-11-22": {
      games: {
        "MIL@PHI": {
          pick: "PHI 小 120.5",
          odds: "1.936",
          reasons: [
            ["缺陣", "JB 缺陣，模型預估 118.8。"],
            ["連續高分", "賭徒謬論，76人近期 123、131、135、121，賭他斷。"]
          ],
          counter: "",
          en: {
            pick: "PHI Under 120.5",
            reasons: [
              ["Absences", "JB is out; the model projects 118.8."],
              ["High-scoring streak", "Gambler's fallacy: the 76ers' recent scores are 123, 131, 135, 121, and I'm betting the streak ends."]
            ],
            counter: ""
          }
        },
        "POR@NYK": {
          pick: "NYK 不讓分",
          odds: "1.65",
          reasons: [
            ["交手", "對戰歷史尼克優勢。"],
            ["防守＋主場", "尼克防守近況好，加上主場優勢。"]
          ],
          counter: "",
          en: {
            pick: "NYK Moneyline",
            reasons: [
              ["Head-to-head", "The Knicks have the edge in past meetings."],
              ["Defense + home court", "The Knicks have been defending well lately, plus they have home-court advantage."]
            ],
            counter: ""
          }
        },
        "MEM@MIN": {
          pick: "MEM +6.5",
          odds: "1.915",
          reasons: [
            ["前提", "Ty Jerome 有打，灰熊客場強。"],
            ["低分比賽", "如果分數小，容易受讓方靠得近。"]
          ],
          counter: "",
          en: {
            pick: "MEM +6.5",
            reasons: [
              ["Condition", "Assumes Ty Jerome plays; the Grizzlies are strong on the road."],
              ["Low-scoring game", "If scoring is low, the side getting points tends to stay close."]
            ],
            counter: ""
          }
        },
        "LAC@DAL": {
          pick: "DAL −5.5",
          odds: "1.956",
          reasons: [
            ["快艇防守差", "快艇防守太爛（全聯盟第 25 名），近十場均失分 122.2。"],
            ["主客場", "小牛主場 6-2，快艇客場 0-6。"]
          ],
          counter: "",
          en: {
            pick: "DAL −5.5",
            reasons: [
              ["Clippers' weak defense", "The Clippers' defense is awful (25th in the league), allowing 122.2 points per game over the last 10."],
              ["Home/road", "Mavericks 6-2 at home, Clippers 0-6 on the road."]
            ],
            counter: ""
          }
        },
        "BOS@SAC": {
          pick: "BOS −13.5",
          odds: "1.915",
          reasons: [
            ["BOS 防守", "近期賽綠讓對手比分偏低。"],
            ["攻守對位", "進攻爛的國王遇到防守好的賽綠，看好守爛。"]
          ],
          counter: "",
          en: {
            pick: "BOS −13.5",
            reasons: [
              ["BOS defense", "The Celtics have been holding opponents to low scores lately."],
              ["Offense vs. defense matchup", "The Kings' poor offense meets the Celtics' strong defense; I expect the defense to shut it down."]
            ],
            counter: ""
          }
        }
      }
    },
    "2026-11-23": {
      games: {
        "OKC@MIA": {
          pick: "總分大 231.5",
          odds: "1.956",
          reasons: [
            ["MIA 進攻火熱", "進攻每百 117.6（第 6），近 10 場得 124.3、近 5 場得 130.0。近 5 場總分 267/238/254/254/224，4 場高於 231.5。"],
            ["MIA 防守差", "防守每百 116.9（第 23），近 10 場失 119.4、近 5 場失 117.4，OKC 有得分空間（OKC 近 10 場得 116.9）。"],
            ["節奏快", "MIA 本季 pace 101.8，OKC 99.0，近 10 場 100.7 / 99.8。"]
          ],
          counter: "",
          en: {
            pick: "Total Over 231.5",
            reasons: [
              ["MIA's hot offense", "117.6 points per 100 possessions (6th); 124.3 points over the last 10 and 130.0 over the last 5. Totals in the last 5: 267/238/254/254/224, 4 of them above 231.5."],
              ["MIA's weak defense", "116.9 allowed per 100 (23rd); allowed 119.4 over the last 10 and 117.4 over the last 5, so OKC has room to score (OKC scored 116.9 over the last 10)."],
              ["Fast pace", "Season pace: MIA 101.8, OKC 99.0; last 10: 100.7 / 99.8."]
            ],
            counter: ""
          }
        },
        "DAL@UTA": {
          pick: "總分小 224.5",
          odds: "1.905",
          reasons: [
            ["兩隊都慢", "本季 pace 都是 98.7，近 5 場 97.6 / 96.4。"],
            ["近 10 場總分低", "場均總分 DAL 223.6、UTA 222.7，都低於 224.5。"],
            ["DAL 得分下滑", "近 5 場只得 106.2 分（近 10 場 110.9）。"]
          ],
          counter: "",
          en: {
            pick: "Total Under 224.5",
            reasons: [
              ["Both teams are slow", "Both have a season pace of 98.7; last 5: 97.6 / 96.4."],
              ["Low totals in the last 10", "Average game total: DAL 223.6, UTA 222.7, both below 224.5."],
              ["DAL's scoring is dropping", "Only 106.2 points over the last 5 (110.9 over the last 10)."]
            ],
            counter: ""
          }
        },
        "DEN@CHI": {
          pick: "CHI +9.5",
          odds: "1.966",
          reasons: [
            ["DEN 贏得不多", "近 5 場 4 勝 1 敗，但場均只贏 2.8 分。五場分差 +9/+4/−12/+8/+5，沒有一場贏 10 分以上。DEN 近 10 場淨勝 +3.4。"],
            ["CHI 近況", "近 5 場 3 勝 2 敗，場均得 117.6、失 110.8（淨 +6.8），得分比 DEN 近 5 場（116.4）還高。"],
            ["DEN 防守弱", "防守每百 115.6（第 19），近 5 場失 113.6。"]
          ],
          counter: "",
          en: {
            pick: "CHI +9.5",
            reasons: [
              ["DEN doesn't win by much", "4-1 in the last 5, but winning by only 2.8 on average. Margins: +9/+4/−12/+8/+5, no win by 10 or more. DEN's net margin over the last 10 is +3.4."],
              ["CHI's form", "3-2 in the last 5, scoring 117.6 and allowing 110.8 (net +6.8); that's more scoring than DEN over its last 5 (116.4)."],
              ["DEN's soft defense", "115.6 allowed per 100 (19th); 113.6 allowed over the last 5."]
            ],
            counter: ""
          }
        },
        "IND@NYK": {
          pick: "NYK −6.5",
          odds: "1.94",
          reasons: [
            ["實力差距", "NYK 實力評分 +5.1，IND −4.2。近 10 場 NYK 8-2、IND 3-7，得失分差 NYK +9.4、IND −3.9。"],
            ["NYK 防守", "防守每百 108.7（第 4），場均只失 103.1，近 10 場失 100.3。"],
            ["主客場", "IND 客場 3-5，NYK 主場 5-3。"]
          ],
          counter: "",
          en: {
            pick: "NYK −6.5",
            reasons: [
              ["Talent gap", "Team rating: NYK +5.1, IND −4.2. Last 10: NYK 8-2, IND 3-7; point differential NYK +9.4, IND −3.9."],
              ["NYK's defense", "108.7 allowed per 100 (4th); only 103.1 allowed per game, 100.3 over the last 10."],
              ["Home/road", "IND 3-5 on the road, NYK 5-3 at home."]
            ],
            counter: ""
          }
        },
        "BOS@GSW": {
          pick: "BOS −8.5",
          odds: "1.915",
          reasons: [
            ["GSW 近況差", "近 5 場 0 勝 5 敗，場均得 95.8、失 119.0（淨負 23.2），輸 28/22/21/38/7 分。"],
            ["BOS 防守", "防守每百 107.3（第 3），場均只失 103.0，近 10 場失 99.3。"],
            ["交手", "去年對戰 BOS 2 戰全勝（121:110、120:99），三季 4 勝 2 敗，平均 124.0:105.3。"]
          ],
          counter: "",
          en: {
            pick: "BOS −8.5",
            reasons: [
              ["GSW's poor form", "0-5 in the last 5, scoring 95.8 and allowing 119.0 (net −23.2); lost by 28/22/21/38/7."],
              ["BOS's defense", "107.3 allowed per 100 (3rd); only 103.0 allowed per game, 99.3 over the last 10."],
              ["Head-to-head", "BOS won both meetings last year (121:110, 120:99); 4-2 over three seasons, averaging 124.0:105.3."]
            ],
            counter: ""
          }
        }
      }
    },
    "2026-11-24": {
      games: {
        "POR@PHI": {
          pick: "PHI 小 117.5",
          odds: "1.89",
          reasons: [
            ["POR 防守好", "防守每百回合 111.2（聯盟第 8）。本季場均失 110.3，近 10 場失 110.9，近 5 場失 106.0。"],
            ["POR 近 5 場對手得分低", "97、114、106、106、107，沒有一場超過 114，5 場全在 117.5 以下。"],
            ["PHI 節奏慢", "PHI 近 5 場 PACE 97.8，低於聯盟平均 98.6。"]
          ],
          counter: "PHI 近 5 場得分是 132、121、135、131、123，沒有一場低於 121，更不用說 117.5。近 10 場場均 120.3，也高出 117.5 近 3 分。",
          en: {
            pick: "PHI Under 117.5",
            reasons: [
              ["POR defends well", "111.2 allowed per 100 possessions (8th in the league). Allowed per game: 110.3 this season, 110.9 over the last 10, 106.0 over the last 5."],
              ["POR's last 5 opponents scored little", "97, 114, 106, 106, 107: none above 114, all 5 below 117.5."],
              ["PHI's slow pace", "PHI's PACE over the last 5 is 97.8, below the league average of 98.6."]
            ],
            counter: "PHI's last 5 scores are 132, 121, 135, 131, 123: none below 121, let alone 117.5. Its 120.3 average over the last 10 is also nearly 3 points above 117.5."
          }
        },
        "CLE@CHI": {
          pick: "CHI +8.5",
          odds: "1.93",
          reasons: [
            ["淨值差小於讓分", "每百回合淨值差約 10（CLE +2.4、CHI −7.6），扣掉 CLE 客場約 2.5 分，約 7.5 分，小於 8.5。"],
            ["CLE 客場差", "CLE 客場 2-5（28.6%），近 10 場 5-5（淨勝只有 +1.5）。"],
            ["CLE 防守弱、CHI 得分高", "CLE 防守每百 116.2（第 20），近 5 場失 121.6。CHI 近 5 場場均得 121.6（含昨天的 145 分）。"]
          ],
          counter: "本季兩隊唯一一次交手（11/17），CLE 126 比 115 贏 11 分，已經超過 8.5。",
          en: {
            pick: "CHI +8.5",
            reasons: [
              ["Net rating gap is smaller than the spread", "The per-100 net rating gap is about 10 (CLE +2.4, CHI −7.6); take off about 2.5 for CLE playing on the road and it's about 7.5, less than 8.5."],
              ["CLE struggles on the road", "CLE is 2-5 on the road (28.6%) and 5-5 over the last 10 (net margin only +1.5)."],
              ["CLE's weak defense, CHI's scoring", "CLE allows 116.2 per 100 (20th) and gave up 121.6 over the last 5. CHI averaged 121.6 over the last 5 (including yesterday's 145)."]
            ],
            counter: "In their only meeting this season (11/17), CLE won 126-115, by 11, already more than 8.5."
          }
        },
        "LAC@HOU": {
          pick: "總分大 223.5",
          odds: "1.905",
          reasons: [
            ["HOU 進攻第一", "HOU ORTG 122.0（第 1），近 10 場得 116.5、近 5 場得 125.0。"],
            ["LAC 防守差", "LAC DRTG 118.0（第 25），近 10 場失 120.5、場均失 117.6。"],
            ["近 10 場總分高", "近 10 場場均總分 LAC 234.5、HOU 228.7，平均 231.6，高於 223.5。"]
          ],
          counter: "HOU 節奏聯盟倒數第 5 : 本季 96.9、近 10 場 95.9。",
          en: {
            pick: "Total Over 223.5",
            reasons: [
              ["HOU's No. 1 offense", "HOU ORTG 122.0 (1st); 116.5 points over the last 10, 125.0 over the last 5."],
              ["LAC's weak defense", "LAC DRTG 118.0 (25th); 120.5 allowed over the last 10, 117.6 per game."],
              ["High totals in the last 10", "Average total over the last 10: LAC 234.5, HOU 228.7, a combined average of 231.6, above 223.5."]
            ],
            counter: "HOU's pace is 5th from the bottom of the league: 96.9 this season, 95.9 over the last 10."
          }
        },
        "SAS@SAC": {
          pick: "SAC 小 105.5",
          odds: "1.905",
          reasons: [
            ["SAS 防守第 2", "SAS DRTG 106.7（第 2），場均只失 105.4，近 10 場失 103.3。"],
            ["SAC 進攻倒數", "SAC ORTG 107.4（第 29），場均只得 106.8，近 10 場得 105.3。"],
            ["SAC 主場差", "SAC 主場 1-9，近 5 場 1-4，只得 103.6 分。"]
          ],
          counter: "Wembanyama 出賽成疑，他的 +/- 是 +17.8。他缺陣的話，SAS 的防守（聯盟第 2）會變弱，SAC 比較容易超過 105.5。",
          en: {
            pick: "SAC Under 105.5",
            reasons: [
              ["SAS's No. 2 defense", "SAS DRTG 106.7 (2nd); only 105.4 allowed per game, 103.3 over the last 10."],
              ["SAC's bottom-tier offense", "SAC ORTG 107.4 (29th); only 106.8 points per game, 105.3 over the last 10."],
              ["SAC is poor at home", "SAC is 1-9 at home and 1-4 in the last 5, scoring only 103.6."]
            ],
            counter: "Wembanyama is questionable, and his +/- is +17.8. If he sits, SAS's defense (2nd in the league) gets weaker and SAC is more likely to top 105.5."
          }
        },
        "UTA@LAL": {
          pick: "UTA +13.5",
          odds: "1.966",
          reasons: [
            ["LAL 贏得不多", "LAL 近 5 場 4-1，淨勝只有 +2.6（115.0:112.4），五場分差 +2/−12/+4/+8/+11，沒有一場贏超過 13 分。"],
            ["UTA 近況", "UTA 近 5 場淨勝 +3.4（111.6:108.2）。"],
            ["交手", "11/19 UTA 才贏過 LAL（109:97，UTA 贏 12 分）。"]
          ],
          counter: "UTA 昨天主場 114 比 116 輸 DAL，今天背靠背打客場。",
          en: {
            pick: "UTA +13.5",
            reasons: [
              ["LAL doesn't win by much", "LAL is 4-1 in the last 5 with a net margin of just +2.6 (115.0:112.4). Margins: +2/−12/+4/+8/+11, no win by more than 13."],
              ["UTA's form", "UTA's net margin over the last 5 is +3.4 (111.6:108.2)."],
              ["Head-to-head", "UTA just beat LAL on 11/19 (109:97, a 12-point win)."]
            ],
            counter: "UTA lost 114-116 to DAL at home yesterday and plays on the road today on a back-to-back."
          }
        }
      }
    },
    "2026-11-25": {
      games: {
        "DET@ORL": {
          pick: "DET 不讓分",
          odds: "1.75",
          reasons: [
            ["攻守都比較強", "每百回合 DET 得 115.4（第 13）、失 110.5（第 5）；ORL 得 111.4（第 24）、失 115.6（第 17）。"],
            ["客場打得比對方主場好", "DET 客場 7 勝 3 敗（70%），ORL 主場 1 勝 5 敗（16.7%）。"],
            ["近 10 場得失分", "DET 115.5 : 112.6（+2.9），ORL 109.4 : 110.6（−1.2）。"]
          ],
          counter: "DET 近 5 場 2 勝 3 敗，108.6 : 110.2，最近兩場都輸；Duncan Robinson（場均 17.4 分，+7.6）缺陣。",
          en: {
            pick: "DET Moneyline",
            reasons: [
              ["Better on both ends", "Per 100 possessions, DET scores 115.4 (13th) and allows 110.5 (5th); ORL scores 111.4 (24th) and allows 115.6 (17th)."],
              ["Better on the road than the opponent is at home", "DET is 7-3 on the road (70%); ORL is 1-5 at home (16.7%)."],
              ["Scoring over the last 10", "DET 115.5 : 112.6 (+2.9), ORL 109.4 : 110.6 (−1.2)."]
            ],
            counter: "DET is 2-3 in the last 5 (108.6 : 110.2) and lost the last two; Duncan Robinson (17.4 points per game, +7.6) is out."
          }
        },
        "BOS@WAS": {
          pick: "WAS +10.5",
          odds: "1.885",
          reasons: [
            ["BOS 最近很少贏超過 10.5 分", "近 5 場只有一場（131 : 94），另外 4 場連輸，輸 1、1、4、10 分。"],
            ["WAS 近況", "3 連勝（98 : 94、103 : 99、116 : 96），近 5 場有 3 場沒有輸到 11 分以上。"],
            ["場地", "BOS 主場 6 勝 1 敗，客場只有 5 勝 5 敗，這場在 WAS 主場打。"]
          ],
          counter: "實力差很多 : 近 10 場 BOS 108.6 : 97.2（+11.4），WAS 111.5 : 120.5（−9.0）。近三季交手 BOS 11 勝 0 敗，平均贏 20.4 分。",
          en: {
            pick: "WAS +10.5",
            reasons: [
              ["BOS rarely wins by more than 10.5 lately", "Only once in the last 5 (131 : 94); the other 4 were straight losses, by 1, 1, 4 and 10."],
              ["WAS's form", "3 straight wins (98 : 94, 103 : 99, 116 : 96); in 3 of the last 5 they didn't lose by 11 or more."],
              ["Venue", "BOS is 6-1 at home but only 5-5 on the road, and this game is at WAS."]
            ],
            counter: "Huge talent gap: over the last 10, BOS 108.6 : 97.2 (+11.4), WAS 111.5 : 120.5 (−9.0). BOS is 11-0 against them over the last three seasons, winning by 20.4 on average."
          }
        },
        "DAL@DEN": {
          pick: "總分小 233.5",
          odds: "1.925",
          reasons: [
            ["平均得失分推出來比較低", "用整季得失分平均，兩隊合計約 228.6；用近 10 場約 229.4，都比 233.5 低 4 分以上。"],
            ["DAL 近 5 場總分", "230、210、210、225、244，有 4 場低於 233.5，平均 223.8。"],
            ["DEN 節奏慢", "本季 PACE 97.3，近 10 場也是 97.3，低於聯盟平均 98.5。DAL 本季是 98.8，近 10 場 98.4。"]
          ],
          counter: "DEN 攻擊強、防守差 : 每百回合得 118.6（第 5）、失 116.8（第 22）。近 5 場場均 122.0 分，兩隊合計平均 241.0（有一場是 11/23 延長賽的 296）。近三季交手平均合計 237.9，比 233.5 高。",
          en: {
            pick: "Total Under 233.5",
            reasons: [
              ["Scoring averages point lower", "Season scoring averages put the combined total around 228.6; the last 10 put it around 229.4. Both are more than 4 points below 233.5."],
              ["DAL totals, last 5", "230, 210, 210, 225, 244: 4 below 233.5, average 223.8."],
              ["DEN's slow pace", "PACE is 97.3 this season and also 97.3 over the last 10, below the league average of 98.5. DAL is 98.8 this season, 98.4 over the last 10."]
            ],
            counter: "DEN has a strong offense and a weak defense: 118.6 scored (5th) and 116.8 allowed (22nd) per 100. It averages 122.0 points over the last 5, with an average combined total of 241.0 (including the 296 in the 11/23 overtime game). Head-to-head totals over the last three seasons average 237.9, above 233.5."
          }
        }
      }
    },
    "2026-11-26": {
      games: {
        "MIA@PHI": {
          pick: "MIA +1.5",
          odds: "1.915",
          reasons: [
            ["近況好很多", "MIA 7 連勝，近 10 場 8 勝 2 敗、122.1 : 118.2（+3.9）；PHI 近 10 場 118.8 : 120.1（−1.3）。"],
            ["近 10 場有 8 場能過 +1.5", "只輸給湖人和勇士兩場。"],
            ["整季實力很接近", "每百回合淨值 PHI +1.8、MIA +1.2，網站預測也只差 0.6 分。"]
          ],
          counter: "MIA 最近 5 連勝全在主場，這場是客場；PHI 主場 7 勝 3 敗。",
          en: {
            pick: "MIA +1.5",
            reasons: [
              ["Much better form", "MIA has won 7 straight and is 8-2 over the last 10, 122.1 : 118.2 (+3.9); PHI is 118.8 : 120.1 (−1.3) over its last 10."],
              ["Would have covered +1.5 in 8 of the last 10", "The only two losses were to the Lakers and Warriors."],
              ["Evenly matched over the season", "Net rating per 100: PHI +1.8, MIA +1.2; the site's prediction also has them only 0.6 points apart."]
            ],
            counter: "MIA's last 5 straight wins all came at home, and this one is on the road; PHI is 7-3 at home."
          }
        },
        "CLE@NYK": {
          pick: "CLE 小 108.5",
          odds: "1.875",
          reasons: [
            ["NYK 防守", "每百回合失分 108.4（第 4），近 10 場有 9 場對手沒超過 108 分。"],
            ["節奏最慢", "NYK PACE 94.7，跟 BOS 並列聯盟最慢。"],
            ["NYK 會把對手壓到平均以下", "11 月有紀錄的 11 場，每一場的對手都低於自己的本季場均，平均少 13.3 分（BKN −21、MIL −25、POR −21、MIN −17）。CLE 本季場均 118.2，少 13.3 分就是約 104.9，低於 108.5。"]
          ],
          counter: "CLE 11 月 6 場客場只有 1 場在 108 分以下，對 NYK 的客場那場拿了 115 分。",
          en: {
            pick: "CLE Under 108.5",
            reasons: [
              ["NYK's defense", "108.4 allowed per 100 possessions (4th); in 9 of the last 10, the opponent didn't score more than 108."],
              ["Slowest pace", "NYK's PACE is 94.7, tied with BOS for the slowest in the league."],
              ["NYK holds opponents below their average", "In all 11 recorded November games, the opponent scored below its own season average, by 13.3 points on average (BKN −21, MIL −25, POR −21, MIN −17). CLE averages 118.2 this season; 13.3 fewer is about 104.9, below 108.5."]
            ],
            counter: "Only 1 of CLE's 6 road games in November ended with 108 points or fewer, and they scored 115 in the road game against NYK."
          }
        },
        "MIN@OKC": {
          pick: "MIN +1.5",
          odds: "1.93",
          reasons: [
            ["防守第一", "MIN 每百回合失分 104.9，聯盟第 1；OKC 得分 114.6，第 14。"],
            ["近況", "MIN 近 10 場 8 勝 2 敗，114.3 : 104.3（+10.0）；OKC 4 勝 6 敗，近 5 場 2 勝 3 敗。"],
            ["整季淨值", "每百回合 MIN +10.6、OKC +3.2，網站預測 MIN 贏 3.2 分。"]
          ],
          counter: "MIN 近 10 場有 8 場在主場，而 OKC 主場 6 勝 1 敗。DK 的不讓分也是看好 OKC。",
          en: {
            pick: "MIN +1.5",
            reasons: [
              ["No. 1 defense", "MIN allows 104.9 per 100 possessions, 1st in the league; OKC's offense is at 114.6, 14th."],
              ["Form", "MIN is 8-2 over the last 10, 114.3 : 104.3 (+10.0); OKC is 4-6, and 2-3 in the last 5."],
              ["Season net rating", "Per 100: MIN +10.6, OKC +3.2; the site predicts MIN by 3.2."]
            ],
            counter: "8 of MIN's last 10 games were at home, while OKC is 6-1 at home. DK's moneyline also favors OKC."
          }
        },
        "PHX@HOU": {
          pick: "PHX +9.5",
          odds: "1.881",
          reasons: [
            ["PHX 很少大輸", "近 10 場只有一場輸 10 分以上，8 勝 2 敗、115.1 : 109.4（+5.7）。"],
            ["HOU 不常大勝", "近 10 場只有 4 場贏 10 分以上，6 勝 4 敗。"],
            ["交手", "本季碰過一次，PHX 102 : 99 贏；網站預測 HOU 只贏 8.3 分。"]
          ],
          counter: "HOU 主場 8 勝 1 敗，每百回合得分 121.9 是聯盟第 1。",
          en: {
            pick: "PHX +9.5",
            reasons: [
              ["PHX rarely loses big", "Only one loss by 10 or more in the last 10; 8-2, 115.1 : 109.4 (+5.7)."],
              ["HOU doesn't often win big", "Only 4 wins by 10 or more in the last 10; 6-4."],
              ["Head-to-head", "They've met once this season, and PHX won 102 : 99; the site predicts HOU by only 8.3."]
            ],
            counter: "HOU is 8-1 at home, and its 121.9 points per 100 possessions is 1st in the league."
          }
        },
        "SAS@POR": {
          pick: "SAS −2.5",
          odds: "1.915",
          reasons: [
            ["客場沒輸過", "SAS 客場 8 勝 0 敗。"],
            ["近 10 場", "SAS 9 勝 1 敗，118.2 : 102.9（+15.3），9 場贏球都超過 2.5 分；POR 5 勝 5 敗（+3.2）。"],
            ["攻守都在前段", "每百回合得分 119.5（第 4）、失分 107.1（第 2）；本季在 POR 主場贏過 125 : 103。"]
          ],
          counter: "Wembanyama、Fox 都是 questionable，上面的數字含他們有打的比賽；網站預測 SAS 只贏 1.0 分，過不了 2.5。",
          en: {
            pick: "SAS −2.5",
            reasons: [
              ["Unbeaten on the road", "SAS is 8-0 on the road."],
              ["Last 10", "SAS is 9-1, 118.2 : 102.9 (+15.3), and all 9 wins were by more than 2.5; POR is 5-5 (+3.2)."],
              ["Top tier on both ends", "119.5 scored (4th) and 107.1 allowed (2nd) per 100; already won 125 : 103 at POR this season."]
            ],
            counter: "Wembanyama and Fox are both questionable, and the numbers above include games they played; the site predicts SAS by only 1.0, which wouldn't cover 2.5."
          }
        }
      }
    },
    "2026-11-28": {
      games: {
        "MIA@NYK": {
          pick: "MIA 不讓分",
          odds: "2.379",
          reasons: [
            ["近況", "MIA 近 10 場 8-2，近 5 場 4-1，場均 125.8 分。"],
            ["進攻", "MIA 進攻效率 117.6，排第 7；場均得 119.7 分，比 NYK 的 109.6 多 10 分。"],
            ["盃賽形勢", "MIA 只要贏，就是組第一或外卡人選，這場一定全力拚。"]
          ],
          counter: "NYK 目前 6 連勝，近 5 場 5-0，主場 7-3。防守排第 4，近 5 場平均只失 101 分。",
          en: {
            pick: "MIA Moneyline",
            reasons: [
              ["Form", "MIA is 8-2 over the last 10 and 4-1 over the last 5, averaging 125.8 points."],
              ["Offense", "MIA's offensive rating is 117.6, 7th; it scores 119.7 per game, 10 more than NYK's 109.6."],
              ["NBA Cup stakes", "A win makes MIA the group winner or a wild-card candidate, so they'll go all out."]
            ],
            counter: "NYK has won 6 straight, is 5-0 over the last 5 and 7-3 at home. Its defense ranks 4th, allowing only 101 on average over the last 5."
          }
        },
        "PHI@IND": {
          pick: "總分大 229.5",
          odds: "1.886",
          reasons: [
            ["PHI 近 10 場總分高", "PHI 近 10 場平均得 118.7、失 119.9，總分 238.6，比盤口高 9 分。"],
            ["PHI 近 5 場總分", "258、237、261、239、215，有 4 場超過 229.5。"],
            ["IND 節奏快、失分多", "IND 節奏 100.5，排第 4；近 5 場平均失 122.2 分。"]
          ],
          counter: "看整季，PHI 場均總分 228.0（115.1 + 112.9），IND 是 228.1，兩隊都略低於 229.5。",
          en: {
            pick: "Total Over 229.5",
            reasons: [
              ["PHI's high totals over the last 10", "PHI averaged 118.7 scored and 119.9 allowed over the last 10, a total of 238.6, 9 points above the line."],
              ["PHI totals, last 5", "258, 237, 261, 239, 215: 4 above 229.5."],
              ["IND plays fast and gives up a lot", "IND's pace is 100.5, 4th; it allowed 122.2 on average over the last 5."]
            ],
            counter: "Over the full season, PHI's games average 228.0 total points (115.1 + 112.9) and IND's 228.1, both slightly below 229.5."
          }
        },
        "ATL@BOS": {
          pick: "ATL +8.5",
          odds: "1.93",
          reasons: [
            ["ATL 近況", "ATL 近 10 場 8-2，目前 4 連勝，客場 6-3。"],
            ["防守對比", "ATL 防守排第 6，近 5 場平均只失 107.4 分。BOS 近 5 場 1-4，只得 104 分。"],
            ["盃賽形勢", "ATL 贏就拿組第一、輸就出局，是生死戰。BOS 就算輸，也幾乎確定拿外卡。"]
          ],
          counter: "BOS 主場 6-1，防守排第 2，平均只失 102.9 分。",
          en: {
            pick: "ATL +8.5",
            reasons: [
              ["ATL's form", "ATL is 8-2 over the last 10, has won 4 straight, and is 6-3 on the road."],
              ["Defense comparison", "ATL's defense ranks 6th, allowing only 107.4 on average over the last 5. BOS is 1-4 over its last 5, scoring only 104."],
              ["NBA Cup stakes", "Do or die for ATL: win and take the group, lose and they're out. Even with a loss, BOS is all but certain to get the wild card."]
            ],
            counter: "BOS is 6-1 at home with the 2nd-ranked defense, allowing only 102.9 on average."
          }
        },
        "LAL@SAS": {
          pick: "總分小 226.5",
          odds: "1.895",
          reasons: [
            ["SAS 防守", "SAS 防守排第 3，近 10 場平均只失 103.6 分。"],
            ["SAS 比賽總分低", "SAS 近 10 場總分平均 220.5（116.9 + 103.6），整季 223.3，都低於 226.5。"],
            ["節奏慢", "兩隊近 10 場節奏 SAS 97.1、LAL 97.5。LAL 近 5 場有 3 場總分不到 211（206、210、203）。"]
          ],
          counter: "LAL 進攻排第 3，整季場均總分 232.1（119.4 + 112.7），比盤口高 5.6 分。",
          en: {
            pick: "Total Under 226.5",
            reasons: [
              ["SAS's defense", "SAS's defense ranks 3rd, allowing only 103.6 on average over the last 10."],
              ["Low totals in SAS games", "SAS's totals average 220.5 over the last 10 (116.9 + 103.6) and 223.3 for the season, both below 226.5."],
              ["Slow pace", "Pace over the last 10: SAS 97.1, LAL 97.5. 3 of LAL's last 5 had totals under 211 (206, 210, 203)."]
            ],
            counter: "LAL's offense ranks 3rd; its season average total is 232.1 (119.4 + 112.7), 5.6 above the line."
          }
        },
        "GSW@POR": {
          pick: "POR −9.5",
          odds: "1.915",
          reasons: [
            ["GSW 客場差", "GSW 客場 2-7。最近三個客場分別輸 21、22、28 分（94-115、94-116、98-126）。"],
            ["GSW 近況", "GSW 近 5 場平均得 100.6、失 110.8。"],
            ["POR 防守", "POR 防守排第 7，場均失 110.4。今天 Curry 確定缺陣。"]
          ],
          counter: "GSW 剛主場連贏兩場（88-87 贏 BOS、129-110 贏 SAC）；POR 主場只有 4-2，近 10 場 6-4。",
          en: {
            pick: "POR −9.5",
            reasons: [
              ["GSW struggles on the road", "GSW is 2-7 on the road, losing the last three road games by 21, 22 and 28 (94-115, 94-116, 98-126)."],
              ["GSW's form", "Over the last 5, GSW averaged 100.6 scored and 110.8 allowed."],
              ["POR's defense", "POR's defense ranks 7th, allowing 110.4 per game. Curry is ruled out today."]
            ],
            counter: "GSW just won two straight at home (88-87 over BOS, 129-110 over SAC); POR is only 4-2 at home and 6-4 over the last 10."
          }
        }
      }
    },
    "2026-11-29": {
      games: {
        "ORL@WAS": {
          pick: "WSH +3.5",
          odds: "1.992",
          reasons: [
            ["交手", "11/23 WSH 主場贏 ORL 116-96，贏了 20 分。"],
            ["ORL 進攻差", "ORL 整季場均只得 107.4 分，近 5 場更低，只有 105.2，進攻效率排第 26。這場 Banchero 確定缺陣。"],
            ["近 5 場淨勝分", "WSH 是 −0.6（110.6:111.2），ORL 是 −6.2（105.2:111.4）。"]
          ],
          counter: "ORL 客場 6-4；WSH 主場只有 3-6，近 10 場 3-7，場均失 119.7 分。",
          en: {
            pick: "WSH +3.5",
            reasons: [
              ["Head-to-head", "On 11/23, WSH beat ORL 116-96 at home, a 20-point win."],
              ["ORL's weak offense", "ORL averages only 107.4 points this season and even less over the last 5, just 105.2; its offensive rating ranks 26th. Banchero is ruled out for this game."],
              ["Net margin, last 5", "WSH is at −0.6 (110.6:111.2), ORL at −6.2 (105.2:111.4)."]
            ],
            counter: "ORL is 6-4 on the road; WSH is only 3-6 at home and 3-7 over the last 10, allowing 119.7 per game."
          }
        },
        "BKN@CHA": {
          pick: "總分大 212.5",
          odds: "1.945",
          reasons: [
            ["BKN 防守差", "BKN 防守排第 29，近 10 場場均失 124.2 分，近 5 場失 122.6 分。"],
            ["BKN 比賽總分高", "BKN 比賽整季場均總分 229.4，近 10 場 237.2，都比盤口高很多。"],
            ["近 5 場總分", "過 212.5 的場次 BKN 4 場（244、224、258、224），CHA 3 場（218、232、228）。"]
          ],
          counter: "CHA 節奏 94.6，全聯盟最慢，近 10 場更慢，只有 94.1。整季場均只得 100.9 分，進攻效率排第 30。",
          en: {
            pick: "Total Over 212.5",
            reasons: [
              ["BKN's weak defense", "BKN's defense ranks 29th; it allowed 124.2 per game over the last 10 and 122.6 over the last 5."],
              ["High totals in BKN games", "BKN's games average 229.4 total points this season and 237.2 over the last 10, both well above the line."],
              ["Totals, last 5", "Games over 212.5: 4 for BKN (244, 224, 258, 224), 3 for CHA (218, 232, 228)."]
            ],
            counter: "CHA's pace is 94.6, slowest in the league, and even slower over the last 10 at just 94.1. It scores only 100.9 per game, with the 30th-ranked offensive rating."
          }
        },
        "IND@CHI": {
          pick: "IND +1.5",
          odds: "1.915",
          reasons: [
            ["CHI 主場差", "CHI 主場 2-6，比客場 4-6 還差。IND 客場 3-6。"],
            ["CHI 防守漏", "CHI 整季場均失 122.6 分，防守效率 119.4。整季淨勝分 CHI −6.2，比 IND 的 −4.4 還差。"],
            ["CHI 常打接近比賽", "CHI 近 10 場有 5 場分差在 6 分以內（−6、−5、−4、−6、+2）。IND 輸 1 分也算過。"]
          ],
          counter: "IND 近 5 場 1-4，場均 108.2 : 118.2，淨勝分 −10.0。昨天主場 87-111 輸 PHI 24 分，今天又是背靠背。CHI 近 5 場 3-2，近 10 場淨勝分 +3.3，IND 是 −5.7。",
          en: {
            pick: "IND +1.5",
            reasons: [
              ["CHI is poor at home", "CHI is 2-6 at home, even worse than its 4-6 on the road. IND is 3-6 on the road."],
              ["CHI's leaky defense", "CHI allows 122.6 per game this season with a 119.4 defensive rating. Season net margin: CHI −6.2, worse than IND's −4.4."],
              ["CHI plays lots of close games", "5 of CHI's last 10 were decided by 6 points or fewer (−6, −5, −4, −6, +2). IND covers even if it loses by 1."]
            ],
            counter: "IND is 1-4 over the last 5, 108.2 : 118.2 per game, a −10.0 net margin. It lost at home to PHI 87-111 yesterday, by 24, and is on a back-to-back today. CHI is 3-2 over the last 5 and +3.3 net over the last 10; IND is −5.7."
          }
        },
        "OKC@MIL": {
          pick: "MIL +12.5",
          odds: "1.895",
          reasons: [
            ["OKC 近況差", "OKC 近 5 場 1-4，目前 3 連敗，客場 4-7。"],
            ["OKC 贏不多", "OKC 近 5 場只贏過一場，而且只贏 6 分，沒有一場贏超過 12.5。這場 Holmgren、Jalen Williams、Mara 都確定缺陣。"],
            ["MIL 輸得不多", "MIL 近 5 場分差是 −10、−3、+5、−7、−15，有 4 場在 12.5 分以內。"]
          ],
          counter: "MIL 2-18，主場 1-9，近 10 場 1-9，防守排第 28，場均失 119.8 分。",
          en: {
            pick: "MIL +12.5",
            reasons: [
              ["OKC's poor form", "OKC is 1-4 over the last 5, has lost 3 straight, and is 4-7 on the road."],
              ["OKC isn't winning by much", "OKC won only once in the last 5, by just 6, with no win by more than 12.5. Holmgren, Jalen Williams and Mara are all ruled out for this game."],
              ["MIL isn't losing by much", "MIL's last 5 margins are −10, −3, +5, −7, −15: 4 of them within 12.5."]
            ],
            counter: "MIL is 2-18, 1-9 at home and 1-9 over the last 10, with the 28th-ranked defense, allowing 119.8 per game."
          }
        },
        "PHI@HOU": {
          pick: "HOU 大 116.5",
          odds: "1.875",
          reasons: [
            ["HOU 進攻第一", "HOU 進攻效率 121.9，全聯盟第 1。整季場均 118 分、近 10 場 118.1、近 5 場 117，都高於 116.5。"],
            ["PHI 背靠背", "PHI 昨天才打完 IND，今天背靠背。"],
            ["PHI 缺三主力", "PHI 這場 Embiid、LeBron、Jaylen Brown 都確定缺陣，近 10 場場均已經失 116.7 分。"]
          ],
          counter: "HOU 節奏 96.8，排第 25，近 10 場更慢，只有 96.3。近 5 場只有 2 場超過 116.5，最近兩個主場都剛好 116 分。",
          en: {
            pick: "HOU Over 116.5",
            reasons: [
              ["HOU's No. 1 offense", "HOU's offensive rating is 121.9, 1st in the league. It averages 118 points this season, 118.1 over the last 10 and 117 over the last 5, all above 116.5."],
              ["PHI on a back-to-back", "PHI played IND just yesterday, so today is a back-to-back."],
              ["PHI missing three starters", "Embiid, LeBron and Jaylen Brown are all ruled out for PHI, which already allowed 116.7 per game over the last 10."]
            ],
            counter: "HOU's pace is 96.8, 25th, and slower over the last 10 at just 96.3. Only 2 of the last 5 went over 116.5, and it scored exactly 116 in each of the last two home games."
          }
        }
      }
    },
    "2026-11-30": {
      games: {
        "MIA@CLE": {
          pick: "CLE 小 119.5",
          odds: "1.936",
          reasons: [
            ["MIA 近期防守", "MIA 近 10 場場均只失 114.4 分，近 5 場 113.8 分。"],
            ["CLE 得分", "整季場均 117.4，近 10 場 115.7，都低於 119.5。最近兩場只得 108、102。"],
            ["交手＋節奏", "過去三季交手 CLE 平均只得 115.1 分。CLE 近 10 場 PACE 97.4，偏慢。"]
          ],
          counter: "CLE 主場近 5 場有 4 場超過 119.5（127、126、121、128）。本季交手 CLE 得 121。",
          en: {
            pick: "CLE Under 119.5",
            reasons: [
              ["MIA's recent defense", "MIA has allowed just 114.4 per game over the last 10 and 113.8 over the last 5."],
              ["CLE's scoring", "CLE averages 117.4 this season and 115.7 over the last 10, both under 119.5. It scored only 108 and 102 in the last two games."],
              ["Head-to-head and pace", "CLE averaged just 115.1 points in meetings over the past three seasons. CLE's pace over the last 10 is a slow 97.4."]
            ],
            counter: "CLE went over 119.5 in 4 of its last 5 home games (127, 126, 121, 128). It scored 121 in this season's meeting."
          }
        },
        "BOS@SAS": {
          pick: "SAS −4.5",
          odds: "1.992",
          reasons: [
            ["進攻差距", "近 10 場 ORTG SAS 118.3（聯盟第 6），BOS 只有 114.2（第 18）。整季場均得分 SAS 116.3、BOS 110.9。"],
            ["近況", "SAS 近 10 場 8-2、近 5 場 4-1。BOS 近 5 場 1-4，近 5 場 ORTG 105.7，聯盟最後。"],
            ["SAS 贏得多", "SAS 近 10 場 8 勝裡有 7 場贏 5 分以上（26、5、38、8、12、23、16）。"]
          ],
          counter: "BOS 近 5 場 DRTG 104.0（聯盟第 2），輸的 4 場都在 4 分以內（4、1、1、1）。",
          en: {
            pick: "SAS −4.5",
            reasons: [
              ["Offense gap", "Offensive rating over the last 10: SAS 118.3 (6th in the league), BOS only 114.2 (18th). Season scoring average: SAS 116.3, BOS 110.9."],
              ["Recent form", "SAS is 8-2 over the last 10 and 4-1 over the last 5. BOS is 1-4 over the last 5, with a 105.7 offensive rating in that span, last in the league."],
              ["SAS wins by plenty", "7 of SAS's 8 wins in the last 10 were by 5 points or more (26, 5, 38, 8, 12, 23, 16)."]
            ],
            counter: "BOS's defensive rating over the last 5 is 104.0 (2nd in the league), and all 4 losses were by 4 points or fewer (4, 1, 1, 1)."
          }
        },
        "ATL@NYK": {
          pick: "NYK 小 111.5",
          odds: "1.89",
          reasons: [
            ["NYK 得分低", "整季場均 109.4，近 10 場 108.9，近 5 場 107.6，都低於 111.5。"],
            ["ATL 防守", "ATL 近 5 場 DRTG 101.0，聯盟第 1，場均只失 99.6。"],
            ["NYK 節奏慢", "NYK PACE 94.9，近 10 場 94.0。近 10 場有 6 場得分低於 111.5。"]
          ],
          counter: "NYK 近 10 場有 4 場超過 111.5（117、112、113、121），其中 3 場在主場。ATL PACE 101.5 偏快，整季場均失 112.1。",
          en: {
            pick: "NYK Under 111.5",
            reasons: [
              ["NYK's low scoring", "NYK averages 109.4 this season, 108.9 over the last 10 and 107.6 over the last 5, all under 111.5."],
              ["ATL's defense", "ATL's defensive rating over the last 5 is 101.0, 1st in the league, allowing just 99.6 per game."],
              ["NYK's slow pace", "NYK's pace is 94.9, and 94.0 over the last 10. It scored under 111.5 in 6 of the last 10."]
            ],
            counter: "NYK went over 111.5 in 4 of the last 10 (117, 112, 113, 121), 3 of them at home. ATL plays fast at a 101.5 pace and allows 112.1 per game this season."
          }
        },
        "DEN@TOR": {
          pick: "總分大 223.5",
          odds: "1.915",
          reasons: [
            ["交手", "本季 DEN 128 : 109 TOR（237 分）。過去三季平均 118.8 : 114.2（233.0 分）。"],
            ["兩隊近期進攻", "近 5 場 ORTG DEN 119.8（聯盟第 3）、TOR 119.4（第 4）；DRTG DEN 第 21、TOR 第 22。"],
            ["DEN 比賽總分", "DEN 近 5 場有 3 場超過 223.5（257、296、227）。"]
          ],
          counter: "TOR 節奏很慢，近 10 場 PACE 92.6，近 5 場 90.6。TOR 近 10 場只有 4 場總分超過 223.5。",
          en: {
            pick: "Total Over 223.5",
            reasons: [
              ["Head-to-head", "This season DEN 128 : 109 TOR (237 total). The average over the past three seasons is 118.8 : 114.2 (233.0 total)."],
              ["Both offenses lately", "Offensive rating over the last 5: DEN 119.8 (3rd in the league), TOR 119.4 (4th). Defensive rating: DEN 21st, TOR 22nd."],
              ["DEN's game totals", "3 of DEN's last 5 games went over 223.5 (257, 296, 227)."]
            ],
            counter: "TOR plays very slow: a 92.6 pace over the last 10 and 90.6 over the last 5. Only 4 of TOR's last 10 games had a total over 223.5."
          }
        },
        "MIN@SAC": {
          pick: "總分大 220.5",
          odds: "1.93",
          reasons: [
            ["MIN 近期進攻", "MIN 近 5 場 ORTG 116.4（聯盟第 11，上升中），整季場均得 115.8。"],
            ["SAC 防守差", "SAC DRTG 121.0，聯盟第 30，場均失 119.9。SAC 近 10 場有 7 場總分超過 220.5。"],
            ["交手", "過去三季平均 118.5 : 115.0（233.5 分）。"]
          ],
          counter: "MIN DRTG 105.8，聯盟第 1，場均只失 106.2。MIN 近 10 場只有 4 場總分超過 220.5，Edwards、Ball 缺陣。",
          en: {
            pick: "Total Over 220.5",
            reasons: [
              ["MIN's recent offense", "MIN's offensive rating over the last 5 is 116.4 (11th in the league and rising), and it averages 115.8 points this season."],
              ["SAC's poor defense", "SAC's defensive rating is 121.0, 30th in the league, allowing 119.9 per game. 7 of SAC's last 10 games had a total over 220.5."],
              ["Head-to-head", "The average over the past three seasons is 118.5 : 115.0 (233.5 total)."]
            ],
            counter: "MIN's defensive rating is 105.8, 1st in the league, allowing just 106.2 per game. Only 4 of MIN's last 10 games had a total over 220.5, and Edwards and Ball are out."
          }
        }
      }
    },
    "2026-12-01": {
      games: {
        "DEN@DET": {
          pick: "DEN 大 108.5",
          odds: "1.875",
          reasons: [
            ["DEN 進攻", "整季場均得 115.6 分，比 108.5 高 7 分。近 5 場 ORTG 120.2，聯盟第 2。"],
            ["DEN 近期得分", "近 10 場有 5 場超過 108.5（123、116、133、151、120）。"],
            ["DEN 客場得分", "客場 7-3。近 10 場 6 個客場有 4 場得分超過 108.5。"]
          ],
          counter: "DET 整季場均只失 106.8 分，近 5 場節奏只有 93.4，很慢。DEN 背靠背，昨天客場只得 105 分輸 TOR。",
          en: {
            pick: "DEN Over 108.5",
            reasons: [
              ["DEN's offense", "DEN averages 115.6 points this season, 7 more than 108.5. Its offensive rating over the last 5 is 120.2, 2nd in the league."],
              ["DEN's recent scoring", "DEN topped 108.5 in 5 of its last 10 games (123, 116, 133, 151, 120)."],
              ["DEN's road scoring", "DEN is 7-3 on the road. It topped 108.5 in 4 of the 6 road games among its last 10."]
            ],
            counter: "DET allows just 106.8 per game this season, and its pace over the last 5 is only 93.4, very slow. DEN is on a back-to-back and scored just 105 in a road loss to TOR yesterday."
          }
        },
        "OKC@BKN": {
          pick: "OKC −8.5",
          odds: "1.895",
          reasons: [
            ["BKN 防守最差", "DRTG 120.9 聯盟第 30，近 10 場 127.8 也是第 30，場均失 119.0 分。"],
            ["BKN 常大輸", "近 10 場輸 7 場，其中 6 場輸 12 分以上（37、19、12、30、26、24）。"],
            ["BKN 主場差", "BKN 主場 1-6。實力評分 OKC +2.9，BKN −8.0。"]
          ],
          counter: "OKC 4 連敗，近 10 場 2-8，客場只有 4-8。近 5 場 DRTG 122.5，聯盟第 28。",
          en: {
            pick: "OKC −8.5",
            reasons: [
              ["BKN's league-worst defense", "BKN's defensive rating is 120.9, 30th in the league; over the last 10 it's 127.8, also 30th. It allows 119.0 per game."],
              ["BKN often loses big", "BKN lost 7 of its last 10, 6 of them by 12 points or more (37, 19, 12, 30, 26, 24)."],
              ["BKN's poor home form", "BKN is 1-6 at home. Team rating: OKC +2.9, BKN −8.0."]
            ],
            counter: "OKC has lost 4 straight, is 2-8 over the last 10 and only 4-8 on the road. Its defensive rating over the last 5 is 122.5, 28th in the league."
          }
        },
        "LAL@HOU": {
          pick: "LAL +7.5",
          odds: "1.93",
          reasons: [
            ["LAL 進攻效率", "整季 ORTG 118.8，聯盟第 3，場均得 117.4 分。"],
            ["LAL 防守", "近 5 場 DRTG 105.2（聯盟第 2），近 10 場 110.4（第 6）。"],
            ["LAL 很少大輸", "近 10 場只輸 2 場（12 分、3 分），輸超過 7.5 分的只有 1 場。"]
          ],
          counter: "HOU 主場 10-1，近 10 場 ORTG 126.2，聯盟第 1。HOU 近 10 場有 6 場贏 8 分以上。LAL 背靠背。",
          en: {
            pick: "LAL +7.5",
            reasons: [
              ["LAL's offensive efficiency", "LAL's offensive rating this season is 118.8, 3rd in the league, and it averages 117.4 points."],
              ["LAL's defense", "LAL's defensive rating is 105.2 over the last 5 (2nd in the league) and 110.4 over the last 10 (6th)."],
              ["LAL rarely loses big", "LAL lost only 2 of its last 10 (by 12 and 3), just 1 of them by more than 7.5."]
            ],
            counter: "HOU is 10-1 at home, with a 126.2 offensive rating over the last 10, 1st in the league. HOU won 6 of its last 10 by 8 points or more. LAL is on a back-to-back."
          }
        },
        "BOS@DAL": {
          pick: "總分大 217.5",
          odds: "1.905",
          reasons: [
            ["DAL 比賽總分高", "DAL 近 10 場有 8 場總分超過 217.5。"],
            ["DAL 進攻升溫", "5 連勝，近 5 場 ORTG 118.0，聯盟第 7。整季場均得 112.8、失 111.7，加起來 224.5。"],
            ["BOS 背靠背", "昨天在 SAS 失 126 分，今天連打第二場。"]
          ],
          counter: "BOS 節奏 95.2，很慢。近 5 場 ORTG 105.8，聯盟最後。BOS 近 10 場有 4 場總分不到 195（191、193、175、173）。",
          en: {
            pick: "Total Over 217.5",
            reasons: [
              ["DAL's high-scoring games", "8 of DAL's last 10 games had a total over 217.5."],
              ["DAL's offense heating up", "DAL has won 5 straight, with a 118.0 offensive rating over the last 5, 7th in the league. It scores 112.8 and allows 111.7 per game this season, 224.5 combined."],
              ["BOS on a back-to-back", "BOS allowed 126 points at SAS yesterday and plays its second straight game today."]
            ],
            counter: "BOS's pace is 95.2, very slow. Its offensive rating over the last 5 is 105.8, last in the league. 4 of BOS's last 10 games had a total under 195 (191, 193, 175, 173)."
          }
        },
        "SAS@MIL": {
          pick: "總分小 228.5",
          odds: "1.915",
          reasons: [
            ["SAS 防守", "DRTG 107.0，聯盟第 2，場均只失 105.5。近 5 場 DRTG 105.3，第 3。"],
            ["MIL 進攻差", "ORTG 109.9，聯盟第 27，場均只得 109.0。"],
            ["SAS 比賽總分", "SAS 近 10 場有 6 場總分低於 228.5。"]
          ],
          counter: "MIL 防守 DRTG 120.5，聯盟第 28，場均失 119.4。MIL 近 10 場有 5 場總分超過 228.5（235、267、238、261、230）。",
          en: {
            pick: "Total Under 228.5",
            reasons: [
              ["SAS's defense", "SAS's defensive rating is 107.0, 2nd in the league, allowing just 105.5 per game. Over the last 5 it's 105.3, 3rd."],
              ["MIL's poor offense", "MIL's offensive rating is 109.9, 27th in the league, and it averages only 109.0 points."],
              ["SAS's game totals", "6 of SAS's last 10 games had a total under 228.5."]
            ],
            counter: "MIL's defensive rating is 120.5, 28th in the league, allowing 119.4 per game. 5 of MIL's last 10 games had a total over 228.5 (235, 267, 238, 261, 230)."
          }
        }
      }
    },
    "2026-12-02": {
      games: {
        "MEM@PHI": {
          pick: "總分大 226.5",
          odds: "1.915",
          reasons: [
            ["兩隊進攻", "MEM ORTG 120.8，聯盟第 2；PHI 近 10 場 ORTG 120.7，第 4。"],
            ["PHI 防守差", "PHI 近 10 場 DRTG 121.5（第 27），近 5 場 119.9（第 26）。"],
            ["PHI 比賽總分", "PHI 近 10 場有 6 場總分超過 226.5（235、255、258、237、261、239）。"]
          ],
          counter: "MEM 近 5 場節奏只有 94.1，ORTG 掉到 113.9，近 5 場只有 1 場總分超過 226.5。",
          en: {
            pick: "Total Over 226.5",
            reasons: [
              ["Both offenses", "MEM's offensive rating is 120.8, 2nd in the league; PHI's offensive rating over the last 10 is 120.7, 4th."],
              ["PHI's poor defense", "PHI's defensive rating over the last 10 is 121.5 (27th), and 119.9 over the last 5 (26th)."],
              ["PHI's game totals", "6 of PHI's last 10 games had a total over 226.5 (235, 255, 258, 237, 261, 239)."]
            ],
            counter: "MEM's pace over the last 5 is only 94.1 and its offensive rating has dropped to 113.9. Only 1 of its last 5 games had a total over 226.5."
          }
        },
        "ATL@MIA": {
          pick: "總分小 235.5",
          odds: "1.93",
          reasons: [
            ["ATL 防守", "ATL 近 5 場 DRTG 102.6，聯盟第 1；近 10 場 108.9，第 5。"],
            ["ATL 比賽總分低", "ATL 近 5 場有 4 場總分低於 235.5（229、208、204、173）。"],
            ["ATL 節奏變慢", "ATL 近 5 場 PACE 97.4，比整季的 101.3 慢不少。"]
          ],
          counter: "MIA 近 10 場 ORTG 123.2，聯盟第 3。MIA 近 10 場有 6 場總分超過 235.5。",
          en: {
            pick: "Total Under 235.5",
            reasons: [
              ["ATL's defense", "ATL's defensive rating over the last 5 is 102.6, 1st in the league; over the last 10 it's 108.9, 5th."],
              ["ATL's low-scoring games", "4 of ATL's last 5 games had a total under 235.5 (229, 208, 204, 173)."],
              ["ATL's slowing pace", "ATL's pace over the last 5 is 97.4, quite a bit slower than its season mark of 101.3."]
            ],
            counter: "MIA's offensive rating over the last 10 is 123.2, 3rd in the league. 6 of MIA's last 10 games had a total over 235.5."
          }
        },
        "TOR@HOU": {
          pick: "總分大 216.5",
          odds: "1.905",
          reasons: [
            ["HOU 比賽總分", "HOU 近 10 場有 9 場總分超過 216.5。"],
            ["HOU 進攻", "ORTG 122.7，聯盟第 1；近 10 場 126.6，也是第 1。整季場均得 118.2。"],
            ["TOR 近期進攻升溫", "TOR 近 5 場 ORTG 120.0，聯盟第 2。最近兩場得 124、118。"]
          ],
          counter: "TOR 近 10 場節奏 92.2，聯盟最慢。HOU 背靠背。",
          en: {
            pick: "Total Over 216.5",
            reasons: [
              ["HOU's game totals", "9 of HOU's last 10 games had a total over 216.5."],
              ["HOU's offense", "Offensive rating 122.7, 1st in the league; 126.6 over the last 10, also 1st. It averages 118.2 points this season."],
              ["TOR's offense heating up", "TOR's offensive rating over the last 5 is 120.0, 2nd in the league. It scored 124 and 118 in the last two games."]
            ],
            counter: "TOR's pace over the last 10 is 92.2, slowest in the league. HOU is on a back-to-back."
          }
        },
        "LAC@PHX": {
          pick: "LAC 大 107.5",
          odds: "1.846",
          reasons: [
            ["本季交手", "11/11 LAC 在 PHX 客場得 110 分，超過 107.5。"],
            ["PHX 防守", "DRTG 116.8，聯盟第 22，場均失 114.8。"],
            ["PHX 近期失分", "PHX 目前 3 連敗，近 5 場有 4 場失分超過 107.5（119、116、113、112）。"]
          ],
          counter: "LAC 近 5 場沒有一場得分超過 107.5（100、104、97、104、103）。近 5 場 ORTG 107.2，聯盟第 29，7 連敗。",
          en: {
            pick: "LAC Over 107.5",
            reasons: [
              ["This season's meeting", "On 11/11 LAC scored 110 on the road at PHX, above 107.5."],
              ["PHX's defense", "Defensive rating 116.8, 22nd in the league, allowing 114.8 per game."],
              ["PHX's recent points allowed", "PHX has lost 3 straight and allowed more than 107.5 in 4 of its last 5 (119, 116, 113, 112)."]
            ],
            counter: "LAC didn't top 107.5 in any of its last 5 (100, 104, 97, 104, 103). Its offensive rating over the last 5 is 107.2, 29th in the league, and it has lost 7 straight."
          }
        },
        "MIN@POR": {
          pick: "POR −2.5",
          odds: "1.885",
          reasons: [
            ["POR 近況", "4 連勝，近 5 場 4-1，主場 6-2。"],
            ["POR 進攻", "ORTG 117.5，聯盟第 6；MIN 只有 115.4，第 12。POR 近 5 場 ORTG 117.0。"],
            ["POR 主場", "近 10 場 4 個主場全贏，而且都贏 3 分以上（10、5、22、3）。"]
          ],
          counter: "本季兩次交手都是 MIN 贏（106-98、106-105）。MIN DRTG 聯盟第 1，近 5 場 ORTG 118.7，第 4。",
          en: {
            pick: "POR −2.5",
            reasons: [
              ["POR's form", "4 straight wins, 4-1 over the last 5, 6-2 at home."],
              ["POR's offense", "Offensive rating 117.5, 6th in the league; MIN's is only 115.4, 12th. POR's offensive rating over the last 5 is 117.0."],
              ["POR at home", "POR won all 4 home games among its last 10, each by 3 points or more (10, 5, 22, 3)."]
            ],
            counter: "MIN won both meetings this season (106-98, 106-105). MIN has the league's No. 1 defensive rating, and its offensive rating over the last 5 is 118.7, 4th."
          }
        }
      }
    },
    "2026-12-03": {
      games: {
        "DEN@PHI": {
          pick: "DEN 小 117.5",
          odds: "1.846",
          reasons: [
            ["", "DEN 整季場均得 114.7，比 117.5 低 3 分。"],
            ["", "DEN 近 5 場 ORTG 掉到 113.9（聯盟第 14），最近兩場只得 105、99。"],
            ["", "PHI 近 5 場 DRTG 114.5（第 16），比近 10 場的 119.0 好不少。"]
          ],
          counter: "PHI 近 10 場 DRTG 119.0（聯盟第 24），有 5 場失分超過 117.5。PHI 背靠背，主力如果休息，DEN 比較好得分。",
          en: {
            pick: "DEN Under 117.5",
            reasons: [
              ["", "DEN averages 114.7 points this season, 3 below 117.5."],
              ["", "DEN's offensive rating over the last 5 has dropped to 113.9 (14th in the league), and it scored only 105 and 99 in the last two games."],
              ["", "PHI's defensive rating over the last 5 is 114.5 (16th), much better than its 119.0 over the last 10."]
            ],
            counter: "PHI's defensive rating over the last 10 is 119.0 (24th in the league), and it allowed more than 117.5 in 5 of those games. PHI is on a back-to-back; if its starters rest, DEN will find it easier to score."
          }
        },
        "ORL@DAL": {
          pick: "總分小 219.5",
          odds: "1.895",
          reasons: [
            ["", "ORL 近 5 場有 4 場總分低於 219.5（212、190、207、209）。"],
            ["", "ORL 近 5 場 PACE 92.1，近 10 場 94.3，整季 96.0。"],
            ["", "ORL 整季場均只得 107.9，ORTG 聯盟第 23。"]
          ],
          counter: "DAL 近 10 場有 8 場總分超過 219.5，DAL 節奏 98.8。",
          en: {
            pick: "Total Under 219.5",
            reasons: [
              ["", "4 of ORL's last 5 games had a total under 219.5 (212, 190, 207, 209)."],
              ["", "ORL's pace is 92.1 over the last 5, 94.3 over the last 10 and 96.0 for the season."],
              ["", "ORL averages only 107.9 points this season, with the 23rd-ranked offensive rating in the league."]
            ],
            counter: "8 of DAL's last 10 games had a total over 219.5, and DAL's pace is 98.8."
          }
        },
        "LAL@NOP": {
          pick: "總分小 228.5",
          odds: "1.94",
          reasons: [
            ["", "LAL 最近 5 場總分全部低於 228.5（210、203、195、198、215）。"],
            ["", "LAL 近 5 場 DRTG 107.9（聯盟第 5），近 10 場 110.5（第 6），近 5 場節奏只有 93.1。"],
            ["", "NOP 近 5 場 ORTG 107.5（聯盟第 28），近 10 場 110.3（第 27）。"]
          ],
          counter: "NOP 防守 DRTG 118.6（聯盟第 26），場均失 120.4。",
          en: {
            pick: "Total Under 228.5",
            reasons: [
              ["", "LAL's last 5 games all had a total under 228.5 (210, 203, 195, 198, 215)."],
              ["", "LAL's defensive rating is 107.9 over the last 5 (5th in the league) and 110.5 over the last 10 (6th), and its pace over the last 5 is only 93.1."],
              ["", "NOP's offensive rating is 107.5 over the last 5 (28th in the league) and 110.3 over the last 10 (27th)."]
            ],
            counter: "NOP's defensive rating is 118.6 (26th in the league), allowing 120.4 per game."
          }
        },
        "TOR@SAS": {
          pick: "TOR 大 100.5",
          odds: "1.89",
          reasons: [
            ["", "TOR 近 10 場有 8 場超過 100.5，最近三場 124、118、114。"],
            ["", "TOR 近 5 場 ORTG 120.0，聯盟第 3。"],
            ["", "SAS 近 10 場有 7 場失分超過 100.5。"]
          ],
          counter: "SAS 防守 DRTG 108.1（聯盟第 3），場均只失 106.7。TOR 節奏 92.2，聯盟最慢，又背靠背。",
          en: {
            pick: "TOR Over 100.5",
            reasons: [
              ["", "TOR topped 100.5 in 8 of its last 10 games, scoring 124, 118 and 114 in the last three."],
              ["", "TOR's offensive rating over the last 5 is 120.0, 3rd in the league."],
              ["", "SAS allowed more than 100.5 in 7 of its last 10 games."]
            ],
            counter: "SAS's defensive rating is 108.1 (3rd in the league), allowing just 106.7 per game. TOR's pace is 92.2, the slowest in the league, and it's on a back-to-back."
          }
        },
        "NYK@MIL": {
          pick: "NYK 小 114.5",
          odds: "1.875",
          reasons: [
            ["", "NYK 近 10 場有 8 場低於 114.5，整季場均只得 109.7。"],
            ["", "NYK 整季 PACE 95.3，近 10 場 95.9。"],
            ["", "MIL 近 10 場只有 4 場失分超過 114.5。"]
          ],
          counter: "MIL 防守 DRTG 120.6（聯盟第 28），場均失 119.7。NYK 近 5 場有 2 場超過 114.5（121、117）。",
          en: {
            pick: "NYK Under 114.5",
            reasons: [
              ["", "NYK scored under 114.5 in 8 of its last 10 games and averages only 109.7 this season."],
              ["", "NYK's pace is 95.3 for the season and 95.9 over the last 10."],
              ["", "Only 4 of MIL's last 10 games allowed more than 114.5."]
            ],
            counter: "MIL's defensive rating is 120.6 (28th in the league), allowing 119.7 per game. NYK topped 114.5 in 2 of its last 5 (121, 117)."
          }
        }
      }
    },
    "2026-12-04": {
      games: {
        "WAS@MIA": {
          pick: "總分小 232.5",
          odds: "1.93",
          reasons: [
            ["", "WSH 近 5 場有 4 場總分低於 232.5（192、212、207、218）。"],
            ["", "WSH 打得很慢，節奏近 10 場 95.3，近 5 場 94.2。"],
            ["", "MIA 進攻在降溫，近 5 場 ORTG 掉到 114.6，這 5 場只有 2 場得分超過 121。"]
          ],
          counter: "MIA 近 10 場有 6 場總分超過 232.5。WSH 近 10 場 DRTG 122.5（聯盟第 29），守不住的話分數會很高。",
          en: {
            pick: "Total Under 232.5",
            reasons: [
              ["", "4 of WSH's last 5 games had a total under 232.5 (192, 212, 207, 218)."],
              ["", "WSH plays very slowly: a 95.3 pace over the last 10 and 94.2 over the last 5."],
              ["", "MIA's offense is cooling off: its offensive rating over the last 5 has dropped to 114.6, and it topped 121 points in only 2 of those 5 games."]
            ],
            counter: "6 of MIA's last 10 games had a total over 232.5. WSH's defensive rating over the last 10 is 122.5 (29th in the league); if it can't stop anyone, the score will be high."
          }
        },
        "CLE@CHI": {
          pick: "CHI +3.5",
          odds: "1.945",
          reasons: [
            ["", "CLE 客場只有 2-7，目前 4 連敗，最近三個客場分別輸 12、14、19 分。"],
            ["", "CLE 最近防守很差，近 10 場 DRTG 122.3（第 28），近 5 場 122.7（第 29）。"],
            ["", "CHI 4 連勝，近 5 場 ORTG 123.3，聯盟第 2。"]
          ],
          counter: "CHI 整季 DRTG 118.9（聯盟第 27），場均失 121.5 分。CHI 這 4 連勝有 3 場只贏 1、2、6 分。",
          en: {
            pick: "CHI +3.5",
            reasons: [
              ["", "CLE is only 2-7 on the road and has lost 4 straight, losing its last three road games by 12, 14 and 19."],
              ["", "CLE's recent defense is poor: a 122.3 defensive rating over the last 10 (28th) and 122.7 over the last 5 (29th)."],
              ["", "CHI has won 4 straight, with a 123.3 offensive rating over the last 5, 2nd in the league."]
            ],
            counter: "CHI's defensive rating this season is 118.9 (27th in the league), allowing 121.5 per game. 3 of CHI's 4 straight wins were by just 1, 2 and 6 points."
          }
        },
        "UTA@POR": {
          pick: "UTA 小 107.5",
          odds: "1.823",
          reasons: [
            ["", "UTA 很容易失誤，場均 17.4 次，聯盟第 29。"],
            ["", "POR 最近防守很好，近 10 場 DRTG 108.0（第 5），場均只失 106.8 分。阻攻場均 5.8 次，聯盟第 2。"],
            ["", "UTA 整季 ORTG 108.8（聯盟第 28），場均只得 108.3 分。9 個客場有 4 場得分不到 107.5（97、100、100、94）。"]
          ],
          counter: "UTA 近 10 場有 6 場得分超過 107.5，近 5 個客場也有 4 場超過（118、132、109、114）。近 10 場 ORTG 113.3，比整季高很多。",
          en: {
            pick: "UTA Under 107.5",
            reasons: [
              ["", "UTA turns the ball over a lot: 17.4 per game, 29th in the league."],
              ["", "POR's recent defense is good: a 108.0 defensive rating over the last 10 (5th), allowing just 106.8 per game. It averages 5.8 blocks, 2nd in the league."],
              ["", "UTA's offensive rating this season is 108.8 (28th in the league), and it averages only 108.3 points. It scored under 107.5 in 4 of its 9 road games (97, 100, 100, 94)."]
            ],
            counter: "UTA topped 107.5 in 6 of its last 10, and in 4 of its last 5 road games (118, 132, 109, 114). Its offensive rating over the last 10 is 113.3, much higher than its season mark."
          }
        }
      }
    },
    "2026-12-05": {
      games: {
        "PHI@ATL": {
          pick: "ATL +1.5",
          odds: "1.93",
          reasons: [
            ["", "ATL 最近防守很好，近 10 場 DRTG 108.1（聯盟第 4），近 5 場 107.4（第 3）。"],
            ["", "PHI 進攻在降溫，近 5 場 ORTG 從近 10 場的 120.5（第 3）掉到 111.9（第 19），這 5 場只有 1 場得分超過 114（111、111、93、103、119）。"],
            ["", "ATL 進攻籃板場均 13.7（聯盟第 2），PHI 只有 10.3（第 28）。"]
          ],
          counter: "PHI 客場 8-2，ATL 主場只有 5-4。ATL 目前 2 連敗。",
          en: {
            pick: "ATL +1.5",
            reasons: [
              ["", "ATL's recent defense is very good: a 108.1 defensive rating over the last 10 (4th in the league) and 107.4 over the last 5 (3rd)."],
              ["", "PHI's offense is cooling off: its offensive rating fell from 120.5 over the last 10 (3rd) to 111.9 over the last 5 (19th), and it topped 114 points in only 1 of those 5 games (111, 111, 93, 103, 119)."],
              ["", "ATL averages 13.7 offensive rebounds (2nd in the league), while PHI gets only 10.3 (28th)."]
            ],
            counter: "PHI is 8-2 on the road, while ATL is only 5-4 at home. ATL has lost 2 straight."
          }
        },
        "SAS@DAL": {
          pick: "DAL 大 107.5",
          odds: "1.89",
          reasons: [
            ["", "SAS 最近防守退步，近 5 場 DRTG 112.1（聯盟第 13），場均失 111.6（第 20），這 5 場有 3 場失分超過 107.5（116、132、109）。"],
            ["", "DAL 近 10 場有 6 場得分超過 107.5（117、116、110、116、120、113）。"],
            ["", "SAS 最近打得很快，近 5 場節奏 99.6（聯盟第 3），兩隊的回合數會比較多。"]
          ],
          counter: "SAS 整季 DRTG 108.2（聯盟第 3），場均只失 106.8。DAL 近 10 場 ORTG 110.0（第 28），最近兩場只得 101、96。",
          en: {
            pick: "DAL Over 107.5",
            reasons: [
              ["", "SAS's recent defense has slipped: a 112.1 defensive rating over the last 5 (13th in the league), allowing 111.6 per game (20th), and it allowed more than 107.5 in 3 of those 5 games (116, 132, 109)."],
              ["", "DAL topped 107.5 in 6 of its last 10 games (117, 116, 110, 116, 120, 113)."],
              ["", "SAS has been playing fast lately: a 99.6 pace over the last 5 (3rd in the league), so there will be more possessions in this game."]
            ],
            counter: "SAS's defensive rating this season is 108.2 (3rd in the league), allowing just 106.8 per game. DAL's offensive rating over the last 10 is 110.0 (28th), and it scored only 101 and 96 in the last two games."
          }
        }
      }
    },
    "2026-12-06": {
      games: {
        "BOS@DET": {
          pick: "BOS 小 106.5",
          odds: "1.846",
          reasons: [
            ["", "BOS 近 10 場有 7 場得分低於 106.5（105、101、96、87、86、105、105），近 10 場場均 107.2 分（聯盟第 26）。"],
            ["", "DET 從 11/25 開始沒有 Cade，這 5 場有 4 場失分低於 106.5（86、98、99、89）。DET 近 5 場 DRTG 101.0，聯盟第 1。"],
            ["", "兩隊都打得很慢，BOS 整季節奏 95.3（第 29），DET 近 10 場 94.7（第 27）。"]
          ],
          counter: "BOS 三分出手場均 44.0 次（第 2），最近兩個客場得 131、125。BOS 進攻籃板 13.4（第 3），DET 防守籃板只有 30.7（第 24）。",
          en: {
            pick: "BOS Under 106.5",
            reasons: [
              ["", "BOS scored under 106.5 in 7 of its last 10 games (105, 101, 96, 87, 86, 105, 105) and averages 107.2 over the last 10 (26th in the league)."],
              ["", "DET has been without Cade since 11/25, and in those 5 games it allowed under 106.5 in 4 (86, 98, 99, 89). DET's defensive rating over the last 5 is 101.0, 1st in the league."],
              ["", "Both teams play slowly: BOS's pace this season is 95.3 (29th), and DET's over the last 10 is 94.7 (27th)."]
            ],
            counter: "BOS takes 44.0 threes per game (2nd) and scored 131 and 125 in its last two road games. BOS grabs 13.4 offensive rebounds (3rd), while DET gets only 30.7 defensive rebounds (24th)."
          }
        },
        "MEM@POR": {
          pick: "POR -4.5",
          odds: "2.003",
          reasons: [
            ["", "MEM 目前 3 連敗，分別輸 8、6、8 分。"],
            ["", "MEM 進攻很冷，近 5 場場均只得 102.0（聯盟第 29），ORTG 108.8（第 27）。"],
            ["", "POR 近 5 場 4-1，DRTG 107.3（第 2）。8 個主場有 5 場贏超過 4.5 分（贏 20、10、5、22、9）。"]
          ],
          counter: "MEM 客場 10-3，近 5 場只失 101.8 分（第 3）。POR 近 10 場 ORTG 112.7（第 23），最近 5 個主場只有 3 場贏超過 4.5 分。",
          en: {
            pick: "POR -4.5",
            reasons: [
              ["", "MEM has lost 3 straight, by 8, 6 and 8 points."],
              ["", "MEM's offense is cold: it averages only 102.0 over the last 5 (29th in the league), with an offensive rating of 108.8 (27th)."],
              ["", "POR is 4-1 over the last 5 with a 107.3 defensive rating (2nd). It won 5 of its 8 home games by more than 4.5 (by 20, 10, 5, 22, 9)."]
            ],
            counter: "MEM is 10-3 on the road and allowed only 101.8 over the last 5 (3rd). POR's offensive rating over the last 10 is 112.7 (23rd), and it won by more than 4.5 in only 3 of its last 5 home games."
          }
        }
      }
    },
    "2026-12-07": {
      games: {
        "PHX@HOU": {
          pick: "PHX +9.5",
          odds: "1.977",
          reasons: [
            ["", "PHX 最近 6 個客場只有 1 場輸超過 9.5。"],
            ["", "HOU 近 5 場節奏 94.8（聯盟第 26），回合少比較難拉開分差。"],
            ["", "HOU 最近 5 個主場有 2 場只贏 5 分。"]
          ],
          counter: "PHX 近 5 場 1-4，近 5 場 ORTG 110.4（第 22）。HOU 5 連勝、主場 12-1，ORTG 122.6（聯盟第 1），最近 5 個主場有 3 場贏超過 9.5（贏 12、12、38）。",
          en: {
            pick: "PHX +9.5",
            reasons: [
              ["", "PHX lost by more than 9.5 in only 1 of its last 6 road games."],
              ["", "HOU's pace over the last 5 is 94.8 (26th in the league); fewer possessions make it harder to build a big margin."],
              ["", "In 2 of its last 5 home games, HOU won by only 5 points."]
            ],
            counter: "PHX is 1-4 over the last 5 with a 110.4 offensive rating (22nd). HOU has won 5 straight, is 12-1 at home, and has the league's best offensive rating at 122.6; it won by more than 9.5 in 3 of its last 5 home games (by 12, 12, 38)."
          }
        },
        "ORL@CLE": {
          pick: "ORL 不讓分",
          odds: "2.047",
          reasons: [
            ["", "ORL 客場 9-4，最近 7 個客場贏了 6 場。"],
            ["", "CLE 近 5 場 1-4，近 5 場 DRTG 121.3（聯盟第 29），最近 2 個主場都輸（輸 5、輸 17）。"],
            ["", "ORL 近 10 場 7-3，近 5 場只失 101.6 分（第 2）。"]
          ],
          counter: "ORL 近 5 場場均只得 102.0（第 29），節奏 91.9（第 29）。CLE 整季 ORTG 117.2，聯盟第 5。",
          en: {
            pick: "ORL Moneyline",
            reasons: [
              ["", "ORL is 9-4 on the road and has won 6 of its last 7 road games."],
              ["", "CLE is 1-4 over the last 5 with a 121.3 defensive rating over that span (29th in the league), and lost its last 2 home games (by 5 and 17)."],
              ["", "ORL is 7-3 over the last 10 and allowed only 101.6 per game over the last 5 (2nd)."]
            ],
            counter: "ORL averages only 102.0 over the last 5 (29th) with a 91.9 pace (29th). CLE's offensive rating this season is 117.2, 5th in the league."
          }
        },
        "WAS@NYK": {
          pick: "WAS 大 103.5",
          odds: "1.962",
          reasons: [
            ["", "NYK 近 5 場有 4 場失分超過 103.5（108、132、123、114），近 5 場 DRTG 118.1（聯盟第 24）。"],
            ["", "WAS 近 10 場有 6 場得分超過 103.5，近 5 場 ORTG 113.7（第 11）。"],
            ["", "NYK 最近打得比較快，近 5 場節奏 98.0，整季只有 95.5。"]
          ],
          counter: "WAS 最近 4 個客場只有 1 場超過 103.5（103、98、103、121）。NYK 整季場均只失 106.1，聯盟第 3。",
          en: {
            pick: "WAS Over 103.5",
            reasons: [
              ["", "NYK allowed more than 103.5 in 4 of its last 5 games (108, 132, 123, 114), with a 118.1 defensive rating over the last 5 (24th in the league)."],
              ["", "WAS topped 103.5 in 6 of its last 10 games, and its offensive rating over the last 5 is 113.7 (11th)."],
              ["", "NYK has been playing faster lately: a 98.0 pace over the last 5 versus 95.5 for the season."]
            ],
            counter: "WAS topped 103.5 in only 1 of its last 4 road games (103, 98, 103, 121). NYK allows just 106.1 per game this season, 3rd in the league."
          }
        },
        "LAC@MIN": {
          pick: "MIN -8.5",
          odds: "1.915",
          reasons: [
            ["", "LAC 客場 1-10，最近 6 個客場有 4 場輸超過 8.5（輸 12、10、12、18）。"],
            ["", "LAC 近 10 場 2-8，近 10 場 ORTG 110.5（聯盟第 28）。"],
            ["", "MIN 整季 DRTG 106.1（聯盟第 1），近 10 場 8-2。"]
          ],
          counter: "MIN 最近 6 個主場只有 2 場贏超過 8.5（贏 9、26）。LAC 上一場對 MIN 只輸 2 分（122-124）。",
          en: {
            pick: "MIN -8.5",
            reasons: [
              ["", "LAC is 1-10 on the road and lost by more than 8.5 in 4 of its last 6 road games (by 12, 10, 12, 18)."],
              ["", "LAC is 2-8 over the last 10, with a 110.5 offensive rating over that span (28th in the league)."],
              ["", "MIN's defensive rating this season is 106.1, 1st in the league, and it is 8-2 over the last 10."]
            ],
            counter: "MIN won by more than 8.5 in only 2 of its last 6 home games (by 9 and 26). LAC lost the last meeting with MIN by just 2 (122-124)."
          }
        },
        "LAL@OKC": {
          pick: "LAL -1.5",
          odds: "1.956",
          reasons: [
            ["", "LAL 客場 9-3，最近 6 個客場有 4 場過 -1.5。"],
            ["", "OKC 近 5 場 1-4，近 5 場 DRTG 120.6（聯盟第 27），最近 4 個主場 1-3。"],
            ["", "LAL 防守最近很好，近 5 場只失 104.2 分（第 6）。"]
          ],
          counter: "OKC 主場整季 6-3。LAL 近 5 場場均只得 108.4，節奏 95.5（第 24），進攻降溫。",
          en: {
            pick: "LAL -1.5",
            reasons: [
              ["", "LAL is 9-3 on the road and won by more than 1.5 in 4 of its last 6 road games."],
              ["", "OKC is 1-4 over the last 5 with a 120.6 defensive rating over that span (27th in the league), and 1-3 in its last 4 home games."],
              ["", "LAL's defense has been very good lately, allowing just 104.2 over the last 5 (6th)."]
            ],
            counter: "OKC is 6-3 at home this season. LAL averages only 108.4 over the last 5 with a 95.5 pace (24th), so its offense has cooled."
          }
        }
      }
    },
    "2026-12-08": {
      games: {
        "MIA@IND": {
          pick: "IND 小 118.5",
          odds: "1.846",
          reasons: [
            ["", "IND 整季場均只得 112.2 分，ORTG 112.1（聯盟第 24）。"],
            ["", "IND 最近 5 個主場只有 1 場超過 118.5（114、106、104、125、87）。"],
            ["", "MIA 防守最近變好，近 5 場 DRTG 111.1（第 12），近 5 場失分 111.2。"]
          ],
          counter: "MIA 節奏聯盟第 1（101.2），整季失分 117.5（第 25）。IND 最近兩場在客場都得到 120 分以上（124、127）。",
          en: {
            pick: "IND Under 118.5",
            reasons: [
              ["", "IND averages only 112.2 points this season, with a 112.1 offensive rating (24th in the league)."],
              ["", "IND topped 118.5 in only 1 of its last 5 home games (114, 106, 104, 125, 87)."],
              ["", "MIA's defense has improved lately: a 111.1 defensive rating over the last 5 (12th), allowing 111.2 per game in that span."]
            ],
            counter: "MIA has the league's fastest pace (101.2) and allows 117.5 per game this season (25th). IND scored over 120 in each of its last two road games (124, 127)."
          }
        },
        "CHA@TOR": {
          pick: "TOR 大 107.5",
          odds: "1.89",
          reasons: [
            ["", "TOR 近 5 場每場都超過 107.5（111、124、118、114、109），近 5 場 ORTG 119.8（聯盟第 3）。"],
            ["", "CHA 近 5 場 DRTG 120.4（第 26），近 10 場 117.5（第 23）。"],
            ["", "TOR 最近 3 個主場都超過 107.5（111、124、118）。"]
          ],
          counter: "兩隊節奏都很慢，CHA 整季 94.2 是聯盟最慢，TOR 近 10 場 93.5（第 29），回合少比較難得分。",
          en: {
            pick: "TOR Over 107.5",
            reasons: [
              ["", "TOR topped 107.5 in each of its last 5 games (111, 124, 118, 114, 109), with a 119.8 offensive rating over that span (3rd in the league)."],
              ["", "CHA's defensive rating is 120.4 over the last 5 (26th) and 117.5 over the last 10 (23rd)."],
              ["", "TOR topped 107.5 in each of its last 3 home games (111, 124, 118)."]
            ],
            counter: "Both teams play slowly: CHA's 94.2 pace this season is the slowest in the league, and TOR's over the last 10 is 93.5 (29th). Fewer possessions make scoring harder."
          }
        },
        "BKN@CHI": {
          pick: "CHI -3.5",
          odds: "1.945",
          reasons: [
            ["", "BKN 近 10 場 DRTG 126.6 是聯盟最差，整季 120.6（第 29）。"],
            ["", "CHI 近 10 場 ORTG 117.5（第 5），場均 117.2 分（第 3）。"],
            ["", "CHI 近 5 場 4-1，BKN 近 10 場 3-7。"]
          ],
          counter: "CHI 主場只有 4-7，整季 DRTG 118.8（第 26）。BKN 打客場反而比較好，最近 4 個客場 3-1，還在客場贏過 OKC。",
          en: {
            pick: "CHI -3.5",
            reasons: [
              ["", "BKN's 126.6 defensive rating over the last 10 is the league's worst; for the season it's 120.6 (29th)."],
              ["", "CHI's offensive rating over the last 10 is 117.5 (5th), averaging 117.2 points (3rd)."],
              ["", "CHI is 4-1 over the last 5, while BKN is 3-7 over the last 10."]
            ],
            counter: "CHI is only 4-7 at home with a 118.8 defensive rating this season (26th). BKN has actually played better on the road: 3-1 in its last 4 road games, including a win at OKC."
          }
        },
        "GSW@NOP": {
          pick: "小 231.5",
          odds: "1.93",
          reasons: [
            ["", "GSW 最近 6 個客場總分都在 231.5 以下（223、208、209、210、224、210）。"],
            ["", "GSW 近 10 場場均只得 100.5 分，聯盟最低，近 10 場 ORTG 104.3 也是第 30。"],
            ["", "GSW 近 5 場 DRTG 110.2（第 9）。"]
          ],
          counter: "NOP 整季失分 120.8（第 29），節奏第 5（99.8）。NOP 最近 7 個主場有 4 場總分超過 231.5（256、253、242、252）。",
          en: {
            pick: "Total Under 231.5",
            reasons: [
              ["", "GSW's last 6 road games all had a total under 231.5 (223, 208, 209, 210, 224, 210)."],
              ["", "GSW averages only 100.5 points over the last 10, the lowest in the league, and its 104.3 offensive rating over that span is also 30th."],
              ["", "GSW's defensive rating over the last 5 is 110.2 (9th)."]
            ],
            counter: "NOP allows 120.8 per game this season (29th) and has the 5th-fastest pace (99.8). 4 of NOP's last 7 home games had a total over 231.5 (256, 253, 242, 252)."
          }
        }
      }
    },
    "2026-12-09": {
      games: {
        "BOS@ATL": {
          pick: "BOS 小 111.5",
          odds: "1.875",
          reasons: [
            ["", "BOS 近 10 場只有 3 場超過 111.5，近 10 場 ORTG 110.6（聯盟第 27）。"],
            ["", "ATL 近 10 場 DRTG 106.4 是聯盟第 1，近 10 場只失 106.1 分（第 5）。"],
            ["", "BOS 整季節奏 95.3（聯盟第 29），回合少，比較難得分。"]
          ],
          counter: "BOS 3 連勝，最近兩個客場得了 125、117 分。ATL 整季節奏聯盟第 2（100.8）。總分線從開盤 207.5 漲到 217.5，市場看好這場會開出比較多分。",
          en: {
            pick: "BOS Under 111.5",
            reasons: [
              ["", "BOS topped 111.5 in only 3 of its last 10 games, with a 110.6 offensive rating over that span (27th in the league)."],
              ["", "ATL's 106.4 defensive rating over the last 10 is 1st in the league, and it allowed just 106.1 per game in that span (5th)."],
              ["", "BOS's pace this season is 95.3 (29th in the league); fewer possessions make scoring harder."]
            ],
            counter: "BOS has won 3 straight and scored 125 and 117 in its last two road games. ATL has the league's 2nd-fastest pace this season (100.8). The total line rose from an opening 207.5 to 217.5, so the market expects more points in this game."
          }
        },
        "SAS@MEM": {
          pick: "MEM +8.5",
          odds: "1.915",
          reasons: [
            ["", "MEM 最近 12 場只有 1 場輸超過 8.5（輸 9）。"],
            ["", "MEM 防守很硬，近 10 場只失 103.1 分（聯盟第 2），近 5 場 DRTG 107.0（第 2）。"],
            ["", "SAS 最近 5 個客場只有 1 場贏超過 8.5（贏 16），近 5 場 DRTG 113.5（第 15），防守有下滑。"]
          ],
          counter: "SAS 整季 19-5，客場 9-2，ORTG 119.4（聯盟第 2），近 5 場場均 119.8 分（第 1）。MEM 進攻低迷，近 5 場只得 99.4 分（第 30），ORTG 106.3（第 29）。",
          en: {
            pick: "MEM +8.5",
            reasons: [
              ["", "MEM has lost by more than 8.5 only once in its last 12 games (by 9)."],
              ["", "MEM's defense is tough: it allowed just 103.1 over the last 10 (2nd in the league), with a 107.0 defensive rating over the last 5 (2nd)."],
              ["", "SAS won by more than 8.5 in only 1 of its last 5 road games (by 16), and its 113.5 defensive rating over the last 5 (15th) shows the defense has slipped."]
            ],
            counter: "SAS is 19-5 this season and 9-2 on the road, with a 119.4 offensive rating (2nd in the league) and a league-best 119.8 points per game over the last 5. MEM's offense is struggling: only 99.4 points over the last 5 (30th) and a 106.3 offensive rating (29th)."
          }
        }
      }
    },
    "2026-12-11": {
      games: {
        "DET@PHI": {
          pick: "DET +5.5",
          odds: "1.857",
          reasons: [
            ["", "DET 近 10 場只失 101.1 分（聯盟第 1），近 10 場 DRTG 107.5（第 3）。"],
            ["", "DET 客場 8-3。"],
            ["", "PHI 近 5 場只得 104.8 分（第 28），近 5 場 ORTG 109.3（第 27），而且 Jaylen Brown 不打。"]
          ],
          counter: "DET 少了 Cade 和 Duren，近 5 場只得 105.2 分（第 27）。PHI 主場 10-3。",
          en: {
            pick: "DET +5.5",
            reasons: [
              ["", "DET allowed just 101.1 per game over the last 10 (1st in the league), with a 107.5 defensive rating in that span (3rd)."],
              ["", "DET is 8-3 on the road."],
              ["", "PHI scored only 104.8 per game over the last 5 (28th) with a 109.3 offensive rating (27th), and Jaylen Brown is not playing."]
            ],
            counter: "DET is without Cade and Duren and scored only 105.2 per game over the last 5 (27th). PHI is 10-3 at home."
          }
        },
        "CLE@MIA": {
          pick: "MIA -1.5",
          odds: "1.922",
          reasons: [
            ["", "MIA 主場 8-3，近 10 場 8-2。"],
            ["", "CLE 近 5 場 DRTG 121.2（第 29），近 10 場 119.8（第 26）。"],
            ["", "CLE 客場只有 3-7，近 5 場 1-4。"]
          ],
          counter: "MIA 上一場輸 IND 28 分（110-138），整季 DRTG 116.6（第 21）。Giannis 和 Klay 出賽成疑。",
          en: {
            pick: "MIA -1.5",
            reasons: [
              ["", "MIA is 8-3 at home and 8-2 over the last 10."],
              ["", "CLE's defensive rating is 121.2 over the last 5 (29th) and 119.8 over the last 10 (26th)."],
              ["", "CLE is only 3-7 on the road and 1-4 over the last 5."]
            ],
            counter: "MIA lost its last game to IND by 28 (110-138), and its defensive rating this season is 116.6 (21st). Giannis and Klay are questionable."
          }
        },
        "OKC@PHX": {
          pick: "PHX +3.5",
          odds: "1.913",
          reasons: [
            ["", "OKC 近 5 場 1-4，近 10 場 3-7，目前 2 連敗。"],
            ["", "OKC 近 5 場 DRTG 118.8（第 24），近 10 場 118.0（第 24）。"],
            ["", "OKC 客場 5-8，最近 7 個客場只有 2 場贏超過 3.5。"]
          ],
          counter: "PHX 近 5 場也是 1-4，近 5 場只得 106.8 分（第 24），主場只有 6-6。OKC 近 10 場 ORTG 116.9（第 6），進攻還不錯。",
          en: {
            pick: "PHX +3.5",
            reasons: [
              ["", "OKC is 1-4 over the last 5, 3-7 over the last 10, and has lost 2 straight."],
              ["", "OKC's defensive rating is 118.8 over the last 5 (24th) and 118.0 over the last 10 (24th)."],
              ["", "OKC is 5-8 on the road and won by more than 3.5 in only 2 of its last 7 road games."]
            ],
            counter: "PHX is also 1-4 over the last 5, scoring only 106.8 per game in that span (24th), and is just 6-6 at home. OKC's offensive rating over the last 10 is 116.9 (6th), so its offense is still decent."
          }
        },
        "DEN@GSW": {
          pick: "小 231.5",
          odds: "1.947",
          reasons: [
            ["", "GSW 近 10 場場均只得 101.7 分，聯盟最低，近 10 場 ORTG 104.5 也是第 30。"],
            ["", "DEN 近 5 場只得 108.4 分（第 21），近 5 場 ORTG 111.1（第 23）。"],
            ["", "GSW 最近 5 個主場只有 1 場總分超過 231.5（225、175、239、208、224）。"]
          ],
          counter: "DEN 近 10 場 DRTG 117.1（第 23），防守不好。GSW 近 5 場節奏 100.3（第 2），上一場打 NOP 總分 239。",
          en: {
            pick: "Total Under 231.5",
            reasons: [
              ["", "GSW averages only 101.7 points over the last 10, the lowest in the league, and its 104.5 offensive rating over that span is also 30th."],
              ["", "DEN scored only 108.4 per game over the last 5 (21st), with a 111.1 offensive rating (23rd)."],
              ["", "Only 1 of GSW's last 5 home games had a total over 231.5 (225, 175, 239, 208, 224)."]
            ],
            counter: "DEN's defensive rating over the last 10 is 117.1 (23rd), so its defense is poor. GSW's pace over the last 5 is 100.3 (2nd), and its last game against NOP had a total of 239."
          }
        },
        "UTA@LAL": {
          pick: "LAL 大 114.5",
          odds: "1.87",
          reasons: [
            ["", "LAL 整季場均 117.3 分（第 4），ORTG 118.9（第 3）。"],
            ["", "UTA 整季失分 114.8（第 21）。"],
            ["", "UTA 近 5 場節奏 99.8（第 4），回合多，比較容易得分。"]
          ],
          counter: "Luka 不打。LAL 最近 5 場只有 2 場超過 114.5（96、103、105、129、117）。",
          en: {
            pick: "LAL Over 114.5",
            reasons: [
              ["", "LAL averages 117.3 points this season (4th) with a 118.9 offensive rating (3rd)."],
              ["", "UTA allows 114.8 per game this season (21st)."],
              ["", "UTA's pace over the last 5 is 99.8 (4th); more possessions make it easier to score."]
            ],
            counter: "Luka is not playing. LAL topped 114.5 in only 2 of its last 5 games (96, 103, 105, 129, 117)."
          }
        }
      }
    },
    "2026-12-12": {
      games: {
        "SAS@BOS": {
          pick: "BOS 大 106.5",
          odds: "1.90",
          reasons: [
            ["", "BOS 最近 4 場有 3 場超過 106.5（125、105、117、111）。"],
            ["", "BOS 進攻回溫，近 5 場 ORTG 116.4（第 13），近 10 場只有 111.1（第 26）。"],
            ["", "SAS 防守最近變鬆，近 5 場 DRTG 113.0（第 11），整季是 108.3（第 3）。"]
          ],
          counter: "BOS 節奏聯盟第 28，回合少。SAS 整季只失 106.8 分（第 5），而且 Wemby 如果上場，護框很強。",
          en: {
            pick: "BOS Over 106.5",
            reasons: [
              ["", "BOS topped 106.5 in 3 of its last 4 games (125, 105, 117, 111)."],
              ["", "BOS's offense is warming up: a 116.4 offensive rating over the last 5 (13th), versus only 111.1 over the last 10 (26th)."],
              ["", "SAS's defense has loosened lately: a 113.0 defensive rating over the last 5 (11th), against 108.3 for the season (3rd)."]
            ],
            counter: "BOS's pace is 28th in the league, so there are fewer possessions. SAS allows just 106.8 per game this season (5th), and if Wemby plays, his rim protection is strong."
          }
        }
      }
    },
    "2026-12-13": {
      games: {
        "MIL@MEM": {
          pick: "MEM 小 117.5",
          odds: "1.87",
          reasons: [
            ["", "MEM 近 5 場只得 94.8 分，ORTG 101.4，兩項都是聯盟第 30。"],
            ["", "MEM 最近 5 場都沒超過 102 分（91、102、89、97、95）。"],
            ["", "MEM 近 10 場只有 1 場超過 117.5。"]
          ],
          counter: "MIL 防守聯盟最差，整季 DRTG 121.1（第 30），近 5 場 122.8（第 29）。MEM 近 5 場的對手有 3 隊是前 10 的防守（SAS、DET、POR）。",
          en: {
            pick: "MEM Under 117.5",
            reasons: [
              ["", "MEM scored only 94.8 per game over the last 5 with a 101.4 offensive rating, both 30th in the league."],
              ["", "MEM didn't top 102 in any of its last 5 games (91, 102, 89, 97, 95)."],
              ["", "MEM topped 117.5 in only 1 of its last 10 games."]
            ],
            counter: "MIL has the league's worst defense: a 121.1 defensive rating this season (30th) and 122.8 over the last 5 (29th). 3 of MEM's last 5 opponents were top-10 defenses (SAS, DET, POR)."
          }
        },
        "CHA@WAS": {
          pick: "CHA 小 109.5",
          odds: "1.87",
          reasons: [
            ["", "CHA 整季場均只得 102.7 分，聯盟第 30。"],
            ["", "CHA 節奏聯盟最慢，整季 94.0，近 5 場 91.8，都是第 30。"],
            ["", "CHA 最近 6 個客場有 4 場沒超過 109.5（96、105、114、97、99、111）。"]
          ],
          counter: "CHA 近 5 場進攻回溫，場均 108.8 分（第 20），ORTG 118.5（第 10），近 5 場有 3 場超過 109.5。WAS 整季 DRTG 117.5（第 23），CHA 12/1 對 WAS 得了 115 分。",
          en: {
            pick: "CHA Under 109.5",
            reasons: [
              ["", "CHA averages only 102.7 points this season, 30th in the league."],
              ["", "CHA has the league's slowest pace: 94.0 this season and 91.8 over the last 5, both 30th."],
              ["", "CHA didn't top 109.5 in 4 of its last 6 road games (96, 105, 114, 97, 99, 111)."]
            ],
            counter: "CHA's offense has warmed up over the last 5: 108.8 per game (20th) with a 118.5 offensive rating (10th), topping 109.5 in 3 of those 5 games. WAS's defensive rating this season is 117.5 (23rd), and CHA scored 115 against WAS on 12/1."
          }
        },
        "ORL@PHI": {
          pick: "ORL +3.5",
          odds: "1.897",
          reasons: [
            ["", "ORL 客場 10-4，最近 7 個客場 6-1。"],
            ["", "ORL 近 5 場只失 99.8 分（聯盟第 1），近 5 場 DRTG 108.4（第 4）。"],
            ["", "PHI 近 5 場只得 101.2 分（第 29），ORTG 106.9（第 27）。"]
          ],
          counter: "PHI 主場 10-4。ORL 整季場均只得 107.9 分（第 28）。",
          en: {
            pick: "ORL +3.5",
            reasons: [
              ["", "ORL is 10-4 on the road and 6-1 in its last 7 road games."],
              ["", "ORL allowed only 99.8 per game over the last 5 (1st in the league), with a 108.4 defensive rating in that span (4th)."],
              ["", "PHI scored only 101.2 per game over the last 5 (29th) with a 106.9 offensive rating (27th)."]
            ],
            counter: "PHI is 10-4 at home. ORL averages only 107.9 points this season (28th)."
          }
        },
        "GSW@CLE": {
          pick: "GSW +3.5",
          odds: "1.894",
          reasons: [
            ["", "CLE 近 5 場 1-4，近 10 場 3-7，目前 2 連敗。"],
            ["", "CLE 防守聯盟最差，近 5 場 DRTG 123.7、近 10 場 122.1，都是第 30。"],
            ["", "CLE 近 5 場只得 107.2 分（第 22），ORTG 108.8（第 26）。"]
          ],
          counter: "GSW 客場只有 3-8，最近 7 個客場的對手每場都得 115 分以上。GSW 近 10 場 ORTG 110.1（第 28）。",
          en: {
            pick: "GSW +3.5",
            reasons: [
              ["", "CLE is 1-4 over the last 5, 3-7 over the last 10, and has lost 2 straight."],
              ["", "CLE has the league's worst defense lately: a 123.7 defensive rating over the last 5 and 122.1 over the last 10, both 30th."],
              ["", "CLE scored only 107.2 per game over the last 5 (22nd) with a 108.8 offensive rating (26th)."]
            ],
            counter: "GSW is only 3-8 on the road, and opponents scored 115 or more in each of its last 7 road games. GSW's offensive rating over the last 10 is 110.1 (28th)."
          }
        },
        "ATL@POR": {
          pick: "小 228.5",
          odds: "1.922",
          reasons: [
            ["", "POR 最近 5 場總分都在 228.5 以下（221、217、227、190、224）。"],
            ["", "POR 近 5 場只得 103.4 分（第 27），ORTG 104.6（第 29）。"],
            ["", "ATL 近 10 場 DRTG 106.8（第 2），近 10 場只失 104.7 分（第 4）。"]
          ],
          counter: "ATL 整季節奏第 2（100.6），POR 近 5 場節奏第 6，回合多。",
          en: {
            pick: "Total Under 228.5",
            reasons: [
              ["", "POR's last 5 games all had a total under 228.5 (221, 217, 227, 190, 224)."],
              ["", "POR scored only 103.4 per game over the last 5 (27th) with a 104.6 offensive rating (29th)."],
              ["", "ATL's defensive rating over the last 10 is 106.8 (2nd), and it allowed just 104.7 per game in that span (4th)."]
            ],
            counter: "ATL has the league's 2nd-fastest pace this season (100.6), and POR's pace over the last 5 is 6th, so there will be plenty of possessions."
          }
        }
      }
    },
    "2026-12-14": {
      games: {
        "BOS@BKN": {
          pick: "BOS -8.5",
          odds: "1.955",
          reasons: [
            ["", "BOS 近 10 場 DRTG 106.4 是聯盟第 1，近 10 場只失 101.9 分（第 2）。"],
            ["", "BKN 主場只有 2-7。"],
            ["", "BKN 整季 DRTG 119.2（第 28），近 10 場 120.4（第 28）。"]
          ],
          counter: "BKN 近 5 場 4-1，目前 3 連勝，近 5 場 ORTG 120.3（第 6），防守也回到 DRTG 113.2（第 12）。BOS 近 10 場只得 106.4 分（第 25），不容易大勝。",
          en: {
            pick: "BOS -8.5",
            reasons: [
              ["", "BOS's 106.4 defensive rating over the last 10 is 1st in the league, and it allowed only 101.9 per game in that span (2nd)."],
              ["", "BKN is only 2-7 at home."],
              ["", "BKN's defensive rating is 119.2 this season (28th) and 120.4 over the last 10 (28th)."]
            ],
            counter: "BKN is 4-1 over the last 5 with 3 straight wins, a 120.3 offensive rating over that span (6th), and its defense is back to a 113.2 rating (12th). BOS scored only 106.4 per game over the last 10 (25th), so a blowout is unlikely."
          }
        },
        "TOR@OKC": {
          pick: "大 221.5",
          odds: "1.915",
          reasons: [
            ["", "TOR 最近 5 場總分都超過 221.5（249、228、229、233、223）。"],
            ["", "OKC 近 10 場有 8 場總分超過 221.5。"],
            ["", "兩隊防守都差，TOR 近 5 場 DRTG 118.4（第 25），OKC 近 10 場 119.4（第 26）。"]
          ],
          counter: "OKC 近 5 場節奏 94.2（第 26），TOR 近 10 場 93.8（第 28），是「慢節奏選大分」的組合，這個組合我們一直在輸。",
          en: {
            pick: "Total Over 221.5",
            reasons: [
              ["", "TOR's last 5 games all had a total over 221.5 (249, 228, 229, 233, 223)."],
              ["", "8 of OKC's last 10 games had a total over 221.5."],
              ["", "Both defenses are poor: TOR's defensive rating over the last 5 is 118.4 (25th), and OKC's over the last 10 is 119.4 (26th)."]
            ],
            counter: "OKC's pace over the last 5 is 94.2 (26th) and TOR's over the last 10 is 93.8 (28th). This is the \"slow pace, pick the over\" combination, which we keep losing."
          }
        },
        "DET@IND": {
          pick: "DET +1.5",
          odds: "1.935",
          reasons: [
            ["", "DET 客場 9-3。"],
            ["", "DET 近 10 場只失 101.1 分（聯盟第 1），近 10 場 DRTG 107.1（第 2）。"],
            ["", "IND 主場 4-7。"]
          ],
          counter: "DET 近 10 場只得 106.1 分（第 27）。IND 近 5 場場均 120.2 分（第 4），ORTG 122.6（第 3）。",
          en: {
            pick: "DET +1.5",
            reasons: [
              ["", "DET is 9-3 on the road."],
              ["", "DET allowed only 101.1 per game over the last 10 (1st in the league), with a 107.1 defensive rating in that span (2nd)."],
              ["", "IND is 4-7 at home."]
            ],
            counter: "DET scored only 106.1 per game over the last 10 (27th). IND averages 120.2 over the last 5 (4th) with a 122.6 offensive rating (3rd)."
          }
        },
        "HOU@CHI": {
          pick: "HOU 大 118.5",
          odds: "1.87",
          reasons: [
            ["", "HOU 近 10 場場均 119.3 分，ORTG 123.5，都是聯盟第 1。"],
            ["", "HOU 近 5 場有 4 場超過 118.5（131、110、119、121、127）。"],
            ["", "HOU 最近 5 個客場有 4 場超過 118.5（147、110、119、124、127）。"]
          ],
          counter: "CHI 最近 5 個主場的對手都沒超過 118.5（108、107、117、116、118）。HOU 節奏 96.7（第 24）。",
          en: {
            pick: "HOU Over 118.5",
            reasons: [
              ["", "HOU averages 119.3 over the last 10 with a 123.5 offensive rating, both 1st in the league."],
              ["", "HOU topped 118.5 in 4 of its last 5 games (131, 110, 119, 121, 127)."],
              ["", "HOU topped 118.5 in 4 of its last 5 road games (147, 110, 119, 124, 127)."]
            ],
            counter: "None of CHI's last 5 home opponents topped 118.5 (108, 107, 117, 116, 118). HOU's pace is 96.7 (24th)."
          }
        },
        "LAC@SAS": {
          pick: "SAS -6.5",
          odds: "1.905",
          reasons: [
            ["", "LAC 客場 1-11，近 10 場 1-9，目前 3 連敗。"],
            ["", "LAC 近 10 場只得 106.3 分（第 26），ORTG 109.1（第 29）。"],
            ["", "SAS 主場 10-3，近 10 場 8-2。"]
          ],
          counter: "LAC 近 10 場有 5 場輸不到 6.5 分或贏球。SAS 近 5 場 DRTG 113.0（第 10），比整季差。",
          en: {
            pick: "SAS -6.5",
            reasons: [
              ["", "LAC is 1-11 on the road, 1-9 over the last 10, and has lost 3 straight."],
              ["", "LAC scored only 106.3 per game over the last 10 (26th) with a 109.1 offensive rating (29th)."],
              ["", "SAS is 10-3 at home and 8-2 over the last 10."]
            ],
            counter: "In 5 of its last 10 games, LAC either won or lost by less than 6.5. SAS's defensive rating over the last 5 is 113.0 (10th), worse than its season mark."
          }
        }
      }
    },
    "2026-12-15": {
      games: {
        "PHI@ORL": {
          pick: "PHI 不讓分",
          odds: "1.798",
          reasons: [
            ["", "ORL 主場只有 1-7。"],
            ["", "PHI 客場 8-3。"],
            ["", "ORL 本季場均只得 108.3 分（第 28）。"]
          ],
          counter: "PHI 目前 3 連敗，近 5 場只得 102.6 分（聯盟第 30），12/13 還在主場輸 ORL 18 分（100-118）。ORL 近 5 場只失 101.6 分（第 3），DRTG 108.9（第 4）。",
          en: {
            pick: "PHI Moneyline",
            reasons: [
              ["", "ORL is only 1-7 at home."],
              ["", "PHI is 8-3 on the road."],
              ["", "ORL averages only 108.3 points this season (28th)."]
            ],
            counter: "PHI has lost 3 straight and scored only 102.6 per game over the last 5 (30th in the league), and lost to ORL by 18 at home on 12/13 (100-118). ORL allowed only 101.6 per game over the last 5 (3rd) with a 108.9 defensive rating (4th)."
          }
        },
        "GSW@MEM": {
          pick: "MEM +1.5",
          odds: "1.865",
          reasons: [
            ["", "GSW 最近 5 個客場只有 1 場贏超過 1.5（−22、−28、−22、+1、+10）。"],
            ["", "MEM 近 5 場 DRTG 104.5 是聯盟第 1，近 10 場只失 102.4 分（第 2）。"],
            ["", "GSW 近 10 場 ORTG 111.9（第 21）。"]
          ],
          counter: "GSW 近 5 場 4-1，目前 3 連勝，近 5 場場均 118.6 分（第 4）。MEM 近 5 場只得 103.0 分（第 29）。",
          en: {
            pick: "MEM +1.5",
            reasons: [
              ["", "GSW won by more than 1.5 in only 1 of its last 5 road games (−22, −28, −22, +1, +10)."],
              ["", "MEM's 104.5 defensive rating over the last 5 is 1st in the league, and it allowed only 102.4 per game over the last 10 (2nd)."],
              ["", "GSW's offensive rating over the last 10 is 111.9 (21st)."]
            ],
            counter: "GSW is 4-1 over the last 5 with 3 straight wins, averaging 118.6 in that span (4th). MEM scored only 103.0 per game over the last 5 (29th)."
          }
        },
        "MIA@CHI": {
          pick: "CHI +8.5",
          odds: "1.915",
          reasons: [
            ["", "MIA 最近 5 個客場沒有一場贏超過 8.5（+6、−7、+3、+5、−28）。"],
            ["", "CHI 近 10 場 6-4。"],
            ["", "MIA 客場只有 6-5。"]
          ],
          counter: "CHI 背靠背，昨天才打完 HOU。CHI 主場 5-8，最近 5 個主場有 2 場輸超過 8.5（−12、−27）。",
          en: {
            pick: "CHI +8.5",
            reasons: [
              ["", "MIA didn't win by more than 8.5 in any of its last 5 road games (+6, −7, +3, +5, −28)."],
              ["", "CHI is 6-4 over the last 10."],
              ["", "MIA is only 6-5 on the road."]
            ],
            counter: "CHI is on a back-to-back after playing HOU yesterday. CHI is 5-8 at home and lost by more than 8.5 in 2 of its last 5 home games (−12, −27)."
          }
        },
        "NYK@HOU": {
          pick: "HOU -4.5",
          odds: "1.964",
          reasons: [
            ["", "HOU 主場 13-1。"],
            ["", "HOU 最近 5 個主場都贏超過 4.5（+12、+38、+5、+5、+11）。"],
            ["", "NYK 近 5 場 1-4，近 5 場 DRTG 117.0（第 25）。"]
          ],
          counter: "HOU 背靠背，昨天在 CHI 輸 8 分（107-115）。NYK 本季場均失分 106.2，聯盟第 2。那 5 個主場有 2 場只贏 5 分，剛好過線。",
          en: {
            pick: "HOU -4.5",
            reasons: [
              ["", "HOU is 13-1 at home."],
              ["", "HOU won by more than 4.5 in each of its last 5 home games (+12, +38, +5, +5, +11)."],
              ["", "NYK is 1-4 over the last 5 with a 117.0 defensive rating in that span (25th)."]
            ],
            counter: "HOU is on a back-to-back and lost by 8 at CHI yesterday (107-115). NYK allows 106.2 per game this season, 2nd in the league. 2 of those 5 home wins were by only 5, just past the line."
          }
        },
        "NOP@LAL": {
          pick: "LAL 小 117.5",
          odds: "1.87",
          reasons: [
            ["", "LAL 近 10 場只有 3 場超過 117.5（118、129、119）。"],
            ["", "LAL 近 10 場場均 109.9 分（第 16），ORTG 112.4（第 19）。"],
            ["", "LAL 近 5 場有 3 場沒超過 117.5（117、105、103）。"]
          ],
          counter: "NOP 近 5 場節奏 100.4（第 3），近 5 場失 117.0 分（第 25）。NOP 背靠背。",
          en: {
            pick: "LAL Under 117.5",
            reasons: [
              ["", "LAL topped 117.5 in only 3 of its last 10 games (118, 129, 119)."],
              ["", "LAL averages 109.9 over the last 10 (16th) with a 112.4 offensive rating (19th)."],
              ["", "3 of LAL's last 5 games didn't top 117.5 (117, 105, 103)."]
            ],
            counter: "NOP's pace over the last 5 is 100.4 (3rd) and it allowed 117.0 per game in that span (25th). NOP is on a back-to-back."
          }
        }
      }
    },
    "2026-12-16": {
      games: {
        "SAS@CLE": {
          pick: "大 225.5",
          odds: "1.93",
          reasons: [
            ["", "CLE 防守很差，近 10 場 DRTG 123.1（聯盟第 30），近 10 場失 121.1 分（第 29）。"],
            ["", "SAS 近 10 場場均 116.7 分（第 4），ORTG 117.9（第 6）。"],
            ["", "CLE 整季節奏 99.1（第 8），回合多。"]
          ],
          counter: "CLE 近 5 場只得 104.6 分（第 27），ORTG 106.4（第 29）。DK 機率只有 48.2%，總分線從 227.5 降到 224.5。",
          en: {
            pick: "Total Over 225.5",
            reasons: [
              ["", "CLE's defense is poor: a 123.1 defensive rating over the last 10 (30th in the league), allowing 121.1 per game (29th)."],
              ["", "SAS averages 116.7 over the last 10 (4th) with a 117.9 offensive rating (6th)."],
              ["", "CLE's pace this season is 99.1 (8th), so there are plenty of possessions."]
            ],
            counter: "CLE scored only 104.6 per game over the last 5 (27th) with a 106.4 offensive rating (29th). DK's probability is only 48.2%, and the total line dropped from 227.5 to 224.5."
          }
        },
        "DEN@POR": {
          pick: "POR 大 115.5",
          odds: "1.87",
          reasons: [
            ["", "DEN 近 10 場失 121.2 分，聯盟最多。"],
            ["", "DEN 近 5 場 DRTG 119.6（第 26），防守沒有回穩。"],
            ["", "DEN 近 5 場節奏 100.0（第 4），回合多。"]
          ],
          counter: "POR 近 5 場 ORTG 105.2（第 30），只得 103.8 分（第 28）。POR 最近 5 場只有 1 場超過 115.5（104、118、88、95、114）。",
          en: {
            pick: "POR Over 115.5",
            reasons: [
              ["", "DEN allowed 121.2 per game over the last 10, the most in the league."],
              ["", "DEN's defensive rating over the last 5 is 119.6 (26th), so its defense hasn't stabilized."],
              ["", "DEN's pace over the last 5 is 100.0 (4th), so there are plenty of possessions."]
            ],
            counter: "POR's offensive rating over the last 5 is 105.2 (30th), scoring only 103.8 per game (28th). POR topped 115.5 in only 1 of its last 5 games (104, 118, 88, 95, 114)."
          }
        }
      }
    },
    "2026-12-17": {
      games: {
        "WAS@BOS": {
          pick: "WAS 小 103.5",
          odds: "1.82",
          reasons: [
            ["", "BOS 近 10 場失 102.5 分、DRTG 107.8，都是聯盟第 1。"],
            ["", "BOS 近 5 場例行賽有 4 場把對手壓在 103.5 以下（99、103、97、105、103）。"],
            ["", "WAS 近 10 場只得 105.9 分（第 26），ORTG 110.7（第 24）。"]
          ],
          counter: "WAS 近 5 場有 3 場超過 103.5（121、115、106、90、103）。BOS 那 5 場有 2 場剛好讓對手得 103，只差半分。",
          en: {
            pick: "WAS Under 103.5",
            reasons: [
              ["", "BOS has allowed 102.5 per game over the last 10 with a 107.8 defensive rating, both 1st in the league."],
              ["", "BOS held the opponent under 103.5 in 4 of its last 5 regular-season games (99, 103, 97, 105, 103)."],
              ["", "WAS scored only 105.9 per game over the last 10 (26th) with a 110.7 offensive rating (24th)."]
            ],
            counter: "WAS topped 103.5 in 3 of its last 5 games (121, 115, 106, 90, 103). In 2 of those 5 BOS games the opponent scored exactly 103, just half a point under."
          }
        },
        "GSW@IND": {
          pick: "IND 大 116.5",
          odds: "1.83",
          reasons: [
            ["", "IND 近 5 場 ORTG 125.4（第 1），場均 123.2 分（第 2）。"],
            ["", "IND 近 5 場有 4 場超過 116.5（124、127、138、105、122）。"],
            ["", "GSW 近 5 場失 118.2 分（第 25），DRTG 117.2（第 21）。"]
          ],
          counter: "IND 近 10 場只有 6 場超過 116.5，整季場均 113.3 分（第 14）。",
          en: {
            pick: "IND Over 116.5",
            reasons: [
              ["", "IND's offensive rating over the last 5 is 125.4 (1st), averaging 123.2 points (2nd)."],
              ["", "IND topped 116.5 in 4 of its last 5 games (124, 127, 138, 105, 122)."],
              ["", "GSW allowed 118.2 per game over the last 5 (25th) with a 117.2 defensive rating (21st)."]
            ],
            counter: "IND topped 116.5 in only 6 of its last 10 games, and averages 113.3 this season (14th)."
          }
        },
        "SAS@TOR": {
          pick: "SAS 大 109.5",
          odds: "1.833",
          reasons: [
            ["", "SAS 近 10 場有 8 場超過 109.5。"],
            ["", "TOR 近 5 場的對手全部超過 109.5（120、111、119、116、110）。"],
            ["", "TOR 近 5 場 DRTG 119.1（第 25）。"]
          ],
          counter: "TOR 最近 5 個主場只有 2 場讓對手超過 109.5（103、116、100、105、111）。SAS 背靠背，TOR 整季節奏第 25。",
          en: {
            pick: "SAS Over 109.5",
            reasons: [
              ["", "SAS topped 109.5 in 8 of its last 10 games."],
              ["", "All of TOR's last 5 opponents topped 109.5 (120, 111, 119, 116, 110)."],
              ["", "TOR's defensive rating over the last 5 is 119.1 (25th)."]
            ],
            counter: "In TOR's last 5 home games, only 2 opponents topped 109.5 (103, 116, 100, 105, 111). SAS is on a back-to-back, and TOR's pace this season is 25th."
          }
        },
        "NYK@NOP": {
          pick: "NYK 小 114.5",
          odds: "1.85",
          reasons: [
            ["", "NYK 近 10 場有 8 場沒超過 114.5。"],
            ["", "NYK 近 5 場全部沒超過（103、112、114、98、113）。"],
            ["", "NYK 整季場均 109.3 分（第 25），節奏 95.4（第 28）。"]
          ],
          counter: "NOP 最近 5 個主場有 4 場讓對手超過 114.5（94、122、123、129、120），整季失 120.0 分（第 29）。",
          en: {
            pick: "NYK Under 114.5",
            reasons: [
              ["", "NYK didn't top 114.5 in 8 of its last 10 games."],
              ["", "NYK didn't top it in any of its last 5 (103, 112, 114, 98, 113)."],
              ["", "NYK averages 109.3 this season (25th) with a 95.4 pace (28th)."]
            ],
            counter: "In NOP's last 5 home games, 4 opponents topped 114.5 (94, 122, 123, 129, 120), and NOP allows 120.0 per game this season (29th)."
          }
        },
        "LAL@MIN": {
          pick: "MIN 小 113.5",
          odds: "1.85",
          reasons: [
            ["", "LAL 近 10 場有 8 場把對手壓在 113.5 以下。"],
            ["", "LAL 近 10 場失 107.0 分（第 6），DRTG 110.0（第 4）。"],
            ["", "MIN 最近 5 個主場有 4 場沒超過 113.5（99、104、142、109、105）。"]
          ],
          counter: "MIN 近 5 場有 3 場超過 113.5（124、105、106、131、119），近 10 場場均 117.8 分，聯盟第 1。",
          en: {
            pick: "MIN Under 113.5",
            reasons: [
              ["", "LAL held the opponent under 113.5 in 8 of its last 10 games."],
              ["", "LAL has allowed 107.0 per game over the last 10 (6th) with a 110.0 defensive rating (4th)."],
              ["", "MIN didn't top 113.5 in 4 of its last 5 home games (99, 104, 142, 109, 105)."]
            ],
            counter: "MIN topped 113.5 in 3 of its last 5 games (124, 105, 106, 131, 119), and averages 117.8 over the last 10, 1st in the league."
          }
        }
      }
    },
    "2026-12-18": {
      games: {
        "POR@IND": {
          pick: "IND 大 112.5",
          odds: "1.84",
          reasons: [
            ["", "IND 最近 5 個主場有 4 場超過 112.5（125、87、138、122、129）。"],
            ["", "IND 近 10 場場均得 117.0 分，聯盟第 2。"],
            ["", "POR 近 5 場場均失 116.2 分，聯盟第 24。"]
          ],
          counter: "POR 最近 10 場只有 4 場讓對手超過 112.5，本季場均失 110.9 分，聯盟第 11。",
          en: {
            pick: "IND Over 112.5",
            reasons: [
              ["", "IND topped 112.5 in 4 of its last 5 home games (125, 87, 138, 122, 129)."],
              ["", "IND averages 117.0 over the last 10, 2nd in the league."],
              ["", "POR allowed 116.2 per game over the last 5 (24th)."]
            ],
            counter: "Only 4 of POR's last 10 opponents topped 112.5, and POR allows 110.9 per game this season (11th)."
          }
        },
        "ATL@DEN": {
          pick: "小 233.5",
          odds: "1.93",
          reasons: [
            ["", "DEN 最近 10 場有 7 場總分沒超過 233.5，最近 5 個主場有 4 場沒超過（222、206、257、221、217）。"],
            ["", "ATL 最近 10 場有 7 場總分沒超過 233.5。"],
            ["", "ATL 近 10 場場均失 106.7 分，聯盟第 6。"]
          ],
          counter: "DEN 近 10 場場均失 119.9 分，聯盟第 29；近 10 場 PACE 99.5，聯盟第 2。",
          en: {
            pick: "Total Under 233.5",
            reasons: [
              ["", "7 of DEN's last 10 games didn't top a total of 233.5, and neither did 4 of its last 5 home games (222, 206, 257, 221, 217)."],
              ["", "7 of ATL's last 10 games didn't top a total of 233.5."],
              ["", "ATL has allowed 106.7 per game over the last 10 (6th)."]
            ],
            counter: "DEN allowed 119.9 per game over the last 10 (29th), and its pace over that span is 99.5 (2nd)."
          }
        }
      }
    },
    "2026-12-19": {
      games: {
        "OKC@CHA": {
          pick: "CHA 大 103.5",
          odds: "1.81",
          reasons: [
            ["", "OKC 近 10 場有 8 場讓對手超過 103.5。"],
            ["", "CHA 最近 5 個主場有 4 場超過 103.5（116、115、103、110、109）。"],
            ["", "CHA 近 10 場有 7 場超過 103.5。"]
          ],
          counter: "CHA 本季場均 103.0 分、PACE 93.7，都是聯盟第 30。反向是慢節奏的大分，過去 1 勝 5 敗（樣本小）。",
          en: {
            pick: "CHA Over 103.5",
            reasons: [
              ["", "8 of OKC's last 10 games let the opponent top 103.5."],
              ["", "CHA topped 103.5 in 4 of its last 5 home games (116, 115, 103, 110, 109)."],
              ["", "CHA topped 103.5 in 7 of its last 10 games."]
            ],
            counter: "CHA averages 103.0 points this season with a 93.7 pace, both 30th in the league. The counter case is a slow-paced over, which we've gone 1-5 on in the past (small sample)."
          }
        },
        "GSW@TOR": {
          pick: "TOR 大 111.5",
          odds: "1.84",
          reasons: [
            ["", "GSW 最近 5 個客場有 4 場讓對手超過 111.5（116、119、106、135、129）。"],
            ["", "GSW 近 5 場場均失 121.2 分，聯盟第 28。"],
            ["", "TOR 近 10 場 ORTG 117.1，聯盟第 9。"]
          ],
          counter: "TOR 近 5 場只有 2 場超過 111.5（117、130、110、99、93）。",
          en: {
            pick: "TOR Over 111.5",
            reasons: [
              ["", "4 of GSW's last 5 road games let the opponent top 111.5 (116, 119, 106, 135, 129)."],
              ["", "GSW allowed 121.2 per game over the last 5, 28th in the league."],
              ["", "TOR's offensive rating over the last 10 is 117.1, 9th in the league."]
            ],
            counter: "TOR topped 111.5 in only 2 of its last 5 games (117, 130, 110, 99, 93)."
          }
        },
        "HOU@MEM": {
          pick: "HOU 小 113.5",
          odds: "1.83",
          reasons: [
            ["", "MEM 近 10 場有 9 場讓對手沒超過 113.5。"],
            ["", "MEM 最近 5 個主場有 4 場讓對手沒超過 113.5（103、109、103、129、106）。"],
            ["", "MEM 近 5 場 DRTG 110.0，聯盟第 3。"]
          ],
          counter: "HOU 近 10 場有 7 場超過 113.5，近 10 場場均得 117.6 分，聯盟第 1。",
          en: {
            pick: "HOU Under 113.5",
            reasons: [
              ["", "MEM held its opponent to 113.5 or less in 9 of its last 10 games."],
              ["", "MEM held its opponent to 113.5 or less in 4 of its last 5 home games (103, 109, 103, 129, 106)."],
              ["", "MEM's defensive rating over the last 5 is 110.0, 3rd in the league."]
            ],
            counter: "HOU topped 113.5 in 7 of its last 10 games, and averages 117.6 over the last 10, 1st in the league."
          }
        },
        "SAC@NOP": {
          pick: "NOP 小 120.5",
          odds: "1.80",
          reasons: [
            ["", "NOP 近 10 場有 8 場沒超過 120.5。"],
            ["", "SAC 近 10 場有 7 場讓對手沒超過 120.5。"],
            ["", "NOP 本季 ORTG 112.5，聯盟第 24。"]
          ],
          counter: "SAC 本季 DRTG 119.4，聯盟第 28；近 10 場場均失 114.9 分，聯盟第 25。",
          en: {
            pick: "NOP Under 120.5",
            reasons: [
              ["", "NOP didn't top 120.5 in 8 of its last 10 games."],
              ["", "SAC held its opponent to 120.5 or less in 7 of its last 10 games."],
              ["", "NOP's offensive rating this season is 112.5, 24th in the league."]
            ],
            counter: "SAC's defensive rating this season is 119.4 (28th), and it allowed 114.9 per game over the last 10 (25th)."
          }
        },
        "CHI@SAS": {
          pick: "SAS 小 118.5",
          odds: "1.80",
          reasons: [
            ["", "CHI 近 10 場有 9 場讓對手沒超過 118.5。"],
            ["", "CHI 最近 5 個客場有 4 場讓對手沒超過 118.5（106、126、107、105、101）。"],
            ["", "SAS 近 5 場有 4 場沒超過 118.5（129、109、111、117、106）。"]
          ],
          counter: "SAS 本季場均得 116.8 分，聯盟第 4。",
          en: {
            pick: "SAS Under 118.5",
            reasons: [
              ["", "CHI held its opponent to 118.5 or less in 9 of its last 10 games."],
              ["", "CHI held its opponent to 118.5 or less in 4 of its last 5 road games (106, 126, 107, 105, 101)."],
              ["", "SAS didn't top 118.5 in 4 of its last 5 games (129, 109, 111, 117, 106)."]
            ],
            counter: "SAS averages 116.8 this season, 4th in the league."
          }
        }
      }
    },
    "2026-12-20": {
      games: {
        "POR@CHA": {
          pick: "大 211.5",
          odds: "1.93",
          reasons: [
            ["", "POR 近 10 場有 7 場總分超過 211.5。"],
            ["", "CHA 近 10 場 ORTG 119.1，聯盟第 3。"],
            ["", "POR 近 10 場 PACE 98.8，聯盟第 7。"]
          ],
          counter: "CHA 本季 PACE 93.5、近 10 場 PACE 91.1，都是聯盟第 30。反向是慢節奏的大分，過去 1 勝 5 敗（樣本小）。",
          en: {
            pick: "Total Over 211.5",
            reasons: [
              ["", "7 of POR's last 10 games had a total over 211.5."],
              ["", "CHA's offensive rating over the last 10 is 119.1, 3rd in the league."],
              ["", "POR's pace over the last 10 is 98.8, 7th in the league."]
            ],
            counter: "CHA's pace is 93.5 this season and 91.1 over the last 10, both 30th in the league. The counter case is a slow-paced over, which we've gone 1-5 on in the past (small sample)."
          }
        },
        "ORL@ATL": {
          pick: "ATL 小 110.5",
          odds: "1.78",
          reasons: [
            ["", "ORL 近 10 場有 9 場讓對手沒超過 110.5。"],
            ["", "ORL 近 10 場場均失 103.1 分，聯盟第 1；近 10 場 DRTG 110.0，聯盟第 3。"],
            ["", "ATL 近 10 場 ORTG 111.7，聯盟第 25。"]
          ],
          counter: "ATL 本季 PACE 100.7，聯盟第 2；ATL 近 10 場有 4 場超過 110.5（132、119、121、122）。",
          en: {
            pick: "ATL Under 110.5",
            reasons: [
              ["", "ORL held its opponent to 110.5 or less in 9 of its last 10 games."],
              ["", "ORL allowed 103.1 per game over the last 10, 1st in the league, with a 110.0 defensive rating (3rd)."],
              ["", "ATL's offensive rating over the last 10 is 111.7, 25th in the league."]
            ],
            counter: "ATL's pace this season is 100.7, 2nd in the league; ATL topped 110.5 in 4 of its last 10 games (132, 119, 121, 122)."
          }
        },
        "CHI@DAL": {
          pick: "小 227.5",
          odds: "1.93",
          reasons: [
            ["", "CHI 近 10 場有 8 場總分沒超過 227.5。"],
            ["", "DAL 近 10 場有 7 場總分沒超過 227.5，最近 5 個主場有 4 場沒超過（226、200、251、224、223）。"],
            ["", "CHI 近 5 場 DRTG 109.0，聯盟第 3。"]
          ],
          counter: "DAL 近 5 場 ORTG 126.8，聯盟第 1；CHI 本季 PACE 100.3，聯盟第 3。",
          en: {
            pick: "Total Under 227.5",
            reasons: [
              ["", "8 of CHI's last 10 games didn't top a total of 227.5."],
              ["", "7 of DAL's last 10 games didn't top a total of 227.5, and neither did 4 of its last 5 home games (226, 200, 251, 224, 223)."],
              ["", "CHI's defensive rating over the last 5 is 109.0, 3rd in the league."]
            ],
            counter: "DAL's offensive rating over the last 5 is 126.8, 1st in the league; CHI's pace this season is 100.3, 3rd."
          }
        },
        "LAL@DEN": {
          pick: "DEN 小 119.5",
          odds: "1.82",
          reasons: [
            ["", "DEN 近 10 場有 7 場沒超過 119.5。"],
            ["", "LAL 近 10 場有 8 場讓對手沒超過 119.5。"],
            ["", "DEN 近 10 場 ORTG 113.3，聯盟第 21。"]
          ],
          counter: "DEN 近 5 場場均得 120.8 分，聯盟第 3。",
          en: {
            pick: "DEN Under 119.5",
            reasons: [
              ["", "DEN didn't top 119.5 in 7 of its last 10 games."],
              ["", "LAL held its opponent to 119.5 or less in 8 of its last 10 games."],
              ["", "DEN's offensive rating over the last 10 is 113.3, 21st in the league."]
            ],
            counter: "DEN averages 120.8 over the last 5, 3rd in the league."
          }
        }
      }
    },
    "2026-12-21": {
      games: {
        "HOU@TOR": {
          pick: "TOR 大 107.5",
          odds: "1.84",
          reasons: [
            ["", "TOR 近 10 場有 8 場超過 107.5。"],
            ["", "TOR 最近 5 個主場有 4 場超過 107.5（124、118、117、93、115）。"],
            ["", "TOR 近 10 場 ORTG 118.1，聯盟第 6。"]
          ],
          counter: "HOU 近 10 場 DRTG 111.2，聯盟第 6；TOR 近 5 場場均得 109.4 分，聯盟第 23。",
          en: {
            pick: "TOR Over 107.5",
            reasons: [
              ["", "TOR topped 107.5 in 8 of its last 10 games."],
              ["", "TOR topped 107.5 in 4 of its last 5 home games (124, 118, 117, 93, 115)."],
              ["", "TOR's offensive rating over the last 10 is 118.1, 6th in the league."]
            ],
            counter: "HOU's defensive rating over the last 10 is 111.2 (6th), and TOR averages only 109.4 over the last 5 (23rd)."
          }
        },
        "OKC@ATL": {
          pick: "OKC 小 113.5",
          odds: "1.86",
          reasons: [
            ["", "OKC 近 10 場有 7 場沒超過 113.5。"],
            ["", "ATL 最近 5 個主場有 4 場讓對手沒超過 113.5（97、127、98、111、91）。"],
            ["", "ATL 近 10 場 DRTG 110.8，聯盟第 5。"]
          ],
          counter: "OKC 近 5 場 ORTG 120.8，聯盟第 6；ATL 本季 PACE 100.3，聯盟第 2。",
          en: {
            pick: "OKC Under 113.5",
            reasons: [
              ["", "OKC didn't top 113.5 in 7 of its last 10 games."],
              ["", "ATL held its opponent to 113.5 or less in 4 of its last 5 home games (97, 127, 98, 111, 91)."],
              ["", "ATL's defensive rating over the last 10 is 110.8, 5th in the league."]
            ],
            counter: "OKC's offensive rating over the last 5 is 120.8 (6th), and ATL's pace this season is 100.3 (2nd)."
          }
        },
        "SAS@NOP": {
          pick: "NOP 大 107.5",
          odds: "1.83",
          reasons: [
            ["", "NOP 最近 5 個主場全部超過 107.5（119、123、119、113、112）。"],
            ["", "NOP 近 10 場有 8 場超過 107.5。"],
            ["", "NOP 本季 PACE 99.6，聯盟第 6。"]
          ],
          counter: "SAS 近 10 場 DRTG 108.7，聯盟第 1；近 5 場場均失 102.8 分，聯盟第 2。",
          en: {
            pick: "NOP Over 107.5",
            reasons: [
              ["", "NOP topped 107.5 in each of its last 5 home games (119, 123, 119, 113, 112)."],
              ["", "NOP topped 107.5 in 8 of its last 10 games."],
              ["", "NOP's pace this season is 99.6, 6th in the league."]
            ],
            counter: "SAS's defensive rating over the last 10 is 108.7 (1st), and it allowed 102.8 per game over the last 5 (2nd)."
          }
        },
        "GSW@MIL": {
          pick: "MIL 大 113.5",
          odds: "1.80",
          reasons: [
            ["", "GSW 近 10 場有 7 場讓對手超過 113.5。"],
            ["", "MIL 最近 5 個主場有 4 場超過 113.5（119、132、114、119、113）。"],
            ["", "GSW 近 5 場 DRTG 122.6，聯盟第 26。"]
          ],
          counter: "MIL 近 10 場只有 4 場超過 113.5，近 10 場 ORTG 113.5，聯盟第 21。",
          en: {
            pick: "MIL Over 113.5",
            reasons: [
              ["", "7 of GSW's last 10 opponents topped 113.5."],
              ["", "MIL topped 113.5 in 4 of its last 5 home games (119, 132, 114, 119, 113)."],
              ["", "GSW's defensive rating over the last 5 is 122.6, 26th in the league."]
            ],
            counter: "MIL topped 113.5 in only 4 of its last 10 games, and its offensive rating over that span is 113.5 (21st)."
          }
        },
        "DET@BOS": {
          pick: "DET 大 102.5",
          odds: "1.81",
          reasons: [
            ["", "DET 近 10 場有 8 場超過 102.5。"],
            ["", "DET 最近 5 個客場有 4 場超過 102.5（122、97、104、110、108）。"],
            ["", "BOS 近 10 場有 6 場讓對手超過 102.5。"]
          ],
          counter: "BOS 本季場均失 104.1 分，聯盟第 1；DET 近 10 場場均得 107.6 分，聯盟第 25。",
          en: {
            pick: "DET Over 102.5",
            reasons: [
              ["", "DET topped 102.5 in 8 of its last 10 games."],
              ["", "DET topped 102.5 in 4 of its last 5 road games (122, 97, 104, 110, 108)."],
              ["", "6 of BOS's last 10 opponents topped 102.5."]
            ],
            counter: "BOS allows 104.1 per game this season, 1st in the league, and DET averages only 107.6 over the last 10 (25th)."
          }
        }
      }
    },
    "2026-12-23": {
      games: {
        "TOR@WAS": {
          pick: "TOR +1.5",
          odds: "1.881",
          reasons: [
            ["", "WAS 近 10 場有 7 場輸 2 分以上。"],
            ["", "WAS 近 10 場 ORTG 109.7，聯盟第 26。"],
            ["", "WAS 本季 DRTG 117.4，聯盟第 24。"]
          ],
          counter: "TOR 最近 5 個客場 1 勝 4 敗，4 場都輸 5 分以上（−5、−11、−6、−11）。",
          en: {
            pick: "TOR +1.5",
            reasons: [
              ["", "WAS lost by 2 or more in 7 of its last 10 games."],
              ["", "WAS's offensive rating over the last 10 is 109.7, 26th in the league."],
              ["", "WAS's defensive rating this season is 117.4, 24th in the league."]
            ],
            counter: "TOR is 1-4 in its last 5 road games, and all 4 losses were by 5 or more (−5, −11, −6, −11)."
          }
        },
        "DET@OKC": {
          pick: "OKC 大 109.5",
          odds: "1.833",
          reasons: [
            ["", "OKC 近 10 場有 7 場超過 109.5。"],
            ["", "OKC 最近 5 個主場有 4 場超過 109.5（106、111、113、116、113）。"],
            ["", "DET 近 5 場 DRTG 121.0，聯盟第 26。"]
          ],
          counter: "DET 本季 DRTG 110.8，聯盟第 4；DET 近 10 場只有 4 場讓對手超過 109.5。",
          en: {
            pick: "OKC Over 109.5",
            reasons: [
              ["", "OKC topped 109.5 in 7 of its last 10 games."],
              ["", "OKC topped 109.5 in 4 of its last 5 home games (106, 111, 113, 116, 113)."],
              ["", "DET's defensive rating over the last 5 is 121.0, 26th in the league."]
            ],
            counter: "DET's defensive rating this season is 110.8 (4th), and only 4 of its last 10 opponents topped 109.5."
          }
        },
        "DAL@GSW": {
          pick: "DAL +3.5",
          odds: "1.889",
          reasons: [
            ["", "DAL 最近 5 個客場都沒有輸超過 3 分（2、19、4、6、−3）。"],
            ["", "GSW 最近 5 個主場只有 2 場贏 4 分以上（1、19、2、−4、25）。"],
            ["", "DAL 近 5 場 ORTG 127.9，聯盟第 1。"]
          ],
          counter: "GSW 本季主場 10 勝 2 敗。",
          en: {
            pick: "DAL +3.5",
            reasons: [
              ["", "DAL didn't lose by more than 3 in any of its last 5 road games (2, 19, 4, 6, −3)."],
              ["", "GSW won by 4 or more in only 2 of its last 5 home games (1, 19, 2, −4, 25)."],
              ["", "DAL's offensive rating over the last 5 is 127.9, 1st in the league."]
            ],
            counter: "GSW is 10-2 at home this season."
          }
        }
      }
    },
    "2026-12-24": {
      games: {
        "HOU@PHI": {
          pick: "HOU -5.5",
          odds: "1.93",
          reasons: [
            ["", "PHI 近 5 場有 4 場輸 6 分以上（輸 17、18、32、11 分）。"],
            ["", "PHI 近 10 場 ORTG 108.4，聯盟第 27；HOU 近 10 場 DRTG 111.4，聯盟第 5。"],
            ["", "HOU 本季 ORTG 121.7，聯盟第 1；PHI 近 5 場 DRTG 123.7，聯盟第 28。"]
          ],
          counter: "HOU 最近 5 個客場只有 2 場贏 6 分以上，另外 3 場都輸；PHI 本季主場 11 勝 5 敗。",
          en: {
            pick: "HOU -5.5",
            reasons: [
              ["", "PHI lost by 6 or more in 4 of its last 5 games (by 17, 18, 32 and 11)."],
              ["", "PHI's offensive rating over the last 10 is 108.4, 27th in the league; HOU's defensive rating over the last 10 is 111.4, 5th."],
              ["", "HOU's offensive rating this season is 121.7, 1st in the league; PHI's defensive rating over the last 5 is 123.7, 28th."]
            ],
            counter: "HOU won by 6 or more in only 2 of its last 5 road games and lost the other 3; PHI is 11-5 at home this season."
          }
        },
        "SAS@BKN": {
          pick: "BKN +11.5",
          odds: "1.935",
          reasons: [
            ["", "BKN 近 10 場沒有輸超過 10 分，這個盤 10 場都會過。"],
            ["", "BKN 近 10 場 6 勝 4 敗，DRTG 111.5，聯盟第 6。"],
            ["", "SAS 近 10 場只有 4 場贏 12 分以上。"]
          ],
          counter: "SAS 本季客場 13 勝 2 敗，最近 5 個客場有 3 場贏 12 分以上；BKN 本季主場 4 勝 10 敗。",
          en: {
            pick: "BKN +11.5",
            reasons: [
              ["", "BKN hasn't lost by more than 10 in its last 10 games, so this line would have covered in all 10."],
              ["", "BKN is 6-4 over the last 10 with a 111.5 defensive rating, 6th in the league."],
              ["", "SAS won by 12 or more in only 4 of its last 10 games."]
            ],
            counter: "SAS is 13-2 on the road this season and won by 12 or more in 3 of its last 5 road games; BKN is 4-10 at home."
          }
        },
        "UTA@NYK": {
          pick: "NYK 小 115.5",
          odds: "1.84",
          reasons: [
            ["", "NYK 近 10 場有 9 場沒超過 115.5。"],
            ["", "NYK 本季場均 109.0 分，近 5 場場均 106.0 分。"],
            ["", "NYK 本季 PACE 95.3，聯盟第 29。"]
          ],
          counter: "UTA 近 5 場每場都失 119 分以上，近 5 場 DRTG 126.1，聯盟第 29。",
          en: {
            pick: "NYK Under 115.5",
            reasons: [
              ["", "NYK didn't top 115.5 in 9 of its last 10 games."],
              ["", "NYK averages 109.0 points this season and 106.0 over the last 5."],
              ["", "NYK's pace this season is 95.3, 29th in the league."]
            ],
            counter: "UTA allowed 119 or more in each of its last 5 games, with a 126.1 defensive rating in that span, 29th in the league."
          }
        },
        "DEN@LAL": {
          pick: "LAL 不讓分",
          odds: "1.599",
          reasons: [
            ["", "LAL 本季 23 勝 6 敗，主場 10 勝 3 敗。"],
            ["", "LAL 近 10 場 8 勝 2 敗，近 5 場全勝；DEN 近 10 場 4 勝 6 敗。"],
            ["", "LAL 本季 ORTG 119.0，聯盟第 2；DEN 本季 DRTG 115.9，聯盟第 19。"]
          ],
          counter: "DEN 近 5 場 DRTG 109.1，聯盟第 2；DEN 本季客場 10 勝 6 敗。",
          en: {
            pick: "LAL Moneyline",
            reasons: [
              ["", "LAL is 23-6 this season, 10-3 at home."],
              ["", "LAL is 8-2 over the last 10 and has won its last 5; DEN is 4-6 over the last 10."],
              ["", "LAL's offensive rating this season is 119.0, 2nd in the league; DEN's defensive rating is 115.9, 19th."]
            ],
            counter: "DEN's defensive rating over the last 5 is 109.1, 2nd in the league; DEN is 10-6 on the road this season."
          }
        },
        "GSW@LAC": {
          pick: "GSW 大 115.5",
          odds: "1.81",
          reasons: [
            ["", "GSW 近 10 場 ORTG 119.1，聯盟第 6，場均 117.4 分。"],
            ["", "LAC 最近 5 個主場有 4 場失 116 分以上。"],
            ["", "LAC 近 5 場 DRTG 118.0，聯盟第 21，場均失 119.0 分。"]
          ],
          counter: "GSW 本季場均只有 113.4 分，近 10 場有 4 場沒超過 115.5；LAC 近 10 場有 5 場失分不到 116。",
          en: {
            pick: "GSW Over 115.5",
            reasons: [
              ["", "GSW's offensive rating over the last 10 is 119.1, 6th in the league, averaging 117.4 points."],
              ["", "LAC allowed 116 or more in 4 of its last 5 home games."],
              ["", "LAC's defensive rating over the last 5 is 118.0, 21st in the league, allowing 119.0 per game."]
            ],
            counter: "GSW averages only 113.4 this season and didn't top 115.5 in 4 of its last 10; LAC allowed fewer than 116 in 5 of its last 10."
          }
        }
      }
    }
  }
};
