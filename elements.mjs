export const families = {
  nonmetal: "Nonmetals",
  noble: "Noble gases",
  alkali: "Alkali metals",
  alkaline: "Alkaline earth metals",
  transition: "Transition metals",
  post: "Post-transition metals",
  metalloid: "Metalloids",
  halogen: "Halogens",
  lanthanide: "Lanthanides",
  actinide: "Actinides",
};

const names = `H Hydrogen
He Helium
Li Lithium
Be Beryllium
B Boron
C Carbon
N Nitrogen
O Oxygen
F Fluorine
Ne Neon
Na Sodium
Mg Magnesium
Al Aluminium
Si Silicon
P Phosphorus
S Sulfur
Cl Chlorine
Ar Argon
K Potassium
Ca Calcium
Sc Scandium
Ti Titanium
V Vanadium
Cr Chromium
Mn Manganese
Fe Iron
Co Cobalt
Ni Nickel
Cu Copper
Zn Zinc
Ga Gallium
Ge Germanium
As Arsenic
Se Selenium
Br Bromine
Kr Krypton
Rb Rubidium
Sr Strontium
Y Yttrium
Zr Zirconium
Nb Niobium
Mo Molybdenum
Tc Technetium
Ru Ruthenium
Rh Rhodium
Pd Palladium
Ag Silver
Cd Cadmium
In Indium
Sn Tin
Sb Antimony
Te Tellurium
I Iodine
Xe Xenon
Cs Caesium
Ba Barium
La Lanthanum
Ce Cerium
Pr Praseodymium
Nd Neodymium
Pm Promethium
Sm Samarium
Eu Europium
Gd Gadolinium
Tb Terbium
Dy Dysprosium
Ho Holmium
Er Erbium
Tm Thulium
Yb Ytterbium
Lu Lutetium
Hf Hafnium
Ta Tantalum
W Tungsten
Re Rhenium
Os Osmium
Ir Iridium
Pt Platinum
Au Gold
Hg Mercury
Tl Thallium
Pb Lead
Bi Bismuth
Po Polonium
At Astatine
Rn Radon
Fr Francium
Ra Radium
Ac Actinium
Th Thorium
Pa Protactinium
U Uranium
Np Neptunium
Pu Plutonium
Am Americium
Cm Curium
Bk Berkelium
Cf Californium
Es Einsteinium
Fm Fermium
Md Mendelevium
No Nobelium
Lr Lawrencium
Rf Rutherfordium
Db Dubnium
Sg Seaborgium
Bh Bohrium
Hs Hassium
Mt Meitnerium
Ds Darmstadtium
Rg Roentgenium
Cn Copernicium
Nh Nihonium
Fl Flerovium
Mc Moscovium
Lv Livermorium
Ts Tennessine
Og Oganesson`.split("\n");

const rows = [
  "H - - - - - - - - - - - - - - - - He",
  "Li Be - - - - - - - - - - B C N O F Ne",
  "Na Mg - - - - - - - - - - Al Si P S Cl Ar",
  "K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr",
  "Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe",
  "Cs Ba Ln Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn",
  "Fr Ra An Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og",
  "- - - La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu",
  "- - - Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr",
];
const positions = new Map(rows.flatMap((row, y) => row.split(" ").map((symbol, x) => [symbol, [x + 1, y + 1]])));
const categories = {
  nonmetal: "H C N O P S Se",
  noble: "He Ne Ar Kr Xe Rn Og",
  alkali: "Li Na K Rb Cs Fr",
  alkaline: "Be Mg Ca Sr Ba Ra",
  post: "Al Ga In Sn Tl Pb Bi Po Nh Fl Mc Lv",
  metalloid: "B Si Ge As Sb Te",
  halogen: "F Cl Br I At Ts",
  lanthanide: rows[7].slice(6),
  actinide: rows[8].slice(6),
};
const categoryBySymbol = new Map(Object.entries(categories).flatMap(
  ([category, symbols]) => symbols.split(" ").map(symbol => [symbol, category])
));

export const elements = names.map((line, index) => {
  const [symbol, name] = line.split(" ");
  const [column, row] = positions.get(symbol);
  return {
    symbol, name, column, row, number: index + 1,
    family: categoryBySymbol.get(symbol) ?? "transition",
    atoms: { [symbol]: 1n },
  };
});
export const bySymbol = new Map(elements.map(element => [element.symbol, element]));
