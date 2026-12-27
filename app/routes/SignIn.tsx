import { Link, useLocation } from "react-router";
import { Page } from "~/components/layout/Page";
import { AccountForm } from "~/features/account/AccountForm";
import { EmailField } from "~/features/account/EmailField";
import { PasswordField } from "~/features/account/PasswordField";
import accountService from "~/services/accountService";

export default function SignIn() {
  const { search } = useLocation();
  const signUp = (
    <p>
      New here? <Link to={{ pathname: "/sign-up", search }}>Create an account</Link>
    </p>
  );
  return (
    <Page className="account" title="Sign in">
      <AccountForm title="Sign in" send={accountService.signIn} button="Sign in" busyWords="Signing in" more={signUp}>
        <EmailField autoComplete="username" />
        <PasswordField />
      </AccountForm>
    </Page>
  );
}
