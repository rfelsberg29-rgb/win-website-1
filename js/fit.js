(function () {
  const guide = window.StickGuide;
  if (!guide) return;

  const form = document.querySelector("#stick-form");
  const results = document.querySelector("#results");
  const banner = document.querySelector("[data-profile-banner]");

  const styleCopy = {
    forward: [
      ["sniper", "Sniper", "You look to shoot, in stride and from the slot."],
      ["playmaker", "Playmaker", "You pass first. The shot has to stay accurate when you do use it."],
      ["power", "Power forward", "You protect the puck, win battles, and lean through shots."],
      ["two-way", "Two-way", "You forecheck, defend, and finish. No single shot type."],
    ],
    defense: [
      ["offensive", "Offensive", "You walk the line, one-time, and join the rush."],
      ["two-way", "Two-way", "You break the puck out and pick your spots to shoot."],
      ["shutdown", "Shutdown", "Gap control, poke checks, clears, and the occasional point shot."],
    ],
  };

  function field(name) {
    return form ? form.elements[name] : null;
  }

  function readForm() {
    const data = guide.empty();
    if (!form) return data;
    const entered = new FormData(form);
    for (const [key, value] of entered.entries()) data[key] = String(value);
    if (!entered.has("cut")) data.cut = "0";
    return data;
  }

  function syncStyles(selected) {
    if (!form) return;
    const hint = document.querySelector("#style-hint");
    if (hint) hint.hidden = Boolean(selected);
    ["forward", "defense"].forEach((position) => {
      const panel = form.querySelector(`#styles-${position}`);
      if (!panel) return;
      const on = selected === position;
      panel.hidden = !on;
      panel.disabled = !on;
    });
    const select = form.querySelector('select[name="playStyle"]');
    if (!select) return;
    const current = select.value;
    const options = styleCopy[selected] || [];
    select.replaceChildren(new Option(selected ? "Choose" : "Choose a position first", ""));
    options.forEach(([value, label]) => select.append(new Option(label, value)));
    if (options.some(([value]) => value === current)) select.value = current;
  }

  function writeForm(profile) {
    if (!form) return;
    Object.entries(profile).forEach(([key, value]) => {
      if (key === "playStyle") return;
      const nodes = form.querySelectorAll(`[name="${key}"]`);
      nodes.forEach((node) => {
        if (node.type === "radio") node.checked = node.value === value;
        else node.value = value ?? "";
      });
    });
    syncStyles(profile.position);
    const styleNodes = form.querySelectorAll('[name="playStyle"]');
    styleNodes.forEach((node) => {
      if (node.type === "radio") node.checked = node.value === profile.playStyle;
      else if (node.tagName === "SELECT") node.value = profile.playStyle || "";
    });
    const unit = form.querySelector('[name="unit"]');
    if (unit) unit.dataset.prev = profile.unit || "lb";
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));
  }

  function card(title, body, extra) {
    return `<section class="card"><h3>${esc(title)}</h3>${body}${extra || ""}</section>`;
  }

  function renderResults(rec) {
    if (!results) return;
    const chunks = [];
    chunks.push(`<p class="shop-line">${rec.shopLine ? esc(rec.shopLine) : "Your shop list shows up here."}</p>`);
    if (rec.summary) chunks.push(`<p class="hint">${esc(rec.summary)}</p>`);
    if (!rec.kick && !rec.curve && !rec.flex) {
      chunks.push("<p>Choose a position, a play style, and a shot. Add your weight for a flex number.</p>");
    }
    if (rec.hand) chunks.push(card("Shot hand", `<p>${esc(rec.hand.text)}</p>`));
    if (rec.kick) {
      chunks.push(card(
        rec.kick.name,
        `<p>${esc(rec.kick.text)}</p><p><a href="kick.html">How kick point works</a></p>`,
        `<p><strong>Also consider ${esc(rec.kick.alt.name)}.</strong> ${esc(rec.kick.alt.text)}</p>`
      ));
    }
    if (rec.curve) {
      chunks.push(card(
        rec.curve.name,
        `<p>${esc(rec.curve.text)}</p><p class="hint">${esc(rec.curve.aka)}</p><p><a href="curves.html">Curve and lie guide</a></p>`,
        `<p><strong>Also consider ${esc(rec.curve.alt.name)}.</strong> ${esc(rec.curve.alt.text)}</p>`
      ));
    }
    if (rec.lie) chunks.push(card(`Lie ${rec.lie.number}`, `<p>${esc(rec.lie.text)}</p>`));
    if (rec.flex) {
      const steps = rec.flex.steps.map((step) => `<li><strong>${esc(step.label)} → ${esc(String(Math.round(step.at)))}.</strong> ${esc(step.detail)}</li>`).join("");
      const stock = rec.flex.stock.primary;
      let extra = `<p><strong>On the ice, aim for about ${rec.flex.playing} flex. Buy a ${esc(stock.cls)} ${stock.flex}.</strong></p>`;
      extra += `<p>${esc(rec.flex.cutNote)}</p>`;
      if (rec.flex.note) extra += `<p>${esc(rec.flex.note)}</p>`;
      if (rec.flex.ceiling) extra += `<p>${esc(rec.flex.ceiling)}</p>`;
      if (rec.flex.stock.warning) extra += `<p>${esc(rec.flex.stock.warning)}</p>`;
      extra += "<p>The real test is one inch of bend on a normal shot. Less than that and the stick is too stiff. Way past that and it is too soft, and it is more likely to break.</p>";
      extra += `<p><a href="flex.html">Full flex guide</a></p>`;
      chunks.push(card("Flex", `<ol class="steps">${steps}</ol>`, extra));
    } else if (rec.flexPrompt) {
      chunks.push(card("Flex", `<p>${esc(rec.flexPrompt)}</p>`));
    }
    if (rec.brands) {
      const items = rec.brands.primary.map((line) => `<li><strong>${esc(line[0])} ${esc(line[1])}</strong> (${esc(line[2])}). ${esc(line[3])}</li>`).join("");
      chunks.push(card("Brand lines that match", `<ul>${items}</ul><p>${esc(rec.brands.also)}</p><p><a href="brands.html">All five brands</a></p>`));
    }
    results.innerHTML = chunks.join("");
  }

  function renderBanner(rec) {
    if (!banner) return;
    if (!rec.shopLine) {
      banner.innerHTML = `<p>Answer the questions on the Fit page and your stick shows up here.</p><a href="index.html">Open the fit tool</a>`;
      return;
    }
    banner.innerHTML = `<p><strong>${esc(rec.shopLine)}</strong></p><a href="index.html">Edit your fit</a>`;
  }

  function markMatches(rec) {
    document.querySelectorAll(".is-match").forEach((node) => node.classList.remove("is-match"));
    if (rec.kick) document.querySelectorAll(`[data-kick="${rec.kick.id}"]`).forEach((node) => node.classList.add("is-match"));
    if (rec.curve) document.querySelectorAll(`[data-curve="${rec.curve.id}"]`).forEach((node) => node.classList.add("is-match"));
  }

  function publish(profile) {
    guide.save(profile);
    const rec = guide.recommend(profile);
    renderResults(rec);
    renderBanner(rec);
    markMatches(rec);
  }

  if (form) {
    const saved = guide.load();
    writeForm(saved);
    form.addEventListener("change", (event) => {
      if (event.target.name === "position") {
        form.querySelectorAll('[name="playStyle"]').forEach((node) => {
          if (node.type === "radio") node.checked = false;
        });
        syncStyles(event.target.value);
      }
      if (event.target.name === "unit") {
        const previous = event.target.dataset.prev || "lb";
        const next = event.target.value;
        const weight = form.querySelector('[name="weight"]');
        const value = Number(weight.value);
        if (value) {
          const lbs = previous === "kg" ? value * 2.2046226218 : value;
          weight.value = String(Math.round(next === "kg" ? lbs / 2.2046226218 : lbs));
        }
        event.target.dataset.prev = next;
      }
      publish(readForm());
    });
    form.addEventListener("input", () => publish(readForm()));
    form.addEventListener("reset", () => {
      window.setTimeout(() => {
        writeForm(guide.empty());
        publish(guide.empty());
      }, 0);
    });
    form.addEventListener("submit", (event) => event.preventDefault());
    publish(readForm());
  } else {
    const rec = guide.recommend(guide.load());
    renderBanner(rec);
    markMatches(rec);
  }
})();
