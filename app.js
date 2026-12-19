(function () {
  "use strict";

  var D = window.NBA_DATA;
  var T = D.teams;
  var HOME_ADV = D.homeAdvantage;
  var WIN_SD = 13.5;  // 預測分差換算成勝率用的標準差（分）
  function md(d) { return Number(d.slice(5, 7)) + "/" + Number(d.slice(8)); }  // "2026-11-08" -> "11/8"

  var $ = function (id) { return document.getElementById(id); };
  // 外部來的字（ESPN 的球員名、傷病狀態、比賽備註、比賽時鐘…）要放進 innerHTML 之前一律先過這裡，< > 這些符號才只會被當成文字、不會被當成網頁程式碼執行
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  // ESPN 傷病資料的球員編號藏在連結裡；找不到回傳 null
  function athleteId(x) {
    var m = /\/id\/(\d+)\//.exec(JSON.stringify((x.athlete && x.athlete.links) || []));
    return m ? m[1] : null;
  }
  var awaySel = $("away");
  var homeSel = $("home");

  // 球季進行中：資料帶有模型參數時，預測只用本季已打的比賽（不用上季表現；參數見 build_data.py 的 MODEL）
  var MODEL = D.mode === "in_season" && D.model ? D.model : null;

  var SCHEDULE = window.NBA_SCHEDULE || null;  // 賽程（球季進行中才有，build_data.py 產生；日期與時間都是台灣時間）
  var ABBR = {};  // 縮寫 -> 球隊 key；網址和賽程都用縮寫
  Object.keys(T).forEach(function (k) { ABBR[T[k].abbr] = k; });
  var neutral = false;   // 目前這場是不是中立場地（從賽程點進來才可能是）；中立場地不加主場優勢
  var fromDate = null;   // 從哪一天的賽程點進來的（用來顯示「回到賽程」）
  var PRE = D.pre || null;  // 最近一個比賽日「開打之前」的球隊數據（build_data.py 產生），給已完賽的比賽看賽前預測
  var PRE_DAYS = D.preDays || {};  // 更早的比賽日各自「開打之前」的球隊數據（只有預測公式要用的欄位），給賽程卡片顯示賽前預測，不能點進去
  var pregame = false;      // 目前是不是在看一場已完賽比賽（固定頁面：賽前預測、賽前數據、當時盤口，不能換隊）
  var finalGame = null;     // 上面那場已完賽比賽在賽程裡的資料（pregame 為 true 時才有）

  // ---------- 依資料模式切換的文字 ----------
  // D.mode："preseason" = 拿上一季整季數據當賽季前預測；"in_season" = 球季進行中，用本季已打的比賽
  var MODE = D.mode === "in_season" ? "in_season" : "preseason";
  var N_GAMES = D.games.toLocaleString("en-US");
  var COPY = {
    preseason: {
      title: "NBA 賽季前對戰預測",
      notice: "目前使用 " + D.season + " 例行賽的數據（凍結在 " + D.asOf + "），當作 " + D.nextSeason +
        " 開季前的預測，所以準確度有限：賽季前預估的勝負命中率約 60%。" +
        "（66.5% 是賽季中、用本季累積數據的回測數字，不適用於賽季前預測。）新球季開打後，數據會更新。",
      statsTitle: "上季數據對照",
      l10note: "上季季末",
      h2hTitle: D.season + " 例行賽對戰 ",
      sources: ["Basketball-Reference.com"],
      foot: "整理自 " + D.season + " 例行賽 " + N_GAMES + " 場"
    },
    in_season: {
      title: "NBA 勝負預測",
      notice: "",  // 球季進行中不顯示說明框（資料更新到哪天，頁尾會寫）
      statsTitle: D.season + " 本季數據對照",
      recLabel: "本季戰績",
      l10note: "",
      h2hTitle: D.season + " 例行賽對戰 ",
      sources: ["ESPN（本季數據、賭盤、傷病）"].concat(D.h2hPrev || D.h2hHist ? ["Basketball-Reference.com（僅上季整季比分）"] : []),
      foot: "整理自 " + D.season + " 例行賽已完成的 " + N_GAMES + " 場"
    }
  }[MODE];
  COPY.recLabel = COPY.recLabel || "整季戰績";

  // ---------- 預測公式（與舊專案 api.py 完全一致） ----------
  // ha = 主場優勢（分）；不給就用預設，中立場地傳 0
  function predictPace(a, h, ha) {
    var avg = (a.pace + h.pace) / 2;
    return {
      away: (a.off / a.pace * avg + h.def / h.pace * avg) / 2,
      home: (h.off / h.pace * avg + a.def / a.pace * avg) / 2 + (ha == null ? HOME_ADV : ha)
    };
  }

  // ---------- 近況預測（球季進行中）：用近 10 場的 PACE 法 ----------
  // 和賽季前的 PACE 法同一個公式，只是改用「近 10 場」（不滿 10 場就用已打場數）的得失分，PACE 用本季累積值：
  // 兩隊得失分交叉配對 -> 各除以自己的 PACE（變成每回合得分）-> 乘上預估 PACE（兩隊 PACE 的平均）-> 主隊 +1
  function predictLast10(a, h, ha) {
    var avg = (a.pace + h.pace) / 2;
    return {
      away: (a.l10off / a.pace * avg + h.l10def / h.pace * avg) / 2,
      home: (h.l10off / h.pace * avg + a.l10def / a.pace * avg) / 2 + (ha == null ? HOME_ADV : ha)
    };
  }

  // ---------- 球季進行中的預測（只用本季已打的比賽） ----------
  // 球隊評分 = SRS（考慮對手強弱的評分，每場比賽越近權重越高）＋ 上季評分當開季起點，由 build_data.py 算好放在 t.rating
  // （舊資料檔沒有 rating 時退回舊公式：整季、近 10 場的淨勝分各往平均拉回，按 recentWeight 混合）
  // 預測分差 = 主隊評分 - 客隊評分 + 主場優勢（完整分差，不像 PACE 法把分差砍半，所以主場是 2 分不是 1 分）
  // 預測總分 = 兩隊場均得失分直接平均（整季至今與近 10 場按同樣比例混合，不用 PACE）；
  // 再用 主隊 = 總分/2 + 分差/2 拆成兩隊比分
  function shrunk(n, net) { return n * net / (n + MODEL.shrinkK); }

  function rating(t) {
    if (typeof t.rating === "number") return t.rating;  // build_data.py 算好的 SRS 球隊評分（考慮對手強弱＋上季當開季起點）
    var w = MODEL.recentWeight;  // 舊資料檔沒有 rating 欄位時，退回舊公式
    return (1 - w) * shrunk(t.gp, t.net) + w * shrunk(Math.min(10, t.gp), t.net10);
  }

  // adj = { a: 客隊扣分, h: 主隊扣分, t: 總分調整 }（點數）；扣分（傷病、連兩天）扣在預測分差上：新分差 = 原分差 - 主隊扣分 + 客隊扣分，總分不變；
  // t 是兩隊歷史對戰節奏調整，只加在預測總分上、不動分差
  function predictSeason(a, h, ha, adj) {
    var w = MODEL.recentWeight;
    var totalSeason = (a.off + h.def) / 2 + (h.off + a.def) / 2;
    var totalRecent = (a.l10off + h.l10def) / 2 + (h.l10off + a.l10def) / 2;
    var total = (1 - w) * totalSeason + w * totalRecent + (adj && adj.t ? adj.t : 0);  // adj.t = 兩隊歷史對戰節奏調整（只動總分）
    var margin = rating(h) - rating(a) + (ha == null ? MODEL.homeAdv : ha) - (adj ? adj.h - adj.a : 0);
    return { away: total / 2 - margin / 2, home: total / 2 + margin / 2 };
  }

  // ---------- 下拉選單 ----------
  function fillSelect(sel) {
    var groups = { E: "東區", W: "西區" };
    Object.keys(groups).forEach(function (conf) {
      var og = document.createElement("optgroup");
      og.label = groups[conf];
      Object.keys(T)
        .filter(function (k) { return T[k].conf === conf; })
        .sort(function (x, y) { return T[x].zh.localeCompare(T[y].zh, "zh-Hant"); })
        .forEach(function (k) {
          var o = document.createElement("option");
          o.value = k;
          o.textContent = T[k].zh + "（" + T[k].abbr + "）";
          og.appendChild(o);
        });
      sel.appendChild(og);
    });
  }

  // ---------- 畫面 ----------
  // 本季 0 場的球隊沒有場均數據（資料裡是 null），顯示「—」
  function f1(n) { return n == null ? "—" : n.toFixed(1); }

  // 隊徽文字色：白字對比（WCAG 相對亮度公式）不到 4.5 就改黑字
  function badgeTextColor(hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    var lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    return 1.05 / (lum + 0.05) >= 4.5 ? "#fff" : "#000";
  }

  // 連勝 / 連敗：3 場起才在隊徽上方標出來；連勝橘色 🔥、連敗藍色 🧊
  var STREAK_MIN = 3;
  function streakText(t) {
    if (t.streak >= STREAK_MIN) return "🔥 " + t.streak + " 連勝";
    if (t.lstreak >= STREAK_MIN) return '<span class="cold">🧊 ' + t.lstreak + " 連敗</span>";
    return "";
  }

  // streak：undefined = 不留位置；字串 = 隊徽上方那一行（空字串留空白，讓兩隊的隊徽仍然對齊）
  function teamBlock(t, role, score, isWinner, streak) {
    var el = document.createElement("div");
    el.className = "team" + (isWinner ? " winner" : "");
    el.innerHTML =
      (streak === undefined ? "" : '<div class="streak">' + (streak || "&nbsp;") + "</div>") +
      '<span class="badge" style="background:' + t.color + ";color:" + badgeTextColor(t.color) + '">' + t.abbr + "</span>" +
      '<div class="name">' + t.zh + "</div>" +
      '<div class="role">' + role + "</div>" +
      '<div class="score">' + (typeof score === "string" ? score : f1(score)) + "</div>";  // 傳字串就原樣顯示（實際比分是整數）
    return el;
  }

  function setBlock(id, node) {
    var host = $(id);
    host.replaceWith(node);
    node.id = id;
  }

  // ---------- 數據對照：球隊名稱與數字用隊色，較優的一方加皇冠 ----------
  function hexToRgb(hex) {
    return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
  }

  function luminance(rgb) {  // WCAG 相對亮度
    var c = rgb.map(function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  // 隊色直接當文字色，有些顏色在卡片底色上會看不清楚（深色底上的深藍、淺色底上的亮黃）：
  // 對比不到 4.5 就往白色（深色底）或黑色（淺色底）一步步調整，直到看得清楚，色相不變
  // minRatio 預設 4.5（文字用）；比例條這種色塊只要和底色分得開就好，傳比較小的值（金黃色才不會被壓成咖啡色）
  function readableOn(hex, bg, minRatio) {
    var need = minRatio || 4.5;
    var c = hexToRgb(hex);
    var bgL = luminance(bg);
    var target = bgL < 0.5 ? [255, 255, 255] : [0, 0, 0];
    for (var p = 0; p <= 1.0001; p += 0.05) {
      var m = c.map(function (v, i) { return Math.round(v + (target[i] - v) * p); });
      var l = luminance(m);
      if ((Math.max(l, bgL) + 0.05) / (Math.min(l, bgL) + 0.05) >= need) return "rgb(" + m.join(",") + ")";
    }
    return "rgb(" + target.join(",") + ")";
  }

  function cardBackground() {
    var m = getComputedStyle($("stats-title").closest(".card")).backgroundColor.match(/\d+/g);
    return [Number(m[0]), Number(m[1]), Number(m[2])];
  }

  // 比較兩邊的數字，回傳較優的一方："a"（客隊）、"h"（主隊），一樣或無法比較回傳 null
  function betterHigh(x, y) { return x > y ? "a" : (y > x ? "h" : null); }
  function betterLow(x, y) { return x < y ? "a" : (y < x ? "h" : null); }
  function betterRecord(ra, rh) {  // "7-1" 對 "3-4"：比勝率；其中一隊 0 場、或勝率一樣都不給皇冠
    var pa = ra.split("-").map(Number), ph = rh.split("-").map(Number);
    var ta = pa[0] + pa[1], th = ph[0] + ph[1];
    if (!ta || !th) return null;
    return betterHigh(pa[0] * th, ph[0] * ta);
  }

  // "53-29" 的小字：勝率 "64.6%"
  function rateSub(rec) {
    var p = rec.split("-");
    var w = Number(p[0]);
    var total = w + Number(p[1]);
    return '<span class="rate">' + (total ? (w / total * 100).toFixed(1) + "%" : "—") + "</span>";
  }

  // 聯盟排名小字「聯盟第 N」：在全部 30 隊裡比 key 這個欄位（dir = -1 越大越前面，1 越小越前面）；比我好的隊數 + 1，同分並列；沒有這欄的隊不參與
  // pool = 拿哪一份球隊總表來比（不給就用現在的 T；已完賽的固定頁面要用「那天賽前」的總表）；paren = true 就寫成「(聯盟第 N)」
  function leagueRank(key, t, dir, pool, paren) {
    var better = 0;
    pool = pool || T;
    Object.keys(pool).forEach(function (k) {
      var v = pool[k][key];
      if (v == null) return;
      if (dir < 0 ? v > t[key] : v < t[key]) better++;
    });
    return '<span class="rate">' + (paren ? "(" : "") + "聯盟第 " + (better + 1) + (paren ? ")" : "") + "</span>";
  }

  // 一格數據：數字（隊色）+ 較優的加一顆星 + 小字；較優的一邊也用粗體，另一邊維持原樣；平手兩邊都一樣
  // left = true：左邊那隊的格子，星星掛在數字左邊；右邊那隊掛在右邊。星星是浮在數字旁邊（不佔位置），所以每一格的數字都固定置中、上下對齊
  // trend = "up" / "down" / 空：近 5 場 ORTG、DRTG 跟近 10 場比，變好 ▲（紅）、變差 ▼（綠）（掛在數字的另一邊：星星在左邊的那隊掛右邊，反過來也一樣）
  function statCell(main, sub, better, color, left, trend) {
    var star = better ? '<span class="best ' + (left ? "best-l" : "best-r") + '" role="img" aria-label="較優" title="較優">⭐</span>' : "";
    var tr = trend ? '<span class="trend trend-' + trend + " " + (left ? "trend-r" : "trend-l") + '" role="img" aria-label="' + (trend === "up" ? "比近 10 場變好" : "比近 10 場變差") + '" title="' +
      (trend === "up" ? "比近 10 場變好" : "比近 10 場變差") + '">' + (trend === "up" ? "▲" : "▼") + "</span>" : "";
    return '<td class="' + (better ? "adv" : "") + '" style="color:' + color + '"><span class="sv">' + main + star + tr + "</span>" + (sub || "") + "</td>";
  }
  // 近 5 場和近 10 場比：回傳 "up"（變好）/ "down"（變差）/ null（一樣或沒有資料）。hiGood = true 越大越好（ORTG、勝率），false 越小越好（DRTG）
  function trendOf(v5, v10, hiGood) {
    if (v5 == null || v10 == null || isNaN(v5) || isNaN(v10) || v5 === v10) return null;
    return (v5 > v10) === hiGood ? "up" : "down";
  }

  // 實力評分格："+8.4" 加一行小字「已打 8 場」
  function ratingText(t) {
    var r = rating(t);
    return (r >= 0 ? "+" : "") + f1(r);
  }

  // 某一份交手資料（本季或上季）裡，客隊 a 和主隊 h 的對戰；沒有交手就回傳空字串
  function h2hBlock(data, title, a, h) {
    var pair = [a.abbr, h.abbr].sort();
    var meetings = data[pair[0] + "-" + pair[1]] || [];
    if (!meetings.length) return "";
    var awayFirst = a.abbr === pair[0];
    var awayWins = 0;
    var lines = meetings.map(function (m) {
      var ap = awayFirst ? m[0] : m[1];
      var hp = awayFirst ? m[1] : m[0];
      if (ap > hp) awayWins++;
      // 贏的那一側（隊名 + 分數）調亮，輸的那側維持暗灰色
      return '<div class="h2h-game"><span' + (ap > hp ? ' class="h2h-win"' : "") + ">" + a.zh + " " + ap + "</span> : <span" +
        (hp > ap ? ' class="h2h-win"' : "") + ">" + hp + " " + h.zh + "</span></div>";
    });
    return '<div class="h2h-block"><div class="h2h-title">' + title + meetings.length + " 場：" + '<span class="h2h-rec">' + a.zh + " " +
      awayWins + " 勝 " + (meetings.length - awayWins) + " 敗</span></div>" + lines.join("") + "</div>";
  }

  // 交手紀錄的球季來源（新到舊）：本季，加上球季進行中才有的歷史球季（新版資料 h2hHist；舊版資料只有上季 h2hPrev）
  var H2H_NAMES = ["本季", "上季", "上上季", "上上上季"];
  var h2hSel = null;  // 下拉選單目前選的球季；換球隊、換比賽時維持同一個選擇
  // 本季交手：已完賽的固定頁面只能算那天開打之前的（最近一個比賽日在 PRE.h2h，更早的在 D.preH2h）；剛打完、資料還沒更新的比賽本來就還沒算進去
  function seasonH2h() {
    if (!pregame || !finalGame || finalGame.live) return D.h2h;
    if (PRE && PRE.h2h && finalGame.d === PRE.date) return PRE.h2h;
    return (D.preH2h && D.preH2h[finalGame.d]) || D.h2h;
  }
  function h2hSources() {
    var list = [{ label: D.season, data: seasonH2h() }];
    if (MODEL) {
      var hist = D.h2hHist || (D.h2hPrev ? (function () { var o = {}; o[D.prevSeason] = D.h2hPrev; return o; })() : null);
      Object.keys(hist || {}).forEach(function (s) { list.push({ label: s, data: hist[s] }); });
    }
    return list;
  }
  // 最下面一行：統計三季（最近三個完整球季，不含進行中的本季）兩隊交手，客隊 a 幾勝幾敗；沒有歷史資料就不顯示
  function h2hTotalLine(src, a, h) {
    var past = src.slice(1, 4);
    if (!past.length) return "";
    var pair = [a.abbr, h.abbr].sort(), awayFirst = a.abbr === pair[0], w = 0, l = 0, sa = 0, sh = 0;
    past.forEach(function (s) {
      (s.data[pair[0] + "-" + pair[1]] || []).forEach(function (m) {
        var ap = awayFirst ? m[0] : m[1], hp = awayFirst ? m[1] : m[0];
        if (ap > hp) w++; else l++;
        sa += ap; sh += hp;
      });
    });
    var range = past.length > 1 ? past[past.length - 1].label + "～" + past[0].label : past[0].label;
    return '<div class="h2h-total">統計三季（' + range + '）<br><span class="nw">' + (w + l ? a.zh + " " + w + " 勝 " + l + " 敗" : "沒有交手") + "</span>" +
      (w + l ? '<br><span class="nw">平均比分 ' + a.zh + " " + f1(sa / (w + l)) + "\u00a0:\u00a0" + f1(sh / (w + l)) + " " + h.zh + "</span>" : "") + "</div>";
  }
  function drawH2h(a, h) {
    var box = $("h2h"), src = h2hSources();
    var body = function (s) {
      return h2hBlock(s.data, s.label + " 例行賽對戰 ", a, h) || '<div class="h2h-none">' + s.label + " 例行賽沒有交手</div>";
    };
    if (src.length < 2) {  // 賽季前（只有一個球季）：沒有選單，沒有交手就整塊不顯示
      var only = h2hBlock(src[0].data, src[0].label + " 例行賽對戰 ", a, h);
      box.innerHTML = only;
      box.hidden = !only;
      return;
    }
    var pick = src.filter(function (s) { return s.label === h2hSel; })[0] ||
      src.filter(function (s) { return h2hBlock(s.data, "", a, h); })[0] || src[0];  // 預設：本季（沒有交手就退到最近一季有交手的）
    h2hSel = pick.label;
    box.innerHTML = '<div class="h2h-pick"><select id="h2h-season" aria-label="交手紀錄的球季">' + src.map(function (s, i) {
      return '<option value="' + s.label + '"' + (s.label === pick.label ? " selected" : "") + ">" + s.label + "（" + (H2H_NAMES[i] || "") + "）</option>";
    }).join("") + '</select></div><div id="h2h-body">' + body(pick) + "</div>" + h2hTotalLine(src, a, h);
    box.hidden = false;
    $("h2h-season").onchange = function () {
      h2hSel = this.value;
      $("h2h-body").innerHTML = body(src.filter(function (s) { return s.label === h2hSel; })[0]);
    };
  }

  function winnerOf(p) { return p.home >= p.away ? "home" : "away"; }

  // 預測信心：看大比分（①實力評分法）兩隊比分各四捨五入到 0.1 之後的分差（取絕對值），門檻讓三個等級的場數大約各占三分之一
  // （三季回測、含傷病扣分的預測分差）：0 ~ 3.5 分 低信心 ／ 3.6 ~ 8.0 分 中信心 ／ 8.1 分以上 高信心（猜對率見 README）
  function confidenceOf(p) {
    var gap = Math.round(Math.abs(Number(f1(p.home)) - Number(f1(p.away))) * 10) / 10;
    if (gap <= 3.5) return { key: "low", label: "低信心" };
    if (gap <= 8.0) return { key: "mid", label: "中信心" };
    return { key: "high", label: "高信心" };
  }

  function confHtml(p) {  // 帶顏色的信心字樣：高 = 綠、中 = 橘、低 = 紅
    var c = confidenceOf(p);
    return '<span class="conf conf-' + c.key + '">' + c.label + "</span>";
  }

  // 球季進行中：兩個分數與「兩種模式方向是否一致」（賽程列表和對戰畫面共用）；neutral 時不加主場優勢
  // 傷病扣分（資料由 build_data.py 寫進賽程，11/8 起的比賽才有；已開賽的比賽凍結在開賽前最後一次更新）
  // 連兩天（back-to-back）：build_data.py 在賽程裡標 b = "a" / "h" / "ah"（客隊 / 主隊 / 兩隊都是前一天也有比賽），每隊扣 SCHEDULE.b2bDeduct 分，一樣只動分差、不動總分
  function gameAdj(g) {  // 這場比賽的扣分 { a, h }（傷病 + 連兩天）；沒人被扣回傳 null
    if (!g) return null;
    var d = (SCHEDULE && SCHEDULE.b2bDeduct) || 0, b = g.b || "";
    var a = (g.ja || 0) + (b.indexOf("a") >= 0 ? d : 0), h = (g.jh || 0) + (b.indexOf("h") >= 0 ? d : 0), t = g.pt || 0;
    return a || h || t ? { a: a, h: h, t: t } : null;
  }
  function b2bNote(a, h, g) {  // 預測頁「連兩天」那行字：哪隊昨天也有比賽；沒有回傳空字串
    var b = (g && g.b) || "", list = [];
    if (b.indexOf("a") >= 0) list.push(a.zh);
    if (b.indexOf("h") >= 0) list.push(h.zh);
    return list.join("、");
  }
  function matchAdj(a, h) {  // 自選對戰：有這組的下一場賽程就用那場（和賽程上的預測一致），沒有就用兩隊「現在」的缺陣扣分
    var ug = upcomingGameOf(a.abbr, h.abbr);
    if (ug) return gameAdj(ug);
    var inj = SCHEDULE && SCHEDULE.inj;
    return inj && (inj[a.abbr] || inj[h.abbr]) ? { a: inj[a.abbr] || 0, h: inj[h.abbr] || 0 } : null;
  }
  function adjNote(a, h, g) {  // 預測頁「已納入傷病」那行字；沒人被扣回傳空字串
    var list = [];
    if (g) {
      (g.jp || []).forEach(function (x) { list.push([x[0] === "a" ? a : h, x[1], x[2]]); });
    } else if (SCHEDULE && SCHEDULE.injn) {
      [a, h].forEach(function (t) { (SCHEDULE.injn[t.abbr] || []).forEach(function (x) { list.push([t, x[0], x[1]]); }); });
    }
    return list.map(function (x) { return x[0].zh + " " + x[1]; }).join("、");
  }

  function compareModels(a, h, isNeutral, adj) {
    var ha = isNeutral ? 0 : null;
    var p1 = predictSeason(a, h, ha, adj);
    var p2 = predictLast10(a, h, ha);
    return { p1: p1, p2: p2, w1: winnerOf(p1), w2: winnerOf(p2), same: winnerOf(p1) === winnerOf(p2) };
  }

  // 賽程裡已完賽的那一場（台灣日期 date；網址沒帶日期就當作最近一個比賽日）；找不到就回傳 null
  function findFinal(aAbbr, hAbbr, date) {
    if (!SCHEDULE || !PRE) return null;
    var d = isDate(date) ? date : PRE.date;
    for (var i = 0; i < SCHEDULE.games.length; i++) {
      var g = withLive(SCHEDULE.games[i]);
      if (g.s === "F" && g.d === d && g.a === aAbbr && g.h === hAbbr && preGameInfo(g)) return g;
    }
    return null;
  }

  // 某場已完賽比賽「開打之前」的球隊數據：最近一個比賽日在 PRE，更早的在 PRE_DAYS
  function snapshotOf(g) { return g.live ? T : g.d === PRE.date ? PRE.teams : PRE_DAYS[g.d]; }

  // ESPN 說「打完了」、但我們的資料檔還沒更新的比賽：先記下最終比分，畫面上當成已完賽處理（賽前預測用目前的球隊數據算，因為這場還沒算進去）
  // 更新資料之後這些比賽在賽程裡就是正式的已完賽，這份暫存就用不到了
  var liveFinals = {};  // "日期|客隊|主隊" -> { as, hs }
  function withLive(g) {
    var f = liveFinals[g.d + "|" + g.a + "|" + g.h];
    if (!f || (g.s !== "S" && g.s !== "L")) return g;
    return Object.assign({}, g, { s: "F", as: f.as, hs: f.hs, ot: f.ot, live: true });
  }

  // 折疊卡片（和「賭盤變化」一樣：點標題展開 / 收起，預設收起來）。卡片內容會被重畫（票數更新、傷病名單載入完），
  // 所以展開與否記在 foldOpen（卡片代號 -> 是否展開），重畫時照記的狀態開著；換一場比賽（render）就全部收回去
  var foldOpen = {};
  var FOLD_DEFAULT_OPEN = {};  // 預設就展開的卡片（用 foldHtml 畫的；render 依已完賽 / 還沒開賽設定）；其他一律預設收起
  // 前面有 emoji 的標題：emoji 另外算（掛在文字左邊、不佔寬度），文字才會正中、每張卡片上下對得齊
  function iconTitle(ico, text) {
    return '<span class="t-mid"><span class="t-ico" aria-hidden="true">' + ico + '</span><span class="t-txt">' + text + "</span></span>";
  }

  function foldHtml(id, title, inner) {
    var open = id in foldOpen ? foldOpen[id] : !!FOLD_DEFAULT_OPEN[id];
    return '<details class="ot-details fold" data-fold="' + id + '"' + (open ? " open" : "") + "><summary>" + title + "</summary>" + inner + "</details>";
  }
  document.addEventListener("toggle", function (e) {  // toggle 事件不會往上傳，要用 capture 才收得到
    var d = e.target;
    if (d && d.dataset && d.dataset.fold) foldOpen[d.dataset.fold] = d.open;
  }, true);

  // 預測頁最上面的小字（已納入傷病 / 未納入傷病 / back-to-back，各一行；沒有內容的行不顯示）
  var injNoteState = { inj: "", unc: "", b2b: "" }, uncToken = 0;
  function drawInjNote() {
    var el = $("inj-adj-note"), lines = [injNoteState.inj, injNoteState.unc, injNoteState.b2b].filter(Boolean);
    el.textContent = "";
    lines.forEach(function (t, i) {  // 隊名、球員名是文字，用文字節點塞進去
      if (i) el.appendChild(document.createElement("br"));
      el.appendChild(document.createTextNode(t));
    });
    el.hidden = !lines.length;
  }

  // 「未納入傷病」：出賽成疑的人（模型沒扣分，所以另外列出來，寫明原因）。只列「缺陣時模型會扣分」的球員——本季至少出賽 3 場、場均得分有等級（不是板凳）：
  //   ・每日觀察（Day-To-Day）：模型只扣「缺陣（Out）」，每日觀察不算
  //   ・預計這場回歸（缺陣但回歸日剛好是這場或前一天）：模型不扣（見 backForNextGame）
  // 資料是打開頁面時從 ESPN 即時抓的（和傷病名單卡片同一份）；板凳、確定缺陣但這場沒扣的人不在這裡
  function uncertainOf(res, key, t) {
    var out = [];
    (res.by[key] || []).forEach(function (x) {
      var pid = athleteId(x);
      var p = pid ? playerStat(pid) : null;
      if (!p || p.gp < 3 || p.t > 4) return;
      var why = x.status === "Day-To-Day" ? "每日觀察，出賽成疑" : backForNextGame(x, t.abbr) ? "預計回歸，出賽成疑" : "";
      if (why) out.push({ t: t, n: (x.athlete && x.athlete.displayName) || "?", why: why, pts: p.pts });
    });
    return out;
  }
  function loadUncertain(aKey, hKey, a, h) {
    var token = uncToken;
    fetchInjuries().then(function (res) {
      if (token !== uncToken) return;
      var list = uncertainOf(res, aKey, a).concat(uncertainOf(res, hKey, h)).sort(function (x, y) { return y.pts - x.pts; });
      injNoteState.unc = list.length ? "未納入傷病：" + list.map(function (u) { return u.t.zh + " " + u.n + "（" + u.why + "）"; }).join("、") : "";
      drawInjNote();
    }, function () { /* 抓不到就不顯示這一行 */ });
  }

  function render() {
    foldOpen = {};
    // 卡片順序與預設展開：已完賽 = 得分前三（展開）、數據對照（收起）；還沒開賽 = 數據對照（展開）、傷病名單、得分前三（收起）。其他卡片都預設收起
    FOLD_DEFAULT_OPEN = pregame ? { players: true } : {};
    $("stats-fold").open = !pregame;
    if (pregame) $("stats-card").parentNode.insertBefore($("players-card"), $("stats-card"));
    else $("inj-card").parentNode.insertBefore($("players-card"), $("recent-card"));  // 還沒開賽：傷病名單 -> 得分前三 -> 最近五場（recent-card 在 HTML 裡就在賭盤前面）
    var aKey = awaySel.value;
    var hKey = homeSel.value;
    var hint = $("hint");
    var result = $("result");
    $("neutral-note").hidden = !neutral;
    $("odds-card").hidden = true;  // 盤口等這次預測算完、確定有這場比賽才會再打開
    $("comment-card").hidden = true;  // 留言卡片也一樣，算完才打開
    $("analysis-card").hidden = true;  // 賽前分析也一樣
    $("inj-card").hidden = true;   // 傷病名單也一樣
    $("players-card").hidden = true;  // 得分前三球員也一樣
    $("recent-card").hidden = true;   // 最近五場戰績也一樣
    $("picker").hidden = pregame;  // 已完賽的比賽是固定頁面，不能換隊
    $("board-card").classList.toggle("only-h2h", pregame);  // 已完賽的固定頁面：上面已經有實際比分和賽前預測，這張卡只留交手紀錄
    $("pre-board").hidden = !pregame;
    $("final-board").hidden = !pregame;
    // 看已完賽比賽時，整頁都用「那天開打之前」的數據（隊名、隊色照常從球隊總表拿）
    var snap = pregame ? snapshotOf(finalGame) : null;
    var src = pregame ? { } : T;
    if (snap) { src[aKey] = Object.assign({}, T[aKey], snap[aKey]); src[hKey] = Object.assign({}, T[hKey], snap[hKey]); }

    if (aKey === hKey) {
      hint.textContent = "客隊和主隊不能是同一支球隊，請重新選擇。";
      hint.hidden = false;
      result.hidden = true;
      return;
    }
    var a = src[aKey];
    var h = src[hKey];
    // 本季 0 場的球隊沒有任何數據可算（球季進行中才會發生）
    var noGames = [a, h].filter(function (t) { return !t.gp; }).map(function (t) { return t.zh; });
    if (noGames.length) {
      hint.textContent = noGames.join("、") + " 本季尚未出賽，暫時無法預測。";
      hint.hidden = false;
      result.hidden = true;
      return;
    }
    hint.hidden = true;

    var adjGame = !MODEL ? null : pregame ? finalGame : upcomingGameOf(a.abbr, h.abbr);  // 傷病扣分來自這場比賽的賽程資料；沒有對應賽程（自選）就用兩隊現在的缺陣
    var cmp = MODEL ? compareModels(a, h, neutral, adjGame ? gameAdj(adjGame) : matchAdj(a, h)) : null;
    var injText = MODEL ? adjNote(a, h, adjGame) : "";
    var b2bText = MODEL ? b2bNote(a, h, adjGame) : "";
    // 預測頁最上面的小字，由上到下：已納入傷病 / 未納入傷病（出賽成疑的人，要等 ESPN 傷病名單回來才有）/ back-to-back
    injNoteState = { inj: injText ? (adjGame && adjGame.jb ? "事後回補傷病：" : "已納入傷病：") + injText : "", unc: "", b2b: b2bText ? "back-to-back：" + b2bText : "" };
    drawInjNote();
    uncToken++;  // 換比賽時，上一場還沒回來的名單不要再畫上來
    if (MODEL && !pregame) loadUncertain(aKey, hKey, a, h);  // 已完賽的固定頁面沒有「那天」的名單，不顯示未納入
    var pace = MODEL ? cmp.p1 : predictPace(a, h, neutral ? 0 : null);
    var wPace = winnerOf(pace);

    // 主記分板
    // 任一隊連勝（或連敗）3 場以上，兩隊都留出隊徽上方那一行（沒連勝的留白），隊徽才不會一高一低
    var showStreak = !pregame && (!!streakText(a) || !!streakText(h));
    setBlock("board-away", teamBlock(a, "客隊", pace.away, wPace === "away", showStreak ? streakText(a) : undefined));
    setBlock("board-home", teamBlock(h, "主隊", pace.home, wPace === "home", showStreak ? streakText(h) : undefined));
    var winTeam = wPace === "home" ? h : a;
    var diff = Math.abs(pace.home - pace.away);
    $("verdict-tag").textContent = winTeam.zh + " 勝";
    // 球季進行中不顯示「預測分差、總分」那一行（賽季前模式照舊）
    $("board-margin").hidden = !!MODEL;
    $("board-margin").textContent = "預測分差 " + f1(diff) + " 分，總分 " + f1(pace.home + pace.away) + " 分";

    // 預測信心（只有球季進行中才有）；②近況預測仍會算（compareModels），只是不顯示
    var alt = $("alt");
    alt.hidden = !MODEL;
    if (MODEL) {
      alt.innerHTML = '<div class="alt-title">預測信心</div><div class="alt-line">' + confHtml(cmp.p1) + "</div>";
    }
    // 已完賽的固定頁面：上面那塊換成「賽前預測 比分 信心」
    if (pregame) {
      // 第一張卡：實際比分（隊徽、隊名、大比分，贏的一方綠色）
      setBlock("final-away", teamBlock(a, "客隊", String(finalGame.as), finalGame.as > finalGame.hs));
      setBlock("final-home", teamBlock(h, "主隊", String(finalGame.hs), finalGame.hs > finalGame.as));
      $("final-board").querySelector(".tag").textContent = finalLabel(finalGame);
      $("final-q").innerHTML = quarterTable(a, h, finalGame);
      $("final-q").hidden = !finalGame.q;
      // 第二張卡：賽前預測、信心、各選項對錯
      $("pre-board").innerHTML = '<div class="pre-title">賽前預測</div>' +
        '<div class="pre-score">' + a.zh + " " + f1(cmp.p1.away) + " : " + f1(cmp.p1.home) + " " + h.zh + "</div>" +
        '<div class="pre-conf">' + confHtml(cmp.p1) + "</div>";
    }

    // 交手紀錄（以客隊為主視角）；球季進行中用下拉選單選球季：本季、上季、上上季、上上上季的交手比分（只供參考，不進預測）
    drawH2h(a, h);

    // 數據對照
    var bg = cardBackground();
    var aColor = readableOn(a.color, bg);
    var hColor = readableOn(h.color, bg);
    $("s-away").textContent = a.zh;
    $("s-home").textContent = h.zh;
    $("s-away").style.color = aColor;
    $("s-home").style.color = hColor;
    var l10note = COPY.l10note ? '<span class="row-note">' + COPY.l10note + "</span>" : "";
    // 每列：[列名, 客隊數字, 客隊小字, 主隊數字, 主隊小字, 較優的一方（null = 不放皇冠）]
    var rows = [];
    if (MODEL) {
      rows.push(["實力評分", ratingText(a), '<span class="rate">已打 ' + a.gp + " 場</span>",
        ratingText(h), '<span class="rate">已打 ' + h.gp + " 場</span>", betterHigh(Number(f1(rating(a))), Number(f1(rating(h))))]);
    }
    var rec = function (label, ra, rh) { return [label, ra, rateSub(ra), rh, rateSub(rh), betterRecord(ra, rh)]; };
    // 看的是 NBA 盃比賽：本季戰績那一格下面再寫盃賽戰績（已完賽的固定頁面算到開打前，和上面的戰績一致）
    var cupGame = adjGame && isCupGame(adjGame) ? adjGame : null;
    var cupSub = function (t) {
      var r = cupGame ? cupRecord(t.abbr, pregame ? cupGame.d : null) : "";
      return r ? '<span class="rate rate-cup" title="NBA 盃戰績">(' + r + ")</span>" : "";
    };
    var season = rec(COPY.recLabel, a.w + "-" + a.l, h.w + "-" + h.l);
    season[2] += cupSub(a);
    season[4] += cupSub(h);
    rows.push(season);
    rows.push(rec("主場戰績", a.home, h.home));
    rows.push(rec("客場戰績", a.road, h.road));
    rows.push(["場均得分", f1(a.off), "", f1(h.off), "", betterHigh(a.off, h.off)]);
    rows.push(["場均失分", f1(a.def), "", f1(h.def), "", betterLow(a.def, h.def)]);  // 失分越少越好
    if (MODEL && a.ortg != null && h.ortg != null) {  // 每百回合得分 / 失分（也就是 ORTG / DRTG，把節奏拿掉的進攻 / 防守效率）；沒有這兩個欄位的舊資料檔就不顯示
      rows.push(["每百回合得分<br>（ORTG）", f1(a.ortg), leagueRank("ortg", a, -1), f1(h.ortg), leagueRank("ortg", h, -1), betterHigh(a.ortg, h.ortg)]);
      rows.push(["每百回合失分<br>（DRTG）", f1(a.drtg), leagueRank("drtg", a, 1), f1(h.drtg), leagueRank("drtg", h, 1), betterLow(a.drtg, h.drtg)]);  // 失分越少越好
    }
    rows.push(rec("近 10 場戰績" + l10note, a.l10rec, h.l10rec));
    var pool = snap || T;  // 排名拿「這一頁數據的那份球隊總表」來比（已完賽的固定頁面是賽前那天的）
    if (MODEL && a.l10ortg != null && h.l10ortg != null) {  // 近 10 場每百回合得分 / 失分（ORTG / DRTG）+ 小字「(聯盟第 N)」；舊資料檔沒有這幾欄就退回場均得分 / 失分
      rows.push(["近 10 場 ORTG" + l10note, f1(a.l10ortg), leagueRank("l10ortg", a, -1, pool, true), f1(h.l10ortg), leagueRank("l10ortg", h, -1, pool, true), betterHigh(a.l10ortg, h.l10ortg)]);
      rows.push(["近 10 場 DRTG" + l10note, f1(a.l10drtg), leagueRank("l10drtg", a, 1, pool, true), f1(h.l10drtg), leagueRank("l10drtg", h, 1, pool, true), betterLow(a.l10drtg, h.l10drtg)]);  // 失分越少越好
    } else {
      rows.push(["近 10 場得分" + l10note, f1(a.l10off), "", f1(h.l10off), "", betterHigh(a.l10off, h.l10off)]);
      rows.push(["近 10 場失分" + l10note, f1(a.l10def), "", f1(h.l10def), "", betterLow(a.l10def, h.l10def)]);
    }
    if (MODEL && a.l10pace != null && h.l10pace != null) rows.push(["近 10 場 PACE" + l10note, f1(a.l10pace), "", f1(h.l10pace), "", null]);  // 近 10 場的節奏（沒有這個欄位的舊資料檔就不顯示）；節奏快慢沒有好壞
    if (a.l5rec != null && h.l5rec != null) {  // 近 5 場的戰績、得分、失分（沒有這幾個欄位的舊資料檔就不顯示；不滿 5 場就是已打的場數）
      rows.push(rec("近 5 場戰績", a.l5rec, h.l5rec));
      if (MODEL && a.l5ortg != null && h.l5ortg != null) {  // 近 5 場 ORTG / DRTG + 小字「(聯盟第 N)」；舊資料檔沒有就退回場均得分 / 失分
        // 最後一格 [客隊, 主隊] = 近 5 場和近 10 場比的趨勢（四捨五入到畫面上的 0.1 再比）：ORTG 變高、DRTG 變低都算變好
        var tn = function (k5, k10, hiGood) { return [trendOf(Number(f1(a[k5])), Number(f1(a[k10])), hiGood), trendOf(Number(f1(h[k5])), Number(f1(h[k10])), hiGood)]; };
        rows.push(["近 5 場 ORTG", f1(a.l5ortg), leagueRank("l5ortg", a, -1, pool, true), f1(h.l5ortg), leagueRank("l5ortg", h, -1, pool, true), betterHigh(a.l5ortg, h.l5ortg), tn("l5ortg", "l10ortg", true)]);
        rows.push(["近 5 場 DRTG", f1(a.l5drtg), leagueRank("l5drtg", a, 1, pool, true), f1(h.l5drtg), leagueRank("l5drtg", h, 1, pool, true), betterLow(a.l5drtg, h.l5drtg), tn("l5drtg", "l10drtg", false)]);  // 失分越少越好
      } else {
        rows.push(["近 5 場得分", f1(a.l5off), "", f1(h.l5off), "", betterHigh(a.l5off, h.l5off)]);
        rows.push(["近 5 場失分", f1(a.l5def), "", f1(h.l5def), "", betterLow(a.l5def, h.l5def)]);  // 失分越少越好
      }
    }
    if (MODEL && a.l5pace != null && h.l5pace != null) rows.push(["近 5 場 PACE", f1(a.l5pace), "", f1(h.l5pace), "", null]);  // 近 5 場的節奏（不滿 5 場就是已打的場數）
    rows.push([MODEL ? "PACE（本季）" : "PACE", f1(a.pace), "", f1(h.pace), "", null]);  // 整季的 PACE 放在最下面一列；節奏快慢沒有好壞
    $("stats-body").innerHTML = rows.map(function (r) {
      return "<tr>" + statCell(r[1], r[2], r[5] === "a", aColor, true, r[6] && r[6][0]) + "<td>" + r[0] + "</td>" +
        statCell(r[3], r[4], r[5] === "h", hColor, false, r[6] && r[6][1]) + "</tr>";
    }).join("");

    result.hidden = false;
    var shownGame = finalGame || (dayIdx >= 0 ? dayList[dayIdx] : null);
    showAnalysis(shownGame);  // 我的賽前分析（有寫到這場才出現，在留言上面）
    showComments(shownGame);  // 從賽程點進來的比賽（含已完賽）才有留言
    if (!pregame) renderPlayers(aKey, hKey, a, h, aColor, hColor);   // 得分前三球員（本季場均）
    if (!pregame) renderRecent(a, h, aColor, hColor);                // 最近五場戰績（兩隊各一頁，選 A / B 隊；已完賽的固定頁面不顯示）
    else renderGameTop(a, h, aColor, hColor, finalGame);              // 已完賽的固定頁面：改顯示本場得分前三球員
    if (!pregame) renderInjuries(aKey, hKey, a, h, aColor, hColor);  // 傷病名單：已完賽的固定頁面不顯示
    if (MODEL) {
      if (pregame) showRecordedOdds(a, h, aColor, hColor, cmp.p1);
      else renderOdds(aKey, hKey, a, h, aColor, hColor, cmp.p1);
    }
  }

  // ---------- 現在的盤口（DraftKings，經 ESPN 轉載；打開頁面時即時抓，不寫進資料檔） ----------
  // 單隊總分查不到莊家實際開的盤口，這裡用「讓分 + 總分」推算：主隊 = 總分/2 - 主隊讓分/2，客隊 = 總分/2 + 主隊讓分/2
  var ESPN_SB = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=";
  var ESPN_NAME_FIX = { "LA Clippers": "Los Angeles Clippers" };
  var oddsCache = {};   // 日期 ->{ t: 抓取時間, p: Promise(events) }；60 秒內重用，不重複打 ESPN
  var oddsToken = 0;    // 切換球隊很快時，只畫最後一次的結果

  function upcomingGameOf(aAbbr, hAbbr) {  // 賽程裡這組客隊/主隊「還沒打完」的下一場
    if (!SCHEDULE) return null;
    for (var i = 0; i < SCHEDULE.games.length; i++) {
      var g = SCHEDULE.games[i];
      if ((g.s === "S" || g.s === "L") && g.a === aAbbr && g.h === hAbbr) return g;
    }
    return null;
  }

  function fetchScoreboard(day, ttl) {  // day = 美東日期 "2026-11-05"；ESPN 不接受日期範圍，一天抓一次；ttl = 幾毫秒內重用上次的結果（預設 60 秒，即時比分用 20 秒）
    var key = day.replace(/-/g, "");
    var hit = oddsCache[key];
    if (hit && Date.now() - hit.t < (ttl == null ? 60000 : ttl)) return hit.p;
    var p = fetch(ESPN_SB + key).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) { return j.events || []; });
    oddsCache[key] = { t: Date.now(), p: p };
    p["catch"](function () { delete oddsCache[key]; });
    return p;
  }

  function lineNum(s) {  // "+1.5" -> 1.5、"o222.5" -> 222.5、"EVEN" / "PK" -> 0；看不懂回傳 null
    if (s == null) return null;
    if (/^(even|pk)/i.test(String(s))) return 0;
    var n = parseFloat(String(s).replace(/^[ou]/i, ""));
    return isNaN(n) ? null : n;
  }

  // 單隊總分：由讓分與總分推算，再調成 .5 結尾（x.0 進位到 x.5，例如 112.0 -> 112.5）
  function sgn(v) { return (v > 0 ? "+" : "") + f1(v); }          // 讓分顯示：+1.5 / -1.5
  function half(v) { return f1(Math.floor(v) + 0.5); }             // 單隊總分調成 .5 結尾（x.0 進位到 x.5）

  // 已完賽：把賽前預測拿去對盤口，每個選項對不對（讓分選哪一邊、單隊總分與總分選大或小）。
  // 預測比分用畫面上顯示的 0.1 位數；剛好等於盤口的不選、實際剛好打平盤的不標對錯
  // 各節得分表：第 1~4 節 + 延長賽（OT1、OT2…）+ 總分；每節得分比對手高的那格加粗，一眼看出哪一節誰佔上風
  // 已完賽卡片中間的字：打完四節 = 「已完賽」，有延長賽 = 「OT」（兩次延長 = 2OT、三次 = 3OT…）
  // 節數看各節得分表（q）；剛打完、資料還沒更新的比賽看 ESPN 回報的節數（ot）
  function finalLabel(g) {
    var n = g.q ? Math.max(g.q[0].length, g.q[1].length) - 4 : g.ot || 0;
    return n > 0 ? (n > 1 ? n : "") + "OT" : "已完賽";
  }

  function quarterTable(a, h, g) {
    if (!g.q) return "";
    var qa = g.q[0], qh = g.q[1], n = Math.max(qa.length, qh.length);
    var head = "<th></th>";
    for (var i = 0; i < n; i++) head += "<th>" + (i < 4 ? i + 1 : n > 5 ? "OT" + (i - 3) : "OT") + "</th>";
    head += "<th>總分</th>";
    function row(t, mine, other, total) {
      var cells = '<th class="q-team">' + t.zh + "</th>";
      for (var i = 0; i < n; i++) cells += "<td" + (mine[i] > other[i] ? ' class="q-win"' : "") + ">" + (mine[i] == null ? "-" : mine[i]) + "</td>";
      return "<tr>" + cells + '<td class="q-total">' + total + "</td></tr>";
    }
    return '<table class="q-table"><thead><tr>' + head + "</tr></thead><tbody>" +
      row(a, qa, qh, g.as) + row(h, qh, qa, g.hs) + "</tbody></table>";
  }

  function betPicksHtml(a, h, p, g) {  // 每行三格：球隊 | 內容 | 對錯，用格線排版，每行一樣寬、對錯符號上下對齊
    if (g.sp == null || g.ou == null) return "";
    var mark = function (ok) { return ok === null ? "" : ok ? "✅" : "❌"; };
    var pa = Number(f1(p.away)), ph = Number(f1(p.home));
    var rows = [];
    var homePick = p.home >= p.away;  // 不讓分：預測勝方（和畫面上的預測勝負一致，平手算主隊）
    rows.push([homePick ? h.zh : a.zh, "勝", mark((g.hs > g.as) === homePick)]);
    var cover = g.hs - g.as + g.sp;   // 實際：> 0 主隊過關，< 0 客隊過關
    var pick = ph - pa + g.sp;        // 預測：> 0 選主隊那邊，< 0 選客隊那邊
    if (pick !== 0) {
      rows.push([pick > 0 ? h.zh : a.zh, pick > 0 ? sgn(g.sp) : sgn(-g.sp), mark(cover === 0 ? null : (cover > 0) === (pick > 0))]);
    }
    var overUnder = function (name, pred, line, actual) {
      if (pred === line) return;
      rows.push([name, line + " " + (pred > line ? "大" : "小"), mark(actual === line ? null : (actual > line) === (pred > line))]);
    };
    overUnder(a.zh, pa, Number(half(g.ou / 2 + g.sp / 2)), g.as);
    overUnder(h.zh, ph, Number(half(g.ou / 2 - g.sp / 2)), g.hs);
    overUnder("總分", pa + ph, g.ou, g.as + g.hs);
    return rows.map(function (r) { return '<span class="op-n">' + r[0] + '</span><span class="op-v">' + r[1] + '</span><span class="op-m">' + r[2] + "</span>"; }).join("");
  }

  // 已完賽的比賽（最下面那張卡）：賽前預測拿去對收盤盤口，每個選項選哪邊、對不對（sp = 主隊讓分、ou = 總分；原始紀錄在 raw/odds_2026-27.json）
  // 賭盤變化卡片（另一張卡片、預設折疊；已完賽和還沒開賽的比賽都有）：不讓分只放賠率（小數賠率），讓分、總分、單隊總分只放盤口；客隊在上、主隊在下
  // od：{ sp 主隊讓分, so 讓分賠率 [主, 客], t 總分, to 總分賠率 [大, 小], ml 勝負盤賠率 [主, 客] }，每項都是 [開盤, 收盤]
  // 單隊總分查不到莊家實際開的盤口，用「讓分 + 總分」推算（客隊 = 總分/2 + 主隊讓分/2，主隊 = 總分/2 - 主隊讓分/2，調成 .5 結尾），所以沒有賠率
  function oddsTableHtml(a, h, aColor, hColor, od, when, p1, label, g) {  // when = 「最終」那一欄的時間（台灣時間，字串），label = 時間前面的字（預設「最新資訊更新時間」，即時抓的寫「即時抓取」）；p1 = 我們的預測比分 { away, home }（算最下面「模型」那一條勝率）；g = 賽程裡這場，用它的 dg（策略一）、dg2（策略二）旗標，值是 "a" / "h" / "ah"（哪隊如果受讓就符合；見 dog_rule.py）
    if (!od) return "";
    var d = function (x) { return x == null ? "" : x.toFixed(2); };
    var line = function (x) { return x == null ? "" : sgn(x); };
    var num = function (x) { return x == null ? "" : String(x); };
    var neg = function (x) { return x == null ? null : -x; };
    var tt = function (i, awaySide) {  // 推算的單隊總分
      if (od.sp[i] == null || od.t[i] == null) return "";
      return half(od.t[i] / 2 + (awaySide ? od.sp[i] : -od.sp[i]) / 2);
    };
    // 一格：type "lo" = 盤口 + 賠率（兩個固定寬度的小欄，上下對齊）、"o" = 只有賠率、"l" = 只有盤口
    var cell = function (type, ln, od2, close) {
      var inner = type === "lo" ? '<b class="ot-ln">' + ln + '</b><i class="ot-od">' + od2 + "</i>" : type === "o" ? '<i class="ot-od ot-solo">' + od2 + "</i>" : '<b class="ot-ln ot-solo">' + ln + "</b>";
      return '<span class="ot-cell' + (close ? " ot-cl" : "") + '">' + inner + "</span>";
    };
    var row = function (name, color, type, vals) {  // vals = [開盤盤口, 開盤賠率, 收盤盤口, 收盤賠率]
      return '<div class="ot-r"><span class="ot-t"' + (color ? ' style="color:' + color + '"' : "") + ">" + name + "</span>" +
        cell(type, vals[0], vals[1], false) + cell(type, vals[2], vals[3], true) + "</div>";
    };
    var html = '<div class="ot-g"><div class="ot-h"><span></span><span>初始</span><span>最終</span></div>';
    html += '<div class="ot-sec">不讓分（賠率）</div>' +
      row(a.zh, aColor, "o", ["", d(od.ml[1][0]), "", d(od.ml[1][1])]) + row(h.zh, hColor, "o", ["", d(od.ml[0][0]), "", d(od.ml[0][1])]);
    html += '<div class="ot-sec">讓分</div>' +
      row(a.zh, aColor, "l", [line(neg(od.sp[0])), "", line(neg(od.sp[1])), ""]) +
      row(h.zh, hColor, "l", [line(od.sp[0]), "", line(od.sp[1]), ""]);
    html += '<div class="ot-sec">單隊總分</div>' +
      row(a.zh, aColor, "l", [tt(0, true), "", tt(1, true), ""]) + row(h.zh, hColor, "l", [tt(0, false), "", tt(1, false), ""]);
    html += '<div class="ot-sec">總分</div>' +
      row("合計", "", "l", [num(od.t[0]), "", num(od.t[1]), ""]);  // 總分不分大小，只有一行；放在最下面（單隊總分下面）
    var mq = p1 ? Math.round(normCdf((p1.home - p1.away) / WIN_SD) * 100) : null;  // 模型的主隊勝率（%），算法和賽程卡片的模型勝率條一樣
    if ((od.q && (od.q[0] != null || od.q[1] != null)) || mq != null) {  // 勝率條（放在最下面）：賭盤勝率（把莊家抽成扣掉）的初始、最終，再加我們模型的勝率；客隊在左、主隊在右，用隊色
      var bar = function (label, qh) {
        if (qh == null || qh === false) return "";
        return '<div class="ot-wr"><span class="ot-wl">' + label + '</span><span class="ot-wp"><b>' + (100 - qh) + '%</b><span class="ot-wbar"><span style="width:' + (100 - qh) +
          "%;background:" + aColor + '"></span><span style="background:' + hColor + '"></span></span><b>' + qh + "%</b></span></div>";
      };
      html += '<div class="ot-sec">勝率</div><div class="ot-wr ot-wlg"><span></span><span class="ot-wp"><span style="color:' + aColor + '">' + a.zh +
        '</span><span style="color:' + hColor + '">' + h.zh + "</span></span></div>" + bar("初始", od.q && od.q[0]) + bar("最終", od.q && od.q[1]) + bar("模型", mq);
      // 「模型」勝率條下面置中：目前的受讓隊符合任一個策略就寫「○○有機會倒打」。策略一受讓 0 ~ 8.5 分、策略二受讓 0 ~ 9.5 分（規則和三季回測見 dog_rule.py）
      var dogSide = upsetSide(g, od.sp[1]), dogHome = dogSide === "h";
      if (dogSide) {
        html += '<div class="ot-upset"><span style="color:' + (dogHome ? hColor : aColor) + '">' + (dogHome ? h.zh : a.zh) + "</span> <span>有機會倒打</span></div>";
      }
    }
    html += "</div>";
    return '<details class="ot-details"><summary>賭盤變化</summary>' + html +
      '<p class="ot-note">初始：ESPN 沒有提供初始時間<br>最終：' + (label || "最新資訊更新時間") + " " + when + '</p></details>';
  }

  function tipText(g) { return Number(g.d.slice(5, 7)) + "/" + Number(g.d.slice(8)) + " " + g.t; }  // 開賽時間（台灣時間）"月/日 時:分"

  function showRecordedOdds(a, h, aColor, hColor, p1) {
    ++oddsToken;  // 作廢還在路上的即時盤口
    var g = finalGame;
    var card = $("odds-card");
    if (!g || g.sp == null || g.ou == null) {
      card.hidden = true;
      return;
    }
    $("odds-body").hidden = false;
    $("odds-body").innerHTML = foldHtml("oddsres", "賭盤結果", '<div class="odds-picks">' + betPicksHtml(a, h, p1, g) + "</div>");  // 預設收起來
    var hist = $("odds-hist"), tbl = oddsTableHtml(a, h, aColor, hColor, g.od, tipText(g), p1, null, g);
    hist.innerHTML = tbl;
    hist.hidden = !tbl;
    $("odds-note").innerHTML = "經 ESPN 取得 DraftKings 的賭盤概況，開賽前最後的盤口<br>非投注建議，娛樂參考 !";
    card.hidden = false;
  }

  // 這場開賽了嗎：進行中，或開賽時間（台灣時間）已經過了
  function gameStarted(g) {
    return g.s === "L" || Date.now() >= new Date(g.d + "T" + g.t + ":00+08:00").getTime();
  }

  // 小數賠率：美式賠率字串（"+112"、"-133"、"EVEN"）-> 小數賠率（+112 -> 2.12、-133 -> 1.75）；看不懂回傳 null
  function americanToDec(s) {
    if (s == null) return null;
    if (/^even/i.test(String(s))) return 2;
    var n = parseFloat(s);
    if (isNaN(n) || n === 0) return null;
    return n > 0 ? 1 + n / 100 : 1 + 100 / -n;
  }

  // ESPN 賽事列表的 odds -> 和 g.od 一樣的格式（sp 主隊讓分、t 總分、ml 勝負盤賠率 [主, 客]，每項 [初始, 最終]；初始 = ESPN 的 open、最終 = 現在的 close）
  function oddsFromEspn(o) {
    var both = function (side, f) { return [f(side && side.open), f(side && side.close)]; };
    var ln = function (x) { return x ? lineNum(x.line) : null; };
    var dec = function (x) { return x ? americanToDec(x.odds) : null; };
    var ps = o.pointSpread || {}, tot = o.total || {}, ml = o.moneyline || {};
    var od = { sp: both(ps.home, ln), t: both(tot.over, ln), ml: [both(ml.home, dec), both(ml.away, dec)] };
    od.q = [0, 1].map(function (k) {  // 主隊賭盤勝率（去抽水，整數 %）[初始, 最終]
      var dh = od.ml[0][k], da = od.ml[1][k];
      return dh && da ? Math.round((1 / dh) / (1 / dh + 1 / da) * 100) : null;
    });
    if (od.t[1] == null && typeof o.overUnder === "number") od.t[1] = o.overUnder;
    return od;
  }

  // 還沒開賽（或剛開賽還沒打完）的比賽：只顯示「賭盤變化」卡片（初始 -> 最終），沒有別的賭盤卡片
  function renderOdds(aKey, hKey, a, h, aColor, hColor, p1) {
    var card = $("odds-card"), body = $("odds-body"), hist = $("odds-hist");
    var g = upcomingGameOf(a.abbr, h.abbr);
    var token = ++oddsToken;
    if (!g) { card.hidden = true; return; }
    var show = function (od, when, note, label) {
      body.hidden = true;
      hist.innerHTML = oddsTableHtml(a, h, aColor, hColor, od, when, p1, label, g);
      hist.hidden = false;
      $("odds-note").innerHTML = note + "<br>非投注建議，娛樂參考 !";
      card.hidden = false;
    };
    var msg = function (text) {
      body.hidden = false;
      body.innerHTML = '<p class="odds-msg">' + text + "</p>";
      hist.hidden = true;
      $("odds-note").textContent = "";
      card.hidden = false;
    };
    // 更新資料時記下來的盤口：ESPN 賽事列表一開賽就不給盤口了，開賽後就顯示這份，定案不再變動
    // 舊資料檔只有收盤的讓分 sp 和總分 ou（沒有初始和賠率），就只放最終
    var rec = g.od || (g.sp != null && g.ou != null ? { sp: [null, g.sp], t: [null, g.ou], ml: [[null, null], [null, null]] } : null);
    if (rec && gameStarted(g)) {
      show(rec, tipText(g), "經 ESPN 取得 DraftKings 的賭盤概況，這場已開賽，盤口定案在開賽前最後記錄的數字");
      return;
    }
    // 沒有記錄過盤口的比賽（多半是賭盤還沒開出來）：整張卡片先不顯示，抓到即時盤口才出現
    if (rec) msg("載入中…");
    else card.hidden = true;
    var fail = function (text) {  // text = 沒有任何盤口可顯示時要寫的字；不給就整張卡片不顯示
      if (token !== oddsToken) return;
      // 即時盤口抓不到（還沒開出盤口、ESPN 暫時抓不到），有記下來的就先顯示那份
      if (rec) show(rec, "—", "經 ESPN 取得 DraftKings 的賭盤概況，目前抓不到即時盤口，這是最近一次記錄的盤口");
      else if (text) msg(text);
      else card.hidden = true;
    };
    // 賽程日期是台灣日期，ESPN 用美東日期：台灣日期的前一天到當天一起抓，再用隊名對出這場
    Promise.all([fetchScoreboard(addDays(g.d, -1)), fetchScoreboard(g.d)]).then(function (days) {
      if (token !== oddsToken) return;
      var events = days[0].concat(days[1]);
      var ev = null;
      events.forEach(function (e) {
        var comp = e.competitions && e.competitions[0];
        if (!comp || e.status.type.name === "STATUS_FINAL") return;
        var names = {};
        comp.competitors.forEach(function (c) {
          var raw = c.team.displayName;
          names[c.homeAway] = ESPN_NAME_FIX[raw] || raw;
        });
        if (names.away === aKey && names.home === hKey) ev = comp;
      });
      var o = ev && ev.odds && ev.odds[0];
      var od = o && oddsFromEspn(o);
      if (!od || (od.sp[1] == null && od.t[1] == null)) return fail();  // 賭盤還沒出來
      var n = new Date(Date.now() + 8 * 3600 * 1000).toISOString();  // 現在的台灣時間
      show(od, Number(n.slice(5, 7)) + "/" + Number(n.slice(8, 10)) + " " + n.slice(11, 16), "經 ESPN 取得 DraftKings 的賭盤概況", "即時抓取");
    }, function () { fail("盤口暫時抓不到，稍後重新整理再試。"); });
  }

  // ---------- 球員卡片（還沒開賽：本季輪替陣容球員；已完賽的固定頁面：本場得分前三球員） ----------
  function plStat(label, val, cls) {
    return '<div class="pl-st"><b' + (cls ? ' class="' + cls + '"' : "") + ">" + val + "</b><span>" + label + "</span></div>";
  }

  function playerCell(p, color, whole, left) {  // whole = true：單場數據（整數，不補小數點）；left = true：左邊那隊（大三元皇冠掛在名字左邊，右邊那隊掛在右邊）
    if (!p) return '<div class="pl-cell pl-empty">—</div>';
    var fx = whole ? String : f1;
    var pm = p.pm > 0 ? "+" + fx(p.pm) : fx(p.pm);
    // 單場數據：得分 >= 30、籃板 / 助攻 >= 10 用紅字；得分、籃板、助攻都 >= 10 = 大三元，名字旁邊加皇冠（只有這三項數據，抄截、阻攻不算）
    var hot = function (v, min) { return whole && v >= min ? "hot" : ""; };
    var triple = whole && p.pts >= 10 && p.reb >= 10 && p.ast >= 10;
    return '<div class="pl-cell"><div class="pl-name" style="color:' + color + '"><span class="pl-nm">' + esc(p.n) +
      (triple ? '<span class="pl-crown ' + (left ? "pl-crown-l" : "pl-crown-r") + '" title="大三元（得分、籃板、助攻都 10 以上）">👑</span>' : "") + "</span>" +
      "</div>" +
      '<div class="pl-stats">' + plStat("得分", fx(p.pts), hot(p.pts, 30)) + plStat("籃板", fx(p.reb), hot(p.reb, 10)) + plStat("助攻", fx(p.ast), hot(p.ast, 10)) +
      plStat("+/-", pm, p.pm > 0 ? "pos" : p.pm < 0 ? "neg" : "") + "</div></div>";
  }

  // 已完賽的固定頁面：本場兩隊得分前三高的球員（資料在賽程的 tp 欄位：[客隊, 主隊]，每位 [名字, 得分, 籃板, 助攻, 正負值]；放在本季數據對照上面）
  function renderGameTop(a, h, aColor, hColor, g) {
    var card = $("players-card");
    var tp = g && g.tp;
    if (!tp || (!tp[0].length && !tp[1].length)) { card.hidden = true; return; }
    var obj = function (r) { return r ? { n: r[0], pts: r[1], reb: r[2], ast: r[3], pm: r[4] } : null; };
    var rows = "";
    for (var i = 0; i < 3; i++) {
      if (!tp[0][i] && !tp[1][i]) break;
      rows += '<div class="pl-row">' + playerCell(obj(tp[0][i]), aColor, true, true) + playerCell(obj(tp[1][i]), hColor, true, false) + "</div>";
    }
    card.innerHTML = foldHtml("players", "本場得分前三球員",
      '<div class="pl-head"><span style="color:' + aColor + '">' + a.zh + '</span><span style="color:' + hColor + '">' + h.zh + "</span></div>" + rows);
    card.hidden = false;
  }

  // 還沒開賽的比賽頁：本季輪替陣容球員 = 本季場均上場時間超過 ROTATION_MIN 分鐘的球員（資料在 data/player_tiers.js，每人有 mn = 場均上場分鐘），
  // 不看出賽場數（缺陣很久的球星也要看得到數據）；依場均得分高到低排。
  // 人數多，兩隊放一起太擠，所以跟「最近五場戰績」一樣用按鈕選要看哪一隊（左邊客隊、右邊主隊，換一場比賽回到客隊）；
  // 每人兩行：名字、出賽場數（場數少的人平均只能參考）/ 場均上場 / 得分 / 籃板 / 助攻 / 投籃命中率 / 三分命中率 / 正負值（命中率是本季總命中 ÷ 總出手）
  var ROTATION_MIN = 12;
  var playersSide = "a", playersKey = "", playersCtx = null;
  var playersInj = {}, playersInjToken = 0;  // 球員編號 -> { cls, text, note }：現在的傷病狀態（ESPN 即時抓，跟傷病名單卡片同一份資料）

  // 傷病狀態 -> 標籤：預計缺陣（紅）、預計這場回歸 / 每日觀察（重點色）；其他狀態照 ESPN 寫的。不寫預計回歸日；整季報銷的在後面註明
  function injTag(x, abbr) {
    var ret = (x.details && x.details.returnDate) || "";
    if (backForNextGame(x, abbr)) return { cls: "dtd", text: "預計回歸", note: "出賽成疑" };
    if (x.status === "Out") return { cls: "out", text: "預計缺陣", note: ret >= SEASON_END_US ? "整季報銷" : "" };
    if (x.status === "Day-To-Day") return { cls: "dtd", text: "每日觀察", note: "" };
    return { cls: "", text: x.status || "", note: "" };
  }

  function loadPlayersInj() {
    var c = playersCtx, token = ++playersInjToken;
    fetchInjuries().then(function (res) {
      if (token !== playersInjToken) return;
      var m = {};
      [[c.aKey, c.a.abbr], [c.hKey, c.h.abbr]].forEach(function (t) {
        (res.by[t[0]] || []).forEach(function (x) {
          var id = athleteId(x);
          if (id && x.status) m[id] = injTag(x, t[1]);
        });
      });
      playersInj = m;
      drawPlayers();
    }, function () { /* 抓不到就沒有註記，卡片照常 */ });
  }

  // ESPN 現在的球隊名單（打開頁面時即時抓，10 分鐘內重用）：球員交易、被裁掉之後，馬上照新名單顯示，不用等資料更新
  var ESPN_ROSTER = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/";
  var ESPN_CODE = { GSW: "gs", NOP: "no", NYK: "ny", SAS: "sa", UTA: "utah", WAS: "wsh" };  // ESPN 的寫法和網站不同的幾隊
  var rosterCache = {}, rosters = {};  // rosters[網站縮寫] = 這隊現在的球員編號（抓到才有）
  function loadRoster(abbr) {
    var c = rosterCache[abbr];
    if (c && Date.now() - c.t < 600000) return c.p;
    var p = fetch(ESPN_ROSTER + (ESPN_CODE[abbr] || abbr.toLowerCase()) + "/roster").then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (j) {
      var ids = (j.athletes || []).map(function (a) { return String(a.id); });
      if (ids.length < 8) throw new Error("roster");  // 名單少得不合理：當作沒抓到
      rosters[abbr] = ids;
    });
    rosterCache[abbr] = { t: Date.now(), p: p };
    p["catch"](function () { delete rosterCache[abbr]; });  // 抓失敗下次再試
    return p;
  }

  function rotationOf(k, abbr) {
    var TR = window.NBA_PLAYER_TIERS && window.NBA_PLAYER_TIERS.teams;
    if (!TR) return [];
    var list = TR[k] || [];  // 名單還沒抓到（或抓不到）時：照資料檔裡在這隊出賽過的人
    if (abbr && rosters[abbr]) list = rosters[abbr].map(playerStat).filter(Boolean)  // 抓到了：照現在的名單，轉來的人用本季合計
      .sort(function (x, y) { return y.pts - x.pts || x.n.localeCompare(y.n); });
    return list.filter(function (p) { return p.mn > ROTATION_MIN; });  // 場均上場超過 12 分鐘（打過幾場都算）
  }

  function rotationRow(p, color) {
    var en = window.NBA_LANG === "en";  // 一排 8 欄很窄：英文版籃板、助攻用縮寫，字才不會疊在一起
    var dash = function (v) { return v == null ? "—" : f1(v); };  // 沒出手過（命中率算不出來）顯示 —
    var inj = playersInj[p.id];  // 現在有傷病狀態的人：名字下面多一行小標籤（獨立一行，名字不會被推歪）
    return '<div class="rp-row"><div class="pl-name" style="color:' + color + '">' + esc(p.n) + "</div>" +
      (inj ? '<div class="rp-inj"><span class="inj-st ' + inj.cls + '">' + esc(inj.text) + "</span>" + (inj.note ? '<span class="rp-injd">' + inj.note + "</span>" : "") + "</div>" : "") +
      '<div class="pl-stats rp-stats">' +
      plStat("出賽", p.gp) + plStat("上場", f1(p.mn)) + plStat("得分", f1(p.pts)) + plStat(en ? "REB" : "籃板", f1(p.reb)) + plStat(en ? "AST" : "助攻", f1(p.ast)) +
      plStat("投籃%", dash(p.fg)) + plStat("三分%", dash(p.tp)) + plStat("+/-", sgn(p.pm), p.pm > 0 ? "pos" : p.pm < 0 ? "neg" : "") + "</div></div>";
  }

  function drawPlayers() {
    var c = playersCtx, side = playersSide, t = side === "a" ? c.a : c.h, color = side === "a" ? c.aColor : c.hColor;
    var list = rotationOf(side === "a" ? c.aKey : c.hKey, t.abbr);
    var seg = '<div class="seg rc-seg" role="group" aria-label="選擇球隊">' + ["a", "h"].map(function (x) {
      return '<button type="button" class="seg-btn" data-pl="' + x + '" aria-pressed="' + (side === x ? "true" : "false") + '">' + (x === "a" ? c.a : c.h).zh + "</button>";
    }).join("") + "</div>";
    var body = list.length
      ? '<p class="rc-sum" style="color:' + color + '">' + t.zh + " 輪替陣容 " + list.length + " 人</p>" + list.map(function (p) { return rotationRow(p, color); }).join("")
      : '<p class="rc-sum">' + t.zh + " 目前沒有符合條件的球員</p>";
    $("players-card").innerHTML = foldHtml("players", "本季輪替陣容球員", seg + body + '<p class="pl-note">只記錄場均上場時間 &gt; ' + ROTATION_MIN + " 分鐘的球員</p>" + '<p class="pl-note">轉隊球員的數據是本季各隊合計</p>');
  }

  function renderPlayers(aKey, hKey, a, h, aColor, hColor) {
    var card = $("players-card");
    if (!rotationOf(aKey).length && !rotationOf(hKey).length) { card.hidden = true; return; }  // 沒有 player_tiers.js（或兩隊都沒人符合）就不顯示
    playersCtx = { aKey: aKey, hKey: hKey, a: a, h: h, aColor: aColor, hColor: hColor };
    var key = aKey + "|" + hKey;
    if (key !== playersKey) { playersKey = key; playersSide = "a"; playersInj = {}; }
    drawPlayers();
    card.hidden = false;
    loadPlayersInj();  // 傷病註記要等 ESPN 回來才有，回來後重畫一次
    var ctx = playersCtx;
    [a.abbr, h.abbr].forEach(function (abbr) {  // 現在的名單回來後重畫一次
      loadRoster(abbr).then(function () { if (playersCtx === ctx) drawPlayers(); }, function () { /* 抓不到就照資料檔 */ });
    });
  }

  // ---------- 最近戰績（還沒開賽的比賽頁；放在本季輪替陣容球員下面，預設收起；可以選看 5～10 場） ----------
  // 資料在賽程檔的 recent[隊縮寫]（build_data.py 產生，新到舊）：每場 [台灣日期, 對手縮寫, 1 主場 / 0 客場, 本隊得分, 對手得分, 本隊各節, 對手各節]
  // 兩隊放一起會太擠，所以跟東 / 西區排名一樣用按鈕選要看哪一隊（A = 客隊、B = 主隊）；換一場比賽就回到客隊
  var recentSide = "a", recentKey = "", recentCtx = null;
  var RECENT_CHOICES = [5, 6, 7, 8, 9, 10], recentN = 5;  // 看幾場：每個人自己選的，記在瀏覽器裡，換比賽、下次打開都沿用
  var recentVenue = "all";  // "all" = 全部、"same" = 只看和這場一樣的主客場；一樣記在瀏覽器裡
  try {
    var savedN = Number(localStorage.getItem("nba-recent-n")); if (RECENT_CHOICES.indexOf(savedN) >= 0) recentN = savedN;
    if (localStorage.getItem("nba-recent-venue") === "same") recentVenue = "same";
  } catch (e) { /* 讀不到就用全部、5 場 */ }

  // 那場比賽「我們當初的賽前預測比分」（本隊 : 對手；和下面每一節比分表的兩列同一個順序）。賽程只從 11/1 開始有預測，更早的、或算不出來的回傳空字串
  function recentPred(g, myAbbr) {
    if (!SCHEDULE || !MODEL) return "";
    var aAb = g[2] ? g[1] : myAbbr, hAb = g[2] ? myAbbr : g[1], gm = null;
    for (var i = 0; i < SCHEDULE.games.length; i++) {
      var x = SCHEDULE.games[i];
      if (x.d === g[0] && x.a === aAb && x.h === hAb && x.s === "F") { gm = x; break; }
    }
    var pi = gm && preGameInfo(gm);
    if (!pi) return "";
    var p = pi.c.p1;
    return g[2] ? f1(p.home) + " : " + f1(p.away) : f1(p.away) + " : " + f1(p.home);
  }

  function recentGameHtml(g, myName, myColor, myAbbr) {
    var opp = T[ABBR[g[1]]], oppName = (opp && opp.zh) || g[1], win = g[3] > g[4], pred = recentPred(g, myAbbr);
    var mq = g[5] || [], oq = g[6] || [], n = Math.max(mq.length, oq.length);
    var head = "", rowM = "", rowO = "";
    for (var i = 0; i < n; i++) {
      head += "<th>" + (i < 4 ? i + 1 : n > 5 ? "OT" + (i - 3) : "OT") + "</th>";  // 第 5 節以後是延長賽；打了兩節以上就標 OT1、OT2
      var m = mq[i], o = oq[i];
      rowM += "<td" + (m > o ? ' class="rc-hi"' : "") + ">" + (m == null ? "–" : m) + "</td>";  // 那一節得分比較高的那隊加粗
      rowO += "<td" + (o > m ? ' class="rc-hi"' : "") + ">" + (o == null ? "–" : o) + "</td>";
    }
    // 最下面多一列：我們當初的賽前預測比分（本隊 : 對手），橫跨整張表、置中在卡片正中間；沒有預測就不放這一列
    var predRow = pred ? '<tr class="rc-pr"><td colspan="' + (n + 2) + '" title="賽前預測比分">預測 ' + pred + "</td></tr>" : "";
    var table = n ? '<table class="rc-q"><thead><tr><th></th>' + head + "<th>總</th></tr></thead><tbody>" +
      '<tr><td class="rc-nm" style="color:' + myColor + '">' + myName + "</td>" + rowM + '<td class="rc-tot">' + g[3] + "</td></tr>" +
      '<tr><td class="rc-nm">' + oppName + "</td>" + rowO + '<td class="rc-tot">' + g[4] + "</td></tr>" + predRow + "</tbody></table>" : "";
    return '<div class="rc-game"><div class="rc-top">' +
      '<span class="rc-res ' + (win ? "rc-w" : "rc-l") + '">' + (win ? "勝" : "敗") + "</span>" +  // 勝敗在日期左邊
      '<span class="rc-date">' + g[0].slice(5).replace("-", "/") + "</span>" +
      '<span class="rc-opp"><span style="color:' + myColor + '">' + myName + "</span> @ " + oppName + '</span><span class="rc-score"><span style="color:' + myColor + '">' + g[3] + "</span> : " + g[4] + "</span></div>" + table + "</div>";  // 每場都寫「本隊 @ 對手」（不分主客場，統一寫法）
  }

  // 一排按鈕（跟選球隊那一排同樣式）：items = [[值, 字, 能不能按]]
  function recentSeg(cls, label, attr, current, items) {
    return '<div class="seg ' + cls + '" role="group" aria-label="' + label + '">' + items.map(function (x) {
      return '<button type="button" class="seg-btn" ' + attr + '="' + x[0] + '" aria-pressed="' + (current === x[0] ? "true" : "false") + '"' + (x[2] === false ? " disabled" : "") + ">" + x[1] + "</button>";
    }).join("") + "</div>";
  }

  function drawRecent() {
    var c = recentCtx, t = recentSide === "a" ? c.a : c.h, color = recentSide === "a" ? c.aColor : c.hColor;
    var all = SCHEDULE.recent[t.abbr] || [];
    // 「同客場 / 同主場」＝只看和這場一樣的：客隊只看它的客場、主隊只看它的主場（中立場地沒有主客之分，不給選）
    var venue = c.neutral ? "all" : recentVenue, atHome = recentSide === "h", place = atHome ? "主場" : "客場";
    var pool = venue === "same" ? all.filter(function (g) { return !!g[2] === atHome; }) : all;
    var shown = Math.min(recentN, Math.max(5, pool.length)), list = pool.slice(0, shown), wins = 0;  // 打不到那麼多場就看到已經打的為止
    list.forEach(function (g) { if (g[3] > g[4]) wins++; });
    var html = recentSeg("rc-seg", "選擇球隊", "data-rc", recentSide, [["a", c.a.zh], ["h", c.h.zh]]) +
      (c.neutral ? "" : recentSeg("rc-venue", "選擇主客場", "data-rv", venue, [["all", "全部"], ["same", "同" + place]])) +
      recentSeg("rc-n", "選擇場數", "data-rn", shown, RECENT_CHOICES.map(function (n) { return [n, n, n <= 5 || n <= pool.length]; }));  // 還沒打到那麼多場的數字按不下去
    html += list.length
      ? '<p class="rc-sum" style="color:' + color + '">' + t.zh + " 近 " + list.length + " 場" + (venue === "same" ? place : "") + "：" + wins + " 勝 " + (list.length - wins) + " 敗</p>" +
        list.map(function (g) { return recentGameHtml(g, t.zh, color, t.abbr); }).join("")
      : '<p class="rc-sum">' + t.zh + " 還沒有已完賽的比賽</p>";
    $("recent-card").innerHTML = foldHtml("recent", "最近戰績", html);
  }

  function renderRecent(a, h, aColor, hColor) {
    var card = $("recent-card"), R = SCHEDULE && SCHEDULE.recent;
    if (!R || (!(R[a.abbr] || []).length && !(R[h.abbr] || []).length)) { card.hidden = true; return; }  // 舊版資料檔沒有 recent 欄位就不顯示
    recentCtx = { a: a, h: h, aColor: aColor, hColor: hColor, neutral: neutral };
    var key = a.abbr + "|" + h.abbr;
    if (key !== recentKey) { recentKey = key; recentSide = "a"; }
    drawRecent();
    card.hidden = false;
  }

  // ---------- 傷病名單（ESPN；打開頁面時即時抓，不寫進資料檔） ----------
  // 11/8 起的預測有納入傷病（缺陣球員依場均得分分級扣分，見 build_data.py 的 apply_injury_adj）；這張卡片是現在的完整名單，
  // 放在賭盤上面給大家對照；已完賽的固定頁面不顯示（那是現在的名單，不是當時的）
  var ESPN_INJ = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries";
  var injCache = null;  // { t: 抓取時間, p: Promise({ by: 球隊名 -> 傷病名單 }) }；5 分鐘內重用，不重複打 ESPN
  var injToken = 0;     // 切換球隊很快時，只畫最後一次的結果
  var INJ_PART = { Knee: "膝蓋", Toe: "腳趾", Hip: "髖部", Ankle: "腳踝", Foot: "腳掌", Eye: "眼睛", Illness: "生病", Undisclosed: "傷勢未公開",
    Leg: "腿", Shoulder: "肩膀", Thigh: "大腿", Quadriceps: "大腿前側", Hamstring: "大腿後側", Hand: "手", Heel: "腳跟", Back: "背部",
    Calf: "小腿", Achilles: "阿基里斯腱", Groin: "鼠蹊", Elbow: "手肘", Wrist: "手腕", Neck: "頸部", Rib: "肋骨", Finger: "手指",
    Head: "頭部", Chest: "胸部", Abdomen: "腹部", Forearm: "前臂", Ribs: "肋骨", Concussion: "腦震盪" };
  var INJ_KIND = { Inflammation: "發炎", Fracture: "骨折", Abrasion: "擦傷", Soreness: "痠痛", Bruise: "瘀傷", Sprain: "扭傷", Strain: "拉傷",
    Surgery: "手術", Spasms: "痙攣", Dislocated: "脫臼", "Pinched Nerve": "神經夾擠", Tightness: "緊繃", Tendinitis: "肌腱炎",
    Contusion: "挫傷", Tear: "撕裂", Laceration: "撕裂傷" };

  function fetchInjuries() {
    if (injCache && Date.now() - injCache.t < 300000) return injCache.p;
    var p = fetch(ESPN_INJ).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      var by = {};
      (j.injuries || []).forEach(function (t) { by[ESPN_NAME_FIX[t.displayName] || t.displayName] = t.injuries || []; });
      return { by: by };
    });
    injCache = { t: Date.now(), p: p };
    p["catch"](function () { injCache = null; });
    return p;
  }

  // 這隊的下一個對手（中文隊名）：賽程裡今天（台灣）起第一場還沒打完的比賽；找不到回傳空字串
  function nextOpponent(abbr) {
    if (!SCHEDULE || !abbr) return "";
    var today = todayTW();
    for (var i = 0; i < SCHEDULE.games.length; i++) {
      var g = withLive(SCHEDULE.games[i]);
      if ((g.a !== abbr && g.h !== abbr) || (g.s !== "S" && g.s !== "L") || g.d < today || !g.a || !g.h) continue;
      var opp = T[ABBR[g.h === abbr ? g.a : g.h]];
      return opp ? opp.zh : "";
    }
    return "";
  }

  // 出賽狀態（賽前決定這一類），寫在「預計回歸」後面，例如「對公牛 出賽成疑」「對公牛 預計會出賽」：
  // ESPN 的傷病資料只分「缺陣 / 每日觀察」，更細的（出賽成疑、臨場決定…）只寫在傷病快訊文字裡，
  // 所以從快訊文字找關鍵字；只採用 2 天內的快訊，太舊的快訊講的不是下一場，不採用
  function injGameStatus(x, abbr) {
    var t = x.date ? Date.parse(x.date) : NaN;
    var opp = nextOpponent(abbr);
    if (isNaN(t) || Date.now() - t > 48 * 3600 * 1000 || !opp) return "";
    var rules = [[/game[- ]time decision/i, "臨場決定"], [/\bquestionable\b/i, "出賽成疑"],
      [/\bdoubtful\b/i, "不太可能出賽"], [/\bprobable\b/i, "預計會出賽"]];
    var texts = [x.shortComment || "", x.longComment || ""];
    for (var k = 0; k < texts.length; k++) {
      for (var r = 0; r < rules.length; r++) {
        if (rules[r][0].test(texts[k])) return "對" + opp + " " + rules[r][1];
      }
    }
    return "";
  }

  // ---------- 這隊下一場比賽 / 預計回歸判斷（傷病名單用；賽程卡片上不再標出賽成疑，點進去傷病名單看得到） ----------
  function nextGameOf(abbr) {  // 這隊今天（台灣）起第一場還沒打完的比賽
    if (!SCHEDULE || !abbr) return null;
    var today = todayTW();
    for (var i = 0; i < SCHEDULE.games.length; i++) {
      var g = withLive(SCHEDULE.games[i]);
      if ((g.a !== abbr && g.h !== abbr) || (g.s !== "S" && g.s !== "L") || g.d < today || !g.a || !g.h) continue;
      return g;
    }
    return null;
  }
  // 缺陣（Out）但預計回歸日剛好是這隊下一場比賽的美國日期（或前一天）：ESPN 的 Out 多半是上一場的狀態、還沒更新成這場的出賽狀態，
  // 這場很可能回來，標成「預計回歸、出賽成疑」，不當成缺陣（模型的傷病扣分也一樣不扣，見 build_data.py 的 back_for）。回歸日早更多天、名單卻還寫 Out 的（逾期很久）仍算缺陣
  function backForNextGame(x, abbr) {
    var ret = (x.details && x.details.returnDate) || "", ng = nextGameOf(abbr);
    if (x.status !== "Out" || !/^\d{4}-\d{2}-\d{2}$/.test(ret) || !ng) return false;
    var days = Math.round((Date.parse(addDays(ng.d, -1)) - Date.parse(ret)) / 86400000);  // 這場的美國日期（台灣日期 - 1 天）- 預計回歸日
    return days >= 0 && days <= 1;
  }

  var SEASON_END_US = "2027-04-12";  // 2026-27 例行賽結束後的第一天（美國日期）；預計回歸日不早於這天就算整季報銷

  // 球員本季場均數據（data/player_tiers.js，ESPN 球員編號 -> {gp, mn, pts, reb, ast, pm}）；傷病名單每位球員名字下面顯示、輪替陣容也用。
  // 轉隊球員用 traded 裡的整季合計；資料檔還沒有 traded 時（舊版）先用出賽場數比較多的那一隊
  var PSTAT = null;
  function playerStat(pid) {
    var tr = window.NBA_PLAYER_TIERS;
    if (!tr) return null;
    if (!PSTAT) {
      PSTAT = {};
      Object.keys(tr.teams).forEach(function (t) { tr.teams[t].forEach(function (p) { if (!PSTAT[p.id] || p.gp > PSTAT[p.id].gp) PSTAT[p.id] = p; }); });
      Object.keys(tr.traded || {}).forEach(function (id) { PSTAT[id] = tr.traded[id]; });
    }
    return PSTAT[pid] || null;
  }

  function injRow(x, abbr) {
    var d = x.details || {};
    var pid = athleteId(x);
    var ps = pid ? playerStat(pid) : null;
    var stat = ps ? '<div class="inj-stat">得分 ' + f1(ps.pts) + " / 籃板 " + f1(ps.reb) + " / 助攻 " + f1(ps.ast) + "\u00a0/\u00a0" + sgn(ps.pm) +
      ' <span class="inj-gp">（' + ps.gp + " 場）</span></div>" : "";  // 名單只留場均上場超過 INJ_MIN_MIN 分鐘的人（見 injSorted），所以每位都有場均數據
    var place = (d.side === "Left" ? "左" : d.side === "Right" ? "右" : "") + (INJ_PART[d.type] || d.type || "");
    var kind = d.detail && d.detail !== "Not Specified" ? (INJ_KIND[d.detail] || d.detail) : "";
    // ESPN 給的預計回歸是美國日期（指那天晚上的比賽）；美國晚上的比賽是台灣隔天，所以加 1 天換成台灣日期
    var tw = /^\d{4}-\d{2}-\d{2}$/.test(d.returnDate || "") ? addDays(d.returnDate, 1) : "";
    var ret = tw ? "預計 " + Number(tw.slice(5, 7)) + "/" + Number(tw.slice(8)) + " 回歸" : "";
    var back = backForNextGame(x, abbr);  // 預計這場回歸：標「預計回歸」、後面寫出賽成疑，不標缺陣
    var st = back ? '<span class="inj-st dtd">預計回歸</span>' : x.status === "Out" ? '<span class="inj-st out">缺陣</span>' : x.status === "Day-To-Day" ? '<span class="inj-st dtd">每日觀察</span>' :
      '<span class="inj-st">' + esc(x.status) + "</span>";
    var pos = x.athlete && x.athlete.position && x.athlete.position.abbreviation;
    // 整季報銷：預計回歸日在例行賽結束之後（ESPN 對長期傷勢會填一個很遠的日期），或傷病快訊明說 season-ending / 剩下整季都缺席
    var seasonOut = (d.returnDate || "") >= SEASON_END_US ||
      /season-ending|rest of the (2026-27 )?season|miss the (entire |rest of the )?(2026-27 )?season|remainder of the season|out for the (season|year)/i.test((x.shortComment || "") + " " + (x.longComment || ""));
    st += seasonOut ? '<span class="inj-season">整季報銷</span>' : "";
    return '<li><div class="inj-who"><span class="inj-nm"><b>' + esc((x.athlete && x.athlete.displayName) || "?") + "</b>" + (pos ? " <span class=\"inj-pos\">" + esc(pos) + "</span>" : "") +
      "</span> " + st + "</div>" + stat + '<div class="inj-what">' + [esc(place + kind), ret, injGameStatus(x, abbr) || (back ? "對" + nextOpponent(abbr) + " 出賽成疑" : "")].filter(Boolean).join("・") + "</div></li>";
  }

  // 傷病名單：全部列出，排序依本季場均得分由高到低（本季沒出賽過、沒有場均得分的排最後）；得分一樣就缺陣在前、每日觀察其次，再依名字
  var INJ_MIN_MIN = 5;  // 傷病名單只列本季場均上場時間超過這麼多分鐘的球員（本季沒出賽過的人沒有場均上場時間，也不列）
  function injSorted(list) {
    list = (list || []).filter(function (x) {
      var pid = athleteId(x);
      var ps = pid ? playerStat(pid) : null;
      return !!ps && ps.mn > INJ_MIN_MIN;
    });
    var order = { "Out": 0, "Day-To-Day": 1 };
    var rank = function (x) { return order[x.status] != null ? order[x.status] : 2; };
    var ppg = function (x) {
      var pid = athleteId(x);
      var ps = pid ? playerStat(pid) : null;
      return ps ? ps.pts : -1;
    };
    var name = function (x) { return (x.athlete && x.athlete.displayName) || ""; };
    return (list || []).slice().sort(function (x, y) {
      return ppg(y) - ppg(x) || rank(x) - rank(y) || name(x).localeCompare(name(y));
    });
  }

  function renderInjuries(aKey, hKey, a, h, aColor, hColor) {
    var card = $("inj-card");
    var token = ++injToken;
    var fold = function (inner) { return foldHtml("inj", iconTitle("🚑", "傷病名單"), '<p class="inj-warn">11/8 開始有納入傷病</p>' + inner); };
    card.innerHTML = fold('<p class="odds-msg">載入中…</p>');
    card.hidden = false;
    fetchInjuries().then(function (res) {
      if (token !== injToken) return;
      var team = function (key, t, color) {
        var list = injSorted(res.by[key]);
        return '<div class="inj-team"><span class="badge" style="background:' + t.color + ";color:" + badgeTextColor(t.color) + '">' + t.abbr +
          '</span><span class="inj-tn">' + t.zh + "</span></div>" +
          (list.length ? '<ul class="inj-list">' + list.map(function (x) { return injRow(x, t.abbr); }).join("") + "</ul>" : '<p class="inj-none">目前沒有傷病名單</p>');
      };
      var hh = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(11, 16);
      card.innerHTML = fold(team(aKey, a, aColor) + team(hKey, h, hColor) +
        '<p class="inj-note">經 ESPN 取得，台灣時間 ' + hh + " 更新；只列場均上場時間超過 5 分鐘的球員；預計回歸日期為台灣日期；出賽狀態取自 2 天內的傷病快訊，沒標示代表 ESPN 沒有更新</p>");
    }, function () {
      if (token !== injToken) return;
      card.innerHTML = fold('<p class="odds-msg">傷病名單暫時抓不到，稍後重新整理再試。</p>');
    });
  }

  // ---------- 初始化 ----------
  document.title = COPY.title;
  $("page-title").textContent = COPY.title.replace(/^NBA\s*/, "");  // 「NBA」在標題上方的小字，這裡只放後面的字
  $("page-kicker").textContent = "NBA · " + (MODE === "in_season" ? D.season : D.nextSeason);
  if (COPY.notice) {
    var noticeStrong = document.createElement("strong");
    noticeStrong.textContent = "資料說明：";
    $("notice").appendChild(noticeStrong);
    $("notice").appendChild(document.createTextNode(COPY.notice));
  } else {
    $("notice").hidden = true;
  }
  $("stats-title").textContent = COPY.statsTitle;
  // 頁尾每項一行：資料來源、整理範圍、免責聲明
  // 11/1~11/8 的比賽：賽後（11/8）才把傷病、連兩天、新的對戰節奏、球隊評分算法補進預測，所以比分和當時不一樣：頁尾註明（日期範圍來自賽程資料的 retro）
  var retroLine = SCHEDULE && SCHEDULE.retro ? md(SCHEDULE.retro[0]) + "~" + md(SCHEDULE.retro[1]) + " 比賽在" + md(SCHEDULE.retro[1]) + "賽後更新納入傷病<br>新的PACE、球隊評分算法<br>因此比分與之前有所差異" : null;  // 斷句固定成三行
  // 頁尾警語：單隊平均誤差 = 本季已完賽的比賽，賽前預測的兩隊比分和實際比分差多少分的平均（沒有已完賽的比賽就不寫「因為…」）
  var maeTeam = teamScoreMae();
  var footWarn = warnHtml(maeTeam);
  var backWarn = document.querySelector(".backrow-warn");  // 對戰頁最上面一排的警語（index.html 裡先放了不帶數字的版本）
  if (backWarn) backWarn.innerHTML = footWarn;
  $("foot-text").innerHTML = COPY.sources.concat([COPY.foot], retroLine ? [retroLine] : [], ["僅供興趣參考，非投注建議!!"]).join("<br>") + '<span class="foot-warn"><br>' + footWarn + '</span>';  // 準確率頁、對戰頁自己有警語，頁尾那行在這兩頁不顯示（見 style.css .foot-warn）

  fillSelect(awaySel);
  fillSelect(homeSel);
  awaySel.value = "Philadelphia 76ers";
  homeSel.value = "New York Knicks";

  // ---------- 網址記住狀態，所以每一場的預測都有自己的連結，也能用瀏覽器的上一頁 ----------
  //   #tab=matchup&away=PHI&home=NYK[&date=2026-11-05][&neutral=1]    第一層：自選對戰
  //   #tab=schedule&date=2026-11-05                                   第二層：某天的賽程
  function readHash() { return new URLSearchParams(location.hash.replace(/^#/, "")); }

  function hashOf(obj) {
    var p = new URLSearchParams();
    Object.keys(obj).forEach(function (k) { if (obj[k]) p.set(k, obj[k]); });
    return "#" + p.toString();
  }

  function replaceHash(obj) { history.replaceState(null, "", hashOf(obj)); }

  function isDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ""); }

  // ---------- 第二層：賽程（日期都是台灣日期，過去的日期不能選） ----------
  var gamesByDate = {};
  var dates = [];  // 有比賽的台灣日期（由小到大）
  if (SCHEDULE) {
    SCHEDULE.games.forEach(function (g) { (gamesByDate[g.d] = gamesByDate[g.d] || []).push(g); });
    dates = Object.keys(gamesByDate).sort();
  }
  var lastDate = dates.length ? dates[dates.length - 1] : null;
  var curDate = null;

  function todayTW() { return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); }  // 台灣的今天
  // 首頁「今天 / 明天」的換日時間：台灣中午 12:00（不是午夜 0 點）。NBA 比賽在台灣是早上 04:30 ~ 12:30 打，半夜 0 點過後、比賽還沒打的時候，
  // 大家還是覺得「今天」是前一天晚上，所以「明日賽程」要指到即將開打的那天，不是再隔一天
  function gameDayTW() { return new Date(Date.now() - 4 * 3600 * 1000).toISOString().slice(0, 10); }

  function addDays(d, n) {
    var p = d.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10);
  }

  function fmtDate(d) {  // "2026-11-05" -> "11/5（四）"
    var p = d.split("-").map(Number);
    return p[1] + "/" + p[2] + "（" + "日一二三四五六".charAt(new Date(p[0], p[1] - 1, p[2]).getDay()) + "）";
  }

  function nextGameDate(from) {  // from 當天或之後，第一個有比賽的日期
    for (var i = 0; i < dates.length; i++) if (dates[i] >= from) return dates[i];
    return null;
  }

  function nextUpcomingDate() {  // 今天或之後，第一個還有比賽沒打完（尚未開打或進行中）的日期
    var t = todayTW();
    for (var i = 0; i < dates.length; i++) {
      if (dates[i] >= t && gamesByDate[dates[i]].some(function (g) { return g.s === "S" || g.s === "L"; })) return dates[i];
    }
    return null;
  }

  // 這場比賽現在能顯示預測嗎：「下一個比賽日」的每一場都可以；隔天的比賽，只要兩隊在那之前都沒有「還沒打完」的比賽
  // （隊伍沒再打球，賽季數據和近 10 場就不會變，預測現在算和之後算一樣），也可以先顯示。更後面的日子先不顯示
  function canPredict(g, date) {
    if (date === nextUpcomingDate()) return true;
    var t = todayTW();
    if (date !== addDays(t, 1) || !g.a || !g.h) return false;
    return !dates.some(function (d) {
      return d >= t && d < date && gamesByDate[d].some(function (x) { return (x.s === "S" || x.s === "L") && (x.a === g.a || x.h === g.a || x.a === g.h || x.h === g.h); });
    });
  }

  function hasUpcoming() { return !!lastDate && lastDate >= todayTW(); }

  // 最早能選的日期：賽程資料的第一天（build_data.py 的 SCHEDULE_SHOW_FROM，過去這幾天看賽前預測和結果）；
  // 賽程第一天還在未來（球季還沒開打）就是今天。更早的日期沒有資料，不能選
  function minDate() {
    var t = todayTW();
    return dates.length && dates[0] < t ? dates[0] : t;
  }

  function clampDate(d) {
    var lo = minDate();
    if (!isDate(d)) d = todayTW();
    return d < lo ? lo : (d > lastDate ? lastDate : d);
  }

  function prevMatchDay(d) {  // d 之前的一個比賽日（不能早於最早能選的日期）
    for (var i = dates.length - 1; i >= 0; i--) if (dates[i] < d) return dates[i] >= minDate() ? dates[i] : null;
    return null;
  }

  function nextMatchDay(d) {  // d 之後的一個比賽日
    for (var i = 0; i < dates.length; i++) if (dates[i] > d) return dates[i];
    return null;
  }

  function miniBadge(t) {
    return '<span class="mini-badge" style="background:' + t.color + ";color:" + badgeTextColor(t.color) + '">' + t.abbr + "</span>";
  }

  // 已完賽的比賽：用「那天開打之前」的數據算賽前預測，對照實際結果；算不出來（球隊還沒有數據）就回傳 null
  // 最近一個比賽日的數據在 PRE，更早的比賽日在 PRE_DAYS
  function preGameInfo(g) {
    if (!PRE || g.s !== "F" || !g.a || !g.h) return null;
    var teams = g.live ? T : g.d === PRE.date ? PRE.teams : PRE_DAYS[g.d];  // g.live：ESPN 剛說打完、資料還沒更新的比賽，球隊總表就還是開打前的數據
    if (!teams) return null;
    var a = teams[ABBR[g.a]];
    var h = teams[ABBR[g.h]];
    if (!a.gp || !h.gp) return null;
    var c = compareModels(a, h, g.n, gameAdj(g));
    var homeWon = g.hs > g.as;
    // an / hn：兩隊的名稱資料（隊名、隊徽）一律從球隊總表拿，PRE_DAYS 裡只有算預測要用的數字
    return { a: a, h: h, an: T[ABBR[g.a]], hn: T[ABBR[g.h]], c: c,
      ok1: (c.w1 === "home") === homeWon, ok2: (c.w2 === "home") === homeWon };
  }

  // 這場能不能點進去：兩隊都確定，而且（還沒打完、不是已經過去的日子）或（已完賽、有賽前數據，點進去是固定頁面）
  // 已經過去的日子，資料沒更新時狀態還是「尚未開打」，這種不能點
  function isClickable(g, date) {
    var a = g.a ? T[ABBR[g.a]] : null;
    var h = g.h ? T[ABBR[g.h]] : null;
    var past = date < todayTW();
    return !!(a && h) && (((g.s === "S" || g.s === "L") && !past) || !!(MODEL && preGameInfo(g)));
  }

  function gameHash(g, date) {
    return hashOf({ tab: "matchup", away: g.a, home: g.h, date: date, neutral: g.n ? "1" : "", pre: g.s === "F" ? "1" : "" });
  }

  // 卡片左下角的 💬：這場有沒有人留言。Firebase 規則只開放讀「單一場」的留言（不能一次列出全部），所以每張卡片各問一次；
  // shallow=true 只回留言編號、不回內容，很小。有留言的記住就不再問，沒留言的 2 分鐘後才會再問（開著頁面時別人新留的才看得到）
  var cmFlag = {}, cmPending = {};  // cmFlag[key] = { has: 有沒有留言, t: 查的時間 }
  var CM_ICON = '<span class="gm-cm" role="img" aria-label="有留言" title="有留言">💬</span>';
  function cmKnown(key) { var f = cmFlag[key]; return !!(f && f.has); }
  function cmFresh(key) { var f = cmFlag[key]; return !!f && (f.has || Date.now() - f.t < 120000); }
  function checkCommentFlag(key) {
    if (!COMMENT_DB || cmFresh(key)) return Promise.resolve(cmKnown(key));
    if (cmPending[key]) return cmPending[key];
    cmPending[key] = fetch(commentUrl(key, "?shallow=true")).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { cmFlag[key] = { has: !!d && Object.keys(d).length > 0, t: Date.now() }; return cmFlag[key].has; })
      ["catch"](function () { return false; })  // 這次問不到就當作沒有，下次畫卡片時再問
      .then(function (has) { delete cmPending[key]; return has; });
    return cmPending[key];
  }
  function addCommentIcon(el) {  // 卡片畫好之後才知道有留言：把 💬 補在 📝 的右邊（沒有 📝 就自己一個）
    if (el.querySelector(".gm-cm")) return;
    var box = el.querySelector(".gm-ico"), pred = el.querySelector(".game-pred");
    if (!box && pred) { box = document.createElement("span"); box.className = "gm-ico"; pred.appendChild(box); }
    if (box) box.insertAdjacentHTML("beforeend", CM_ICON);
  }

  // 一邊的球隊：隊徽、隊名、戰績（沒決定的隊伍顯示「待定」）
  // 預測勝率條（信心下面）：模型預測分差 M（主隊 - 客隊，已含傷病、連兩天）換成主隊勝率 = Φ(M / 13.5)，Φ 是標準常態累積分布
  // 13.5 是分差換成勝率用的標準差；三季回測（3,643 場）各勝率區間的預測和實際大致吻合
  function normCdf(z) {  // Φ(z)，用 erf 的近似公式（誤差 < 1.5e-7）
    var x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    var e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + (z < 0 ? -e : e));
  }
  // 勝率條：客隊 % | 條 | 主隊 %（客隊用客隊隊色、主隊用主隊隊色），整條置中
  function probBar(pa, ph, a, h, title, caption) {  // caption：條下面的小字（「賭盤勝率」/「模型勝率」）
    return '<div class="gm-wb"><div class="gm-wp" title="' + title + pa + "%｜主隊 " + ph + '%"><span class="gm-wn gm-wna">' + pa + "%</span>" +
      '<span class="gm-wbar"><span style="width:' + pa + "%;background:" + a.color + '"></span><span style="background:' + h.color + '"></span></span>' +
      '<span class="gm-wn">' + ph + "%</span></div>" + '<div class="gm-wc">' + caption + "</div></div>";
  }
  // 冷門策略：sp = 主隊讓分（正 = 主隊受讓）。目前的受讓隊符合任一個策略就回傳那一邊 "a" / "h"，沒有就是 null。
  // 策略一（g.dg）受讓 0 ~ 8.5 分、策略二（g.dg2）受讓 0 ~ 9.5 分；規則和三季回測見 dog_rule.py
  // 受讓上限、三季回測、樣本外起算日寫在 dog_rule.py，經賽程資料的 upset 欄位帶過來（舊資料檔沒有就用這份預設）
  var UPSET = (SCHEDULE && SCHEDULE.upset) || { max1: 8.5, max2: 9.5, win: 210, n: 488, oos: "2026-11-28" };
  function upsetSide(g, sp) {
    if (!g || sp == null || sp === 0) return null;
    var side = sp > 0 ? "h" : "a";
    var hit = function (flag, max) { return !!flag && Math.abs(sp) <= max && flag.indexOf(side) >= 0; };
    return hit(g.dg, UPSET.max1) || hit(g.dg2, UPSET.max2) ? side : null;
  }
  function upsetIcon(g, a, h) {  // 賽程卡片信心字樣前面的 🚨 = 有機會倒打（盤口用資料檔記下的 g.sp）
    var side = upsetSide(g, g.sp);
    if (!side || !a || !h) return "";
    return '<span class="gm-upset" title="' + (side === "h" ? h.zh : a.zh) + ' 有機會倒打">🚨</span>';
  }
  function confCorner(p, icon) {  // 卡片右下角的信心程度（絕對定位在下半部那塊的右下角）；icon = upsetIcon() 的結果
    return '<div class="gm-conf-c">' + (icon || "") + confHtml(p) + "</div>";
  }
  function winBar(p, a, h) {  // 我們預測的勝率；p = 預測比分 { away, home }
    if (!p || !a || !h) return "";
    var ph = Math.round(normCdf((p.home - p.away) / WIN_SD) * 100);
    return probBar(100 - ph, ph, a, h, "我們預測的勝率：客隊 ", "模型勝率");
  }
  function marketBar(g, a, h, caption) {  // 賭盤預估勝率（去抽水）；還沒有賭盤的比賽不放。g.mq = 主隊勝率（%），build_data.py 用「目前」勝負盤賠率算；caption 預設「賭盤勝率」（比賽進行中傳「賭盤勝率（賽前）」）
    if (typeof g.mq !== "number" || !a || !h) return "";
    return probBar(100 - g.mq, g.mq, a, h, "賭盤預估勝率（去抽水）：客隊 ", caption || "賭盤勝率");
  }
  // 隊徽上面的小行（固定 19px 高；兩隊都留這一行，隊徽、隊名才會對齊）：
  //   streak：undefined = 沒有這一行；字串 = 這一行的內容（連勝 / 連敗的字；什麼都沒有就是空字串，留空白）
  //   cup：NBA 盃戰績（例如 "2-1"），寫在本季戰績下面；不給就沒有這一行
  function teamCell(t, streak, cup) {
    var top = streak !== undefined ? '<div class="gm-topl">' + streak + "</div>" : "";
    if (!t) return '<div class="gm-team">' + top + '<span class="mini-badge tbd">?</span><div class="gm-name">待定</div></div>';
    return '<div class="gm-team">' + top + miniBadge(t) + '<div class="gm-name">' + t.zh + '</div><div class="gm-rec">' +
      t.w + "-" + t.l + "</div>" + (cup ? '<div class="gm-cup" title="NBA 盃戰績">(' + cup + ")</div>" : "") + "</div>";
  }

  // NBA 盃的比賽：賽程備註標籤是「NBA 盃…」開頭（小組賽、八強、四強、決賽）
  function isCupGame(g) { return !!g.tag && g.tag.indexOf("NBA 盃") === 0; }
  // 這隊本季 NBA 盃戰績 "勝-敗"。打完的場次由 build_data.py 算在賽程資料的 cup（賽程清單只從 11/1 開始，盃賽更早開打，不能用清單數）；
  // 再加上 ESPN 剛說打完、資料還沒更新的場次。舊資料檔沒有 cup 就回傳空字串（不顯示，免得顯示少算的數字）。
  // before = 台灣日期：只算到那天開打之前（已完賽的固定頁面用）——把那天起打完的場次扣回去
  function cupRecord(abbr, before) {
    if (!SCHEDULE || !SCHEDULE.cup) return "";
    var base = SCHEDULE.cup[abbr] || [0, 0], w = base[0], l = base[1];
    SCHEDULE.games.forEach(function (g0) {
      if (!isCupGame(g0) || (g0.a !== abbr && g0.h !== abbr)) return;
      var g = withLive(g0);
      if (g.s !== "F" || g.as == null) return;
      var n = (g.live ? 1 : 0) - (before && g.d >= before ? 1 : 0);  // 還沒進資料的要加、開打當天起的要扣
      if ((g.h === abbr) === (g.hs > g.as)) w += n; else l += n;
    });
    return w + "-" + l;
  }

  // 賽程列表的一場比賽，版型仿 NBA 官網：客隊在左、主隊在右，中間是開賽時間（已完賽改顯示比分）。
  // 能點的是連結，點了帶到那場的預測
  // mode = "home"：首頁下拉清單用的簡版，中間不顯示開賽時間，改顯示我們預測的比分，底下只留信心
  function gameItem(g, date, mode) {
    var a = g.a ? T[ABBR[g.a]] : null;
    var h = g.h ? T[ABBR[g.h]] : null;
    var pi = MODEL ? preGameInfo(g) : null;
    // 還沒開打的比賽：隊徽上面標連勝 / 連敗（3 場起；是「現在」的連勝連敗，已完賽的卡片不標）；任一隊有就兩隊都留一行
    var upcoming = (g.s === "S" || g.s === "L") && a && h && MODEL;
    var stA = upcoming ? streakText(a) : "", stH = upcoming ? streakText(h) : "";
    var hasTop = !!(stA || stH), nTop = hasTop ? 1 : 0;  // 隊徽上面那一行：任一隊有連勝 / 連敗，兩隊都留一行
    // 首頁簡版：還沒開打的顯示預測比分；開打後已經抓到即時比分的，就跟賽程一樣顯示即時比分
    var homePred = mode === "home" && MODEL && a && h && (g.s === "S" || g.s === "L") && !liveMidCache[date + "|" + g.a + "|" + g.h] ? compareModels(a, h, g.n, gameAdj(g)) : null;
    var past = date < todayTW();
    var clickable = isClickable(g, date);
    var el = document.createElement(clickable ? "a" : "div");
    el.className = "game" + (clickable ? "" : " is-static");
    if (clickable) el.href = gameHash(g, date);
    if ((g.s === "S" || g.s === "L") && a && h) el.setAttribute("data-live", g.a + "_" + g.h);  // 賽程區的即時比分：開打後就用這個找到要更新的卡片

    // 標籤：墨西哥城例行賽本來就是中立場地，合成一個「中立場地-墨西哥」；其他照舊（備註標籤、中立場地各一個）
    var mexico = g.n && a && h && g.tag && g.tag.indexOf("墨西哥") >= 0;
    var tags = mexico ? '<span class="game-tag">中立場地-墨西哥</span>' :
      (g.tag ? '<span class="game-tag">' + esc(g.tag) + "</span>" : "") + (g.n && a && h ? '<span class="game-tag">中立場地</span>' : "");

    // 中間：已完賽顯示比分（贏的那隊加粗，箭頭指向勝方），其他顯示開賽時間
    var mid, timeMid = false;  // timeMid：中間顯示的是開賽時間（不是比分），信心程度就放在時間下面
    if (homePred) {  // 預測比分（預測會贏的那隊加粗，箭頭指向預測勝方）
      var hw = homePred.w1 === "home";
      mid = '<div class="gm-score"><span class="gm-pts pred ' + (hw ? "lose" : "win") + '">' + f1(homePred.p1.away) + "</span>" +
        '<span class="gm-final"><b>' + (hw ? "▶" : "◀") + "</b>預測</span>" +
        '<span class="gm-pts pred ' + (hw ? "win" : "lose") + '">' + f1(homePred.p1.home) + "</span></div>" + marketBar(g, a, h);  // 預測比分下面放賭盤勝率（和賽程頁一樣：賭盤在中間、模型在下面）
    } else if (g.s === "F" && a && h) {
      var homeWon = g.hs > g.as;
      mid = '<div class="gm-score"><span class="gm-pts ' + (homeWon ? "lose" : "win") + '">' + g.as + "</span>" +
        '<span class="gm-final"><b>' + (homeWon ? "▶" : "◀") + "</b>" + finalLabel(g) + "</span>" +
        '<span class="gm-pts ' + (homeWon ? "win" : "lose") + '">' + g.hs + "</span></div>" + marketBar(g, a, h);  // 比分下面放賭盤勝率（收盤）
    } else if ((g.s === "S" || g.s === "L") && liveMidCache[date + "|" + g.a + "|" + g.h]) {
      mid = liveMidCache[date + "|" + g.a + "|" + g.h];  // 已經抓到的即時比分，重畫時先用這份
    } else {
      timeMid = true;
      mid = '<div class="game-time">' + g.t + "</div>" +
        (g.s === "L" ? '<div class="gm-sub live">進行中</div>' : g.s === "X" ? '<div class="gm-sub">延期或取消</div>' : "");
    }

    // 卡片下方的小字
    var line = "";
    if (g.s === "F") {
      if (pi) {  // 賽前預測（大比分那個算法）vs 實際結果
        line = '<span class="ps-lbl">賽前預測比分：</span>' + pi.an.zh + " " + f1(pi.c.p1.away) + " : " + f1(pi.c.p1.home) + " " + pi.hn.zh +
          winBar(pi.c.p1, a, h) + confCorner(pi.c.p1, upsetIcon(g, a, h));
      }
    } else if (g.s === "X") {
      line = "";
    } else if (past) {
      line = "這天已經過去，更新資料後會顯示結果";
    } else if (!(a && h)) {
      line = "兩隊要等前一輪打完才決定";
    } else if (homePred) {
      line = '<span class="gm-conf-mid">' + upsetIcon(g, a, h) + confHtml(homePred.p1) + "</span>" + winBar(homePred.p1, a, h);  // 信心字樣置中，🚨 掛在它左邊、不把字推歪
    } else if (MODEL && canPredict(g, date)) {  // 下一個比賽日、或兩隊都已沒有未打完比賽的隔天，才顯示預測和信心；更後面的日子先不顯示
      var c = compareModels(a, h, g.n, gameAdj(g));
      var wn = c.w1 === "home" ? h.zh : a.zh;  // 預測會贏的那隊
      line = '<span class="ps-lbl">賽前預測比分：</span>' + a.zh + " " + f1(c.p1.away) + " : " + f1(c.p1.home) + " " + h.zh + "<br>預測 <b>" + wn + "</b> 勝";
      if (timeMid) {  // 信心程度移到開賽時間下面（置中）；已經開打、中間換成即時比分的，就還是接在下面那行
        mid += marketBar(g, a, h);  // 開賽時間下面放賭盤預估勝率
        line += winBar(c.p1, a, h) + confCorner(c.p1, upsetIcon(g, a, h));  // 「預測 X 勝」下面放我們預測的勝率，信心放在卡片右下角
        el.setAttribute("data-cm", "1");  // 記號：中間這塊含信心，即時比分來時整張卡重畫（不然信心會跟著時間一起被蓋掉）
      } else {
        line += winBar(c.p1, a, h) + confCorner(c.p1, upsetIcon(g, a, h));
      }
    }

    // 卡片左下角的小圖示（和右下角的信心對稱）：📝 = 有寫賽前分析、💬 = 有人留言（留言要問 Firebase，先用查過的結果，沒查過的畫好卡片後再補上）
    var cmKey = a && h ? commentKey(g) : "";
    var icons = (analysisOf(g) ? '<span role="img" aria-label="賽前分析" title="賽前分析">📝</span>' : "") + (cmKey && cmKnown(cmKey) ? CM_ICON : "");
    if (icons) line += '<span class="gm-ico">' + icons + "</span>";

    // 已完賽、有賽前預測：最上面一列 = 有標籤（NBA 盃小組賽等）= 左邊標籤、右邊預測正確/失敗；沒標籤 = 預測正確/失敗置中；其他卡片標籤照舊置中
    var head = g.s === "F" && a && h && pi
      ? '<div class="gm-head' + (tags ? "" : " solo") + '"><div class="gm-head-l">' + tags + '</div><span class="gm-res ' + (pi.ok1 ? "ok" : "bad") + '">' + (pi.ok1 ? "預測正確" : "預測失敗") + '</span></div>'
      : tags ? '<div class="gm-tags">' + tags + "</div>" : "";
    var showCup = a && h && isCupGame(g);  // NBA 盃比賽（首頁和賽程頁）：兩隊戰績下面再寫盃賽戰績
    el.innerHTML = head +
      '<div class="gm-row"' + (nTop ? ' style="--gm-top:' + nTop * 19 + 'px"' : "") + ">" + teamCell(a, hasTop ? stA : undefined, showCup && cupRecord(g.a)) +
      '<div class="gm-mid">' + mid + "</div>" + teamCell(h, hasTop ? stH : undefined, showCup && cupRecord(g.h)) + "</div>" +
      (line ? '<div class="game-pred">' + line + "</div>" : "");
    if (cmKey && !cmFresh(cmKey)) checkCommentFlag(cmKey).then(function (has) { if (has) addCommentIcon(el); });
    var li = document.createElement("li");
    li.appendChild(el);
    return li;
  }

  // 當天已完賽、有賽前預測的比賽：預測正確幾場、預測失敗幾場（用大比分那個算法，和卡片上標的一樣）
  function drawDaySummary(games) {
    var right = 0, wrong = 0;
    if (MODEL) games.forEach(function (g) {
      var pi = preGameInfo(g);
      if (pi) { if (pi.ok1) right++; else wrong++; }
    });
    var sum = $("day-summary");
    sum.hidden = right + wrong === 0;
    sum.innerHTML = '當天預測正確 <span class="ok">' + right + '</span> 場、預測失敗 <span class="bad">' + wrong + "</span> 場";
  }

  function renderSchedule(date) {
    curDate = date;
    $("date-input").value = date;
    $("date-prev").disabled = !prevMatchDay(date);
    $("date-next").disabled = !nextMatchDay(date);
    var games = (gamesByDate[date] || []).map(withLive);
    var list = $("game-list");
    list.innerHTML = "";
    games.forEach(function (g) { list.appendChild(gameItem(g, date)); });
    drawDaySummary(games);
    $("game-empty").hidden = games.length > 0;
    if (!games.length) {
      $("game-empty-text").textContent = fmtDate(date) + "沒有比賽。";
      var next = nextGameDate(addDays(date, 1));
      var jump = $("jump-next");
      jump.hidden = !next;
      if (next) {
        jump.textContent = "跳到下一個比賽日：" + fmtDate(next);
        jump.onclick = function () { goDate(next); };
      }
    }
    startLive(date, "schedule");
  }

  // ---------- 賽程區的即時比分 ----------
  // 比賽開打後，賽程卡片中間改顯示即時比分和第幾節、剩幾分鐘（資料來自 ESPN 賽事列表，每 30 秒更新一次，只在開著賽程分頁時更新）。
  // 只改畫面，不寫進資料檔；ESPN 說打完了但我們的資料還沒更新時，先顯示最終比分，更新資料後才會有預測對錯
  var liveTimer = null;

  function stopLive() {
    if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
  }

  // 即時比分在兩個畫面都有：賽程（卡片列表 #game-list）和首頁（#home-games）
  var LIVE_VIEWS = { schedule: { list: "#game-list", box: "view-schedule" }, home: { list: "#home-games", box: "view-home" } };
  var homeDate = null;  // 首頁下拉清單現在顯示的比賽日
  var liveMidCache = {};  // "日期|客隊|主隊" -> 最近一次的中間欄 HTML；畫面重畫時先用這份，不會閃回「進行中」

  function startLive(date, view) {
    stopLive();
    var t = todayTW();
    if (date < addDays(t, -1) || date > addDays(t, 1)) return;  // 離今天太遠的日子不會有進行中的比賽
    if (!document.querySelector(LIVE_VIEWS[view].list + " [data-live]")) return;
    liveTick(date, view);
    liveTimer = setInterval(function () { if (!document.hidden) liveTick(date, view); }, 30000);
  }

  function livePeriod(st) {  // 第幾節 / 剩餘時間；回傳 [上一行, 下一行]
    var p = st.period || 1;
    var lab = p > 4 ? "延長 " + (p - 4) : "第 " + p + " 節";
    var name = st.type.name;
    if (name === "STATUS_HALFTIME") return ["中場", ""];
    if (name === "STATUS_END_PERIOD") return [lab, "結束"];
    return [lab, st.displayClock || ""];
  }

  function liveMid(e) {  // 一場比賽的中間欄：比分（領先的那隊加粗，箭頭指向領先方）+ 第幾節 / 已完賽
    var sc = { away: 0, home: 0 };
    e.competitions[0].competitors.forEach(function (c) { sc[c.homeAway] = Number(c.score) || 0; });
    var final = e.status.type.name === "STATUS_FINAL";
    var lead = sc.home > sc.away ? "home" : sc.away > sc.home ? "away" : null;
    var per = livePeriod(e.status);
    return '<div class="gm-score"><span class="gm-pts ' + (lead === "home" ? "lose" : "win") + '">' + sc.away + "</span>" +
      '<span class="gm-final' + (final ? "" : " live") + '"><b>' + (lead === "home" ? "▶" : lead === "away" ? "◀" : "＝") + "</b>" +
      (final ? (e.status.period > 4 ? (e.status.period > 5 ? Number(e.status.period) - 4 : "") + "OT" : "已完賽") : esc(per[0]) + (per[1] ? "<br>" + esc(per[1]) : "")) + "</span>" +
      '<span class="gm-pts ' + (lead === "away" ? "lose" : "win") + '">' + sc.home + "</span></div>";
  }

  function pairIndex(events) {  // ESPN 賽事列表 -> { "客隊名|主隊名": 那場 }
    var by = {};
    events.forEach(function (e) {
      var comp = e.competitions && e.competitions[0];
      if (!comp) return;
      var n = {};
      comp.competitors.forEach(function (c) { n[c.homeAway] = ESPN_NAME_FIX[c.team.displayName] || c.team.displayName; });
      by[n.away + "|" + n.home] = e;
    });
    return by;
  }

  function finalScore(e) {  // { as: 客隊得分, hs: 主隊得分 }
    var sc = {};
    e.competitions[0].competitors.forEach(function (c) { sc[c.homeAway] = Number(c.score) || 0; });
    return { as: sc.away, hs: sc.home, ot: Math.max(0, (e.status.period || 0) - 4) };
  }

  // 準確率、首頁的「猜對 X / Y」不顯示比賽卡片，只要知道「哪幾場剛打完」：
  // 去問 ESPN 昨天、今天已經開打但資料還沒更新的比賽，打完的記進 liveFinals。回傳 Promise：有新打完的就是 true
  function syncFinals() {
    var t = todayTW(), jobs = [];
    [addDays(t, -1), t].forEach(function (d) {
      var games = (gamesByDate[d] || []).filter(function (g) {
        return (g.s === "S" || g.s === "L") && Date.now() >= new Date(g.d + "T" + g.t + ":00+08:00").getTime();
      });
      if (!games.length) return;
      jobs.push(Promise.all([fetchScoreboard(addDays(d, -1), 20000), fetchScoreboard(d, 20000)]).then(function (days) {
        var by = pairIndex(days[0].concat(days[1])), changed = false;
        games.forEach(function (g) {
          var e = by[ABBR[g.a] + "|" + ABBR[g.h]], k = g.d + "|" + g.a + "|" + g.h;
          if (e && e.status.type.name === "STATUS_FINAL" && !liveFinals[k]) { liveFinals[k] = finalScore(e); changed = true; }
        });
        return changed;
      }, function () { return false; }));
    });
    return Promise.all(jobs).then(function (r) { return r.some(Boolean); });
  }

  var finalsTimer = null;
  function stopFinalsPoll() { if (finalsTimer) { clearInterval(finalsTimer); finalsTimer = null; } }
  function startFinalsPoll(redraw) {  // 開著準確率 / 首頁時，每 30 秒看有沒有新打完的比賽，有就重畫
    stopFinalsPoll();
    var tick = function () { if (!document.hidden) syncFinals().then(function (ch) { if (ch) redraw(); }); };
    tick();
    finalsTimer = setInterval(tick, 30000);
  }

  function liveTick(date, view) {
    var V = LIVE_VIEWS[view];
    var games = (gamesByDate[date] || []).filter(function (g) { return g.s === "S" || g.s === "L"; });
    // 還沒有任何一場開打（或 10 分鐘內要開打）就不用去問 ESPN
    var soon = games.some(function (g) { return Date.now() >= new Date(g.d + "T" + g.t + ":00+08:00").getTime() - 600000; });
    if (!soon) return;
    Promise.all([fetchScoreboard(addDays(date, -1), 20000), fetchScoreboard(date, 20000)]).then(function (days) {
      if ((view === "home" ? homeDate : curDate) !== date || $(V.box).hidden) return;  // 使用者已經換日期或離開這個畫面了
      var byPair = pairIndex(days[0].concat(days[1]));
      document.querySelectorAll(V.list + " [data-live]").forEach(function (el) {
        var k = el.getAttribute("data-live").split("_");
        var e = byPair[ABBR[k[0]] + "|" + ABBR[k[1]]];
        var name = e && e.status.type.name;
        if (!e || name === "STATUS_SCHEDULED" || name === "STATUS_POSTPONED" || name === "STATUS_CANCELED") return;  // 還沒開打 / 延期：維持原樣
        if (name === "STATUS_FINAL") {  // 打完了：整張卡換成已完賽的樣子（預測正確/失敗、賽前預測比分，點進去是完賽頁）
          liveFinals[date + "|" + k[0] + "|" + k[1]] = finalScore(e);
          var gm = (gamesByDate[date] || []).filter(function (x) { return x.a === k[0] && x.h === k[1]; })[0];
          if (gm && el.parentNode) {
            el.parentNode.replaceWith(gameItem(withLive(gm), date, view === "home" ? "home" : undefined));
            if (view === "home") drawHomeStats();  // 首頁準確率卡片的「猜對 X / Y」
            else drawDaySummary((gamesByDate[date] || []).map(withLive));
            return;
          }
        }
        var gmk = (gamesByDate[date] || []).filter(function (x) { return x.a === k[0] && x.h === k[1]; })[0];
        var html = liveMid(e) + (gmk ? marketBar(gmk, T[ABBR[k[0]]], T[ABBR[k[1]]], "賭盤勝率（賽前）") : "");  // 即時比分下面也放賭盤勝率（開賽前記下的賠率，不隨比賽變動）
        liveMidCache[date + "|" + k[0] + "|" + k[1]] = html;
        if (view === "home" && el.parentNode) {  // 首頁簡版原本中間是預測比分、下面只有信心：改成跟賽程一樣（中間即時比分、下面賽前預測比分），所以整張重畫
          var gh = (gamesByDate[date] || []).filter(function (x) { return x.a === k[0] && x.h === k[1]; })[0];
          if (gh) { el.parentNode.replaceWith(gameItem(gh, date, "home")); return; }
        }
        if (el.hasAttribute("data-cm") && el.parentNode) {  // 信心原本放在開賽時間下面：整張重畫，信心改回接在下面那行
          var gc = (gamesByDate[date] || []).filter(function (x) { return x.a === k[0] && x.h === k[1]; })[0];
          if (gc) { el.parentNode.replaceWith(gameItem(gc, date, view === "home" ? "home" : undefined)); return; }
        }
        var mid = el.querySelector(".gm-mid");
        if (mid) mid.innerHTML = html;
      });
    }, function () { /* 這次抓不到就維持畫面原樣，30 秒後再試 */ });
  }

  function goDate(d) {  // 使用者在賽程裡換日期：不新增瀏覽紀錄，這樣「上一頁」從對戰畫面會回到對的那一天
    d = clampDate(d);
    renderSchedule(d);
    replaceHash({ tab: "schedule", date: d });
  }

  // ---------- 留言：每場比賽各自一串，全部匿名 ----------
  // 留言存在 Firebase Realtime Database，網頁直接用網址讀寫（REST），不用裝任何套件：/comments/{日期_客隊_主隊}/{自動編號} = { m: 留言, t: 伺服器時間 }
  // 留言只能新增、不能修改或刪除（規則見 firebase_rules.json）；要刪不當留言，到 Firebase 主控台手動刪
  // COMMENT_DB 填資料庫網址；留空 = 不開放留言，比賽頁就沒有留言卡片
  var COMMENT_DB = "https://nba-predictor-c0fb5-default-rtdb.asia-southeast1.firebasedatabase.app";
  var COMMENT_MAX = 200;      // 一則最多幾個字
  var COMMENT_SHOW = 50;      // 每場最多顯示最新的幾則
  var BOARD_SHOW = 3;         // 首頁交流區直接顯示幾則，其餘收進下拉選單
  var COMMENT_GAP = 15000;    // 同一支瀏覽器兩則留言至少隔幾毫秒（擋連續洗版；只是前端的基本防護）
  var cmt = { key: null, state: "loading", list: [], card: "comment-card", title: "留言" };  // 目前畫面上那張留言卡的內容（比賽頁的留言卡或首頁的交流區，同一時間只會看到其中一張）：state = loading / ok / err
  var BOARD_KEY = "0000-00-00_BBS_ALL";  // 首頁交流區用的固定編號：長得像「日期_客隊_主隊」，這樣 Firebase 規則（firebase_rules.json）不用改就能存

  function commentKey(g) { return g.d + "_" + g.a + "_" + g.h; }  // 台灣日期_客隊縮寫_主隊縮寫，例如 2026-11-10_LAL_ATL
  function commentUrl(key, query) { return COMMENT_DB.replace(/\/+$/, "") + "/comments/" + key + ".json" + (query || ""); }
  function commentTime(t) {  // 毫秒 -> 台灣時間「月/日 時:分」
    var s = new Date(t + 8 * 3600 * 1000).toISOString();
    return Number(s.slice(5, 7)) + "/" + Number(s.slice(8, 10)) + " " + s.slice(11, 16);
  }

  // 一張留言卡片：標題 + 輸入框 + 留言列表。輸入框只建一次，之後只更新列表，不會因為讀到新留言就把你打到一半的字洗掉
  // 賽前分析的「結果」不用手填：比賽打完用最終比分自動判定
  var TEAM_ALIAS = { WSH: "WAS", GS: "GSW", NY: "NYK", SA: "SAS", NO: "NOP", UTAH: "UTA", PHO: "PHX", BRK: "BKN", CHO: "CHA" };  // 手寫時可能用的另一種縮寫
  // pick = 「選擇」的中文寫法：總分大 231.5（也可以只寫「大 231.5」）/ PHI 小 120.5 / NYK 不讓分 / MEM +6.5。回傳 ✅ / ❌ / ➖（剛好等於盤口）/ ""（還沒打完，或看不懂這種寫法）
  function gradePick(g, pick) {
    if (!g || g.s !== "F" || g.as == null) return "";
    var s = String(pick).trim().replace(/−/g, "-"), m, diff;  // 手寫的減號可能是「−」
    var pts = function (x) { var k = TEAM_ALIAS[x] || x; return k === g.a ? g.as : k === g.h ? g.hs : null; };
    if ((m = s.match(/^(?:總分)?\s*(大|小)\s*(\d+(?:\.\d+)?)$/))) diff = (g.as + g.hs - Number(m[2])) * (m[1] === "大" ? 1 : -1);
    else if ((m = s.match(/^([A-Z]+)\s*(大|小)\s*(\d+(?:\.\d+)?)$/)) && pts(m[1]) != null) diff = (pts(m[1]) - Number(m[3])) * (m[2] === "大" ? 1 : -1);
    else if ((m = s.match(/^([A-Z]+)\s*(不讓分|[+-]\d+(?:\.\d+)?)$/)) && pts(m[1]) != null) diff = 2 * pts(m[1]) - g.as - g.hs + (m[2] === "不讓分" ? 0 : Number(m[2]));  // 自己得分 - 對手得分 + 讓分
    else return "";
    return diff > 0 ? "✅" : diff < 0 ? "❌" : "➖";
  }

  // 比賽打完但資料檔還沒更新：開著比賽頁時每 30 秒問一次 ESPN，打完就把結果填上（不用重新整理）
  var anTimer = null;
  function stopAnalysisPoll() { if (anTimer) { clearInterval(anTimer); anTimer = null; } }
  function watchAnalysisResult(g, pick) {
    var k = g.d + "|" + g.a + "|" + g.h, tip = new Date(g.d + "T" + g.t + ":00+08:00").getTime();
    var tick = function () {
      if (document.hidden || Date.now() < tip) return;  // 還沒開打不用問
      Promise.all([fetchScoreboard(addDays(g.d, -1), 20000), fetchScoreboard(g.d, 20000)]).then(function (days) {
        var e = pairIndex(days[0].concat(days[1]))[ABBR[g.a] + "|" + ABBR[g.h]], card = $("analysis-card");
        if (!e || e.status.type.name !== "STATUS_FINAL" || card.getAttribute("data-game") !== k) return;  // 還沒打完，或已經換到別場
        liveFinals[k] = finalScore(e);
        var el = card.querySelector(".an-res-mark");
        if (el) el.textContent = gradePick(withLive(g), pick) || "—";
        stopAnalysisPoll();
      }, function () { /* 這次抓不到，30 秒後再試 */ });
    };
    anTimer = setInterval(tick, 30000);
    tick();
  }

  // analysis.js（我的手寫紀錄）裡這一場的分析，依「台灣日期」和「客隊@主隊」找；沒寫就沒有
  function analysisOf(g) {
    var data = window.NBA_ANALYSIS, day = g && data && data.days[g.d];
    return day && day.games[g.a + "@" + g.h];
  }

  // 賽前分析卡片：內容是上面找到的那一場
  // 英文版用那一場的 en（沒寫 en 就顯示中文原文）；translate="no" = 不讓 i18n.js 再翻一次
  function showAnalysis(g) {
    var card = $("analysis-card"), x = analysisOf(g);
    stopAnalysisPoll();
    if (!x) { card.hidden = true; return; }
    var mark = gradePick(withLive(g), x.pick);
    card.setAttribute("data-game", g.d + "|" + g.a + "|" + g.h);
    var isEn = window.NBA_LANG === "en", t = (isEn && x.en) || x;
    var L = isEn ? ["Pick", "Result", "Why", "Counterpoint"] : ["選擇", "結果", "原因", "反向"];
    var body = function (s) { return esc(s).replace(/\d+(\.\d+)?%?(\s?[:\/-]\s?\d+(\.\d+)?%?)+/g, '<span class="an-num">$&</span>'); };  // 比分、戰績這類一組數字不拆行
    var html = '<div class="an" translate="no">' +
      '<div class="an-pick"><div class="an-main"><span class="an-label">' + L[0] + '</span><b class="an-pick-text">' + esc(t.pick) + "</b></div>" +
      '<div class="an-res"><span class="an-label">' + L[1] + '</span><span class="an-res-mark">' + (mark || "—") + "</span></div></div>" +
      '<div class="an-h">' + L[2] + '</div><ol class="an-reasons">' + t.reasons.map(function (r) { return "<li>" + (r[0] ? "<b>" + esc(r[0]) + "</b>" : "") + body(r[1]) + "</li>"; }).join("") + "</ol>" +
      (t.counter ? '<div class="an-counter"><b>' + L[3] + "</b>" + body(t.counter) + "</div>" : "") +
      "</div>";
    card.innerHTML = foldHtml("analysis", iconTitle("📝", "賽前分析"), html);
    card.hidden = false;
    if (!mark && (g.s === "S" || g.s === "L")) watchAnalysisResult(g, x.pick);
  }

  function showComments(g) {
    var card = $("comment-card");
    if (!COMMENT_DB || !g || !g.a || !g.d || !g.h) { card.hidden = true; if (cmt.card === "comment-card") cmt.key = null; return; }
    openComments("comment-card", commentKey(g), "comment", "留言");
  }

  // 首頁交流區：不屬於哪一場比賽、大家都能留言的一串（用固定編號 BOARD_KEY）。重畫首頁時如果已經在畫面上就只更新列表，不會洗掉打到一半的字
  function showBoard() {
    var card = $("talk-card");
    if (!COMMENT_DB) { card.hidden = true; return; }
    if (cmt.key === BOARD_KEY && cmt.card === "talk-card" && card.querySelector(".cm-form")) { loadComments(BOARD_KEY); return; }
    openComments("talk-card", BOARD_KEY, "board", "意見交流區");
  }

  function openComments(cardId, key, foldId, title) {
    var card = $(cardId);
    cmt = { key: key, state: "loading", list: [], card: cardId, title: title };
    card.innerHTML = foldHtml(foldId, iconTitle("💬", title),
      '<form class="cm-form" autocomplete="off"><textarea class="cm-input" aria-label="留言內容" maxlength="' + COMMENT_MAX + '" rows="3" placeholder="說點什麼吧（匿名，最多 ' + COMMENT_MAX + ' 字）"></textarea>' +
      '<div class="cm-bar"><span class="cm-count">0 / ' + COMMENT_MAX + '</span><button type="submit" class="cm-send">送出</button></div></form>' +
      '<p class="cm-msg" role="alert" hidden></p><ul class="cm-list"></ul>');
    card.hidden = false;
    drawComments();
    loadComments(key);
  }

  function setCommentMsg(text) {
    var m = $(cmt.card).querySelector(".cm-msg");
    if (!m) return;
    m.hidden = !text;
    m.textContent = text || "";
  }

  function drawComments() {  // 只更新標題的則數和列表；留言一律用 textContent 放進畫面（不會被當成 HTML 執行）
    var card = $(cmt.card), ul = card.querySelector(".cm-list"), sum = card.querySelector("summary .t-txt");
    if (!ul || !sum) return;
    sum.textContent = cmt.title + (cmt.state === "ok" && cmt.list.length ? "（" + cmt.list.length + (cmt.list.length >= COMMENT_SHOW ? "+" : "") + "）" : "");
    var oldOpen = ul.querySelector(".cm-older"), olderOpen = !!(oldOpen && oldOpen.open);  // 重畫列表時，已經點開的「更早的留言」維持打開
    ul.textContent = "";
    if (cmt.state === "err") return;  // 讀不到就不顯示任何字（輸入框還是在；送出失敗會另外提示）
    if (cmt.state !== "ok" || !cmt.list.length) {
      var empty = document.createElement("li");
      empty.className = "cm-empty";
      empty.textContent = cmt.state === "loading" ? "載入中…" : "還沒有人留言，來當第一個吧";
      ul.appendChild(empty);
      return;
    }
    // 首頁交流區：只直接顯示最新 BOARD_SHOW 則，更早的收進「更早的留言」下拉選單（比賽頁的留言照舊全列出來）
    var more = null;
    cmt.list.forEach(function (c, i) {
      var li = document.createElement("li"), t = document.createElement("span"), p = document.createElement("p");
      t.className = "cm-t";
      t.textContent = commentTime(c.t);
      p.className = "cm-m";
      p.textContent = c.m;
      li.appendChild(t);
      li.appendChild(p);
      if (cmt.card === "talk-card" && i >= BOARD_SHOW) {
        if (!more) {
          var wrap = document.createElement("li"), sm = document.createElement("summary");
          more = document.createElement("details");
          more.className = "cm-older";
          more.open = olderOpen;
          sm.textContent = "更早的留言（" + (cmt.list.length - BOARD_SHOW) + (cmt.list.length >= COMMENT_SHOW ? "+" : "") + "）";
          more.appendChild(sm);
          more.appendChild(document.createElement("ul"));
          wrap.className = "cm-older-li";
          wrap.appendChild(more);
          ul.appendChild(wrap);
        }
        more.lastChild.appendChild(li);
      } else {
        ul.appendChild(li);
      }
    });
  }

  // 讀這場最新的幾則，新的在上面。用伺服器時間 t 排序（t 由規則強制等於現在，沒辦法自己編；留言編號可以自己取，不能拿來排序）。
  // Firebase 主控台還沒發布新版規則（沒有 .indexOn: ["t"]）時，這個查詢會失敗，退回舊的「用編號排序」
  function fetchComments(key, order) {
    var q = "?orderBy=" + encodeURIComponent('"' + order + '"') + "&limitToLast=" + COMMENT_SHOW;
    return fetch(commentUrl(key, q), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function loadComments(key) {
    return fetchComments(key, "t")["catch"](function () { return fetchComments(key, "$key"); })
      .then(function (d) {
        if (cmt.key !== key) return;  // 已經換成別場了
        d = d || {};
        cmt.list = Object.keys(d).map(function (id) { return { id: id, m: String((d[id] && d[id].m) || ""), t: Number(d[id] && d[id].t) || 0 }; })
          .sort(function (x, y) { return y.t - x.t || (x.id < y.id ? 1 : -1); });
        cmFlag[key] = { has: cmt.list.length > 0, t: Date.now() };  // 賽程卡片左下角的 💬 用這個，回到賽程時馬上看得到剛留的言
        cmt.state = "ok";
        drawComments();
      })
      .catch(function () { if (cmt.key === key) { cmt.state = "err"; drawComments(); } });
  }

  function sendComment(form) {
    var box = form.querySelector(".cm-input"), btn = form.querySelector(".cm-send");
    var text = box.value.trim();
    if (!text || !cmt.key) return;
    var last = 0;
    try { last = Number(localStorage.getItem("nba-cm-last")) || 0; } catch (e) { /* 讀不到就當作沒留過 */ }
    var wait = COMMENT_GAP - (Date.now() - last);
    if (wait > 0) { setCommentMsg("慢一點，請等 " + Math.ceil(wait / 1000) + " 秒再留言"); return; }
    var key = cmt.key;
    btn.disabled = true;
    setCommentMsg("");
    fetch(commentUrl(key), { method: "POST", body: JSON.stringify({ m: text.slice(0, COMMENT_MAX), t: { ".sv": "timestamp" } }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        try { localStorage.setItem("nba-cm-last", String(Date.now())); } catch (e) { /* 存不了就算了 */ }
        if (cmt.key === key) { box.value = ""; form.querySelector(".cm-count").textContent = "0 / " + COMMENT_MAX; return loadComments(key); }
      })
      .catch(function () { setCommentMsg("留言沒送出去，請晚點再試!!"); })
      .then(function () { btn.disabled = false; });
  }

  // 四個畫面：home 首頁、schedule 賽程、matchup 自選對戰（含賽程點進去的單場頁）、stats 準確率
  function showTab(name) {
    document.body.dataset.view = name;  // 目前在哪個畫面（CSS 用：準確率頁不顯示頁尾警語）
    ["home", "schedule", "matchup", "stats"].forEach(function (v) {
      $("view-" + v).hidden = v !== name;
      $("tab-" + v).setAttribute("aria-current", v === name ? "page" : "false");
    });
    if (name !== "schedule" && name !== "home") stopLive();  // 離開賽程、首頁就不用再更新即時比分
    if (name !== "home" && name !== "stats") stopFinalsPoll();  // 離開首頁和準確率就不用再看有沒有新打完的比賽
    if (name !== "matchup") stopAnalysisPoll();  // 離開比賽頁就不用再等這場的結果
    $("tabs").hidden = !hasUpcoming() || name === "home";  // 首頁自己就是選單，不再顯示分頁列
  }

  // ---------- 首頁：賽程卡片顯示下一個比賽日，準確率卡片顯示目前戰績 ----------
  var stConf = "E";  // 排名現在看哪一區：E 東區、W 西區、A 全聯盟

  function renderHome() {
    var nd = nextUpcomingDate(), t = gameDayTW(), tr = todayTW();  // t = 首頁換日用的「今天」（台灣中午換日）；tr = 台灣真正的今天（賽果有打完就馬上算今日賽果）
    // 賽程卡片的小字：下一個比賽日是今天 / 明天就直接這樣說，不然寫日期
    $("home-schedule-desc").textContent = nd
      ? (nd === t ? "今天" : nd === addDays(t, 1) ? "明天" : fmtDate(nd)) + "的比賽預測"
      : "賽程與預測";
    // 右上角按鈕：最近一個有打完比賽的日子的賽果（就是今天的話寫「今日賽果」，不然寫「最新賽果」）
    var lastFinal = null;
    SCHEDULE.games.forEach(function (g) { if (g.s === "F" && g.d <= tr && (!lastFinal || g.d > lastFinal)) lastFinal = g.d; });
    var res = $("home-result");
    res.hidden = !lastFinal;
    if (lastFinal) {
      res.textContent = lastFinal === tr ? "今日賽果" : "最新賽果";
      res.href = hashOf({ tab: "schedule", date: lastFinal });
    }
    // 右上角第二顆按鈕：永遠是「隔天」的賽程（明天有比賽就寫「明日賽程」；明天沒比賽就找今天之後的下一個比賽日，寫「下個賽程」）
    var nx = $("home-next"), tomorrowDate = null;
    for (var di = 0; di < dates.length; di++) { if (dates[di] > t) { tomorrowDate = dates[di]; break; } }
    nx.hidden = !tomorrowDate;
    if (tomorrowDate) {
      nx.textContent = tomorrowDate === addDays(t, 1) ? "明日賽程" : "下個賽程";
      nx.href = hashOf({ tab: "schedule", date: tomorrowDate });
    }
    // 下拉：點開就看到下一個比賽日的每一場（隊伍、我們預測的比分、信心），點哪一場就直接進那場
    var box = $("home-games-box");
    if (nd && MODEL) {
      var list = $("home-games");
      list.innerHTML = "";
      gamesByDate[nd].map(withLive).forEach(function (g) { list.appendChild(gameItem(g, nd, "home")); });
      $("home-games-sum").textContent = "展開看 " + gamesByDate[nd].length + " 場預測";
      box.hidden = false;
      homeDate = nd;
      startLive(nd, "home");  // 開打後下拉清單裡也顯示即時比分，打完換成完賽樣子
    } else {
      box.hidden = true;
      homeDate = null;
    }
    drawHomeStats();
    renderStandings();
    showBoard();  // 首頁交流區
  }

  function drawHomeStats() {
    var s = accuracyRows();
    $("home-stats-sub").textContent = s.length ? "猜對 " + frac(s.filter(function (r) { return r.ok; }).length, s.length) : "";
  }

  // ---------- 排名：東區 / 西區，勝率高到低；勝差 = 和第一名相差幾場；近況 = 目前連勝（W）或連敗（L） ----------
  // 某一區（E / W）的球隊 key，照排名順序（勝率高到低）；排名表和傷病名單共用
  function confKeys(conf) {
    var pct = function (t) { return t.w + t.l ? t.w / (t.w + t.l) : 0; };
    return Object.keys(T).filter(function (k) { return T[k].conf === conf; }).sort(function (x, y) {
      var a = T[x], b = T[y];
      return pct(b) - pct(a) || b.w - a.w || a.zh.localeCompare(b.zh, "zh-Hant");
    });
  }

  // 全聯盟：30 隊一張表，欄位 勝 / 敗 / ORTG / DRTG / 場均得分 / 場均失分 / PACE / 場均進攻籃板 / 防守籃板 / 助攻 / 阻攻 / 三分出手 / 三分命中率 / 場均失誤；點欄位標題可以排序（再點一次反過來）。
  // 預設照勝率高到低。每欄第一次點的方向 = 比較好的在前（敗、DRTG、失誤是越小越好，其他越大越好）；沒有數字的隊排最後
  var stSort = { key: "pct", dir: -1 };
  var ST_COLS = [
    { key: "pct", label: "勝", get: function (t) { return t.w + t.l ? t.w / (t.w + t.l) : null; }, show: function (t) { return t.w; }, dir: -1 },
    { key: "l", label: "敗", get: function (t) { return t.l; }, show: function (t) { return t.l; }, dir: 1 },
    { key: "ortg", label: "ORTG", get: function (t) { return t.ortg; }, show: function (t) { return f1(t.ortg); }, dir: -1 },
    { key: "drtg", label: "DRTG", get: function (t) { return t.drtg; }, show: function (t) { return f1(t.drtg); }, dir: 1 },
    { key: "off", label: "得分", get: function (t) { return t.off; }, show: function (t) { return f1(t.off); }, dir: -1 },
    { key: "def", label: "失分", get: function (t) { return t.def; }, show: function (t) { return f1(t.def); }, dir: 1 },
    { key: "pace", label: "PACE", get: function (t) { return t.pace; }, show: function (t) { return f1(t.pace); }, dir: -1 },
    { key: "orb", label: "進攻籃板", get: function (t) { return t.orb; }, show: function (t) { return f1(t.orb); }, dir: -1 },
    { key: "drb", label: "防守籃板", get: function (t) { return t.drb; }, show: function (t) { return f1(t.drb); }, dir: -1 },
    { key: "ast", label: "助攻", get: function (t) { return t.ast; }, show: function (t) { return f1(t.ast); }, dir: -1 },
    { key: "blk", label: "阻攻", get: function (t) { return t.blk; }, show: function (t) { return f1(t.blk); }, dir: -1 },
    { key: "tpa", label: "三分出手", get: function (t) { return t.tpa; }, show: function (t) { return f1(t.tpa); }, dir: -1 },
    { key: "tpp", label: "三分%", get: function (t) { return t.tpp; }, show: function (t) { return f1(t.tpp); }, dir: -1 },
    { key: "tov", label: "失誤", get: function (t) { return t.tov; }, show: function (t) { return f1(t.tov); }, dir: 1 }
  ];

  function renderStandings() {
    $("st-east").setAttribute("aria-pressed", stConf === "E" ? "true" : "false");
    $("st-west").setAttribute("aria-pressed", stConf === "W" ? "true" : "false");
    $("st-all").setAttribute("aria-pressed", stConf === "A" ? "true" : "false");
    $("st-table").className = "st-table" + (stConf === "A" ? " st-league" : "");
    $("st-hint").hidden = stConf !== "A";
    if (stConf === "A") { renderLeague(); return; }
    $("st-head").innerHTML = "<tr><th>#</th><th>球隊</th><th>勝</th><th>敗</th><th>勝差</th><th>近況</th></tr>";
    var list = confKeys(stConf).map(function (k) { return T[k]; });
    var lead = list[0];
    $("st-body").innerHTML = list.map(function (t, i) {
      var gb = ((lead.w - t.w) + (t.l - lead.l)) / 2;
      var run = t.streak > 0 ? '<span class="st-w">W' + t.streak + "</span>" : t.lstreak > 0 ? '<span class="st-l">L' + t.lstreak + "</span>" : "—";
      return "<tr" + (i === 5 || i === 9 ? ' class="st-cut"' : i >= 10 ? ' class="st-out"' : "") + "><td>" + (i + 1) + "</td>" +
        '<td><div class="st-team">' + miniBadge(t) + "<span>" + t.zh + "</span></div></td>" +
        "<td>" + t.w + "</td><td>" + t.l + "</td><td>" + (i === 0 ? "—" : String(gb)) + "</td><td>" + run + "</td></tr>";
    }).join("");
  }

  function renderLeague() {
    var col = ST_COLS.filter(function (c) { return c.key === stSort.key; })[0] || ST_COLS[0];
    var tie = function (a, b) { return b.w - a.w || a.zh.localeCompare(b.zh, "zh-Hant"); };
    var list = Object.keys(T).map(function (k) { return T[k]; }).sort(function (a, b) {
      var x = col.get(a), y = col.get(b);
      if (x == null || y == null) return x == null && y == null ? tie(a, b) : x == null ? 1 : -1;  // 沒有數字的隊排最後
      return (x - y) * stSort.dir || tie(a, b);
    });
    $("st-head").innerHTML = "<tr><th>球隊</th>" + ST_COLS.map(function (c) {
      var on = c.key === stSort.key;
      return '<th class="st-sort' + (on ? " on" : "") + '" data-sort="' + c.key + '" aria-sort="' + (on ? (stSort.dir < 0 ? "descending" : "ascending") : "none") + '">' +
        c.label + (on ? (stSort.dir < 0 ? " ▼" : " ▲") : "") + "</th>";
    }).join("") + "</tr>";
    $("st-body").innerHTML = list.map(function (t, i) {
      return '<tr><td><div class="st-team"><span class="st-rk">' + (i + 1) + "</span>" + miniBadge(t) + "<span>" + t.zh + "</span></div></td>" +
        ST_COLS.map(function (c) { var v = c.get(t); return "<td>" + (v == null ? "—" : c.show(t)) + "</td>"; }).join("") + "</tr>";
    }).join("");
  }

  // ---------- 首頁傷病名單：東區 / 西區，每隊一列（排名順序），點隊伍展開那隊的傷病 ----------
  var injConf = "E";
  var injHomeToken = 0;  // 很快連點東西區時，只畫最後一次的結果

  function renderInjHome() {
    $("inj-east").setAttribute("aria-pressed", injConf === "E" ? "true" : "false");
    $("inj-west").setAttribute("aria-pressed", injConf === "W" ? "true" : "false");
    var box = $("inj-teams");
    var token = ++injHomeToken;
    box.innerHTML = '<p class="odds-msg">載入中…</p>';
    fetchInjuries().then(function (res) {
      if (token !== injHomeToken) return;
      box.innerHTML = confKeys(injConf).map(function (k) {
        var list = injSorted(res.by[k]);
        var out = list.filter(function (x) { return x.status === "Out"; }).length;
        var dtd = list.filter(function (x) { return x.status === "Day-To-Day"; }).length;
        var cnt = list.length
          ? (out ? '<span class="inj-st out">缺陣 ' + out + "</span>" : "") + (dtd ? '<span class="inj-st dtd">觀察 ' + dtd + "</span>" : "") +
            (list.length - out - dtd ? '<span class="inj-st">其他 ' + (list.length - out - dtd) + "</span>" : "")
          : '<span class="inj-none">無</span>';
        return '<details class="inj-t"><summary><span class="st-team">' + miniBadge(T[k]) + "<span>" + T[k].zh + '</span></span><span class="inj-cnt">' + cnt + "</span></summary>" +
          (list.length ? '<ul class="inj-list">' + list.map(function (x) { return injRow(x); }).join("") + "</ul>" : '<p class="inj-none">目前沒有傷病名單</p>') + "</details>";
      }).join("");
      var hh = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(11, 16);
      $("inj-home-note").innerHTML = "經 ESPN 取得，台灣時間 " + hh + " 更新<br>只列場均上場時間超過 5 分鐘的球員";
    }, function () {
      if (token !== injHomeToken) return;
      box.innerHTML = '<p class="odds-msg">傷病名單暫時抓不到，稍後重新整理再試。</p>';
      $("inj-home-note").textContent = "";
    });
  }

  // ---------- 準確率：已完賽、有賽前數據的比賽，賽前預測（大比分）猜得準不準 ----------
  // 三季回測（2023-24 ~ 2025-26，3643 場）的對照數字：現行方法（含傷病扣分，傷病用「事後誰沒上場」代替，偏樂觀）、
  // 新球隊評分（SRS＋上季當開季起點）、信心用上面的門檻（3.5 / 8.0）：低 657/1171、中 763/1159、高 1083/1313、全部 2503/3643
  // （2023-24 的上季起點用 2022-23 整季）
  var BACKTEST = { all: "68.7%", low: "56.1%", mid: "65.8%", high: "82.5%" };
  function accuracyRows() {
    var rows = [];
    if (!MODEL || !SCHEDULE) return rows;
    SCHEDULE.games.forEach(function (g0) {
      var g = withLive(g0);  // ESPN 剛說打完、資料還沒更新的比賽也算
      var pi = g.s === "F" ? preGameInfo(g) : null;
      if (!pi) return;
      rows.push({ d: g.d, ok: pi.ok1, lvl: confidenceOf(pi.c.p1).key, bf: !!g.jb });  // bf = 傷病扣分是事後回補的
    });
    return rows;
  }

  // 警語（頁尾、準確率頁、對戰頁共用）：「⚠️ 別拿預測比分去賭分數：單隊平均誤差 9.5 分」。分成兩段、每段不斷行（nb），手機上只會在兩段之間換行，不會把一句話從中間切開
  function warnHtml(mae) {
    return '<span class="nb nb1">⚠️ 別拿預測比分去賭分數' + (mae == null ? "" : "：") + "</span>" +
      (mae == null ? "" : '<wbr><span class="nb">單隊平均誤差 ' + mae.toFixed(1) + " 分</span>");
  }
  // 單隊平均誤差：本季已完賽、有賽前數據的比賽，賽前預測的客隊、主隊比分和實際比分差的絕對值，每隊算一次取平均；沒有比賽回傳 null
  function teamScoreMae() {
    if (!MODEL || !SCHEDULE) return null;
    var sum = 0, n = 0;
    SCHEDULE.games.forEach(function (g0) {
      var g = withLive(g0), pi = g.s === "F" && g.as != null ? preGameInfo(g) : null;
      if (!pi) return;
      sum += Math.abs(pi.c.p1.away - g.as) + Math.abs(pi.c.p1.home - g.hs);
      n += 2;
    });
    return n ? sum / n : null;
  }

  function pct(a, b) { return b ? (a * 100 / b).toFixed(1) + "%" : "—"; }
  // 「31 / 57」用不斷行空格接起來，窄螢幕才不會把一組數字拆成兩行
  function frac(a, b) { return a + "\u00a0/\u00a0" + b; }

  // 傷病扣分是事後回補的場次（用「事後誰沒上場」補算，不是真的賽前預測）：寫出有幾場，並另外算不含它們的成績
  function retroNote(rows) {
    var real = rows.filter(function (r) { return !r.bf; });
    if (real.length === rows.length) return "";
    var ok = real.filter(function (r) { return r.ok; }).length;
    return "<br>其中 " + (rows.length - real.length) + " 場的傷病扣分是事後回補<br>不含這些場次 " + frac(ok, real.length) + "（" + pct(ok, real.length) + "）";
  }

  // 🚨 有機會倒打的勝率：受讓隊直接贏球才算成功。
  // 三季回測（2023-24 ~ 2025-26）= 策略一或策略二符合的場次，兩個都符合只算一次（核對方式見 dog_rule.py）。
  // 規則是看過這三季才定的（樣本內），所以另外算定案之後的成績
  function upsetRecord() {  // 本季：已完賽、卡片上有 🚨 的比賽（用收盤讓分 g.sp 判斷）-> { win, n, oosWin, oosN }
    var r = { win: 0, n: 0, oosWin: 0, oosN: 0 };
    if (!SCHEDULE) return r;
    SCHEDULE.games.forEach(function (g0) {
      var g = withLive(g0);  // ESPN 剛說打完、資料還沒更新的比賽也算
      var side = g.s === "F" && g.as != null ? upsetSide(g, g.sp) : null;
      if (!side) return;
      var won = side === "h" ? g.hs > g.as : g.as > g.hs;
      r.n++;
      if (won) r.win++;
      if (g.d >= UPSET.oos) {
        r.oosN++;
        if (won) r.oosWin++;
      }
    });
    return r;
  }

  function renderStats() {
    var rows = accuracyRows();
    var box = $("stats-page");
    if (!rows.length) { box.innerHTML = '<div class="card"><p class="odds-msg">還沒有已完賽的預測可以統計。</p></div>'; return; }
    var right = rows.filter(function (r) { return r.ok; }).length;
    var days = {}, order = [];
    rows.forEach(function (r) { if (!days[r.d]) { days[r.d] = [0, 0]; order.push(r.d); } days[r.d][1]++; if (r.ok) days[r.d][0]++; });
    order.sort();

    var html = '<div class="card acc-big"><div class="acc-label">賽前預測猜對勝負</div>' +
      '<div class="acc-num">' + frac(right, rows.length) + "<small>" + pct(right, rows.length) + "</small></div>" +
      '<p class="acc-note">三季回測 ' + BACKTEST.all + "（" + frac(2503, 3643) + "）<br>台灣 " + Number(order[0].slice(5, 7)) + "/" + Number(order[0].slice(8)) + "起，統計 " + rows.length + " 場" + retroNote(rows) + "</p></div>";

    // 每天的明細會越來越長（每個比賽日一列）：整塊預設收起來；點開後再依月份分組，過去的月份只剩一列小計，這個月才展開。
    // data-fold = 開著比賽中每 30 秒重畫時，記住你開了哪幾個
    var fold = function (id, def) { return ' data-fold="' + id + '"' + ((id in foldOpen ? foldOpen[id] : def) ? " open" : ""); };
    var months = [], thisMonth = todayTW().slice(0, 7);
    order.forEach(function (d) { if (months.indexOf(d.slice(0, 7)) < 0) months.push(d.slice(0, 7)); });
    html += '<details class="card acc-details"' + fold("acc-days", false) + "><summary>每天（" + order.length + " 個比賽日）</summary>" +
      months.map(function (m) {
        var ds = order.filter(function (d) { return d.slice(0, 7) === m; }), ok = 0, n = 0;
        ds.forEach(function (d) { ok += days[d][0]; n += days[d][1]; });
        return '<details class="acc-month"' + fold("acc-" + m, m === thisMonth) + "><summary><span>" + Number(m.slice(5)) + " 月（" + ds.length + " 天）</span><span>" + frac(ok, n) + "</span><span>" + pct(ok, n) + "</span></summary>" +
          '<table class="acc-table"><thead><tr><th>日期（台灣）</th><th>猜對</th><th>準確率</th></tr></thead><tbody>' +
          ds.map(function (d) { return "<tr><td>" + fmtDate(d) + "</td><td>" + frac(days[d][0], days[d][1]) + "</td><td>" + pct(days[d][0], days[d][1]) + "</td></tr>"; }).join("") +
          "</tbody></table></details>";
      }).join("") +
      '<table class="acc-table acc-total"><tfoot><tr><td>合計</td><td>' + frac(right, rows.length) + "</td><td>" + pct(right, rows.length) + "</td></tr></tfoot></table></details>";

    html += '<div class="card"><h2>依信心</h2><table class="acc-table"><thead><tr><th>信心</th><th>猜對</th><th>準確率</th><th>三季回測</th></tr></thead><tbody>' +
      [["low", "低信心"], ["mid", "中信心"], ["high", "高信心"]].map(function (x) {
        var sub = rows.filter(function (r) { return r.lvl === x[0]; });
        var ok = sub.filter(function (r) { return r.ok; }).length;
        return '<tr><td><span class="conf conf-' + x[0] + '">' + x[1] + "</span></td><td>" + frac(ok, sub.length) + "</td><td>" + pct(ok, sub.length) +
          '</td><td class="muted">' + BACKTEST[x[0]] + "</td></tr>";
      }).join("") + "</tbody></table></div>";

    var up = upsetRecord();
    html += '<div class="card acc-big"><div class="acc-label">' + iconTitle("🚨", "有機會倒打勝率") + "</div>" +
      '<div class="acc-num">' + frac(up.win, up.n) + "<small>" + pct(up.win, up.n) + "</small></div>" +
      '<p class="acc-note">三季回測 ' + pct(UPSET.win, UPSET.n) + "（" + frac(UPSET.win, UPSET.n) + "）<br>定規則時看過這三季（樣本內）<br>定案後（台灣 " + md(UPSET.oos) + " 起）" +
      frac(up.oosWin, up.oosN) + "<br>受讓隊直接贏球才算</p></div>";

    // 警語（2026-11-22 使用者拿掉「各個玩法準確率」那張表，改成這句）：預測分數對盤口的命中率三季回測都在 50% 上下，別拿來賭
    var mae = teamScoreMae();
    html += '<div class="card acc-warn">' + warnHtml(mae) + "</div>";

    box.innerHTML = html;
  }

  function updateBack() {
    $("back").hidden = !fromDate;
    if (fromDate) {
      $("back-link").textContent = "← 回到 " + fmtDate(fromDate) + "賽程";
      $("back-link").href = hashOf({ tab: "schedule", date: fromDate });
    }
    updateGameNav();
  }

  // ---------- 同一天的比賽之間切換（從賽程點進來才有）：上一場 / 下一場，順序和賽程列表一樣 ----------
  var dayList = [];   // 那天能點的比賽
  var dayIdx = -1;    // 目前這場在 dayList 的位置

  function updateGameNav() {
    dayList = [];
    dayIdx = -1;
    if (fromDate && gamesByDate[fromDate]) {
      dayList = gamesByDate[fromDate].map(withLive).filter(function (g) { return isClickable(g, fromDate); });
      var a = T[awaySel.value].abbr;
      var h = T[homeSel.value].abbr;
      for (var i = 0; i < dayList.length; i++) if (dayList[i].a === a && dayList[i].h === h) dayIdx = i;
    }
    var nav = $("gamenav");
    nav.hidden = dayIdx < 0 || dayList.length < 2;
    if (!nav.hidden) {
      $("game-pos").textContent = "第 " + (dayIdx + 1) + " / " + dayList.length + " 場";
      $("game-prev").disabled = dayIdx === 0;
      $("game-next").disabled = dayIdx === dayList.length - 1;
    }
  }

  function goGame(delta) {
    var g = dayList[dayIdx + delta];
    if (!g) return;
    // 用取代而不是新增瀏覽紀錄：瀏覽器的「上一頁」還是回到賽程，不會一場一場倒退
    history.replaceState(null, "", gameHash(g, fromDate));
    applyHash();
  }

  // 依網址決定要顯示哪一層、哪一場
  function applyHash() {
    var p = readHash();
    if (hasUpcoming() && (p.get("tab") === "home" || p.get("tab") === "vote" || (!p.get("tab") && !p.get("away") && !p.get("home")))) {  // 舊的「投票專區」網址（#tab=vote）也導回首頁
      showTab("home");
      renderHome();
      startFinalsPoll(function () { if (!$("view-home").hidden) drawHomeStats(); });
      return;
    }
    if (hasUpcoming() && p.get("tab") === "stats") {
      showTab("stats");
      renderStats();
      startFinalsPoll(function () { if (!$("view-stats").hidden) renderStats(); });
      return;
    }
    if (hasUpcoming() && p.get("tab") === "schedule") {
      showTab("schedule");
      renderSchedule(clampDate(p.get("date") || nextGameDate(todayTW()) || lastDate));
      return;
    }
    var ak = ABBR[p.get("away")];
    var hk = ABBR[p.get("home")];
    if (ak && hk && ak !== hk) {
      awaySel.value = ak;
      homeSel.value = hk;
    }
    neutral = p.get("neutral") === "1";
    finalGame = p.get("pre") === "1" && ak && hk ? findFinal(p.get("away"), p.get("home"), p.get("date")) : null;  // 只有真的是那天已完賽的比賽才算
    pregame = !!finalGame;
    fromDate = hasUpcoming() && isDate(p.get("date")) ? p.get("date") : null;
    updateBack();
    showTab("matchup");
    render();
  }

  // 使用者自己換球隊：這就不是賽程裡的那一場了
  function onPick() {
    neutral = false;
    pregame = false;
    finalGame = null;
    fromDate = null;
    updateBack();
    replaceHash({ tab: "matchup", away: T[awaySel.value].abbr, home: T[homeSel.value].abbr });
    render();
  }

  awaySel.addEventListener("change", onPick);
  homeSel.addEventListener("change", onPick);
  $("swap").addEventListener("click", function () {
    var tmp = awaySel.value;
    awaySel.value = homeSel.value;
    homeSel.value = tmp;
    onPick();
  });

  // 使用者切換淺色/深色模式時，隊色要跟著重新調整
  // 主題選擇（白色 / 卡其 / 深色 / 黑色）的按鈕、記憶、亮起都在 index.html 的 script 裡處理；這裡只負責換色之後重畫
  var onTheme = function () { render(); };  // 隊色要跟著新的底色重算
  window.addEventListener("nba-theme", onTheme);
  var darkMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  if (darkMq) {  // 沒選過主題、系統深淺色切換時，隊色也要跟著重新調整
    var onSys = function () { if (window.nbaMarkTheme) window.nbaMarkTheme(); onTheme(); };
    if (darkMq.addEventListener) darkMq.addEventListener("change", onSys);
    else if (darkMq.addListener) darkMq.addListener(onSys);
  }

  // 分頁與賽程控制（沒有賽程、或賽程都已過去就不顯示分頁）
  if (hasUpcoming()) {
    $("tabs").hidden = false;
    $("date-input").min = minDate();
    $("date-input").max = lastDate;
    $("tab-matchup").addEventListener("click", function () {
      location.hash = hashOf({ tab: "matchup", away: T[awaySel.value].abbr, home: T[homeSel.value].abbr });
    });
    $("tab-schedule").addEventListener("click", function () {
      location.hash = hashOf({ tab: "schedule", date: curDate || nextGameDate(todayTW()) || lastDate });
    });
    $("tab-home").addEventListener("click", function () { location.hash = hashOf({ tab: "home" }); });
    // 留言卡片（比賽頁）：輸入框的字數、送出（卡片內容是 JS 畫的，事件掛在卡片上）
    ["comment-card", "talk-card"].forEach(function (id) {  // 比賽頁的留言卡、首頁的交流區用同一套
      $(id).addEventListener("input", function (e) {
        if (e.target.classList && e.target.classList.contains("cm-input")) e.target.closest("form").querySelector(".cm-count").textContent = e.target.value.length + " / " + COMMENT_MAX;
      });
      $(id).addEventListener("submit", function (e) { e.preventDefault(); sendComment(e.target); });
    });
    // 本季輪替陣容球員卡片：點客隊 / 主隊按鈕切換要看哪一隊（已完賽頁的「本場得分前三球員」沒有按鈕）
    $("players-card").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-pl]") : null;
      if (!b || !playersCtx) return;
      playersSide = b.getAttribute("data-pl") === "h" ? "h" : "a";
      drawPlayers();
    });
    // 最近五場戰績卡片：點 A / B 隊按鈕切換要看哪一隊（卡片內容是 JS 畫的，事件掛在卡片上）
    $("recent-card").addEventListener("click", function (e) {
      var opt = e.target.closest && e.target.closest("[data-rn], [data-rv]");
      if (opt && recentCtx) {  // 選看幾場 / 全部或同主客場
        if (opt.hasAttribute("data-rn")) { recentN = Number(opt.getAttribute("data-rn")); try { localStorage.setItem("nba-recent-n", recentN); } catch (err) { /* 存不了就算了 */ } }
        else { recentVenue = opt.getAttribute("data-rv") === "same" ? "same" : "all"; try { localStorage.setItem("nba-recent-venue", recentVenue); } catch (err) { /* 同上 */ } }
        drawRecent();
        return;
      }
      var b = e.target.closest ? e.target.closest("[data-rc]") : null;
      if (!b || !recentCtx) return;
      recentSide = b.getAttribute("data-rc") === "h" ? "h" : "a";
      drawRecent();
    });
    $("st-east").addEventListener("click", function () { stConf = "E"; renderStandings(); });
    $("st-west").addEventListener("click", function () { stConf = "W"; renderStandings(); });
    $("st-all").addEventListener("click", function () { stConf = "A"; renderStandings(); });
    $("st-head").addEventListener("click", function (e) {  // 全聯盟表：點欄位標題排序，再點同一欄就反過來
      var th = e.target.closest ? e.target.closest("[data-sort]") : null;
      if (!th) return;
      var key = th.getAttribute("data-sort"), c = ST_COLS.filter(function (x) { return x.key === key; })[0];
      stSort = key === stSort.key ? { key: key, dir: -stSort.dir } : { key: key, dir: c.dir };
      renderStandings();
    });
    $("inj-home").addEventListener("toggle", function () { if (this.open) renderInjHome(); });  // 點開才去 ESPN 抓傷病
    $("inj-east").addEventListener("click", function () { injConf = "E"; renderInjHome(); });
    $("inj-west").addEventListener("click", function () { injConf = "W"; renderInjHome(); });
    $("tab-stats").addEventListener("click", function () { location.hash = hashOf({ tab: "stats" }); });
    // 點頁面最上面的標題也能回首頁
    var title = $("page-title");
    title.style.cursor = "pointer";
    title.addEventListener("click", function () { location.hash = hashOf({ tab: "home" }); });
    $("date-input").addEventListener("change", function () { goDate($("date-input").value); });
    $("date-prev").addEventListener("click", function () { var d = prevMatchDay(curDate); if (d) goDate(d); });
    $("date-next").addEventListener("click", function () { var d = nextMatchDay(curDate); if (d) goDate(d); });
    $("date-today").addEventListener("click", function () { goDate(todayTW()); });
  }
  // 切換場次：按鈕、鍵盤左右鍵、手機左右滑動（沒有「上一場／下一場」時都不作用）
  $("game-prev").addEventListener("click", function () { goGame(-1); });
  $("game-next").addEventListener("click", function () { goGame(1); });
  var typing = function (el) { return !!el && /^(SELECT|INPUT|TEXTAREA)$/.test(el.tagName); };  // 這些元素自己會用方向鍵
  var interactive = function (el) { return !!el && /^(SELECT|INPUT|TEXTAREA|BUTTON|A)$/.test(el.tagName); };
  document.addEventListener("keydown", function (e) {
    if ($("gamenav").hidden || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || typing(e.target)) return;
    if (e.key === "ArrowLeft") goGame(-1);
    else if (e.key === "ArrowRight") goGame(1);
  });
  var touch = null;
  $("view-matchup").addEventListener("touchstart", function (e) {
    touch = e.touches.length === 1 && !interactive(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  $("view-matchup").addEventListener("touchend", function (e) {
    if (!touch || $("gamenav").hidden) return;
    var dx = e.changedTouches[0].clientX - touch.x;
    var dy = e.changedTouches[0].clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) goGame(dx < 0 ? 1 : -1);  // 往左滑 = 下一場
  }, { passive: true });

  window.addEventListener("hashchange", applyHash);

  if (location.hash || hasUpcoming()) {  // 沒有網址參數時，有賽程就從首頁開始
    applyHash();
  } else {
    showTab("matchup");
    render();
  }
})();
