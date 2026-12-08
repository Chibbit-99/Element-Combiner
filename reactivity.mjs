export const reactions = new Map([
  ["francium-cascade", {
    title: "Francium Cascade",
    level: "Containment breach",
    effect: "cascade",
    description: "A violet shockwave bends the bench. The spectrometer files for early retirement.",
    context: "A fictional event inspired by alkali-metal reactivity. Francium’s behaviour in bulk water is extrapolated.",
    metals: ["Fr"],
  }],
  ["plume", {
    title: "Alkali Plume",
    level: "Runaway",
    effect: "burst",
    description: "A plume rolls out of the tray and leaves the beaker glowing at the edges.",
    metals: ["K", "Rb", "Cs"],
  }],
  ["thermal-surge", {
    title: "Thermal Surge",
    level: "Exothermic",
    effect: "burst",
    description: "The temperature dial jumps and the tray lights up amber.",
    metals: ["Na"],
  }],
  ["effervescence", {
    title: "Effervescence",
    level: "Fizz",
    effect: "fizz",
    description: "A trail of bubbles rattles softly against the side of the tray.",
    metals: ["Li"],
  }],
  ["oxidation", {
    title: "Oxidation Bloom",
    level: "Oxidation",
    effect: "fizz",
    description: "Rust-coloured speckles spread across the sample in a time-lapse.",
  }],
]);

export function detectReaction(ingredients, waterKey) {
  const symbols = ingredients.map(item => item.symbol);
  const elements = new Set(symbols);
  const stagedWater = elements.has("O") && symbols.filter(symbol => symbol === "H").length >= 2;
  if (stagedWater || ingredients.some(item => item.key === waterKey)) {
    // In a mixed tray, the first match is the strongest scripted event.
    for (const [id, event] of reactions) {
      if (event.metals?.some(symbol => elements.has(symbol))) return id;
    }
  }
  if (elements.has("Fe") && (elements.has("O") || ingredients.some(item => item.key === "O2"))) {
    return "oxidation";
  }
  return null;
}
