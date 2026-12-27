import { inThisTab } from "~/utils/storage";
import { wish } from "~/utils/wish";

/** In the demo, answers of our AI that were saved earlier take the place of the backend. */
export const isDemo = () => inThisTab.get("demo") !== null;

export function endDemo() {
  if (!isDemo()) return;
  inThisTab.remove("demo");
  wish.clear();
}
