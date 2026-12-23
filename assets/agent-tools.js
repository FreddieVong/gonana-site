/* Tools for AI agents (WebMCP, W3C Community Group draft; checked 23 Dec 2026).
   An agent in a browser that supports it (ChatGPT desktop's browser, Chrome with WebMCP on)
   can call these instead of reading the page. All three only read or prepare: nothing is
   booked or sent from here. The booking tool returns a WhatsApp message; the guest sends it,
   and the bar replies to confirm, the same way the Book buttons on this site work.
   One copy per site: only the CFG block differs. */
(function () {
  "use strict";
  var CFG = {
  "venue": "nana 研酒所",
  "area": "SS13 Subang Jaya",
  "address": "2 Jalan SS 13/3A, Subang Jaya Industrial Estate, 47500 Subang Jaya, Selangor",
  "phone": "+60 12-897 4221",
  "wa": "60128974221",
  "hi": "Hi nana",
  "hiZh": "你好 nana",
  "hours": "5pm to 2am daily",
  "open": 17,
  "close": 2,
  "bandFrom": "9pm",
  "site": "https://gonana.my/",
  "api": "https://play.gonana.my/api/lineup/this-week",
  "closed": [
    {
      "from": "2027-02-05",
      "to": "2027-02-07",
      "why": "Closed for Chinese New Year, Fri 5 to Sun 7 Feb 2027. Open again Mon 8 Feb."
    }
  ],
  "special": {
    "2026-12-24": "Christmas Eve, minimum spend per table: RM400 for up to 4 people, RM600 for up to 6, RM1,200 for 7 to 12. No happy hour that night.",
    "2026-12-31": "New Year's Eve, minimum spend per table: RM400 for up to 4 people, RM600 for up to 6, RM1,200 for 7 to 12. No happy hour that night."
  }
};
  var mc = (typeof document !== "undefined" && document.modelContext) || (typeof navigator !== "undefined" && navigator.modelContext);
  if (!mc || typeof mc.registerTool !== "function") return;

  var DAY = 864e5, WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var WDZ = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  function klToday() { return new Date(Date.now() + 8 * 36e5 - 6 * 36e5).toISOString().slice(0, 10); } // the night runs until 6am
  function parseDay(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null; var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.toISOString().slice(0, 10) === s ? d : null; }
  function nice(s, zh) { var d = parseDay(s); return zh ? (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日（" + WDZ[d.getUTCDay()] + "）" : WD[d.getUTCDay()] + " " + d.getUTCDate() + " " + MO[d.getUTCMonth()]; }
  function clock(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); if (!m) return ""; var h = +m[1]; return (h % 12 || 12) + (m[2] === "00" ? "" : ":" + m[2]) + (h >= 12 ? "pm" : "am"); }
  function closedOn(s) { return CFG.closed.filter(function (c) { return s >= c.from && s <= c.to; })[0]; }
  function special(s) { var x = CFG.special[s]; return x && klToday() <= s ? x : null; }
  function text(obj) { return { content: [{ type: "text", text: typeof obj === "string" ? obj : JSON.stringify(obj, null, 2) }] }; }
  function log(name) { try { if (window.gtag) window.gtag("event", "agent_tool", { tool_name: name }); } catch (e) {} }

  var tools = [
    {
      name: "get_line_up",
      title: "Who sings at " + CFG.venue,
      description: "Live band line-up at " + CFG.venue + " (" + CFG.area + "). Returns each night of this week: date, singers, start time, and whether the night is closed for a private event. Give a date (YYYY-MM-DD) for one night. Posters for the next week go up every Monday.",
      inputSchema: { type: "object", properties: { date: { type: "string", description: "Optional. One night, as YYYY-MM-DD (Malaysia time)." } } },
      annotations: { readOnlyHint: true },
      execute: function (input) {
        log("get_line_up");
        var want = input && input.date;
        if (want && !parseDay(want)) return text("Please give the date as YYYY-MM-DD.");
        return fetch(CFG.api, { headers: { accept: "application/json" } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (w) {
          var nights = (w.nights || []).map(function (n) {
            var c = closedOn(n.date);
            return { date: n.date, day: nice(n.date), singers: n.names || null, start: clock(n.startTime) || CFG.bandFrom, closed: c ? c.why : n.restDay ? "Closed that night" : n.privateEvent ? "Closed for a private event" : null, today: n.date === w.today };
          });
          if (want) {
            var one = nights.filter(function (n) { return n.date === want; })[0];
            if (one) return text(one);
            var c = closedOn(want);
            if (c) return text({ date: want, closed: c.why });
            return text("The line-up for " + nice(want) + " is not out yet. There is a live band every night from " + CFG.bandFrom + "; singers are posted every Monday on " + CFG.site + ".");
          }
          return text({ venue: CFG.venue, liveBandEveryNight: "from " + CFG.bandFrom, nights: nights });
        }).catch(function () { return text("The line-up could not be loaded just now. There is a live band every night from " + CFG.bandFrom + ". See " + CFG.site + "."); });
      }
    },
    {
      name: "get_bar_info",
      title: "Facts about " + CFG.venue,
      description: "Facts about " + CFG.venue + ": address, opening hours, live band times, entry, happy hour, minimum spends, menu prices, bottle keeping, age rule, parking, private events and closed days. The text is the bar's own fact sheet (llms.txt).",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: function () {
        log("get_bar_info");
        return fetch("/llms.txt").then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(text)
          .catch(function () { return text(CFG.venue + ", " + CFG.address + ". Open " + CFG.hours + ". WhatsApp " + CFG.phone + ". More at " + CFG.site + "."); });
      }
    },
    {
      name: "prepare_table_booking",
      title: "Prepare a table booking at " + CFG.venue,
      description: "Prepares a WhatsApp booking message for " + CFG.venue + ". It does NOT book by itself: show the message to the guest; the guest sends it in WhatsApp and the bar replies to confirm. No deposit. Tables are held about 15 minutes. Strictly 18+. Returns the message, a link that opens WhatsApp with it, and anything special about that night (closed days, minimum spend).",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", description: "Guest's name for the booking." },
          date: { type: "string", description: "Night of the booking, YYYY-MM-DD (Malaysia time)." },
          time: { type: "string", description: "Arrival time, HH:MM, 24-hour (the bar is open " + CFG.hours + ")." },
          people: { type: "integer", minimum: 1, maximum: 300, description: "Number of people." },
          language: { type: "string", enum: ["en", "zh"], description: "Optional. Language of the message: en (default) or zh." }
        },
        required: ["name", "date", "time", "people"]
      },
      annotations: { readOnlyHint: true },
      execute: function (input) {
        log("prepare_table_booking");
        input = input || {};
        var zh = input.language === "zh", name = String(input.name || "").trim().slice(0, 60), people = Math.round(+input.people);
        var d = parseDay(input.date), t = /^(\d{1,2}):(\d{2})$/.exec(input.time || "");
        if (!name) return text("Please give the guest's name.");
        if (!d) return text("Please give the date as YYYY-MM-DD.");
        if (!t || +t[1] > 23 || +t[2] > 59) return text("Please give the time as HH:MM, 24-hour.");
        if (!(people >= 1)) return text("Please give the number of people.");
        var today = klToday(), last = new Date(Date.parse(today) + 90 * DAY).toISOString().slice(0, 10);
        if (input.date < today) return text("That date has passed.");
        if (input.date > last) return text("Bookings open up to 90 days ahead. Please pick a date before " + nice(last) + ".");
        var c = closedOn(input.date);
        if (c) return text({ booked: false, reason: c.why, date: input.date });
        var mins = +t[1] * 60 + +t[2], open = CFG.open * 60, close = CFG.close * 60;
        if (!(mins >= open || mins < close)) return text("The bar is open " + CFG.hours + ". Please pick a time in those hours.");
        var hhmm = ("0" + t[1]).slice(-2) + ":" + t[2];
        var msg = zh
          ? CFG.hiZh + "，我想订位。\n\n名字：" + name + "\n日期：" + nice(input.date, true) + "\n时间：" + clock(hhmm) + "\n人数：" + people
          : CFG.hi + ", I'd like to book a table.\n\nName : " + name + "\nDate : " + nice(input.date) + "\nTime : " + clock(hhmm) + "\nPax : " + people;
        var notes = ["Not booked yet: the guest must send this message, and the bar replies to confirm.", "No deposit. Tables are held about 15 minutes.", "Strictly 18+."];
        var sp = special(input.date);
        if (sp) notes.unshift(sp);
        if (people > 12) notes.push("For more than 12 people, the bar may suggest part of the venue or a private event: " + CFG.site + "events/");
        return text({ booked: false, whatsappNumber: CFG.phone, message: msg, openWhatsApp: "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent(msg), notes: notes });
      }
    }
  ];

  tools.forEach(function (tool) {
    try { var p = mc.registerTool(tool); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  });
})();
