# Noah's Cookbook

[noahscookbook.com](https://noahscookbook.com): recipes in Tabular Recipe Notation, the format Michael Chu
created for [Cooking For Engineers](https://www.cookingforengineers.com).

## Add a recipe

1. Copy `recipes/potatoes.ts` and build the tree with `step(verb, detail, from)` and `ing(amount, name, note)`.
   The outermost step is the last thing you do. Ingredients appear top to bottom in the order you write them.
2. Add it to the list in `recipes/index.ts`.

The table, thumbnail, social card, S-expression, structured data, and "ready next" bar are all derived
from that tree by `lib/recipe.ts`.

Quantities are numbers, so they scale. Amounts written inside step text do not.

## Run it

```sh
npm install
npm run dev
npm run typecheck
```
