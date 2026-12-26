// iPhone waiting list: opens the form and stores the address in the Supabase table ios_waitlist.
// The key is the public one; the table only accepts new entries and cannot be read with it.
(function () {
  var URL_ = "https://cqajgxttzovsfsszszvz.supabase.co/rest/v1/ios_waitlist";
  var KEY = "sb_publishable_p6mZbXb8pPkvaiMK0nGBnw_o-aKm8_o";
  var btn = document.getElementById("iosBtn"), form = document.getElementById("waitlist");
  if (!btn || !form) return;
  var input = form.querySelector("input"), send = form.querySelector(".send"), msg = form.querySelector(".msg");

  function say(text, isError) {
    msg.textContent = text; msg.hidden = false; msg.classList.toggle("err", !!isError);
  }
  btn.addEventListener("click", function () {
    form.hidden = !form.hidden;
    btn.setAttribute("aria-expanded", String(!form.hidden));
    if (!form.hidden) input.focus();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = input.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say(form.dataset.bad, true); input.focus(); return; }
    send.disabled = true;
    fetch(URL_, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": KEY, "Prefer": "return=minimal" },
      body: JSON.stringify({ email: email, source: form.dataset.source, lang: form.dataset.lang })
    }).then(function (r) {
      if (!r.ok && r.status !== 409) throw new Error(r.status);  // 409: already on the list
      form.querySelector(".fields").hidden = true;
      say(form.dataset.ok);
      if (r.ok && window.umami) window.umami.track("iPhone-Warteliste eingetragen", { seite: form.dataset.source });
    }).catch(function () { send.disabled = false; say(form.dataset.err, true); });
  });
})();
