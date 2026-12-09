import { scrollToTarget } from "./core";

// In-page links glide to their section (2s, power2.inOut) instead of jumping.
// Focus moves to the target so keyboard and screen reader users follow.
export const initLinks = () => {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = link?.getAttribute("href")?.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!link || !target) return;
    e.preventDefault();
    if (target instanceof HTMLDetailsElement) target.open = true;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
    scrollToTarget(id === "top" ? 0 : target);
  });
};
