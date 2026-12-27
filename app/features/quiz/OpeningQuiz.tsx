import { Loader } from "~/components/common/Loader";
import "./OpeningQuiz.css";

export function OpeningQuiz() {
  return (
    <div className="opening-quiz" role="status">
      <Loader label="Opening your quiz" />
      <h1>Opening your quiz</h1>
      <p>The first time, our AI writes it from the video. That can take a minute.</p>
    </div>
  );
}
