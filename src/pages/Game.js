import React from "react";
import Title from "../components/Title";
import Footer from "../components/Footer";
import PageMeta from "../components/PageMeta";
import { useLang } from "../i18n";
import { BOOKSY_URL } from "../siteInfo";

// Podstrona z grą "Shamrock: Kolejka". Sama gra to statyczna strona
// w public/gra/play, osadzona w ramce, żeby nawigacja strony została na górze.
const GAME_URL = "/gra/play/index.html";

const Game = () => {
  const { t } = useLang();
  const g = t.game;

  return (
    <div className="page">
      <PageMeta title={t.meta.game[0]} description={t.meta.game[1]} />

      <section className="services game-section">
        <Title title={g.title} />
        <p className="game-lead">{g.lead}</p>

        <div className="game-frame-wrap">
          <iframe
            className="game-frame"
            src={GAME_URL}
            title={g.title}
            loading="eager"
            allow="fullscreen"
            frameBorder="0"
          />
        </div>

        <div className="game-actions">
          <a className="btn-primary" href={GAME_URL} target="_blank" rel="noopener noreferrer">
            {g.open}
          </a>
          <a className="btn-secondary" href={BOOKSY_URL} target="_blank" rel="noopener noreferrer">
            {g.booking}
          </a>
        </div>

        <p className="game-note">{g.note}</p>
      </section>

      <Footer />
    </div>
  );
};

export default Game;
