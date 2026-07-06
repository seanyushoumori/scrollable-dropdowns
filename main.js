/**
 * Scrollable Dropdowns — makes long Radix menus usable.
 *
 *  1. Caps tall dropdowns to a scrollable height. Two cases:
 *     - Radix Select (1.3.x + anything still using it): its
 *       max-h-(--radix-select-content-available-height) never resolves, so the
 *       content expands to full height and runs off-screen.
 *     - Radix DropdownMenu (1.4.x track/train builder selectors): ships
 *       `overflow-hidden` with no max-height, so a long list (e.g. the train-type
 *       selector with packs installed) grows past the screen and can't scroll.
 *  2. Adds a search box to long menus so you can type to filter instead of
 *     scrolling dozens of options.
 *
 * Works across game versions: it targets the union of both DOM shapes, so
 * whichever the current build uses gets fixed and the other selectors are inert.
 */
(function () {
  const api = window.SubwayBuilderAPI;
  const STYLE_ID = "scrollable-dropdowns-style";
  const TAG = "[Scrollable Dropdowns]";
  const VERSION = "1.2.0";
  const MIN_OPTIONS_FOR_SEARCH = 8; // skip search on short menus (shape, colour, …)

  // Any popover list we might need to cap/scroll — Select content/viewport (old)
  // and DropdownMenu content (new). Kept in one place so CSS + JS stay in sync.
  const CONTENT_SEL =
    '[data-radix-menu-content],[data-slot="select-content"],[role="menu"],[role="listbox"]';
  const OPTION_SEL = '[role="menuitem"],[role="option"]';

  function injectCSS() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      /* 1.4.x Radix DropdownMenu (track/train builder selectors): overflow-hidden
         + no max-height -> long lists overflow the screen unscrollably. */
      [data-radix-menu-content],
      [role="menu"] {
        max-height: min(60vh, 600px) !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scrollbar-width: thin !important;
      }
      /* 1.3.x Radix Select. */
      [data-slot="select-content"],
      [role="listbox"] {
        max-height: min(60vh, 600px) !important;
      }
      [data-radix-select-viewport] {
        max-height: min(55vh, 560px) !important;
        overflow-y: auto !important;
        scrollbar-width: thin !important;
      }
      .sd-search {
        position: sticky; top: 0; z-index: 2;
        flex: 0 0 auto; width: 100%; box-sizing: border-box;
        padding: 6px 8px; margin: 0 0 2px; border: 0;
        border-bottom: 1px solid rgba(127,127,127,0.25);
        background: var(--popover, var(--primary-foreground, #1b1b1b)); color: inherit;
        font: inherit; outline: none; border-radius: 4px 4px 0 0;
      }
      .sd-search::placeholder { opacity: 0.55; }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // Add a filter box to an open menu/list (sits, sticky, above the scrolling area).
  function enhance(content) {
    if (content.querySelector(":scope > .sd-search")) return; // already done
    const options = () => [...content.querySelectorAll(OPTION_SEL)];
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
    // Let Radix handle navigation keys; swallow the rest so its type-ahead
    // (both Select and Menu have one) doesn't fight our typing.
    input.addEventListener("keydown", (e) => {
      if (["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab"].includes(e.key)) return;
      e.stopPropagation();
    });
    // Keep focus/typing in the box (Radix would otherwise steal focus to an item).
    input.addEventListener("pointerdown", (e) => e.stopPropagation());
    input.addEventListener("focus", (e) => e.stopPropagation());

    content.insertBefore(input, content.firstChild);
    // Radix focuses the content/first item on open; win the focus race so the
    // user can type immediately. Re-assert once in case Radix grabs it back.
    setTimeout(() => input.focus(), 60);
    setTimeout(() => { if (document.activeElement !== input) input.focus(); }, 180);
  }

  // Radix mounts a fresh content node each time a menu opens — watch for it.
  let last = null;
  function tick() {
    const content = document.querySelector(CONTENT_SEL);
    if (content && content !== last) { try { enhance(content); } catch (e) { console.log(`${TAG} enhance error`, e); } }
    last = content;
  }

  injectCSS();
  setInterval(tick, 150);
  try { api?.hooks?.onMapReady?.(() => { injectCSS(); console.log(`${TAG} v${VERSION} ready`); }); } catch { /* ignore */ }
  console.log(`${TAG} v${VERSION} loaded`);
})();
