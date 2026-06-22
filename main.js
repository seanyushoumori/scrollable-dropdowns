/**
 * Scrollable Dropdowns — makes long Radix Select menus usable.
 *
 *  1. Caps tall dropdowns to a scrollable height (the game's
 *     max-h-(--radix-select-content-available-height) never resolves, so without
 *     this they expand to full height and run off-screen).
 *  2. Adds a search box to long dropdowns (e.g. the train-type selector with packs)
 *     so you can type to filter instead of scrolling ~90 options.
 */
(function () {
  const api = window.SubwayBuilderAPI;
  const STYLE_ID = "scrollable-dropdowns-style";
  const TAG = "[Scrollable Dropdowns]";
  const VERSION = "1.1.0";
  const MIN_OPTIONS_FOR_SEARCH = 8; // skip search on short menus (shape, colour, …)

  function injectCSS() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      [data-slot="select-content"],
      [role="listbox"] {
        max-height: min(55vh, 560px) !important;
      }
      [data-radix-select-viewport] {
        max-height: min(50vh, 520px) !important;
        overflow-y: auto !important;
        scrollbar-width: thin !important;
      }
      .sd-search {
        flex: 0 0 auto; width: 100%; box-sizing: border-box;
        padding: 6px 8px; border: 0; border-bottom: 1px solid rgba(127,127,127,0.25);
        background: var(--primary-foreground, #1b1b1b); color: inherit;
        font: inherit; outline: none;
      }
      .sd-search::placeholder { opacity: 0.55; }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // Add a filter box to an open Select.Content (sits above the scrolling viewport).
  function enhance(content) {
    if (content.querySelector(":scope > .sd-search")) return; // already done
    const options = () => [...content.querySelectorAll('[role="option"]')];
    if (options().length < MIN_OPTIONS_FOR_SEARCH) return;

    const input = document.createElement("input");
    input.className = "sd-search";
    input.type = "text";
    input.placeholder = "Search…";
    input.setAttribute("autocomplete", "off");

    const filter = () => {
      const q = input.value.trim().toLowerCase();
      for (const o of options()) {
        const match = !q || (o.textContent || "").toLowerCase().includes(q);
        o.style.display = match ? "" : "none";
      }
    };
    input.addEventListener("input", filter);
    // Let Radix handle navigation keys; swallow the rest so its type-ahead doesn't fight us.
    input.addEventListener("keydown", (e) => {
      if (["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab"].includes(e.key)) return;
      e.stopPropagation();
    });
    // Keep typing in the box (Radix would otherwise steal focus to the listbox).
    input.addEventListener("pointerdown", (e) => e.stopPropagation());

    content.insertBefore(input, content.firstChild);
    setTimeout(() => input.focus(), 60);
  }

  // Radix mounts a fresh content node each time a Select opens — watch for it.
  let last = null;
  function tick() {
    const content = document.querySelector('[data-slot="select-content"]') || document.querySelector('[role="listbox"]');
    if (content && content !== last) { try { enhance(content); } catch (e) { console.log(`${TAG} enhance error`, e); } }
    last = content;
  }

  injectCSS();
  setInterval(tick, 150);
  try { api?.hooks?.onMapReady?.(() => { injectCSS(); console.log(`${TAG} v${VERSION} ready`); }); } catch { /* ignore */ }
  console.log(`${TAG} v${VERSION} loaded`);
})();
