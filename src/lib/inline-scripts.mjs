// Inline scripts must run before first paint, so they cannot be bundled modules.
// astro.config.mjs hashes these exact strings into the CSP script-src directive.

// Lock the page at the top while the sound gate and intro loader play. The motion bundle marks
// itself with "motion" and clears "loading" when the loader ends; the timeout is a failsafe so
// the page can never stay locked (gate included) if that bundle fails to load.
export const LOADING_GATE =
  'var d=document.documentElement;d.classList.add("loading");try{history.scrollRestoration="manual"}catch(e){}setTimeout(function(){if(!d.classList.contains("motion"))d.classList.remove("loading")},9000);';
