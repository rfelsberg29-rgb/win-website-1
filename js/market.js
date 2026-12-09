(function () {
  const STALLS = [
    { name: "Red Bowl", kind: "noodles", price: "budget", seat: "counter", heat: "mild", cost: "$9", time: "8 min", note: "Soy noodles with greens and a jammy egg. The mild one if you are eating with someone who hates chili." },
    { name: "Night Broth", kind: "noodles", price: "mid", seat: "table", heat: "hot", cost: "$14", time: "12 min", note: "A dark spicy broth. Ask them to leave the chili oil on the side if you want the flavor without the burn." },
    { name: "Coal Skewer", kind: "grill", price: "budget", seat: "takeaway", heat: "hot", cost: "$8", time: "6 min", note: "Three skewers in a paper tray. Eat them walking. The glaze is sweet, then hot." },
    { name: "Lemon Cart", kind: "drink", price: "budget", seat: "takeaway", heat: "mild", cost: "$4", time: "2 min", note: "Salted lemon soda. The cart is the first thing you see from the gate." },
    { name: "Sugar Window", kind: "sweet", price: "mid", seat: "counter", heat: "mild", cost: "$7", time: "5 min", note: "Warm sesame cake and a small pot of tea. Four stools, so it fills up after 8." },
    { name: "Steam Bun", kind: "snack", price: "budget", seat: "takeaway", heat: "mild", cost: "$6", time: "4 min", note: "Two buns, pork or mushroom. The mushroom one is the one vegetarians actually like." },
    { name: "Copper Pan", kind: "grill", price: "mid", seat: "table", heat: "mild", cost: "$16", time: "14 min", note: "A shared plate of grilled vegetables and rice. Good if two people want one thing." },
    { name: "Chili Oil Club", kind: "noodles", price: "mid", seat: "counter", heat: "hot", cost: "$13", time: "10 min", note: "Cold noodles, a lot of chili crisp, cucumber. Not a starter. It is the meal." },
    { name: "Mango Ice", kind: "sweet", price: "budget", seat: "takeaway", heat: "mild", cost: "$5", time: "3 min", note: "Shaved ice, mango, condensed milk. Closes when the mango runs out, usually near 10." },
    { name: "Late Rice", kind: "grill", price: "budget", seat: "table", heat: "mild", cost: "$11", time: "11 min", note: "Crisped rice, egg, and whatever vegetable they grilled that afternoon." },
    { name: "Ginger Fizz", kind: "drink", price: "budget", seat: "counter", heat: "mild", cost: "$5", time: "3 min", note: "Fresh ginger soda. Sharp enough that it works after a spicy bowl." },
    { name: "Sesame Fold", kind: "snack", price: "budget", seat: "takeaway", heat: "mild", cost: "$5", time: "3 min", note: "A thin pancake folded around sesame and brown sugar. One is a snack. Two is dinner if you are not hungry." },
    { name: "Fire Plate", kind: "grill", price: "splurge", seat: "table", heat: "hot", cost: "$22", time: "18 min", note: "The expensive stall. A hot plate for two, meant to stay at the table. Put your name in when you arrive." },
    { name: "Coconut Custard", kind: "sweet", price: "mid", seat: "table", heat: "mild", cost: "$8", time: "6 min", note: "Warm custard in a small bowl. Sit down. It tips if you walk with it." },
    { name: "Herb Tea", kind: "drink", price: "budget", seat: "counter", heat: "mild", cost: "$4", time: "4 min", note: "Mint, chrysanthemum, or ginger. They will tell you which one is steeping." },
    { name: "Black Pepper Noodle", kind: "noodles", price: "splurge", seat: "table", heat: "hot", cost: "$18", time: "15 min", note: "Hand-pulled noodles, black pepper, and a slow broth. Worth the wait if you are staying past 9." },
  ];

  const KINDS = { noodles: "Noodles", grill: "Grill", sweet: "Sweet", drink: "Drink", snack: "Snack" };
  const PRICES = { budget: "$", mid: "$$", splurge: "$$$" };
  const SEATS = { counter: "Counter", table: "Table", takeaway: "Takeaway" };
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
      <p class="stall-kicker"><span>${KINDS[stall.kind]}</span><span>${stall.cost}</span></p>
      <h2>${stall.name}</h2>
      <p class="pills">
        <span class="pill">${PRICES[stall.price]}</span>
        <span class="pill">${SEATS[stall.seat]}</span>
        <span class="pill">${HEATS[stall.heat]}</span>
      </p>
      <p>${stall.note}</p>
      <p class="stall-meta">Usually ready in ${stall.time}.</p>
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
