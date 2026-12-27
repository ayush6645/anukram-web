import { Page } from "~/components/layout/Page";
import { Film } from "~/features/film/Film";
import { PARTS } from "~/features/film/filmWords";
import "~/features/info/About.css";
import { AboutText } from "~/features/info/AboutText";
import { FilmWords } from "~/features/info/FilmWords";

export default function About() {
  const film = (
    <div className="about-film">
      <h1>About this project</h1>
      <Film />
      <FilmWords parts={PARTS.map((part) => part.words)} />
    </div>
  );
  return (
    <Page className="about" title="About this project" top={film}>
      <AboutText />
    </Page>
  );
}
