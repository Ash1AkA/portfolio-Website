// ===== Custom cursor =====
const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

if (!isTouchDevice) {
  document.body.classList.add("has-custom-cursor");

  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  const hoverTargets = "a, button, input, textarea, .project-card, .skill-card, .neera-tile";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(hoverTargets)) cursorRing.classList.add("hovering");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(hoverTargets)) cursorRing.classList.remove("hovering");
  });
  window.addEventListener("mousedown", () => cursorRing.classList.add("clicking"));
  window.addEventListener("mouseup", () => cursorRing.classList.remove("clicking"));

  document.addEventListener("mouseleave", () => {
    cursorDot.style.opacity = "0";
    cursorRing.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    cursorDot.style.opacity = "1";
    cursorRing.style.opacity = "0.6";
  });
}

// ===== Mobile nav toggle =====
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
  navToggle.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
  });
});

// ===== Active nav link on scroll =====
const sections = document.querySelectorAll("main section[id]");
const navItems = document.querySelectorAll(".nav-link");

const setActiveLink = () => {
  let current = sections[0]?.id;
  const scrollPos = window.scrollY + 120;

  sections.forEach((section) => {
    if (scrollPos >= section.offsetTop) {
      current = section.id;
    }
  });

  navItems.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
};

window.addEventListener("scroll", setActiveLink);
setActiveLink();

// ===== Reveal on scroll =====
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
revealEls.forEach((el) => revealObserver.observe(el));

// ===== Typed role text =====
const roles = [
  "Software Engineering Student",
  "Web Developer",
  "Problem Solver",
  "Avid Gamer",
];
const typedEl = document.getElementById("typed");
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const current = roles[roleIndex];

  if (!deleting) {
    charIndex++;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1400);
      return;
    }
  } else {
    charIndex--;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }

  setTimeout(typeLoop, deleting ? 40 : 80);
}
typeLoop();

// ===== Stat count-up =====
const statEls = document.querySelectorAll(".stat-value");
const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || "";
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        el.textContent = `${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      statObserver.unobserve(el);
    });
  },
  { threshold: 0.4 }
);
statEls.forEach((el) => statObserver.observe(el));

// ===== Neera full-screen showcase modal =====
const neeraTile = document.getElementById("neeraTile");
const neeraModal = document.getElementById("neeraModal");
const neeraClose = document.getElementById("neeraClose");
const neeraBackdrop = document.getElementById("neeraBackdrop");
const neeraFlyingOrb = document.getElementById("neeraFlyingOrb");
const neeraHeroOrb = document.getElementById("neeraHeroOrb");
const neeraFadeEls = document.querySelectorAll(".neera-fade-in");
let neeraFlightTimers = [];

function openNeeraModal() {
  const tileRect = neeraTile.getBoundingClientRect();

  // Start state: a huge circle, mostly below the tile, so only its top
  // rim peeks into view — matching the horizon-curve look of the tile
  // background. This is the same "planet" that then shrinks and rises
  // into the small centered hero orb, like Neera's own rise animation.
  const bigSize = Math.max(window.innerWidth, window.innerHeight) * 1.7;
  const peek = 110; // how far the rim sits above the tile's bottom edge
  const startX = tileRect.left + tileRect.width / 2;
  const rimY = tileRect.bottom - peek;
  const startCenterY = rimY + bigSize / 2;

  neeraModal.hidden = false;
  requestAnimationFrame(() => neeraModal.classList.add("open"));
  document.body.classList.add("neera-open");

  neeraHeroOrb.classList.remove("visible");
  neeraFadeEls.forEach((el) => el.classList.remove("visible"));

  // place the flying orb at the huge start size/position with no transition yet
  neeraFlyingOrb.classList.remove("flying");
  neeraFlyingOrb.style.opacity = "1";
  neeraFlyingOrb.style.width = `${bigSize}px`;
  neeraFlyingOrb.style.height = `${bigSize}px`;
  neeraFlyingOrb.style.transform = `translate(${startX - bigSize / 2}px, ${startCenterY - bigSize / 2}px)`;

  // force a reflow so the start position is committed before we animate
  void neeraFlyingOrb.offsetWidth;

  const heroRect = neeraHeroOrb.getBoundingClientRect();
  const endSize = heroRect.width || 220;
  const endX = heroRect.left + heroRect.width / 2;
  const endY = heroRect.top + heroRect.height / 2;

  neeraFlyingOrb.classList.add("flying");
  neeraFlyingOrb.style.width = `${endSize}px`;
  neeraFlyingOrb.style.height = `${endSize}px`;
  neeraFlyingOrb.style.transform = `translate(${endX - endSize / 2}px, ${endY - endSize / 2}px)`;

  neeraFlightTimers.push(setTimeout(() => {
    neeraFadeEls.forEach((el) => el.classList.add("visible"));
  }, 1250));

  neeraFlightTimers.push(setTimeout(() => {
    neeraHeroOrb.classList.add("visible");
    neeraFlyingOrb.style.opacity = "0";
  }, 1650));
}

function closeNeeraModal() {
  neeraModal.classList.remove("open");
  document.body.classList.remove("neera-open");
  neeraModal.querySelectorAll("video").forEach((v) => v.pause());
  neeraFlightTimers.forEach(clearTimeout);
  neeraFlightTimers = [];
  neeraFlyingOrb.classList.remove("flying");
  neeraFlyingOrb.style.opacity = "0";
  setTimeout(() => { neeraModal.hidden = true; }, 350);
}

neeraTile.addEventListener("click", openNeeraModal);
neeraTile.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openNeeraModal();
  }
});
neeraClose.addEventListener("click", closeNeeraModal);
neeraBackdrop.addEventListener("click", closeNeeraModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !neeraModal.hidden) closeNeeraModal();
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Contact form (static site: opens a pre-filled email) =====
const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  const subject = encodeURIComponent(`Portfolio contact from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:geesara.akash835@gmail.com?subject=${subject}&body=${body}`;

  formNote.textContent = "Opening your email client…";
  contactForm.reset();
});
