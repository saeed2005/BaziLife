/* Shop page: rewards, categories (drag to reorder), purchases. */
let shopCategory = "all";
function renderShop() {
  let p = player();
  document.getElementById("shopCoins").textContent = fmt(coins(p));
  let counts = {};
  state.shop.forEach((r) => (counts[r.cat] = (counts[r.cat] || 0) + 1));
  let cats = catList();
  let so = document.getElementById("shopSort").value;
  dirLabel("shopSort", state.shopDir);
  document.getElementById("shopFilters").innerHTML =
    `<button data-cat="all" class="${shopCategory === "all" ? "active" : ""}">همه دسته‌ها</button>` +
    cats
      .filter((c) => counts[c])
      .map(
        (c) =>
          `<button data-cat="${esc(c)}" class="${shopCategory === c ? "active" : ""}">${esc(c)} (${counts[c]})</button>`,
      )
      .join("");
  let byName = (a, b) => a.name.localeCompare(b.name, "fa");
  let sorted = [...state.shop].sort(
    {
      cat: (a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat) || byName(a, b),
      price: (a, b) => a.cost - b.cost,
      name: byName,
    }[so],
  );
  if (state.shopDir === "desc") sorted.reverse();
  if (shopCategory !== "all") sorted = sorted.filter((r) => r.cat === shopCategory);
  document.getElementById("shopGrid").innerHTML =
    sorted
      .map(
        (r) =>
          `<div class="card shop-item"><div class="shop-art">${esc(r.icon)}</div><div class="shop-body"><span class="tag">${esc(r.cat)}</span><h3 style="margin-top:9px">${esc(r.name)}</h3><p>${esc(r.desc)}</p><div class="shop-foot"><span class="price">◉ ${fmt(r.cost)} سکه</span><div style="display:flex;gap:5px"><button class="smallbtn" onclick="editReward('${r.id}')">ویرایش</button><button class="smallbtn success" onclick="buyReward('${r.id}')">خرید</button></div></div></div></div>`,
      )
      .join("") ||
    '<div class="empty" style="grid-column:1/-1">در این دسته هنوز پاداشی نیست.</div>';
  let buys = [...p.purchases].reverse();
  document.getElementById("purchaseList").innerHTML = buys.length
    ? buys
        .map(
          (b) =>
            `<div class="mission-row"><div class="char-icon" style="width:34px;height:34px">🎁</div><div class="mission-info"><b>${esc(b.name)}</b><small>${new Date(b.date).toLocaleDateString("fa-IR-u-nu-latn")}</small></div><span class="reward-xp" style="color:${b.status === "bought" ? "var(--red)" : "var(--muted)"}">${b.status === "bought" ? "-" : "در انتظار"} ${b.status === "bought" ? fmt(b.cost) + " سکه" : ""}</span></div>`,
        )
        .join("")
    : '<div class="empty">هنوز خریدی ثبت نشده.</div>';
}
function catList() {
  let have = [...new Set(state.shop.map((r) => r.cat))];
  return [...new Set([...state.catOrder, ...have])];
}
function catField(value) {
  let c = catList();
  return (
    selectField("دسته‌بندی", "cat", [...c.map((x) => [x, x]), ["__new", "＋ دسته جدید"]], value) +
    `<div id="newCat" hidden>${field("نام دسته جدید", "newcat")}</div>`
  );
}
function catValue(d) {
  return d.cat === "__new" ? d.newcat.trim() || "سایر" : d.cat;
}
function buyReward(id) {
  let r = state.shop.find((x) => x.id === id),
    p = player();
  if (coins(p) < r.cost) {
    toast("سکه کافی نداری. چند مأموریت انجام بده!", "موجودی ناکافی", "🪙");
    return;
  }
  modal(
    "تأیید خرید پاداش",
    `<div style="text-align:center;padding:8px 0 14px"><div style="font-size:48px">${esc(r.icon)}</div><h3>${esc(r.name)}</h3><p class="muted" style="font-size:12px">هزینه این پاداش <b style="color:var(--gold)">${fmt(r.cost)} سکه</b> است.</p><p class="muted" style="font-size:11px">موجودی پس از خرید: ${fmt(coins(p) - r.cost)} سکه</p></div>${modalButtons("بله، خریداری کن")}`,
    () => {
      p.purchases.push({
        id: uid(),
        name: r.name,
        cost: r.cost,
        status: "bought",
        date: new Date().toISOString(),
      });
      render();
      toast(`«${r.name}» با موفقیت به دست آمد.`, "خرید موفق", "🎁");
    },
  );
}
function editReward(id) {
  let r = state.shop.find((x) => x.id === id);
  modal(
    "ویرایش پاداش",
    field("نام پاداش", "name", r.name) +
      iconField("آیکن", r.icon, REWARDS) +
      field("توضیح", "desc", r.desc) +
      field("قیمت سکه", "cost", r.cost, "number") +
      catField(r.cat) +
      modalButtons(),
    (d) => {
      Object.assign(r, {
        name: d.name,
        icon: d.icon,
        desc: d.desc,
        cost: Math.max(1, Number(d.cost) || 1),
        cat: catValue(d),
      });
      render();
    },
  );
}
function addReward() {
  modal(
    "افزودن پاداش",
    field("نام پاداش", "name", "پاداش جدید") +
      iconField("آیکن", "🎁", REWARDS) +
      field("توضیح", "desc", "") +
      field("قیمت سکه", "cost", "100", "number") +
      catField("تفریح") +
      modalButtons("افزودن به فروشگاه"),
    (d) => {
      state.shop.push({
        id: uid(),
        name: d.name || "پاداش جدید",
        icon: d.icon || "🎁",
        desc: d.desc,
        cost: Math.max(1, Number(d.cost) || 1),
        cat: catValue(d),
      });
      render();
    },
  );
}
document.getElementById("addReward").onclick = addReward;
document.getElementById("shopSort").onchange = renderShop;
let drag = null,
  dragged = false;
const bar = document.getElementById("shopFilters");
bar.addEventListener("pointerdown", (e) => {
  dragged = false;
  let b = e.target.closest("[data-cat]");
  if (b && b.dataset.cat !== "all") drag = { b, x: e.clientX, y: e.clientY };
});
document.addEventListener("pointermove", (e) => {
  if (!drag || (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 && !dragged)) return;
  dragged = true;
  let t = document.elementFromPoint(e.clientX, e.clientY)?.closest("#shopFilters [data-cat]");
  if (t && t !== drag.b && t.dataset.cat !== "all") {
    let box = t.getBoundingClientRect();
    bar.insertBefore(drag.b, e.clientX > box.left + box.width / 2 ? t : t.nextSibling);
  }
});
const drop = () => {
  if (drag && dragged) {
    state.catOrder = [...bar.children].map((b) => b.dataset.cat).filter((c) => c !== "all");
    save();
    renderShop();
  }
  drag = null;
};
document.addEventListener("pointerup", drop);
document.addEventListener("pointercancel", drop);
document.getElementById("shopFilters").onclick = (e) => {
  let b = e.target.closest("button[data-cat]");
  if (!b || dragged) return;
  shopCategory = b.dataset.cat;
  renderShop();
};
