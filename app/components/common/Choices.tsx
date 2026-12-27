import { useId } from "react";
import "./Choices.css";

interface ChoicesProps<Value> {
  legend: string;
  options: [Value, string][];
  isChosen: (value: Value) => boolean;
  onChoose: (value: Value) => void;
  many?: boolean; // more than one may be chosen
}

export function Choices<Value extends string | number>({
  legend,
  options,
  isChosen,
  onChoose,
  many = false
}: Readonly<ChoicesProps<Value>>) {
  const name = useId();
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div>
        {options.map(([value, words]) => (
          <label key={value}>
            <input
              type={many ? "checkbox" : "radio"}
              name={name}
              checked={isChosen(value)}
              onChange={() => onChoose(value)}
            />
            <span>{words}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
