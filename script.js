// Helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* Year */
$("#year").textContent = new Date().getFullYear();

/* Mobile nav */
const navToggle = $("#navToggle");
const nav = $("#nav");

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("nav--open");
  navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

// Close nav on link click (mobile)
$$(".nav a").forEach(a => {
  a.addEventListener("click", () => {
    nav.classList.remove("nav--open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

/* Reveal on scroll */
const revealEls = $$(".reveal");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("reveal--active");
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("reveal--active"));
}

/* Gallery carousel controls + counter */
const carousel = $("#galleryCarousel");
const prevBtn = $("#prevBtn");
const nextBtn = $("#nextBtn");
const counter = $("#carouselCounter");

function getActiveIndex() {
  const items = $$(".carouselItem", carousel);
  const scrollLeft = carousel.scrollLeft;
  let bestIdx = 0;
  let bestDist = Infinity;

  items.forEach((item, idx) => {
    const dist = Math.abs(item.offsetLeft - scrollLeft);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });

  return bestIdx;
}

function updateCarouselUI() {
  const items = $$(".carouselItem", carousel);
  const idx = getActiveIndex();
  counter.textContent = `${idx + 1} / ${items.length}`;

  prevBtn.disabled = idx === 0;
  nextBtn.disabled = idx === items.length - 1;
}

function scrollToIndex(idx) {
  const items = $$(".carouselItem", carousel);
  const target = items[idx];
  if (!target) return;
  carousel.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
}

prevBtn.addEventListener("click", () => {
  const idx = getActiveIndex();
  scrollToIndex(Math.max(0, idx - 1));
});

nextBtn.addEventListener("click", () => {
  const items = $$(".carouselItem", carousel);
  const idx = getActiveIndex();
  scrollToIndex(Math.min(items.length - 1, idx + 1));
});

let t;
carousel.addEventListener("scroll", () => {
  window.clearTimeout(t);
  t = window.setTimeout(updateCarouselUI, 90);
});

window.addEventListener("resize", updateCarouselUI);
window.addEventListener("load", updateCarouselUI);

/* Booking form -> WhatsApp message */
const bookingForm = $("#bookingForm");

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const data = new FormData(bookingForm);
  const name = (data.get("name") || "").toString().trim();
  const phone = (data.get("phone") || "").toString().trim();
  const age = (data.get("age") || "").toString().trim();
  const level = (data.get("level") || "Beginner").toString().trim();
  const time = (data.get("time") || "").toString().trim();
  const notes = (data.get("notes") || "").toString().trim();

  const lines = [
    `Hi BRS Equestrian Centre, I'd like to book a riding lesson.`,
    ``,
    `Name: ${name}`,
    `My number: ${phone}`,
    age ? `Rider age: ${age}` : null,
    `Skill level: ${level}`,
    time ? `Preferred day/time: ${time}` : null,
    notes ? `Notes: ${notes}` : null,
    ``,
    `Thank you!`
  ].filter(Boolean);

  const msg = encodeURIComponent(lines.join("\n"));
  const url = `https://wa.me/27827696930?text=${msg}`;
  window.open(url, "_blank", "noopener,noreferrer");
});