// The form on "Sign in" and "Create an account".
function accountForm(address, words) {
  const form = q("form"), password = q("#pw"), eye = q("#show"), button = q(".wide-b");
  eye.addEventListener("click", () => { const hidden = password.type === "password"; password.type = hidden ? "text" : "password"; eye.textContent = hidden ? "Hide" : "Show"; });
  if (PARAMS.has("next")) all('.box a[href^="sign-"]').forEach((a) => { a.href += location.search; });
  form.addEventListener("submit", (e) => {
    e.preventDefault(); q(".notice", form)?.remove();
    run(button, words, async () => {
      try { await call("POST", address, Object.fromEntries(new FormData(form))); location.assign(nextPage()); } catch (error) {
        add(button, "beforebegin", html`<p class="notice bad" style="margin-bottom:18px" role="alert"><span>${error.message}</span></p>`);
      }
    });
  });
}
