import { Link } from "react-router";
import { TopicForm } from "~/components/plan/TopicForm";
import { BigSign } from "./BigSign";

interface WelcomeProps {
  name: string;
  hasDraft: boolean;
}

/** Home before the first plan has started. */
export function Welcome({ name, hasDraft }: Readonly<WelcomeProps>) {
  return (
    <>
      <BigSign
        title={`Welcome, ${name}. Where to first?`}
        text="Name anything you want to learn. You will get a plan with one lesson a day."
      >
        <TopicForm label="Topic" placeholder="For example, SQL for a data job" look="bright" required />
      </BigSign>
      {hasDraft ? (
        <p>
          You have a plan that has not started. <Link to="/plans">Open your plans</Link>
        </p>
      ) : (
        <p>
          Not sure yet? <Link to="/sample">Look at a sample plan</Link>
        </p>
      )}
    </>
  );
}
