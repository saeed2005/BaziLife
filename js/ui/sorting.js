/* Ascending/descending toggle shared by sortable lists. */
function dirLabel(i, d) {
  document.getElementById(i + "Dir").textContent = d === "desc" ? "↓ نزولی" : "↑ صعودی";
}
for (const k of ["char", "shop"])
  document.getElementById(k + "SortDir").onclick = () => {
    state[k + "Dir"] = state[k + "Dir"] === "desc" ? "asc" : "desc";
    render();
  };
