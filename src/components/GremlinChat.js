import React, { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaPaperPlane, FaTimes } from "react-icons/fa";
import { RoomContext } from "../context";
import gremlinPoster from "../images/gremlin.webp";
import gremlinAnim from "../images/gremlin-anim.webp";
import { useLang, servicePath, localizeService } from "../i18n";
import {
  PHONE_DISPLAY,
  PHONE_HREF,
  EMAIL,
  BOOKSY_URL,
  WHATSAPP_URL,
  INSTAGRAM_URL,
  FACEBOOK_URL,
  ADDRESS_LINE,
  MAPS_DIRECTIONS_URL,
} from "../siteInfo";
import { PRICE_PROMO, PRICE_REGULAR } from "../membership/config";
import "./GremlinChat.css";

// Czat-bot „Gremlin” – gotowe odpowiedzi na najczęstsze pytania (PL / EN / UA).
// Działa w całości w przeglądarce, bez płatnych usług. Treści odpowiedzi edytujesz w INTENTS poniżej.

const ext = { target: "_blank", rel: "noopener noreferrer" };
const A = ({ href, children }) => (
  <a href={href} {...ext}>
    {children}
  </a>
);

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");

// ---------- teksty interfejsu ----------
const UI = {
  pl: {
    name: "Gremlin z Shamrocka",
    status: "odpowiada od ręki, choć niechętnie",
    open: "Otwórz czat z Gremlinem",
    close: "Zamknij czat",
    placeholder: "Zapytaj o termin, cenę, akademię…",
    send: "Wyślij",
    teaser: "Psst… pytaj śmiało. Nie gryzę. Zazwyczaj.",
    chipsTitle: "Najczęstsze pytania",
    note: "Gremlin to automat z gotowymi odpowiedziami. Rezerwacje przyjmuje Booksy, telefon i WhatsApp.",
  },
  en: {
    name: "The Shamrock Gremlin",
    status: "replies instantly, if grudgingly",
    open: "Open chat with the Gremlin",
    close: "Close chat",
    placeholder: "Ask about slots, prices, the academy…",
    send: "Send",
    teaser: "Psst… ask away. I don't bite. Usually.",
    chipsTitle: "Popular questions",
    note: "The Gremlin is a bot with ready answers. Bookings go through Booksy, phone or WhatsApp.",
  },
  uk: {
    name: "Гремлін із Shamrock",
    status: "відповідає одразу, хоч і бурчить",
    open: "Відкрити чат із Гремліном",
    close: "Закрити чат",
    placeholder: "Запитай про запис, ціни, академію…",
    send: "Надіслати",
    teaser: "Псс… питай сміливо. Я не кусаюсь. Зазвичай.",
    chipsTitle: "Часті питання",
    note: "Гремлін – бот із готовими відповідями. Запис – через Booksy, телефон або WhatsApp.",
  },
};

// ---------- cennik z Contentful (te same dane co na stronie) ----------
function Prices({ c }) {
  const { services, lang, t } = c;
  if (!services || !services.length) {
    return (
      <>
        {c.L(
          "Cennik właśnie się ładuje. Pełną listę znajdziesz w zakładce ",
          "The price list is still loading. See the full list on the ",
          "Прайс ще завантажується. Повний список – на сторінці "
        )}
        <Link to={c.to("booking")}>{c.L("Rezerwacje", "Booking", "Запис")}</Link>.
      </>
    );
  }
  return (
    <>
      {c.L(
        "Proszę, cennik. Nie targuję się, mam brzytwę:",
        "Here's the menu. No haggling – I've got a razor:",
        "Ось прайс. Не торгуюсь – у мене бритва:"
      )}
      <ul className="gch-prices">
        {services.map((raw) => {
          const s = localizeService(raw, lang);
          return (
            <li key={s.id}>
              <Link to={servicePath(s.slug, lang)}>{s.name}</Link>
              <span>
                {s.price} {t.currency} · {s.size} {t.min}
              </span>
            </li>
          );
        })}
      </ul>
      {c.L("Zarezerwujesz w ", "Book on ", "Записатися можна в ")}
      <A href={BOOKSY_URL}>Booksy</A>.
    </>
  );
}

// ---------- baza wiedzy ----------
// k: słowa kluczowe (bez polskich znaków, małymi literami), w: waga, a: odpowiedź
const INTENTS = [
  {
    id: "greet",
    w: 0.5,
    k: ["czesc", "hej", "siema", "witam", "dzien dobry", "elo", "yo", "hello", "hi ", "hey", "привіт", "добрий день", "вітаю"],
    a: (c) =>
      c.L(
        "No siema. Jestem Gremlin z Shamrocka. Pytaj szybko, bo brzytwa stygnie – o termin, ceny, dojazd, akademię albo klub.",
        "Well, well. I'm the Shamrock Gremlin. Ask quickly, my razor's getting cold – slots, prices, directions, the academy or the club.",
        "Ну привіт. Я Гремлін із Shamrock. Питай швидко, бо бритва холоне – про запис, ціни, дорогу, академію чи клуб."
      ),
  },
  {
    id: "booking",
    k: ["rezerw", "umow", "zapis", "zapisac", "wizyt", "book", "appointment", "reserve", "запис", "забронювати", "візит"],
    a: (c) => (
      <>
        {c.L(
          "Najszybciej online w ",
          "Quickest way: online on ",
          "Найшвидше – онлайн у "
        )}
        <A href={BOOKSY_URL}>Booksy</A>
        {c.L(
          " – widzisz wolne terminy i sam wybierasz barbera. Wolisz pogadać? Dzwoń: ",
          " – you see free slots and pick your barber. Prefer to talk? Call ",
          " – бачиш вільні години й обираєш барбера. Хочеш поговорити? Дзвони: "
        )}
        <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        {c.L(" albo pisz na ", " or text us on ", " або пиши у ")}
        <A href={WHATSAPP_URL}>WhatsApp</A>.
        {c.L(" Tylko się nie spóźnij.", " Just don't be late.", " Тільки не запізнюйся.")}
      </>
    ),
  },
  {
    id: "slots",
    w: 1.2,
    k: ["termin", "wolne", "wolny", "dzis", "jutro", "kiedy", "godzina wolna", "miejsce", "slot", "available", "free time", "today", "tomorrow", "when", "вільн", "сьогодні", "завтра", "коли"],
    a: (c) => (
      <>
        {c.L(
          "Grafiku nie trzymam w pazurach – zmienia się co chwilę. Aktualne wolne terminy na żywo masz w ",
          "I don't keep the schedule in my claws – it changes all the time. Live free slots are on ",
          "Графік у лапах не тримаю – він постійно змінюється. Актуальні вільні години – у "
        )}
        <A href={BOOKSY_URL}>Booksy</A>
        {c.L(
          ". Na dziś albo „na już” najlepiej zadzwoń: ",
          ". For today or right now, best call: ",
          ". На сьогодні чи «вже» – краще зателефонуй: "
        )}
        <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        {c.L(
          " – znajdziemy Ci miejsce, jeśli się da. Członkowie klubu mają pierwszeństwo przy terminach.",
          " – we'll squeeze you in if we can. Club members get priority on slots.",
          " – знайдемо місце, якщо можливо. Члени клубу мають пріоритет."
        )}
      </>
    ),
  },
  {
    id: "prices",
    k: ["cen", "cennik", "koszt", "ile kosztuje", "ile placi", "ile za", "zl", "price", "cost", "how much", "pricing", "цін", "скільки", "вартість", "коштує"],
    a: (c) => <Prices c={c} />,
  },
  {
    id: "location",
    k: ["dojazd", "dojech", "adres", "gdzie", "lokaliz", "metro", "mapa", "parking", "zaparkowac", "dworzec", "rotund", "where", "address", "direction", "location", "get there", "адрес", "де ви", "дістатися", "доїхати", "метро"],
    a: (c) => (
      <>
        {c.L("Siedzę przy ", "I lurk at ", "Сиджу на ")}
        <strong>{ADDRESS_LINE}</strong>
        {c.L(
          " – obok Rotundy, naprzeciwko hotelu PURO, kilka minut pieszo od metra Centrum i Dworca Centralnego. Trasa: ",
          " – next to the Rotunda, opposite PURO Hotel, a few minutes' walk from Centrum metro and Warszawa Centralna. Directions: ",
          " – біля Ротонди, навпроти готелю PURO, кілька хвилин пішки від метро Centrum і Центрального вокзалу. Маршрут: "
        )}
        <A href={MAPS_DIRECTIONS_URL}>Google Maps</A>
        {c.L(". Więcej na stronie ", ". More on the ", ". Більше на сторінці ")}
        <Link to={c.to("contact")}>{c.L("Kontakt", "Contact page", "Контакти")}</Link>.
      </>
    ),
  },
  {
    id: "hours",
    k: ["godzin", "otwar", "czynne", "czynni", "niedziel", "sobot", "do ktorej", "od ktorej", "hours", "open", "close", "sunday", "saturday", "годин", "працюєте", "відкрит", "неділ", "субот"],
    a: (c) =>
      c.L(
        "Pon–pt 9:00–21:00, sobota 9:00–18:00, niedziela – zamknięte. Nawet gremlin musi kiedyś odpocząć.",
        "Mon–Fri 9:00–21:00, Saturday 9:00–18:00, Sunday closed. Even a gremlin needs a day off.",
        "Пн–пт 9:00–21:00, субота 9:00–18:00, неділя – вихідний. Навіть гремліну треба відпочити."
      ),
  },
  {
    id: "team",
    k: ["ekipa", "kto pracuje", "kto strzyze", "barberzy", "barberow", "fryzjer", "zespol", "wybrac barbera", "team", "who works", "barbers", "staff", "команда", "барбери", "хто працює"],
    a: (c) => (
      <>
        {c.L(
          "Ekipa to doświadczeni barberzy od klasyki po fade’y i brzytwę. Poznasz ich na stronie ",
          "The crew are seasoned barbers – classics, fades and razor shaves. Meet them on the ",
          "Команда – досвідчені барбери: класика, фейди й бритва. Познайомся на сторінці "
        )}
        <Link to={c.to("team")}>{c.L("Ekipa", "Team page", "Команда")}</Link>
        {c.L(
          ", a konkretnego barbera wybierzesz przy rezerwacji w ",
          ", and you can pick a specific barber when booking on ",
          ", а конкретного барбера обереш під час запису в "
        )}
        <A href={BOOKSY_URL}>Booksy</A>.
      </>
    ),
  },
  {
    id: "academy",
    w: 2,
    k: ["akadem", "kurs", "szkoleni", "nauk", "uczyc", "nauczyc", "zostac barberem", "na barbera", "przebranz", "zmienic zawod", "kursant", "academy", "course", "training", "learn", "become a barber", "академ", "курс", "навчан", "навчит", "стати барбером"],
    a: (c) => (
      <>
        {c.L(
          "Akademia Barberska by Shamrock: indywidualny program 120 h, od zera, w działającym barbershopie. Gwarantowani modele, szkoleniowcy z 10+ latami w barberingu i 5 latami w szkoleniu ludzi, a po kursie pomoc w znalezieniu pracy. Wyszkoliliśmy już ponad 60 barberów. Doświadczenie niepotrzebne – wystarczy chęć i cierpliwość. Szczegóły i program: ",
          "Barber Academy by Shamrock: a one-to-one 120-hour programme from scratch, in a working barbershop. Guaranteed models, trainers with 10+ years in barbering and 5 years of teaching, plus help finding a job afterwards. 60+ barbers trained so far. No experience needed – just will and patience. Details and programme: ",
          "Barber Academy by Shamrock: індивідуальна програма 120 год з нуля, у справжньому барбершопі. Гарантовані моделі, тренери з 10+ роками в барберингу та 5 роками навчання людей, після курсу – допомога з працевлаштуванням. Уже понад 60 випускників. Досвід не потрібен. Деталі й програма: "
        )}
        <Link to={c.to("academy")}>{c.L("Akademia", "Academy", "Академія")}</Link>.
      </>
    ),
  },
  {
    id: "academyPrice",
    w: 10,
    all: [["akadem", "kurs", "szkoleni", "academy", "course", "training", "академ", "курс", "навчан"], ["cen", "koszt", "ile", "termin", "kiedy", "start", "zapis", "zglos", "price", "cost", "how much", "when", "apply", "enrol", "цін", "скільки", "коли", "запис"]],
    k: [],
    a: (c) => (
      <>
        {c.L(
          "Cenę i terminy akademii ustalamy indywidualnie – zależą od Twojego tempa i grafiku. Zadzwoń: ",
          "Academy price and dates are set individually – they depend on your pace and schedule. Call ",
          "Ціну й дати академії узгоджуємо індивідуально – залежно від твого темпу й графіка. Дзвони: "
        )}
        <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        {c.L(", napisz na ", ", email ", ", пиши на ")}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        {c.L(" albo wypełnij formularz na stronie ", " or fill in the form on the ", " або заповни форму на сторінці ")}
        <Link to={c.to("academy")}>{c.L("Akademia", "Academy page", "Академія")}</Link>
        {c.L(
          " – odezwiemy się i opowiemy o wszystkim.",
          " – we'll get back to you with everything.",
          " – ми зв'яжемося й усе розповімо."
        )}
      </>
    ),
  },
  {
    id: "academyProgram",
    w: 11,
    all: [["akadem", "kurs", "academy", "course", "академ", "курс"], ["program", "modul", "czego", "co bede", "ile godzin", "jak dlugo", "egzamin", "certyfik", "syllabus", "what will", "how long", "exam", "certificate", "програм", "модул", "скільки годин", "іспит", "сертиф"]],
    k: [],
    a: (c) => (
      <>
        {c.L(
          "Program 120 h: start w zawodzie i higiena (12 h), nożyczki (24 h), maszynka i fade (30 h), broda, wąsy i brzytwa (20 h), stylizacja i kosmetyki (8 h), klient i rynek pracy (10 h), praktyka i egzamin (16 h). Kolejność i tempo dopasowujemy do Ciebie. Całość: ",
          "120-hour programme: getting started & hygiene (12 h), scissors (24 h), clippers & fades (30 h), beard, moustache & razor (20 h), styling & products (8 h), clients & the job market (10 h), practice & exam (16 h). Order and pace fit you. Full details: ",
          "Програма 120 год: старт у професії й гігієна (12 год), ножиці (24 год), машинка й фейд (30 год), борода, вуса й бритва (20 год), стайлінг і косметика (8 год), клієнт і ринок праці (10 год), практика й іспит (16 год). Порядок і темп – під тебе. Деталі: "
        )}
        <Link to={c.to("academy")}>{c.L("Akademia", "Academy", "Академія")}</Link>.
      </>
    ),
  },
  {
    id: "membership",
    w: 1.5,
    k: ["klub", "subskryp", "czlonk", "abonament", "karnet", "szamrok", "miesiecz", "membership", "member", "subscription", "club", "клуб", "підписк", "членств", "абонемент"],
    a: (c) => (
      <>
        {c.L(
          `Klub Szamrokersów – członkostwo w Shamrocku: 10% rabatu na usługi i kosmetyki, Priority Booking (pierwszeństwo przy terminach), Personal Concierge i oferty tylko dla członków. Teraz na start ${PRICE_PROMO} zł / miesiąc (cena standardowa ${PRICE_REGULAR} zł), odnawia się co miesiąc, rezygnujesz kiedy chcesz. Przy fotelu pokazujesz kartę z kodem QR. Dołączysz tutaj: `,
          `The Szamrokers Club – Shamrock membership: 10% off services and products, Priority Booking, Personal Concierge and members-only offers. Launch price ${PRICE_PROMO} PLN / month (standard ${PRICE_REGULAR} PLN), renews monthly, cancel any time. Show your QR card at the chair. Join here: `,
          `Клуб Шамрокерів – членство в Shamrock: знижка 10% на послуги й косметику, Priority Booking, Personal Concierge і пропозиції лише для членів. Стартова ціна ${PRICE_PROMO} зл / місяць (стандартна ${PRICE_REGULAR} зл), поновлюється щомісяця, скасувати можна будь-коли. Біля крісла показуєш QR-картку. Приєднатися: `
        )}
        <Link to={c.to("membership")}>{c.L("Klub", "Club", "Клуб")}</Link>.
      </>
    ),
  },
  {
    id: "promo",
    w: 1.3,
    k: ["promoc", "promo", "rabat", "znizk", "taniej", "okazj", "kod rabat", "discount", "deal", "offer", "cheaper", "знижк", "акці", "дешевше", "промо"],
    a: (c) => (
      <>
        {c.L(
          "Najpewniejsza zniżka to Klub Szamrokersów: stałe 10% na usługi i kosmetyki plus promocje tylko dla członków – szczegóły w zakładce ",
          "The surest discount is the Szamrokers Club: a permanent 10% off services and products plus members-only deals – see the ",
          "Найнадійніша знижка – Клуб Шамрокерів: постійні 10% на послуги й косметику плюс акції лише для членів – дивись сторінку "
        )}
        <Link to={c.to("membership")}>{c.L("Klub", "Club page", "Клуб")}</Link>
        {c.L(
          ". Bieżące akcje ogłaszamy na ",
          ". We announce current offers on ",
          ". Поточні акції оголошуємо в "
        )}
        <A href={INSTAGRAM_URL}>Instagramie</A>
        {c.L(" i ", " and ", " і ")}
        <A href={FACEBOOK_URL}>Facebooku</A>
        {c.L(" – obserwuj, bo nie będę powtarzał.", " – follow, I won't repeat myself.", " – стеж, бо повторювати не буду.")}
      </>
    ),
  },
  {
    id: "cancel",
    w: 1.5,
    k: ["odwol", "przeloz", "zmienic termin", "zmiana terminu", "anul", "spoznie", "spoznic", "cancel", "reschedul", "change my", "late", "скасу", "перенес", "запізн"],
    a: (c) => (
      <>
        {c.L(
          "Wizytę z Booksy zmienisz lub odwołasz w aplikacji. Możesz też zadzwonić: ",
          "Booksy bookings can be changed or cancelled in the app. Or call ",
          "Запис із Booksy можна змінити чи скасувати в застосунку. Або дзвони: "
        )}
        <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        {c.L(
          ". Daj znać jak najwcześniej, żeby termin trafił do kogoś innego – gremliny nie lubią pustych foteli.",
          ". Let us know as early as possible so someone else can take the slot – gremlins hate empty chairs.",
          ". Повідом якомога раніше, щоб час зайняв хтось інший – гремліни не люблять порожніх крісел."
        )}
      </>
    ),
  },
  {
    id: "walkin",
    w: 1.5,
    k: ["bez rezerwacji", "bez zapisu", "z ulicy", "wpasc", "przyjsc teraz", "walk in", "walk-in", "without booking", "без запису", "прийти зараз"],
    a: (c) => (
      <>
        {c.L(
          "Wpadaj, ale wolnego fotela nie gwarantuję. Zadzwoń chwilę wcześniej: ",
          "Drop by, but I can't promise a free chair. Call shortly before: ",
          "Заходь, але вільного крісла не гарантую. Зателефонуй трохи раніше: "
        )}
        <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.
      </>
    ),
  },
  {
    id: "kids",
    w: 1.3,
    k: ["dzieck", "dzieci", "syn", "synem", "chlopiec", "chlopak", "maluch", "ojciec i syn", "kid", "child", " son", " boy", "father", "дит", "син", "хлопчик", "тато"],
    a: (c) => (
      <>
        {c.L(
          "Tak, strzyżemy też młodych. Mamy usługę ",
          "Yes, we cut the young ones too. Try our ",
          "Так, стрижемо й малих. Маємо послугу "
        )}
        <Link to={servicePath("apartment-neilson", c.lang)}>
          {c.L("Strzyżenie Ojciec i Syn", "Father & Son Haircut", "Стрижка «Тато і син»")}
        </Link>
        {c.L(" dla chłopców od 3 do 8 lat.", " for boys aged 3 to 8.", " для хлопчиків від 3 до 8 років.")}
      </>
    ),
  },
  {
    id: "drinks",
    k: ["kaw", "piw", "whisk", "napoj", " pic ", "coffee", "beer", "drink", "кав", "пив", "напої", "віскі"],
    a: (c) =>
      c.L(
        "Podczas wizyty podajemy kawę, whiskey i piwo bezalkoholowe dla zmotoryzowanych. Gremlin poleca whiskey, ale on nie prowadzi.",
        "During your visit we serve coffee, whiskey and alcohol-free beer for drivers. The Gremlin recommends whiskey, but he doesn't drive.",
        "Під час візиту пропонуємо каву, віскі й безалкогольне пиво для водіїв. Гремлін радить віскі, але він не за кермом."
      ),
  },
  {
    id: "services",
    k: ["uslug", "broda", "brode", "brzytw", "golen", "fade", "wasy", "maszynk", "repigment", "service", "beard", "shave", "razor", "moustache", "послуг", "борода", "бород", "гоління", "бритв"],
    a: (c) => (
      <>
        {c.L(
          "Robimy strzyżenia klasyczne i nowoczesne (od fade’ów po dłuższe fryzury nożyczkami), brodę z gorącym ręcznikiem, golenie brzytwą, wąsy i repigmentację brody. ",
          "We do classic and modern cuts (fades to longer scissor cuts), beard work with a hot towel, razor shaves, moustaches and beard repigmentation. ",
          "Робимо класичні й сучасні стрижки (від фейдів до довших ножицями), бороду з гарячим рушником, гоління бритвою, вуса й репігментацію бороди. "
        )}
        <Prices c={c} />
      </>
    ),
  },
  {
    id: "language",
    k: ["angiel", "ukrain", "po rosyjsku", "english", "speak", "language", "англ", "українськ", "мова", "мовою"],
    a: (c) =>
      c.L(
        "Mówimy po polsku, angielsku i ukraińsku – pisz, jak Ci wygodnie. Gremlin warczy we wszystkich trzech.",
        "We speak Polish, English and Ukrainian – write however you like. The Gremlin growls in all three.",
        "Говоримо польською, англійською й українською – пиши, як зручно. Гремлін гарчить усіма трьома."
      ),
  },
  {
    id: "job",
    w: 1.5,
    k: ["szukam pracy", "praca dla", "zatrudn", "rekrut", "wolny fotel", "dolaczyc do ekipy", "cv", "job", "hiring", "work with you", "vacancy", "робот", "ваканс", "працевлаштув у вас"],
    a: (c) => (
      <>
        {c.L(
          "Szukasz pracy jako barber? Wyślij CV i portfolio na ",
          "Looking for a barber job? Send your CV and portfolio to ",
          "Шукаєш роботу барбером? Надішли CV і портфоліо на "
        )}
        <a href="mailto:praca@shamrockbarber.com">praca@shamrockbarber.com</a>
        {c.L(
          ". Dopiero zaczynasz? Zajrzyj do ",
          ". Just starting out? Check the ",
          ". Тільки починаєш? Зазирни в "
        )}
        <Link to={c.to("academy")}>{c.L("Akademii", "Academy", "Академію")}</Link>.
      </>
    ),
  },
  {
    id: "contact",
    k: ["telefon", "numer", "kontakt", "mail", "whatsapp", "zadzwon", "napisac", "instagram", "facebook", "phone", "call", "contact", "email", "телефон", "контакт", "номер", "написати"],
    a: (c) => (
      <>
        {c.L("Telefon: ", "Phone: ", "Телефон: ")}
        <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>, WhatsApp: <A href={WHATSAPP_URL}>wa.me/48519603221</A>, e-mail:{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        {c.L(". Social media: ", ". Socials: ", ". Соцмережі: ")}
        <A href={INSTAGRAM_URL}>Instagram</A>, <A href={FACEBOOK_URL}>Facebook</A>.
      </>
    ),
  },
  {
    id: "game",
    k: [" gra ", " gre ", " gry ", "zagrac", "game", "kolejk", " гра ", " гру "],
    a: (c) => (
      <>
        {c.L(
          "Nudzi Ci się w kolejce? Zagraj w „Shamrock: Kolejka” – ",
          "Bored waiting? Play “Shamrock: The Queue” – ",
          "Нудно в черзі? Зіграй у «Shamrock: Черга» – "
        )}
        <Link to={c.to("game")}>{c.L("Gra", "Game", "Гра")}</Link>.
      </>
    ),
  },
  {
    id: "thanks",
    w: 0.6,
    k: ["dzieki", "dziekuje", "thx", "thanks", "thank you", " super ", " ok ", "дякую", "спасибі"],
    a: (c) =>
      c.L(
        "No dobra, dobra. Do zobaczenia na fotelu – i nie zapomnij umówić się w Booksy.",
        "Yeah, yeah. See you in the chair – and don't forget to book on Booksy.",
        "Та добре, добре. До зустрічі в кріслі – і не забудь записатися в Booksy."
      ),
  },
];

const FALLBACK = (c) => (
  <>
    {c.L(
      "Hmm, tego nie ogarniam – jestem tylko gremlinem z brzytwą. Wybierz temat poniżej albo napisz do ludzi na ",
      "Hmm, that's beyond me – I'm just a gremlin with a razor. Pick a topic below or message the humans on ",
      "Хм, цього не второпаю – я лише гремлін із бритвою. Обери тему нижче або напиши людям у "
    )}
    <A href={WHATSAPP_URL}>WhatsApp</A>
    {c.L(" lub zadzwoń: ", " or call ", " чи дзвони: ")}
    <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.
  </>
);

// Szybkie przyciski: [etykieta PL, EN, UA, intent]
const CHIPS = [
  ["Jak się umówić?", "How do I book?", "Як записатися?", "booking"],
  ["Wolne terminy", "Free slots", "Вільні години", "slots"],
  ["Cennik", "Prices", "Ціни", "prices"],
  ["Dojazd", "Directions", "Як дістатися", "location"],
  ["Godziny otwarcia", "Opening hours", "Години роботи", "hours"],
  ["Kto strzyże?", "Who cuts?", "Хто стриже?", "team"],
  ["Promocje", "Offers", "Акції", "promo"],
  ["Klub / subskrypcja", "Club / subscription", "Клуб / підписка", "membership"],
  ["Akademia barberska", "Barber Academy", "Академія барберів", "academy"],
  ["Cena kursu", "Course price", "Ціна курсу", "academyPrice"],
  ["Program kursu", "Course programme", "Програма курсу", "academyProgram"],
  ["Odwołanie wizyty", "Cancel / reschedule", "Скасувати візит", "cancel"],
];

function detect(text) {
  const n = " " + norm(text) + " ";
  let best = null;
  let bestScore = 0;
  for (const it of INTENTS) {
    let score = 0;
    if (it.all) {
      if (it.all.every((group) => group.some((kw) => n.includes(norm(kw))))) score = 1;
    } else {
      for (const kw of it.k) if (n.includes(norm(kw))) score += 1;
    }
    score *= it.w || 1;
    if (score > bestScore) {
      bestScore = score;
      best = it;
    }
  }
  return best;
}

const byId = (id) => INTENTS.find((i) => i.id === id);
const HIDDEN_ON = ["/gra", "/en/game", "/ua/game"];

export default function GremlinChat() {
  const { lang, t, to, location } = useLang();
  const { featuredRooms } = useContext(RoomContext);
  const ui = UI[lang] || UI.pl;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [gremlinImg, setGremlinImg] = useState(gremlinPoster);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const L = (pl, en, uk) => (lang === "en" ? en : lang === "uk" ? uk : pl);
  const ctx = { lang, t, to, L, services: featuredRooms };

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("gremlinTeaser") === "1";
    } catch (e) {}
    if (seen) return undefined;
    const id = setTimeout(() => setTeaser(true), 6000);
    return () => clearTimeout(id);
  }, []);

  // Animowany (realistyczny) Gremlin ładuje się dopiero po wczytaniu strony, żeby jej nie spowalniać.
  useEffect(() => {
    let cancelled = false;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    } catch (e) {}
    const start = () => {
      const img = new Image();
      img.onload = () => !cancelled && setGremlinImg(gremlinAnim);
      img.src = gremlinAnim;
    };
    let id;
    if (document.readyState === "complete") id = setTimeout(start, 800);
    else window.addEventListener("load", () => (id = setTimeout(start, 800)), { once: true });
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [msgs, typing, open]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (HIDDEN_ON.includes(location.pathname)) return null;

  const hideTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem("gremlinTeaser", "1");
    } catch (e) {}
  };

  const toggle = () => {
    hideTeaser();
    setOpen((o) => !o);
    if (!open) setTimeout(() => inputRef.current && inputRef.current.focus(), 250);
  };

  const reply = (intent) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { from: "bot", intent: intent ? intent.id : null }]);
    }, 550 + Math.random() * 400);
    if (window.gtag) window.gtag("event", "gremlin_chat", { topic: intent ? intent.id : "unknown" });
  };

  const ask = (text, intentId) => {
    const q = String(text || "").trim();
    if (!q) return;
    setMsgs((m) => [...m, { from: "user", text: q.slice(0, 300) }]);
    setInput("");
    reply(intentId ? byId(intentId) : detect(q));
  };

  const renderBot = (id) => {
    const it = id && byId(id);
    return it ? it.a(ctx) : FALLBACK(ctx);
  };

  return (
    <div className={`gch ${open ? "gch--open" : ""}`}>
      {open && (
        <div className="gch-panel" role="dialog" aria-label={ui.name}>
          <div className="gch-head">
            <img src={gremlinImg} alt="" className="gch-head__img" />
            <div className="gch-head__txt">
              <strong>{ui.name}</strong>
              <span>{ui.status}</span>
            </div>
            <button type="button" className="gch-x" onClick={() => setOpen(false)} aria-label={ui.close}>
              <FaTimes />
            </button>
          </div>

          <div className="gch-list" ref={listRef} aria-live="polite">
            <div className="gch-msg gch-msg--bot">{byId("greet").a(ctx)}</div>
            {msgs.map((m, i) =>
              m.from === "user" ? (
                <div key={i} className="gch-msg gch-msg--user">
                  {m.text}
                </div>
              ) : (
                <div key={i} className="gch-msg gch-msg--bot">
                  {renderBot(m.intent)}
                </div>
              )
            )}
            {typing && (
              <div className="gch-msg gch-msg--bot gch-typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            )}
            <div className="gch-chips">
              <span className="gch-chips__title">{ui.chipsTitle}</span>
              {CHIPS.map((c) => {
                const label = lang === "en" ? c[1] : lang === "uk" ? c[2] : c[0];
                return (
                  <button type="button" key={c[3]} onClick={() => ask(label, c[3])}>
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="gch-note">{ui.note}</div>
          </div>

          <form
            className="gch-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ui.placeholder}
              aria-label={ui.placeholder}
              maxLength={300}
            />
            <button type="submit" aria-label={ui.send} disabled={!input.trim()}>
              <FaPaperPlane />
            </button>
          </form>
        </div>
      )}

      {teaser && !open && (
        <button type="button" className="gch-teaser" onClick={toggle}>
          {ui.teaser}
          <span
            className="gch-teaser__x"
            role="button"
            aria-label={ui.close}
            onClick={(e) => {
              e.stopPropagation();
              hideTeaser();
            }}
          >
            ×
          </span>
        </button>
      )}

      <button
        type="button"
        className="gch-fab"
        onClick={toggle}
        aria-label={open ? ui.close : ui.open}
        aria-expanded={open}
      >
        <span className="gch-fab__ring" aria-hidden="true" />
        <img src={gremlinImg} alt="" className="gch-fab__img" />
      </button>
    </div>
  );
}
