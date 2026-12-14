(function () {
  const STALLS = [
    { name: "Red Bowl", kind: "noodles", price: "budget", seat: "counter", heat: "mild", cost: "$9" },
    { name: "Night Broth", kind: "noodles", price: "mid", seat: "table", heat: "hot", cost: "$14" },
    { name: "Coal Skewer", kind: "grill", price: "budget", seat: "takeaway", heat: "hot", cost: "$8" },
    { name: "Lemon Cart", kind: "drink", price: "budget", seat: "takeaway", heat: "mild", cost: "$4" },
    { name: "Sugar Window", kind: "sweet", price: "mid", seat: "counter", heat: "mild", cost: "$7" },
    { name: "Steam Bun", kind: "snack", price: "budget", seat: "takeaway", heat: "mild", cost: "$6" },
    { name: "Fire Plate", kind: "grill", price: "splurge", seat: "table", heat: "hot", cost: "$22" },
    { name: "Herb Tea", kind: "drink", price: "budget", seat: "counter", heat: "mild", cost: "$4" },
  ];

  const KINDS = { noodles: "Noodles", grill: "Grill", sweet: "Sweet", drink: "Drink", snack: "Snack" };
  const SEATS = { counter: "Counter", table: "Table", takeaway: "Walk" };
  const HEATS = { mild: "Mild", hot: "Hot" };

  const grid = document.querySelector("#stall-grid");
  const form = document.querySelector("#market-filters");
  const count = document.querySelector("#filter-count");
  const empty = document.querySelector("#filter-empty");
  const clearButton = document.querySelector("#clear-filters");

  if (!grid || !form) return;

  const cards = STALLS.map((stall) => {
    const article = document.createElement("article");
    article.className = "stall-card";
    article.innerHTML = `
      <p class="stall-kicker">${KINDS[stall.kind]}</p>
      <h2>${stall.name}</h2>
      <p class="stall-meta">${stall.cost} · ${SEATS[stall.seat]} · ${HEATS[stall.heat]}</p>
    `;
    grid.appendChild(article);
    return article;
  });

  const checked = (name) =>
    [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);

  const apply = () => {
    const kind = checked("kind");
    const price = checked("price");
    const seat = checked("seat");
    const heat = checked("heat");
    let shown = 0;

    STALLS.forEach((stall, index) => {
      const ok =
        (kind.length === 0 || kind.includes(stall.kind)) &&
        (price.length === 0 || price.includes(stall.price)) &&
        (seat.length === 0 || seat.includes(stall.seat)) &&
        (heat.length === 0 || heat.includes(stall.heat));
      cards[index].hidden = !ok;
      if (ok) shown += 1;
    });

    count.textContent = shown === 1 ? "1 stall" : `${shown} stalls`;
    empty.hidden = shown !== 0;
  };

  form.addEventListener("change", apply);
  clearButton.addEventListener("click", () => {
    form.querySelectorAll("input").forEach((input) => {
      input.checked = false;
    });
    apply();
  });

  apply();
})();
