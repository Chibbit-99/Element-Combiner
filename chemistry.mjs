import { bySymbol } from "./elements.mjs";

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

function fictionalName(key, atoms, atomCount) {
  const parts = Object.keys(atoms).sort((a, b) => bySymbol.get(a).number - bySymbol.get(b).number);
  const seed = hash(key);
  const pick = (terms, salt) => terms[hash(seed + salt) % terms.length];
  const stem = parts.map(symbol => bySymbol.get(symbol).name.slice(0, 3).toLowerCase());
  const root = stem[0][0].toUpperCase() + stem[0].slice(1) + (stem.at(-1) === stem[0] ? "" : stem.at(-1));

  if (atomCount < 4n) {
    return { name: root + pick(["ide", "ate", "ium", "ene", "ite"], "suffix"), chaos: "Unusual" };
  }
  if (atomCount < 8n) {
    return {
      name: pick(["Dizzy", "Wobbly", "Pickled", "Spicy", "Fizzing", "Dusty", "Suspicious"], "odd") + " " + root + "ium",
      chaos: "Oddball",
    };
  }
  const subject = pick(["Goblin Custard", "Vacuum Gremlin", "Disco Sludge", "Moon Gravy", "Opera Jelly", "Chaos Lasagna", "Anxious Pudding", "Bureaucratic Goo"], "subject");
  if (atomCount < 16n) {
    return {
      name: pick(["Forbidden", "Turbo", "Haunted", "Microwaved", "Unsupervised", "Part-Time"], "wild") + " " + subject,
      chaos: "Unhinged",
    };
  }
  const origin = pick(["the Tuesday Dimension", "the Cosmic Lost & Found", "a Very Small Apocalypse", "the Moon’s Complaint Desk", "the Department of Weird Soup", "a Parallel Food Court"], "origin");
  if (atomCount < 64n) return { name: subject + " from " + origin, chaos: "Interdimensional" };

  const title = pick(["Baron", "Supreme Director", "Acting Emperor", "Doctor", "Appointed Menace", "Deputy Mayor"], "title");
  const calamity = pick(["the periodic table filed for custody", "gravity took a personal day", "the universe left the group chat", "the moon asked for a restraining order", "the lab coat became sentient", "Tuesday was cancelled"], "ending");
  // The exact count keeps growing after the last naming tier, even on repeated self-mixes.
  return {
    name: `${title} of ${subject} from ${origin}, Incident ${atomCount} (${calamity})`,
    chaos: "Reality break",
  };
}

function identify(atoms) {
  const key = compositionKey(atoms);
  const atomCount = Object.values(atoms).reduce((total, count) => total + count, 0n);
  const classic = known.get(key);
  if (classic) return { ...classic, key, atoms, atomCount, real: true };

  return {
    key, atoms, atomCount, real: false,
    formula: Object.entries(atoms).sort(([a], [b]) => a.localeCompare(b))
      .map(([symbol, count]) => displayTerm(symbol, count)).join(""),
    ...fictionalName(key, atoms, atomCount),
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
  return identify(atoms);
}

export function recoverCompound(key) {
  if (typeof key !== "string" || !/^(?:[A-Z][a-z]?[1-9]\d*)+$/.test(key)) return null;
  const atoms = atomsFromFormula(key);
  if (Object.keys(atoms).some(symbol => !bySymbol.has(symbol)) || compositionKey(atoms) !== key) return null;
  const compound = identify(atoms);
  return compound.atomCount >= 2n ? compound : null;
}
