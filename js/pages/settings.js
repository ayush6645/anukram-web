languages(q("select"));
q("select").addEventListener("change", (e) => { store.set("language", e.target.value); toast("Saved"); });
q(`[name=look][value=${root.dataset.mode}]`).checked = true;
all("[name=look]").forEach((r) => r.addEventListener("change", () => { setMode(r.value); store.set("mode", r.value); }));
q("#out").addEventListener("click", (e) => run(e.target, "Signing out", async () => { await call("POST", "identity/sign-out"); sessionStorage.clear(); location.assign("./"); }));
const { name, email } = await user;
q("#name").textContent = name; q("#email").textContent = email;
