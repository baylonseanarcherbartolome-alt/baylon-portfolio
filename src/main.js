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

  // 6. Interactive Project Demo Modal
  const modal = document.getElementById("demo-modal");
  const modalTitle = document.getElementById("demo-modal-title");
  const modalBody = document.getElementById("demo-modal-body");
  const modalClose = document.getElementById("demo-modal-close");

  const closeModal = () => {
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
  };

  const openModal = (title, renderFn) => {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = "";
    renderFn(modalBody);
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
  };

  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });

  // Mini Demo: Todo List (with localStorage)
  const renderTodoDemo = (container) => {
    const STORAGE_KEY = "sean-portfolio-todos";
    let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || [
      { id: 1, text: "Finish Tailwind CSS portfolio", done: true },
      { id: 2, text: "Practice JavaScript array methods", done: false },
      { id: 3, text: "Push latest project to GitHub", done: false },
    ];

    const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));

    container.innerHTML = `
      <form id="demo-todo-form" class="flex gap-2">
        <input id="demo-todo-input" type="text" placeholder="Add a new task..." class="flex-1 rounded-lg border border-slate-400/50 bg-[#d5dce6] px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none dark:border-blue-400/20 dark:bg-[#0d1221] dark:text-white dark:focus:border-sky-400" />
        <button type="submit" class="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-blue-600 dark:bg-blue-500 dark:text-white dark:hover:bg-blue-400">Add</button>
      </form>
      <ul id="demo-todo-list" class="mt-4 space-y-2"></ul>
    `;

    const listEl = container.querySelector("#demo-todo-list");
    const formEl = container.querySelector("#demo-todo-form");
    const inputEl = container.querySelector("#demo-todo-input");

    const draw = () => {
      listEl.innerHTML = "";
      todos.forEach((item) => {
        const li = document.createElement("li");
        li.className =
          "flex items-center justify-between rounded-lg border border-slate-400/40 bg-[#d5dce6] px-3 py-2 text-xs dark:border-white/[0.07] dark:bg-[#0d1221]";
        li.innerHTML = `
          <label class="flex cursor-pointer items-center gap-2.5">
            <input type="checkbox" ${item.done ? "checked" : ""} class="accent-teal-600 dark:accent-teal-400" />
            <span class="${item.done ? "line-through text-slate-500" : "text-slate-900 dark:text-slate-200"}"></span>
          </label>
          <button type="button" class="text-slate-600 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400">Delete</button>
        `;
        li.querySelector("span").textContent = item.text;
        li.querySelector("input").addEventListener("change", () => {
          item.done = !item.done;
          save();
          draw();
        });
        li.querySelector("button").addEventListener("click", () => {
          todos = todos.filter((t) => t.id !== item.id);
          save();
          draw();
        });
        listEl.appendChild(li);
      });
    };

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = inputEl.value.trim();
      if (!text) return;
      todos.unshift({ id: Date.now(), text, done: false });
      inputEl.value = "";
      save();
      draw();
    });

    draw();
  };

  // Mini Demo: Weather App
  const renderWeatherDemo = (container) => {
    const cities = {
      Toronto: { temp: 18, condition: "Partly Cloudy", humidity: "58%", wind: "14 km/h", icon: "⛅" },
      Tokyo: { temp: 22, condition: "Clear Skies", humidity: "51%", wind: "11 km/h", icon: "☀️" },
      London: { temp: 14, condition: "Light Rain", humidity: "79%", wind: "19 km/h", icon: "🌧️" },
      "New York": { temp: 20, condition: "Breezy & Mild", humidity: "62%", wind: "16 km/h", icon: "🌤️" },
    };

    container.innerHTML = `
      <div class="flex flex-wrap gap-2">
        ${Object.keys(cities)
          .map(
            (city) =>
              `<button type="button" data-city="${city}" class="weather-city-btn rounded-lg border border-slate-400/45 bg-[#d5dce6] px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-teal-700 dark:border-white/[0.08] dark:bg-[#0d1221] dark:text-slate-200">${city}</button>`
          )
          .join("")}
      </div>
      <div id="weather-card" class="mt-4 rounded-xl border border-slate-400/40 bg-[#d5dce6] p-5 dark:border-white/[0.08] dark:bg-[#0d1221]"></div>
    `;

    const card = container.querySelector("#weather-card");
    const renderCity = (name) => {
      const w = cities[name];
      card.innerHTML = `
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-wider text-teal-800 dark:text-teal-300">${name}</p>
            <p class="mt-1 text-3xl font-bold text-slate-900 dark:text-white">${w.temp}°C</p>
            <p class="text-xs text-slate-700 dark:text-slate-400">${w.condition}</p>
          </div>
          <span class="text-4xl" aria-hidden="true">${w.icon}</span>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-3 border-t border-slate-400/40 pt-3 text-xs dark:border-white/[0.07]">
          <div><span class="text-slate-600 dark:text-slate-400">Humidity:</span> <strong class="text-slate-900 dark:text-slate-200">${w.humidity}</strong></div>
          <div><span class="text-slate-600 dark:text-slate-400">Wind:</span> <strong class="text-slate-900 dark:text-slate-200">${w.wind}</strong></div>
        </div>
      `;
    };

    container.querySelectorAll(".weather-city-btn").forEach((btn) => {
      btn.addEventListener("click", () => renderCity(btn.dataset.city));
    });

    renderCity("Toronto");
  };

  // Mini Demo: Personal Recipe Book
  const renderRecipesDemo = (container) => {
    const recipes = [
      { title: "Avocado Egg Toast", time: "10 min", tags: ["Breakfast", "Quick"] },
      { title: "Rainbow Quinoa Bowl", time: "25 min", tags: ["Lunch", "Vegan"] },
      { title: "Chocolate Chia Pudding", time: "15 min", tags: ["Dessert", "No-Bake"] },
      { title: "Garlic Herb Pasta", time: "20 min", tags: ["Dinner", "Comfort"] },
    ];

    container.innerHTML = `
      <input id="recipe-search" type="search" placeholder="Search recipes or tags (e.g. vegan, quick)..." class="w-full rounded-lg border border-slate-400/50 bg-[#d5dce6] px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none dark:border-white/[0.1] dark:bg-[#0d1221] dark:text-white" />
      <div id="recipe-grid" class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2"></div>
    `;

    const input = container.querySelector("#recipe-search");
    const grid = container.querySelector("#recipe-grid");

    const draw = (q = "") => {
      const term = q.trim().toLowerCase();
      const filtered = recipes.filter(
        (r) => r.title.toLowerCase().includes(term) || r.tags.some((t) => t.toLowerCase().includes(term))
      );

      grid.innerHTML = filtered.length
        ? filtered
            .map(
              (r) => `
            <div class="rounded-lg border border-slate-400/40 bg-[#d5dce6] p-3 dark:border-white/[0.07] dark:bg-[#0d1221]">
              <p class="text-xs font-semibold text-slate-900 dark:text-white">${r.title}</p>
              <p class="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">⏱ ${r.time}</p>
              <div class="mt-2 flex flex-wrap gap-1">
                ${r.tags
                  .map(
                    (t) =>
                      `<span class="rounded bg-teal-900/10 px-1.5 py-0.5 text-[10px] font-medium text-teal-900 dark:bg-teal-500/15 dark:text-teal-300">${t}</span>`
                  )
                  .join("")}
              </div>
            </div>`
            )
            .join("")
        : `<p class="col-span-full text-xs text-slate-600 dark:text-slate-400">No matching recipes found.</p>`;
    };

    input.addEventListener("input", () => draw(input.value));
    draw();
  };

  // Mini Demo: Interactive Calculator
  const renderCalculatorDemo = (container) => {
    let current = "0";
    let previous = null;
    let operator = null;
    let resetNext = false;

    const buttons = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", ".", "+"];

    container.innerHTML = `
      <div class="rounded-xl border border-slate-400/40 bg-[#d5dce6] p-4 dark:border-white/[0.08] dark:bg-[#0d1221]">
        <div id="calc-display" class="mb-3 rounded-lg bg-[#e2e7ef] px-3 py-3 text-right font-mono text-xl font-bold text-slate-900 dark:bg-[#111727] dark:text-white">0</div>
        <div class="grid grid-cols-4 gap-2">
          ${buttons
            .map((b) => {
              const isOp = ["/", "*", "-", "+"].includes(b);
              const cls = isOp
                ? "bg-teal-900/15 text-teal-900 dark:bg-teal-500/20 dark:text-teal-300 border-teal-800/25 dark:border-teal-500/30"
                : "bg-[#e2e7ef] text-slate-900 dark:bg-[#161e33] dark:text-slate-100 border-slate-400/40 dark:border-white/[0.07]";
              return `<button type="button" data-key="${b}" class="calc-btn rounded-lg border py-2.5 text-sm font-semibold transition hover:opacity-85 ${cls}">${b}</button>`;
            })
            .join("")}
          <button type="button" data-key="=" class="calc-btn col-span-4 rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-slate-100 hover:bg-blue-600 dark:bg-blue-500 dark:text-white dark:hover:bg-blue-400">=</button>
        </div>
      </div>
    `;

    const display = container.querySelector("#calc-display");

    const compute = () => {
      if (previous === null || !operator) return current;
      const a = parseFloat(previous);
      const b = parseFloat(current);
      if (operator === "+") return String(Number((a + b).toFixed(8)));
      if (operator === "-") return String(Number((a - b).toFixed(8)));
      if (operator === "*") return String(Number((a * b).toFixed(8)));
      if (operator === "/") return b === 0 ? "Error" : String(Number((a / b).toFixed(8)));
      return current;
    };

    container.querySelectorAll(".calc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.key;
        if (key === "C") {
          current = "0";
          previous = null;
          operator = null;
          resetNext = false;
        } else if (["+", "-", "*", "/"].includes(key)) {
          if (operator && !resetNext) {
            current = compute();
          }
          previous = current;
          operator = key;
          resetNext = true;
        } else if (key === "=") {
          current = compute();
          previous = null;
          operator = null;
          resetNext = true;
        } else if (key === ".") {
          if (resetNext) {
            current = "0.";
            resetNext = false;
          } else if (!current.includes(".")) {
            current += ".";
          }
        } else {
          if (current === "0" || current === "Error" || resetNext) {
            current = key;
            resetNext = false;
          } else {
            current += key;
          }
        }
        display.textContent = current;
      });
    });
  };

  document.querySelectorAll("[data-demo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.demo;
      if (type === "todo") openModal("Simple Todo List App · Live Preview", renderTodoDemo);
      if (type === "weather") openModal("Weather App · Live Preview", renderWeatherDemo);
      if (type === "recipes") openModal("Personal Recipe Book · Live Preview", renderRecipesDemo);
      if (type === "calculator") openModal("Interactive Calculator · Live Preview", renderCalculatorDemo);
    });
  });

  // 7. Certificate Image Lightbox Modal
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
