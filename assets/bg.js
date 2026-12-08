(function(){
  var KEY = "desk_bg_v1";
  var on = localStorage.getItem(KEY) !== "off";
  var canvas, ctx, W = 0, H = 0, fontSize = 14, cols = 0, drops = [];
  var TOKENS = ["0","1","{","}","<",">","/","=","GMV","ROI","UV","GPM","CTR","CVR","fn","let","if","=>","01","#","$","[]","()","&&","||","++","--","const","async","await","return","{ }","</>","1000","%"];
  var raf = null, last = 0;

  function ensure(){
    if (canvas) return true;
    if (!document.body) return false;
    canvas = document.createElement("canvas");
    canvas.id = "bgrain";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var st = document.createElement("style");
    st.textContent = "#bgrain{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:.22}";
    document.head.appendChild(st);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function(){ if (document.hidden) stop(); else if (on) start(); });
    return true;
  }

  function resize(){
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / fontSize);
    drops = [];
    for (var i = 0; i < cols; i++) drops[i] = Math.random() * -H / fontSize;
    ctx.fillStyle = "#0a0e12";
    ctx.fillRect(0, 0, W, H);
  }

  function frame(ts){
    if (!last) last = ts;
    var dt = ts - last;
    if (dt < 55) { raf = requestAnimationFrame(frame); return; }
    last = ts;
    ctx.fillStyle = "rgba(10,14,18,0.10)";
    ctx.fillRect(0, 0, W, H);
    ctx.font = fontSize + "px ui-monospace,Menlo,Consolas,monospace";
    for (var i = 0; i < cols; i++) {
      var ch = TOKENS[(Math.random() * TOKENS.length) | 0];
      var x = i * fontSize;
      var y = drops[i] * fontSize;
      var r = Math.random();
      ctx.fillStyle = r > 0.97 ? "rgba(139,233,253,0.95)" : r > 0.9 ? "rgba(255,121,198,0.75)" : "rgba(74,246,38,0.85)";
      ctx.fillText(ch, x, y);
      if (y > H && Math.random() > 0.975) drops[i] = Math.random() * -20;
      drops[i] += 1 + (Math.random() > 0.85 ? 1 : 0);
    }
    raf = requestAnimationFrame(frame);
  }

  function start(){
    if (!ensure() || !on) return;
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop(){ if (raf) { cancelAnimationFrame(raf); raf = null; } }

  function setBg(v){
    on = v;
    localStorage.setItem(KEY, v ? "on" : "off");
    if (v) { start(); } else { stop(); if (canvas) canvas.style.display = "none"; }
    if (canvas && v) canvas.style.display = "block";
    var b = document.getElementById("bgBtn");
    if (b) b.textContent = "代码雨:" + (v ? "开" : "关");
  }

  function button(){
    if (document.getElementById("bgBtn")) return;
    var b = document.createElement("button");
    b.id = "bgBtn";
    b.textContent = "代码雨:" + (on ? "开" : "关");
    b.style.cssText = "position:fixed;right:10px;bottom:38px;z-index:30;font:11px ui-monospace,Menlo,Consolas,monospace;" +
      "background:#0d1218;color:#6272a4;border:1px solid rgba(98,114,164,.38);border-radius:2px;padding:3px 8px;cursor:pointer;opacity:.75";
    b.onclick = function(){ setBg(!on); };
    document.body.appendChild(b);
  }

  function boot(){
    if (!on) { button(); return; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { on = false; button(); return; }
    start();
    button();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();