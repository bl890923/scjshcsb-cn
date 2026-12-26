/* v9 · 首屏幻灯、栏目幻灯、表单校验 */
(function () {
  "use strict";

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- 首页：通栏幻灯（横向拉幕切换） ---------- */
  var home = document.querySelector(".hero9");
  if (home) {
    var hs = [].slice.call(home.querySelectorAll(".hslide9"));
    var rails = [].slice.call(home.querySelectorAll(".rail9-b"));
    var segs = [].slice.call(home.querySelectorAll(".hsegs9 span"));
    var now = home.querySelector("#heroNow");
    var cur = 0, timer = null, paused = false, lock = false;

    function paint() {
      segs.forEach(function (s, i) {
        s.classList.remove("on");
        if (i === cur) { void s.offsetWidth; s.classList.add("on"); }
      });
    }

    function go(n) {
      if (hs.length < 2 || lock) return;
      var next = (n + hs.length) % hs.length;
      if (next === cur) return;
      lock = true;
      hs[cur].classList.remove("on");
      hs[next].classList.add("on");
      rails.forEach(function (b, i) { b.classList.toggle("on", i === next); });
      if (now) now.textContent = next < 9 ? "0" + (next + 1) : String(next + 1);
      cur = next;
      paint();
      setTimeout(function () { lock = false; }, 700);
    }

    function play() {
      stop();
      if (reduced()) return;
      timer = setInterval(function () { if (!paused) go(cur + 1); }, 6800);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    rails.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i); play(); });
    });
    segs.forEach(function (s, i) {
      s.addEventListener("click", function () { go(i); play(); });
    });
    home.addEventListener("mouseenter", function () { paused = true; });
    home.addEventListener("mouseleave", function () { paused = false; });
    home.addEventListener("focusin", function () { paused = true; });
    home.addEventListener("focusout", function () { paused = false; });
    document.addEventListener("visibilitychange", function () { paused = document.hidden; });

    var tx = null;
    home.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    home.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 44) { go(cur + (dx < 0 ? 1 : -1)); play(); }
      tx = null;
    }, { passive: true });

    // 首帧重启动进度条，避免页面加载时第一段直接满格
    requestAnimationFrame(paint);
    play();
  }

  /* ---------- 栏目页英雄区 ---------- */
  [].forEach.call(document.querySelectorAll("[data-hero]"), function (root) {
    var slides = [].slice.call(root.querySelectorAll(".sh9-slide"));
    var dots = [].slice.call(root.querySelectorAll(".sh9-dots button"));
    var count = root.querySelector(".sh9-count b");
    if (slides.length < 2) return;
    var cur = 0, timer = null, paused = false, lock = false;

    function go(n) {
      if (lock) return;
      var next = (n + slides.length) % slides.length;
      if (next === cur) return;
      lock = true;
      slides[cur].classList.remove("on");
      slides[next].classList.add("on");
      dots.forEach(function (b, i) { b.classList.toggle("on", i === next); });
      if (count) count.textContent = next < 9 ? "0" + (next + 1) : String(next + 1);
      cur = next;
      setTimeout(function () { lock = false; }, 900);
    }
    function play() {
      stop();
      if (reduced()) return;
      timer = setInterval(function () { if (!paused) go(cur + 1); }, 6500);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    dots.forEach(function (b, i) { b.addEventListener("click", function () { go(i); play(); }); });
    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () { paused = false; });
    document.addEventListener("visibilitychange", function () { paused = document.hidden; });

    var tx = null;
    root.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 44) { go(cur + (dx < 0 ? 1 : -1)); play(); }
      tx = null;
    }, { passive: true });

    play();
  });

  /* ---------- 表单 ---------- */
  var form = document.getElementById("applyForm");
  if (form) {
    var msg = document.getElementById("applyMsg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector('input[name="name"]');
      var tel = form.querySelector('input[name="tel"]');
      var bad = false;
      [[name, function (v) { return v.length > 0; }],
       [tel, function (v) { return /^[0-9\-\s]{7,20}$/.test(v); }]].forEach(function (pair) {
        var el = pair[0];
        if (!el) return;
        var box = el.closest(".f9");
        var ok = pair[1](el.value.trim());
        if (box) box.classList.toggle("bad", !ok);
        if (!ok) bad = true;
      });
      if (bad) {
        if (msg) { msg.className = "msg9 bad"; msg.textContent = "称呼和回电号码填一下，号码只用于这次回电。"; }
        var first = form.querySelector(".f9.bad input");
        if (first) first.focus();
        return;
      }
      if (msg) {
        msg.className = "msg9";
        msg.textContent = "已收到，工作时间内会有人回电核对号源与配置。";
      }
      form.reset();
    });
  }

  /* ---------- 详情展开时收起同列其他项 ---------- */
  [].forEach.call(document.querySelectorAll(".qa9"), function (box) {
    var items = [].slice.call(box.querySelectorAll("details"));
    items.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        items.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });
})();
