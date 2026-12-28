(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     0. Live Bangkok Local Time (Asia/Bangkok, GMT+7)
     ------------------------------------------------------------------------ */
  const bangkokTimeEl = document.getElementById("bangkok-time");
  if (bangkokTimeEl) {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Bangkok",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const updateClock = () => {
      bangkokTimeEl.textContent = formatter.format(new Date());
    };
    updateClock();
    setInterval(updateClock, 15000);
  }

  /* ------------------------------------------------------------------------
     1. Click-to-Copy Email (strelioff.com "Email copied!" interaction)
     ------------------------------------------------------------------------ */
  const emailLinks = Array.from(document.querySelectorAll(".copy-email"));

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  };

  emailLinks.forEach((link) => {
    const originalLabel = link.textContent.trim();
    const email = link.dataset.email || "hello@setkyaw.com";
    let resetTimer = null;

    link.addEventListener("click", async (event) => {
      // Allow Cmd/Ctrl+click to trigger native mailto
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();
      try {
        await copyText(email);
        link.textContent = "Email copied!";
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          link.textContent = originalLabel;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. Editorial Lightbox for Inspecting Logo Marks
     ------------------------------------------------------------------------ */
  const tiles = Array.from(document.querySelectorAll("button.tile[data-src]"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCount = document.getElementById("lightbox-count");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const closeTriggers = Array.from(document.querySelectorAll("[data-close-lightbox]"));

  let activeIndex = -1;
  let lastFocused = null;

  const renderLightbox = (index) => {
    if (tiles.length === 0) return;
    activeIndex = (index + tiles.length) % tiles.length;
    const tile = tiles[activeIndex];
    const title = tile.dataset.title || "";
    const src = tile.dataset.src || "";

    lightboxImg.src = src;
    lightboxImg.alt = `${title} logo`;
    lightboxTitle.textContent = title;
    lightboxCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(tiles.length).padStart(2, "0")}`;
  };

  const openLightbox = (index) => {
    lastFocused = document.activeElement;
    renderLightbox(index);
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    document.getElementById("lightbox-close")?.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  tiles.forEach((tile, index) => {
    tile.addEventListener("click", () => openLightbox(index));
  });

  prevBtn?.addEventListener("click", () => renderLightbox(activeIndex - 1));
  nextBtn?.addEventListener("click", () => renderLightbox(activeIndex + 1));
  closeTriggers.forEach((el) => el.addEventListener("click", closeLightbox));

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderLightbox(activeIndex - 1);
    if (event.key === "ArrowRight") renderLightbox(activeIndex + 1);
  });
})();
