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
      const target = el.dataset.since
        ? new Date().getFullYear() - parseInt(el.dataset.since, 10)
        : parseInt(el.dataset.count, 10);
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
// The tile expands into the full-screen panel, and — at the same time —
// a clone of the tile's own curve image morphs (position, size, shape)
// into the resting hero orb's exact slot, so the curve visibly becomes
// the globe instead of the two looking like separate, disconnected things.
const neeraTile = document.getElementById("neeraTile");
const neeraTileClone = document.getElementById("neeraTileClone");
const neeraModal = document.getElementById("neeraModal");
const neeraClose = document.getElementById("neeraClose");
const neeraBackdrop = document.getElementById("neeraBackdrop");
const neeraHeroOrb = document.getElementById("neeraHeroOrb");
let neeraTimers = [];

function setNeeraModalRect(rect, radius) {
  neeraModal.style.top = `${rect.top}px`;
  neeraModal.style.left = `${rect.left}px`;
  neeraModal.style.width = `${rect.width}px`;
  neeraModal.style.height = `${rect.height}px`;
  neeraModal.style.borderRadius = radius;
}

function setNeeraCloneRect(rect, radius) {
  neeraTileClone.style.top = `${rect.top}px`;
  neeraTileClone.style.left = `${rect.left}px`;
  neeraTileClone.style.width = `${rect.width}px`;
  neeraTileClone.style.height = `${rect.height}px`;
  neeraTileClone.style.borderRadius = radius;
}

function openNeeraModal() {
  const tileRect = neeraTile.getBoundingClientRect();
  const tileRadius = getComputedStyle(neeraTile).borderRadius;

  neeraTimers.forEach(clearTimeout);
  neeraTimers = [];

  // Measure where the hero orb will actually sit once the modal is full
  // size, by sizing it full-screen with no transition for one instant —
  // this never paints, since nothing yields control in between.
  neeraModal.hidden = false;
  neeraModal.classList.add("no-anim");
  setNeeraModalRect({ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }, "0px");
  void neeraModal.offsetWidth;
  const heroRect = neeraHeroOrb.getBoundingClientRect();

  // Snap back to the tile-sized start state, still with no transition.
  neeraModal.classList.remove("content-visible");
  setNeeraModalRect(tileRect, tileRadius);
  void neeraModal.offsetWidth;

  // Place the clone exactly over the tile's own curve image — identical,
  // so there is no visible seam when it takes over.
  neeraTileClone.classList.remove("morphing");
  neeraTileClone.style.opacity = "1";
  setNeeraCloneRect(tileRect, tileRadius);
  void neeraTileClone.offsetWidth;

  document.body.classList.add("neera-open");

  const content = neeraModal.querySelector(".neera-modal-content");
  if (content) content.scrollTop = 0;

  // Now animate both: the modal expands to fullscreen, and the clone
  // morphs from the tile's curve into the globe's circular slot.
  neeraModal.classList.remove("no-anim");
  setNeeraModalRect({ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }, "0px");

  neeraTileClone.classList.add("morphing");
  setNeeraCloneRect(heroRect, "50%");

  neeraTimers.push(setTimeout(() => {
    neeraModal.classList.add("content-visible");
    neeraTileClone.style.opacity = "0";
  }, 450));

  neeraTimers.push(setTimeout(() => {
    neeraTileClone.classList.remove("morphing");
  }, 700));
}

function closeNeeraModal() {
  const tileRect = neeraTile.getBoundingClientRect();
  const tileRadius = getComputedStyle(neeraTile).borderRadius;
  const heroRect = neeraHeroOrb.getBoundingClientRect();

  document.body.classList.remove("neera-open");
  neeraModal.classList.remove("content-visible");
  neeraModal.querySelectorAll("video").forEach((v) => v.pause());
  neeraTimers.forEach(clearTimeout);
  neeraTimers = [];

  // Bring the clone back at the globe's current position, then morph it
  // back into the tile's curve shape as the panel shrinks.
  neeraTileClone.classList.remove("morphing");
  neeraTileClone.style.opacity = "1";
  setNeeraCloneRect(heroRect, "50%");
  void neeraTileClone.offsetWidth;

  neeraTileClone.classList.add("morphing");
  setNeeraCloneRect(tileRect, tileRadius);

  setNeeraModalRect(tileRect, tileRadius);

  neeraTimers.push(setTimeout(() => {
    neeraModal.hidden = true;
    neeraModal.classList.add("no-anim");
    neeraTileClone.style.opacity = "0";
    neeraTileClone.classList.remove("morphing");
  }, 650));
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
