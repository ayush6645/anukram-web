import { useMutation } from "@tanstack/react-query";
import type { FormEvent, ReactNode } from "react";
import { useNavigate } from "react-router";
import { Button } from "~/components/common/Button";
import { Notice } from "~/components/common/Notice";
import { pageAfterSignIn } from "~/utils/addresses";
import "./AccountForm.css";
import { LinesPicture } from "./LinesPicture";

interface AccountFormProps<Values> {
  title: string;
  send: (values: Values) => Promise<void>;
  button: string;
  busyWords: string;
  children: ReactNode; // the fields
  more: ReactNode; // the words under the button
}

/** "Sign in" and "Create an account". Afterwards the student goes to the page that they wanted. */
export function AccountForm<Values>({
  title,
  send,
  button,
  busyWords,
  children,
  more
}: Readonly<AccountFormProps<Values>>) {
  const navigate = useNavigate();
  const sending = useMutation({
    mutationFn: send,
    onSuccess: () => navigate(pageAfterSignIn(location.search), { replace: true }),
    onError: () => {} // the form shows the message
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sending.mutate(Object.fromEntries(new FormData(event.currentTarget)) as Values);
  }

  return (
    <>
      <LinesPicture />
      <div className="account-form">
        <form onSubmit={submit}>
          <h1>{title}</h1>
          {children}
          {sending.error && <Notice bad text={sending.error.message} />}
          <Button type="submit" className="full" busy={sending.isPending} busyWords={busyWords}>
            {button}
          </Button>
          {more}
        </form>
      </div>
    </>
  );
}
