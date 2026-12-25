import { card, size } from "@/lib/og";
import { potatoes } from "@/recipes/potatoes";

export { size };
export const contentType = "image/png";
export const alt = "Noah’s Cookbook: recipes drawn as tables";

export default function Image() {
  return card(potatoes, "Noah’s Cookbook");
}
