// Quote form. Sends to the Cloudflare Worker in /api.
const QUOTE_API_URL = "https://jag-tech-quote-api.jaydenaj2003.workers.dev/quote";
const EMAIL = "jaydenaj2003@gmail.com";

const form = document.getElementById("quote-form");
const statusEl = document.getElementById("quote-status");

// Quote buttons link here with their choice, e.g. contact.html?package=Website%20build&pages=4
const wanted = new URLSearchParams(location.search);
if ([...form.package.options].some((o) => o.value === wanted.get("package"))) form.package.value = wanted.get("package");
const pages = parseInt(wanted.get("pages"), 10);
if (pages >= 1 && pages <= 10) form.message.value = `I'm interested in a ${pages} page website.`;

const say = (kind, text) => {
  statusEl.className = kind;
  statusEl.textContent = text;
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector("button");
  const data = Object.fromEntries(new FormData(form));

  // People type "mysite.com"; the API needs the https:// in front.
  data.url = data.url.trim();
  if (data.url && !/^https?:\/\//i.test(data.url)) data.url = "https://" + data.url;

  const badName = !data.name.trim();
  const badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim());
  form.elements.name.setAttribute("aria-invalid", badName);
  form.email.setAttribute("aria-invalid", badEmail);
  if (badName || badEmail) {
    say("err", badName ? "Please enter your name." : "Please enter a valid email address.");
    (badName ? form.elements.name : form.email).focus();
    return;
  }

  btn.disabled = true;
  say("", "Sending…");
  try {
    const res = await fetch(QUOTE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const out = await res.json();
    if (!res.ok || !out.ok) {
      say("err", out.error || `That didn't send. Please email me at ${EMAIL}.`);
      return;
    }
    form.reset();
    say("ok", "Thanks, I got it. I'll reply within 24 hours.");
  } catch {
    say("err", `That didn't send. Please email me at ${EMAIL}.`);
  } finally {
    btn.disabled = false;
  }
});
