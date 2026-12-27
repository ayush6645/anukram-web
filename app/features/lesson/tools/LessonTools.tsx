import { useState } from "react";
import { ButtonLink } from "~/components/common/Button";
import type { StudyLesson } from "~/utils/studyPlan";
import { quizPage } from "~/utils/addresses";
import { AskAi } from "./AskAi";
import { LessonNotes } from "./LessonNotes";
import "./LessonTools.css";

const TABS = { notes: "Notes", quiz: "Quiz", ask: "Ask AI" };

interface LessonToolsProps {
  lesson: StudyLesson;
  videoId?: string;
  secondNow: () => number | null; // where the video is
  onMoment: (second: number) => void;
}

/** Beside the video: notes, the quiz and questions to the AI. A closed tab keeps what was typed in it. */
export function LessonTools({ lesson, videoId, secondNow, onMoment }: Readonly<LessonToolsProps>) {
  const [open, setOpen] = useState("notes");
  return (
    <div className="lesson-tools">
      <div className="tabs" role="tablist">
        {Object.entries(TABS).map(([tab, name]) => (
          <button key={tab} role="tab" aria-selected={tab === open} onClick={() => setOpen(tab)}>
            {name}
          </button>
        ))}
      </div>
      <div className="tool" role="tabpanel" aria-label={TABS.notes} hidden={open !== "notes"}>
        <LessonNotes lessonId={lesson.lesson_id} secondNow={secondNow} onMoment={onMoment} />
      </div>
      <div className="tool" role="tabpanel" aria-label={TABS.quiz} hidden={open !== "quiz"}>
        <h3>A short quiz on this video</h3>
        <p>Finish the video first, or try it now to see what you already know.</p>
        <div>
          <ButtonLink look="bright" to={quizPage(lesson.link, videoId)}>
            Open the quiz
          </ButtonLink>
        </div>
      </div>
      <div className="tool" role="tabpanel" aria-label={TABS.ask} hidden={open !== "ask"}>
        <AskAi lessonId={lesson.lesson_id} videoId={videoId} onMoment={onMoment} />
      </div>
    </div>
  );
}
