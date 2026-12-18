/* =========================================================
   STRIPE PAYMENT LINKS — paste each link between the quotes.
   While a value is an empty string, that service's "Buy now"
   button opens an email to CONTACT_EMAIL instead.
   ========================================================= */
const STRIPE_LINKS = {
  "dating-profile": "",   // AI Dating Profile Makeover — $19
  "resume":         "",   // AI Resume and Cover Letter — $29
  "storybook":      "",   // Custom Kids' Storybook — $15
  "meal-workout":   "",   // AI Meal and Workout Plan — $24
  "travel":         "",   // AI Travel Itinerary — $19
  "budget":         "",   // AI Budget and Debt Plan — $24
  "chatbot":        ""    // Small Business AI Chatbot Setup — $149
};

const CONTACT_EMAIL = "jaimelpratt@gmail.com";

/* ---------------- Service catalog ---------------- */
const SERVICES = [
  { id: "chatbot", name: "Small Business AI Chatbot Setup", category: "Business", price: 149,
    delivery: "Live in 5 business days", featured: true,
    desc: "An AI chat assistant installed on your website, answering customer questions 24/7." },
  { id: "dating-profile", name: "AI Dating Profile Makeover", category: "Dating", price: 19,
    delivery: "Email within 48 hrs",
    desc: "AI rewrites your bio and prompts and picks your best photos." },
  { id: "resume", name: "AI Resume and Cover Letter", category: "Career", price: 29,
    delivery: "Within 48 hrs",
    desc: "An AI-tailored resume and cover letter for the job you want, reviewed by a person." },
  { id: "storybook", name: "Custom Kids' Storybook", category: "Family", price: 15,
    delivery: "PDF within 48 hrs",
    desc: "A personalized, illustrated bedtime story starring your child." },
  { id: "meal-workout", name: "AI Meal and Workout Plan", category: "Health", price: 24,
    delivery: "PDF within 48 hrs",
    desc: "A 4-week plan built around your goals and food preferences." },
  { id: "travel", name: "AI Travel Itinerary", category: "Travel", price: 19,
    delivery: "PDF within 48 hrs",
    desc: "A day-by-day plan for your dates and budget." },
  { id: "budget", name: "AI Budget and Debt Plan", category: "Money", price: 24,
    delivery: "PDF within 48 hrs",
    desc: "A monthly budget and payoff plan built from the numbers you share." }
];

/* ---------------- Helpers ---------------- */
function mailtoFor(subject, body) {
  return "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) +
    (body ? "&body=" + encodeURIComponent(body) : "");
}
function buyHref(s) {
  const link = (STRIPE_LINKS[s.id] || "").trim();
  return link || mailtoFor("Order: " + s.name,
    "Hi! I'd like to order the " + s.name + " ($" + s.price + ").\n\nMy name:\nBest way to reach me:\n");
}
function esc(t) {
  return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------------- Render catalog ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("grid");
  const chips = document.getElementById("chips");
  const search = document.getElementById("search");
  const empty = document.getElementById("empty");
  const select = document.getElementById("od-service");
  if (!grid) return;

  let active = "All";
  const cats = ["All", ...new Set(SERVICES.map(s => s.category))];

  chips.innerHTML = cats.map(c =>
    `<button type="button" class="chip${c === "All" ? " is-active" : ""}" data-cat="${esc(c)}" aria-pressed="${c === "All"}">${esc(c)}</button>`
  ).join("");

  grid.innerHTML = SERVICES.map(s => {
    const live = !!(STRIPE_LINKS[s.id] || "").trim();
    return `
    <article class="card${s.featured ? " card--featured" : ""}" data-cat="${esc(s.category)}"
      data-text="${esc((s.name + " " + s.category + " " + s.desc).toLowerCase())}">
      <div class="card__top">
        <span class="tag">${esc(s.category)}</span>
        ${s.featured ? '<span class="badge">Featured</span>' : ""}
      </div>
      <h3 class="card__title">${esc(s.name)}</h3>
      <p class="card__desc">${esc(s.desc)}</p>
      <p class="card__delivery"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.4 3.3 2-1 1.7L11 13V7h2v5.4Z"/></svg>${esc(s.delivery)}</p>
      <div class="card__foot">
        <span class="price">$${s.price}</span>
        <a class="btn btn--primary" href="${esc(buyHref(s))}"${live ? ' target="_blank" rel="noopener"' : ""}>Buy now</a>
      </div>
    </article>`;
  }).join("");

  if (select) {
    select.innerHTML = '<option value="">Choose a service…</option>' +
      SERVICES.map(s => `<option value="${esc(s.name)}">${esc(s.name)} — $${s.price}</option>`).join("");
  }

  function apply() {
    const q = (search.value || "").trim().toLowerCase();
    let shown = 0;
    grid.querySelectorAll(".card").forEach(card => {
      const ok = (active === "All" || card.dataset.cat === active) && (!q || card.dataset.text.includes(q));
      card.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown !== 0;
  }
  chips.addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if (!b) return;
    active = b.dataset.cat;
    chips.querySelectorAll(".chip").forEach(c => {
      const on = c === b;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", on);
    });
    apply();
  });
  search.addEventListener("input", apply);

  /* Order-details form -> mailto */
  const form = document.getElementById("order-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(form);
      const service = f.get("service") || "My order";
      const body =
        "Service: " + service + "\n" +
        "Name: " + (f.get("name") || "") + "\n" +
        "Email used at checkout: " + (f.get("email") || "") + "\n\n" +
        "Details:\n" + (f.get("details") || "") + "\n\n" +
        "(I'll attach any photos or files to this email.)";
      window.location.href = mailtoFor("Order details: " + service, body);
    });
  }
});
