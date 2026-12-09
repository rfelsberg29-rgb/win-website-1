(function () {
  const STICKS = [
    { brand: "Bauer", family: "Vapor", model: "FlyLite", kick: "low", curves: ["p92", "p28", "p88"], tier: "flagship", price: 400, note: "The reference low kick. A stiffer blade keeps a quick shot down by the blade." },
    { brand: "Bauer", family: "Vapor", model: "FlyPro", kick: "low", curves: ["p92", "p28", "p88"], tier: "performance", price: 220, note: "Same low-kick Vapor family as the FlyLite, with more weight in the shaft." },
    { brand: "Bauer", family: "Vapor", model: "Fly40", kick: "low", curves: ["p92", "p88"], tier: "value", price: 160, note: "The cheaper Vapor. Still a low kick. You are paying for a heavier stick, not a different shot." },
    { brand: "Bauer", family: "Supreme", model: "Fuse", kick: "mid", curves: ["p92", "p88"], tier: "flagship", price: 400, note: "Mid kick for pace. The blade is softer than Vapor, so a longer shot still has some feel." },
    { brand: "Bauer", family: "Supreme", model: "F50 Pro", kick: "mid", curves: ["p92", "p88"], tier: "performance", price: 230, note: "Same mid-kick Supreme idea as the Fuse, one step down the rack." },
    { brand: "Bauer", family: "Supreme", model: "F40", kick: "mid", curves: ["p92", "p88"], tier: "value", price: 170, note: "A mid kick you can actually find on a budget. The family does not change because the price did." },
    { brand: "Bauer", family: "Nexus", model: "", kick: "mid", curves: ["p92", "p88"], tier: "value", price: 150, note: "An easier-loading mid kick shops are clearing out. Not a new flagship, and not a low kick." },
    { brand: "Bauer", family: "Pulse", model: "2", kick: "hybrid", curves: ["p92"], tier: "performance", price: 250, note: "Limited Fusion-kick stick. Easy to confuse with Supreme, which is a real mid kick." },
    { brand: "CCM", family: "Ribcor Trigger", model: "Unleashed", kick: "low", curves: ["p92", "p28", "p88"], tier: "flagship", price: 380, note: "Ultra-low kick built to get a snapshot off before the puck sits on the blade." },
    { brand: "CCM", family: "JetSpeed", model: "FT9 Pro", kick: "hybrid", curves: ["p92", "p88"], tier: "flagship", price: 380, note: "The usual all-around hybrid. Fine when you pass and also shoot from more than one spot." },
    { brand: "CCM", family: "Tacks", model: "XF Ghost", kick: "mid", curves: ["p92", "p88"], tier: "flagship", price: 400, note: "Loads between the hands. This is the power stick, for one-timers and players who lean through the shot." },
    { brand: "CCM", family: "Vizion", model: "", kick: "mid", curves: ["p92", "p88"], tier: "flagship", price: 420, note: "The newer mid-kick flagship next to Tacks. Same job: a loaded shot, not a catch-and-release." },
    { brand: "Warrior", family: "Covert", model: "QR7 Pro", kick: "low", curves: ["p92", "p28", "p88"], tier: "flagship", price: 380, note: "Ultra-low kick for the slot and shots off the rush." },
    { brand: "Warrior", family: "Alpha", model: "LX3 Pro", kick: "hybrid", curves: ["p92", "p88"], tier: "flagship", price: 370, note: "Mid-low hybrid. Snap shots still work, and a loaded shot still has some pop." },
    { brand: "Warrior", family: "Novium", model: "3 Pro", kick: "mid", curves: ["p92", "p88"], tier: "flagship", price: 380, note: "Mid kick for one-timers and shots from the point." },
    { brand: "True", family: "HZRDUS", model: "Smoke", kick: "low", curves: ["p92", "p28", "p88"], tier: "flagship", price: 360, note: "True's low kick when you do not want an adaptive shaft." },
    { brand: "True", family: "Catalyst", model: "Nitro", kick: "hybrid", curves: ["p92", "p88"], tier: "flagship", price: 400, note: "A lower hand and a quick shot flex lower. A longer load flexes higher. It will not load like a Novium." },
    { brand: "Sherwood", family: "Rekker", model: "Morph", kick: "low", curves: ["p92", "p28", "p88"], tier: "flagship", price: 340, note: "A low kick with a second, higher load, so a longer push is not completely dead." },
    { brand: "Sherwood", family: "Code", model: "Photon", kick: "hybrid", curves: ["p92", "p88"], tier: "flagship", price: 330, note: "Built around passing and an accurate release, with the kick near the lower hand." },
  ];

  const KICKS = { low: "Low kick", hybrid: "Hybrid", mid: "Mid kick" };
  const CURVES = { p92: "P92", p28: "P28", p88: "P88" };
  const TIERS = { flagship: "Flagship", performance: "Performance", value: "Value" };

  const grid = document.querySelector("#stick-grid");
  const form = document.querySelector("#stick-filters");
  const count = document.querySelector("#filter-count");
  const empty = document.querySelector("#filter-empty");
  const clearButton = document.querySelector("#clear-filters");
  const fitButton = document.querySelector("#match-fit");
  const fitNote = document.querySelector("#fit-note");

  if (!grid || !form) return;

  const money = (n) => `$${n}`;

  const card = (stick, index) => {
    const article = document.createElement("article");
    article.className = "stick-card";
    article.dataset.index = String(index);
    const curves = stick.curves.map((id) => CURVES[id]).join(" · ");
    article.innerHTML = `
      <p class="stick-kicker"><span>${stick.brand}</span><span>${money(stick.price)}</span></p>
      <h2>${[stick.family, stick.model].filter(Boolean).join(" ")}</h2>
      <p class="pills"><span class="pill">${KICKS[stick.kick]}</span><span class="pill">${TIERS[stick.tier]}</span></p>
      <p>${stick.note}</p>
      <p class="stick-meta">Curves on the rack: ${curves}</p>
    `;
    return article;
  };

  const cards = STICKS.map((stick, index) => {
    const node = card(stick, index);
    grid.appendChild(node);
    return node;
  });

  const checked = (name) =>
    [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);

  const apply = () => {
    const brand = checked("brand");
    const kick = checked("kick");
    const curve = checked("curve");
    const tier = checked("tier");
    let shown = 0;

    STICKS.forEach((stick, index) => {
      const ok =
        (brand.length === 0 || brand.includes(stick.brand)) &&
        (kick.length === 0 || kick.includes(stick.kick)) &&
        (curve.length === 0 || stick.curves.some((id) => curve.includes(id))) &&
        (tier.length === 0 || tier.includes(stick.tier));
      cards[index].hidden = !ok;
      if (ok) shown += 1;
    });

    count.textContent = shown === 1 ? "1 stick" : `${shown} sticks`;
    empty.hidden = shown !== 0;
  };

  const clear = () => {
    form.querySelectorAll("input").forEach((input) => {
      input.checked = false;
    });
    if (fitNote) fitNote.textContent = "";
    apply();
  };

  form.addEventListener("change", apply);
  clearButton.addEventListener("click", clear);

  fitButton.addEventListener("click", () => {
    const guide = window.StickGuide;
    const profile = guide ? guide.load() : null;
    const result = profile ? guide.recommend(profile) : null;
    if (!result || !result.kick) {
      if (fitNote) fitNote.textContent = "Answer the Fit page first. Then this button can turn on your kick and curve.";
      return;
    }
    clear();
    const kickBox = form.querySelector(`input[name="kick"][value="${result.kick.id}"]`);
    if (kickBox) kickBox.checked = true;
    if (result.curve) {
      const curveBox = form.querySelector(`input[name="curve"][value="${result.curve.id}"]`);
      if (curveBox) curveBox.checked = true;
    }
    if (fitNote) {
      const bits = [result.kick.name];
      if (result.curve) bits.push(result.curve.name);
      fitNote.textContent = `Filtered to ${bits.join(" and ")} from your fit.`;
    }
    apply();
  });

  apply();
})();
