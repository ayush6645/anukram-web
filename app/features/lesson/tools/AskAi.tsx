import { type FormEvent, Fragment, type KeyboardEvent, useState } from "react";
import { Button } from "~/components/common/Button";
import { Waiting } from "~/components/common/Loader";
import { toast } from "~/components/common/toast";
import type { AskedQuestion } from "~/types/video";
import "./AskAi.css";
import { MomentButton } from "../MomentButton";
import { useChat } from "./useChat";

const IDEAS = [
  "Explain it with a simple example",
  "What are the most important points?",
  "What do people get wrong here?"
];

interface AskAiProps {
  lessonId: string;
  videoId?: string;
  onMoment: (second: number) => void;
}

/** Every answer comes from the video that is open, with the moments to check it. */
export function AskAi({ lessonId, videoId, onMoment }: Readonly<AskAiProps>) {
  const { past, ask } = useChat(lessonId);
  const [typed, setTyped] = useState("");
  const chat = past.data ?? [];
  const isNew = chat.length === 0 && ask.isIdle;

  function send(question: string) {
    if (!videoId) return toast("Wait until a video is open.");
    if (ask.isPending) return;
    setTyped("");
    ask.mutate({ videoId, question }, { onError: () => setTyped((now) => now || question) });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (typed.trim()) send(typed.trim());
  }

  /** Enter sends the question, and Shift with Enter begins a new line. */
  function sendWithEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  function openMoment(second: number, { youtube_id }: AskedQuestion) {
    if (youtube_id === videoId) onMoment(second);
    else toast("This answer is about another video. Choose that one first.");
  }

  return (
    <>
      <div className="newest-last">
        <div className="chat" aria-live="polite">
          <p>Ask about anything in this video, in your own language.</p>
          {isNew && (
            <div className="ideas">
              {IDEAS.map((idea) => (
                <button key={idea} onClick={() => send(idea)}>
                  {idea}
                </button>
              ))}
            </div>
          )}
          {past.error && <p role="alert">We cannot show your earlier questions right now.</p>}
          {chat.map((asked, at) => (
            <Asked key={at} asked={asked} onMoment={(second) => openMoment(second, asked)} />
          ))}
          {(ask.isPending || ask.isError) && <p className="question">{ask.variables.question}</p>}
          {ask.isPending && <Waiting words="Looking through the video. The first question can take a minute." />}
          {ask.isError && <p role="alert">{ask.error.message}</p>}
        </div>
      </div>
      <form onSubmit={submit}>
        <textarea
          rows={1}
          aria-label="Ask a question"
          placeholder="Type your question"
          maxLength={500}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={sendWithEnter}
          required
        />
        <Button type="submit" look="bright" busy={ask.isPending}>
          Ask
        </Button>
      </form>
    </>
  );
}

function Asked({ asked, onMoment }: Readonly<{ asked: AskedQuestion; onMoment: (second: number) => void }>) {
  return (
    <>
      <p className="question">{asked.question}</p>
      <div>
        {asked.answer ?? "This video does not cover it."}
        {[...new Set(asked.moments)].map((second) => (
          <Fragment key={second}>
            {" "}
            <MomentButton second={second} onOpen={onMoment} />
          </Fragment>
        ))}
      </div>
    </>
  );
}
