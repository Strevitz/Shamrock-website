import React from "react";
import Title from "../components/Title";
import Footer from "../components/Footer";
import PageMeta from "../components/PageMeta";
import { useLang } from "../i18n";
import { PHONE_DISPLAY, PHONE_HREF, EMAIL } from "../siteInfo";
import photoTrainer from "../images/akademia/akademia-szkoleniowiec.jpg";
import banner from "../images/akademia/barber-academy-banner.jpg";
import photoWork from "../images/gallery/shamrock-03.jpg";
import photoDetail from "../images/akademia/akademia-detal.jpg";
import photoChairs from "../images/gallery/shamrock-05.jpg";

// Podstrona Barber Academy by Shamrock: indywidualny program 160 h,
// skierowany głównie do osób, które chcą się przebranżowić.
// Cena nie jest podawana – kontakt telefoniczny lub e-mail.
const PHOTOS = [
  { src: photoWork, pos: "50% 35%" },
  { src: photoDetail, pos: "50% 40%" },
  { src: photoChairs, pos: "50% 45%" },
];

const Academy = () => {
  const { t } = useLang();
  const a = t.academy;
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(a.emailSubject)}`;

  return (
    <div className="page academy">
      <PageMeta title={t.meta.academy[0]} description={t.meta.academy[1]} />

      <header className="academy-hero">
        <img
          className="academy-hero-img"
          src={banner}
          alt="Barber Academy by Shamrock Barber Shop"
          width="1179"
          height="438"
        />
        <div className="academy-hero-text">
          <span className="academy-badge">{a.badge}</span>
          <h1>{a.title}</h1>
          <p className="academy-lead">{a.lead}</p>
          <div className="academy-actions">
            <a className="academy-btn" href="#kontakt-akademia">
              {a.cta}
            </a>
            <a className="academy-btn academy-btn--ghost" href="#program-akademii">
              {a.ctaProgram}
            </a>
          </div>
        </div>
      </header>

      <section className="academy-stats" aria-label={a.badge}>
        {a.stats.map(([value, label]) => (
          <div className="academy-stat" key={value}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className="academy-section academy-change">
        <div className="academy-change-text">
          <Title title={a.changeTitle} />
          {a.changeText.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <div className="academy-forwhom">
          <h3>{a.forWhomTitle}</h3>
          <ul>
            {a.forWhom.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="academy-section academy-benefits-wrap">
        <Title title={a.benefitsTitle} />
        <div className="academy-benefits">
          {a.benefits.map((b, i) => (
            <article className="academy-benefit" key={b.t}>
              <span className="academy-benefit-no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{b.t}</h3>
              <p>{b.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="academy-section academy-trainers">
        <div className="academy-trainers-photo">
          <img src={photoTrainer} alt={a.trainerPhoto} loading="lazy" />
        </div>
        <div className="academy-trainers-text">
          <Title title={a.trainersTitle} />
          {a.trainersText.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      </section>

      <section className="academy-section" id="program-akademii">
        <Title title={a.programTitle} />
        <p className="academy-section-lead">{a.programLead}</p>
        <ol className="academy-modules">
          {a.modules.map((m, i) => (
            <li className="academy-module" key={m.t}>
              <div className="academy-module-head">
                <span className="academy-module-no">{i + 1}</span>
                <span className="academy-module-hours">{m.h}</span>
              </div>
              <h3>{m.t}</h3>
              <p>{m.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="academy-section">
        <Title title={a.galleryTitle} />
        <div className="academy-gallery">
          {PHOTOS.map((p, i) => (
            <figure key={i}>
              <img src={p.src} alt={a.photos[i]} loading="lazy" style={{ objectPosition: p.pos }} />
            </figure>
          ))}
        </div>
      </section>

      <section className="academy-contact" id="kontakt-akademia">
        <h2>{a.contactTitle}</h2>
        <p>{a.contactText}</p>
        <div className="academy-contact-links">
          <a className="academy-contact-card" href={PHONE_HREF}>
            <span>{a.phoneLabel}</span>
            <strong>{PHONE_DISPLAY}</strong>
          </a>
          <a className="academy-contact-card" href={mailto}>
            <span>{a.emailLabel}</span>
            <strong>{EMAIL}</strong>
          </a>
        </div>
      </section>

      <section className="academy-section academy-faq">
        <Title title={a.faqTitle} />
        <div className="academy-faq-list">
          {a.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Academy;
