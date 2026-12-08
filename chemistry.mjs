import { bySymbol } from "./elements.mjs";
import { detectReaction } from "./reactivity.mjs";

const classics = [
  ["H2O", "Water", "An everyday molecule with two hydrogen atoms and one oxygen atom."],
  ["NaCl", "Table Salt", "Sodium chloride is the main component of table salt."],
  ["CO2", "Carbon Dioxide", "The gas that gives sparkling water its bubbles."],
  ["CO", "Carbon Monoxide", "A molecule with one carbon atom and one oxygen atom."],
  ["NH3", "Ammonia", "A common nitrogen compound used in agriculture."],
  ["CH4", "Methane", "The simplest hydrocarbon, with four hydrogens around one carbon."],
  ["H2O2", "Hydrogen Peroxide", "This molecule has one more oxygen atom than water."],
  ["CaCO3", "Calcium Carbonate", "A major component of limestone, eggshells, and seashells."],
  ["NaHCO3", "Baking Soda", "Sodium bicarbonate helps baked goods rise."],
  ["C6H12O6", "Glucose", "A simple sugar that living cells can use for energy."],
  ["C2H6O", "Ethanol", "Ethanol is one of the compounds with this molecular formula."],
  ["C2H4O2", "Acetic Acid", "Acetic acid is the compound responsible for vinegar’s sourness."],
  ["C2H6", "Ethane", "A simple hydrocarbon with two carbon atoms."],
  ["C3H8", "Propane", "A three-carbon hydrocarbon used as a fuel."],
  ["SiO2", "Silicon Dioxide", "The chemical formula of quartz, a common mineral in sand."],
  ["MgO", "Magnesium Oxide", "A white solid also called magnesia."],
  ["CaO", "Calcium Oxide", "Also known as quicklime."],
  ["Fe2O3", "Iron(III) Oxide", "A compound found in hematite and often associated with rust."],
  ["Fe3O4", "Magnetite", "An iron oxide that forms naturally magnetic minerals."],
  ["CuO", "Copper(II) Oxide", "A black solid made of copper and oxygen."],
  ["ZnO", "Zinc Oxide", "A white compound used in mineral sunscreens."],
  ["TiO2", "Titanium Dioxide", "A bright white pigment found in many paints."],
  ["Al2O3", "Aluminium Oxide", "Also called alumina, this is the formula of corundum."],
  ["NaF", "Sodium Fluoride", "A fluoride compound used in some toothpastes."],
  ["KCl", "Potassium Chloride", "A salt sometimes used as a substitute for sodium chloride."],
  ["AgCl", "Silver Chloride", "A silver salt that darkens when exposed to light."],
  ["MgCl2", "Magnesium Chloride", "A salt found in seawater."],
  ["CaCl2", "Calcium Chloride", "A salt used as a drying agent and de-icer."],
  ["HCl", "Hydrogen Chloride", "Dissolved in water, hydrogen chloride forms hydrochloric acid."],
  ["H2S", "Hydrogen Sulfide", "The gas associated with the smell of rotten eggs."],
  ["SO2", "Sulfur Dioxide", "A sulfur oxide emitted by volcanoes."],
  ["NO2", "Nitrogen Dioxide", "A reddish-brown nitrogen oxide."],
  ["N2O", "Nitrous Oxide", "A nitrogen oxide nicknamed laughing gas."],
  ["XeF2", "Xenon Difluoride", "One of the compounds that a noble gas can form."],
  ["O2", "Oxygen Gas", "A real elemental molecule made from two oxygen atoms.", "molecule"],
  ["O3", "Ozone", "An elemental molecule that helps absorb ultraviolet light in the stratosphere.", "molecule"],
  ["H2", "Hydrogen Gas", "A real elemental molecule made from two hydrogen atoms.", "molecule"],
  ["N2", "Nitrogen Gas", "The elemental molecule that makes up most of Earth’s atmosphere.", "molecule"],
  ["Cl2", "Chlorine Gas", "A real elemental molecule made from two chlorine atoms.", "molecule"],
];

const subscripts = "₀₁₂₃₄₅₆₇₈₉";
const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const toSuperscript = count => String(count).replace(/\d/g, digit => superscripts[digit]);
const toSubscript = count => String(count).replace(/\d/g, digit => subscripts[digit]);
const displayTerm = (symbol, count) => symbol + (count === 1n ? "" : toSubscript(count));

function compositionKey(atoms) {
  return Object.entries(atoms)
    .sort(([a], [b]) => bySymbol.get(a).number - bySymbol.get(b).number)
    .map(([symbol, count]) => symbol + count)
    .join("");
}

function atomsFromFormula(formula) {
  return Object.fromEntries(Array.from(formula.matchAll(/([A-Z][a-z]?)(\d*)/g),
    ([, symbol, count]) => [symbol, BigInt(count || 1)]));
}

const waterKey = compositionKey(atomsFromFormula("H2O"));
const cascadeAdductKey = compositionKey(atomsFromFormula("FrH2O"));

const known = new Map(classics.map(([formula, name, description, kind = "compound"]) => [
  compositionKey(atomsFromFormula(formula)),
  { name, description, kind, formula: formula.replace(/\d+/g, toSubscript) },
]));

function hash(text) {
  let result = 2166136261;
  for (const character of text) {
    result = Math.imul(result ^ character.charCodeAt(0), 16777619);
  }
  return result >>> 0;
}

const prefixes = [
  "", "mono", "di", "tri", "tetra", "penta", "hexa", "hepta", "octa", "nona", "deca",
  "undeca", "dodeca", "trideca", "tetradeca", "pentadeca", "hexadeca", "heptadeca",
  "octadeca", "nonadeca", "icosa",
];

// Use the conventional order of common binary compound endings for the game's names.
const namingRank = new Map("B Ge Si C Bi Sb As P N H Po Te Se S Ts At I Br Cl O F"
  .split(" ").map((symbol, index) => [symbol, index + 1]));

const anionNames = {
  H: "hydride", B: "boride", C: "carbide", Si: "silicide", Ge: "germanide",
  N: "nitride", P: "phosphide", As: "arsenide", Sb: "antimonide", Bi: "bismuthide",
  O: "oxide", S: "sulfide", Se: "selenide", Te: "telluride", Po: "polonide",
  Li: "lithide", Na: "sodide", Al: "aluminide", Cu: "cupride", Ag: "argentide", Au: "auride",
  F: "fluoride", Cl: "chloride", Br: "bromide", I: "iodide", At: "astatide", Ts: "tennesside",
};

const tiers = [
  { limit: 4n, chaos: "Unusual" },
  { limit: 8n, chaos: "Oddball", modifiers: ["metastable", "fluxional", "high-strain", "anharmonic", "defect-rich", "anisotropic", "quench-trapped", "spin-paired"] },
  { limit: 16n, chaos: "Unhinged", modifiers: ["hypercoordinated", "radical-coupled", "overbridged", "valence-strained", "orbital-locked", "spin-frustrated", "bond-inverted", "torsion-trapped"] },
  { limit: 64n, chaos: "Symmetry breach", modifiers: ["symmetry-inverted", "coordination-runaway", "antibonding-saturated", "polymorph-unstable", "parity-scrambled", "spin-feral", "lattice-sheared", "orbital-tangled"] },
  { limit: null, chaos: "Valence overflow", modifiers: ["valence-fractured", "orbital-runaway", "topology-collapsed", "symmetry-catastrophic", "bond-order-overdrawn", "hypervalence-saturated", "spin-cascade", "coordination-overflow"] },
];
const phases = ["α", "β", "γ", "δ", "ε", "ζ"];
const labNames = {
  metals: ["Lattice Mutiny", "Coordination Debt", "The Unlicensed Crystal", "Vacancy Stampede"],
  halogens: ["Electron Pickpocket", "The Halide Spiral", "Orbital Overdraft", "The Bond Snatcher"],
  default: ["Valence Appeal", "The Radical Union", "The Symmetry Incident", "Forbidden Polymorph"],
};
const coordinationMotifs = ["edge-sharing array", "twisted cage", "bridged ladder", "nested polyhedron"];
const defectMotifs = ["vacancy cascade", "spin inversion", "fault spiral", "strain wave"];

const capitalise = word => word[0].toUpperCase() + word.slice(1);
const elementName = symbol => bySymbol.get(symbol).name.toLowerCase();

function prefixed(root, count, omitMono = false) {
  if (count === 1n && omitMono) return root;
  const prefix = prefixes[Number(count)];
  if (root === "oxide" && ["mono", "tetra", "penta", "hepta"].includes(prefix)) {
    return prefix.slice(0, -1) + root;
  }
  return prefix + root;
}

function stoichiometricName(parts) {
  const [first, second] = parts;
  if (parts.length === 1 && first[1] <= 20n) return prefixed(elementName(first[0]), first[1]);

  if (parts.length === 2 && parts.every(([, count]) => count <= 20n)) {
    const [a, aCount] = first;
    const [b, bCount] = second;
    const secondRoot = anionNames[b] ?? elementName(b) + "ide";
    return prefixed(elementName(a), aCount, true) + " " + prefixed(secondRoot, bCount);
  }

  if (parts.length <= 4 && parts.every(([, count]) => count <= 20n)) {
    return parts.map(([symbol, count]) => prefixed(elementName(symbol), count, true)).join("–") + " cluster";
  }

  // Large mixtures use a compact cluster name. The full composition is displayed separately.
  const mostAbundant = [...parts].sort(([, a], [, b]) => a > b ? -1 : a < b ? 1 : 0).slice(0, 3);
  const leaders = new Set(mostAbundant.map(([symbol]) => symbol));
  const roots = parts.filter(([symbol]) => leaders.has(symbol)).map(([symbol, count]) =>
    count > 20n && count < 1000n ? `${elementName(symbol)}(${count})` : elementName(symbol)
  ).join("–");
  return roots + (parts.length > leaders.size ? " mixed-element cluster" : " cluster");
}

function fictionalName(key, parts, atomCount) {
  const tier = tiers.findIndex(({ limit }) => limit === null || atomCount < limit);
  const { chaos, modifiers } = tiers[tier];
  const base = stoichiometricName(parts);
  if (!modifiers) return { name: capitalise(base), chaos };

  const pick = (choices, label) => choices[hash(key + "/" + label) % choices.length];
  const modifier = pick(modifiers, "modifier");
  const phase = pick(phases, "phase");
  if (tier === 1) {
    const styles = [`${modifier} ${base}`, `${base} (${modifier} form)`, `phase-${phase} ${base}`];
    return { name: capitalise(pick(styles, "style")), chaos };
  }

  const motif = pick(coordinationMotifs, "coordination");
  const defect = pick(defectMotifs, "defect");
  const variant = `${phase}-${1 + hash(key + "/variant") % 99}`;
  const families = parts.map(([symbol]) => bySymbol.get(symbol).family);
  const aliases = families.includes("halogen") ? labNames.halogens :
    families.some(family => ["alkali", "alkaline", "transition", "post", "lanthanide", "actinide"].includes(family)) ? labNames.metals : labNames.default;
  const alias = pick(aliases, "alias");

  const styles = [
    `${modifier} ${base} (phase ${phase})`,
    `${base}, ${motif} polymorph ${variant}`,
    `${modifier} ${base} · ${phase}-phase ${defect}`,
  ];
  if (tier >= 3) {
    styles.push(`${base} var. ${variant} “${alias}”`, `${modifier} ${base}, ${motif} with ${defect}`);
  }
  if (tier === 4) {
    const count = String(atomCount);
    const size = count.length <= 6 ? count : `~${count[0]}.${count.slice(1, 3)} × 10${toSuperscript(count.length - 1)}`;
    const name = pick(styles, "style");
    return { name: `${capitalise(name)} · ${size} atoms`, chaos };
  }
  return { name: capitalise(pick(styles, "style")), chaos };
}

function identify(atoms) {
  const key = compositionKey(atoms);
  const atomCount = Object.values(atoms).reduce((total, count) => total + count, 0n);
  const classic = known.get(key);
  if (classic) return { ...classic, key, atoms, atomCount, real: true };
  if (key === cascadeAdductKey) {
    return {
      key, atoms, atomCount, real: false, formula: "FrH₂O",
      name: "Francium Cascade Adduct", chaos: "Cascade residue",
      description: "The fictional residue of the Cascade. The bench keeps it stable enough to remix.",
    };
  }

  const parts = Object.entries(atoms).sort(([a], [b]) =>
    (namingRank.get(a) ?? 0) - (namingRank.get(b) ?? 0) || bySymbol.get(a).number - bySymbol.get(b).number
  );
  return {
    key, atoms, atomCount, real: false,
    formula: parts.map(([symbol, count]) => displayTerm(symbol, count)).join(""),
    ...fictionalName(key, parts, atomCount),
  };
}

export function combine(ingredients) {
  if (ingredients.length < 2) throw new RangeError("Add at least two ingredients");
  const atoms = {};
  for (const ingredient of ingredients) {
    for (const [symbol, count] of Object.entries(ingredient.atoms)) {
      atoms[symbol] = (atoms[symbol] ?? 0n) + count;
    }
  }
  const compound = identify(atoms);
  const reaction = detectReaction(ingredients, waterKey);
  return reaction ? { ...compound, reaction } : compound;
}

export function recoverCompound(key) {
  if (typeof key !== "string" || !/^(?:[A-Z][a-z]?[1-9]\d*)+$/.test(key)) return null;
  const atoms = atomsFromFormula(key);
  if (Object.keys(atoms).some(symbol => !bySymbol.has(symbol)) || compositionKey(atoms) !== key) return null;
  const compound = identify(atoms);
  return compound.atomCount >= 2n ? compound : null;
}
