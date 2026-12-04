import React from "react";
import Hero from "../components/Hero";
import Banner from "../components/Banner";
import Services from "../components/Services";
import LocalIntro from "../components/LocalIntro";
import CurrentOffers from "../components/CurrentOffers";
import News from "../components/News";
import Footer from "../components/Footer";
import PageMeta from "../components/PageMeta";
import Title from "../components/Title";
import { Link } from "react-router-dom";
import { PHONE_DISPLAY, PHONE_HREF, BOOKSY_URL } from "../siteInfo";
import { useLang } from "../i18n";

const Home = () => {
  const { t, to } = useLang();
  return (
    <div className="page">
      <PageMeta />
      <Hero>
        <Banner title={t.home.title} subtitle={t.home.subtitle}>
          <div className="hero-buttons">
            <a href={BOOKSY_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
              {t.bookOnline}
            </a>
            <a href={PHONE_HREF} className="btn-primary btn-outline">
              {t.call} {t.phonePrefix}{PHONE_DISPLAY}
            </a>
          </div>
        </Banner>
      </Hero>
      <Services />
      <LocalIntro />
      <CurrentOffers />
      <News />
      <section className="services home-game-teaser">
        <Title title={t.game.teaserTitle} />
        <p className="game-lead">{t.game.teaserText}</p>
        <div className="game-actions">
          <Link to={to("game")} className="btn-primary">
            {t.game.teaserBtn}
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Home;
