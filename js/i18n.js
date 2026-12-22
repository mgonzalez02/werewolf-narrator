/*
 * Site language: the EN / ES switch in the navigation bar, and the page text
 * for each language.
 *
 * Static page text is marked in the HTML with data-i18n="key" (sets the
 * element's HTML) or data-i18n-attr="attr:key;attr2:key2" (sets attributes).
 * English comes from the HTML itself, so I18N.en only needs the strings that
 * scripts build at runtime. Every other language needs every key.
 *
 * Scripts read the language with getSiteLang(), translate with t(key, vars),
 * and re-render on the "sitelangchange" event.
 */
const SITE_LANGS = {
  en: { label: "English", short: "EN", htmlLang: "en" },
  es: { label: "Español", short: "ES", htmlLang: "es" },
};

const SITE_LANG_KEY = "werewolf-narrator-lang";

const I18N = {
  en: {
    "team.village": "Village",
    "team.werewolf": "Werewolves",
    "team.neutral": "Neutral",
    "mode.classic": "Classic",
    "mode.onenight": "One Night",
    "badge.sleeps": "Sleeps all night",
    "badge.wakesFirst": "Wakes night 1",
    "badge.wakesEvery": "Wakes every night",
    "badge.wakesNight": "Wakes at night",
    "lang.switchLabel": "Language",
    "lang.name.en": "English",
    "lang.name.es": "Spanish",

    // Host setup (built by js/host.js)
    "setup.hintOneNight": "One Night uses {n} extra cards that stay face down in the center, so pick {n} more roles than you have players.",
    "setup.hintClassic": "Every role with a night action is called each night, even after it has been eliminated, so nobody can tell who is gone.",
    "setup.errNoWolf": "Add at least one Werewolf.",
    "setup.errPlayers": "You need at least 3 players.",
    "setup.warnMason": "Masons work best in pairs. Add a second Mason or remove it.",
    "setup.warnWolves": "The werewolves already equal or outnumber the village.",
    "setup.infoClassicSize": "Classic Werewolf plays best with 5 or more players.",
    "setup.errNights": "Set at least 1 night.",
    "setup.infoDeal": "Deal {cards} cards: one to each of the {players} players and {center} face down in the center.",
    "setup.cardsOneNight": "{cards} cards ({players} players + {center} center)",
    "setup.cardsClassic": "{cards} role cards",
    "setup.balance": "{village} village · {werewolf} werewolf team",
    "setup.balanceNeutral": " · {neutral} neutral",
    "setup.noRoles": "No roles selected yet.",
    "setup.remove": "Remove {role}",
    "setup.add": "Add {role}",
    "voice.unsupported": "Speech is not supported in this browser",
    "voice.default": "Browser default",
    "voice.groupBest": "Best quality",
    "voice.groupStandard": "Standard",
    "voice.groupBestOther": "Best quality, other languages",
    "voice.groupOther": "Other languages",
    "voice.online": "online",
    "voice.count": "{count} {language} voices on this device. ★ marks higher-quality voices.",
    "voice.none": 'No {language} voices found on this device. See "How do I get better voices?" below.',
    "voice.hintOnline": "Online voice: needs an internet connection during the game.",
    "voice.hintQuality": "High-quality voice installed on this device.",
    "voice.hintStandard": "Standard voice installed on this device.",
  },

  es: {
    "team.village": "Aldea",
    "team.werewolf": "Hombres Lobo",
    "team.neutral": "Neutral",
    "mode.classic": "Clásico",
    "mode.onenight": "Una Noche",
    "badge.sleeps": "Duerme toda la noche",
    "badge.wakesFirst": "Despierta la noche 1",
    "badge.wakesEvery": "Despierta cada noche",
    "badge.wakesNight": "Despierta de noche",
    "lang.switchLabel": "Idioma",
    "lang.name.en": "inglés",
    "lang.name.es": "español",

    "setup.hintOneNight": "Una Noche usa {n} cartas extra que quedan boca abajo en el centro, así que elige {n} roles más que el número de jugadores.",
    "setup.hintClassic": "Cada rol con acción nocturna se llama todas las noches, incluso después de ser eliminado, para que nadie sepa quién ya no está.",
    "setup.errNoWolf": "Agrega al menos un Hombre Lobo.",
    "setup.errPlayers": "Necesitas al menos 3 jugadores.",
    "setup.warnMason": "Los Masones funcionan mejor en pareja. Agrega un segundo Masón o quítalo.",
    "setup.warnWolves": "Los hombres lobo ya igualan o superan en número a la aldea.",
    "setup.infoClassicSize": "El modo Clásico funciona mejor con 5 jugadores o más.",
    "setup.errNights": "Elige al menos 1 noche.",
    "setup.infoDeal": "Reparte {cards} cartas: una a cada uno de los {players} jugadores y {center} boca abajo en el centro.",
    "setup.cardsOneNight": "{cards} cartas ({players} jugadores + {center} en el centro)",
    "setup.cardsClassic": "{cards} cartas de rol",
    "setup.balance": "{village} de la aldea · {werewolf} del bando lobo",
    "setup.balanceNeutral": " · {neutral} neutral",
    "setup.noRoles": "Todavía no hay roles elegidos.",
    "setup.remove": "Quitar {role}",
    "setup.add": "Agregar {role}",
    "voice.unsupported": "Este navegador no permite la voz sintetizada",
    "voice.default": "Predeterminada del navegador",
    "voice.groupBest": "Mejor calidad",
    "voice.groupStandard": "Estándar",
    "voice.groupBestOther": "Mejor calidad, otros idiomas",
    "voice.groupOther": "Otros idiomas",
    "voice.online": "en línea",
    "voice.count": "{count} voces en {language} en este dispositivo. ★ indica las de mejor calidad.",
    "voice.none": "No se encontraron voces en {language} en este dispositivo. Consulta «¿Cómo consigo mejores voces?» más abajo.",
    "voice.hintOnline": "Voz en línea: necesita conexión a internet durante la partida.",
    "voice.hintQuality": "Voz de alta calidad instalada en este dispositivo.",
    "voice.hintStandard": "Voz estándar instalada en este dispositivo.",

    // Shared
    brand: "Narrador de Hombres Lobo",
    "nav.home": "Inicio",
    "nav.rules": "Reglas y Roles",
    "nav.host": "Organizar Partida",
    "footer.tagline": "Juega con responsabilidad. No confíes en nadie.",

    // Home page
    "home.title": "Narrador de Hombres Lobo | Organiza una partida de Hombres Lobo",
    "home.metaDescription": "Aprende las reglas de Hombres Lobo y deja que un narrador automático guíe a tu grupo en cada noche.",
    "home.eyebrow": "Un juego de deducción social para grupos",
    "home.h1": "La Aldea Duerme.<br />Los Lobos No.",
    "home.tagline": "Reúne a tus amigos, reparte los roles y deja que el narrador los guíe durante la noche. Nadie tiene que quedarse fuera como moderador.",
    "home.hostBtn": "Organizar Partida",
    "home.rulesBtn": "Aprender las Reglas",
    "home.howTitle": "Cómo funciona",
    "home.howText": "Hombres Lobo se juega con 5 a 20 personas en la misma sala. Cada quien recibe un rol secreto. Cada noche atacan los hombres lobo. Cada día la aldea discute, acusa y vota.",
    "home.step1Title": "1. Aprende los roles",
    "home.step1Text": "Lee las reglas y explora todos los roles, desde el humilde Aldeano hasta el astuto Secuaz.",
    "home.step2Title": "2. Arma tu aldea",
    "home.step2Text": "Elige cuántos hay de cada rol, juega una noche o varias, y fija el tiempo de cada fase.",
    "home.step3Title": "3. Deja hablar al narrador",
    "home.step3Text": "El narrador le dice a cada rol cuándo abrir y cerrar los ojos, controla los tiempos y dirige el día.",
    "home.twoWaysEyebrow": "Dos formas de jugar",
    "home.twoWaysTitle": "Clásico o Una Noche",
    "home.twoWaysText": "En el modo <strong>Clásico</strong>, el juego alterna noches y días hasta que un bando gana, y los jugadores van siendo eliminados. En <strong>Una Noche</strong>, hay una sola noche caótica de roles intercambiados y luego una votación lo decide todo.",
    "home.startSetup": "Comenzar la Configuración",

    // Rules page
    "rules.title": "Reglas y Roles | Narrador de Hombres Lobo",
    "rules.eyebrow": "Las Reglas",
    "rules.h1": "Cómo Jugar Hombres Lobo",
    "rules.tagline": "Aprende cómo funcionan la noche y el día, cómo gana cada bando y qué puede hacer cada rol.",
    "rules.tocTips": "Consejos",
    "rules.overviewTitle": "Resumen",
    "rules.overview1": "Una aldea tranquila tiene un problema: algunos de sus habitantes son hombres lobo. Cada jugador recibe en secreto un rol que pertenece a uno de dos bandos:",
    "rules.overviewVillage": '<strong style="color: var(--village)">La Aldea</strong> quiere encontrar y eliminar a todos los hombres lobo.',
    "rules.overviewWolves": '<strong style="color: var(--blood)">Los Hombres Lobo</strong> quieren devorar a la aldea hasta controlarla.',
    "rules.overview2": 'Algunos roles <strong style="color: var(--neutral)">Neutrales</strong>, como el Curtidor, tienen su propia forma de ganar. Nadie conoce el rol de los demás, así que el juego se trata de engañar, deducir y convencer.',
    "rules.setupTitle": "Preparación",
    "rules.setup1": "Reúne de <strong>5 a 20 jugadores</strong> en un círculo. Usa una carta o un papelito por rol.",
    "rules.setup2": "Elige los roles. Una buena regla es <strong>un hombre lobo por cada 4 o 5 jugadores</strong>, más una Vidente y quizá un Doctor. La página Organizar Partida te sugiere una mezcla equilibrada.",
    "rules.setup3": "Baraja y reparte una carta boca abajo a cada jugador. Cada quien mira su propia carta en secreto.",
    "rules.setup4": "Elige un <strong>moderador</strong> que mantenga los ojos abiertos para ver las acciones nocturnas y dar respuestas (como el resultado de la Vidente). El narrador de este sitio lee el guion y controla el tiempo, así que el moderador solo tiene que observar y señalar.",
    "rules.roundTitle": "Noche y Día",
    "rules.nightTitle": "🌙 Noche",
    "rules.nightIntro": "Todos cierran los ojos. El narrador llama a los roles uno por uno:",
    "rules.night1": "Se le pide al rol que <em>abra los ojos</em>.",
    "rules.night2": "Hace su acción en silencio, señalando o asintiendo.",
    "rules.night3": "Se le pide que <em>cierre los ojos</em>, y despierta el siguiente rol.",
    "rules.nightNote": "Algunos roles solo despiertan la primera noche, como Cupido, los Masones y el Secuaz.",
    "rules.dayTitle": "☀️ Día",
    "rules.day1": "Todos abren los ojos. El moderador revela a quién atacaron durante la noche, si a alguien.",
    "rules.day2": "La aldea debate hasta que se acaba el tiempo. Declaren roles, acusen, defiéndanse, mientan.",
    "rules.day3": "Todos votan. El jugador con más votos queda eliminado y revela su carta.",
    "rules.day4": "Los jugadores eliminados guardan silencio el resto de la partida.",
    "rules.winningTitle": "Cómo se Gana",
    "rules.winVillage": '<strong style="color: var(--village)">Gana la aldea</strong> cuando todos los hombres lobo han sido eliminados.',
    "rules.winWolves": '<strong style="color: var(--blood)">Ganan los hombres lobo</strong> cuando el número de hombres lobo vivos es igual o mayor que el de los demás jugadores vivos.',
    "rules.winTanner": '<strong style="color: var(--neutral)">Gana el Curtidor</strong> si la aldea lo elimina en la votación.',
    "rules.winLovers": "Los <strong>Enamorados</strong> (de Cupido) de bandos opuestos solo ganan si son los dos últimos jugadores con vida.",
    "rules.oneNightTitle": "Variante Una Noche",
    "rules.oneNightIntro": "Una versión rápida en la que toda la partida es una sola noche seguida de una sola votación.",
    "rules.oneNight1": "Reparte <strong>tres cartas más que el número de jugadores</strong>. Pon las tres cartas sobrantes boca abajo en el centro.",
    "rules.oneNight2": "Roles como el Ladrón, el Alborotador y el Borracho <strong>intercambian cartas</strong> durante la noche, así que quizá ya no seas lo que eras al principio. <strong>Tu carta final es tu verdadero rol.</strong>",
    "rules.oneNight3": "Después de un debate con tiempo límite, todos señalan a alguien a la cuenta de tres. El jugador con más votos queda eliminado. Si nadie recibe más de un voto, nadie queda eliminado.",
    "rules.oneNight4": "La aldea gana si se elimina al menos a un hombre lobo. Si no hay hombres lobo entre los jugadores (todos están en el centro), la aldea solo gana si nadie queda eliminado.",
    "rules.tipsTitle": "Consejos para una Gran Partida",
    "rules.tip1": "Mantengan la sala en silencio durante la noche. Golpear suavemente la mesa o tararear tapa los ruidos pequeños.",
    "rules.tip2": "Pidan a los jugadores que extiendan el puño frente a ellos, para que el moderador pueda tocar hombros o pulgares sin confusiones.",
    "rules.tip3": "Suban el volumen del dispositivo y pónganlo en el centro del círculo.",
    "rules.tip4": "Hombres lobo: elijan a su víctima señalando y asintiendo, nunca susurrando.",
    "rules.tip5": "Aldea: el jugador más callado no siempre es inocente.",
    "rules.rolesTitle": "Todos los Roles",
    "rules.filterLabel": "Filtrar roles",
    "rules.filterAll": "Todos",

    // Host page
    "host.title": "Organizar Partida | Narrador de Hombres Lobo",
    "host.eyebrow": "Organizar Partida",
    "host.h1": "Prepara la Aldea",
    "host.tagline": "Elige los roles, fija la duración de la partida y decide cuánto dura cada fase.",
    "host.styleTitle": "1. Estilo de Juego",
    "host.classicTitle": "🌘 Clásico",
    "host.classicText": "Varias noches y días. Los jugadores van siendo eliminados hasta que un bando gana.",
    "host.oneNightTitle": "🌕 Una Noche",
    "host.oneNightText": "Una noche de intercambio de roles y luego una votación final. Unos 10 minutos.",
    "host.nights": "Número de noches",
    "host.untilWin": "Jugar hasta que gane un bando",
    "host.rolesTitle": "2. Roles",
    "host.players": "Jugadores",
    "host.suggest": "Sugerir roles",
    "host.clear": "Borrar",
    "host.timeTitle": "3. Tiempos",
    "host.actionSeconds": "Tiempo de acción nocturna (segundos por rol)",
    "host.actionHint": "Pon 0 para avanzar a mano.",
    "host.pauseSeconds": "Pausa entre roles (segundos)",
    "host.discussionMinutes": "Debate del día (minutos)",
    "host.voteSeconds": "Tiempo de votación (segundos)",
    "host.narratorTitle": "4. Narrador",
    "host.langNote": "El narrador habla el idioma elegido con el selector <strong>EN / ES</strong> en la parte superior de la página.",
    "host.voiceSource": "Voz del narrador",
    "host.clipsTitle": "🎙️ Narrador grabado",
    "host.clipsText": "Clips de voz pregrabados. Funcionan sin conexión a internet.",
    "host.ttsTitle": "🗣️ Voz del dispositivo",
    "host.ttsText": "La voz sintetizada de tu navegador, con voz, velocidad y tono ajustables.",
    "host.sampleLine": "Frase de prueba",
    "host.testVoice": "🔊 Probar voz",
    "host.voice": "Voz",
    "host.allLanguages": "Mostrar voces en otros idiomas",
    "host.rate": "Velocidad:",
    "host.pitch": "Tono:",
    "host.nextVoice": "Siguiente voz ⏭",
    "host.resetVoice": "Restablecer velocidad y tono",
    "host.betterVoices": "¿Cómo consigo mejores voces?",
    "host.betterVoicesText": "Esta lista muestra las voces instaladas en este dispositivo. En una Mac, abre <strong>Configuración del Sistema → Accesibilidad → Contenido leído → Voz del sistema → Gestionar voces…</strong> y descarga una voz <em>Mejorada</em> o <em>Premium</em>. En Windows, ve a <strong>Configuración → Hora e idioma → Voz → Agregar voces</strong>. Después reinicia el navegador. Edge y Chrome también ofrecen voces en línea «Natural» o «Google», que necesitan conexión a internet.",
    "host.narrate": "Leer el guion en voz alta",
    "host.chime": "Sonar una campana al terminar el tiempo",
    "host.yourVillage": "Tu Aldea",
    "host.playersLower": "jugadores",
    "host.teamBalance": "Equilibrio de bandos",
    "host.begin": "Comenzar la Noche",
  },
};

/** Current site language code. */
function getSiteLang() {
  let lang = null;
  try {
    lang = localStorage.getItem(SITE_LANG_KEY);
    if (!lang) {
      // Earlier versions kept the narration language in the host settings.
      const host = JSON.parse(localStorage.getItem("werewolf-narrator-settings-v1") || "{}");
      lang = host.language;
    }
  } catch (e) {
    /* storage unavailable */
  }
  if (!lang) lang = (navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en";
  return SITE_LANGS[lang] ? lang : "en";
}

/** Translate a runtime string, filling in {placeholders}. */
function t(key, vars) {
  const lang = getSiteLang();
  let text = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  if (vars) Object.keys(vars).forEach((k) => (text = text.split(`{${k}}`).join(vars[k])));
  return text;
}

(function () {
  "use strict";

  // Original (English) text of each element, captured before the first swap.
  const originals = new WeakMap();

  function original(el, slot, current) {
    let saved = originals.get(el);
    if (!saved) originals.set(el, (saved = {}));
    if (!(slot in saved)) saved[slot] = current;
    return saved[slot];
  }

  function applyI18n() {
    const lang = getSiteLang();
    const table = I18N[lang] || {};
    document.documentElement.lang = SITE_LANGS[lang].htmlLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const base = original(el, "html", el.innerHTML);
      const text = lang === "en" ? undefined : table[el.dataset.i18n];
      el.innerHTML = text !== undefined ? text : base;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        const base = original(el, "attr:" + attr, el.getAttribute(attr) || "");
        const text = lang === "en" ? undefined : table[key];
        el.setAttribute(attr, text !== undefined ? text : base);
      });
    });

    document.querySelectorAll(".lang-switch button").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
    const group = document.querySelector(".lang-switch");
    if (group) group.setAttribute("aria-label", t("lang.switchLabel"));
  }

  function setSiteLang(lang) {
    if (!SITE_LANGS[lang] || lang === getSiteLang()) return;
    try {
      localStorage.setItem(SITE_LANG_KEY, lang);
    } catch (e) {
      /* storage unavailable: the choice lasts until the page reloads */
    }
    applyI18n();
    document.dispatchEvent(new CustomEvent("sitelangchange", { detail: { lang } }));
  }

  // The EN / ES switch, added to the navigation bar on every page.
  const nav = document.querySelector(".site-nav .container");
  if (nav) {
    const group = document.createElement("div");
    group.className = "lang-switch";
    group.setAttribute("role", "group");
    group.innerHTML = Object.entries(SITE_LANGS)
      .map(([code, l]) => `<button type="button" data-lang="${code}" lang="${l.htmlLang}" title="${l.label}">${l.short}</button>`)
      .join("");
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-lang]");
      if (btn) setSiteLang(btn.dataset.lang);
    });
    nav.appendChild(group);
  }

  // Remember the choice made before this version, so it survives the upgrade.
  try {
    if (!localStorage.getItem(SITE_LANG_KEY)) localStorage.setItem(SITE_LANG_KEY, getSiteLang());
  } catch (e) {
    /* storage unavailable */
  }

  applyI18n();
})();
