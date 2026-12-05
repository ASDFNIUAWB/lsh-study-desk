(function(){
var KEY = "desk_v2";
var S = load();
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ return {}; } }
S.start = S.start || null; S.done = S.done || {}; S.quiz = S.quiz || {}; S.notes = S.notes || []; S.fav = S.fav || {}; S.learned = S.learned || {}; S.name = S.name || "赖书航";
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function pad(n){ return n < 10 ? "0" + n : "" + n; }
function todayStr(){ var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate()); }
if (!S.start) { S.start = todayStr(); save(); }
function dayNo(){
  var a = new Date(S.start + "T00:00:00"), b = new Date(todayStr() + "T00:00:00");
  var n = Math.floor((b - a) / 86400000) + 1;
  if (isNaN(n)) n = 1;
  return Math.min(30, Math.max(1, n));
}
function doneCount(){ var c = 0; for (var k in S.done) if (S.done[k]) c++; return c; }
function hoursDone(){ return Math.round(doneCount() * 2 * 10) / 10; }
function streak(){
  var n = dayNo(), c = 0;
  for (var i = n; i >= 1; i--) { if (S.done[i]) c++; else break; }
  return c;
}
function toast(msg){
  var t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.className = "on";
  clearTimeout(t._h); t._h = setTimeout(function(){ t.className = ""; }, 1600);
}
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function bar(n, t){ var f = Math.round(n / t * 20), s = ""; for (var i = 0; i < 20; i++) s += i < f ? "█" : "░"; return s; }

var PAGES = {};
DESK.nav.forEach(function(x){ PAGES[x[2]] = { t: x[0], f: x[1] }; });
var CUR = document.body.getAttribute("data-page") || "index";

function shell(){
  var nav = DESK.nav.map(function(x){
    return "<a href=\"" + x[1] + "\" class=\"" + (x[2] === CUR ? "on" : "") + "\"><span class=\"i\">▸</span>" + x[0] + "</a>";
  }).join("");
  var sb = "<aside class=\"sb\" id=\"sb\">" +
    "<div class=\"brand\"><b>study://desk</b><div class=\"p\">抖音电商运营 · 从零到学成</div></div>" +
    "<nav>" + nav + "</nav>" +
    "<div class=\"foot\"><div>" + esc(S.name) + " · 只读权限</div><div>v2.0 · 60h / 30d</div></div>" +
    "</aside>";
  var crumb = "<div class=\"crumb\">study://desk / <b>" + (PAGES[CUR] ? PAGES[CUR].t : "页面") + "</b></div>";
  var top = "<div class=\"top\">" +
    "<button class=\"menu-btn\" id=\"mb\">≡</button>" + crumb +
    "<div class=\"sp\"></div>" +
    "<div class=\"kbd\" id=\"palBtn\">Ctrl K · 搜索</div>" +
    "<div class=\"clock\" id=\"clk\">--:--</div>" +
    "</div>";
  document.body.insertAdjacentHTML("afterbegin", sb + top);
  var tb = DESK.nav.slice(0, 4).map(function(x){
    return "<div class=\"w" + (x[2] === CUR ? " on" : "") + "\">" + x[0] + "</div>";
  }).join("");
  document.body.insertAdjacentHTML("beforeend", "<div class=\"tmux\">" + tb + "<div class=\"sp\"></div><div class=\"r\">\"lead@desk\"</div><div class=\"r\" id=\"tclk\">--:--:--</div></div>");
  $("#mb").onclick = function(){ $("#sb").classList.toggle("open"); };
  $("#palBtn").onclick = palette;
  setInterval(function(){
    var d = new Date(), t = pad(d.getHours()) + ":" + pad(d.getMinutes());
    if ($("#clk")) $("#clk").textContent = t;
    if ($("#tclk")) $("#tclk").textContent = t + ":" + pad(d.getSeconds());
  }, 1000);
  document.addEventListener("keydown", function(e){
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette(); }
  });
}

function palette(){
  var p = $("#palette");
  if (!p) {
    p = document.createElement("div"); p.id = "palette"; p.className = "palette";
    p.innerHTML = "<div class=\"box\"><input id=\"pin\" placeholder=\"搜索页面 / 课程 / 术语…\"><div class=\"res\" id=\"pres\"></div></div>";
    document.body.appendChild(p);
    p.addEventListener("click", function(e){ if (e.target === p) p.className = "palette"; });
    $("#pin").addEventListener("input", function(){ fillPalette(this.value); });
    $("#pin").addEventListener("keydown", function(e){
      if (e.key === "Escape") p.className = "palette";
      if (e.key === "Enter") { var f = $(".res a.sel"); if (f) location.href = f.getAttribute("href"); }
    });
  }
  p.className = "palette on";
  $("#pin").value = ""; fillPalette(""); $("#pin").focus();
}
function fillPalette(q){
  q = (q || "").toLowerCase();
  var rows = [];
  DESK.nav.forEach(function(x){ rows.push([x[0] + " · 页面", x[1], "page"]); });
  (DESK.courses || []).forEach(function(c){ if (q && (c[1].toLowerCase().indexOf(q) >= 0 || c[0].toLowerCase().indexOf(q) >= 0)) rows.push([c[0] + " " + c[1], c[3], "course"]); });
  (DESK.glossary || []).forEach(function(g){ if (q && g[0].toLowerCase().indexOf(q) >= 0) rows.push([g[0] + " · " + g[2], "glossary.html?q=" + encodeURIComponent(g[0]), "term"]); });
  var out = rows.slice(0, 40).map(function(r){ return "<a href=\"" + r[1] + "\">" + esc(r[0]) + "</a>"; }).join("");
  $("#pres").innerHTML = out || "<a>没有结果</a>";
  var first = $("#pres a"); if (first) first.className = "sel";
}

window.DESK_APP = {
  S: S, save: save, $: $, $$: $$, pad: pad, dayNo: dayNo, todayStr: todayStr,
  doneCount: doneCount, hoursDone: hoursDone, streak: streak, bar: bar, toast: toast, esc: esc,
  shell: shell
};
})();

(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, $$ = A.$$, pad = A.pad, esc = A.esc;
function modal(html){
  var m = $("#modal");
  if (!m) { m = document.createElement("div"); m.id = "modal"; m.className = "mask"; document.body.appendChild(m);
    m.addEventListener("click", function(e){ if (e.target === m) m.className = "mask"; }); }
  m.innerHTML = "<div class=\"dlg\"><span class=\"x\" id=\"mx\">✕ close</span>" + html + "</div>";
  m.className = "mask on";
  $("#mx").onclick = function(){ m.className = "mask"; };
}

function ring(p){
  var C = 2 * Math.PI * 52, off = C * (1 - p);
  return "<svg class=\"ring\" viewBox=\"0 0 120 120\">" +
    "<circle cx=\"60\" cy=\"60\" r=\"52\" fill=\"none\" stroke=\"#2b3a4d\" stroke-width=\"8\"/>" +
    "<circle cx=\"60\" cy=\"60\" r=\"52\" fill=\"none\" stroke=\"#4af626\" stroke-width=\"8\" stroke-linecap=\"butt\" stroke-dasharray=\"" + C.toFixed(1) + "\" stroke-dashoffset=\"" + off.toFixed(1) + "\" transform=\"rotate(-90 60 60)\"/>" +
    "<text x=\"60\" y=\"58\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"700\">" + Math.round(p*100) + "%</text>" +
    "<text x=\"60\" y=\"76\" text-anchor=\"middle\" font-size=\"9\" fill=\"#6272a4\">30 DAYS</text></svg>";
}

function renderIndex(){
  var d = A.dayNo(), p = DESK.plan[d-1], dc = A.doneCount(), today = !!S.done[d];
  var left = 30 - dc;
  var heat = "";
  for (var i = 1; i <= 30; i++) {
    var cls = S.done[i] ? "done" : ""; if (i === d) cls += " today";
    heat += "<i class=\"" + cls + "\" title=\"D" + i + "\" data-day=\"" + i + "\">" + i + "</i>";
  }
  var q = DESK.glossary[(d * 7) % DESK.glossary.length];
  var recent = S.notes.slice(-3).reverse();
  var recentHtml = recent.length ? recent.map(function(n){
    return "<div class=\"item\"><div class=\"t\">" + esc(n.fact).slice(0,60) + "</div><div class=\"m\">" + n.d + " · " + esc(n.act).slice(0,40) + "</div></div>";
  }).join("") : "<div class=\"mono-note\">还没有笔记，去「笔记与复盘」写第一条</div>";
  $("#main").innerHTML =
  "<h1>今日 <span class=\"cy\">D" + pad(d) + "</span> <span class=\"muted\" style=\"font-size:14px\">/ 30</span></h1>" +
  "<div class=\"lead\">" + esc(S.name) + " · 60 小时 · 六级阶梯 · 起点 " + S.start + "</div>" +
  "<div class=\"grid g4\">" +
    "<div class=\"stat\"><div class=\"n\">" + dc + "</div><div class=\"l\">done days</div><div class=\"s\">" + left + " 天待完成</div></div>" +
    "<div class=\"stat\"><div class=\"n\">" + A.hoursDone() + "h</div><div class=\"l\">study hours</div><div class=\"s\">目标 60h</div></div>" +
    "<div class=\"stat\"><div class=\"n\">" + A.streak() + "</div><div class=\"l\">streak</div><div class=\"s\">连续打卡</div></div>" +
    "<div class=\"stat\"><div class=\"n\">" + Object.keys(S.quiz).length + "</div><div class=\"l\">quiz passed</div><div class=\"s\">自测题</div></div>" +
  "</div>" +
  "<div class=\"grid g2\" style=\"margin-top:14px\">" +
    "<div class=\"card\"><div class=\"h\">today task</div>" +
      "<div class=\"kv\"><span class=\"k\">day</span><span class=\"cy\">D" + pad(d) + " / 30</span></div>" +
      "<div class=\"kv\"><span class=\"k\">topic</span><span>" + p[2] + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">watch</span><span class=\"muted\">" + p[3] + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">output</span><span>" + p[4] + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">accept</span><span class=\"am\">" + p[5] + "</span></div>" +
      "<div class=\"row\" style=\"margin-top:12px\">" +
        "<button class=\"btn" + (today ? "" : "") + "\" id=\"btnDone\">" + (today ? "✓ 已完成（点击撤销）" : "[ ] 标记今天完成") + "</button>" +
        "<a class=\"btn ghost\" href=\"plan.html\" style=\"border-bottom:1px solid var(--dim)\">查看 30 天表</a>" +
      "</div></div>" +
    "<div class=\"card\"><div class=\"h\">progress</div>" +
      "<div class=\"row\" style=\"gap:18px;align-items:center\">" + ring(dc/30) +
      "<div style=\"flex:1\"><div class=\"bar\">" + A.bar(dc, 30) + "</div>" +
      "<div class=\"kv\" style=\"margin-top:10px\"><span class=\"k\">完成率</span><span>" + Math.round(dc/30*100) + "%</span></div>" +
      "<div class=\"kv\"><span class=\"k\">剩余天数</span><span>" + left + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">每天投入</span><span>2h</span></div></div></div>" +
      "<div class=\"heat\" style=\"margin-top:14px\">" + heat + "</div>" +
    "</div>" +
  "</div>" +
  "<div class=\"card\" style=\"margin-top:14px\"><div class=\"h\">quick jump</div><div class=\"quick\">" +
    [["plan.html","30 天表","逐日勾选"],["ladder.html","六级阶梯","每级做到标准"],["courses.html","课程库","按级别筛选"],["quiz.html","自测",DESK.quiz.length + " 题"],["tools.html","计算器","GMV/ROI/GPM"],["glossary.html","术语库",DESK.glossary.length + " 条"]].map(function(x){
      return "<a href=\"" + x[0] + "\" style=\"border-bottom:1px solid var(--line)\"><div class=\"n\">▸ " + x[1] + "</div><div class=\"d\">" + x[2] + "</div></a>";
    }).join("") + "</div></div>" +
  "<div class=\"grid g2\" style=\"margin-top:14px\">" +
    "<div class=\"card\"><div class=\"h\">recent notes</div>" + recentHtml + "</div>" +
    "<div class=\"card\"><div class=\"h\">term of the day</div><h3>" + q[0] + "</h3><div class=\"mono-note\" style=\"margin-top:4px\">" + q[1] + "</div><p style=\"margin-top:8px;font-size:13px;color:#9fb0c8\">" + q[2] + "</p><div class=\"row\" style=\"margin-top:10px\"><a class=\"btn ghost\" href=\"glossary.html\" style=\"border-bottom:1px solid var(--dim)\">打开术语库</a></div></div>" +
  "</div>";
  $("#btnDone").onclick = function(){ if (S.done[d]) delete S.done[d]; else S.done[d] = true; A.save(); renderIndex(); A.toast(S.done[d] ? "D" + pad(d) + " 已完成" : "已撤销"); };
  $$("#main .heat i").forEach(function(c){
    c.onclick = function(){ var n = +c.getAttribute("data-day"); if (S.done[n]) delete S.done[n]; else S.done[n] = true; A.save(); renderIndex(); };
  });
}

function renderPlan(){
  var d = A.dayNo(), h = "";
  var groups = {1:"W1 · 机制与店铺",2:"W2 · 百应与千川",3:"W3 · 千川收口与云图",4:"W4 · 方案交付"};
  [1,2,3,4].forEach(function(w){
    var rows = DESK.plan.filter(function(p){ return (w === 1 && p[0] <= 6) || (w === 2 && (p[0] === 7 || p[0] === 8 || p[0] === 9)) || (w === 3 && p[0] >= 10 && p[0] <= 24) || (w === 4 && p[0] >= 25); });
    if (!rows.length) return;
    h += "<div class=\"card\" style=\"margin-bottom:14px\"><div class=\"h\">" + groups[w] + "</div>";
    rows.forEach(function(p){
      var on = !!S.done[p[0]];
      h += "<div class=\"item" + (on ? " done" : "") + (p[0] === d ? " today" : "") + "\" data-row=\"" + p[0] + "\" style=\"display:flex;gap:10px;align-items:flex-start;cursor:pointer\">" +
        "<button class=\"chk" + (on ? " on" : "") + "\" data-done=\"" + p[0] + "\">" + (on ? "✓" : "") + "</button>" +
        "<div style=\"flex:1\"><div class=\"t\">D" + pad(p[0]) + " · " + p[2] + "</div><div class=\"m\">" + p[3] + " → " + p[4] + "</div></div>" +
        "<span class=\"pill\">" + p[1] + "</span></div>";
    });
    h += "</div>";
  });
  $("#main").innerHTML = "<h1>30 天计划</h1><div class=\"lead\">点一行看当天详情；勾选会自动保存到本机。</div>" + h;
  $$("#main [data-done]").forEach(function(b){
    b.onclick = function(e){ e.stopPropagation(); var n = +b.getAttribute("data-done"); if (S.done[n]) delete S.done[n]; else S.done[n] = true; A.save(); renderPlan(); };
  });
  $$("#main [data-row]").forEach(function(r){
    r.onclick = function(){ var n = +r.getAttribute("data-row"); var p = DESK.plan[n-1];
      modal("<div class=\"h\">day detail</div><h2>D" + pad(n) + " · " + p[2] + "</h2>" +
        "<div class=\"kv\"><span class=\"k\">级别</span><span>L" + p[1] + "</span></div>" +
        "<div class=\"kv\"><span class=\"k\">看什么</span><span>" + p[3] + "</span></div>" +
        "<div class=\"kv\"><span class=\"k\">产出</span><span>" + p[4] + "</span></div>" +
        "<div class=\"kv\"><span class=\"k\">验收</span><span class=\"am\">" + p[5] + "</span></div>");
    };
  });
}

function renderLadder(){
  $("#main").innerHTML = "<h1>六级阶梯</h1><div class=\"lead\">60 小时，五级能力 + 一次交付。每级都有「做到」的定义。</div>" +
    "<div class=\"grid g2\">" + DESK.levels.map(function(l, i){
      return "<div class=\"card\"><div class=\"row\" style=\"justify-content:space-between\"><h2>" + l.code + " · " + l.name + "</h2><span class=\"am\">" + l.hours + "h</span></div>" +
        "<div class=\"mono-note\" style=\"margin:6px 0 10px\">" + l.week + " · " + l.goal + "</div>" +
        "<div class=\"h\">做到</div><ul class=\"clean\"><li>" + l.can.join("</li><li>") + "</li></ul>" +
        "<div class=\"h\" style=\"margin-top:12px\">材料</div>" + l.mats.map(function(m){
          return "<div class=\"item\"><a href=\"" + m[1] + "\" target=\"_blank\" rel=\"noopener\">" + esc(m[0]) + "</a><span class=\"muted\"> · " + m[2] + "</span></div>";
        }).join("") +
        "<div class=\"row\" style=\"margin-top:10px\"><span class=\"pill\">产出：" + esc(l.out) + "</span></div>" +
        "<div class=\"row\" style=\"margin-top:8px\"><button class=\"btn ghost sm\" data-q=\"" + i + "\">看 " + l.qs.length + " 个硬问题</button></div></div>";
    }).join("") + "</div>";
  $$("#main [data-q]").forEach(function(b){
    b.onclick = function(){ var l = DESK.levels[+b.getAttribute("data-q")];
      modal("<div class=\"h\">" + l.code + " hard questions</div><h2>" + l.name + "</h2><ul class=\"clean\">" + l.qs.map(function(q){ return "<li>" + q + "</li>"; }).join("") + "</ul><p class=\"mono-note\" style=\"margin-top:10px\">常见误区：" + l.wrong + "</p>");
    };
  });
}

window.PAGE_RENDER = { index: renderIndex, plan: renderPlan, ladder: renderLadder };
})();

(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, $$ = A.$$, esc = A.esc;
var R = window.PAGE_RENDER;

R.courses = function(){
  var lv = "all", pf = "all", kw = "";
  function draw(){
    var rows = DESK.courses.filter(function(c){
      return (lv === "all" || c[0] === lv) && (pf === "all" || c[2] === pf) && (!kw || c[1].toLowerCase().indexOf(kw.toLowerCase()) >= 0);
    });
    $("#list").innerHTML = rows.map(function(c){
      var fav = !!S.fav[c[1]], learned = !!S.learned[c[1]];
      return "<tr><td><span class=\"tag cy\">" + c[0] + "</span></td>" +
        "<td><a href=\"" + c[3] + "\" target=\"_blank\" rel=\"noopener\">" + esc(c[1]) + "</a><div class=\"mono-note\">" + c[2] + " · " + c[5] + "</div></td>" +
        "<td class=\"muted\">" + c[4] + "</td>" +
        "<td><button class=\"chk" + (learned ? " on" : "") + "\" data-learn=\"" + esc(c[1]) + "\" title=\"已学\">" + (learned ? "✓" : "") + "</button> " +
        "<button class=\"btn sm\" data-fav=\"" + esc(c[1]) + "\">" + (fav ? "★" : "☆") + "</button></td></tr>";
    }).join("") || "<tr><td colspan=4 class=\"mono-note\">没有匹配的课程</td></tr>";
    $$("[data-fav]").forEach(function(b){ b.onclick = function(){ var k = b.getAttribute("data-fav"); if (S.fav[k]) delete S.fav[k]; else S.fav[k] = true; A.save(); draw(); }; });
    $$("[data-learn]").forEach(function(b){ b.onclick = function(){ var k = b.getAttribute("data-learn"); if (S.learned[k]) delete S.learned[k]; else S.learned[k] = true; A.save(); draw(); }; });
    $("#cnt").textContent = rows.length + " / " + DESK.courses.length;
  }
  $("#main").innerHTML = "<h1>课程库</h1><div class=\"lead\">全部是实测可点开的官方链接。勾选「已学」会记进度，收藏留在本机。</div>" +
    "<div class=\"card\"><div class=\"row\"><select class=\"inp\" id=\"flv\" style=\"width:120px\"><option value=\"all\">全部级别</option>" +
    ["L0","L1","L2","L3","L4","L5"].map(function(x){ return "<option>" + x + "</option>"; }).join("") + "</select>" +
    "<select class=\"inp\" id=\"fpf\" style=\"width:150px\"><option value=\"all\">全部来源</option><option>学习中心</option><option>巨量学</option></select>" +
    "<input class=\"inp\" id=\"fkw\" placeholder=\"搜课程名\" style=\"flex:1;min-width:160px\">" +
    "<span class=\"muted\" id=\"cnt\"></span></div>" +
    "<table class=\"t\" style=\"margin-top:12px\"><thead><tr><th>级</th><th>课程 / 文档</th><th>数据</th><th>状态</th></tr></thead><tbody id=\"list\"></tbody></table></div>" +
    "<div class=\"card\" style=\"margin-top:14px\"><div class=\"h\">收藏与已学</div><div id=\"favBox\"></div></div>";
  $("#flv").onchange = function(){ lv = this.value; draw(); };
  $("#fpf").onchange = function(){ pf = this.value; draw(); };
  $("#fkw").oninput = function(){ kw = this.value; draw(); };
  draw();
  var favs = DESK.courses.filter(function(c){ return S.fav[c[1]]; });
  $("#favBox").innerHTML = favs.length ? favs.map(function(c){ return "<div class=\"item\"><a href=\"" + c[3] + "\" target=\"_blank\">" + esc(c[1]) + "</a></div>"; }).join("") : "<div class=\"mono-note\">还没有收藏</div>";
};

R.glossary = function(){
  var cat = "all", kw = "";
  var cats = ["all"].concat(DESK.glossary.map(function(g){ return g[1]; }).filter(function(v, i, arr){ return arr.indexOf(v) === i; }));
  function draw(){
    var rows = DESK.glossary.filter(function(g){ return (cat === "all" || g[1] === cat) && (!kw || g[0].indexOf(kw) >= 0 || g[2].indexOf(kw) >= 0); });
    $("#glist").innerHTML = rows.map(function(g){
      return "<div class=\"item\"><div class=\"t\">" + esc(g[0]) + " <span class=\"tag\">" + g[1] + "</span></div><div class=\"m\">" + esc(g[2]) + "</div></div>";
    }).join("") || "<div class=\"mono-note\">没有匹配</div>";
    $("#gcnt").textContent = rows.length + " 条";
  }
  $("#main").innerHTML = "<h1>术语库</h1><div class=\"lead\">" + DESK.glossary.length + " 条，面试被问到时能张口就来。</div>" +
    "<div class=\"card\"><div class=\"row\"><input class=\"inp\" id=\"gkw\" placeholder=\"搜术语或解释\" style=\"flex:1;min-width:180px\"><span class=\"muted\" id=\"gcnt\"></span></div>" +
    "<div class=\"row\" style=\"margin-top:10px\">" + cats.map(function(c){ return "<button class=\"btn sm\" data-cat=\"" + c + "\">" + (c === "all" ? "全部" : c) + "</button>"; }).join(" ") + "</div></div>" +
    "<div class=\"card\" style=\"margin-top:14px\"><div id=\"glist\"></div></div>";
  $("#gkw").oninput = function(){ kw = this.value; draw(); };
  $$("[data-cat]").forEach(function(b){ b.onclick = function(){ cat = b.getAttribute("data-cat"); draw(); }; });
  var qs = new URLSearchParams(location.search).get("q"); if (qs) { kw = qs; $("#gkw").value = qs; }
  draw();
};

R.quiz = function(){
  var idx = 0, mode = "all", answered = {};
  var list = DESK.quiz.map(function(q, i){ return i; });
  function deck(){
    if (mode === "wrong") { var w = Object.keys(S.quiz).filter(function(k){ return S.quiz[k] === false; }).map(Number); list = w.length ? w : list; }
    else { list = DESK.quiz.map(function(q, i){ return i; }); }
    idx = 0; draw();
  }
  function draw(){
    var total = list.length, qi = list[idx];
    if (qi === undefined) { $("#qbox").innerHTML = "<div class=\"mono-note\">没有题目</div>"; return; }
    var q = DESK.quiz[qi];
    var correct = S.quiz[qi] === true;
    var chosen = answered[qi];
    var done = chosen !== undefined;
    $("#qbox").innerHTML = "<div class=\"row\" style=\"justify-content:space-between\"><div class=\"mono-note\">QUESTION " + (idx+1) + " / " + total + "</div><div class=\"mono-note\">已答对 " + Object.keys(S.quiz).filter(function(k){ return S.quiz[k] === true; }).length + " / " + DESK.quiz.length + "</div></div>" +
      "<h3 style=\"margin:10px 0 12px\">" + esc(q[0]) + "</h3>" +
      q[1].map(function(o, i){
        var cls = "opt";
        if (done) { if (i === q[2]) cls += " ok"; else if (i === chosen) cls += " bad"; }
        return "<button class=\"" + cls + "\" data-opt=\"" + i + "\">" + String.fromCharCode(65 + i) + ". " + esc(o) + "</button>";
      }).join("") +
      (done ? "<div class=\"q\" style=\"margin-top:10px\">" + (chosen === q[2] ? "✓ 正确。" : "✗ 正确答案是 " + String.fromCharCode(65 + q[2]) + "。") + " " + q[3] + "</div>" : "");
    $$("[data-opt]").forEach(function(b){
      b.onclick = function(){
        if (answered[qi] !== undefined) return;
        var pick = +b.getAttribute("data-opt");
        answered[qi] = pick;
        S.quiz[qi] = (pick === q[2]);
        A.save(); draw();
      };
    });
  }
  $("#main").innerHTML = "<h1>自测</h1><div class=\"lead\">" + DESK.quiz.length + " 题，覆盖 L0–L5。答错会自动进错题本。</div>" +
    "<div class=\"card\"><div class=\"row\"><button class=\"btn\" id=\"next\">下一题 →</button><button class=\"btn ghost\" id=\"wrong\">错题重做</button><button class=\"btn ghost\" id=\"all\">重新开始</button><span class=\"muted\" id=\"stat\"></span></div>" +
    "<div id=\"qbox\" style=\"margin-top:14px\"></div></div>";
  $("#next").onclick = function(){ if (idx + 1 < list.length) { idx++; draw(); } else A.toast("这一组做完了"); };
  $("#wrong").onclick = function(){ mode = "wrong"; answered = {}; deck(); };
  $("#all").onclick = function(){ mode = "all"; answered = {}; deck(); };
  deck();
};

window.PAGE_RENDER = R;
})();

(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, $$ = A.$$, esc = A.esc;
var R = window.PAGE_RENDER;

R.tools = function(){
  $("#main").innerHTML = "<h1>计算器</h1><div class=\"lead\">四个最常用的数：GMV 拆解、投放盈亏、千川预算、排品配比。</div>" +
  "<div class=\"grid g2\">" +
    "<div class=\"card\"><div class=\"h\">gmv 拆解</div>" +
      "<div class=\"row\"><input class=\"inp\" id=\"t_uv\" placeholder=\"观看/UV\" value=\"5000\"><input class=\"inp\" id=\"t_cvr\" placeholder=\"转化率 %\" value=\"1.2\"><input class=\"inp\" id=\"t_aov\" placeholder=\"客单价\" value=\"89\"></div>" +
      "<div id=\"t_gmv\" style=\"margin-top:12px\"></div></div>" +
    "<div class=\"card\"><div class=\"h\">投放盈亏</div>" +
      "<div class=\"row\"><input class=\"inp\" id=\"t_sp\" placeholder=\"消耗\" value=\"20000\"><input class=\"inp\" id=\"t_gm\" placeholder=\"成交额\" value=\"60000\"><input class=\"inp\" id=\"t_mg\" placeholder=\"毛利率 %\" value=\"45\"></div>" +
      "<div id=\"t_roi\" style=\"margin-top:12px\"></div></div>" +
    "<div class=\"card\"><div class=\"h\">千川预算</div>" +
      "<div class=\"row\"><input class=\"inp\" id=\"t_bu\" placeholder=\"日预算\" value=\"3000\"><input class=\"inp\" id=\"t_ro\" placeholder=\"目标ROI\" value=\"2.5\"><input class=\"inp\" id=\"t_ao\" placeholder=\"客单价\" value=\"89\"></div>" +
      "<div id=\"t_qc\" style=\"margin-top:12px\"></div></div>" +
    "<div class=\"card\"><div class=\"h\">排品配比</div>" +
      "<div class=\"row\"><input class=\"inp\" id=\"t_tg\" placeholder=\"目标GMV\" value=\"1000000\"></div>" +
      "<div id=\"t_pp\" style=\"margin-top:12px\"></div></div>" +
  "</div>";
  function num(id){ var v = parseFloat(($(id) || {}).value); return isNaN(v) ? 0 : v; }
  function calc(){
    var uv = num("#t_uv"), cvr = num("#t_cvr") / 100, aov = num("#t_aov");
    var gmv = uv * cvr * aov, uvV = uv ? gmv / uv : 0, gpm = uv ? gmv / uv * 1000 : 0;
    $("#t_gmv").innerHTML = "<div class=\"kv\"><span class=\"k\">GMV</span><span class=\"cy\">" + fmt(gmv) + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">UV 价值</span><span>" + uvV.toFixed(2) + " 元</span></div>" +
      "<div class=\"kv\"><span class=\"k\">GPM</span><span>" + gpm.toFixed(1) + " 元</span></div>" +
      "<div class=\"mono-note\" style=\"margin-top:6px\">GPM = GMV ÷ 观看数 × 1000</div>";
    var sp = num("#t_sp"), gm = num("#t_gm"), mg = num("#t_mg") / 100;
    var roi = sp ? gm / sp : 0, profit = gm * mg - sp, be = mg ? 1 / mg : 0;
    $("#t_roi").innerHTML = "<div class=\"kv\"><span class=\"k\">ROI</span><span class=\"" + (roi >= be ? "cy" : "am") + "\">" + roi.toFixed(2) + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">盈亏平衡 ROI</span><span>" + be.toFixed(2) + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">毛利（扣投放）</span><span class=\"" + (profit >= 0 ? "cy" : "am") + "\">" + fmt(profit) + "</span></div>" +
      "<div class=\"mono-note\" style=\"margin-top:6px\">" + (roi >= be ? "当前高于平衡线，可以放量" : "低于平衡线，先修承接再谈加预算") + "</div>";
    var bu = num("#t_bu"), ro = num("#t_ro"), ao = num("#t_ao");
    var need = bu * ro, ord = ao ? need / ao : 0, cpa = ord ? bu / ord : 0;
    $("#t_qc").innerHTML = "<div class=\"kv\"><span class=\"k\">需要成交额</span><span class=\"cy\">" + fmt(need) + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">需要单量</span><span>" + Math.ceil(ord) + " 单</span></div>" +
      "<div class=\"kv\"><span class=\"k\">可承受 CPA</span><span>" + cpa.toFixed(2) + " 元</span></div>";
    var tg = num("#t_tg");
    var lay = [["引流款", .15], ["福利款", .10], ["利润款", .60], ["形象款", .15]];
    $("#t_pp").innerHTML = lay.map(function(x){
      return "<div class=\"kv\"><span class=\"k\">" + x[0] + " · " + Math.round(x[1]*100) + "%</span><span>" + fmt(tg * x[1]) + "</span></div>";
    }).join("") + "<div class=\"mono-note\" style=\"margin-top:6px\">比例是经验值，非官方标准</div>";
  }
  function fmt(n){ if (Math.abs(n) >= 10000) return (n/10000).toFixed(1) + " 万"; return (Math.round(n*100)/100).toString(); }
  ["#t_uv","#t_cvr","#t_aov","#t_sp","#t_gm","#t_mg","#t_bu","#t_ro","#t_ao","#t_tg"].forEach(function(id){ var e = $(id); if (e) e.oninput = calc; });
  calc();
};

R.notes = function(){
  var tpl = {
    "三栏笔记": "【事实】\n- \n- \n\n【疑问】\n- \n\n【动作】\n- 明天做：",
    "五段复盘": "一、流量：场观 / 进入率 / 峰值时段\n二、货盘：排品顺序 / 客单 / 转化\n三、话术：讲解节奏 / 逼单点\n四、投放：消耗 / ROI / 素材\n五、异常：掉人点 / 违规风险\n\n结论（可复用的因果）：",
    "问题树": "结果：GMV 未达标\n├─ 流量够不够：UV 是否低于近 7 日均值\n├─ 承接行不行：进入率 / 停留 / 转化\n└─ 客单稳不稳：组套 / 价格带\n\n验证方法："
  };
  function drawList(){
    $("#nlist").innerHTML = S.notes.length ? S.notes.slice().reverse().map(function(n, i){
      var idx = S.notes.length - 1 - i;
      return "<div class=\"item\"><div class=\"row\" style=\"justify-content:space-between\"><div class=\"t\">" + n.d + " · " + esc(n.type || "笔记") + "</div><button class=\"btn sm\" data-del=\"" + idx + "\">del</button></div><div class=\"m\" style=\"white-space:pre-wrap\">" + esc(n.body).slice(0, 400) + "</div></div>";
    }).join("") : "<div class=\"mono-note\">还没有笔记</div>";
    $$("[data-del]").forEach(function(b){ b.onclick = function(){ S.notes.splice(+b.getAttribute("data-del"), 1); A.save(); drawList(); }; });
  }
  $("#main").innerHTML = "<h1>笔记与复盘</h1><div class=\"lead\">模板是脚手架，写不出结论时先照着填。</div>" +
    "<div class=\"card\"><div class=\"row\"><select class=\"inp\" id=\"ntpl\" style=\"width:150px\">" + Object.keys(tpl).map(function(k){ return "<option>" + k + "</option>"; }).join("") + "</select>" +
    "<button class=\"btn\" id=\"napply\">套用模板</button><button class=\"btn\" id=\"nsave\">保存</button><button class=\"btn ghost\" id=\"nexp\">导出 JSON</button></div>" +
    "<textarea class=\"inp\" id=\"nbody\" style=\"margin-top:10px;min-height:220px;resize:vertical\" placeholder=\"今天学到的事实 / 疑问 / 明天的一个动作\"></textarea></div>" +
    "<div class=\"card\" style=\"margin-top:14px\"><div class=\"h\">history</div><div id=\"nlist\"></div></div>";
  $("#napply").onclick = function(){ $("#nbody").value = tpl[$("#ntpl").value]; };
  $("#nsave").onclick = function(){
    var b = $("#nbody").value.trim(); if (!b) return A.toast("内容为空");
    S.notes.push({ d: A.todayStr(), type: $("#ntpl").value, body: b }); A.save();
    $("#nbody").value = ""; drawList(); A.toast("已保存 " + S.notes.length + " 条");
  };
  $("#nexp").onclick = function(){
    var blob = new Blob([JSON.stringify(S.notes, null, 2)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "notes.json"; a.click();
  };
  drawList();
};

R.settings = function(){
  $("#main").innerHTML = "<h1>设置</h1><div class=\"lead\">数据只存在这台设备的浏览器里；换设备请用导出/导入。</div>" +
    "<div class=\"grid g2\">" +
    "<div class=\"card\"><div class=\"h\">profile</div>" +
      "<div class=\"kv\"><span class=\"k\">姓名</span><input class=\"inp\" id=\"sName\" style=\"max-width:180px\" value=\"" + esc(S.name) + "\"></div>" +
      "<div class=\"kv\"><span class=\"k\">开始日期</span><input class=\"inp\" type=\"date\" id=\"sStart\" style=\"max-width:180px\" value=\"" + S.start + "\"></div>" +
      "<div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"sSave\">保存</button></div>" +
      "<div class=\"mono-note\" style=\"margin-top:10px\">Day 编号按开始日期自动计算，改日期会重排进度。</div></div>" +
    "<div class=\"card\"><div class=\"h\">data</div>" +
      "<div class=\"kv\"><span class=\"k\">已完成天数</span><span>" + A.doneCount() + " / 30</span></div>" +
      "<div class=\"kv\"><span class=\"k\">笔记</span><span>" + S.notes.length + " 条</span></div>" +
      "<div class=\"kv\"><span class=\"k\">收藏课程</span><span>" + Object.keys(S.fav).length + " 门</span></div>" +
      "<div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"sExp\">导出全部</button><button class=\"btn mg\" id=\"sReset\">清空进度</button></div>" +
      "<div class=\"mono-note\" style=\"margin-top:10px\">导入：把导出的 json 粘贴到下面的框再点导入。</div>" +
      "<textarea class=\"inp\" id=\"sImp\" style=\"margin-top:8px;min-height:90px\" placeholder=\"粘贴导出的 JSON\"></textarea>" +
      "<div class=\"row\" style=\"margin-top:8px\"><button class=\"btn ghost\" id=\"sImpBtn\">导入</button></div></div>" +
    "</div>";
  $("#sSave").onclick = function(){ S.name = $("#sName").value.trim() || "赖书航"; if ($("#sStart").value) S.start = $("#sStart").value; A.save(); A.toast("已保存，刷新页面生效"); };
  $("#sExp").onclick = function(){
    var blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "study-desk.json"; a.click();
  };
  $("#sReset").onclick = function(){ if (confirm("清空所有进度、收藏与笔记？")) { S.done = {}; S.quiz = {}; S.notes = []; S.fav = {}; S.learned = {}; A.save(); location.reload(); } };
  $("#sImpBtn").onclick = function(){
    try { var obj = JSON.parse($("#sImp").value); localStorage.setItem("desk_v2", JSON.stringify(obj)); location.reload(); }
    catch(e) { A.toast("JSON 解析失败"); }
  };
};

window.PAGE_RENDER = R;
window.addEventListener("error", function(e){
  var m = document.getElementById("main");
  if (m && !m.innerHTML.trim()) m.innerHTML = "<pre class=\"mono-note\">启动失败：" + (e.message || "unknown") + "\n请把这段发给 lead</pre>";
});
document.addEventListener("DOMContentLoaded", function(){
  try {
    A.shell();
    var cur = document.body.getAttribute("data-page") || "index";
    if (R[cur]) R[cur](); else document.getElementById("main").innerHTML = "<h1>页面未注册</h1>";
  } catch(err) {
    document.getElementById("main").innerHTML = "<pre class=\"mono-note\">启动失败：" + (err && err.message ? err.message : err) + "</pre>";
  }
});
})();
(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, $$ = A.$$, esc = A.esc;
var R = window.PAGE_RENDER;

R.metrics = function(){
  var groups = DESK.metrics.map(function(g){
    return "<div class=\"card\" style=\"margin-bottom:14px\"><div class=\"h\">" + g.g + "</div><div class=\"kpi\">" +
      g.items.map(function(it){
        return "<div class=\"k\"><div class=\"n\">" + esc(it[0]) + "</div><div class=\"f\">" + esc(it[1]) + "</div><div class=\"m\">" + esc(it[2]) + "</div><div class=\"m am\">" + esc(it[3]) + "</div></div>";
      }).join("") + "</div></div>";
  }).join("");
  $("#main").innerHTML = "<h1>指标体系</h1><div class=\"lead\">GMV = UV × CVR × AOV。所有诊断都是这三条的展开。阈值是经验值，不是官方标准。</div>" +
    "<div class=\"card\" style=\"margin-bottom:14px\"><div class=\"h\">gmv tree</div>" +
    "<div class=\"kv\"><span class=\"k\">GMV</span><span class=\"cy\">UV × CVR × AOV</span></div>" +
    "<div class=\"kv\"><span class=\"k\">流量</span><span>曝光 × CTR × 进入率 × 停留</span></div>" +
    "<div class=\"kv\"><span class=\"k\">转化</span><span>加购率 × 下单率 × 支付率</span></div>" +
    "<div class=\"kv\"><span class=\"k\">客单</span><span>件单价 × 连带率</span></div></div>" + groups +
    "<div class=\"grid g2\"><div class=\"card\"><div class=\"h\">diagnosis path</div>" + DESK.diagnosis.map(function(d){
      return "<div class=\"item\"><div class=\"t\">" + esc(d[0]) + "</div><div class=\"m\">→ " + esc(d[1]) + "</div><div class=\"m am\">! " + esc(d[2]) + "</div></div>";
    }).join("") + "</div>" +
    "<div class=\"card\"><div class=\"h\">面试口径 12 问</div>" + DESK.interview.map(function(q, i){
      return "<div class=\"item\"><div class=\"t\">" + (i+1) + ". " + esc(q[0]) + "</div><div class=\"m\">骨架：" + esc(q[1]) + "</div></div>";
    }).join("") + "</div></div>";
};

R.cards = function(){
  var deck = [];
  DESK.glossary.forEach(function(g){ deck.push({ k: "g:" + g[0], q: g[0] + "（" + g[1] + "）", a: g[2] }); });
  DESK.quiz.forEach(function(q, i){ deck.push({ k: "q:" + i, q: q[0], a: q[1][q[2]] + "　—　" + q[3] }); });
  S.cards = S.cards || {};
  var box = "all", i = 0, flipped = false, list = [];
  function pick(){
    list = deck.filter(function(c){ var b = S.cards[c.k] || 0; return box === "all" ? true : b === +box; });
    i = 0; flipped = false; draw();
  }
  function draw(){
    var c = list[i];
    if (!c) { $("#fbox").innerHTML = "<div class=\"mono-note\">这一组没有卡片</div>"; return; }
    var b = S.cards[c.k] || 0;
    $("#fbox").className = "flash" + (flipped ? " on" : "");
    $("#fbox").innerHTML = "<div class=\"q\">" + esc(c.q) + "</div><div class=\"a\">" + esc(c.a) + "</div>";
    $("#fstat").textContent = (i+1) + " / " + list.length + " · box " + b;
    var counts = [1,2,3].map(function(n){ return n + ":" + deck.filter(function(x){ return (S.cards[x.k]||0) === n; }).length; });
    $("#boxes").innerHTML = counts.map(function(x){ return "<span class=\"c\">" + x + "</span>"; }).join("");
  }
  function grade(ok){
    var c = list[i]; if (!c) return;
    var b = S.cards[c.k] || 1;
    S.cards[c.k] = ok ? Math.min(3, b + 1) : 1;
    A.save(); i = (i + 1) % list.length; flipped = false; draw();
  }
  $("#main").innerHTML = "<h1>抽认卡</h1><div class=\"lead\">术语 + 题库共 " + (DESK.glossary.length + DESK.quiz.length) + " 张。答对进下一盒，答错回第 1 盒（Leitner）。</div>" +
    "<div class=\"card\"><div class=\"row\" style=\"margin-bottom:12px\">" +
    "<button class=\"btn sm\" data-b=\"all\">全部</button><button class=\"btn sm\" data-b=\"1\">Box 1</button><button class=\"btn sm\" data-b=\"2\">Box 2</button><button class=\"btn sm\" data-b=\"3\">Box 3</button>" +
    "<span class=\"muted\" id=\"fstat\"></span><div class=\"sp\" style=\"flex:1\"></div><div class=\"box3\" id=\"boxes\"></div></div>" +
    "<div class=\"flash\" id=\"fbox\"></div>" +
    "<div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"flip\">翻面</button><button class=\"btn\" id=\"ok\">记得</button><button class=\"btn mg\" id=\"no\">忘了</button></div></div>";
  $$("[data-b]").forEach(function(b){ b.onclick = function(){ box = b.getAttribute("data-b"); pick(); }; });
  $("#flip").onclick = function(){ flipped = !flipped; draw(); };
  $("#ok").onclick = function(){ grade(true); };
  $("#no").onclick = function(){ grade(false); };
  pick();
};

R.review = function(){
  S.reviews = S.reviews || [];
  var rows = [{t:"20:00",on:1200,gmv:0,act:"开播 / 福利款"}];
  function calc(){
    var watch = +($("#rvWatch") || {}).value || 0;
    var gmv = rows.reduce(function(s, r){ return s + (+r.gmv || 0); }, 0);
    var peak = rows.reduce(function(a, b){ return (+b.on > +a.on) ? b : a; }, rows[0] || {on:0});
    $("#rvSum").innerHTML =
      "<div class=\"kv\"><span class=\"k\">GMV</span><span class=\"cy\">" + gmv.toLocaleString() + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">观看人数</span><span>" + watch + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">GPM</span><span>" + (watch ? (gmv / watch * 1000).toFixed(1) : "-") + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">UV 价值</span><span>" + (watch ? (gmv / watch).toFixed(2) : "-") + "</span></div>" +
      "<div class=\"kv\"><span class=\"k\">峰值在线</span><span>" + (peak ? peak.on : 0) + " @ " + (peak ? peak.t : "-") + "</span></div>";
    var max = Math.max.apply(null, rows.map(function(r){ return +r.gmv || 0; }).concat([1]));
    $("#rvTl").innerHTML = rows.map(function(r){
      var w = Math.round((+r.gmv || 0) / max * 100);
      var cls = "r" + ((+r.gmv || 0) === max && max > 1 ? " peak" : "");
      return "<div class=\"" + cls + "\"><span class=\"muted\">" + esc(r.t) + "</span><span class=\"b\"><i style=\"width:" + w + "%\"></i></span><span class=\"v\">" + (+r.gmv||0).toLocaleString() + "</span></div>";
    }).join("");
  }
  function table(){
    $("#rvRows").innerHTML = rows.map(function(r, i){
      return "<tr><td><input data-i=\"" + i + "\" data-f=\"t\" value=\"" + esc(r.t) + "\"></td>" +
        "<td><input data-i=\"" + i + "\" data-f=\"on\" value=\"" + r.on + "\"></td>" +
        "<td><input data-i=\"" + i + "\" data-f=\"gmv\" value=\"" + r.gmv + "\"></td>" +
        "<td><input data-i=\"" + i + "\" data-f=\"act\" value=\"" + esc(r.act) + "\"></td>" +
        "<td><button class=\"btn sm\" data-del=\"" + i + "\">×</button></td></tr>";
    }).join("");
    $$("#rvRows input").forEach(function(inp){
      inp.onchange = function(){ var i = +inp.getAttribute("data-i"), f = inp.getAttribute("data-f"); rows[i][f] = inp.value; calc(); };
    });
    $$("#rvRows [data-del]").forEach(function(b){ b.onclick = function(){ rows.splice(+b.getAttribute("data-del"), 1); table(); calc(); }; });
  }
  $("#main").innerHTML = "<h1>复盘台</h1><div class=\"lead\">把「讲解动作」和「成交曲线」放在同一条时间线上——这是复盘的全部。</div>" +
    "<div class=\"grid g2\"><div class=\"card\"><div class=\"h\">session</div>" +
    "<div class=\"row\"><input class=\"inp\" id=\"rvDate\" type=\"date\" style=\"max-width:160px\"><input class=\"inp\" id=\"rvWatch\" placeholder=\"观看人数\" value=\"5000\"></div>" +
    "<div id=\"rvSum\" style=\"margin-top:10px\"></div></div>" +
    "<div class=\"card\"><div class=\"h\">timeline</div><div class=\"tl\" id=\"rvTl\"></div>" +
    "<div class=\"mono-note\" style=\"margin-top:8px\">条形=该时段成交；琥珀色=峰值时段</div></div></div>" +
    "<div class=\"card\" style=\"margin-top:14px\"><div class=\"h\">minute rows</div>" +
    "<table class=\"t rev-table\"><thead><tr><th>时间</th><th>在线</th><th>成交</th><th>动作 / 讲解品</th><th></th></tr></thead><tbody id=\"rvRows\"></tbody></table>" +
    "<div class=\"row\" style=\"margin-top:10px\"><button class=\"btn sm\" id=\"rvAdd\">+ 加一行</button><button class=\"btn\" id=\"rvSave\">保存这份复盘</button><button class=\"btn ghost\" id=\"rvExp\">导出 Markdown</button></div></div>" +
    "<div class=\"card\" style=\"margin-top:14px\"><div class=\"h\">conclusion</div>" +
    "<textarea class=\"inp\" id=\"rvNote\" style=\"min-height:140px\" placeholder=\"哪段有效 / 哪段空转 / 下场改什么\"></textarea></div>" +
    "<div class=\"card\" style=\"margin-top:14px\"><div class=\"h\">history</div><div id=\"rvList\"></div></div>";
  $("#rvDate").value = A.todayStr();
  $("#rvWatch").oninput = calc;
  $("#rvAdd").onclick = function(){ var last = rows[rows.length-1]; rows.push({ t: last ? last.t : "21:00", on: last ? last.on : 800, gmv: 0, act: "" }); table(); calc(); };
  $("#rvSave").onclick = function(){
    S.reviews.push({ date: $("#rvDate").value || A.todayStr(), watch: +$("#rvWatch").value || 0, rows: JSON.parse(JSON.stringify(rows)), note: $("#rvNote").value });
    A.save(); drawList(); A.toast("已保存 " + S.reviews.length + " 份");
  };
  $("#rvExp").onclick = function(){
    var gmv = rows.reduce(function(s,r){ return s + (+r.gmv||0); }, 0);
    var md = "# 直播复盘 " + ($("#rvDate").value || A.todayStr()) + "\n\n";
    md += "观看 " + ($("#rvWatch").value || 0) + " · GMV " + gmv + " · GPM " + (($("#rvWatch").value||0) ? (gmv/$("#rvWatch").value*1000).toFixed(1) : "-") + "\n\n## 分钟级\n\n| 时间 | 在线 | 成交 | 动作 |\n|---|---|---|---|\n";
    rows.forEach(function(r){ md += "| " + r.t + " | " + r.on + " | " + r.gmv + " | " + r.act + " |\n"; });
    md += "\n## 结论\n\n" + ($("#rvNote").value || "") + "\n";
    var blob = new Blob([md], { type: "text/markdown" }); var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "review-" + A.todayStr() + ".md"; a.click();
  };
  function drawList(){
    $("#rvList").innerHTML = S.reviews.length ? S.reviews.slice().reverse().map(function(r, i){
      var idx = S.reviews.length - 1 - i;
      var g = r.rows.reduce(function(s,x){ return s + (+x.gmv||0); }, 0);
      return "<div class=\"item\"><div class=\"row\" style=\"justify-content:space-between\"><div class=\"t\">" + r.date + " · GMV " + g.toLocaleString() + "</div><button class=\"btn sm\" data-rv=\"" + idx + "\">del</button></div><div class=\"m\">" + esc((r.note||"").slice(0,80)) + "</div></div>";
    }).join("") : "<div class=\"mono-note\">还没有保存过复盘</div>";
    $$("[data-rv]").forEach(function(b){ b.onclick = function(){ S.reviews.splice(+b.getAttribute("data-rv"),1); A.save(); drawList(); }; });
  }
  table(); calc(); drawList();
};

window.PAGE_RENDER = R;
})();
(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, esc = A.esc;
var R = window.PAGE_RENDER;
var orig = R.index;

function radarSvg(vals){
  var cx = 120, cy = 120, rr = 88, n = 6, out = [];
  function pt(i, v){ var ang = -Math.PI/2 + i * 2*Math.PI/n, r = rr * v/5; return [cx + r*Math.cos(ang), cy + r*Math.sin(ang)]; }
  [1,2,3,4,5].forEach(function(k){
    var pts = [];
    for (var i = 0; i < n; i++) { var p = pt(i, k); pts.push(p[0].toFixed(1) + "," + p[1].toFixed(1)); }
    out.push("<polygon class=\"grid\" points=\"" + pts.join(" ") + "\"/>");
  });
  for (var i = 0; i < n; i++) { var e = pt(i, 5); out.push("<line class=\"axis\" x1=\"" + cx + "\" y1=\"" + cy + "\" x2=\"" + e[0].toFixed(1) + "\" y2=\"" + e[1].toFixed(1) + "\"/>"); }
  var poly = [];
  for (var j = 0; j < n; j++) { var q = pt(j, vals[j] || 0); poly.push(q[0].toFixed(1) + "," + q[1].toFixed(1)); }
  out.push("<polygon class=\"poly\" points=\"" + poly.join(" ") + "\"/>");
  for (var k = 0; k < n; k++) {
    var lp = pt(k, 6.35);
    out.push("<text x=\"" + lp[0].toFixed(1) + "\" y=\"" + lp[1].toFixed(1) + "\" text-anchor=\"middle\">" + DESK.radar[k][0] + "</text>");
  }
  return "<svg class=\"radar\" viewBox=\"0 0 240 240\">" + out.join("") + "</svg>";
}

function extra(){
  var m = $("#main");
  var vals = S.radar || [3,3,3,3,3,3];
  var mins = S.timer && S.timer[A.todayStr()] ? S.timer[A.todayStr()] : 0;
  m.insertAdjacentHTML("beforeend",
    "<div class=\"grid g2\" style=\"margin-top:14px\">" +
      "<div class=\"card\"><div class=\"h\">六维能力（自评）</div><div class=\"radar-wrap\">" + radarSvg(vals) +
        "<div style=\"flex:1;min-width:180px\">" + DESK.radar.map(function(x, i){
          return "<div class=\"kv\"><span class=\"k\">" + x[0] + "</span><input type=\"range\" min=\"0\" max=\"5\" step=\"1\" value=\"" + (vals[i]||0) + "\" data-rd=\"" + i + "\" style=\"width:110px\"><span>" + (vals[i]||0) + "</span></div>";
        }).join("") + "<div class=\"mono-note\" style=\"margin-top:8px\">拖动即时保存；每周日重评一次</div></div></div></div>" +
      "<div class=\"card\"><div class=\"h\">专注计时</div>" +
        "<div class=\"timer\"><div class=\"d\" id=\"tmD\">00:00</div><div class=\"u\">今日已专注 " + mins + " 分钟</div></div>" +
        "<div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"tmStart\">开始</button><button class=\"btn ghost\" id=\"tmStop\">停止并记入</button><button class=\"btn ghost\" id=\"tmReset\">清零</button></div>" +
        "<div class=\"mono-note\" style=\"margin-top:10px\">按真实时钟记录学习时长，停止时累加到今天</div></div>" +
    "</div>");
  document.querySelectorAll("[data-rd]").forEach(function(r){
    r.oninput = function(){
      var i = +r.getAttribute("data-rd");
      var v = S.radar || [3,3,3,3,3,3]; v[i] = +r.value; S.radar = v; A.save();
      var svg = document.querySelector(".radar"); if (svg) svg.outerHTML = radarSvg(v);
      r.nextElementSibling.textContent = r.value;
    };
  });
  var t0 = 0, tick = null;
  function fmt(s){ return A.pad(Math.floor(s/60)) + ":" + A.pad(s%60); }
  $("#tmStart").onclick = function(){
    if (tick) return;
    t0 = Date.now();
    tick = setInterval(function(){ var s = Math.floor((Date.now()-t0)/1000); $("#tmD").textContent = fmt(s); }, 500);
  };
  $("#tmStop").onclick = function(){
    if (!tick) return;
    clearInterval(tick); tick = null;
    var sec = Math.floor((Date.now()-t0)/1000);
    var mm = Math.max(1, Math.round(sec/60));
    S.timer = S.timer || {};
    var d = A.todayStr(); S.timer[d] = (S.timer[d] || 0) + mm;
    A.save(); A.toast("记入 " + mm + " 分钟");
    $("#tmD").textContent = "00:00";
  };
  $("#tmReset").onclick = function(){ if (tick) { clearInterval(tick); tick = null; } $("#tmD").textContent = "00:00"; };
}

R.index = function(){ orig(); try { extra(); } catch(e) { A.toast("附加模块加载失败"); } };
window.PAGE_RENDER = R;
})();
(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, $$ = A.$$, esc = A.esc;
var R = window.PAGE_RENDER;

R.advanced = function(){
  var D = DESK_ADV, mode = "outline", ci = 0, fi = 0;
  function outline(){
    return "<div class=\"q\" style=\"margin-bottom:14px;border-left-color:var(--amber)\">" + esc(D.meta.note) + "</div>" +
      D.chapters.map(function(c, i){
        return "<div class=\"card\" style=\"margin-bottom:12px\"><div class=\"row\" style=\"justify-content:space-between\"><h3>" + esc(c.t) + "</h3><button class=\"btn sm\" data-fold=\"" + i + "\">" + (ci === i ? "收起" : "展开") + "</button></div>" +
          (ci === i ? "<div style=\"margin-top:10px\">" +
            "<div class=\"q\" style=\"margin-bottom:10px\">" + esc(c.core) + "</div>" +
            c.pts.map(function(p){ return "<div class=\"item\"><div class=\"t\"><b class=\"cy\">" + esc(p[0]) + "</b> · " + esc(p[1]) + "</div></div>"; }).join("") +
            (c.formulas && c.formulas.length ? "<h4>公式与口径</h4>" + c.formulas.map(function(f){ return "<div class=\"kv\"><span class=\"k\">" + esc(f[0]) + "</span><span style=\"text-align:right\">" + esc(f[1]) + "</span></div>"; }).join("") : "") +
            (c.traps && c.traps.length ? "<h4>易错点</h4><ul class=\"clean\">" + c.traps.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          "</div>" : "") + "</div>";
      }).join("") +
      "<div class=\"card\"><div class=\"h\">现象 → 先拆什么 → 再动什么</div><table class=\"t\"><thead><tr><th>现象</th><th>先拆</th><th>再动</th></tr></thead><tbody>" +
      D.diagnosis.map(function(d){ return "<tr><td>" + d[0] + "</td><td>" + d[1] + "</td><td>" + d[2] + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  function cards(){
    var c = D.cards[fi], on = S.advFlip === true;
    return "<div class=\"card\"><div class=\"row\" style=\"justify-content:space-between\"><div class=\"mono-note\">" + (fi+1) + " / " + D.cards.length + "</div><div class=\"mono-note\">点击卡片翻面</div></div>" +
      "<div class=\"flash" + (on ? " on" : "") + "\" id=\"advCard\" style=\"cursor:pointer;margin-top:10px\"><div class=\"q\">" + esc(c[0]) + "</div><div class=\"a\">" + esc(c[1]) + "</div></div>" +
      "<div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"advPrev\">← 上一张</button><button class=\"btn\" id=\"advNext\">下一张 →</button><button class=\"btn ghost\" id=\"advShuffle\">打乱</button></div></div>";
  }
  function blanks(){
    return "<div class=\"card\"><div class=\"h\">填空自测 · 点方框看答案</div>" +
      D.blanks.map(function(b, i){
        var parts = b[0].split("___");
        var body = parts[0] + "<button class=\"btn sm\" data-ans=\"" + i + "\" style=\"margin:0 4px\">?</button>" + (parts[1] || "");
        return "<div class=\"item\"><div class=\"t\">" + (i+1) + ". " + body + "</div><div class=\"m\" id=\"ans" + i + "\" style=\"display:none\">答案：" + esc(b[1]) + "</div></div>";
      }).join("") + "</div>";
  }
  function mnemonics(){
    return "<div class=\"grid g2\">" + D.mnemonics.map(function(m){
      return "<div class=\"card\"><div class=\"h\">" + esc(m[0]) + "</div><div style=\"font-size:15px;line-height:1.8\">" + esc(m[1]) + "</div></div>";
    }).join("") + "</div>";
  }
  function render(){
    $("#body").innerHTML = mode === "outline" ? outline() : mode === "cards" ? cards() : mode === "blanks" ? blanks() : mnemonics();
    if (mode === "outline") {
      $$("[data-fold]").forEach(function(b){ b.onclick = function(){ var i = +b.getAttribute("data-fold"); ci = ci === i ? -1 : i; render(); }; });
    }
    if (mode === "cards") {
      $("#advCard").onclick = function(){ S.advFlip = !S.advFlip; A.save(); render(); };
      $("#advPrev").onclick = function(){ S.advFlip = false; fi = (fi - 1 + D.cards.length) % D.cards.length; render(); };
      $("#advNext").onclick = function(){ S.advFlip = false; fi = (fi + 1) % D.cards.length; render(); };
      $("#advShuffle").onclick = function(){ S.advFlip = false; fi = Math.floor(Math.random() * D.cards.length); render(); };
    }
    if (mode === "blanks") {
      $$("[data-ans]").forEach(function(b){ b.onclick = function(){ var i = b.getAttribute("data-ans"); var e = $("#ans" + i); e.style.display = e.style.display === "none" ? "block" : "none"; }; });
    }
  }
  $("#main").innerHTML = "<h1>" + esc(D.meta.title) + "</h1><div class=\"lead\">" + esc(D.meta.sub) + " · 8 章 · " + D.cards.length + " 张闪卡 · " + D.blanks.length + " 道填空</div>" +
    "<div class=\"row\" style=\"margin-bottom:14px\">" +
    [["outline","大纲"],["cards","闪卡"],["blanks","填空"],["mnemonics","口诀"]].map(function(x){ return "<button class=\"btn\" data-mode=\"" + x[0] + "\">" + x[1] + "</button>"; }).join("") + "</div>" +
    "<div id=\"body\"></div>";
  $$("[data-mode]").forEach(function(b){ b.onclick = function(){ mode = b.getAttribute("data-mode"); render(); }; });
  render();
};

window.PAGE_RENDER = R;
})();