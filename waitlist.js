// 1. Channel: ?utm_source=… from posters, posts and press links is passed on to Google Play and to
//    internal links, so installs can be told apart. Nothing is stored on the device.
// 2. iPhone waiting list: the function "waitlist" sends a confirmation e-mail (double opt-in).
(function () {
  var API = "https://cqajgxttzovsfsszszvz.supabase.co/functions/v1/waitlist";
  var KEY = "sb_publishable_p6mZbXb8pPkvaiMK0nGBnw_o-aKm8_o";
  var form = document.getElementById("waitlist"), btn = document.getElementById("iosBtn");
  var q = new URLSearchParams(location.search);
  function clean(v) { return (v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40); }
  var channel = clean(q.get("utm_source")), medium = clean(q.get("utm_medium")) || "link";
  var page = form ? form.dataset.source : "website";

  if (channel) {
    document.querySelectorAll('a[href*="play.google.com/store/apps"]').forEach(function (a) {
      var u = new URL(a.href);
      u.searchParams.set("referrer", "utm_source=" + channel + "&utm_medium=" + medium + "&utm_campaign=" + page);
      a.href = u.toString();
      a.setAttribute("data-umami-event-kanal", channel);
    });
    document.querySelectorAll("a[href]").forEach(function (a) {
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || a.getAttribute("href").charAt(0) === "#") return;
      u.searchParams.set("utm_source", channel); u.searchParams.set("utm_medium", medium);
      a.href = u.toString();
    });
    if (btn) btn.setAttribute("data-umami-event-kanal", channel);
  }

  if (!btn || !form) return;
  var input = form.querySelector("input[type=email]"), send = form.querySelector(".send"), msg = form.querySelector(".msg");
  function say(text, isError) {
    msg.textContent = text; msg.hidden = false; msg.classList.toggle("err", !!isError);
  }
  btn.addEventListener("click", function () {
    form.hidden = !form.hidden;
    btn.setAttribute("aria-expanded", String(!form.hidden));
    if (!form.hidden && !form.querySelector(".fields").hidden) input.focus();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = input.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say(form.dataset.bad, true); input.focus(); return; }
    send.disabled = true;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": KEY },
      body: JSON.stringify({ action: "join", email: email, source: page, channel: channel, lang: form.dataset.lang, website: form.elements.website.value })
    }).then(function (r) {
      if (r.status === 400) { send.disabled = false; say(form.dataset.bad, true); return; }
      if (!r.ok) throw new Error(r.status);
      form.querySelector(".fields").hidden = true;
      say(form.dataset.ok.replace("%s", email));
      if (window.umami) window.umami.track("iPhone-Warteliste angefragt", { seite: page, kanal: channel || "direkt" });
    }).catch(function () { send.disabled = false; say(form.dataset.err, true); });
  });
})();
