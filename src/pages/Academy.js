import React, { useState } from "react";
import { Link } from "react-router-dom";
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
import photoTheory from "../images/akademia/akademia-zajecia-teoria.jpg";
import photoBook from "../images/akademia/akademia-podrecznik.jpg";

// Podstrona Barber Academy by Shamrock: indywidualny program 120 h,
// skierowany głównie do osób, które chcą się przebranżowić.
// Cena nie jest podawana – kontakt telefoniczny lub e-mail.
const PHOTOS = [
  { src: photoTheory, pos: "50% 12%", wide: true },
  { src: photoBook, pos: "50% 55%", wide: true },
  { src: photoWork, pos: "50% 35%" },
  { src: photoDetail, pos: "50% 40%" },
  { src: photoChairs, pos: "50% 45%" },
];

const EMPTY = { fullName: "", phone: "", email: "", work: "", studies: "", status: "", message: "", consent: false, website: "" };

// Formularz zgłoszeniowy – wysyła dane do funkcji Netlify academy-apply (e-mail na info@).
const ApplicationForm = ({ f, lang, privacyPath }) => {
  const [v, setV] = useState(EMPTY);
  const [state, setState] = useState({ busy: false, ok: false, err: "" });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!v.fullName.trim() || !v.phone.trim() || !v.email.trim() || !v.status || !v.consent) {
      setState({ busy: false, ok: false, err: f.errMissing });
      return;
    }
    setState({ busy: true, ok: false, err: "" });
    try {
      const res = await fetch("/.netlify/functions/academy-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setV(EMPTY);
        setState({ busy: false, ok: true, err: "" });
        return;
      }
      const err = data.error === "email" ? f.errEmail : data.error === "phone" ? f.errPhone : data.error === "missing" ? f.errMissing : f.errGeneric;
      setState({ busy: false, ok: false, err });
    } catch (_) {
      setState({ busy: false, ok: false, err: f.errGeneric });
    }
  };

  if (state.ok) {
    return (
      <p className="academy-form-msg academy-form-msg--ok" role="status">
        {f.success}
      </p>
    );
  }

  return (
    <form className="academy-form" onSubmit={submit} noValidate>
      <div className="academy-form-grid">
        <label>
          <span>{f.fullName}</span>
          <input required name="fullName" autoComplete="name" maxLength={120} value={v.fullName} onChange={set("fullName")} />
        </label>
        <label>
          <span>{f.phone}</span>
          <input required name="phone" type="tel" autoComplete="tel" maxLength={40} value={v.phone} onChange={set("phone")} />
        </label>
        <label>
          <span>{f.email}</span>
          <input required name="email" type="email" autoComplete="email" maxLength={160} value={v.email} onChange={set("email")} />
        </label>
        <label>
          <span>{f.status}</span>
          <select required name="status" value={v.status} onChange={set("status")}>
            <option value="" disabled>
              {f.statusChoose}
            </option>
            {Object.entries(f.statusOptions).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{f.work}</span>
          <input name="work" maxLength={600} placeholder={f.workHint} value={v.work} onChange={set("work")} />
        </label>
        <label>
          <span>{f.studies}</span>
          <input name="studies" maxLength={300} placeholder={f.studiesHint} value={v.studies} onChange={set("studies")} />
        </label>
        <label className="academy-form-wide">
          <span>{f.message}</span>
          <textarea name="message" rows={5} maxLength={2000} placeholder={f.messageHint} value={v.message} onChange={set("message")} />
        </label>
      </div>
      <input className="academy-form-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={v.website} onChange={set("website")} />
      <label className="academy-form-check">
        <input type="checkbox" checked={v.consent} onChange={set("consent")} />
        <span>
          {f.consent} (<Link to={privacyPath}>{f.consentLink}</Link>).
        </span>
      </label>
      {state.err && (
        <p className="academy-form-msg academy-form-msg--err" role="alert">
          {state.err}
        </p>
      )}
      <button className="academy-btn academy-form-submit" type="submit" disabled={state.busy}>
        {state.busy ? f.sending : f.submit}
      </button>
    </form>
  );
};

const Academy = () => {
  const { t, lang, to } = useLang();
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
            <a className="academy-btn" href="#zgloszenie-akademia">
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
            <figure key={i} className={p.wide ? "academy-gallery-wide" : undefined}>
              <img src={p.src} alt={a.photos[i]} loading="lazy" style={{ objectPosition: p.pos }} />
            </figure>
          ))}
        </div>
      </section>

      <section className="academy-section academy-apply" id="zgloszenie-akademia">
        <Title title={a.form.title} />
        <p className="academy-section-lead">{a.form.lead}</p>
        <ApplicationForm f={a.form} lang={lang} privacyPath={to("privacy")} />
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
