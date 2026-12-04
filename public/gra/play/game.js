/* =============================================================
   SHAMROCK: KOLEJKA
   Top-down gra w stylu GTA 1 osadzona w Shamrock Barber Shop.
   Wszystko rysowane proceduralnie na canvasie — zero assetów.
   ============================================================= */
(() => {
  'use strict';

  // ---------- 1. KONFIGURACJA ----------
  const W = 1520, H = 1060;
  const BUILD = { x: 240, y: 60, w: 960, h: 660 };
  const ROOMS = {
    A:   { x: 256, y: 76, w: 264, h: 628, name: 'SALA STRZYŻEŃ', floor: 'wood' },
    B:   { x: 536, y: 76, w: 288, h: 628, name: 'RECEPCJA', floor: 'check' },
    C:   { x: 840, y: 316, w: 344, h: 388, name: 'SALA PRAWA', floor: 'grey' },
    WC:  { x: 840, y: 76, w: 170, h: 224, name: 'TOALETA', floor: 'tile' },
    SOC: { x: 1022, y: 76, w: 162, h: 224, name: 'ZAPLECZE', floor: 'tile' },
  };
  const DOORS = [
    { x: 520, y: 346, w: 16, h: 92, axis: 'v' },   // A <-> B (środek lokalu)
    { x: 824, y: 466, w: 16, h: 92, axis: 'v' },   // B <-> C (środek lokalu)
    { x: 640, y: 704, w: 80, h: 16, axis: 'h', main: true },
  ];

  const WALLS = [
    { x: 240, y: 60, w: 960, h: 16 },
    { x: 240, y: 60, w: 16, h: 660 },
    { x: 1184, y: 60, w: 16, h: 660 },
    { x: 240, y: 704, w: 400, h: 16 },
    { x: 720, y: 704, w: 480, h: 16 },
    { x: 520, y: 76, w: 16, h: 270 },
    { x: 520, y: 438, w: 16, h: 266 },
    { x: 824, y: 76, w: 16, h: 390 },
    { x: 824, y: 558, w: 16, h: 146 },
    { x: 1010, y: 76, w: 12, h: 224 },
  ];

  // stanowiska barberów: fotel -> kto na nim pracuje
  const STATIONS = {
    A1: { barber: 'jamal', label: 'JAMAL' },
    A2: { barber: 'tom',   label: 'TOM HORN' },
    A3: { barber: 'artur', label: 'ARTUR' },
    C1: { barber: null,    label: 'FOTEL GOŚCINNY' },
  };

  // meble: t = typ, solid = blokuje ruch
  const FURN = [
    // ---- sala A (lewa): trzy stanowiska pod lustrami, myjnia na końcu ----
    { t: 'mirror', x: 258, y: 228, w: 12, h: 88 },
    { t: 'mirror', x: 258, y: 370, w: 12, h: 88 },
    { t: 'mirror', x: 258, y: 512, w: 12, h: 88 },
    { t: 'washbar', x: 284, y: 86, w: 188, h: 58, solid: true },
    { t: 'basin', x: 306, y: 98, w: 52, h: 30 },
    { t: 'basin', x: 386, y: 98, w: 52, h: 30 },
    { t: 'shelf', x: 286, y: 156, w: 20, h: 58 },
    { t: 'chair', x: 300, y: 246, w: 80, h: 66, solid: true, id: 'A1' },
    { t: 'chair', x: 300, y: 388, w: 80, h: 66, solid: true, id: 'A2' },
    { t: 'chair', x: 300, y: 530, w: 80, h: 66, solid: true, id: 'A3' },
    { t: 'trolley', x: 436, y: 254, w: 24, h: 24 },
    { t: 'trolley', x: 436, y: 396, w: 24, h: 24 },
    { t: 'trolley', x: 436, y: 538, w: 24, h: 24 },
    { t: 'shelf', x: 486, y: 596, w: 22, h: 94 },
    { t: 'hook', x: 508, y: 300, w: 10, h: 26 },
    { t: 'wallamp', x: 508, y: 214, w: 10, h: 14 },
    { t: 'wallamp', x: 508, y: 356, w: 10, h: 14 },
    { t: 'wallamp', x: 508, y: 498, w: 10, h: 14 },
    { t: 'mat', x: 286, y: 616, w: 120, h: 44 },
    // ---- recepcja (środek): szachownica, lada z logo, schody ----
    { t: 'desk', x: 556, y: 168, w: 258, h: 64, solid: true },
    { t: 'monitor', x: 612, y: 176, w: 38, h: 24 },
    { t: 'pos', x: 706, y: 182, w: 26, h: 30 },
    { t: 'bell', x: 760, y: 186, w: 16, h: 14 },
    { t: 'neon', x: 618, y: 82, w: 140, h: 30 },
    { t: 'poster', x: 560, y: 84, w: 44, h: 26 },
    { t: 'bench', x: 542, y: 474, w: 52, h: 180, solid: true },
    { t: 'plant', x: 782, y: 90, w: 26, h: 26, solid: true },
    { t: 'rack', x: 800, y: 580, w: 14, h: 100, solid: true },
    { t: 'stairs', x: 618, y: 596, w: 124, h: 108 },
    // ---- sala C (prawa): fotel gościnny, kanapa, tv ----
    { t: 'mirror', x: 828, y: 560, w: 12, h: 92 },
    { t: 'chair', x: 864, y: 586, w: 80, h: 66, solid: true, id: 'C1' },
    { t: 'rug', x: 848, y: 572, w: 140, h: 104 },
    { t: 'trolley', x: 958, y: 530, w: 24, h: 24 },
    { t: 'sofa', x: 996, y: 618, w: 172, h: 72, solid: true },
    { t: 'tv', x: 986, y: 302, w: 84, h: 14 },
    { t: 'plant', x: 1148, y: 350, w: 26, h: 26, solid: true },
    { t: 'wallamp', x: 836, y: 366, w: 10, h: 14 },
    { t: 'wallamp', x: 836, y: 452, w: 10, h: 14 },
    // ---- toaleta za kurtyną ----
    { t: 'toilet', x: 856, y: 96, w: 46, h: 60, solid: true },
    { t: 'sink', x: 946, y: 84, w: 46, h: 26 },
    { t: 'hook', x: 1000, y: 150, w: 10, h: 24 },
    { t: 'curtain', x: 844, y: 288, w: 106, h: 14 },
    { t: 'curtain', x: 952, y: 288, w: 54, h: 14 },
    { t: 'sign', x: 886, y: 308, w: 62, h: 15, text: 'TOALETA' },
    // ---- zaplecze / socjal: tu urzęduje wściekły Andrzej ----
    { t: 'lockers', x: 1032, y: 80, w: 76, h: 28, solid: true },
    { t: 'fridge', x: 1140, y: 80, w: 40, h: 58, solid: true },
    { t: 'table', x: 1046, y: 168, w: 90, h: 60, solid: true },
    { t: 'kettle', x: 1074, y: 176, w: 20, h: 18 },
    { t: 'table', x: 1040, y: 240, w: 26, h: 26 },
    { t: 'table', x: 1118, y: 240, w: 26, h: 26 },
    { t: 'poster', x: 1160, y: 170, w: 20, h: 30 },
    // ---- ulica ----
    { t: 'lamp', x: 556, y: 752, w: 16, h: 16, solid: true },
    { t: 'bin', x: 496, y: 768, w: 26, h: 26, solid: true },
    { t: 'bench', x: 896, y: 760, w: 96, h: 26, solid: true },
    { t: 'car', x: 286, y: 866, w: 196, h: 82, solid: true },
    { t: 'car', x: 1108, y: 866, w: 196, h: 82, solid: true },
    { t: 'hydrant', x: 760, y: 764, w: 16, h: 16, solid: true },
  ];

  // ---------- 2. PALETA ----------
  const C = {
    ink: '#070b12',
    wall: '#16213a',
    wallTop: '#22314e',
    wallEdge: '#0c1524',
    trim: '#d9ad4a',
    wood: '#6a4a30',
    woodDark: '#57391f',
    woodLine: '#7c5738',
    tileA: '#cfc7b6',
    tileB: '#20303f',
    steel: '#a9b6c5',
    leather: '#15161b',
    leatherHi: '#26282f',
    chrome: '#c7d1dc',
    gold: '#d9ad4a',
    green: '#38e08a',
    greenDeep: '#1d7a52',
    cream: '#f1e7d3',
    red: '#c9483b',
    glass: '#7fa7c9',
    skin: ['#e8bd94', '#c99164', '#8d5b3b', '#5e3a25'],
    coat: ['#243b57', '#3a2a44', '#3f5136', '#5a2a2a', '#2c3d3d', '#4a4230'],
  };

  // ---------- 3. STAN ----------
  const canvas = document.getElementById('game');
  let ctx = canvas.getContext('2d');
  const mainCtx = ctx;
  const $ = (id) => document.getElementById(id);

  let viewW = 0, viewH = 0, dpr = 1;
  let cam = { x: 0, y: 0, zoom: 1 };

  const S = {
    phase: 'title',            // title | play | chair | end | pause
    step: 'street',            // street | ticket | wait | called | chair | pay | leave
    patience: 100,
    cash: 60,
    ticket: null,
    stories: 0,
    snips: 0,
    perfect: 0,
    time: 0,
    shake: 0,
    paused: false,
    muted: false,
  };

  const keys = Object.create(null);
  const just = Object.create(null);
  const touch = { x: 0, y: 0, active: false };

  // ---------- 4. NARZĘDZIA ----------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const now = () => performance.now() / 1000;

  function circleRect(cx, cy, r, R) {
    const nx = clamp(cx, R.x, R.x + R.w), ny = clamp(cy, R.y, R.y + R.h);
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  const SOLID = [];
  WALLS.forEach((w) => SOLID.push(w));
  FURN.forEach((f) => { if (f.solid) SOLID.push({ x: f.x, y: f.y, w: f.w, h: f.h }); });

  function blocked(x, y, r) {
    for (const s of SOLID) if (circleRect(x, y, r, s)) return true;
    return false;
  }

  // ---------- 5. POSTACIE ----------
  const player = { x: 680, y: 790, r: 11, vx: 0, vy: 0, face: -Math.PI / 2, walk: 0, name: 'TY' };

  const npcs = [
    {
      id: 'artur', name: 'ARTUR', role: 'barber', x: 404, y: 606, r: 11, home: { x: 404, y: 606 },
      skin: 0, coat: '#1b2a44', apron: '#22262d', hair: '#1d1712', beard: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Siadaj, siadaj. Krzesło się nie obrazi.',
        'Boki krótko, góra na palcach. Standard w tym lokalu.',
        'Nie gadaj do lustra. Lustro nie odpowiada.',
      ],
      cut: ['Boki krótko, góra zostaje. Tak?', 'Spokojnie, ja to robię od lat.', 'Głowa prosto. Prosto.'],
    },
    {
      id: 'tom', name: 'TOM HORN', role: 'barber', x: 404, y: 464, r: 11, home: { x: 404, y: 464 },
      skin: 2, coat: '#243028', apron: '#1a2320', hair: '#7c756a', beard: true, glasses: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Klasyka. Nożyczki, brzytwa, gorący ręcznik.',
        'Ja tu nie robię fryzur. Ja tu robię porządek na głowie.',
        'Za moich czasów nie było fade. Było krótko i dobrze.',
      ],
      cut: ['Klasyka. Nożyczki i brzytwa.', 'U mnie nie ma pośpiechu. Jest precyzja.', 'Głowa nieruchomo, ja się ruszam.'],
    },
    {
      id: 'jamal', name: 'JAMAL', role: 'barber', x: 404, y: 322, r: 11, home: { x: 404, y: 322 },
      skin: 3, coat: '#111418', apron: '#171b20', hair: '#141210', beard: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Boki krótko, góra zostaje. Tak robimy i tak zostanie.',
        'Ja tu robię fade, nie filozofię.',
        'Głowa prosto. Prosto. Prosto.',
      ],
      cut: ['Fade na zero, góra na palcach.', 'Ja tu robię fade, nie filozofię.', 'Głowa prosto. Prosto. Prosto.'],
    },
    {
      id: 'andrzej', name: 'ANDRZEJ', role: 'angry', x: 1098, y: 266, r: 11, home: { x: 1098, y: 266 },
      skin: 0, coat: '#2f3a38', hair: '#a9a49a', glasses: true, apron: '#e8e4d8', bubble: null, face: Math.PI / 2, sit: null,
      wander: [{ x: 1074, y: 264 }, { x: 1150, y: 264 }, { x: 1150, y: 288 }, { x: 1074, y: 288 }],
      wi: 0, speed: 26,
      lines: [
        'Kto tu wchodzi bez pytania? Zaplecze to nie wybieg.',
        'Ja tu mam przerwę. Przerwa trwa od 2019 roku.',
        'Zamknij te drzwi. Nie, nie te. Wszystkie.',
        'Jak jeszcze raz ktoś wejdzie, to sam się ostrzygę na zero.',
      ],
    },
    {
      id: 'zenek', name: 'ZENEK', role: 'client', x: 614, y: 360, r: 10, home: { x: 614, y: 360 },
      skin: 2, coat: '#4a4230', hair: '#8a8378', bubble: null, face: 0, sit: null,
      lines: [
        'Proszę tak jak zawsze. Tak, wiem, że byłem w zeszłym tygodniu. Zawsze to samo, od 2019. Nikt nie pamięta co, ale działa.',
        'Jak się siada na fotelu, to trzeba od razu powiedzieć: „tak samo jak ostatnio”. Inaczej się nie da.',
        'Kiedyś spałem tu na kanapie. Było lepiej niż w domu, bo tu ktoś gada.',
      ],
    },
    {
      id: 'grazyna', name: 'GRAŻYNA', role: 'client', x: 1078, y: 582, r: 10, home: { x: 1078, y: 582 },
      skin: 0, coat: '#3a2a44', hair: '#c8a26a', bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Słyszałam, że na trzecim znowu remont. A ten nowy z piątego… no wiesz co.',
        'Ta kanapa to moja kanapa. Proszę nie siadać na środku, to miejsce dla mnie.',
        'Syn sąsiadki strzyże się u konkurencji. Ale go nie lubię, więc nie liczę.',
      ],
    },
    {
      id: 'kevin', name: 'KEVIN', role: 'client', x: 640, y: 470, r: 10, home: { x: 640, y: 470 },
      skin: 1, coat: '#243b57', hair: '#2b2119', bubble: null, face: 0, sit: null,
      wander: [{ x: 600, y: 330 }, { x: 780, y: 350 }, { x: 780, y: 620 }, { x: 590, y: 600 }],
      wi: 0, lines: [
        'Tylko końcówki. IMaybe coś z tyłu. I trochę na górze. I może jednak fade. Albo nie.',
        'Przyniosłem zdjęcie z internetu. To ja, tylko z lepszym światłem.',
        'Czy twoje dzieci też mówią, że się nie da? Bo moje mówią, że się nie da.',
      ],
    },
    {
      id: 'wojtek', name: 'WOJTEK', role: 'talker', x: 700, y: 600, r: 10, home: { x: 700, y: 600 },
      skin: 1, coat: '#5a2a2a', hair: '#1b1712', bubble: null, face: 0, sit: null,
      lines: [
        'A w moich czasach barber był chirurgiem. Ja bym cię lepiej ostrzygł.',
        'Wiesz, co ja bym zrobił z tym lokalem? Wiesz? Bo mam koncepcję.',
        'Nie znam się, ale się wypowiem. Bardzo bym skrócił z tyłu.',
      ],
    },
    {
      id: 'dzieciak', name: 'DZIECIAK', role: 'kid', x: 600, y: 300, r: 8, home: { x: 600, y: 300 },
      skin: 0, coat: '#2f6d55', hair: '#3a2a1a', bubble: null, face: 0, sit: null, small: true,
      wander: [{ x: 580, y: 260 }, { x: 790, y: 280 }, { x: 780, y: 630 }, { x: 580, y: 630 }],
      wi: 0, speed: 132, lines: [
        'Mamo, a długo jeszcze? Mamo. Mamo. Mamo.',
        'A mogę się pobawić maszynką? Tylko jedną. Tą najgłośniejszą.',
        'Mam tablet. Mam 4%. Mamo, mam 4%.',
      ],
    },
    {
      id: 'pies', name: 'PIES', role: 'client', x: 784, y: 648, r: 9, home: { x: 784, y: 648 },
      skin: 1, coat: '#4a3a28', hair: '#2a2018', bubble: null, face: 0, sit: null, dog: true,
      lines: [
        'Pies nie gryzie. No dobrze, gryzie, ale tylko jak ktoś się boi.',
        'On czeka na swoją kolej. Ma lepszą cierpliwość niż ja.',
      ],
    },
    {
      id: 'kapelusz', name: 'KAPELUSZ', role: 'client', x: 452, y: 648, r: 10, home: { x: 452, y: 648 },
      skin: 1, coat: '#2a2a33', hair: '#151210', hat: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Przyszedłem tylko zapytać o cenę. Siedzę tu od godziny.',
        'Kapelusz? Nie zdejmuję. To część fryzury.',
      ],
    },
    {
      id: 'przechodzien', name: 'PRZECHODZIEŃ', role: 'walker', x: 1100, y: 790, r: 10, home: { x: 1100, y: 790 },
      skin: 0, coat: '#3f5136', hair: '#2a2018', bubble: null, face: Math.PI, sit: null,
      wander: [{ x: 1300, y: 790 }, { x: 300, y: 786 }], wi: 0, speed: 58, outside: true,
      lines: ['Nie jestem klientem. Ja tu tylko przechodzę. Codziennie. Trzy razy.'],
    },
  ];

  // ---------- 6. HISTORYJKI ----------
  const STORIES = [
    ['ZENEK', 'Proszę tak jak zawsze. Tak, wiem, że byłem w zeszłym tygodniu. Zawsze to samo, od 2019.'],
    ['ARTUR', 'Numer siedem? Numer siedem już był. Ale pan jest nowym numerem siedem.'],
    ['JAMAL', 'Włosy rosną średnio 1,25 cm miesięcznie. Pan przychodzi co 2 tygodnie. Matematyka nie kłamie.'],
    ['KEVIN', 'Chcę tylko podciąć końcówki. IMaybe coś z tyłu. I trochę na górze. I może jednak fade.'],
    ['GRAŻYNA', 'Na trzecim piętrze znowu remont. A ten nowy z piątego… podobno mówi „dzień dobry” tylko w poniedziałki.'],
    ['WOJTEK', 'Wiesz, co ja bym zrobił z tym lokalem? Wiesz? Bo mam koncepcję. Koncepcja jest, gorzej z resztą.'],
    ['DZIECIAK', 'Mamo, a długo jeszcze? Mamo. Mamo. Mamo. MAMO.'],
    ['PIES', 'Pies nie gryzie. No dobrze, gryzie, ale tylko jak ktoś się boi.'],
    ['KAPELUSZ', 'Przyszedłem tylko zapytać o cenę. Siedzę tu od godziny.'],
    ['ANDRZEJ', 'Mhm. Siadaj, będzie dobrze.'],
    ['JAMAL', 'Ostatni raz ktoś chciał grzywkę w 2014. Do dziś o tym mówię na szkoleniach.'],
    ['GRAŻYNA', 'Ta kanapa to moja kanapa. Proszę nie siadać na środku. Środek jest mój.'],
    ['ARTUR', 'Kawa? Nie ma kawy. Jest woda z kranu i atmosfera.'],
    ['ZENEK', 'Kiedyś spałem tu na kanapie. Było lepiej niż w domu, bo tu ktoś gada.'],
    ['KEVIN', 'Przyniosłem zdjęcie z internetu. To ja, tylko z lepszym światłem.'],
    ['JAMAL', 'Klient mówi „tylko trochę”. To znaczy „wszystko”. Zawsze.'],
    ['GRAŻYNA', 'Syn sąsiadki strzyże się u konkurencji. Ale go nie lubię, więc nie liczę.'],
    ['JAMAL', 'Maszyna się grzeje. To nie awaria, to charakter.'],
  ];

  const HAZARD_WORDS = ['KŁĘBEK!', 'PUSZKA!', 'GRZEBIEŃ!', 'DZIECIAK!', 'SUSZARKA!'];

  // ---------- 7. OBIEKTY GRY ----------
  let hazards = [];
  let particles = [];
  let motes = [];
  let steamT = 0, dustT = 0;
  let bubbles = [];
  let shake = 0;
  let lastT = 0, acc = 0;
  let hazardTimer = 4.5, storyTimer = 6, callTimer = 0, talkDrain = 0;
  let seatTarget = null;      // { x, y, kind }
  let activeChair = null;
  let angryDrain = 0;
  let hudBarH = 72;
  let minigame = null;

  function resetWorld() {
    hazards = []; particles = []; bubbles = []; motes = [];
    hazardTimer = 4.5; storyTimer = 6; callTimer = 0;
    seatTarget = null; activeChair = null; minigame = null;
    player.x = 680; player.y = 790; player.face = -Math.PI / 2;
    S.phase = 'play'; S.step = 'street'; S.patience = 100; S.cash = 60;
    S.ticket = null; S.stories = 0; S.snips = 0; S.perfect = 0; S.time = 0; S.paused = false;
    npcs.forEach((n) => { n.x = n.home.x; n.y = n.home.y; n.bubble = null; n.said = 0; });
    updateHUD();
    setMission('Wejdź do Shamrock i zagadaj do recepcji');
  }

  // ---------- 8. WEJŚCIE ----------
  function initInput() {
    addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!keys[e.code]) just[e.code] = true;
      keys[e.code] = true;
    });
    addEventListener('keyup', (e) => { keys[e.code] = false; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

    const stick = $('stick'), knob = $('stickKnob');
    if (stick) {
      let id = null, cx0 = 0, cy0 = 0;
      const start = (e) => {
        const t = e.changedTouches ? e.changedTouches[0] : e;
        id = t.identifier; const r = stick.getBoundingClientRect();
        cx0 = r.left + r.width / 2; cy0 = r.top + r.height / 2;
        touch.active = true; move(e);
      };
      const move = (e) => {
        if (!touch.active) return;
        const list = e.changedTouches ? Array.from(e.changedTouches) : [e];
        const t = list.find((x) => x.identifier === id) || list[0];
        if (!t) return;
        let dx = t.clientX - cx0, dy = t.clientY - cy0;
        const m = Math.hypot(dx, dy), max = 44;
        if (m > max) { dx *= max / m; dy *= max / m; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        touch.x = dx / max; touch.y = dy / max;
      };
      const end = () => { touch.active = false; touch.x = touch.y = 0; knob.style.transform = ''; id = null; };
      stick.addEventListener('touchstart', start, { passive: true });
      stick.addEventListener('touchmove', move, { passive: true });
      stick.addEventListener('touchend', end, { passive: true });
      stick.addEventListener('touchcancel', end, { passive: true });
    }
    const act = $('actBtn');
    if (act) act.addEventListener('touchstart', (e) => { e.preventDefault(); just['KeyE'] = true; }, { passive: false });
    if (COARSE) $('touch').classList.add('on');
  }

  // ---------- 9. AUDIO ----------
  let audio = null;
  function initAudio() {
    if (audio) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    audio = { ac, master, musicGain: null, timer: null };

    // delikatne tło: bas + szum
    const mg = ac.createGain(); mg.gain.value = S.muted ? 0 : 0.055; mg.connect(master);
    audio.musicGain = mg;
    const bass = ac.createOscillator(); bass.type = 'triangle'; bass.frequency.value = 55;
    const bg = ac.createGain(); bg.gain.value = 0.55; bass.connect(bg).connect(mg); bass.start();
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.11;
    const lg = ac.createGain(); lg.gain.value = 12; lfo.connect(lg).connect(bass.frequency); lfo.start();

    const noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
    const noise = ac.createBufferSource(); noise.buffer = noiseBuf; noise.loop = true;
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.7;
    const ng = ac.createGain(); ng.gain.value = 0.05;
    noise.connect(nf).connect(ng).connect(mg); noise.start();
  }

  function sfx(kind) {
    if (!audio || S.muted) return;
    const { ac, master } = audio;
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g).connect(master);
    if (kind === 'snip') { o.type = 'square'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.08); g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.start(t); o.stop(t + 0.1); }
    else if (kind === 'bell') { o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1180, t + 0.09); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.start(t); o.stop(t + 0.5); }
    else if (kind === 'hit') { o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.2); g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.start(t); o.stop(t + 0.26); }
    else if (kind === 'good') { o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.setValueAtTime(940, t + 0.08); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.start(t); o.stop(t + 0.32); }
    else { o.type = 'square'; o.frequency.setValueAtTime(420, t); g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.start(t); o.stop(t + 0.08); }
  }

  // ---------- 10. UI ----------
  function setMission(t) { $('mission').textContent = t; }
  let toastTimer = 0;
  function toast(text, kind = '') {
    const el = $('toast');
    el.textContent = text;
    el.className = 'toast show ' + kind;
    toastTimer = 1.6;
  }
  let tickerTimer = 0;
  function ticker(text) {
    const box = $('ticker'), t = $('tickerText');
    t.innerHTML = text;
    box.classList.add('show');
    tickerTimer = 5.5;
  }
  function updateHUD() {
    const p = clamp(S.patience, 0, 100);
    const fill = $('patienceFill');
    fill.style.transform = `scaleX(${p / 100})`;
    fill.classList.toggle('low', p < 35);
    $('patienceNum').textContent = Math.round(p);
    $('cashNum').textContent = S.cash + ' zł';
    $('ticketNum').textContent = S.ticket ? String(S.ticket) : '—';
    const stars = $('stars');
    const n = clamp(Math.ceil(p / 20), 0, 5);
    if (stars.children.length !== 5) stars.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    [...stars.children].forEach((el, i) => {
      el.className = i < n ? 'on' : (p < 35 ? 'lost' : '');
    });
  }
  function losePatience(amount, word) {
    S.patience = clamp(S.patience - amount, 0, 100);
    shake = Math.min(14, shake + 9);
    sfx('hit');
    if (word) toast(word, '');
    updateHUD();
    if (S.patience <= 0) endGame('out');
  }

  // ---------- 11. ŚWIAT: RUCH I INTERAKCJE ----------
  function moveEntity(e, dx, dy) {
    if (!blocked(e.x + dx, e.y, e.r)) e.x += dx; else if (dx) e.vx = 0;
    if (!blocked(e.x, e.y + dy, e.r)) e.y += dy; else if (dy) e.vy = 0;
  }

  function interactZone() {
    // zwraca najbliższy obiekt do interakcji
    const p = player;
    const cands = [];
    // lada recepcyjna z terminalem
    if (dist(p.x, p.y, 686, 268) < 64) cands.push({ kind: 'desk', x: 686, y: 268, label: S.step === 'pay' ? 'ZAPŁAĆ 60 ZŁ' : S.step === 'street' ? 'ODBIERZ NUMEREK' : 'TERMINAL' });
    // siedziska
    if (dist(p.x, p.y, 572, 420) < 56) cands.push({ kind: 'bench', x: 572, y: 420, label: 'USIĄDŹ' });
    if (dist(p.x, p.y, 1080, 600) < 58) cands.push({ kind: 'sofa', x: 1080, y: 600, label: 'USIĄDŹ' });
    // fotele
    for (const f of FURN) if (f.t === 'chair') {
      const sx = f.x + f.w + 22, sy = f.y + f.h / 2 + 14;
      if (dist(p.x, p.y, sx, sy) < 48) cands.push({ kind: 'chair', chair: f, x: sx, y: sy, label: 'SIADAJ NA FOTEL' });
    }
    // drzwi wyjściowe
    if (dist(p.x, p.y, 680, 712) < 56) cands.push({ kind: 'door', x: 680, y: 712, label: 'WYJDŹ' });
    // klienci i przechodnie (barberzy nie są celem rozmowy)
    for (const n of npcs) {
      if (n.role === 'walker' || n.role === 'barber') continue;
      if (dist(p.x, p.y, n.x, n.y) < 44) cands.push({ kind: 'npc', npc: n, x: n.x, y: n.y, label: 'ZAGADAJ' });
    }
    if (!cands.length) return null;
    cands.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
    return cands[0];
  }

  function doInteract(zone) {
    if (!zone) return;
    if (zone.kind === 'desk') {
      if (S.step === 'street' || S.step === 'ticket') {
        S.ticket = 7;
        S.step = 'wait';
        sfx('bell');
        toast('NUMEREK 7', 'gold');
        setMission('Przeczekaj na kanapie — barber zawoła „siódemka”');
        ticker('<b>NUMEREK 7:</b> Terminal wypruł bilecik. Proszę czekać, ale nie za długo.');
        updateHUD();
      } else if (S.step === 'pay') {
        S.cash -= 60;
        S.step = 'leave';
        sfx('good');
        toast('ZAPŁACONE', 'good');
        ticker('<b>KASA:</b> 60 zł przyjęte. Bez paragonu, ale z klasą.');
        setMission('Wyjdź z lokalu — drzwi na dole recepcji');
        updateHUD();
      } else if (S.step === 'wait' || S.step === 'called') {
        toast('NUMEREK 7');
        ticker('<b>NUMEREK 7:</b> Bilet już pan ma. Terminal nie ma nic więcej do dodania.');
      } else if (S.step === 'chair') {
        toast('JUŻ SIEDZISZ');
      } else if (S.step === 'leave') {
        ticker('<b>KASA:</b> Do widzenia. Proszę wracać za dwa tygodnie, matematyka nie kłamie.');
      }
      return;
    }
    if (zone.kind === 'bench' || zone.kind === 'sofa') {
      if (S.step === 'wait' || S.step === 'called') {
        if (S.seated) { S.seated = false; toast('WSTAŁEŚ'); }
        else { S.seated = true; toast('SIEDZISZ', 'good'); sfx('bell'); }
      } else if (S.step === 'street') {
        toast('NAJPIERW NUMEREK');
        ticker('<b>NUMEREK 7:</b> Kanapa bez numerka to tylko mebel. Terminal jest na ladzie.');
      } else {
        toast('NIE TERAZ');
      }
      return;
    }
    if (zone.kind === 'chair') {
      if (S.step === 'called' && activeChair === zone.chair.id) {
        S.playerSeat = zone.chair;
        S.seatedChair = true;
        startMinigame(zone.chair);
      } else if (S.step === 'called') {
        toast('TO NIE TWOJE KRZESŁO');
        say('artur', 'Ten fotel jest zajęty. Numer był siódemka, a pan stoi przy innym.');
      } else if (S.step === 'wait') {
        toast('NAJPIERW ZAWOŁAJĄ');
        say('artur', 'Spokojnie. Najpierw numer, potem fotel. Taka kolejność.');
      } else if (S.step === 'chair') {
        toast('JUŻ SIEDZISZ');
      } else {
        ticker('<b>ANDRZEJ:</b> Ten fotel jest gościnny. Gość się pyta, nie siada.');
      }
      return;
    }
    if (zone.kind === 'door') {
      if (S.step === 'leave') { endGame('win'); }
      else if (S.step === 'street') { ticker('<b>NUMEREK 7:</b> Proszę wejść. Numerki są w środku, na ladzie.'); }
      else {
        toast('JESZCZE NIE');
        ticker('<b>ARTUR:</b> Wychodzić bez fryzury? To byłoby odważne.');
      }
      return;
    }
    if (zone.kind === 'npc') {
      const n = zone.npc;
      if (n.role === 'talker') {
        S.patience = clamp(S.patience - 4, 0, 100);
        updateHUD();
        if (S.patience <= 0) return endGame('out');
      }
      const line = n.lines[n.said % n.lines.length];
      n.said = (n.said || 0) + 1;
      say(n.id, line, n.name);
      S.stories++;
      sfx('ui');
    }
  }

  function say(id, text, name) {
    const n = npcs.find((x) => x.id === id);
    if (!n) return;
    n.bubble = { text, t: 4.2 };
    ticker(`<b>${name || n.name}:</b> ${text}`);
  }

  function startMinigame(chair) {
    S.step = 'chair';
    S.seated = false;
    player.x = chair.x + chair.w / 2;
    player.y = chair.y + chair.h / 2 + 4;
    player.vx = player.vy = 0;
    const st = STATIONS[chair.id] || {};
    const barber = st.barber || 'jamal';
    const bn = npcs.find((n) => n.id === barber);
    // barber podchodzi do fotela i staje z boku
    if (bn) {
      bn.x = chair.x + chair.w + 22;
      bn.y = chair.y + chair.h / 2 + 40;
      bn.face = -Math.PI / 2;
    }
    minigame = {
      barber, round: 0, total: 3, pos: 0, dir: 1, speed: 0.85,
      zone: 0.5, half: 0.11, results: [], line: pick((bn && bn.cut) || ['Boki krótko.']), done: false, wait: 0,
    };
    placeZone();
    $('minigame').hidden = false;
    $('mgName').textContent = bn ? bn.name : 'BARBER';
    $('mgLine').textContent = minigame.line;
    renderPips();
    setMission('Nie ruszaj głową — traf w zielone pole (E / spacja)');
    sfx('bell');
  }

  function placeZone() {
    const half = [0.13, 0.10, 0.08][minigame.round] || 0.08;
    minigame.half = half;
    minigame.zone = rnd(half + 0.08, 0.92 - half);
    minigame.speed = 0.78 + minigame.round * 0.22;
    $('mgZone').style.left = ((minigame.zone - half) * 100) + '%';
    $('mgZone').style.width = (half * 2 * 100) + '%';
  }

  function renderPips() {
    const box = $('mgPips');
    box.innerHTML = Array.from({ length: minigame.total }, (_, i) => {
      const r = minigame.results[i];
      return `<i class="${r === 'ok' ? 'ok' : r === 'bad' ? 'bad' : ''}"></i>`;
    }).join('');
  }

  function snip() {
    if (!minigame || minigame.done) return;
    const d = Math.abs(minigame.pos - minigame.zone);
    const ok = d <= minigame.half;
    const perfect = ok && d < minigame.half * 0.35;
    minigame.results.push(ok ? 'ok' : 'bad');
    renderPips();
    if (ok) {
      S.snips++;
      if (perfect) S.perfect++;
      sfx('snip');
      toast(perfect ? 'IDEALNIE' : 'DOBRZE', 'good');
      minigame.line = perfect ? 'No. To było dobre.' : 'Ujdzie.';
    } else {
      losePatience(11, 'AUĆ!');
      minigame.line = pick(['Uszy są częścią głowy, nie fryzury.', 'Ruch. Zawsze ruch.', 'Ja tu widzę wszystko.']);
    }
    $('mgLine').textContent = minigame.line;
    minigame.round++;
    if (minigame.round >= minigame.total) finishCut();
    else { minigame.pos = 0; minigame.dir = 1; placeZone(); }
  }

  function finishCut() {
    minigame.done = true;
    $('minigame').hidden = true;
    const barber = npcs.find((n) => n.id === minigame.barber);
    const good = minigame.results.filter((r) => r === 'ok').length;
    S.step = 'pay';
    setMission('Zapłać 60 zł w recepcji');
    if (good === 3) {
      toast('FRYZURA GOTOWA', 'gold');
      say(barber.id, 'Gotowe. 60 zł. I niech pan powie, że było „tylko trochę”.');
    } else {
      toast('NO… GOTOWE', '');
      say(barber.id, 'No. Jest fryzura. Nie każda musi być dziełem sztuki.');
      S.patience = clamp(S.patience - 6, 0, 100);
      updateHUD();
    }
    sfx('good');
  }

  // ---------- 12. HAZARDY I HISTORIE ----------
  function spawnHazard() {
    const kinds = ['hair', 'can', 'comb'];
    const t = pick(kinds);
    let x, y, vx, vy, speed = t === 'can' ? 210 : t === 'comb' ? 170 : 105;
    const side = (Math.random() * 4) | 0;
    if (side === 0) { x = rnd(280, 1180); y = 90; vx = rnd(-1, 1); vy = 1; }
    else if (side === 1) { x = rnd(280, 1180); y = 690; vx = rnd(-1, 1); vy = -1; }
    else if (side === 2) { x = 270; y = rnd(120, 660); vx = 1; vy = rnd(-1, 1); }
    else { x = 1170; y = rnd(120, 660); vx = -1; vy = rnd(-1, 1); }
    const m = Math.hypot(vx, vy) || 1;
    hazards.push({ t, x, y, vx: vx / m * speed, vy: vy / m * speed, r: t === 'can' ? 9 : 8, life: 9, spin: 0 });
  }

  function ambientStory() {
    const [name, text] = pick(STORIES);
    const who = npcs.find((n) => n.name === name);
    if (who && !who.outside) {
      who.bubble = { text, t: 4.6 };
      const d = dist(player.x, player.y, who.x, who.y);
      if (d < 300) { S.stories++; ticker(`<b>${name}:</b> ${text}`); }
    } else {
      ticker(`<b>PLOTKA:</b> ${text}`);
    }
  }

  // ---------- 13. UPDATE ----------
  function update(dt) {
    if (S.phase !== 'play' && S.phase !== 'chair') return;
    S.time += dt;
    for (const n of npcs) { n._px = n.x; n._py = n.y; }

    // ruch gracza
    let ix = 0, iy = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
    if (touch.active) { ix += touch.x; iy += touch.y; }
    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    if (S.seated) {
      // siedzenie na kanapie: regeneracja
      S.patience = clamp(S.patience + 3.4 * dt, 0, 100);
      updateHUD();
      if (mag > 0.25) { S.seated = false; }
    }

    const speed = S.step === 'chair' ? 0 : 168;
    if (speed) {
      if (ix || iy) {
        player.face = Math.atan2(iy, ix);
        player.walk += dt * 11;
      }
      moveEntity(player, ix * speed * dt, iy * speed * dt);
    }

    // kadr i granice świata
    const halfH2 = viewH / (2 * cam.zoom), halfW2 = viewW / (2 * cam.zoom);
    const maxX = Math.min(W - 24, cam.x + halfW2 - 18);
    const maxY = Math.min(H - 24, cam.y + halfH2 - 18);
    player.x = clamp(player.x, Math.max(24, cam.x - halfW2 + 18), Math.max(24, maxX));
    player.y = clamp(player.y, Math.max(24, cam.y - halfH2 + 18), Math.max(24, maxY));

    // NPC: włóczykije i dzieciak
    for (const n of npcs) {
      if (n.bubble) { n.bubble.t -= dt; if (n.bubble.t <= 0) n.bubble = null; }
      if (n.wander && !n.outside) {
        const tgt = n.wander[n.wi % n.wander.length];
        const dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy);
        if (d < 8) n.wi++;
        else {
          const sp = (n.speed || 52) * dt;
          n.x += dx / d * sp; n.y += dy / d * sp;
          n.face = Math.atan2(dy, dx);
        }
      }
      if (n.outside) {
        const tgt = n.wander[n.wi % n.wander.length];
        const dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy);
        if (d < 10) n.wi++;
        else { n.x += dx / d * (n.speed || 55) * dt; n.y += dy / d * (n.speed || 55) * dt; n.face = Math.atan2(dy, dx); }
      }
    }

    // Wojtek (gaduła) idzie za graczem
    const w = npcs.find((n) => n.id === 'wojtek');
    if (w && S.step !== 'chair') {
      const d = dist(w.x, w.y, player.x, player.y);
      if (d > 44 && d < 340 && player.y < 720) {
        const sp = 58 * dt;
        w.x += (player.x - w.x) / d * sp;
        w.y += (player.y - w.y) / d * sp;
        w.face = Math.atan2(player.y - w.y, player.x - w.x);
      }
      if (d < 52) {
        talkDrain += dt;
        if (talkDrain > 1.1) {
          talkDrain = 0;
          S.patience = clamp(S.patience - 5, 0, 100);
          updateHUD();
          ticker(`<b>WOJTEK:</b> ${pick(w.lines)}`);
          if (S.patience <= 0) return endGame('out');
        }
      }
    }

    // Andrzej na zapleczu: nie lubi gości
    const andrzej = npcs.find((n) => n.id === 'andrzej');
    if (andrzej && S.step !== 'chair') {
      const inSoc = player.x > 1022 && player.x < 1184 && player.y > 76 && player.y < 300;
      if (inSoc) {
        angryDrain += dt;
        if (angryDrain > 1.0) {
          angryDrain = 0;
          S.patience = clamp(S.patience - 6, 0, 100);
          updateHUD();
          shake = Math.min(10, shake + 5);
          andrzej.bubble = { text: pick(andrzej.lines), t: 3 };
          ticker(`<b>ANDRZEJ:</b> ${pick(andrzej.lines)}`);
          if (S.patience <= 0) return endGame('out');
        }
      } else angryDrain = 0;
    }

    // hazardy
    if (S.step === 'wait' || S.step === 'called' || S.step === 'street') {
      hazardTimer -= dt;
      if (hazardTimer <= 0) { hazardTimer = rnd(2.6, 5.2); spawnHazard(); }
    }
    for (const h of hazards) {
      h.life -= dt; h.spin += dt * 6;
      const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
      if (blocked(nx, h.y, h.r)) h.vx *= -1; else h.x = nx;
      if (blocked(h.x, ny, h.r)) h.vy *= -1; else h.y = ny;
      if (dist(h.x, h.y, player.x, player.y) < h.r + player.r + 2) {
        h.life = 0;
        losePatience(13, pick(HAZARD_WORDS));
        burst(h.x, h.y, '#c9b38a');
      }
    }
    hazards = hazards.filter((h) => h.life > 0);

    // historie w tle
    storyTimer -= dt;
    if (storyTimer <= 0) { storyTimer = rnd(7, 12); ambientStory(); }

    // kolejka: wołanie po czasie
    if (S.step === 'wait') {
      S.patience = clamp(S.patience - dt * 0.55, 0, 100);
      updateHUD();
      callTimer += dt;
      const limit = 17;
      if (callTimer > limit) {
        S.step = 'called';
        activeChair = pick(['A1', 'A2', 'A3']);
        const st = STATIONS[activeChair];
        const barber = st.barber;
        const gdzie = activeChair === 'A1' ? 'przy myjni' : activeChair === 'A2' ? 'środkowy' : 'przy drzwiach';
        sfx('bell');
        toast('SIÓDEMKA!', 'gold');
        say(barber, `Siódemka! Do mnie, fotel ${gdzie}.`);
        setMission(`Idź do fotela ${activeChair} (${gdzie}) — lewa sala`);
        if (S.patience <= 0) endGame('out');
      } else if (callTimer > limit - 4) {
        if (!S.warned) { S.warned = true; ticker('<b>ARTUR:</b> Siódemka, przygotuj się. Zaraz ktoś krzyknie.'); }
      }
    }

    // minigra
    if (S.step === 'chair' && minigame && !minigame.done) {
      minigame.pos += minigame.dir * minigame.speed * dt;
      if (minigame.pos > 1) { minigame.pos = 1; minigame.dir = -1; }
      if (minigame.pos < 0) { minigame.pos = 0; minigame.dir = 1; }
      $('mgMarker').style.left = (minigame.pos * 100) + '%';
    }

    // wyjście na ulicę
    if (player.y > 748) {
      if (S.step === 'leave') endGame('win');
      else if (S.step !== 'street') endGame('left');
    }

    // światła i atmosfera
    drawLights();
    drawBarberPoles();
    drawTraffic();

    // cząstki
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);

    // para z czajnika na zapleczu i kurz w świetle lamp
    steamT -= dt;
    if (steamT <= 0) {
      steamT = 0.3;
      motes.push({ x: 1084 + rnd(-3, 3), y: 168, vx: rnd(-7, 7), vy: rnd(-28, -15), life: 1.7, max: 1.7, r: 3.4, c: 'rgba(224,232,238,0.42)' });
    }
    dustT -= dt;
    if (dustT <= 0) {
      dustT = 0.45;
      motes.push({ x: rnd(272, 500), y: rnd(140, 600), vx: rnd(-5, 5), vy: rnd(-9, -2), life: 4.2, max: 4.2, r: 1.7, c: 'rgba(255,228,182,0.36)' });
      motes.push({ x: rnd(560, 800), y: rnd(140, 640), vx: rnd(-5, 5), vy: rnd(-9, -2), life: 4.2, max: 4.2, r: 1.5, c: 'rgba(255,226,180,0.30)' });
    }
    for (const m of motes) { m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt; }
    motes = motes.filter((m) => m.life > 0);

    for (const n of npcs) n.walk = (n.walk || 0) + Math.hypot(n.x - (n._px ?? n.x), n.y - (n._py ?? n.y)) * 1.05;
    updateTraffic(dt);
    if (shake > 0) shake = Math.max(0, shake - dt * 40);
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').classList.remove('show'); }
    if (tickerTimer > 0) { tickerTimer -= dt; if (tickerTimer <= 0) $('ticker').classList.remove('show'); }

    // akcje
    if (just['KeyE'] || just['Space']) {
      if (S.step === 'chair' && minigame && !minigame.done) snip();
      else {
        const z = interactZone();
        if (z) { sfx('ui'); doInteract(z); }
      }
    }
    for (const k in just) delete just[k];
  }

  function burst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(40, 160);
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(0.3, 0.7), color });
    }
  }

  // ---------- 14. RYSOWANIE ----------
  function resize() {
    postCanvas = null; postKey = '';
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = r.width; viewH = r.height;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const hb = document.querySelector('.hud-bar');
    hudBarH = hb ? Math.max(54, viewH - hb.getBoundingClientRect().top) : 72;
  }

  function camTarget() {
    const pad = 24;
    const bar = hudBarH + 8;
    const fit = Math.min((viewW - pad * 2) / BUILD.w, (viewH - bar - pad) / BUILD.h);
    const wide = fit >= 0.5;
    const zoom = wide
      ? clamp(fit, 0.5, 1.7)
      : clamp(Math.min(viewW / 620, viewH / 660), 0.55, 1.25);
    return { zoom, wide, bar };
  }

  function updateCamera(dt) {
    if (cam.forced) return;
    const { zoom, wide, bar } = camTarget();
    cam.zoom = lerp(cam.zoom, zoom, 1 - Math.pow(0.001, dt));
    const halfW = viewW / (2 * cam.zoom), halfH = viewH / (2 * cam.zoom);
    let tx, ty;
    if (wide) {
      // cały lokal w kadrze, wyśrodkowany nad paskiem HUD
      tx = BUILD.x + BUILD.w / 2;
      ty = BUILD.y + BUILD.h / 2 + (bar / 2) / cam.zoom;
    } else {
      tx = clamp(player.x, halfW, W - halfW);
      ty = clamp(player.y - 20, halfH, H - halfH);
    }
    if (W < viewW / cam.zoom) tx = W / 2;
    if (H < viewH / cam.zoom) ty = H / 2;
    cam.x = lerp(cam.x, tx, 1 - Math.pow(0.0015, dt));
    cam.y = lerp(cam.y, ty, 1 - Math.pow(0.0015, dt));
  }

  function worldToScreen(x, y) {
    return { x: (x - cam.x) * cam.zoom + viewW / 2, y: (y - cam.y) * cam.zoom + viewH / 2 };
  }

  // ---------- WARIANTY PODŁÓG (klawisz F) ----------
  const FLOOR_PRESETS = [
    { id: 'real',     name: 'Jak w lokalu: ruda szachownica i beton' },
    { id: 'projekt',  name: 'Jak w projekcie: deski + szachownica' },
    { id: 'oak',      name: 'Jasne deski dębowe' },
    { id: 'walnut',   name: 'Ciemne deski orzechowe' },
    { id: 'concrete', name: 'Szary beton gładki' },
    { id: 'slabs',    name: 'Duże płyty betonowe' },
    { id: 'checker',  name: 'Szachownica czarno-kremowa' },
    { id: 'tiles',    name: 'Ciemne płytki 30 cm' },
    { id: 'terrazzo', name: 'Lastryko z drobiną' },
  ];
  let FLOOR_PRESET = 0;
  try {
    const saved = parseInt(localStorage.getItem('shamrock.floor2'), 10);
    if (saved >= 0 && saved < FLOOR_PRESETS.length) FLOOR_PRESET = saved;
  } catch (e) {}

  function setFloorPreset(n) {
    FLOOR_PRESET = ((n % FLOOR_PRESETS.length) + FLOOR_PRESETS.length) % FLOOR_PRESETS.length;
    try { localStorage.setItem('shamrock.floor2', String(FLOOR_PRESET)); } catch (e) {}
    bgDirty = true;
    if (typeof toast === 'function') toast('Podłoga: ' + FLOOR_PRESETS[FLOOR_PRESET].name);
    return FLOOR_PRESETS[FLOOR_PRESET];
  }
  function nextFloorPreset() { return setFloorPreset(FLOOR_PRESET + 1); }

  // deski: kierunek 'h' = wzdłuż sali, 'v' = w poprzek
  function plankFloor(x, y, w, h, base, tones, seam, plankH, plankLen, dir, grain) {
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
    const step = plankH, len = plankLen;
    if (dir === 'h') {
      let row = 0;
      for (let py = y; py < y + h; py += step, row++) {
        for (let px = x - (row % 3) * (len * 0.28); px < x + w; px += len) {
          const k = (row + Math.abs(px / len | 0)) % tones.length;
          ctx.fillStyle = tones[k];
          ctx.fillRect(px, py, len - 1, step - 1);
          ctx.strokeStyle = seam; ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, len - 1, step - 1);
          if (grain) {
            ctx.fillStyle = grain; ctx.fillRect(px + 3, py + 3, len - 8, 1.6);
            ctx.fillStyle = 'rgba(0,0,0,0.10)';
            ctx.fillRect(px + 6, py + step * 0.55, len - 16, 1);
          }
        }
      }
    } else {
      let col = 0;
      for (let px = x; px < x + w; px += step, col++) {
        for (let py = y - (col % 3) * (len * 0.28); py < y + h; py += len) {
          const k = (col + Math.abs(py / len | 0)) % tones.length;
          ctx.fillStyle = tones[k];
          ctx.fillRect(px, py, step - 1, len - 1);
          ctx.strokeStyle = seam; ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, step - 1, len - 1);
          if (grain) { ctx.fillStyle = grain; ctx.fillRect(px + 3, py + 3, 1.6, len - 8); }
        }
      }
    }
  }

  function tileFloor(x, y, w, h, t, a, b, seam, jitter, ax0, ay0) {
    const ox = ax0 === undefined ? x : ax0, oy = ay0 === undefined ? y : ay0;
    const py0 = oy + Math.floor((y - oy) / t) * t, px0 = ox + Math.floor((x - ox) / t) * t;
    ctx.fillStyle = a; ctx.fillRect(x, y, w, h);
    for (let py = py0; py < y + h; py += t) {
      for (let px = px0; px < x + w; px += t) {
        const k = (((Math.round((px - ox) / t) + Math.round((py - oy) / t)) % 2) + 2) % 2 ? b : a;
        ctx.fillStyle = k;
        ctx.fillRect(px + 0.5, py + 0.5, t - 1, t - 1);
        if (jitter) {
          ctx.fillStyle = 'rgba(255,255,255,' + jitter + ')';
          ctx.fillRect(px + 2, py + 2, t - 5, 2);
        }
      }
    }
    if (seam) {
      ctx.strokeStyle = seam; ctx.lineWidth = 1;
      for (let py = py0; py < y + h; py += t) { ctx.beginPath(); ctx.moveTo(x, py + 0.5); ctx.lineTo(x + w, py + 0.5); ctx.stroke(); }
      for (let px = px0; px < x + w; px += t) { ctx.beginPath(); ctx.moveTo(px + 0.5, y); ctx.lineTo(px + 0.5, y + h); ctx.stroke(); }
    }
  }

  function concreteFloor(x, y, w, h, base, joints) {
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
    // tlenkowe plamy i smugi mikrocementu
    for (let i = 0; i < 26; i++) {
      const cx = x + ((i * 137) % (w - 20)) + 10, cy = y + ((i * 89) % (h - 20)) + 10;
      const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, 40 + (i % 5) * 12);
      g.addColorStop(0, i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 52 + (i % 5) * 12, 0, 7); ctx.fill();
    }
    if (joints) {
      ctx.strokeStyle = 'rgba(58,54,48,0.55)'; ctx.lineWidth = 1.6;
      for (let py = y; py < y + h; py += joints) { ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke(); }
      for (let px = x; px < x + w; px += joints) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke(); }
    }
  }

  function floorPattern(room) {
    const { x, y, w, h, floor } = room;
    const preset = FLOOR_PRESETS[FLOOR_PRESET].id;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (preset === 'real') {
      if (floor === 'check' || floor === 'grey') {
        // beżowo-ruda szachownica w recepcji i sali po prawej
        tileFloor(x, y, w, h, 44, '#d6c7a8', '#8d5a38', 'rgba(58,40,26,0.5)', 0.08, BUILD.x + 24, BUILD.y + 24);
        let g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(0.45, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.2)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      } else if (floor === 'wood') {
        // sala z fotelami: jednolity szary beton
        concreteFloor(x, y, w, h, '#a29d94', 0);
        let g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(0.5, 'rgba(0,0,0,0.03)'); g.addColorStop(1, 'rgba(0,0,0,0.16)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      } else {
        tileFloor(x, y, w, h, 26, '#b4ab9d', '#aea595', null, 0);
        let g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0.12)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      }
    } else if (preset === 'oak') {
      plankFloor(x, y, w, h, '#b7a992', ['#c3b69f', '#b0a28b', '#bdaf98', '#a99b85'], 'rgba(96,86,70,0.45)', 24, 148, 'h', 'rgba(255,248,232,0.10)');
      let g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.20)'); g.addColorStop(0.45, 'rgba(0,0,0,0.02)'); g.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (preset === 'walnut') {
      plankFloor(x, y, w, h, '#5d4736', ['#6b5240', '#523e2f', '#634b39', '#49372a'], 'rgba(24,18,12,0.6)', 26, 152, 'h', 'rgba(255,214,160,0.07)');
      let g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.34)'); g.addColorStop(0.5, 'rgba(0,0,0,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (preset === 'concrete') {
      concreteFloor(x, y, w, h, '#a09a90', 0);
      let g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(0.55, 'rgba(0,0,0,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.2)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (preset === 'slabs') {
      concreteFloor(x, y, w, h, '#a8a299', 96);
      let g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (preset === 'checker') {
      tileFloor(x, y, w, h, 46, '#d9d5c8', '#2a2826', null, 0.10);
      let g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(8,12,18,0.45)'); g.addColorStop(0.3, 'rgba(8,12,18,0.10)'); g.addColorStop(1, 'rgba(8,12,18,0.36)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (preset === 'tiles') {
      tileFloor(x, y, w, h, 30, '#3d3c39', '#46443f', 'rgba(20,18,16,0.7)', 0.05);
      let g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.4)'); g.addColorStop(0.5, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (preset === 'terrazzo') {
      concreteFloor(x, y, w, h, '#b3aca0', 0);
      for (let i = 0; i < 420; i++) {
        const cx = x + ((i * 79) % (w - 6)) + 3, cy = y + ((i * 113) % (h - 6)) + 3;
        const r = 0.8 + (i % 4) * 0.5;
        ctx.fillStyle = ['rgba(60,54,46,0.5)', 'rgba(240,236,226,0.55)', 'rgba(140,120,96,0.45)'][i % 3];
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      }
      let g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0.14)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else {
      // 0: układ z projektu — każda sala inna
      if (floor === 'check') {
        tileFloor(x, y, w, h, 46, '#d9d5c8', '#2a2826', null, 0.10);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(8,12,18,0.5)');
        g.addColorStop(0.3, 'rgba(8,12,18,0.10)');
        g.addColorStop(1, 'rgba(8,12,18,0.4)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      } else if (floor === 'wood') {
        plankFloor(x, y, w, h, '#8f897e', ['#a69f93', '#9c958a', '#b0a89b', '#948d82'], 'rgba(74,68,60,0.55)', 26, 152, 'h', 'rgba(255,248,232,0.10)');
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(0.5, 'rgba(0,0,0,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      } else if (floor === 'grey') {
        tileFloor(x, y, w, h, 58, '#a8a094', '#a29a8e', 'rgba(74,68,60,0.42)', 0);
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(0.55, 'rgba(0,0,0,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.24)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      } else {
        tileFloor(x, y, w, h, 26, '#b4ab9d', '#aea595', null, 0);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0.12)');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      }
    }
    ctx.restore();
  }

  function lightPool(x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(255,214,150,${a})`);
    g.addColorStop(0.55, `rgba(255,200,130,${a * 0.35})`);
    g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  function roomShadow(r) {
    const d = 30;
    let g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + d);
    g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, d);
    g = ctx.createLinearGradient(r.x, r.y, r.x + d, r.y);
    g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, d, r.h);
  }

  const IMG = {};
  let bgCanvas = null, bgCtx = null, bgDirty = true;
  for (const [k, src] of [['green', 'assets/logo-green.png'], ['white', 'assets/logo-white.png'], ['mark', 'assets/mark.png']]) {
    const im = new Image();
    im.onload = () => { bgDirty = true; };
    im.src = src;
    IMG[k] = im;
  }
  // statyczny świat pieczony raz do bufora — detale nie kosztują klatek
  function bakeWorld() {
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.width = W;
      bgCanvas.height = H;
      bgCtx = bgCanvas.getContext('2d');
    }
    const prev = ctx;
    ctx = bgCtx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawWorld();
    ctx = prev;
    bgDirty = false;
  }
  function drawImg(key, x, y, w, h) {
    const im = IMG[key];
    if (!im || !im.complete || !im.naturalWidth) return false;
    ctx.drawImage(im, x, y, w, h);
    return true;
  }

  function drawWall(w) {
    ctx.save();
    ctx.beginPath(); ctx.rect(w.x, w.y, w.w, w.h); ctx.clip();
    // ciepły tynk wenecki: taupe z delikatnym rysunkiem kielni
    const base = ctx.createLinearGradient(w.x, w.y, w.x + w.w * 0.4, w.y + w.h);
    base.addColorStop(0, '#b0aa9c');
    base.addColorStop(0.5, '#a7a193');
    base.addColorStop(1, '#9a9486');
    ctx.fillStyle = base; ctx.fillRect(w.x, w.y, w.w, w.h);
    let seed = 1;
    const rnd2 = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 90; i++) {
      const px = w.x - 10 + rnd2() * (w.w + 20);
      const py = w.y - 10 + rnd2() * (w.h + 20);
      const r = 6 + rnd2() * 22;
      const tone = rnd2();
      ctx.fillStyle = tone > 0.6 ? 'rgba(206,200,186,0.10)' : tone > 0.3 ? 'rgba(128,120,106,0.09)' : 'rgba(226,220,208,0.07)';
      ctx.beginPath(); ctx.ellipse(px, py, r, r * (0.5 + rnd2() * 0.8), rnd2() * 3, 0, 7); ctx.fill();
    }
    // poziome smugi kielni
    ctx.strokeStyle = 'rgba(255,255,255,0.035)'; ctx.lineWidth = 1;
    for (let py = w.y; py < w.y + w.h; py += 5) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py + 1); ctx.stroke(); }
    // cień w głąb ściany
    if (w.w > w.h) {
      const g = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      g.addColorStop(0, 'rgba(0,0,0,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    } else {
      const g = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y);
      g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    ctx.restore();
    // mosiężny profil
    ctx.fillStyle = 'rgba(217,173,74,0.5)';
    if (w.w > w.h) ctx.fillRect(w.x, w.y + w.h - 2, w.w, 2);
    else ctx.fillRect(w.x + w.w - 2, w.y, 2, w.h);
  }

  function drawWorld() {
    // ---------- ulica ----------
    ctx.fillStyle = '#23262c'; ctx.fillRect(0, 712, W, H - 712);
    // chodnik przed lokalem
    ctx.fillStyle = '#3c4046'; ctx.fillRect(0, 716, W, 112);
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 716); ctx.lineTo(x, 828); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, 772); ctx.lineTo(W, 772); ctx.stroke();
    // jezdnia
    ctx.fillStyle = '#2b2e34'; ctx.fillRect(0, 828, W, 148);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.018)';
      ctx.fillRect((i * 97) % W, 830 + ((i * 53) % 142), 3, 3);
    }
    ctx.fillStyle = '#666b74'; ctx.fillRect(0, 824, W, 5); ctx.fillRect(0, 974, W, 5);
    ctx.fillStyle = 'rgba(232,222,196,0.6)';
    for (let x = 30; x < W; x += 96) ctx.fillRect(x, 900, 48, 5);
    for (let i = 0; i < 6; i++) ctx.fillRect(772 + i * 26, 832, 15, 138);
    // chodnik naprzeciw i kamienice
    ctx.fillStyle = '#41454c'; ctx.fillRect(0, 978, W, H - 978);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 978); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.fillStyle = '#191d24'; ctx.fillRect(0, 1010, W, 50);
    for (let x = 26; x < W; x += 118) {
      ctx.fillStyle = 'rgba(240,200,120,0.16)'; ctx.fillRect(x, 1018, 56, 32);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x + 6, 1022, 44, 24);
    }

    drawStreetDetail();

    // ---------- budynek ----------
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(BUILD.x - 8, BUILD.y - 6, BUILD.w + 16, BUILD.h + 30);
    Object.values(ROOMS).forEach(floorPattern);

    // znak wodny logo na posadzce recepcji
    ctx.save(); ctx.globalAlpha = 0.10; drawImg('mark', 646, 452, 118, 117); ctx.restore();

    // ciepłe światło punktowe nad stanowiskami
    for (const [lx, ly] of [[340, 285], [340, 427], [340, 569], [404, 120], [676, 206], [900, 466], [1080, 640], [960, 200], [1100, 190]]) {
      lightPool(lx, ly, 96, 0.10);
    }
    for (const r of Object.values(ROOMS)) roomShadow(r);
    drawFloorDetail();

    for (const w of WALLS) drawWall(w);

    // przejścia i drzwi
    for (const d of DOORS) {
      // próg i cień przejścia
      ctx.fillStyle = 'rgba(28,24,20,0.62)'; ctx.fillRect(d.x, d.y, d.w, d.h);
      if (d.axis === 'v') {
        // drewniany próg w poprzek otworu
        ctx.fillStyle = 'rgba(123,97,75,0.75)'; ctx.fillRect(d.x - 2, d.y, d.w + 4, 7);
        ctx.fillRect(d.x - 2, d.y + d.h - 7, d.w + 4, 7);
        // mosiężne ościeżnice
        ctx.fillStyle = 'rgba(217,173,74,0.85)';
        ctx.fillRect(d.x - 2, d.y, 3, d.h);
        ctx.fillRect(d.x + d.w - 1, d.y, 3, d.h);
        ctx.fillStyle = 'rgba(255,236,190,0.22)'; ctx.fillRect(d.x + d.w / 2 - 1, d.y + 4, 2, d.h - 8);
      } else {
        ctx.fillStyle = 'rgba(217,173,74,0.85)';
        ctx.fillRect(d.x, d.y - 2, d.w, 3);
        ctx.fillRect(d.x, d.y + d.h - 1, d.w, 3);
        ctx.fillStyle = 'rgba(255,236,190,0.22)'; ctx.fillRect(d.x + 4, d.y + d.h / 2 - 1, d.w - 8, 2);
      }
      if (d.main) {
        ctx.fillStyle = 'rgba(150,190,215,0.18)'; ctx.fillRect(d.x + 4, d.y + 3, d.w - 8, d.h - 6);
        ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.fillRect(d.x + d.w / 2 - 1, d.y + 4, 3, d.h - 8);
      }
    }

    drawShopfront();
    for (const f of FURN) drawFurn(f);
    drawWallDetail();
    drawCounterDetail();
    drawSign();
  }

  function drawShopfront() {
    // witryny w elewacji z mosiężnymi ramami i odbiciem
    for (const [wx, wy, ww, wh] of [[286, 704, 190, 16], [800, 704, 200, 16]]) {
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, 'rgba(170,215,240,0.55)');
      g.addColorStop(0.45, 'rgba(96,146,180,0.34)');
      g.addColorStop(1, 'rgba(24,40,58,0.75)');
      ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
      // ciepłe światło z wnętrza
      ctx.fillStyle = 'rgba(255,206,140,0.20)';
      ctx.fillRect(wx + 6, wy + wh - 5, ww - 12, 4);
      ctx.strokeStyle = 'rgba(217,173,74,0.65)'; ctx.lineWidth = 2;
      ctx.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.moveTo(wx + 12, wy + wh); ctx.lineTo(wx + 44, wy); ctx.lineTo(wx + 66, wy); ctx.lineTo(wx + 34, wy + wh); ctx.fill();
      // słupek
      ctx.fillStyle = 'rgba(10,14,20,0.9)';
      ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    }
  }

  function drawSign() {
    // daszek nad wejściem z logo lokalu
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    roundRect(594, 722, 172, 32, 3); ctx.fill();
    const g = ctx.createLinearGradient(0, 718, 0, 750);
    g.addColorStop(0, '#1c4032'); g.addColorStop(0.55, '#12291f'); g.addColorStop(1, '#0a1811');
    ctx.fillStyle = g; roundRect(596, 718, 168, 30, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(217,173,74,0.85)'; ctx.lineWidth = 1.6;
    roundRect(597.5, 719.5, 165, 27, 2); ctx.stroke();
    if (!drawImg('mark', 604, 722, 22, 22)) {
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(615, 733, 8, 0, 7); ctx.fill();
    }
    ctx.fillStyle = C.trim; ctx.font = '700 11px Archivo, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('SHAMROCK BARBER SHOP', 632, 734);
    ctx.fillStyle = 'rgba(255,214,150,0.10)';
    ctx.fillRect(600, 746, 160, 4);
    ctx.restore();
  }


  // ---------- DETALE: ULTCA ----------
  function drawStreetDetail() {
    // łaty i pęknięcia asfaltu
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const x = 40 + (i * 137) % (W - 80), y = 838 + ((i * 71) % 128);
      ctx.fillStyle = 'rgba(12,15,19,0.5)';
      ctx.beginPath(); ctx.ellipse(x, y, 16 + (i % 4) * 9, 7 + (i % 3) * 4, i * 0.4, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(10,12,15,0.55)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) {
      const x = 90 + i * 163;
      ctx.beginPath();
      ctx.moveTo(x, 828 + (i % 3) * 8);
      ctx.lineTo(x + 22, 870 + (i % 4) * 12);
      ctx.lineTo(x + 8, 930 + (i % 5) * 9);
      ctx.stroke();
    }
    // kałuże z odbiciem neonu
    for (const [px, py, rx, ry] of [[300, 900, 66, 22], [880, 946, 78, 24], [1180, 878, 54, 18], [520, 872, 40, 14]]) {
      const g = ctx.createRadialGradient(px, py, 2, px, py, rx);
      g.addColorStop(0, 'rgba(58,74,96,0.55)');
      g.addColorStop(0.6, 'rgba(28,36,48,0.45)');
      g.addColorStop(1, 'rgba(18,22,30,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(56,224,138,0.10)';
      ctx.beginPath(); ctx.ellipse(px - rx * 0.2, py - ry * 0.3, rx * 0.4, ry * 0.28, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,196,120,0.08)';
      ctx.beginPath(); ctx.ellipse(px + rx * 0.3, py + ry * 0.2, rx * 0.28, ry * 0.22, 0, 0, 7); ctx.fill();
    }
    // kratka ściekowa i studzienki
    ctx.fillStyle = '#2a2f36'; ctx.fillRect(566, 940, 30, 16);
    ctx.fillStyle = '#0d1013';
    for (let i = 0; i < 6; i++) ctx.fillRect(568 + i * 5, 942, 2, 12);
    for (const [mx, my] of [[420, 862], [1020, 918]]) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(mx + 1, my + 2, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#31363d'; ctx.beginPath(); ctx.arc(mx, my, 14, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(mx, my, 9, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, 4, 0, 7); ctx.stroke();
    }
    // krawężnik
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, 824, W, 2);
    // płyty chodnika
    ctx.strokeStyle = 'rgba(10,13,17,0.55)'; ctx.lineWidth = 1.6;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 716); ctx.lineTo(x, 828); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, 772); ctx.lineTo(W, 772); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let x = 0; x < W; x += 64) ctx.fillRect(x + 1, 716, 62, 1);
    // niedopałki, liście, guma
    for (let i = 0; i < 70; i++) {
      const x = (i * 197) % W, y = 720 + ((i * 43) % 100);
      ctx.fillStyle = i % 3 ? 'rgba(180,170,150,0.22)' : 'rgba(90,110,70,0.28)';
      ctx.fillRect(x, y, 2 + (i % 2), 1.4);
    }
    for (let i = 0; i < 12; i++) {
      const x = 60 + (i * 231) % (W - 120), y = 726 + ((i * 37) % 90);
      ctx.fillStyle = 'rgba(10,10,12,0.5)';
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
    }
    // kosz na śmieci przy wejściu juz jest; worki i paleta
    for (const [bx, by] of [[470, 744], [486, 750], [478, 760]]) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(bx + 2, by + 5, 13, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#1f2429'; ctx.beginPath(); ctx.ellipse(bx, by, 12, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.ellipse(bx - 3, by - 2, 5, 3, 0, 0, 7); ctx.fill();
    }
    // paleta drewniana
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(302, 742, 54, 22);
    ctx.fillStyle = '#3c2f22'; ctx.fillRect(302, 740, 54, 20);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    for (let i = 0; i < 5; i++) ctx.fillRect(304 + i * 10, 742, 3, 16);
    // słupek i znak parkowania
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(1149, 736, 3, 26);
    ctx.fillStyle = '#2b3038'; ctx.fillRect(1148, 734, 5, 26);
    ctx.fillStyle = '#1c4a80'; ctx.fillRect(1138, 728, 24, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(1144, 732, 12, 8);
    // słup latarni z betonową podstawą
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(556, 762, 13, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2f36'; ctx.beginPath(); ctx.ellipse(556, 758, 12, 6, 0, 0, 7); ctx.fill();
    // witryny sąsiadów: ciemne z podświetlonymi oknami
    ctx.fillStyle = '#12161c'; ctx.fillRect(0, 1012, 246, 48); ctx.fillRect(1214, 1012, W - 1214, 48);
    for (let x = 12; x < 240; x += 46) {
      ctx.fillStyle = 'rgba(240,200,120,0.18)'; ctx.fillRect(x, 1020, 34, 30);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x + 4, 1024, 26, 22);
    }
    for (let x = 1226; x < W - 20; x += 46) {
      ctx.fillStyle = 'rgba(240,200,120,0.16)'; ctx.fillRect(x, 1020, 34, 30);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x + 4, 1024, 26, 22);
    }
    ctx.restore();
  }

  // ---------- DETALE: PODŁOGI ----------
  function drawFloorDetail() {
    const A = ROOMS.A, B = ROOMS.B, Cc = ROOMS.C;
    // sala strzyżeń: ślady, włosy, zużycie przy fotelach
    ctx.save();
    ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
    for (let i = 0; i < 90; i++) {
      const x = A.x + 24 + (i * 53) % (A.w - 48), y = A.y + 40 + (i * 97) % (A.h - 80);
      ctx.strokeStyle = i % 3 ? 'rgba(226,214,190,0.12)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + (i % 4), y + 1); ctx.stroke();
    }
    for (const cy of [279, 421, 563]) {
      const g = ctx.createRadialGradient(340, cy, 6, 340, cy, 78);
      g.addColorStop(0, 'rgba(255,214,150,0.10)');
      g.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(340, cy, 78, 0, 7); ctx.fill();
    }
    // plama przy myjni
    const wg = ctx.createRadialGradient(404, 150, 4, 404, 150, 52);
    wg.addColorStop(0, 'rgba(20,40,36,0.4)');
    wg.addColorStop(1, 'rgba(20,40,36,0)');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(404, 150, 52, 0, 7); ctx.fill();
    ctx.restore();

    // recepcja: przetarcia na szachownicy
    ctx.save();
    ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
    for (let i = 0; i < 46; i++) {
      const x = B.x + 20 + (i * 61) % (B.w - 40), y = B.y + 30 + (i * 83) % (B.h - 60);
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.beginPath(); ctx.ellipse(x, y, 6 + (i % 5) * 3, 3 + (i % 3) * 2, i, 0, 7); ctx.fill();
    }
    ctx.restore();

    // prawa sala: cień kanapy i dywanu
    ctx.save();
    ctx.beginPath(); ctx.rect(Cc.x, Cc.y, Cc.w, Cc.h); ctx.clip();
    for (let i = 0; i < 30; i++) {
      const x = Cc.x + 24 + (i * 71) % (Cc.w - 48), y = Cc.y + 24 + (i * 47) % (Cc.h - 48);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath(); ctx.ellipse(x, y, 7, 4, i * 0.6, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- DETALE: ŚCIANY ----------
  function drawWallDetail() {
    // listwy przypodłogowe i gniazda
    ctx.fillStyle = 'rgba(217,173,74,0.20)';
    ctx.fillRect(272, 76, 2, 628); ctx.fillRect(536, 76, 2, 628); ctx.fillRect(840, 316, 2, 388);
    // zegar w recepcji
    const cx = 796, cy = 250;
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(cx + 1, cy + 2, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#0d1015'; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(217,173,74,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,235,220,0.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 5, cy - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 6, cy + 2); ctx.stroke();
    ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, 7); ctx.fill();
    // gniazdka i włączniki
    for (const [gx, gy] of [[500, 210], [500, 480], [830, 420], [1010, 200]]) {
      ctx.fillStyle = 'rgba(220,214,200,0.35)'; ctx.fillRect(gx, gy, 7, 10);
      ctx.fillStyle = 'rgba(10,12,16,0.8)'; ctx.fillRect(gx + 2, gy + 3, 3, 4);
    }
    // tabliczka "PRYWATNE" i gaśnica na zapleczu
    ctx.fillStyle = '#c9483b'; ctx.fillRect(1194, 196, 8, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(1195, 199, 6, 3);
    // plakat przy drzwiach
    ctx.save(); ctx.globalAlpha = 0.5;
    drawImg('green', 462, 690, 46, 24);
    ctx.restore();
    // napis EXIT nad wyjściem
    ctx.fillStyle = 'rgba(10,14,20,0.9)'; ctx.fillRect(662, 700, 36, 12);
    ctx.fillStyle = 'rgba(56,224,138,0.95)'; ctx.font = '700 8px Archivo, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', 680, 706);
  }

  // ---------- DETALE: BLATY I DROBNICE ----------
  function drawCounterDetail() {
    // ręczniki na półce przy myjni
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#d9d2c2' : '#c9c2b2';
      roundRect(288, 160 + i * 13, 16, 10, 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(288, 168 + i * 13, 16, 2);
    }
    // kubki i gazety na stoliku socjalu
    ctx.fillStyle = 'rgba(240,238,230,0.8)';
    ctx.beginPath(); ctx.arc(1120, 190, 4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(1076, 176, 26, 16);
    ctx.fillStyle = 'rgba(30,34,40,0.6)'; ctx.fillRect(1078, 178, 22, 3);
    // czajnik: para
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.arc(1084, 172, 5, 0, 7); ctx.fill();
    // kosmetyki na wózkach
    for (const [tx, ty] of [[436, 254], [436, 396], [436, 538]]) {
      ctx.fillStyle = 'rgba(217,173,74,0.8)'; ctx.fillRect(tx + 4, ty + 3, 5, 9);
      ctx.fillStyle = 'rgba(230,236,242,0.7)'; ctx.fillRect(tx + 12, ty + 4, 3, 11);
      ctx.fillStyle = 'rgba(140,199,178,0.8)'; ctx.fillRect(tx + 17, ty + 6, 4, 8);
    }
    // peleryny wiszące na wieszaku
    ctx.fillStyle = 'rgba(230,236,244,0.35)'; roundRect(798, 556, 18, 34, 4); ctx.fill();
    ctx.fillStyle = 'rgba(230,236,244,0.22)'; roundRect(798, 596, 18, 28, 4); ctx.fill();
    // magazyny na ławce
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['rgba(217,173,74,0.5)', 'rgba(140,199,178,0.45)', 'rgba(220,214,200,0.4)'][i];
      ctx.fillRect(548, 494 + i * 26, 40, 18);
    }
    // kasa: paragon i terminal
    ctx.fillStyle = 'rgba(240,238,228,0.85)'; ctx.fillRect(738, 196, 16, 12);
    ctx.fillStyle = 'rgba(30,34,40,0.5)'; ctx.fillRect(738, 200, 16, 1.4); ctx.fillRect(738, 203, 16, 1.4);
  }


  // ---------- ŚWIATŁA I ATMOSFERA ----------
  const glowCache = {};
  function makeGlow(r, g, b) {
    const key = r + '_' + g + '_' + b;
    if (glowCache[key]) return glowCache[key];
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(96, 96, 3, 96, 96, 95);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(0.3, `rgba(${r},${g},${b},0.42)`);
    gr.addColorStop(0.65, `rgba(${r},${g},${b},0.13)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 192, 192);
    glowCache[key] = c;
    return c;
  }
  const WARM = [255, 196, 120], GREENL = [56, 224, 138], CYANL = [130, 195, 255], TELL = [150, 190, 235];

  function drawLights() {
    const t = S.time || 0;
    const flick = 0.82 + Math.sin(t * 7.3) * 0.06 + Math.sin(t * 19) * 0.04;
    const lights = [
      [340, 279, 128, WARM, 0.34], [340, 421, 128, WARM, 0.34], [340, 563, 128, WARM, 0.34],
      [404, 132, 112, WARM, 0.26], [686, 206, 150, WARM, 0.34],
      [700, 100, 132, GREENL, 0.26 * flick],
      [1026, 320, 96, TELL, 0.20 + Math.sin(t * 3.1) * 0.05],
      [905, 120, 74, [210, 230, 240], 0.2], [1100, 130, 82, WARM, 0.2],
      [882, 468, 92, WARM, 0.2],
      [556, 760, 250, WARM, 0.26],
      [1240, 1022, 130, CYANL, 0.14],
      [300, 1024, 150, WARM, 0.10], [1000, 1024, 150, WARM, 0.10],
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lx, ly, r, col, a] of lights) {
      const g = makeGlow(col[0], col[1], col[2]);
      ctx.globalAlpha = a;
      ctx.drawImage(g, lx - r, ly - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawBarberPole(x, y) {
    // klasyczny słupek: korpus i wirujące pasy
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 1, y + 26, 12, 4);
    ctx.fillStyle = '#12161b'; roundRect(x, y, 10, 30, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(x + 1.5, y + 3, 7, 24, 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); roundRect(x + 1.5, y + 3, 7, 24, 2); ctx.clip();
    const off = ((S.time || 0) * 26) % 16;
    for (let i = -2; i < 6; i++) {
      const yy = y + 2 + i * 8 + off * 0.5;
      ctx.fillStyle = 'rgba(201,72,59,0.95)';
      ctx.beginPath(); ctx.moveTo(x + 1.5, yy); ctx.lineTo(x + 8.5, yy - 4); ctx.lineTo(x + 8.5, yy + 1); ctx.lineTo(x + 1.5, yy + 5); ctx.fill();
      ctx.fillStyle = 'rgba(30,70,120,0.9)';
      ctx.beginPath(); ctx.moveTo(x + 1.5, yy + 5); ctx.lineTo(x + 8.5, yy + 1); ctx.lineTo(x + 8.5, yy + 6); ctx.lineTo(x + 1.5, yy + 10); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.fillRect(x - 1, y - 2, 12, 3);
    ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.fillRect(x - 1, y + 29, 12, 3);
    ctx.fillStyle = 'rgba(255,214,150,0.10)';
    ctx.beginPath(); ctx.arc(x + 5, y + 15, 20, 0, 7); ctx.fill();
  }

  function drawBarberPoles() {
    drawBarberPole(384, 200);
    drawBarberPole(384, 342);
    drawBarberPole(384, 484);
  }

  // ---------- DESZCZ ----------
  const rain = [];
  function initRain() {
    for (let i = 0; i < 150; i++) rain.push({ x: Math.random() * W, y: Math.random() * 400, v: 340 + Math.random() * 240, l: 6 + Math.random() * 9 });
  }
  function drawRain(dt) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 714, W, H - 714); ctx.clip();
    ctx.strokeStyle = 'rgba(170,205,235,0.22)'; ctx.lineWidth = 1.1;
    for (const d of rain) {
      d.y += d.v * dt;
      d.x -= d.v * 0.28 * dt;
      if (d.y > H + 20 || d.x < -20) { d.y = -20 - Math.random() * 60; d.x = Math.random() * (W + 200); }
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.28, d.y - d.l); ctx.stroke();
    }
    // rozbryzgi na chodniku i jezdni
    for (let i = 0; i < 26; i++) {
      const t = (S.time || 0) * 2 + i;
      const x = (i * 137 + Math.sin(t) * 30) % W;
      const y = 720 + ((i * 79) % 240);
      const a = (Math.sin(t * 3 + i) + 1) * 0.5;
      ctx.strokeStyle = `rgba(190,220,245,${0.10 * a})`;
      ctx.beginPath(); ctx.ellipse(x, y, 3 + a * 4, 1.2 + a * 1.6, 0, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- RUCH ULICZNY ----------
  const traffic = [];
  function initTraffic() {
    traffic.push({ x: -260, y: 852, dir: 1, sp: 190, col: '#7a231c' });
    traffic.push({ x: W + 240, y: 944, dir: -1, sp: 160, col: '#1f3350' });
  }
  function updateTraffic(dt) {
    for (const c of traffic) {
      c.x += c.dir * c.sp * dt;
      if (c.dir > 0 && c.x > W + 320) { c.x = -320; c.y = Math.random() < 0.5 ? 852 : 944; }
      if (c.dir < 0 && c.x < -320) { c.x = W + 320; c.y = Math.random() < 0.5 ? 880 : 940; }
    }
  }
  function drawTraffic() {
    for (const c of traffic) {
      const w = 150, h = 66;
      // poświata reflektorów
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = makeGlow(255, 236, 190);
      ctx.globalAlpha = 0.30;
      const hx = c.dir > 0 ? c.x + w : c.x;
      ctx.drawImage(g, hx - 90 + c.dir * 60, c.y + h / 2 - 60, 180, 120);
      ctx.restore();
      // cień
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      roundRect(c.x + 4, c.y + 8, w, h - 4, 14); ctx.fill();
      // karoseria
      const bg = ctx.createLinearGradient(0, c.y, 0, c.y + h);
      bg.addColorStop(0, c.col); bg.addColorStop(0.55, c.col); bg.addColorStop(1, 'rgba(0,0,0,0.4)');
      ctx.fillStyle = bg; roundRect(c.x, c.y, w, h - 2, 13); ctx.fill();
      // dach i szyby
      ctx.fillStyle = 'rgba(24,34,44,0.92)'; roundRect(c.x + 40, c.y + 8, 66, h - 18, 8); ctx.fill();
      ctx.fillStyle = 'rgba(120,165,200,0.35)'; roundRect(c.x + 44, c.y + 11, 58, h - 24, 6); ctx.fill();
      // reflektory i stop
      ctx.fillStyle = 'rgba(255,244,206,0.95)';
      roundRect(c.dir > 0 ? c.x + w - 14 : c.x + 2, c.y + 6, 12, 9, 3); ctx.fill();
      roundRect(c.dir > 0 ? c.x + w - 14 : c.x + 2, c.y + h - 16, 12, 9, 3); ctx.fill();
      ctx.fillStyle = 'rgba(220,70,50,0.95)';
      roundRect(c.dir > 0 ? c.x + 2 : c.x + w - 14, c.y + 6, 12, 9, 3); ctx.fill();
      roundRect(c.dir > 0 ? c.x + 2 : c.x + w - 14, c.y + h - 16, 12, 9, 3); ctx.fill();
      // koła
      ctx.fillStyle = '#0a0d11';
      for (const ox of [26, w - 52]) {
        roundRect(c.x + ox, c.y - 4, 30, 8, 4); ctx.fill();
        roundRect(c.x + ox, c.y + h - 6, 30, 8, 4); ctx.fill();
      }
      // odblask na mokrej jezdni
      ctx.fillStyle = 'rgba(255,220,160,0.06)';
      ctx.beginPath(); ctx.ellipse(c.x + w / 2, c.y + h + 12, w * 0.45, 14, 0, 0, 7); ctx.fill();
    }
  }

  function drawFurn(f) {
    const { x, y, w, h } = f;
    const cx = x + w / 2, cy = y + h / 2;
    switch (f.t) {
      case 'curtain': {
        // ciężka tkanina w fałdach, mosiężna szyna nad wejściem
        ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fillRect(x - 1, y + h - 1, w + 2, 3);
        const cg = ctx.createLinearGradient(x, y, x, y + h);
        cg.addColorStop(0, '#3f4a3f'); cg.addColorStop(0.5, '#55624f'); cg.addColorStop(1, '#333c33');
        ctx.fillStyle = cg; ctx.fillRect(x, y, w, h);
        for (let fx = 0; fx < w; fx += 9) {
          ctx.fillStyle = 'rgba(0,0,0,0.26)';
          ctx.fillRect(x + fx, y, 3, h);
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(x + fx + 4, y, 2, h);
        }
        ctx.fillStyle = 'rgba(217,173,74,0.8)';
        ctx.fillRect(x - 1, y - 3, w + 2, 3);
        ctx.fillStyle = 'rgba(217,173,74,0.9)';
        ctx.beginPath(); ctx.arc(x - 1, y - 2, 2, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(x + w + 1, y - 2, 2, 0, 7); ctx.fill();
        break;
      }
      case 'sign': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + 2, y + 2, w, h);
        ctx.fillStyle = 'rgba(18,22,18,0.9)'; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.strokeStyle = 'rgba(217,173,74,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
        ctx.fillStyle = 'rgba(230,236,226,0.8)';
        ctx.font = '700 8px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(f.text || '', cx, cy + 0.5);
        break;
      }
      case 'mirror': {
        // mosiężna rama, tafla z odbiciem i rząd żarówek
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 4, y - 4, w + 10, h + 8);
        ctx.fillStyle = '#0a0b0d'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        ctx.strokeStyle = 'rgba(217,173,74,0.6)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
        const g = ctx.createLinearGradient(x, y, x + w + 6, y + h);
        g.addColorStop(0, '#adc0d2'); g.addColorStop(0.35, '#7d94a9');
        g.addColorStop(0.62, '#cbdeec'); g.addColorStop(1, '#5f768c');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,238,198,0.22)';
        ctx.beginPath(); ctx.moveTo(x, y + h * 0.18); ctx.lineTo(x + w, y + h * 0.04); ctx.lineTo(x + w, y + h * 0.28); ctx.fill();
        // żarówki
        for (let i = 10; i < h - 6; i += 20) {
          ctx.fillStyle = 'rgba(255,226,160,0.14)';
          ctx.beginPath(); ctx.arc(x + w + 6, y + i, 8, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,236,190,0.95)';
          ctx.beginPath(); ctx.arc(x + w + 6, y + i, 2, 0, 7); ctx.fill();
        }
        // półka pod lustrem
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + w, y + h - 20, 20, 6);
        ctx.fillStyle = '#2a1f16'; ctx.fillRect(x + w, y + h - 22, 20, 5);
        ctx.fillStyle = 'rgba(217,173,74,0.5)'; ctx.fillRect(x + w, y + h - 17, 20, 1);
        break;
      }
      case 'washbar': {
        // miętowa szafa z umywalkami, blat z konglomeratu
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 3, y - 3, w + 8, h + 8);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#b6e0cf'); g.addColorStop(0.5, '#8cc7b2'); g.addColorStop(1, '#5c9884');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        for (let i = 0; i < 4; i++) {
          const dx = x + 8 + i * ((w - 16) / 4);
          ctx.strokeStyle = 'rgba(20,44,38,0.5)'; ctx.lineWidth = 1.5;
          ctx.strokeRect(dx, y + 18, (w - 16) / 4 - 10, h - 26);
          ctx.fillStyle = 'rgba(217,173,74,0.85)'; ctx.fillRect(dx + 4, y + 24, 14, 2);
        }
        ctx.fillStyle = '#e3e9e3'; ctx.fillRect(x, y, w, 13);
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x, y, w, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + 11, w, 2);
        break;
      }
      case 'basin': {
        // ceramiczna umywalka w blacie
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(x, y, w, h, 9); ctx.fill();
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#fbfdfb'); g.addColorStop(1, '#c8d3cd');
        ctx.fillStyle = g; roundRect(x + 2, y + 2, w - 4, h - 4, 8); ctx.fill();
        ctx.fillStyle = 'rgba(120,150,140,0.35)'; roundRect(x + 9, y + 7, w - 18, h - 14, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; roundRect(x + 11, y + 9, w - 22, 3, 2); ctx.fill();
        // bateria
        ctx.fillStyle = '#b9c4cf'; ctx.beginPath(); ctx.arc(cx, y + 4, 3.2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx - 1, y + 3, 1.2, 0, 7); ctx.fill();
        break;
      }
      case 'chair': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.beginPath(); ctx.ellipse(cx + 3, cy + 9, w * 0.52, h * 0.44, 0, 0, 7); ctx.fill();
        // gwiazda podstawy
        ctx.strokeStyle = '#8f9aa6'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.45;
          ctx.beginPath(); ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * w * 0.4, cy + Math.sin(a) * h * 0.4); ctx.stroke();
        }
        // siedzisko i oparcie
        ctx.fillStyle = '#0d0f13'; roundRect(x + 6, y + 12, w - 16, h - 26, 13); ctx.fill();
        ctx.fillStyle = '#1e222a'; roundRect(x + 11, y + 16, w - 26, h - 34, 11); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; roundRect(x + 14, y + 19, w - 32, 8, 5); ctx.fill();
        ctx.fillStyle = '#0b0d10'; roundRect(x + w - 25, y + 3, 23, h - 14, 9); ctx.fill();
        ctx.fillStyle = '#282c34'; roundRect(x + w - 22, y + 7, 17, h - 22, 7); ctx.fill();
        // chromowane ramiona
        ctx.fillStyle = '#c7d1dc';
        ctx.fillRect(x + 6, y + 7, w - 30, 3);
        ctx.fillRect(x + 6, y + h - 9, w - 30, 3);
        // zagłówek
        ctx.fillStyle = '#12151a'; roundRect(cx - 10, y - 3, 20, 13, 5); ctx.fill();
        // biała peleryna na oparciu
        ctx.fillStyle = 'rgba(238,236,228,0.13)'; roundRect(x + w - 27, y + 12, 24, h - 28, 6); ctx.fill();
        break;
      }
      case 'trolley': {
        // metalowy wózek z narzędziami
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 1, y + 2, w + 1, h + 1);
        ctx.fillStyle = '#2b3038'; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.fillStyle = '#414852'; roundRect(x + 2, y + 2, w - 4, h - 10, 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, w - 6, 2);
        ctx.fillStyle = C.gold;
        ctx.fillRect(x + 4, y + 5, 4, 8);
        ctx.fillStyle = '#d8dee6';
        ctx.fillRect(x + 11, y + 4, 3, 11);
        ctx.fillRect(x + 17, y + 7, 4, 8);
        break;
      }
      case 'shelf': {
        // ciemne drewno, mosiężne narożniki, butelki
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 1, y - 1, w + 3, h + 3);
        ctx.fillStyle = '#221a13'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(217,173,74,0.35)'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
        const bottles = ['#d9ad4a', '#8cc7b2', '#e6e1d5', '#b5563f', '#5f7f9c'];
        for (let i = 0; i < Math.floor(h / 20); i++) {
          ctx.fillStyle = bottles[i % bottles.length];
          ctx.fillRect(x + 5, y + 7 + i * 20, w - 10, 9);
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.fillRect(x + 6, y + 7 + i * 20, w - 12, 2);
        }
        break;
      }
      case 'hook': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = C.gold; ctx.fillRect(x + 2, y, w - 4, 3);
        ctx.fillStyle = 'rgba(230,236,244,0.55)';
        ctx.beginPath(); ctx.arc(x + w / 2, y + 9, 6, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(230,236,244,0.3)';
        ctx.fillRect(x + 2, y + 12, w - 4, h - 14);
        break;
      }
      case 'wallamp': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,214,150,0.18)';
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,232,180,0.95)';
        ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(217,173,74,0.8)';
        ctx.fillRect(x, y - 1, w, 2);
        break;
      }
      case 'mat': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#1b1f24'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.4)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
        ctx.save(); ctx.globalAlpha = 0.16; drawImg('mark', cx - 18, cy - 18, 36, 36); ctx.restore();
        break;
      }
      case 'desk': {
        // orzechowa lada z mosiężną krawędzią i logo
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 3, y + 4, w + 8, h + 4);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#4a3322'); g.addColorStop(0.5, '#3a2718'); g.addColorStop(1, '#241810');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,214,160,0.06)';
        for (let i = 0; i < w; i += 22) ctx.fillRect(x + i, y, 1, h);
        ctx.fillStyle = 'rgba(205,199,188,0.75)'; ctx.fillRect(x, y, w, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x, y + 1, w, 1);
        ctx.fillStyle = 'rgba(217,173,74,0.55)'; ctx.fillRect(x, y + 5, w, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y + h - 6, w, 6);
        ctx.save(); ctx.globalAlpha = 0.5; drawImg('white', x + w / 2 - 46, y + h - 20, 92, 18); ctx.restore();
        break;
      }
      case 'monitor': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y + 2, w, h + 2);
        ctx.fillStyle = '#0a0d12'; roundRect(x, y, w, h - 4, 3); ctx.fill();
        ctx.fillStyle = 'rgba(56,224,138,0.5)'; ctx.fillRect(x + 3, y + 3, w - 6, h - 10);
        ctx.fillStyle = 'rgba(10,16,14,0.7)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 6, y + 6 + i * 5, w - 12 - i * 6, 2);
        ctx.fillStyle = '#2b3038'; ctx.fillRect(cx - 5, y + h - 4, 10, 4);
        break;
      }
      case 'pos': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y + 2, w, h + 2);
        ctx.fillStyle = '#1b2027'; roundRect(x, y, w, h, 4); ctx.fill();
        ctx.fillStyle = 'rgba(140,199,178,0.55)'; ctx.fillRect(x + 3, y + 3, w - 6, h - 14);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 5, y + 5 + i * 4, w - 10, 2);
        ctx.fillStyle = '#2b3038'; ctx.fillRect(x + 4, y + h - 6, w - 8, 5);
        break;
      }
      case 'bell': {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(cx, cy + 3, 7, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 9);
        g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#b3822a');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, 6, Math.PI, 0); ctx.fill();
        ctx.fillRect(x + 2, cy, w - 4, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx - 2, cy - 3, 1.6, 0, 7); ctx.fill();
        break;
      }
      case 'neon': {
        // podświetlany szyld z logo
        ctx.fillStyle = 'rgba(56,224,138,0.12)'; roundRect(x - 8, y - 6, w + 16, h + 12, 4); ctx.fill();
        ctx.fillStyle = '#0a1410'; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.strokeStyle = 'rgba(56,224,138,0.75)'; ctx.lineWidth = 1.5; roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 3); ctx.stroke();
        if (!drawImg('green', x + 6, y + 4, h * 1.05, h - 8)) {
          ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 16, cy, 6, 0, 7); ctx.fill();
        }
        ctx.fillStyle = 'rgba(170,255,214,0.95)'; ctx.font = '700 11px Archivo, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('SHAMROCK', x + h * 1.15 + 2, cy + 1);
        break;
      }
      case 'poster': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#12161c'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        ctx.save(); ctx.globalAlpha = 0.5;
        if (w > h) drawImg('green', x + 4, y + h / 2 - (w - 8) * 0.26, w - 8, (w - 8) * 0.52);
        else drawImg('mark', cx - 7, y + 4, 14, 14);
        ctx.restore();
        ctx.fillStyle = 'rgba(240,231,211,0.4)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 4, y + h - 8 - i * 4, w - 8 - i * 3, 1);
        break;
      }
      case 'bench': {
        const horizontal = w > h;
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 1, y + 2, w + 2, h + 2);
        ctx.fillStyle = '#0e1014'; roundRect(x, y, w, h, 5); ctx.fill();
        ctx.fillStyle = '#1c1f26'; roundRect(x + 3, y + 3, w - 6, h - 6, 4); ctx.fill();
        // przeszycia kapitonowe
        ctx.strokeStyle = 'rgba(217,173,74,0.35)'; ctx.lineWidth = 1;
        if (horizontal) {
          for (let i = 10; i < w - 6; i += 22) { ctx.beginPath(); ctx.moveTo(x + i, y + 4); ctx.lineTo(x + i, y + h - 4); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(x + 3, cy); ctx.lineTo(x + w - 3, cy); ctx.stroke();
        } else {
          for (let i = 10; i < h - 6; i += 22) { ctx.beginPath(); ctx.moveTo(x + 4, y + i); ctx.lineTo(x + w - 4, y + i); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx, y + 3); ctx.lineTo(cx, y + h - 3); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; roundRect(x + 5, y + 5, w - 10, 5, 3); ctx.fill();
        break;
      }
      case 'sofa': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 1, y + 4, w + 2, h + 2);
        ctx.fillStyle = '#0d0f13'; roundRect(x, y, w, h, 9); ctx.fill();
        // oparcie przy ścianie (góra)
        ctx.fillStyle = '#191c22'; roundRect(x + 2, y + 2, w - 4, 20, 7); ctx.fill();
        // siedziska
        for (let i = 0; i < 3; i++) {
          const sw = (w - 10) / 3;
          ctx.fillStyle = i % 2 ? '#1d2027' : '#22262e';
          roundRect(x + 4 + i * sw, y + 22, sw - 2, h - 28, 6); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.05)'; roundRect(x + 8 + i * sw, y + 26, sw - 12, 7, 4); ctx.fill();
        }
        // podłokietniki
        ctx.fillStyle = '#101318';
        roundRect(x - 1, y + 14, 8, h - 18, 4); ctx.fill();
        roundRect(x + w - 7, y + 14, 8, h - 18, 4); ctx.fill();
        // złota lamówka
        ctx.strokeStyle = 'rgba(217,173,74,0.4)'; ctx.lineWidth = 1.5;
        roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 9); ctx.stroke();
        // poduszka
        ctx.fillStyle = 'rgba(56,120,92,0.55)'; roundRect(x + w - 40, y + 26, 30, 22, 5); ctx.fill();
        break;
      }
      case 'rug': {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2b2f36'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.45)'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
        ctx.strokeStyle = 'rgba(217,173,74,0.18)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
        break;
      }
      case 'tv': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#0a0c10'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(90,150,190,0.45)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.beginPath(); ctx.moveTo(x + 6, y + h - 3); ctx.lineTo(x + 24, y + 2); ctx.lineTo(x + 34, y + 2); ctx.lineTo(x + 16, y + h - 3); ctx.fill();
        break;
      }
      case 'plant': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 4, w * 0.45, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b2f36'; ctx.beginPath(); ctx.arc(cx, cy, w * 0.34, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(217,173,74,0.4)'; ctx.beginPath(); ctx.arc(cx, cy, w * 0.34, 0, 7); ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + 0.7, r = w * (0.3 + (i % 3) * 0.12);
          ctx.fillStyle = i % 2 ? '#2f7a55' : '#3d9b6b';
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, 5, 3.2, a, 0, 7); ctx.fill();
        }
        break;
      }
      case 'rack': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2a1f16'; ctx.fillRect(x + 2, y, w - 4, h);
        ctx.fillStyle = 'rgba(217,173,74,0.5)'; ctx.fillRect(x + 2, y, w - 4, 2);
        const coats = ['#243b57', '#3a2a44', '#3f5136'];
        for (let i = 0; i < Math.floor(h / 30); i++) {
          ctx.fillStyle = coats[i % coats.length];
          roundRect(x - 1, y + 8 + i * 30, w + 2, 22, 3); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y + 12 + i * 30, w - 2, 3);
        }
        break;
      }
      case 'stairs': {
        // schody na piętro: czarne stopnie z mosiężną krawędzią
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
        const steps = 6;
        for (let i = 0; i < steps; i++) {
          const sy = y + (i * h) / steps, sh = h / steps;
          ctx.fillStyle = i % 2 ? '#1a1e24' : '#15181d';
          ctx.fillRect(x, sy, w, sh);
          ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, sy, w, 1);
          ctx.fillStyle = 'rgba(217,173,74,0.65)'; ctx.fillRect(x, sy + sh - 1.5, w, 1.5);
        }
        // balustrada szklana
        ctx.fillStyle = 'rgba(170,205,230,0.12)'; ctx.fillRect(x + w - 5, y, 5, h);
        ctx.fillStyle = 'rgba(217,173,74,0.85)'; ctx.fillRect(x + w - 2, y, 2, h);
        // strzałka
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.beginPath(); ctx.moveTo(cx, y + 12); ctx.lineTo(cx - 12, y + 34); ctx.lineTo(cx + 12, y + 34); ctx.fill();
        break;
      }
      case 'toilet': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        // spłuczka przy ścianie
        ctx.fillStyle = '#dfe6e6'; roundRect(x + 2, y, w - 4, 18, 3); ctx.fill();
        ctx.fillStyle = '#b9c4c4'; ctx.fillRect(x + 8, y + 4, w - 16, 3);
        // miska
        const g = ctx.createLinearGradient(x, y + 18, x, y + h);
        g.addColorStop(0, '#f6faf9'); g.addColorStop(1, '#c3cecd');
        ctx.fillStyle = g; roundRect(x + 6, y + 18, w - 12, h - 20, 10); ctx.fill();
        ctx.fillStyle = 'rgba(140,165,165,0.5)'; roundRect(x + 11, y + 26, w - 22, h - 34, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; roundRect(x + 8, y + 20, w - 16, 3, 2); ctx.fill();
        break;
      }
      case 'sink': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#f2f7f6'; roundRect(x, y + 4, w, h - 4, 6); ctx.fill();
        ctx.fillStyle = 'rgba(140,165,165,0.45)'; roundRect(x + 6, y + 9, w - 12, h - 14, 4); ctx.fill();
        ctx.fillStyle = '#b9c4cf'; ctx.fillRect(cx - 2, y, 4, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(cx - 8, y + 2, 16, 2);
        break;
      }
      case 'lockers': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w, h + 2);
        const n = 3;
        for (let i = 0; i < n; i++) {
          const lw = w / n;
          ctx.fillStyle = i % 2 ? '#3a4048' : '#434a53';
          ctx.fillRect(x + i * lw, y, lw - 2, h);
          ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + i * lw, y, lw - 2, 2);
          ctx.fillStyle = 'rgba(20,24,28,0.6)';
          for (let v = 0; v < 3; v++) ctx.fillRect(x + i * lw + 5, y + 6 + v * 5, lw - 12, 2);
          ctx.fillStyle = C.gold; ctx.fillRect(x + i * lw + lw - 9, y + h / 2 - 3, 3, 7);
        }
        break;
      }
      case 'fridge': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w + 2, h + 2);
        const g = ctx.createLinearGradient(x, y, x + w, y);
        g.addColorStop(0, '#cfd6da'); g.addColorStop(0.5, '#eef2f4'); g.addColorStop(1, '#b9c2c8');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + h * 0.42, w, 2);
        ctx.fillStyle = '#8e979e'; ctx.fillRect(x + w - 8, y + 6, 3, 12);
        ctx.fillStyle = '#8e979e'; ctx.fillRect(x + w - 8, y + h * 0.42 + 6, 3, 12);
        break;
      }
      case 'table': {
        if (w <= 30) {
          // stołek
          ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx, cy + 2, w / 2, 0, 7); ctx.fill();
          ctx.fillStyle = '#2a1f16'; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(217,173,74,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 7); ctx.stroke();
          break;
        }
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 4, w, h);
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#4a3322'); g.addColorStop(0.5, '#3b2819'); g.addColorStop(1, '#2a1c11');
        ctx.fillStyle = g; roundRect(x, y, w, h, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.06)';
        for (let i = 10; i < w - 8; i += 20) ctx.fillRect(x + i, y + 4, 1, h - 8);
        ctx.strokeStyle = 'rgba(217,173,74,0.35)'; ctx.lineWidth = 1; roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 4); ctx.stroke();
        // kubki
        ctx.fillStyle = 'rgba(240,238,232,0.75)';
        ctx.beginPath(); ctx.arc(x + 20, y + 18, 5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(90,70,50,0.8)';
        ctx.beginPath(); ctx.arc(x + 20, y + 18, 3.4, 0, 7); ctx.fill();
        break;
      }
      case 'kettle': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx, cy + 2, w / 2, 0, 7); ctx.fill();
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#dfe6ea'); g.addColorStop(0.5, '#9aa6ae'); g.addColorStop(1, '#c9d4da');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(30,36,42,0.7)'; ctx.fillRect(cx - 5, cy - 2, 10, 4);
        ctx.fillStyle = 'rgba(56,224,138,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, 7); ctx.fill();
        break;
      }
      case 'lamp': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 4, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,150,0.16)';
        ctx.beginPath(); ctx.arc(cx, cy, 40, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b3038'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,190,0.95)'; ctx.beginPath(); ctx.arc(cx, cy, w / 3, 0, 7); ctx.fill();
        break;
      }
      case 'bin': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 3, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b3038'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(10,12,16,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, w / 4, 0, 7); ctx.fill();
        break;
      }
      case 'hydrant': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 3, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#b53b30'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(cx - 2, cy - 2, w / 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#8f2c24'; ctx.fillRect(cx - 2, y - 2, 4, h + 4);
        break;
      }
      case 'car': {
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(x + 2, y + 6, w, h, 14); ctx.fill();
        const body = ['#8f2c24', '#2c4a6e', '#2f4a3a', '#4a3f52'][(Math.abs(x) / 2 | 0) % 4];
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, body); g.addColorStop(0.5, body); g.addColorStop(1, 'rgba(0,0,0,0.35)');
        ctx.fillStyle = g; roundRect(x, y, w, h - 4, 14); ctx.fill();
        // dach i szyby
        ctx.fillStyle = 'rgba(150,190,215,0.45)'; roundRect(x + w * 0.28, y + 8, w * 0.44, h - 20, 7); ctx.fill();
        ctx.fillStyle = 'rgba(20,28,36,0.9)';
        ctx.fillRect(x + w * 0.5 - 1.5, y + 8, 3, h - 20);
        // światła
        ctx.fillStyle = 'rgba(255,235,180,0.9)';
        roundRect(x + 2, y + 6, 12, 8, 3); ctx.fill();
        roundRect(x + w - 14, y + 6, 12, 8, 3); ctx.fill();
        ctx.fillStyle = 'rgba(220,80,60,0.9)';
        roundRect(x + 2, y + h - 18, 12, 8, 3); ctx.fill();
        roundRect(x + w - 14, y + h - 18, 12, 8, 3); ctx.fill();
        // koła
        ctx.fillStyle = '#0d1014';
        roundRect(x + w * 0.18, y - 3, 26, 7, 3); ctx.fill();
        roundRect(x + w * 0.68, y - 3, 26, 7, 3); ctx.fill();
        roundRect(x + w * 0.18, y + h - 8, 26, 7, 3); ctx.fill();
        roundRect(x + w * 0.68, y + h - 8, 26, 7, 3); ctx.fill();
        break;
      }
      default:
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCharacter(e, opts = {}) {
    const s = (opts.scale || 1) * 1.22;
    const wal = e.walk || 0;
    const moving = Math.abs(wal - (e._wal || wal)) >= 0 || true;
    e._wal = wal;
    const swing = Math.sin(wal) * 1.9;
    const bob = Math.abs(Math.sin(wal)) * 0.9;
    const coat = e.coat || '#2b3646';
    const skin = C.skin[e.skin || 0];
    const hair = e.hat ? '#1d1a17' : (e.hair || '#241c15');
    const seated = !!opts.seated;
    ctx.save();
    ctx.translate(e.x, e.y + (seated ? 0 : bob));
    if (e.face !== undefined && Math.abs(Math.cos(e.face || 0)) > 0.75) ctx.scale(Math.cos(e.face) > 0 ? 1 : -1, 1);

    // cień kontaktowy
    const shgrad = ctx.createRadialGradient(0, 9 * s, 1, 0, 9 * s, 13 * s);
    shgrad.addColorStop(0, 'rgba(0,0,0,0.55)');
    shgrad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
    shgrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shgrad;
    ctx.beginPath(); ctx.ellipse(0, 9 * s, 13 * s, 5.6 * s, 0, 0, 7); ctx.fill();

    // nogi i buty (chodzenie)
    if (!seated) {
      for (const side of [-1, 1]) {
        const sw = swing * side;
        ctx.save();
        ctx.translate(side * 3.6 * s, 2 * s);
        ctx.rotate(sw * 0.045);
        ctx.fillStyle = '#1b2029';
        roundRect(-2.2 * s, 0, 4.4 * s, 8.4 * s, 1.6 * s); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        roundRect(-2.2 * s, 0, 1.3 * s, 8.4 * s, 0.6 * s); ctx.fill();
        // but
        ctx.fillStyle = '#0d1015';
        roundRect(-2.6 * s, 7.4 * s, 5.8 * s, 3.2 * s, 1.6 * s); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fillRect(-2.2 * s, 7.8 * s, 2 * s, 0.8 * s);
        ctx.restore();
      }
    }

    // tors: marynarka/koszula z cieniowaniem
    const g = ctx.createLinearGradient(-8 * s, -7 * s, 8 * s, 6 * s);
    g.addColorStop(0, 'rgba(255,255,255,0.16)');
    g.addColorStop(0.28, coat);
    g.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = coat;
    roundRect(-7.4 * s, -6.4 * s, 14.8 * s, 12.6 * s, 4.4 * s); ctx.fill();
    ctx.fillStyle = g;
    roundRect(-7.4 * s, -6.4 * s, 14.8 * s, 12.6 * s, 4.4 * s); ctx.fill();
    // zamek / guziki
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 1 * s;
    ctx.beginPath(); ctx.moveTo(0, -4.6 * s); ctx.lineTo(0, 5.4 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-1.4 * s, (-2.2 + i * 2.4) * s, 0.7 * s, 0, 7); ctx.fill(); }
    // pasek
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    roundRect(-7.2 * s, 2.6 * s, 14.4 * s, 2.2 * s, 1 * s); ctx.fill();
    ctx.fillStyle = 'rgba(217,173,74,0.5)';
    ctx.fillRect(-1.2 * s, 2.6 * s, 2.4 * s, 2.2 * s);

    // fartuch / rola
    if (e.role === 'barber') {
      ctx.fillStyle = e.apron || 'rgba(240,240,235,0.88)';
      roundRect(-5.8 * s, -5 * s, 11.6 * s, 11.8 * s, 2.2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      roundRect(-5 * s, -4.4 * s, 10 * s, 4 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(-1 * s, -5 * s, 2 * s, 11.8 * s);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(-3.6 * s, -6.6 * s, 1.2 * s, 2.2 * s);
      ctx.fillRect(2.4 * s, -6.6 * s, 1.2 * s, 2.2 * s);
      ctx.fillStyle = 'rgba(217,173,74,0.95)';
      ctx.beginPath(); ctx.arc(3.8 * s, -3.2 * s, 1.2 * s, 0, 7); ctx.fill();
      // kieszeń na grzebienie
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 0.9 * s;
      roundRect(-5.4 * s, 0.4 * s, 2.6 * s, 3.2 * s, 0.8 * s); ctx.stroke();
    }
    if (e.role === 'angry') {
      ctx.fillStyle = 'rgba(232,228,216,0.92)';
      roundRect(-5.4 * s, -5 * s, 10.8 * s, 10.8 * s, 2.2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-0.9 * s, -5 * s, 1.8 * s, 10.8 * s);
      ctx.fillStyle = 'rgba(201,72,59,0.85)';
      ctx.fillRect(-2.8 * s, -3.4 * s, 5.6 * s, 2.2 * s);
    }

    // ramiona z rękawami i dłońmi
    for (const side of [-1, 1]) {
      const sw = -swing * side * 0.9;
      ctx.save();
      ctx.translate(side * 7.2 * s, -3.4 * s);
      ctx.rotate(sw * 0.05);
      ctx.fillStyle = coat;
      roundRect(side < 0 ? -2.9 * s : -0.2 * s, -1.6 * s, 3.1 * s, 9.6 * s, 1.4 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      roundRect(side < 0 ? -2.9 * s : -0.2 * s, -1.6 * s, 1.2 * s, 9.6 * s, 0.6 * s); ctx.fill();
      // mankiet
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(side < 0 ? -2.9 * s : -0.2 * s, 6.4 * s, 3.1 * s, 1.2 * s);
      // dłoń
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(side * 1.3 * s, 8.4 * s, 2.1 * s, 0, 7); ctx.fill();
      ctx.restore();
    }

    // szyja i głowa
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(-2.2 * s, -8.4 * s, 4.4 * s, 2.6 * s);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -11.6 * s, 5.9 * s, 0, 7); ctx.fill();
    // uszy
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.arc(-5.6 * s, -11.4 * s, 1.5 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(5.6 * s, -11.4 * s, 1.5 * s, 0, 7); ctx.fill();
    // cień policzka
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    ctx.beginPath(); ctx.arc(1.6 * s, -10 * s, 2.6 * s, 0, 7); ctx.fill();
    // włosy
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(0, -13.2 * s, 5.8 * s, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
    ctx.beginPath(); ctx.arc(-4.2 * s, -12 * s, 2 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(4.2 * s, -12 * s, 2 * s, 0, 7); ctx.fill();
    if (e.hat) { ctx.fillStyle = '#1d1a17'; ctx.fillRect(-7.4 * s, -16.4 * s, 14.8 * s, 2.6 * s); }
    if (e.beard) {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0, -9.4 * s, 4.8 * s, 0.15, Math.PI - 0.15); ctx.fill();
    }
    // oczy
    ctx.fillStyle = 'rgba(20,24,30,0.85)';
    ctx.beginPath(); ctx.arc(-2.1 * s, -11.9 * s, 0.85 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(2.1 * s, -11.9 * s, 0.85 * s, 0, 7); ctx.fill();
    // nos
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.arc(0, -10.4 * s, 1.2 * s, 0, 7); ctx.fill();
    if (e.glasses) {
      ctx.strokeStyle = 'rgba(226,236,246,0.85)'; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.moveTo(-4.8 * s, -11.9 * s); ctx.lineTo(4.8 * s, -11.9 * s); ctx.stroke();
      roundRect(-4.6 * s, -13.2 * s, 3.3 * s, 2.6 * s, 1 * s); ctx.stroke();
      roundRect(1.3 * s, -13.2 * s, 3.3 * s, 2.6 * s, 1 * s); ctx.stroke();
    }
    if (e.role === 'barber') {
      ctx.strokeStyle = 'rgba(226,236,246,0.85)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
      const tw = Math.sin((S.time || 0) * 6) * 0.8;
      ctx.beginPath(); ctx.moveTo(9.4 * s, 2 * s); ctx.lineTo(15 * s, 6.4 * s + tw); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9.4 * s, 6.4 * s); ctx.lineTo(15 * s, 2 * s + tw); ctx.stroke();
      ctx.fillStyle = 'rgba(217,173,74,0.9)';
      ctx.beginPath(); ctx.arc(9.2 * s, 2 * s, 1.2 * s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(9.2 * s, 6.4 * s, 1.2 * s, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.moveTo(-3.6 * s, -6.8 * s); ctx.lineTo(0, -4.6 * s); ctx.lineTo(3.6 * s, -6.8 * s); ctx.closePath(); ctx.fill();
    }
    if (e.role === 'angry') {
      ctx.strokeStyle = '#c9483b'; ctx.lineWidth = 1.3 * s;
      ctx.beginPath(); ctx.moveTo(-4.4 * s, -13.6 * s); ctx.lineTo(-1.4 * s, -12.2 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4.4 * s, -13.6 * s); ctx.lineTo(1.4 * s, -12.2 * s); ctx.stroke();
      ctx.strokeStyle = 'rgba(201,72,59,0.55)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ax = (-4 + i * 4) * s + Math.sin((S.time || 0) * 7 + i) * 1.3 * s;
        ctx.beginPath();
        ctx.moveTo(ax, -18 * s);
        ctx.quadraticCurveTo(ax + 2 * s, -21.4 * s, ax + 4 * s, -18.6 * s);
        ctx.stroke();
      }
    }
    if (e.dog) {
      ctx.fillStyle = '#6b5a3c';
      ctx.beginPath(); ctx.ellipse(13 * s, 2 * s, 7 * s, 5 * s, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(19 * s, -3 * s, 4 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#221a12'; ctx.fillRect(18 * s, -3 * s, 2 * s, 2 * s);
    }
    if (opts.player) {
      ctx.strokeStyle = 'rgba(56,224,138,0.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 9 * s, 12 * s, 6 * s, 0, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHazard(h) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.spin);
    if (h.t === 'can') {
      ctx.fillStyle = '#b23a2c'; ctx.fillRect(-7, -5, 14, 10);
      ctx.fillStyle = '#dfe6ee'; ctx.fillRect(-2, -5, 3, 10);
    } else if (h.t === 'comb') {
      ctx.fillStyle = '#1b2029'; ctx.fillRect(-8, -3, 16, 6);
      ctx.fillStyle = '#2b303a'; for (let i = -8; i < 8; i += 3) ctx.fillRect(i, 3, 2, 4);
    } else {
      ctx.fillStyle = '#8a7a5c';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i) * 4, Math.sin(i * 2) * 3, 3.4, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }

  function drawBubble(e) {
    if (!e.bubble) return;
    const p = worldToScreen(e.x, e.y - 34);
    ctx.save();
    ctx.font = '600 12.5px Archivo, sans-serif';
    const words = e.bubble.text.split(' ');
    const lines = []; let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > 190) { if (line) lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 18;
    const bh = lines.length * 15 + 14;
    let bx = p.x - bw / 2, by = p.y - bh - 8;
    bx = clamp(bx, 8, viewW - bw - 8);
    by = Math.max(8, by);
    ctx.globalAlpha = clamp(e.bubble.t / 0.6, 0, 1);
    ctx.fillStyle = 'rgba(241,231,211,0.96)';
    roundRect(bx, by, bw, bh, 5); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x - 6, by + bh); ctx.lineTo(p.x, by + bh + 8); ctx.lineTo(p.x + 6, by + bh);
    ctx.fill();
    ctx.fillStyle = '#121820';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, bx + 9, by + 7 + i * 15));
    ctx.restore();
  }

  const COARSE = matchMedia('(pointer: coarse)').matches;
  function drawPrompt() {
    if (S.phase !== 'play') return;
    const z = interactZone();
    if (!z) return;
    const p = worldToScreen(z.x, z.y);
    ctx.save();
    ctx.font = '700 11px Archivo, sans-serif';
    const label = z.label;
    const w = ctx.measureText(label).width + 34;
    ctx.fillStyle = 'rgba(6,10,17,0.9)';
    roundRect(p.x - w / 2, p.y - 46, w, 22, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(56,224,138,0.8)'; ctx.lineWidth = 1.5;
    roundRect(p.x - w / 2, p.y - 46, w, 22, 3); ctx.stroke();
    ctx.fillStyle = C.green; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('[E]', p.x - w / 2 + 8, p.y - 35);
    ctx.fillStyle = '#eae3d2';
    ctx.fillText(label, p.x - w / 2 + 30, p.y - 35);
    ctx.restore();
  }


  // ---------- NAKŁADKA: noc, ziarno, linie, winieta ----------
  let postCanvas = null, postKey = '';
  function ensurePost(bx0, by0, bw, bh) {
    const key = Math.round(bx0) + ':' + Math.round(by0) + ':' + Math.round(bw) + ':' + Math.round(bh) + ':' + Math.round(viewW) + ':' + Math.round(viewH);
    if (postCanvas && key === postKey) return postCanvas;
    postKey = key;
    if (!postCanvas) postCanvas = document.createElement('canvas');
    const c = postCanvas;
    c.width = Math.max(1, Math.round(viewW)); c.height = Math.max(1, Math.round(viewH));
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    // zimna noc na zewnątrz budynku
    const ng = x.createLinearGradient(0, Math.max(0, by0), 0, Math.max(1, c.height));
    ng.addColorStop(0, 'rgba(12,22,42,0.30)');
    ng.addColorStop(0.55, 'rgba(10,18,36,0.38)');
    ng.addColorStop(1, 'rgba(6,12,28,0.52)');
    x.fillStyle = ng;
    x.beginPath();
    x.rect(-8, -8, c.width + 16, c.height + 16);
    x.rect(bx0, by0, bw, bh);
    x.fill('evenodd');
    // ciepłe, lekko przygaszone wnętrze
    const ig = x.createRadialGradient(bx0 + bw * 0.5, by0 + bh * 0.32, bh * 0.12, bx0 + bw * 0.5, by0 + bh * 0.52, bh * 0.95);
    ig.addColorStop(0, 'rgba(255,214,168,0.05)');
    ig.addColorStop(0.65, 'rgba(44,40,36,0.06)');
    ig.addColorStop(1, 'rgba(10,10,12,0.16)');
    x.fillStyle = ig;
    x.fillRect(bx0 - 2, by0 - 2, bw + 4, bh + 4);
    // ziarno
    const gc = document.createElement('canvas'); gc.width = gc.height = 128;
    const gx = gc.getContext('2d');
    const id = gx.createImageData(128, 128);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = 110 + Math.random() * 90;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 26;
    }
    gx.putImageData(id, 0, 0);
    x.fillStyle = x.createPattern(gc, 'repeat');
    x.fillRect(0, 0, c.width, c.height);
    // linie poziome
    x.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < c.height; y += 3) x.fillRect(0, y, c.width, 1);
    // winieta
    const vg = x.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.32, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.65, 'rgba(2,4,8,0.18)');
    vg.addColorStop(1, 'rgba(2,4,8,0.55)');
    x.fillStyle = vg; x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function render(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#05080d'; ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    const sh = shake > 0 ? shake : 0;
    ctx.translate(viewW / 2 + (Math.random() - 0.5) * sh, viewH / 2 + (Math.random() - 0.5) * sh);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    if (bgDirty || !bgCanvas) bakeWorld();
    ctx.drawImage(bgCanvas, 0, 0);

    // sortowanie po y
    const ents = [{ e: player, player: true }, ...npcs.map((n) => ({ e: n })), ...hazards.map((h) => ({ h }))];
    ents.sort((a, b) => (a.e ? a.e.y : a.h.y) - (b.e ? b.e.y : b.h.y));
    for (const it of ents) {
      if (it.h) drawHazard(it.h);
      else drawCharacter(it.e, { player: it.player, scale: it.e.small ? 0.86 : 1, seated: it.player && S.step === 'chair' });
    }

    // cząstki
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    ctx.globalAlpha = 1;

    // para i kurz
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      const k = m.life / m.max;
      ctx.globalAlpha = k * 0.75;
      ctx.fillStyle = m.c;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r * (1.5 - k * 0.5), 0, 7); ctx.fill();
    }
    ctx.restore();

    // nazwy nad postaciami
    ctx.font = '700 9px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    for (const n of npcs) {
      if (n.outside) continue;
      const d = dist(player.x, player.y, n.x, n.y);
      if (d > 210) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(n.name, n.x + 1, n.y - 21);
      ctx.fillStyle = n.role === 'barber' ? C.trim : n.role === 'angry' ? '#e0836f' : 'rgba(220,226,238,0.85)';
      ctx.fillText(n.name, n.x, n.y - 22);
    }
    drawRain(dt);
    ctx.restore();

    // jedna nakładka: noc, ziarno, linie, winieta
    const bx0 = (BUILD.x - cam.x) * cam.zoom + viewW / 2;
    const by0 = (BUILD.y - cam.y) * cam.zoom + viewH / 2;
    const bw = BUILD.w * cam.zoom, bh = BUILD.h * cam.zoom;
    ctx.drawImage(ensurePost(bx0, by0, bw, bh), 0, 0, viewW, viewH);

    // nakładki ekranowe
    for (const n of npcs) if (!n.outside) drawBubble(n);
    if (S.phase === 'play') drawPrompt();

    // winieta
    const g = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.35, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  }

  // ---------- 15. KONIEC GRY ----------
  function endGame(kind) {
    if (S.phase === 'end') return;
    S.phase = 'end';
    $('minigame').hidden = true;
    sfx(kind === 'win' ? 'good' : 'hit');
    const el = $('endScreen');
    const stats = $('endStats');
    const secs = Math.round(S.time);
    let title = '', kicker = '', sub = '';
    if (kind === 'win') {
      kicker = 'WIZYTA ZAKOŃCZONA';
      title = 'WYSZEDŁEŚ Z FRYZURĄ';
      sub = S.perfect >= 2
        ? 'Barber mówi, że to jego najlepsza praca od lat. Barber tak mówi każdemu.'
        : 'Fryzura jest. Nie każda musi być dziełem sztuki.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>${Math.round(S.patience)}/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>CIĘCIA</span><b>${S.snips}/3</b></div>`;
    } else if (kind === 'out') {
      kicker = 'KONIEC WIZYTY';
      title = 'NERWY PUŚCIŁY';
      sub = 'Wyszedłeś bez fryzury, ale z poczuciem, że masz rację. Numer siedem przepadł.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>0/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>FRYZURA</span><b>brak</b></div>`;
    } else {
      kicker = 'KONIEC WIZYTY';
      title = 'WYSZEDŁEŚ ZA WCZEŚNIE';
      sub = 'Barber nawet nie zdążył powiedzieć „tylko trochę”. Numer siedem zostaje w systemie na zawsze.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>${Math.round(S.patience)}/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>FRYZURA</span><b>brak</b></div>`;
    }
    $('endKicker').textContent = kicker;
    $('endTitle').textContent = title;
    $('endSub').textContent = sub;
    el.hidden = false;
  }

  // ---------- 16. START ----------
  function startGame() {
    $('titleScreen').hidden = true;
    $('endScreen').hidden = true;
    $('pauseOverlay').hidden = true;
    initAudio();
    if (audio && audio.ac.state === 'suspended') audio.ac.resume();
    resetWorld();
    lastT = 0; acc = 0;
  }

  function togglePause(force) {
    if (S.phase !== 'play' && S.phase !== 'chair') return;
    S.paused = force !== undefined ? force : !S.paused;
    $('pauseOverlay').hidden = !S.paused;
  }

  function bindUI() {
    $('startBtn').addEventListener('click', startGame);
    $('againBtn').addEventListener('click', () => { $('endScreen').hidden = true; startGame(); });
    $('resumeBtn').addEventListener('click', () => togglePause(false));
    $('pauseBtn').addEventListener('click', () => togglePause());
    $('floorBtn').addEventListener('click', () => { if (S.phase === 'play') nextFloorPreset(); });
    $('muteBtn').addEventListener('click', () => {
      S.muted = !S.muted;
      $('muteBtn').classList.toggle('off', S.muted);
      $('muteBtn').textContent = S.muted ? '×' : '♪';
      if (audio) audio.musicGain.gain.value = S.muted ? 0 : 0.055;
    });
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
      if (e.code === 'KeyF' && S.phase === 'play') nextFloorPreset();
    });
  }

  // ---------- 17. PĘTLA ----------
  function frame(t) {
    requestAnimationFrame(frame);
    if (!lastT) lastT = t;
    let dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.1) dt = 0.1;
    if (!S.paused) {
      if (S.phase === 'play' || S.step === 'chair') update(dt);
      updateCamera(dt);
    }
    render(dt);
  }

  function init() {
    resize();
    addEventListener('resize', resize);
    initInput();
    bindUI();
    cam.x = player.x; cam.y = player.y;
    $('stars').innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    updateHUD();
  initRain();
  initTraffic();
    requestAnimationFrame(frame);

    // hooki do testów
    window.__shamrock = {
      floorPreset: () => ({ index: FLOOR_PRESET, name: FLOOR_PRESETS[FLOOR_PRESET].name }),
      setFloorPreset,
      S, player, npcs, hazards: () => hazards,
      start: startGame,
      teleport: (x, y) => { player.x = x; player.y = y; },
      press: (code) => { just[code] = true; },
      state: () => ({ phase: S.phase, step: S.step, patience: S.patience, ticket: S.ticket, stories: S.stories, x: Math.round(player.x), y: Math.round(player.y) }),
      interact: () => { const z = interactZone(); if (z) doInteract(z); return z && z.kind; },
      forceCall: () => { callTimer = 99; },
      activeChair: () => activeChair,
      cam: () => ({ x: cam.x, y: cam.y, zoom: cam.zoom }),
      layout: () => ({ BUILD, ROOMS, WALLS, DOORS, STATIONS, FURN }),
      npc: (id) => { const n = npcs.find((q) => q.id === id); return n ? { x: n.x, y: n.y, role: n.role } : null; },
      chairPoint: (id) => { const f = FURN.find((f) => f.t === 'chair' && f.id === id); return f ? { x: f.x + f.w + 22, y: f.y + f.h / 2 + 14 } : null; },
      forceEnd: endGame,
      view: (zoom, x, y) => { cam.forced = true; cam.zoom = zoom; cam.x = x; cam.y = y; },
      follow: () => { cam.forced = false; },
    };
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
  init();
})();
