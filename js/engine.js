(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.StickGuide = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const KEY = "win-stick-profile";

  const KICK_TABLE = {
    forward: {
      sniper: { quick: "low", mixed: "hybrid", loaded: "hybrid" },
      playmaker: { quick: "hybrid", mixed: "hybrid", loaded: "mid" },
      power: { quick: "hybrid", mixed: "mid", loaded: "mid" },
      "two-way": { quick: "hybrid", mixed: "hybrid", loaded: "mid" },
    },
    defense: {
      offensive: { quick: "hybrid", mixed: "hybrid", loaded: "mid" },
      "two-way": { quick: "hybrid", mixed: "mid", loaded: "mid" },
      shutdown: { quick: "mid", mixed: "mid", loaded: "mid" },
    },
  };

  const CURVE_TABLE = {
    forward: {
      sniper: { newer: "p92", regular: "p92", advanced: "p92" },
      playmaker: { newer: "p88", regular: "p88", advanced: "p88" },
      power: { newer: "p92", regular: "p92", advanced: "p92" },
      "two-way": { newer: "p88", regular: "p92", advanced: "p92" },
    },
    defense: {
      offensive: { newer: "p88", regular: "p92", advanced: "p92" },
      "two-way": { newer: "p88", regular: "p88", advanced: "p88" },
      shutdown: { newer: "p88", regular: "p88", advanced: "p88" },
    },
  };

  const KICKS = {
    low: {
      name: "Low kick",
      text: "The shaft bends down by the blade. A short wrist shot or snapshot is enough to load it, so the puck comes off before a goalie sets. It stores less energy on a full one-timer than a mid kick, and the tapered bottom is usually the first part to break if you battle and slash a lot.",
    },
    hybrid: {
      name: "Hybrid kick",
      text: "The shaft bends low when you snap it and a little higher when you lean through a longer shot. Brands also call this mid-low or adaptive. It is the right shaft when you actually take both kinds of shots, not a prize for being undecided.",
    },
    mid: {
      name: "Mid kick",
      text: "The shaft loads through the middle, between your hands. It takes a longer push, and it gives that energy back on one-timers, slap shots, and heavy wrist shots. This is also the modern stand-in for a high kick, which almost nobody sells anymore.",
    },
  };

  const CURVES = {
    p92: {
      name: "P92 family",
      aka: "Bauer P92, CCM P29, Warrior W03, True T92 / TC2, Sherwood PP92",
      lie: 6,
    },
    p28: {
      name: "P28 family",
      aka: "Bauer P28, CCM P28, Warrior W28, True T28 / TC4, Sherwood PP28",
      lie: 5,
    },
    p88: {
      name: "P88 family",
      aka: "Bauer P88, CCM P40 (sometimes labeled P88), Warrior W88, True T88 / TC6, Sherwood PP88",
      lie: 6,
    },
  };

  const LINES = {
    low: {
      primary: [
        ["Bauer", "Vapor", "FlyLite, then FlyPro and Fly40", "The reference low kick. A stiffer blade keeps the release down by the blade."],
        ["Warrior", "Covert", "QR7 Pro", "Ultra-low kick for shots from the slot and off the rush."],
        ["CCM", "Ribcor Trigger", "Unleashed Pro is the ultra-low one", "Built to get a snapshot off before the puck sits on your blade."],
      ],
      also: "True HZRDUS (Smoke) and Sherwood Rekker (Morph) are the other current low-kick families. Rekker adds a second, higher load so a longer push is not completely dead.",
    },
    hybrid: {
      primary: [
        ["CCM", "JetSpeed", "FT9 Pro", "The all-around hybrid. Fine for playmakers who shoot from more than one spot."],
        ["Warrior", "Alpha", "LX3 Pro", "Mid-low hybrid. Snap shots still work, and a loaded shot still has some pop."],
        ["True", "Catalyst", "Nitro", "Adaptive: a lower hand and a quick shot flex lower, a longer load flexes higher."],
      ],
      also: "Sherwood Code (Photon) is the playmaker hybrid. Bauer does not sell a full hybrid family. Pulse 2 is a limited Fusion-kick stick, and it is easy to confuse with Supreme, which is a real mid kick.",
    },
    mid: {
      primary: [
        ["Bauer", "Supreme", "Fuse, then F50 Pro and F40", "Mid kick for pace. Bauer pairs it with a softer blade so the puck still has some feel."],
        ["CCM", "Tacks", "XF Ghost", "Loads between the hands. This is the power stick, along with the 2026 Vizion."],
        ["Warrior", "Novium", "3 Pro", "Mid kick for one-timers and shots from the point."],
      ],
      also: "Bauer Nexus is an easier-loading mid kick that shops have been clearing out, not a new flagship. True and Sherwood do not sell a pure mid kick right now. Catalyst and Code will not load like a Supreme, Tacks, or Novium.",
    },
  };

  const empty = () => ({
    position: "",
    playStyle: "",
    shot: "",
    experience: "",
    weight: "",
    unit: "lb",
    strength: "",
    cut: "0",
    posture: "",
    hand: "",
  });

  function load() {
    const base = empty();
    if (typeof localStorage === "undefined") return base;
    try {
      return Object.assign(base, JSON.parse(localStorage.getItem(KEY) || "null") || {});
    } catch (error) {
      return base;
    }
  }

  function save(profile) {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(KEY, JSON.stringify(profile));
  }

  function toLbs(weight, unit) {
    const value = Number(weight);
    if (!Number.isFinite(value) || value <= 0) return null;
    return unit === "kg" ? value * 2.2046226218 : value;
  }

  function fmt(n) {
    const rounded = Math.round(n * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }

  function roundFlex(n) {
    return Math.round(n / 5) * 5;
  }

  function nearest(target, list) {
    return [...list].sort((a, b) => {
      const diff = Math.abs(a - target) - Math.abs(b - target);
      return diff !== 0 ? diff : a - b;
    })[0];
  }

  function pickStock(printed, lbs) {
    const lists = {
      junior: [20, 30, 40, 50],
      intermediate: [55, 60, 65],
      senior: [65, 70, 75, 77, 80, 85, 87, 90, 95, 100, 102, 105, 110],
    };
    let cls = lbs < 115 ? "junior" : lbs < 155 ? "intermediate" : "senior";
    let warning = "";

    if (lbs >= 155 && printed < 65) {
      return {
        primary: { cls: "senior", flex: 65 },
        warning: "65 is the softest common senior flex. After a big cut it still plays stiffer than the target. An intermediate stick is shorter, so you cut less and stay closer to the feel you want.",
      };
    }
    if (cls === "junior" && printed > 50) cls = printed <= 65 ? "intermediate" : "senior";
    if (cls === "intermediate" && printed > 65) {
      cls = "senior";
      warning = "This flex is a senior stick. In skates, the top should sit between your chin and your bottom lip. If a senior stick is still above your nose, use an intermediate 65 instead.";
    }
    if (cls === "senior" && printed < 65) cls = printed >= 55 ? "intermediate" : "junior";
    if (cls === "intermediate" && printed < 55) cls = "junior";

    return { primary: { cls, flex: nearest(printed, lists[cls]) }, warning };
  }

  function flexAdvice(profile) {
    const lbs = toLbs(profile.weight, profile.unit);
    if (lbs == null) return { missing: "Add your weight and the flex number shows up." };
    if (lbs < 40 || lbs > 400) return { missing: "That weight is outside the chart this page knows, about 40 to 400 lb. Check the number." };
    if (!profile.strength) return { missing: `Half of ${Math.round(lbs)} lb is ${fmt(lbs / 2)}. Set strength and the number will move.` };

    const base = lbs / 2;
    let running = base;
    const steps = [{
      label: "Half your body weight",
      detail: `${Math.round(lbs)} lb ÷ 2. This is the old shop chart. It assumes you can actually bend the stick.`,
      at: running,
    }];

    const strength = {
      developing: [-10, "Developing strength", "You have a hard time bending a stick, so start well under half your weight."],
      average: [-5, "Average strength", "Bauer's own guide says to start a little under half your weight unless you know you overpower sticks."],
      strong: [0, "Strong", "You can load the half-weight stick. No extra softness."],
      elite: [5, "Very strong", "You fold sticks and break them. Go stiffer so the shaft does not wobble or fold past one inch."],
    }[profile.strength];
    running += strength[0];
    steps.push({ label: strength[1], detail: strength[2], at: running });

    if (profile.position === "forward" && profile.playStyle === "sniper") {
      running -= 5;
      steps.push({ label: "Sniper", detail: "You need to load the shaft in one quick motion, not wind up like a slap shot.", at: running });
    } else if (profile.position === "forward" && profile.playStyle === "power") {
      running += 5;
      steps.push({ label: "Power forward", detail: "You lean your weight through the shot. A soft shaft flutters and breaks.", at: running });
    } else if (profile.position === "defense" && profile.playStyle) {
      const offensiveQuick = profile.playStyle === "offensive" && profile.shot === "quick";
      if (!offensiveQuick) {
        running += 5;
        steps.push({
          label: "Defense",
          detail: "Point shots, clears, and stick battles want a shaft that does not collapse when you lean on it.",
          at: running,
        });
      }
    }

    if (profile.shot === "quick") {
      running -= 5;
      steps.push({ label: "Quick release", detail: "A short shooting motion puts less force into the stick. If you cannot flex it, it is just a board.", at: running });
    } else if (profile.shot === "loaded") {
      running += 5;
      steps.push({ label: "Loaded shot", detail: "One-timers and slap shots can use a stiffer shaft, as long as you can still bend it about an inch.", at: running });
    }

    let note = "";
    if (running > base + 15) {
      running = base + 15;
      note = "Several stiff answers stacked, so the chart stops 15 points above half your weight. Feel is still the final call.";
    } else if (running < base - 15) {
      running = base - 15;
      note = "Several soft answers stacked, so the chart stops 15 points under half your weight. Otherwise the stick becomes a noodle.";
    }

    let ceiling = "";
    if (running > 110) {
      running = 110;
      ceiling = "The math wants something stiffer than a normal senior rack. 110 is the top common flex. Cutting an inch makes even that play stiffer. If 110 still folds more than an inch, that is a pro-stock conversation.";
    }

    const playing = Math.max(20, roundFlex(running));
    const cut = Math.min(8, Math.max(0, Number(profile.cut) || 0));
    const printed = playing - cut * 5;
    const stock = pickStock(printed, lbs);
    const cutNote = cut > 0
      ? `Cutting ${cut === 1 ? "1 inch" : `${cut} inches`} makes a stick about ${fmt(cut * 5)} flex points stiffer. Buy a printed ${fmt(printed)} so it plays near ${playing} after the cut. In the shop, the uncut stick will feel softer than it will on the ice. A tapered low kick can jump closer to 7–10 points per inch, so also feel one flex softer if you cut more than an inch.`
      : "This assumes you do not cut the stick. Cutting later makes it stiffer, about 5 points per inch, sometimes more on a low kick.";

    return { steps, playing, printed, stock, note, ceiling, cutNote, lbs };
  }

  function kickAdvice(profile) {
    const row = KICK_TABLE[profile.position] && KICK_TABLE[profile.position][profile.playStyle];
    if (!row || !profile.shot) return null;
    const id = row[profile.shot];
    const altId = id === "hybrid"
      ? (profile.shot === "loaded" || profile.playStyle === "power" || profile.playStyle === "shutdown" ? "mid" : "low")
      : "hybrid";
    const player = {
      sniper: "You play forward and you are looking to score",
      playmaker: "You play forward and the pass comes first",
      power: "You play forward and you lean through people and through your shot",
      offensive: "You play defense and you join the rush or walk the line",
      shutdown: "You play a shutdown defense",
      "two-way": profile.position === "defense" ? "You play a two-way defense" : "You play a two-way forward game",
    }[profile.playStyle];
    const shot = {
      quick: "Your shot is a short wrist shot or a snapshot.",
      mixed: "You take both quick shots and shots you load.",
      loaded: "Your real shot is a one-timer, a slap shot, or a long loaded wrist shot.",
    }[profile.shot];
    let extra = "";
    if ((profile.playStyle === "power" || profile.playStyle === "shutdown") && id !== "mid") {
      extra = " A pure low-kick taper is livelier and usually breaks sooner if you slash and battle. Hybrid is the compromise.";
    }
    if (id === "mid" && profile.shot === "loaded") {
      extra = " A true high kick would match a player who has time to load a clapper from the point, but current Bauer, CCM, Warrior, True, and Sherwood lines stop at mid. Buy the mid kick. That is the power stick you can actually find.";
    }
    return {
      id,
      name: KICKS[id].name,
      text: `${player}. ${shot} ${KICKS[id].text}${extra}`,
      alt: {
        id: altId,
        name: KICKS[altId].name,
        text: altId === "low"
          ? "If you almost never wind up, a pure low kick will feel faster."
          : altId === "mid"
            ? "If the heavy shot is the one you practice, a mid kick will hit harder."
            : "If you also one-time, or you wish the puck came off faster in tight, try the hybrid before you jump the whole way.",
      },
    };
  }

  function curveAdvice(profile) {
    const row = CURVE_TABLE[profile.position] && CURVE_TABLE[profile.position][profile.playStyle];
    if (!row || !profile.experience) return null;
    let id = row[profile.experience];
    if (profile.position === "forward" && profile.playStyle === "sniper" && profile.experience === "advanced" && profile.shot === "quick") {
      id = "p28";
    }
    const reasons = {
      p28: "The curve hooks at the toe and the face is very open. Toe drags and quick shots up high get easier. Backhands, saucer passes, and keeping the puck down get harder. That is why this is the advanced curve.",
      p92: "This is the open mid curve most players should start with. It lifts the puck without the extreme toe hook, and it still handles in traffic. If you take faceoffs, tip pucks, or play on bad ice, the taller P92M is the same curve with more blade.",
      p88: "The face is milder. Passes stay flatter, the backhand still works, and shots through traffic are less likely to climb into the glass. You give up easy lift.",
    };
    let alt = null;
    if (id === "p28") {
      alt = { id: "p92", text: "Use the P92 if the toe hook is sailing pucks or killing your backhand." };
    } else if (id === "p92" && profile.playStyle === "sniper" && profile.experience === "advanced" && profile.shot !== "loaded") {
      alt = { id: "p28", text: "Move to the P28 only if you already toe-drag on purpose. It is less forgiving." };
    } else if (id === "p92") {
      alt = { id: "p88", text: "Move to the P88 family if passes hop or shots miss over the net." };
    } else {
      alt = { id: "p92", text: "Move to the P92 if you can pass fine and you still cannot elevate. Do not jump from here to a toe curve." };
    }
    return { id, name: CURVES[id].name, aka: CURVES[id].aka, text: reasons[id], alt: { ...alt, name: CURVES[alt.id].name } };
  }

  function lieAdvice(profile, curve) {
    if (!curve || !profile.posture) return null;
    const common = CURVES[curve.id].lie;
    const preferred = profile.posture === "low" ? 5 : common === 5 && profile.posture === "unsure" ? 5 : 6;
    const tape = "Tape the bottom of the blade, stand in your real skating stance, and take a few strides. Even scuff means the lie is right. Only the toe scuffed means the lie is too upright and the heel is off the ice. Only the heel scuffed means the lie is too flat and the toe is up.";
    let text = "";
    if (profile.posture === "unsure") {
      text = `Start with lie ${common}, which is how this pattern is usually sold. ${tape}`;
    } else if (curve.id === "p28" && profile.posture !== "low") {
      text = `The P28 is usually lie 5, built for a lower stance. You do not skate that low, so the heel may lift and shots will climb. Try the tape test on a lie 5 P28. If the heel comes up, buy a lie 6 P92 instead. ${tape}`;
    } else if (preferred !== common) {
      text = `You skate low, so lie 5 keeps the whole blade down. Retail ${curve.name.replace(" family", "")} sticks are usually lie ${common}. Ask for lie 5 if it exists. Otherwise do the tape test and switch patterns if only the heel touches. ${tape}`;
    } else {
      text = `Lie ${preferred} matches a ${profile.posture === "low" ? "low" : "normal or upright"} stance, and it is the lie this pattern usually comes in. ${tape}`;
    }
    return { number: profile.posture === "unsure" ? common : preferred, text };
  }

  function handAdvice(hand) {
    if (hand === "left") return { short: "Left shot", text: "Your left hand is the lower hand, so you need a left curve. The blade hooks to the left when the stick is held in front of you." };
    if (hand === "right") return { short: "Right shot", text: "Your right hand is the lower hand, so you need a right curve. A lot of right-handed writers still shoot left, because the top hand steers. The bottom hand is the one that decides." };
    return null;
  }

  function summary(profile) {
    const bits = [];
    if (profile.position) bits.push(profile.position === "defense" ? "Defense" : "Forward");
    const styles = { sniper: "Sniper", playmaker: "Playmaker", power: "Power forward", offensive: "Offensive", shutdown: "Shutdown", "two-way": "Two-way" };
    if (styles[profile.playStyle]) bits.push(styles[profile.playStyle]);
    const shots = { quick: "Quick release", mixed: "Mixed shots", loaded: "Loaded shot" };
    if (shots[profile.shot]) bits.push(shots[profile.shot]);
    const levels = { newer: "Newer", regular: "Regular", advanced: "Advanced" };
    if (levels[profile.experience]) bits.push(levels[profile.experience]);
    const lbs = toLbs(profile.weight, profile.unit);
    if (lbs) bits.push(profile.unit === "kg" ? `${profile.weight} kg` : `${Math.round(lbs)} lb`);
    return bits.join(" · ");
  }

  function recommend(profile) {
    const kick = kickAdvice(profile);
    const curve = curveAdvice(profile);
    const lie = lieAdvice(profile, curve);
    const flex = flexAdvice(profile);
    const hand = handAdvice(profile.hand);
    const brands = kick ? LINES[kick.id] : null;
    const parts = [];
    if (hand) parts.push(hand.short);
    if (kick) parts.push(kick.name);
    if (flex && flex.stock) parts.push(`${flex.stock.primary.cls[0].toUpperCase()}${flex.stock.primary.cls.slice(1)} ${flex.stock.primary.flex} flex`);
    if (curve) parts.push(curve.name);
    return {
      summary: summary(profile),
      shopLine: parts.length ? parts.join(" · ") : "",
      hand,
      kick,
      curve,
      lie,
      flex: flex && flex.steps ? flex : null,
      flexPrompt: flex && flex.missing ? flex.missing : "",
      brands,
    };
  }

  return { empty, load, save, recommend, toLbs };
});
