/* Halloween 2027 look: a dark card with the days left, and two ghosts that peek over it.
   Loaded by the small script under <header class="top"> only from 16 Oct to 1 Nov 2027, 6am KL time.
   Preview any time: add ?look=halloween to the address. Safe to delete after 1 Nov 2027. */
(function () {
  var V = { name: "nana", hiZh: "你好 nana", phone: "60128974221", bandEn: "Live band from 9pm.", bandZh: "现场乐队晚上9点开始" };
  var H = document.documentElement, slot = document.getElementById("hw");
  if (!slot || slot.firstChild) return;

  // A night runs past midnight, so the day changes at 6am KL time.
  var day = Math.floor((Date.now() + 2 * 36e5) / 864e5);
  var left = Math.floor(Date.UTC(2027, 9, 30) / 864e5) - day;
  if (H.getAttribute("data-look") === "halloween" && (left > 14 || left < -1)) left = 10; // preview only

  var css = document.createElement("style");
  css.textContent =
    "#hw{position:relative;z-index:0}" +
    "#hw[data-lang=zh]{max-width:720px;margin:0 auto;padding-left:max(20px,env(safe-area-inset-left));padding-right:max(20px,env(safe-area-inset-right))}" + // same as .top on the Chinese page
    ".hw-card{position:relative;z-index:1;align-items:center;gap:12px;margin:2px 0 14px;padding:10px 16px;min-height:60px;border-radius:14px;background:#1f1714;color:#fff;text-decoration:none;box-sizing:border-box}" +
    ".hw-card:not(.i-en):not(.i-zh),html:not(.zh) .hw-card.i-en,html.zh .hw-card.i-zh{display:flex}" +
    ".hw-card b{font-size:32px;line-height:1;font-weight:700;letter-spacing:-.03em;color:#ff8a3d}" +
    ".hw-t{flex:1;font-size:15px;line-height:1.25;font-weight:500}.hw-card strong{display:block;font-size:19px;font-weight:700}" +
    ".hw-go{flex:none;font-size:15px;font-weight:600;color:#ff8a3d}" +
    ".hw-card:focus-visible{outline:3px solid #c2410c;outline-offset:3px}" +
    ".hw-ghosts{position:absolute;left:0;right:0;top:-46px;bottom:16px;overflow:hidden;pointer-events:none}" +
    ".hw-ghost{position:absolute;top:48px;width:46px;margin-left:-23px;animation:hw-peek 11s cubic-bezier(.77,0,.175,1) .6s infinite both}" +
    ".hw-ghost+.hw-ghost{animation-delay:.9s}" +
    ".hw-ghost svg{display:block}.hw-ghost g{animation:hw-look 11s ease-in-out .6s infinite both}" +
    "@keyframes hw-peek{0%{transform:none}7%,24%{transform:translateY(-40px)}31%,100%{transform:none}}" +
    "@keyframes hw-look{0%,9%{transform:none}12%,16%{transform:translateX(-3px)}19%,22%{transform:translateX(3px)}25%,100%{transform:none}}" +
    "@media (prefers-reduced-motion:reduce){.hw-ghost,.hw-ghost g{animation:none}.hw-ghost{transform:translateY(-40px)}}" +
    "html.hw .btn:not(.btn-line),html.hw a.cta{background:#c2410c}html.hw .sec-label::before{background:#c2410c}html.hw .xmas-bar{display:none}";
  document.head.appendChild(css);

  function draft(hi, zh) { return "https://wa.me/" + V.phone + "?text=" + encodeURIComponent(hi + (zh ? "\n\n名字：\n时间：\n人数：" : "\n\nName :\nTime :\nPax :")).replace(/'/g, "%27"); }
  function card(zh, both) {
    var n = left > 1 ? left : "", head, line, msg;
    if (left > 1) { head = zh ? "万圣夜" : "Halloween night"; line = zh ? "天后，10月30日（六）" : "days to go. Sat 30 Oct."; }
    else if (left === 1) { head = zh ? "明天就是万圣夜" : "Halloween night is tomorrow"; line = zh ? "10月30日（六）" : "Sat 30 Oct."; }
    else if (left === 0) { head = zh ? "今晚就是万圣夜" : "Halloween night is tonight"; line = zh ? V.bandZh : V.bandEn; }
    else { head = zh ? "万圣节快乐" : "Happy Halloween"; line = zh ? "今晚见" : "See you tonight."; }
    msg = left >= 0
      ? (zh ? V.hiZh + "，我想订万圣夜的位子，10月30日（六）。" : "Hi " + V.name + ", I'd like to book for Halloween night, Sat 30 Oct.")
      : (zh ? V.hiZh + "，我想订今晚的位子。" : "Hi " + V.name + ", I'd like to book for tonight.");
    return '<a class="hw-card' + (both ? (zh ? " i-zh" : " i-en") : "") + '"' + (zh ? ' lang="zh"' : "") + ' target="_blank" rel="noopener" href="' + draft(msg, zh) + '">' +
      (n ? "<b>" + n + "</b>" : "") + '<span class="hw-t"><strong>' + head + "</strong>" + line + '</span><span class="hw-go">' + (zh ? "订位" : "Book") + "</span></a>";
  }
  function ghost(tilt) {
    return '<div class="hw-ghost"><svg width="46" height="60" viewBox="0 0 58 74" style="transform:rotate(' + tilt + 'deg)"><path d="M4 70V30C4 14 15 3 29 3s25 11 25 27v40l-7-6-6 6-6-6-6 6-6-6-6 6-6-6z" fill="#fbfaf7" stroke="#1f1714" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<g><ellipse cx="21" cy="28" rx="4" ry="5.5" fill="#1f1714"/><ellipse cx="37" cy="28" rx="4" ry="5.5" fill="#1f1714"/></g><ellipse cx="29" cy="42" rx="4" ry="5" fill="#1f1714"/></svg></div>';
  }

  var zhOnly = slot.getAttribute("data-lang") === "zh";
  slot.innerHTML = '<div class="hw-ghosts" aria-hidden="true">' + ghost(-7) + ghost(6) + "</div>" + (zhOnly ? card(true, false) : card(false, true) + card(true, true));
  slot.style.minHeight = "";
  slot.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".hw-card") && window.gtag) gtag("event", "halloween_card_click", { days_left: left, transport_type: "beacon" });
  });

  // The ghosts stand in the empty part of the header, between the logo and the links.
  var gs = slot.querySelectorAll(".hw-ghost"), head = document.querySelector("header.top");
  function place() {
    var box = slot.getBoundingClientRect(), brand = head && head.querySelector(".brand"), links = head && head.querySelector(".top-r");
    var a = (brand ? brand.getBoundingClientRect().right : box.left) - box.left, z = (links ? links.getBoundingClientRect().left : box.right) - box.left;
    var narrow = z - a < 110; // too tight for two
    gs[1].style.display = narrow ? "none" : "";
    var mid = (a + z) / 2, off = narrow ? 0 : Math.min((z - a) * .24, 40); // side by side, never far apart
    gs[0].style.left = mid - off + "px"; gs[1].style.left = mid + off + "px";
  }
  place(); addEventListener("resize", place); addEventListener("load", place);
  if (window.MutationObserver) new MutationObserver(place).observe(H, { attributes: true, attributeFilter: ["class", "lang"] });
})();
