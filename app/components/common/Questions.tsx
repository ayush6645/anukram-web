import { Icon } from "./Icon";
import "./Questions.css";

/** Questions that open when you press them. */
export function Questions({ list }: Readonly<{ list: [question: string, answer: string][] }>) {
  return (
    <div className="questions">
      {list.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <Icon name="back" />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
