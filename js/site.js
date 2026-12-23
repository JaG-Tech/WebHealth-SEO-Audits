const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const quoteLink = (o) => "contact.html?" + new URLSearchParams(o).toString().replace(/\+/g, "%20");

// Phone menu
const menu = $(".menu"), nav = $(".nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
});

// Price builder. Change prices here and in the HTML.
const PRICE = { one: 750, upToFive: 1500, extra: 300, audit: 100 };
const PAGES = ["Home", "Trips", "The boat", "Book", "Captain", "Catches", "Reviews", "Questions", "Marina", "Reports"];
const range = $("#b-pages");
if (range) {
  const deck = $(".deck"), audit = $("#b-audit");
  deck.innerHTML = PAGES.map((p) => `<i>${p}</i>`).join("");
  const update = () => {
    const n = +range.value;
    const cost = n === 1 ? PRICE.one : PRICE.upToFive + Math.max(0, n - 5) * PRICE.extra;
    const days = n === 1 ? "5 business days" : n <= 5 ? "7–10 business days" : "10+ business days";
    range.style.setProperty("--f", ((n - 1) / 9) * 100 + "%");
    $("#b-count").textContent = n === 1 ? "1 page" : n + " pages";
    $("#b-price").textContent = money(cost + (audit.checked ? PRICE.audit : 0));
    $("#b-days").textContent = days;
    $("#b-go").href = quoteLink({ package: audit.checked ? "Build + audit bundle" : "Website build", pages: n });
    $$("i", deck).forEach((c, k) => {
      const on = k < n, mid = (n - 1) / 2, gap = Math.min(64, 330 / n);
      c.style.zIndex = 10 - k;
      c.style.opacity = on ? 1 : 0;
      c.style.transform = `translate(-50%,-50%) translate3d(${(k - mid) * gap * 0.72}px,${(mid - k) * gap * 0.62}px,${on ? -k * 60 : -900}px) rotateX(14deg) rotateY(-26deg)`;
    });
  };
  range.addEventListener("input", update);
  audit.addEventListener("change", update);
  update();
}

// Commission calculator. Each coin is 5% of the fare.
const fare = $("#k-fare");
if (fare) {
  const trips = $("#k-trips"), cut = $("#k-cut"), mine = $(".mine"), theirs = $(".theirs");
  for (const pile of [mine, theirs]) pile.innerHTML = Array.from({ length: 20 }, (_, k) => `<i style="--k:${k}"></i>`).join("");
  const update = () => {
    const each = (+fare.value * +cut.value) / 100, month = each * trips.value, taken = cut.value / 5;
    const pays = Math.ceil(PRICE.one / each);
    for (const r of [fare, trips, cut]) r.style.setProperty("--f", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
    $("#k-fare-o").textContent = money(+fare.value);
    $("#k-trips-o").textContent = trips.value;
    $("#k-cut-o").textContent = cut.value + "%";
    $("#k-trip").textContent = money(each);
    $("#k-month").textContent = money(month);
    $("#k-year").textContent = money(month * 12);
    $("#k-pays").textContent = pays === 1 ? "The commission on one trip covers a $750 website." : `The commission on ${pays} trips covers a $750 website.`;
    $$("i", mine).forEach((c, k) => c.classList.toggle("off", k >= 20 - taken));
    $$("i", theirs).forEach((c, k) => c.classList.toggle("off", k >= taken));
  };
  for (const r of [fare, trips, cut]) r.addEventListener("input", update);
  update();
}

// Layers pull apart as you scroll
const layers = $(".layers");
if (layers) {
  const stack = $(".stack", layers), planes = $$(".lay", layers).reverse(), steps = $$(".lsteps li", layers);
  const show = (i) => {
    planes.forEach((p, k) => { p.classList.toggle("on", k === i); p.classList.toggle("past", k < i); });
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
  };
  show(0);
  if (!calm) {
    const move = () => {
      const r = layers.getBoundingClientRect(), len = r.height - innerHeight;
      if (len <= 0) return;
      const t = Math.min(1, Math.max(0, -r.top / len));
      stack.style.setProperty("--p", Math.min(1, t * 4.5).toFixed(3));
      show(Math.min(3, Math.floor(t * 4)));
    };
    addEventListener("scroll", () => requestAnimationFrame(move), { passive: true });
    addEventListener("resize", move);
    move();
  }
}

// 3D shield: drag to turn it
const spin = $(".spin");
if (spin) {
  const img = $("img", spin), COUNT = 25, frames = [];
  let at = 12, from = null;
  const turn = (f) => {
    at = Math.max(0, Math.min(COUNT - 1, f));
    const fr = frames[Math.round(at)];
    if (fr && fr.complete) img.src = fr.src;
  };
  new IntersectionObserver((e, ob) => {
    if (!e[0].isIntersecting) return;
    ob.disconnect();
    for (let k = 0; k < COUNT; k++) (frames[k] = new Image()).src = `img/spin/${String(k).padStart(2, "0")}.webp`;
  }, { rootMargin: "600px" }).observe(spin);
  spin.addEventListener("pointerdown", (e) => { from = { x: e.clientX, at }; spin.setPointerCapture(e.pointerId); });
  spin.addEventListener("pointermove", (e) => { if (from) turn(from.at + (e.clientX - from.x) / 14); });
  for (const n of ["pointerup", "pointercancel"]) spin.addEventListener(n, () => (from = null));
  spin.turn = (f) => {
    if (calm) return turn(f);
    const a = at, t0 = performance.now();
    const go = (t) => { const k = Math.min(1, (t - t0) / 600); turn(a + (f - a) * (1 - (1 - k) ** 3)); if (k < 1 && !from) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  };
}

// 60 second website check
const quiz = $("#quiz");
if (quiz) {
  const ASK = [
    ["Does your charter have its own website?", ""],
    ["Can customers book or request a trip on it?", "How customers book with you directly"],
    ["Do you show up when you Google fishing charters in your city?", "Whether nearby customers can find you"],
    ["Is it fast and easy to use on a phone?", "How your site works on phones"],
    ["Do you know when its security was last checked?", "Whether an attacker could get in"],
  ];
  let answers = [];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = (text, cls, fn) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };
  const result = () => {
    if (answers[0] === false) return { h: "Start with a one page site", p: "A one page site is $750 and takes 5 business days. It gives customers a place to see your trips and book with you directly.", pick: "Website build", go: "Get a website quote", pages: 1 };
    if (answers[1] === false) return { h: "Your site needs a way to book", p: "Without one, regulars may go back to a booking site. Send me your web address and I'll tell you if yours needs a fix or a rebuild. I'd look at:", pick: "Website build", go: "Get a free quote" };
    if (answers[2] === false) return { h: "The Local Business Bundle fits you", p: "It covers the whole site, plus how you show up in local searches. $249–299. I'd look at:", pick: "Local Business Bundle" };
    if (answers[4] === false) return { h: "A Standard audit fits you", p: "It covers security, Google ranking, speed, phones and accessibility. $199–249. I'd look at:", pick: "Standard audit" };
    if (answers.includes(false)) return { h: "A Starter audit fits you", p: "It covers Google ranking, speed and phones. $99–149. I'd look at:", pick: "Starter audit" };
    return { h: "Your site sounds healthy", p: "If you want to be sure, a Standard audit checks it all for $199–249.", pick: "Standard audit" };
  };
  const draw = (focus) => {
    const n = answers.length, done = n === ASK.length || answers[0] === false;
    quiz.replaceChildren();
    const m = el("div", "meter"); m.setAttribute("aria-hidden", "true");
    ASK.forEach((_, k) => m.append(el("i", k < n || done ? "on" : "")));
    const q = el("p", "q", done ? result().h : ASK[n][0]); q.tabIndex = -1;
    quiz.append(m, q);
    const row = el("div", "row");
    if (done) {
      const r = result();
      quiz.append(el("p", "lede", r.p));
      const list = el("ul", "ticks");
      if (r.pages !== 1) answers.forEach((a, k) => a === false && list.append(el("li", "", ASK[k][1])));
      if (list.children.length) quiz.append(list);
      const a = el("a", "btn", r.go || "Get a free quote"); a.href = quoteLink(r.pages ? { package: r.pick, pages: r.pages } : { package: r.pick });
      row.append(a, button("Start over", "back", () => { answers = []; draw(true); }));
    } else {
      const say = (v) => () => { answers.push(v); draw(true); };
      row.append(button("Yes", "btn", say(true)), button(n ? "No, or not sure" : "Not yet", "btn line", say(false)));
      if (n) row.append(button("Back", "back", () => { answers.pop(); draw(true); }));
    }
    quiz.append(row);
    if (focus) q.focus({ preventScroll: true });
    if (spin && focus) spin.turn(done ? 12 : [12, 19, 5, 21, 3][n]);
  };
  draw(false);
}

// Work images lean toward the pointer
if (!calm && matchMedia("(hover: hover)").matches)
  $$(".tilt").forEach((t) => {
    const area = t.parentElement;
    area.addEventListener("pointermove", (e) => {
      const r = area.getBoundingClientRect();
      t.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 22 + "deg");
      t.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 14 + "deg");
    });
    area.addEventListener("pointerleave", () => { t.style.removeProperty("--ry"); t.style.removeProperty("--rx"); });
  });

// Quote buttons at the bottom of phone screens, once the first screen is behind you
const dock = $(".dock");
if (dock) {
  const check = () => dock.classList.toggle("show", scrollY > innerHeight * 0.9);
  addEventListener("scroll", check, { passive: true });
  check();
}
