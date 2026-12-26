// The plan being made, kept in this tab between "Create", "Making" and "Check".
const wish = {
  get: () => JSON.parse(sessionStorage.getItem("wish")),
  set: (value) => sessionStorage.setItem("wish", JSON.stringify(value)),
  clear: () => sessionStorage.removeItem("wish"),
};
