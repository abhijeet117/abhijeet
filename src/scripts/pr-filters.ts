// Search, repository filter and sort for the /contributions/ table. State mirrors the URL
// (?q=&repo=&sort=) so a filtered view can be shared. Without JS the full table still renders.

const form = document.querySelector<HTMLFormElement>("[data-filters]");
const tbody = document.querySelector<HTMLTableSectionElement>("[data-rows]");
const count = document.querySelector<HTMLElement>("[data-count]");
const empty = document.querySelector<HTMLElement>("[data-empty]");

if (form && tbody && count && empty) {
  const rows = [...tbody.querySelectorAll<HTMLTableRowElement>("tr")];
  const q = form.elements.namedItem("q") as HTMLInputElement;
  const repo = form.elements.namedItem("repo") as HTMLSelectElement;
  const sort = form.elements.namedItem("sort") as HTMLSelectElement;
  const total = rows.length;

  const sorters: Record<string, (a: HTMLTableRowElement, b: HTMLTableRowElement) => number> = {
    new: (a, b) => (b.dataset.merged ?? "").localeCompare(a.dataset.merged ?? ""),
    old: (a, b) => (a.dataset.merged ?? "").localeCompare(b.dataset.merged ?? ""),
    size: (a, b) => Number(b.dataset.size) - Number(a.dataset.size),
  };

  const apply = () => {
    const needle = q.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      const match = (!repo.value || row.dataset.repo === repo.value) && (!needle || (row.dataset.text ?? "").includes(needle));
      row.hidden = !match;
      if (match) shown++;
    }
    const order = sorters[sort.value] ?? sorters.new!;
    const sorted = [...rows].sort(order);
    if (sorted.some((row, i) => tbody.children[i] !== row)) tbody.append(...sorted);
    count.textContent = `Showing ${shown} of ${total} pull requests`;
    empty.hidden = shown > 0;

    const params = new URLSearchParams();
    if (needle) params.set("q", q.value.trim());
    if (repo.value) params.set("repo", repo.value);
    if (sort.value !== "new") params.set("sort", sort.value);
    const query = params.toString();
    history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
  };

  const params = new URLSearchParams(location.search);
  q.value = params.get("q") ?? "";
  const wantedRepo = params.get("repo");
  if (wantedRepo && [...repo.options].some((o) => o.value === wantedRepo)) repo.value = wantedRepo;
  const wantedSort = params.get("sort");
  if (wantedSort && wantedSort in sorters) sort.value = wantedSort;

  form.classList.remove("is-pending");
  form.addEventListener("input", apply);
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("reset", () => requestAnimationFrame(apply));
  if (location.search) apply();
}

export {};
