/* GameHub Day 7 check panel: animations.
   Students never change this file. It reads the rules in css/day7.css and the
   page's computed styles; nothing has to be hovered or watched. */
(function () {
  "use strict";
  var TOTAL = 6;
  function $(s) { return document.querySelector(s); }
  function cs(el) { return getComputedStyle(el); }
  function secs(v) { return parseFloat(String(v).split(",")[0]) || 0; }
  function sheet() {                        /* css/day7.css, or null */
    for (var i = 0; i < document.styleSheets.length; i++) {
      var s = document.styleSheets[i];
      if (s.href && /day7\.css/.test(s.href)) { try { return s.cssRules ? s : null; } catch (e) { return null; } }
    }
    return null;
  }
  function rules() { var s = sheet(); return s ? Array.prototype.slice.call(s.cssRules) : []; }
  function frames(name) {                   /* the @keyframes rule called name, in day7.css */
    return rules().filter(function (r) { return r.type === 7 && r.name === name; })[0] || null;
  }
  function frameUses(kf, prop) {            /* does any stop set prop? */
    if (!kf) { return false; }
    return Array.prototype.slice.call(kf.cssRules).some(function (k) { return k.style.getPropertyValue(prop) !== ""; });
  }
  function anim(el) {                       /* the first animation's name, or "" */
    if (!el) { return ""; }
    var n = cs(el).animationName.split(",")[0].trim();
    return n === "none" ? "" : n;
  }
  var rows = [
    ["@keyframes fades in and moves with translate", function () {
      return rules().some(function (r) {
        return r.type === 7 && frameUses(r, "opacity") && frameUses(r, "translate");
      });
    }],
    ["The hero rises in when the page loads", function () {
      var h = $(".hero-content"), n = anim(h);
      return !!n && !!frames(n) && secs(cs(h).animationDuration) > 0;
    }],
    ["The cards rise in, and hover can still lift them", function () {
      var c = $(".card"), n = anim(c), kf = frames(n);
      if (!kf || secs(cs(c).animationDuration) <= 0) { return false; }
      var fill = cs(c).animationFillMode.split(",")[0].trim();
      return !frameUses(kf, "transform") && (fill === "both" || fill === "backwards");
    }],
    ["The cards rise one after another", function () {
      var c = document.querySelectorAll(".cards .card");
      if (c.length < 3 || !anim(c[1]) || !anim(c[2])) { return false; }
      var a = secs(cs(c[0]).animationDelay), b = secs(cs(c[1]).animationDelay), d = secs(cs(c[2]).animationDelay);
      return b > 0 && b > a && d > b;
    }],
    ["The main button pulses, with scale", function () {
      var b = $(".btn-primary"), n = anim(b), kf = frames(n);
      return !!kf && cs(b).animationIterationCount.split(",")[0].trim() === "infinite" &&
        frameUses(kf, "scale") && !frameUses(kf, "transform");
    }],
    ["Less motion turns it all off, from the bottom of the file", function () {
      var all = rules(), last = -1, at = -1;
      all.forEach(function (r, i) {
        if (r.type === 1 && /animation/.test(r.cssText)) { last = i; }
        if (r.type === 4 && /prefers-reduced-motion:\s*reduce/.test(r.conditionText || r.media.mediaText)) {
          var off = { ".hero-content": 0, ".card": 0, ".btn-primary": 0 };
          Array.prototype.slice.call(r.cssRules).forEach(function (q) {
            if (q.type === 1 && /none/.test(q.style.getPropertyValue("animation") + q.style.getPropertyValue("animation-name"))) {
              q.selectorText.split(",").forEach(function (s) { s = s.trim(); if (s in off) { off[s] = 1; } });
            }
          });
          if (off[".hero-content"] && off[".card"] && off[".btn-primary"]) { at = i; }
        }
      });
      return at >= 0 && at > last;
    }]
  ];
  var panel = document.createElement("aside");
  panel.id = "gh-check";
  panel.setAttribute("aria-label", "Day 7 checks");
  panel.setAttribute("aria-live", "polite");
  panel.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:9999;width:310px;max-width:calc(100vw - 24px);" +
    "background:#ffffff;color:#1f2933;border:1px solid #c5ccd6;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.18);" +
    "font:14px/1.4 system-ui,'Segoe UI',Arial,sans-serif;padding:10px 12px;";
  function draw() {
    var res = rows.map(function (r) { try { return !!r[1](); } catch (e) { return false; } });
    var score = res.filter(Boolean).length;
    panel.dataset.score = score;
    var html = "<div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px'>" +
      "<b>GameHub &middot; Day 7</b><b style='font-size:18px'>" + score + "/" + TOTAL + "</b></div><ol style='margin:0;padding:0;list-style:none'>";
    res.forEach(function (r, i) {
      var mark = r ? "✓" : "✗", bg = r ? "#2f7d4a" : "#b42318";
      html += "<li style='display:flex;gap:8px;padding:3px 0'><span aria-hidden='true' style='flex:none;width:20px;height:20px;" +
        "border-radius:50%;text-align:center;line-height:20px;font-weight:700;color:#fff;background:" + bg + "'>" + mark + "</span>" +
        "<span><b>" + (i + 1) + "</b> " + rows[i][0] +
        "<span style='position:absolute;left:-9999px'>" + (r ? " done" : " not yet") + "</span></span></li>";
    });
    panel.innerHTML = html + "</ol>";
  }
  function start() {
    document.body.appendChild(panel);
    draw();
    window.addEventListener("load", draw);
    window.addEventListener("resize", draw);
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", start); } else { start(); }
})();
