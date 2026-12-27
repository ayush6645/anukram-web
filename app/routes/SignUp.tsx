import { Link, useLocation } from "react-router";
import { Field } from "~/components/common/Field";
import { Page } from "~/components/layout/Page";
import { AccountForm } from "~/features/account/AccountForm";
import { EmailField } from "~/features/account/EmailField";
import { PasswordField } from "~/features/account/PasswordField";
import accountService from "~/services/accountService";

export default function SignUp() {
  const { search } = useLocation();
  const terms = (
    <>
      <p className="small soft">
        By creating an account you agree to the <Link to="/privacy">privacy notice and terms</Link>.
      </p>
      <p>
        Have an account? <Link to={{ pathname: "/sign-in", search }}>Sign in</Link>
      </p>
    </>
  );
  return (
    <Page className="account" title="Create an account">
      <AccountForm
        title="Create an account"
        send={accountService.signUp}
        button="Create account"
        busyWords="Creating your account"
        more={terms}
      >
        <p>Save your plans, notes and quiz results.</p>
        <Field label="Name">
          <input name="name" autoComplete="name" maxLength={80} required />
        </Field>
        <EmailField autoComplete="email" />
        <PasswordField isNew />
      </AccountForm>
    </Page>
  );
}
