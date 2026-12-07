const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

if (header && toggle && nav) {
  const links = [...nav.querySelectorAll("a")];
  const label = toggle.querySelector(".visually-hidden");
  const collapseQuery = window.matchMedia("(max-width: 680px)");

  const pageName = () => {
    const last = location.pathname.split("/").filter(Boolean).pop() || "index.html";
    if (!last.includes(".")) return "index.html";
    return last;
  };

  const linkPage = (href) => {
    const path = href.split("#")[0].split("?")[0];
    if (!path || path === "/" || path.endsWith("/")) return "index.html";
    return path.split("/").pop();
  };

  const samePage = (href) => {
    const path = href.split("#")[0].split("?")[0];
    if (!path) return true;
    return linkPage(path) === pageName();
  };

  const sectionLinks = () =>
    links.flatMap((link) => {
      const href = link.getAttribute("href") || "";
      const hash = href.split("#")[1];
      if (!hash || !samePage(href)) return [];
      const section = document.getElementById(hash);
      return section ? [{ link, section }] : [];
    });

  const clearCurrent = () => {
    links.forEach((link) => {
      link.classList.remove("is-current");
      link.removeAttribute("aria-current");
    });
  };

  const markPage = () => {
    const file = pageName();
    links.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href.includes("#")) return;
      if (linkPage(href) === file) {
        link.classList.add("is-current");
        link.setAttribute("aria-current", "page");
      }
    });
  };

  const markSection = (active) => {
    clearCurrent();
    if (!active) {
      markPage();
      return;
    }
    active.link.classList.add("is-current");
    active.link.setAttribute("aria-current", "location");
  };

  const highlight = () => {
    const sections = sectionLinks();
    const hash = location.hash.slice(1);
    const hashed = sections.find(({ section }) => section.id === hash);
    if (hashed) {
      markSection(hashed);
      return;
    }

    const readingLine = window.scrollY + header.offsetHeight + 24;
    const current = sections
      .filter(({ section }) => section.offsetTop <= readingLine)
      .sort((a, b) => b.section.offsetTop - a.section.offsetTop)[0];

    markSection(current || null);
  };

  const setOpen = (open) => {
    const collapsed = header.classList.contains("is-collapsed");
    const next = collapsed && open;
    nav.classList.toggle("is-open", next);
    toggle.classList.toggle("is-open", next);
    toggle.setAttribute("aria-expanded", String(next));
    if (label) label.textContent = next ? "Close menu" : "Menu";
  };

  const syncCollapsed = () => {
    header.classList.toggle("is-collapsed", collapseQuery.matches);
    if (!collapseQuery.matches) setOpen(false);
  };

  const syncStuck = () => {
    header.classList.toggle("is-stuck", window.scrollY > 4);
  };

  toggle.addEventListener("click", () => {
    setOpen(!nav.classList.contains("is-open"));
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      setOpen(false);
      window.setTimeout(highlight, 0);
    });
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("is-open")) return;
    if (header.contains(event.target)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  collapseQuery.addEventListener("change", syncCollapsed);
  window.addEventListener("scroll", () => {
    syncStuck();
    highlight();
  }, { passive: true });
  window.addEventListener("hashchange", highlight);

  syncCollapsed();
  syncStuck();
  highlight();
}
