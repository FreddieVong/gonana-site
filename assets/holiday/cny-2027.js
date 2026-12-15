/* Chinese New Year 2027 look. Loaded by the small script at the top of the page only from 20 Jan to 21 Feb 2027, 6am KL time.
   Both words and look follow the date: closed Fri 5 to Sun 7 Feb, open again Mon 8 Feb.
   Preview any time: ?look=cny, or ?look=cny&day=2027-02-06 for one day. Safe to delete after 21 Feb 2027.
   Pictures: Microsoft Fluent Emoji (MIT, see LICENSE-fluent-emoji.txt). */
(function () {
  var H = document.documentElement, slot = document.getElementById("ny");
  if (!slot || slot.firstChild) return;
  var P = "/assets/holiday/";

  // A night runs past midnight, so the day changes at 6am KL time.
  var day = new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10), q = /[?&]day=(2027-\d\d-\d\d)/.exec(location.search);
  if (H.getAttribute("data-look") === "cny") day = q ? q[1] : "2027-01-22";
  var left = Math.round((Date.parse("2027-02-04") - Date.parse(day)) / 864e5) + 1; // nights still open before the break, tonight included
  var nap = day >= "2027-02-05" && day < "2027-02-08";

  var zhOnly = slot.getAttribute("data-lang") === "zh";
  function two(en, zh) { return zhOnly ? zh : '<span class="i-en">' + en + '</span><span class="i-zh" lang="zh">' + zh + "</span>"; }
  var line = day >= "2027-02-09" ? two("We’re open again!", "照常营业，欢迎回来！")
    : day === "2027-02-08" ? two("Open again tonight from 5pm", "今晚5点起，照常营业！")
    : nap ? two("We’re resting. Back on 8 Feb.", "休息中，初三（8日）见！")
    : left === 1 ? two("Last night before our break", "今晚是休息前最后一晚")
    : left <= 5 ? two("Last " + left + " nights before our break", "休息前，最后 " + left + " 晚")
    : two("Closed 5 to 7 Feb. Back on 8 Feb.", "2月5至7日休息，初三见！");
  var hi = two("Happy Chinese <br>New Year", "新年快乐");

  var css = document.createElement("style");
  css.textContent =
    ".ny,.ny *{box-sizing:border-box}.ny{position:relative;overflow:hidden;text-align:center}.ny p{margin:0}.ny img{display:block;width:100%;height:auto}" +
    ".ny .hi{font-weight:700;letter-spacing:-.01em}.ny .pill{display:inline-flex;align-items:center;border-radius:999px;font-weight:600;font-size:15px;line-height:1.3}" +
    ".ny.wait .mv{animation-play-state:paused}.ny.off *{animation-play-state:paused}" +
    ".ny{--k:1;height:272px;background:#fff}.ny.zh{height:244px}" +
    ".ny .f{position:absolute;top:calc(var(--y)*var(--k));width:calc(var(--s)*var(--k));animation:ny-pop .7s cubic-bezier(.23,1,.32,1) var(--d) both}" +
    ".ny .f.l{left:calc(var(--x)*var(--k))}.ny .f.r{right:calc(var(--x)*var(--k))}" +
    ".ny .f img{transform:rotate(var(--r));filter:drop-shadow(0 4px 5px rgba(120,20,30,.18))}" +
    ".ny .txt{position:absolute;left:0;right:0;bottom:14px;z-index:1}" +
    ".ny .hi{font-size:min(40px,10.2vw);line-height:1.1;color:#c4161c}.ny.zh .hi{font-size:52px;letter-spacing:.02em}" +
    ".ny .pill{min-height:44px;margin-top:12px;padding:8px 20px;background:#c4161c;color:#fff}" +
    "@media(min-width:760px){.ny,.ny.zh{--k:1.35;height:300px}.ny .hi,.ny.zh .hi{font-size:min(64px,6vw)}.ny .hi br{display:none}.ny .pill{font-size:17px}}" +
    "@keyframes ny-pop{from{opacity:0;transform:translateY(-36px) scale(.6)}to{opacity:1;transform:none}}" +
    "@keyframes ny-fade{from{opacity:0}}" +
    "@media(prefers-reduced-motion:reduce){.ny .f{animation:ny-fade .4s both}}" +
    "html.cny .btn:not(.btn-line),html.cny a.cta{background:#c4161c}html.cny .sec-label::before{background:#c4161c}html.cny .xmas-bar{display:none}";
  document.head.appendChild(css);

  // [picture, distance from the side, from the top, size, turn]. Measured from the nearest side, so both corners keep their shape on any screen.
  var B = "cherry-blossom", M = "mandarin";
  var L = [[B, -22, -18, 92, 10], [M, 52, -14, 60, -12], [B, 98, -30, 66, 40], [B, -16, 62, 58, -20], [M, 26, 72, 36, 16], [B, 152, -18, 38, 0], [B, 66, 52, 32, 30]];
  var R = [[B, -18, -22, 84, -14], [B, 58, -28, 74, 24], [M, -12, 52, 56, 10], [B, 40, 48, 50, 0], [M, 124, -18, 44, -20], [B, -14, 104, 40, 35], [B, 164, -14, 30, 12]];
  function flower(side) {
    return function (f, i) {
      return '<div class="f mv ' + side + '" style="--x:' + f[1] + "px;--y:" + f[2] + "px;--s:" + f[3] + "px;--r:" + f[4] + "deg;--d:" + (i * .05).toFixed(2) + 's"><img alt="" src="' + P + f[0] + '.webp"></div>';
    };
  }
  var band = document.createElement("section");
  band.className = "ny wait";
  band.setAttribute("aria-label", zhOnly ? "新年快乐" : "Happy Chinese New Year");
  band.innerHTML = '<div aria-hidden="true">' + L.map(flower("l")).join("") + R.map(flower("r")).join("") + '</div><div class="txt"><p class="hi">' + hi + '</p><p class="pill">' + line + "</p></div>";
  function lang() { band.classList.toggle("zh", zhOnly || H.classList.contains("zh")); }
  lang(); if (window.MutationObserver) new MutationObserver(lang).observe(H, { attributes: true, attributeFilter: ["class"] });
  slot.appendChild(band); slot.style.minHeight = "";

  // Text shows at once. The pictures start moving together once they have arrived.
  function start() { band.classList.remove("wait"); }
  var left2 = 0; [].forEach.call(band.querySelectorAll("img"), function (i) { if (!i.complete) { left2++; i.onload = i.onerror = function () { if (!--left2) start(); }; } });
  if (!left2) start(); else setTimeout(start, 2000);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { band.classList.toggle("off", !e[0].isIntersecting); }).observe(band);
})();
