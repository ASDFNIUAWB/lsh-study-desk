(function(){
var A = window.DESK_APP, S = A.S, $ = A.$, $$ = A.$$, esc = A.esc;
var R = window.PAGE_RENDER;

function mount(D){
  var mode = "outline", ci = -1, fi = 0, tag = "all";
  function badge(t){
    var cls = t === "官方" ? "tag cy" : t === "共识" ? "tag am" : "tag";
    return "<span class=\"" + cls + "\">" + t + "</span>";
  }
  function outline(){
    var list = D.chapters.filter(function(c){ return tag === "all" || c.tag === tag; });
    return "<div class=\"row\" style=\"margin-bottom:12px\">" +
      ["all","官方","共识"].map(function(t){ return "<button class=\"btn sm" + (tag === t ? "" : " ghost") + "\" data-tag=\"" + t + "\">" + (t === "all" ? "全部" : t) + "</button>"; }).join(" ") +
      "<span class=\"muted\">" + list.length + " 章</span></div>" +
      list.map(function(c){
        var idx = D.chapters.indexOf(c);
        var open = ci === idx;
        return "<div class=\"card\" style=\"margin-bottom:12px\"><div class=\"row\" style=\"justify-content:space-between;align-items:flex-start\"><div><h3>" + esc(c.t) + "</h3><div style=\"margin-top:4px\">" + badge(c.tag) + "</div></div>" +
          "<button class=\"btn sm\" data-fold=\"" + idx + "\">" + (open ? "收起" : "展开") + "</button></div>" +
          (open ? "<div style=\"margin-top:10px\"><div class=\"q\" style=\"margin-bottom:10px\">" + esc(c.core) + "</div>" +
            c.pts.map(function(p){ return "<div class=\"item\"><div class=\"t\"><b class=\"cy\">" + esc(p[0]) + "</b> · " + esc(p[1]) + "</div></div>"; }).join("") +
            (c.formulas && c.formulas.length ? "<h4>公式与口径</h4>" + c.formulas.map(function(f){ return "<div class=\"kv\"><span class=\"k\">" + esc(f[0]) + "</span><span style=\"text-align:right\">" + esc(f[1]) + "</span></div>"; }).join("") : "") +
            (c.traps && c.traps.length ? "<h4>易错点</h4><ul class=\"clean\">" + c.traps.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          "</div>" : "") + "</div>";
      }).join("");
  }
  function cards(){
    var c = D.cards[fi], on = S.memFlip === true;
    return "<div class=\"card\"><div class=\"row\" style=\"justify-content:space-between\"><div class=\"mono-note\">" + (fi+1) + " / " + D.cards.length + "</div><div class=\"mono-note\">点击卡片翻面</div></div>" +
      "<div class=\"flash" + (on ? " on" : "") + "\" id=\"memCard\" style=\"cursor:pointer;margin-top:10px\"><div class=\"q\">" + esc(c[0]) + "</div><div class=\"a\">" + esc(c[1]) + "</div></div>" +
      "<div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"mPrev\">← 上一张</button><button class=\"btn\" id=\"mNext\">下一张 →</button><button class=\"btn ghost\" id=\"mShuffle\">打乱</button></div></div>";
  }
  function blanks(){
    return "<div class=\"card\"><div class=\"h\">填空自测 · 点方框看答案</div>" +
      D.blanks.map(function(b, i){
        var parts = b[0].split("___");
        return "<div class=\"item\"><div class=\"t\">" + (i+1) + ". " + parts[0] + "<button class=\"btn sm\" data-ans=\"" + i + "\" style=\"margin:0 4px\">?</button>" + (parts[1] || "") + "</div>" +
          "<div class=\"m\" id=\"ans" + i + "\" style=\"display:none\">答案：" + esc(b[1]) + "</div></div>";
      }).join("") + "</div>";
  }
  function mnems(){
    return "<div class=\"grid g2\">" + D.mnemonics.map(function(m){
      return "<div class=\"card\"><div class=\"h\">" + esc(m[0]) + "</div><div style=\"font-size:15px;line-height:1.8\">" + esc(m[1]) + "</div></div>";
    }).join("") + "</div>";
  }
  function render(){
    $("#body").innerHTML = mode === "outline" ? outline() : mode === "cards" ? cards() : mode === "blanks" ? blanks() : mnems();
    if (mode === "outline") {
      $$("[data-fold]").forEach(function(b){ b.onclick = function(){ var i = +b.getAttribute("data-fold"); ci = ci === i ? -1 : i; render(); }; });
      $$("[data-tag]").forEach(function(b){ b.onclick = function(){ tag = b.getAttribute("data-tag"); render(); }; });
    }
    if (mode === "cards") {
      $("#memCard").onclick = function(){ S.memFlip = !S.memFlip; A.save(); render(); };
      $("#mPrev").onclick = function(){ S.memFlip = false; fi = (fi - 1 + D.cards.length) % D.cards.length; render(); };
      $("#mNext").onclick = function(){ S.memFlip = false; fi = (fi + 1) % D.cards.length; render(); };
      $("#mShuffle").onclick = function(){ S.memFlip = false; fi = Math.floor(Math.random() * D.cards.length); render(); };
    }
    if (mode === "blanks") {
      $$("[data-ans]").forEach(function(b){ b.onclick = function(){ var e = $("#ans" + b.getAttribute("data-ans")); e.style.display = e.style.display === "none" ? "block" : "none"; }; });
    }
  }
  $("#main").innerHTML = "<h1>" + esc(D.meta.title) + "</h1>" +
    "<div class=\"lead\">" + esc(D.meta.sub) + " · " + D.chapters.length + " 章 · " + D.cards.length + " 张闪卡 · " + D.blanks.length + " 道填空 · " + D.mnemonics.length + " 条口诀</div>" +
    "<div class=\"q\" style=\"margin-bottom:14px\">" + esc(D.meta.note) + "</div>" +
    "<div class=\"row\" style=\"margin-bottom:14px\">" +
    [["outline","大纲"],["cards","闪卡"],["blanks","填空"],["mnemonics","口诀"]].map(function(x){ return "<button class=\"btn\" data-mode=\"" + x[0] + "\">" + x[1] + "</button>"; }).join("") + "</div>" +
    "<div id=\"body\"></div>";
  $$("[data-mode]").forEach(function(b){ b.onclick = function(){ mode = b.getAttribute("data-mode"); render(); }; });
  render();
}

R.basic = function(){ mount(window.DESK_BASE); };
R.advanced = function(){ mount(window.DESK_ADV); };
window.PAGE_RENDER = R;
})();