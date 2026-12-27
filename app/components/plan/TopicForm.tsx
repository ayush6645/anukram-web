import { Form } from "react-router";
import { Button } from "~/components/common/Button";
import "./TopicForm.css";

interface TopicFormProps {
  label: string;
  placeholder?: string;
  look?: "main" | "bright";
  required?: boolean;
}

/** One field that leads to "Create a plan" with the topic filled in. */
export function TopicForm({ label, placeholder = label, look, required }: Readonly<TopicFormProps>) {
  return (
    <Form className="topic-form" action="/create">
      <input name="topic" aria-label={label} placeholder={placeholder} maxLength={120} required={required} />
      <Button type="submit" look={look}>
        Make my plan
      </Button>
    </Form>
  );
}
