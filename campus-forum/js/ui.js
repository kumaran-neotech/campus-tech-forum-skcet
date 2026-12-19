export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeUrl(url) {
  try {
    const parsed = new URL(String(url || "").trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
  } catch {}
  return "#";
}

export function showToast(message, type = "info") {
  let stack = document.getElementById("toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toast-stack";
    stack.className = "fixed bottom-5 right-5 z-[120] flex flex-col gap-2 pointer-events-none max-w-sm";
    document.body.appendChild(stack);
  }

  const styles = {
    success: "border-emerald-200 bg-white text-emerald-800",
    error: "border-red-200 bg-white text-red-700",
    info: "border-zinc-200 bg-zinc-950 text-white"
  };

  const dot = {
    success: "bg-emerald-500",
    error: "bg-red-500",
    info: "bg-sky-400"
  };

  const toast = document.createElement("div");
  toast.className = `pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium shadow-xl transition-all duration-300 translate-y-3 opacity-0 ${styles[type] || styles.info}`;
  toast.innerHTML = `<span class="h-2 w-2 shrink-0 rounded-full ${dot[type] || dot.info}"></span><span>${escapeHtml(message)}</span>`;
  stack.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-3", "opacity-0");
  });

  setTimeout(() => {
    toast.classList.add("translate-y-2", "opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
window.showToast = showToast;

// 1. Hairline Top Reading Progress Bar
function initScrollProgress() {
  const bar = document.createElement("div");
  bar.id = "scroll-progress";
  bar.style.cssText =
    "position:fixed;top:0;left:0;height:2px;width:0%;z-index:100;background:linear-gradient(90deg,#2563eb,#06b6d4,#10b981);transition:width 0.08s linear;pointer-events:none;";
  document.body.appendChild(bar);

  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min((window.scrollY / docHeight) * 100, 100) : 0;
    bar.style.width = `${pct}%`;
  }, { passive: true });
}

// 2. Slide-Down Mobile Drawer Menu
function initMobileMenu() {
  const toggles = document.querySelectorAll("[data-mobile-toggle]");
  const menu = document.getElementById("mobile-menu");
  if (!menu || toggles.length === 0) return;

  toggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isOpen = !menu.classList.contains("hidden");
      menu.classList.toggle("hidden", isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.add("hidden");
    });
  });
}

// 3. Ctrl+K / Cmd+K Command Palette
const COMMANDS = [
  { title: "Home", desc: "Overview, live stats & collaborators", href: "index.html", tag: "PAGE" },
  { title: "Join Forum / Register", desc: "Become a 2026–27 cohort member", href: "register.html", tag: "ACTION" },
  { title: "Events & Admissions", desc: "Season 01 waitlist, RSVPs & status check", href: "events.html", tag: "EVENTS" },
  { title: "Track Roadmaps & Kits", desc: "Siemens EDA, Embedded, Edge AI & Cloud guides", href: "tracks.html", tag: "LEARN" },
  { title: "Member Project Showcase", desc: "Browse or submit campus engineering builds", href: "showcase.html", tag: "BUILD" },
  { title: "Get Member Card", desc: "Look up and download your digital badge", href: "id-card.html", tag: "CARD" },
  { title: "Admin Console", desc: "Admissions queue, directory & partners", href: "admin.html", tag: "ORG" }
];

function initCommandPalette() {
  const modal = document.createElement("div");
  modal.id = "cmd-palette";
  modal.className = "fixed inset-0 z-[110] hidden items-start justify-center bg-zinc-950/40 px-4 pt-24 backdrop-blur-sm";
  modal.innerHTML = `
    <div class="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
      <div class="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5">
        <svg class="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/>
        </svg>
        <input id="cmd-input" type="text" placeholder="Jump to a page or tool..."
          class="w-full bg-transparent text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none" />
        <kbd class="hidden rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline">ESC</kbd>
      </div>
      <div id="cmd-list" class="max-h-80 overflow-y-auto p-2"></div>
      <div class="flex items-center justify-between border-t border-zinc-100 bg-zinc-50 px-4 py-2 text-[11px] text-zinc-500">
        <span>Campus Tech Forum • SKCET</span>
        <span>↑ ↓ to navigate • ↵ to open</span>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const input = modal.querySelector("#cmd-input");
  const list = modal.querySelector("#cmd-list");
  let activeIndex = 0;
  let filtered = [...COMMANDS];

  function render() {
    if (filtered.length === 0) {
      list.innerHTML = `<p class="px-3 py-6 text-center text-xs text-zinc-500">No matching destinations.</p>`;
      return;
    }
    list.innerHTML = filtered
      .map(
        (c, i) => `
        <a href="${c.href}" data-idx="${i}"
          class="flex items-center justify-between rounded-xl px-3.5 py-2.5 transition ${
            i === activeIndex ? "bg-zinc-100 text-zinc-950" : "text-zinc-700 hover:bg-zinc-50"
          }">
          <div>
            <p class="text-xs font-semibold text-zinc-950">${escapeHtml(c.title)}</p>
            <p class="text-[11px] text-zinc-500">${escapeHtml(c.desc)}</p>
          </div>
          <span class="rounded-full bg-zinc-200/70 px-2 py-0.5 font-mono text-[10px] text-zinc-600">${escapeHtml(c.tag)}</span>
        </a>`
      )
      .join("");
  }

  function openPalette() {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    input.value = "";
    filtered = [...COMMANDS];
    activeIndex = 0;
    render();
    setTimeout(() => input.focus(), 20);
  }

  function closePalette() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  document.querySelectorAll("[data-open-cmd]").forEach((btn) => btn.addEventListener("click", openPalette));

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closePalette();
  });

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = COMMANDS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
    );
    activeIndex = 0;
    render();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (modal.classList.contains("hidden")) openPalette();
      else closePalette();
      return;
    }
    if (modal.classList.contains("hidden")) return;

    if (e.key === "Escape") closePalette();
    if (e.key === "ArrowDown" && filtered.length) {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % filtered.length;
      render();
    }
    if (e.key === "ArrowUp" && filtered.length) {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
      render();
    }
    if (e.key === "Enter" && filtered[activeIndex]) {
      window.location.href = filtered[activeIndex].href;
    }
  });
}

initScrollProgress();
initMobileMenu();
initCommandPalette();
