import { type FormEvent, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Choices } from "~/components/common/Choices";
import { Field } from "~/components/common/Field";
import { LanguageSelect } from "~/components/common/LanguageSelect";
import type { Level, PlanAnswers } from "~/types/plan";
import { isoDay } from "~/utils/dates";
import { usualLanguage } from "~/utils/languages";
import { wish } from "~/utils/wish";
import "./PlanForm.css";
import { PlanLength } from "./PlanLength";
import { TopicField } from "./TopicField";

const LEVELS: [Level, string][] = [
  ["new", "New to it"],
  ["some", "Some experience"],
  ["confident", "Confident"]
];
const WEEKS = [2, 4, 8, 12].map((weeks): [number, string] => [weeks, `${weeks} weeks`]);
const MINUTES = [15, 25, 45, 60].map((minutes): [number, string] => [minutes, `${minutes} minutes`]);
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, at): [number, string] => [at + 1, day]);

/** The answers from last time, or else the usual ones. */
function firstAnswers(topic: string | null): PlanAnswers {
  const today = isoDay();
  const before = wish.get()?.answers ?? {
    topic: "",
    level: "new",
    weeks: 4,
    minutes_per_day: 25,
    study_days: [1, 2, 3, 4, 5, 6],
    start_date: today,
    video_language: usualLanguage()
  };
  return { ...before, topic: topic ?? before.topic, start_date: before.start_date < today ? today : before.start_date };
}

/** Everything the AI needs to know to write a plan. */
export function PlanForm() {
  const [search] = useSearchParams();
  const [answers, setAnswers] = useState(() => firstAnswers(search.get("topic")));
  const navigate = useNavigate();
  const { topic, level, weeks, minutes_per_day, study_days, start_date, video_language } = answers;

  const change = (part: Partial<PlanAnswers>) => setAnswers({ ...answers, ...part });

  function changeDay(day: number) {
    const days = study_days.includes(day) ? study_days.filter((other) => other !== day) : [...study_days, day];
    change({ study_days: days.sort() });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    wish.set({ answers: { ...answers, topic: topic.trim() }, request_key: crypto.randomUUID() });
    navigate("/building");
  }

  return (
    <form className="plan-form" onSubmit={submit}>
      <TopicField value={topic} onChange={(typed) => change({ topic: typed })} />
      <Choices
        legend="Where are you now?"
        options={LEVELS}
        isChosen={(value) => value === level}
        onChoose={(value) => change({ level: value })}
      />
      <Choices
        legend="How long do you want to take?"
        options={WEEKS}
        isChosen={(value) => value === weeks}
        onChoose={(value) => change({ weeks: value })}
      />
      <Choices
        legend="Time each day"
        options={MINUTES}
        isChosen={(value) => value === minutes_per_day}
        onChoose={(value) => change({ minutes_per_day: value })}
      />
      <Choices
        legend="Study days"
        options={DAYS}
        isChosen={(value) => study_days.includes(value)}
        onChoose={changeDay}
        many
      />
      <Field label="Start on">
        <input
          type="date"
          min={isoDay()}
          value={start_date}
          onChange={(event) => change({ start_date: event.target.value })}
          required
        />
      </Field>
      <Field label="Video language" hint="You can switch it for any lesson.">
        <LanguageSelect value={video_language} onChoose={(language) => change({ video_language: language })} />
      </Field>
      <PlanLength weeks={weeks} daysPerWeek={study_days.length} startDate={start_date} />
    </form>
  );
}
