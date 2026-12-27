import type { SignInForm, SignUpForm, User } from "~/types/user";
import apiClient from "./apiClient";

const accountService = {
  me: () => apiClient.get<User>("identity/me"),
  signIn: (form: SignInForm) => apiClient.post("identity/sign-in", form),
  signUp: (form: SignUpForm) => apiClient.post("identity/sign-up", form),
  signOut: () => apiClient.post("identity/sign-out")
};

export default accountService;
