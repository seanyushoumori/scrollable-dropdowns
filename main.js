/**
 * Scrollable Dropdowns — caps tall Radix Select menus so they fit on screen and scroll.
 *
 * The game's dropdowns rely on `--radix-select-content-available-height` for their
 * max-height, but that variable isn't set, so with many options (e.g. the train-type
 * selector after installing train packs) the list expands to its full height and runs
 * off-screen. We inject a CSS cap + a visible scrollbar.
 */
(function () {
  const api = window.SubwayBuilderAPI;
  const STYLE_ID = "scrollable-dropdowns-style";
  const TAG = "[Scrollable Dropdowns]";

  function inject() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      [data-slot="select-content"],
      [role="listbox"] {
        max-height: min(55vh, 560px) !important;
      }
      [data-radix-select-viewport] {
        max-height: min(55vh, 560px) !important;
        overflow-y: auto !important;
        scrollbar-width: thin !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
    console.log(`${TAG} CSS injected`);
  }

  inject(); // run immediately on load
  try { api?.hooks?.onMapReady?.(() => { inject(); console.log(`${TAG} v1.0.0 ready`); }); } catch { /* ignore */ }
})();
