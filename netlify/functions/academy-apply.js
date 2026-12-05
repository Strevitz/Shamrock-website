// Barber Academy: formularz zgłoszeniowy z podstrony /akademia.
// Wysyła zgłoszenie e-mailem do salonu (info@) i krótkie potwierdzenie do kandydata.
const { json, sendMail, STAFF_EMAIL } = require("./_lib");

const STATUS = {
  pupil: "Uczeń",
  student: "Student",
  none: "Nie uczę się / nie studiuję",
};

const clean = (v, max) => String(v || "").replace(/\r/g, "").trim().slice(0, max);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CONFIRM = {
  pl: {
    subject: "Barber Academy by Shamrock – otrzymaliśmy Twoje zgłoszenie",
    text: (n) =>
      `Cześć ${n},\n\ndziękujemy za zgłoszenie do Barber Academy by Shamrock. Odezwiemy się telefonicznie lub e-mailem, żeby opowiedzieć o programie, cenie i terminach.\n\nShamrock Barber Shop\nul. Widok 10, 00-023 Warszawa\ntel. 884 769 758`,
  },
  en: {
    subject: "Barber Academy by Shamrock – we have received your application",
    text: (n) =>
      `Hi ${n},\n\nthank you for applying to Barber Academy by Shamrock. We will get back to you by phone or e-mail with details about the programme, price and dates.\n\nShamrock Barber Shop\nul. Widok 10, 00-023 Warsaw\ntel. +48 884 769 758`,
  },
  uk: {
    subject: "Barber Academy by Shamrock – ми отримали вашу заявку",
    text: (n) =>
      `Вітаємо, ${n}!\n\nДякуємо за заявку до Barber Academy by Shamrock. Ми зв'яжемося з вами телефоном або e-mail, щоб розповісти про програму, ціну та терміни.\n\nShamrock Barber Shop\nul. Widok 10, 00-023 Warszawa\nтел. +48 884 769 758`,
  },
};

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "method" });
  try {
    const body = JSON.parse(event.body || "{}");
    // Pole-pułapka na boty: prawdziwy użytkownik go nie widzi.
    if (body.website) return json(200, { ok: true });

    const lang = ["pl", "en", "uk"].includes(body.lang) ? body.lang : "pl";
    const f = {
      fullName: clean(body.fullName, 120),
      phone: clean(body.phone, 40),
      email: clean(body.email, 160),
      work: clean(body.work, 600),
      studies: clean(body.studies, 300),
      status: STATUS[body.status] ? body.status : "",
      message: clean(body.message, 2000),
    };

    if (!f.fullName || !f.phone || !f.email || !f.status || body.consent !== true) {
      return json(400, { error: "missing" });
    }
    if (!EMAIL_RE.test(f.email)) return json(400, { error: "email" });
    if (f.phone.replace(/\D/g, "").length < 7) return json(400, { error: "phone" });

    const sent = await sendMail({
      to: STAFF_EMAIL(),
      replyTo: f.email,
      subject: `Barber Academy – zgłoszenie: ${f.fullName}`,
      text: [
        "Nowe zgłoszenie do Barber Academy by Shamrock",
        "",
        `Imię i nazwisko: ${f.fullName}`,
        `Telefon: ${f.phone}`,
        `E-mail: ${f.email}`,
        `Status ucznia / studenta: ${STATUS[f.status]}`,
        `Studia / szkoła: ${f.studies || "—"}`,
        `Dotychczasowa praca: ${f.work || "—"}`,
        "",
        "Wiadomość:",
        f.message || "—",
        "",
        `Język formularza: ${lang.toUpperCase()}`,
        "Kandydat zgodził się na przetwarzanie danych w celu obsługi zgłoszenia.",
      ].join("\n"),
    });
    if (!sent) return json(503, { error: "mail_unavailable" });

    const c = CONFIRM[lang];
    await sendMail({
      to: f.email,
      replyTo: STAFF_EMAIL(),
      subject: c.subject,
      text: c.text(f.fullName.split(" ")[0]),
    }).catch((e) => console.error(e));

    return json(200, { ok: true });
  } catch (e) {
    console.error(e);
    return json(500, { error: "server_error" });
  }
};
