import { ing, step, type Recipe } from "@/lib/recipe";

export const duck: Recipe = {
  slug: "crispy-sous-vide-duck-with-plum-cranberry-sauce",
  title: "Crispy sous vide duck with plum cranberry sauce",
  summary: "Duck breast rendered, bathed in a hoisin marinade, and crisped. The bag juices become the sauce.",
  serves: 2,
  accent: { light: "#a01c48", dark: "#f58aa8" },
  parts: [
    {
      title: "Crispy sous vide duck breast",
      setup: "Heat the water bath to 140°F (60°C).",
      root: step("Slice", "Cut across the grain. Serve over the sauce.", [
        step(
          "Crisp · about 2 min",
          "Save bag liquid for the sauce. Wipe off marinade and pat the skin dry. Sear skin-side down in a preheated skillet over medium-high.",
          [
            step(
              "Bag and sous vide",
              "Seal in one layer with the marinade. Keep the duck submerged.",
              [
                step(
                  "Render · 5–7 min",
                  "Start skin-side down in a cold, dry cast-iron skillet. Cook over medium until light golden.",
                  [
                    step("Score and salt", "Cut a shallow crosshatch through the skin and fat. Salt both sides lightly.", [
                      ing({ n: 2 }, ["thawed, skin-on duck breast", "thawed, skin-on duck breasts"]),
                      ing(undefined, "Kosher salt, to taste")
                    ])
                  ]
                ),
                step("Whisk the marinade", undefined, [
                  ing({ n: 1 / 4, unit: "cup" }, "hoisin"),
                  ing({ n: 1, unit: "tbsp" }, "rice wine vinegar"),
                  ing({ n: 1.5, unit: "tsp" }, "minced fresh ginger"),
                  ing({ n: 1.5, unit: "tsp" }, "minced garlic"),
                  ing({ n: 1.5, unit: "tsp" }, "Sriracha"),
                  ing({ n: 1.5, unit: "tsp" }, "finely grated orange zest"),
                  ing({ n: 1 / 4, unit: "tsp" }, "Chinese five-spice"),
                  ing({ n: 1 / 4, unit: "tsp" }, "ground coriander"),
                  ing({ n: 1 / 2, unit: "tsp" }, "toasted sesame oil")
                ])
              ],
              {
                title: "140°F · thickest point",
                rows: [
                  ["Up to 40 mm", "2 hr 30 min"],
                  ["Up to 45 mm", "3 hr"],
                  ["Up to 50 mm", "3 hr 15 min"]
                ]
              }
            )
          ]
        )
      ])
    },
    {
      title: "Red wine, plum & cranberry sauce",
      setup: "Start the sauce in the last 10 min of the duck’s bath.",
      root: step("Swirl in butter off heat", "Spoon the sauce under the duck to keep the skin crisp.", [
        step("Stir in cranberry", "Start with the smaller amount. Taste before adding the rest.", [
          { ...step("Bring to a full boil", "Then reduce until the sauce coats a spoon.", [
            { ...step("Simmer · 8–10 min", "Cook until soft, then mash about half the fruit.", [
              ing({ n: 3 }, ["fresh plum, pitted and chopped", "fresh plums, pitted and chopped"]),
              ing({ n: 1 / 4, unit: "cup" }, "dry red wine"),
              ing({ n: 1 / 4, unit: "cup" }, "low-sodium chicken stock")
            ]), after: ["Render · 5–7 min", "Whisk the marinade"] },
            ing(undefined, "Marinade and juices from the duck bag")
          ]), after: ["Bag and sous vide"] },
          ing({ n: 1, max: 2, unit: "tbsp" }, "cranberry sauce")
        ]),
        ing({ n: 1, unit: "tbsp" }, "cold unsalted butter")
      ])
    }
  ]
};
