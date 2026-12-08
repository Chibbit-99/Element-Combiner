# Mixmatter

Mixmatter is an open-ended chemistry sandbox. Pick from all 118 elements, combine as many ingredients as you like, and reuse discoveries to make ever stranger compounds.

## Play locally

Serve this folder over HTTP with any static server. With Python installed, run:

```sh
python3 -m http.server 3000
```

Open http://localhost:3000. The game needs no build step, server-side code, or account. Your discovery journal is saved in the current browser.

## How mixing works

Every click adds one atom or one full copy of an existing compound. Pick two or more ingredients and click **Combine** or press **Ctrl+Enter** (**Command+Enter** on macOS). Try H + H + O for water, then mix that discovery with O to find hydrogen peroxide. Mix Water with Francium to trigger the Francium Cascade and discover the Francium Cascade Adduct. You can also add H + H + O directly with the Francium.

Every result is keyed by its exact elemental composition, so changing ingredient order or arriving at the same formula by another route won't create duplicates. A curated list identifies familiar real formulas, including a few elemental molecules. Scripted reactivity events depend on which ingredients you added. They leave a note in the journal while the result retains the combined formula for future recipes. The Francium Cascade is fictional and inspired by trends in alkali-metal reactivity.

Fictional results get deterministic, chemistry-inspired names. Small recipes use stoichiometric prefixes such as di- and tetra- and familiar endings such as -oxide and -chloride. Larger recipes use cluster names and progressively stranger coordination motifs, polymorph labels, defect names, and lab nicknames tied to their constituent elements. These fictional descriptors are part of the game. The formula gives the exact composition. Atom counts use JavaScript BigInt, so repeated recombination can exceed the safe integer range without losing precision. There is no fixed end state or maximum recipe size in the rules.

The fonts in `assets/` are distributed under the included SIL Open Font Licenses. The banner illustration was generated for this project.
