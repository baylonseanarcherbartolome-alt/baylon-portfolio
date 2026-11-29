document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const iconMoon = document.getElementById("icon-moon");
  const iconSun = document.getElementById("icon-sun");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyEmailLabel = document.getElementById("copy-email-label");
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const yearEl = document.getElementById("year");

  // 1. Dynamic Footer Year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Dark/Light Theme Toggle (defaults to dark mode to match the UI)
  const savedTheme = localStorage.getItem("portfolio-theme");
  const initialDark = savedTheme ? savedTheme === "dark" : true;

  const applyTheme = (isDark) => {
    html.classList.toggle("dark", isDark);
    if (iconMoon && iconSun) {
      iconMoon.classList.toggle("hidden", !isDark);
      iconSun.classList.toggle("hidden", isDark);
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
    }
  };

  applyTheme(initialDark);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextDark = !html.classList.contains("dark");
      applyTheme(nextDark);
      localStorage.setItem("portfolio-theme", nextDark ? "dark" : "light");
    });
  }

  // 3. Mobile Navigation Drawer
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.add("hidden");
      menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
      const isHidden = mobileMenu.classList.toggle("hidden");
      menuToggle.setAttribute("aria-expanded", String(!isHidden));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) {
        closeMenu();
      }
    });
  }

  // 3b. Active Navigation Link Highlight on Scroll
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            const active = link.getAttribute("href") === id;
            link.classList.toggle("text-blue-700", active);
            link.classList.toggle("dark:text-sky-400", active);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 4. Copy Email to Clipboard
  if (copyEmailBtn && copyEmailLabel) {
    const emailAddress = copyEmailBtn.dataset.email || "baylon.seanarcherbartolome@filamer.edu.ph";
    let resetTimer = null;

    copyEmailBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(emailAddress);
        }
        copyEmailLabel.textContent = "Copied to clipboard!";
      } catch {
        copyEmailLabel.textContent = emailAddress;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyEmailLabel.textContent = emailAddress;
      }, 2000);
    });
  }

  // 5. Contact Form Submission
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();

      formStatus.textContent = name
        ? `Thanks, ${name}! Your message has been sent.`
        : "Thanks! Your message has been sent.";
      formStatus.classList.remove("hidden");
      contactForm.reset();
    });
  }

  // 6. Certificate Image Lightbox Modal
  const certModal = document.getElementById("cert-modal");
  const certModalTitle = document.getElementById("cert-modal-title");
  const certModalIssuer = document.getElementById("cert-modal-issuer");
  const certModalImg = document.getElementById("cert-modal-img");
  const certModalFallback = document.getElementById("cert-modal-fallback");
  const certModalFallbackPath = document.getElementById("cert-modal-fallback-path");
  const certModalOpenLink = document.getElementById("cert-modal-open-link");
  const certModalClose = document.getElementById("cert-modal-close");

  const closeCertModal = () => {
    if (!certModal) return;
    certModal.classList.add("hidden");
    certModal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
  };

  const openCertModal = ({ src, title, issuer }) => {
    if (!certModal || !certModalImg) return;
    if (certModalTitle) certModalTitle.textContent = title || "Certificate";
    if (certModalIssuer) certModalIssuer.textContent = issuer || "";
    if (certModalOpenLink) certModalOpenLink.href = src || "#";

    if (certModalFallback) certModalFallback.classList.add("hidden");
    certModalImg.classList.remove("hidden");

    certModalImg.onerror = () => {
      certModalImg.classList.add("hidden");
      if (certModalFallback) certModalFallback.classList.remove("hidden");
      if (certModalFallbackPath) {
        certModalFallbackPath.textContent = `Add your image file at: ${src}`;
      }
    };

    certModalImg.alt = title ? `${title} certificate` : "Certificate preview";
    certModalImg.src = src;

    certModal.classList.remove("hidden");
    certModal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
  };

  if (certModalClose) {
    certModalClose.addEventListener("click", closeCertModal);
  }
  if (certModal) {
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) closeCertModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && certModal && !certModal.classList.contains("hidden")) {
      closeCertModal();
    }
  });

  document.querySelectorAll("[data-cert-image]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openCertModal({
        src: trigger.dataset.certImage || "",
        title: trigger.dataset.certTitle || "Certificate",
        issuer: trigger.dataset.certIssuer || "",
      });
    });
  });
});
