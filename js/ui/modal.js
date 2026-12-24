/* Generic modal dialog and form-field builders. */
function iconField(label, value, list) {
  return `<div class="field"><label>${label}</label><input type="hidden" name="${list === PEOPLE && label === "آواتار" ? "avatar" : "icon"}" value="${esc(value)}"><div class="icons">${[...new Set([value, ...list])].map((i) => `<button type="button" class="${i === value ? "on" : ""}" onclick="pickIcon(this)">${esc(i)}</button>`).join("")}</div></div>`;
}
function pickIcon(b) {
  b.parentNode.previousElementSibling.value = b.textContent;
  [...b.parentNode.children].forEach((x) => x.classList.toggle("on", x === b));
}
function modal(title, body, submit) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = body;
  document.getElementById("modalBack").classList.add("show");
  let typeSelect = document.querySelector('#modalBody select[name="type"]');
  if (typeSelect) {
    const syncFreq = () => {
      let wrap = document.getElementById("frequencyField");
      if (wrap) wrap.classList.toggle("hidden", typeSelect.value !== "routine");
    };
    typeSelect.addEventListener("change", syncFreq);
    syncFreq();
  }
  let cs = document.querySelector('#modalBody select[name="cat"]');
  if (cs) {
    let f = () => (document.getElementById("newCat").hidden = cs.value !== "__new");
    cs.onchange = f;
    f();
  }
  document.getElementById("modalSubmit")?.addEventListener("click", () => {
    let data = {};
    document.querySelectorAll("#modalBody [name]").forEach((x) => (data[x.name] = x.value));
    if (submit(data) !== false) closeModal();
  });
}
function closeModal() {
  document.getElementById("modalBack").classList.remove("show");
}
function field(label, name, value = "", type = "text", extra = "") {
  return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`;
}
function selectField(label, name, opts, value) {
  return `<div class="field"><label>${label}</label><select name="${name}">${opts.map((o) => `<option value="${esc(o[0])}" ${o[0] === value ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select></div>`;
}
function modalButtons(label = "ذخیره") {
  return `<div class="modal-actions"><button class="ghostbtn" type="button" onclick="closeModal()">انصراف</button><button class="primary" type="button" id="modalSubmit">${label}</button></div>`;
}
document.getElementById("modalClose").onclick = closeModal;
document.getElementById("modalBack").onclick = (e) => {
  if (e.target.id === "modalBack") closeModal();
};
