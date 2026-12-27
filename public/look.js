// Runs before the page is painted, so that a dark page never flashes white. The choice comes from Settings.
try {
  if (localStorage.getItem("mode") === "dark") document.documentElement.dataset.mode = "dark";
} catch {
  // This browser keeps nothing: the page stays light.
}
