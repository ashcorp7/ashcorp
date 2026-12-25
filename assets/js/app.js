// AshCorp website — calm, lightweight interactivity (Vanilla JS)
(() => {
  const EMAIL = "ashcorp310@gmail.com";
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  // Dynamic year
  $("year").textContent = new Date().getFullYear();

  // Toast feedback
  let toastTimer = null;
  function toast(text) {
    const el = $("toast");
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  // Theme toggle (dark default, matching original ashcorp.zip)
  const themeBtn = $("theme-toggle");
  const mobileThemeBtn = $("mobile-theme");
  const themeIcon = $("theme-icon");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const SUN = `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`;
  const MOON = `<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>`;

  function applyTheme(mode) {
    root.dataset.theme = mode;
    const isLight = mode === "light";
    themeIcon.innerHTML = isLight ? MOON : SUN;
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    mobileThemeBtn.textContent = isLight ? "Dark mode" : "Light mode";
    if (themeMeta) themeMeta.setAttribute("content", isLight ? "#FFFFFF" : "#0B0B0D");
    try { localStorage.setItem("ac-theme", mode); } catch {}
  }

  let savedTheme = "dark";
  try {
    const stored = localStorage.getItem("ac-theme");
    if (stored === "light" || stored === "dark") savedTheme = stored;
  } catch {}
  applyTheme(savedTheme);

  const toggleTheme = () => applyTheme(root.dataset.theme === "light" ? "dark" : "light");
  themeBtn.addEventListener("click", toggleTheme);
  mobileThemeBtn.addEventListener("click", () => { toggleTheme(); setMenu(false); });

  // Mobile menu
  const menuBtn = $("menu-toggle");
  const mobileMenu = $("mobile-menu");
  function setMenu(open) {
    mobileMenu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", () => setMenu(mobileMenu.hidden));
  mobileMenu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#site-header")) setMenu(false);
  });

  // Active nav link on scroll
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  function onScroll() {
    let current = "";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) current = sec.id;
    }
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Internify quick info modal
  const modal = $("info-modal");
  function setModal(open) {
    modal.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("close-modal").focus();
  }
  $("open-details").addEventListener("click", () => setModal(true));
  $("close-modal").addEventListener("click", () => setModal(false));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) setModal(false);
  });

  // Topic selection & "+ Coming soon" tile jump
  let topic = "Feedback";
  const pills = [...document.querySelectorAll(".topic-pill")];
  function setTopic(next) {
    topic = next;
    pills.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.topic === next)));
  }
  pills.forEach((p) => p.addEventListener("click", () => setTopic(p.dataset.topic)));

  $("tile-next").addEventListener("click", () => {
    setTopic("App idea");
    $("contact").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("c-message").focus(), 420);
  });

  // Copy helper
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      toast(`${label} copied`);
    }
  }

  $("copy-email").addEventListener("click", () => copy(EMAIL, "Email"));

  function formatMsg() {
    const name = $("c-name").value.trim();
    const body = $("c-message").value.trim();
    const subject = `[AshCorp · ${topic}]${name ? ` from ${name}` : ""}`;
    const full = `${body}${name ? `\n\n— ${name}` : ""}`;
    return { subject, full };
  }

  $("copy-message").addEventListener("click", () => {
    if (!$("c-message").value.trim()) {
      toast("Write a short message first");
      $("c-message").focus();
      return;
    }
    const { subject, full } = formatMsg();
    copy(`To: ${EMAIL}\nSubject: ${subject}\n\n${full}`, "Message");
  });

  $("contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!$("c-message").value.trim()) {
      toast("Write a short message first");
      $("c-message").focus();
      return;
    }
    const { subject, full } = formatMsg();
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`;
    toast("Opening mail app…");
  });

  // Escape closes menu & modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenu(false);
      setModal(false);
    }
  });

  // Gentle scroll reveal
  if ("IntersectionObserver" in window) {
    root.classList.add("js");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
