import { ing, step, type Recipe } from "@/lib/recipe";

export const potatoes: Recipe = {
  slug: "air-fryer-purple-miso-mashed-potatoes",
  title: "Air-fryer purple miso mashed potatoes",
  summary: "Purple potatoes, air-fried whole, shredded once, and folded into miso-thyme cream.",
  serves: 2.5,
  servesNote: "as a side",
  accent: { light: "#5b2a9d", dark: "#b79af2" },
  parts: [
    {
      title: "Mashed potatoes",
      setup: "Fit the Vitamix with the Large Shred disc #5.",
      root: step("Taste and season", "Warm gently to serve.", [
        step("Fold together", "If thick, add warm water or cream 1 tsp at a time.", [
          step("Shred", "Pass through the disc once.", [
            step("Peel & cool", "Peel when cool enough to handle, then cool toward room temp.", [
              step("Air-fry at 400°F", "Check at 20 min. Cook until a knife slides through the center easily.", [
                ing({ n: 40 / 3, unit: "oz", also: { n: 380, unit: "g" } }, "small purple potatoes", "Whole, skins on")
              ])
            ])
          ]),
          step("Whisk", "Off heat", [
            step("Warm gently", "2–3 min, then remove the thyme.", [
              step("Stir", "30 sec", [
                step("Melt", "Low heat", [ing({ n: 2.5, unit: "tbsp" }, "unsalted butter")]),
                ing({ n: 0.5, unit: "tsp" }, "minced garlic")
              ]),
              ing({ n: 2, unit: "tbsp" }, "heavy cream"),
              ing({ n: 1, unit: "tbsp" }, "water"),
              ing({ n: 1 }, ["small sprig fresh thyme", "small sprigs fresh thyme"])
            ]),
            ing({ n: 2, unit: "tsp" }, "white miso")
          ])
        ]),
        ing(undefined, "Fine sea salt, to taste")
      ])
    }
  ],
  notes: [
    {
      title: "Five-spice variation",
      body: "Swap the thyme for a scant 1/16 tsp Chinese five-spice. Stir it into the garlic butter just before adding the cream."
    }
  ]
};
