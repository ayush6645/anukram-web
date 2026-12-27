import { TextButton } from "~/components/common/Button";
import "./TopicField.css";

const POPULAR = ["Excel for office work", "Spoken English for interviews", "Python basics"];

interface TopicFieldProps {
  value: string;
  onChange: (topic: string) => void;
}

/** What to learn: typed, or one of the popular topics. */
export function TopicField({ value, onChange }: Readonly<TopicFieldProps>) {
  return (
    <div className="topic-field">
      <input
        aria-label="Topic"
        placeholder="For example, SQL for a data job"
        title="Write what you want to learn"
        pattern=".*\S.*"
        maxLength={120}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
      <p>
        <span className="soft">Popular topics:</span>
        {POPULAR.map((topic) => (
          <TextButton key={topic} onClick={() => onChange(topic)}>
            {topic}
          </TextButton>
        ))}
      </p>
    </div>
  );
}
