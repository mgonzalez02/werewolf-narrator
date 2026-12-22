/*
 * Role catalogue shared by the Rules page and the Host page.
 *
 * modes:  which game styles the role can appear in ("classic", "onenight").
 * wake:   per-mode night behaviour. `order` controls the wake sequence,
 *         `nights` is "first" (night 1 only) or "every" (classic only).
 * script: per-mode narration line IDs (see narration.js). `open` is read
 *         when the role wakes, `close` when it goes back to sleep.
 */
const TEAMS = {
  village: { label: "Village", color: "var(--village)" },
  werewolf: { label: "Werewolves", color: "var(--blood)" },
  neutral: { label: "Neutral", color: "var(--neutral)" },
};

const ROLES = [
  {
    id: "werewolf",
    name: "Werewolf",
    plural: "Werewolves",
    team: "werewolf",
    icon: "🐺",
    max: 6,
    short: "Hunts the village by night and hides among them by day.",
    description:
      "Each night the werewolves wake together and silently choose one player to attack. During the day they pretend to be ordinary villagers and try to steer the vote away from themselves. In One Night, a lone werewolf may peek at one center card.",
    modes: ["classic", "onenight"],
    wake: {
      classic: { order: 30, nights: "every" },
      onenight: { order: 10 },
    },
    script: {
      classic: {
        open: "werewolf-open-classic",
        close: "werewolf-close",
      },
      onenight: {
        open: "werewolf-open-onenight",
        close: "werewolf-close",
      },
    },
  },
  {
    id: "villager",
    name: "Villager",
    team: "village",
    icon: "🧑‍🌾",
    max: 20,
    short: "An ordinary townsperson with nothing but their wits.",
    description:
      "Villagers have no special power and sleep through the night. Their strength is in discussion: listen closely, catch inconsistencies, and vote out the werewolves before it is too late.",
    modes: ["classic", "onenight"],
    wake: null,
  },
  {
    id: "seer",
    name: "Seer",
    team: "village",
    icon: "🔮",
    max: 1,
    short: "Peers into one soul each night to learn the truth.",
    description:
      "Each night the Seer points at one player and learns whether they are a werewolf. In One Night, the Seer may instead look at two of the center cards. Reveal what you know carefully, because the wolves will want you gone.",
    modes: ["classic", "onenight"],
    wake: {
      classic: { order: 50, nights: "every" },
      onenight: { order: 40 },
    },
    script: {
      classic: {
        open: "seer-open-classic",
        close: "seer-close",
      },
      onenight: {
        open: "seer-open-onenight",
        close: "seer-close",
      },
    },
  },
  {
    id: "doctor",
    name: "Doctor",
    team: "village",
    icon: "🩺",
    max: 1,
    short: "Protects one player from the wolves each night.",
    description:
      "Each night the Doctor chooses one player to protect. If the werewolves attack that player, they survive. The Doctor may protect themselves. The protection only works against the night attack, not the village vote.",
    modes: ["classic"],
    wake: { classic: { order: 60, nights: "every" } },
    script: {
      classic: {
        open: "doctor-open",
        close: "doctor-close",
      },
    },
  },
  {
    id: "witch",
    name: "Witch",
    team: "village",
    icon: "🧪",
    max: 1,
    short: "Brews one potion to heal and one to poison.",
    description:
      "The Witch has two potions, each usable once per game. After the werewolves strike, the moderator shows the Witch who was attacked. The Witch may use the healing potion to save that player, the poison potion to eliminate another player, or do nothing.",
    modes: ["classic"],
    wake: { classic: { order: 70, nights: "every" } },
    script: {
      classic: {
        open: "witch-open",
        close: "witch-close",
      },
    },
  },
  {
    id: "bodyguard",
    name: "Bodyguard",
    team: "village",
    icon: "🛡️",
    max: 1,
    short: "Stands guard over one player, but never the same one twice in a row.",
    description:
      "Each night the Bodyguard chooses one other player to guard. That player cannot be killed by the werewolves that night. The Bodyguard cannot guard the same player two nights in a row.",
    modes: ["classic"],
    wake: { classic: { order: 65, nights: "every" } },
    script: {
      classic: {
        open: "bodyguard-open",
        close: "bodyguard-close",
      },
    },
  },
  {
    id: "hunter",
    name: "Hunter",
    team: "village",
    icon: "🏹",
    max: 1,
    short: "If the Hunter falls, they take someone down with them.",
    description:
      "The Hunter has no night action. Whenever the Hunter is eliminated, by night or by vote, they immediately choose another player to eliminate with their final shot.",
    modes: ["classic", "onenight"],
    wake: null,
  },
  {
    id: "cupid",
    name: "Cupid",
    team: "village",
    icon: "💘",
    max: 1,
    short: "Binds two players together as lovers on the first night.",
    description:
      "On the first night Cupid chooses two players to fall in love. If one lover dies, the other immediately dies of heartbreak. If the lovers are on opposite teams, they win only if they are the last two players standing.",
    modes: ["classic"],
    wake: { classic: { order: 10, nights: "first" } },
    script: {
      classic: {
        open: "cupid-open",
        close: "cupid-close",
      },
    },
    // Extra step narrated immediately after Cupid.
    followUp: {
      classic: {
        titleKey: "lovers",
        open: "lovers-open",
        close: "lovers-close",
      },
    },
  },
  {
    id: "mason",
    name: "Mason",
    team: "village",
    icon: "🧱",
    max: 2,
    short: "Masons know each other and can vouch for one another.",
    description:
      "Masons wake up on the first night to see who the other Masons are. They know they can trust each other. Always play with two Masons, or none.",
    modes: ["classic", "onenight"],
    wake: {
      classic: { order: 25, nights: "first" },
      onenight: { order: 30 },
    },
    script: {
      classic: {
        open: "mason-open",
        close: "mason-close",
      },
      onenight: {
        open: "mason-open",
        close: "mason-close",
      },
    },
  },
  {
    id: "lycan",
    name: "Lycan",
    team: "village",
    icon: "🌕",
    max: 1,
    short: "A villager cursed to look like a werewolf to the Seer.",
    description:
      "The Lycan is on the village team, but carries the curse of the wolf. If the Seer checks the Lycan, the moderator shows them a werewolf. The Lycan does not wake at night.",
    modes: ["classic"],
    wake: null,
  },
  {
    id: "minion",
    name: "Minion",
    team: "werewolf",
    icon: "🦇",
    max: 1,
    short: "Serves the werewolves without being one.",
    description:
      "The Minion knows who the werewolves are, but the werewolves do not know the Minion. The Minion wins with the werewolves and will happily take a vote meant for one of them.",
    modes: ["classic", "onenight"],
    wake: {
      classic: { order: 35, nights: "first" },
      onenight: { order: 20 },
    },
    script: {
      classic: {
        open: "minion-open",
        close: "minion-close",
      },
      onenight: {
        open: "minion-open",
        close: "minion-close",
      },
    },
  },
  {
    id: "tanner",
    name: "Tanner",
    team: "neutral",
    icon: "🪢",
    max: 1,
    short: "Hates their job so much they want to be voted out.",
    description:
      "The Tanner wins only if they are eliminated by the village vote. If the Tanner is voted out, the Tanner wins and everyone else loses. Act just suspicious enough.",
    modes: ["classic", "onenight"],
    wake: null,
  },
  {
    id: "robber",
    name: "Robber",
    team: "village",
    icon: "🗝️",
    max: 1,
    short: "Steals another player's role, and their allegiance.",
    description:
      "One Night only. The Robber may swap their card with another player's card and look at the new card. The Robber is now that role and plays for its team, while the other player becomes the Robber.",
    modes: ["onenight"],
    wake: { onenight: { order: 50 } },
    script: {
      onenight: {
        open: "robber-open",
        close: "robber-close",
      },
    },
  },
  {
    id: "troublemaker",
    name: "Troublemaker",
    team: "village",
    icon: "🃏",
    max: 1,
    short: "Secretly swaps two other players' roles.",
    description:
      "One Night only. The Troublemaker may exchange the cards of two other players without looking at them. Those players are now the role they were swapped to, without knowing it.",
    modes: ["onenight"],
    wake: { onenight: { order: 60 } },
    script: {
      onenight: {
        open: "troublemaker-open",
        close: "troublemaker-close",
      },
    },
  },
  {
    id: "drunk",
    name: "Drunk",
    team: "village",
    icon: "🍺",
    max: 1,
    short: "Swaps with a center card and has no idea what they became.",
    description:
      "One Night only. The Drunk must exchange their card with one of the center cards without looking at it. They are now whatever that card was, and must play on without knowing.",
    modes: ["onenight"],
    wake: { onenight: { order: 70 } },
    script: {
      onenight: {
        open: "drunk-open",
        close: "drunk-close",
      },
    },
  },
  {
    id: "insomniac",
    name: "Insomniac",
    team: "village",
    icon: "🦉",
    max: 1,
    short: "Wakes at the end of the night to check their own role.",
    description:
      "One Night only. The Insomniac wakes up last and looks at their own card to see if it has been swapped during the night.",
    modes: ["onenight"],
    wake: { onenight: { order: 80 } },
    script: {
      onenight: {
        open: "insomniac-open",
        close: "insomniac-close",
      },
    },
  },
];

function getRole(id) {
  return ROLES.find((r) => r.id === id);
}

function rolesForMode(mode) {
  return ROLES.filter((r) => r.modes.includes(mode));
}

/*
 * Role text in other languages. English lives on each role above.
 * names: [singular, plural].
 */
const ROLE_TEXT = {
  es: {
    werewolf: {
      names: ["Hombre Lobo", "Hombres Lobo"],
      short: "Caza a la aldea de noche y se esconde entre sus habitantes de día.",
      description:
        "Cada noche los hombres lobo despiertan juntos y eligen en silencio a un jugador para atacar. Durante el día fingen ser aldeanos comunes y tratan de desviar la votación lejos de ellos. En Una Noche, un hombre lobo solitario puede mirar una carta del centro.",
    },
    villager: {
      names: ["Aldeano", "Aldeanos"],
      short: "Un habitante común, sin más armas que su ingenio.",
      description:
        "Los aldeanos no tienen poderes especiales y duermen toda la noche. Su fuerza está en el debate: escuchen con atención, detecten contradicciones y expulsen a los hombres lobo antes de que sea demasiado tarde.",
    },
    seer: {
      names: ["Vidente", "Videntes"],
      short: "Cada noche mira dentro de un alma para conocer la verdad.",
      description:
        "Cada noche la Vidente señala a un jugador y descubre si es un hombre lobo. En Una Noche, la Vidente puede en cambio mirar dos de las cartas del centro. Revela lo que sabes con cuidado, porque los lobos querrán deshacerse de ti.",
    },
    doctor: {
      names: ["Doctor", "Doctores"],
      short: "Protege cada noche a un jugador de los lobos.",
      description:
        "Cada noche el Doctor elige a un jugador para protegerlo. Si los hombres lobo atacan a ese jugador, sobrevive. El Doctor puede protegerse a sí mismo. La protección solo sirve contra el ataque nocturno, no contra la votación de la aldea.",
    },
    witch: {
      names: ["Bruja", "Brujas"],
      short: "Prepara una poción para curar y otra para envenenar.",
      description:
        "La Bruja tiene dos pociones, y cada una se puede usar una vez por partida. Después del ataque de los hombres lobo, el moderador le muestra a la Bruja a quién atacaron. La Bruja puede usar la poción de curación para salvar a ese jugador, la poción de veneno para eliminar a otro, o no hacer nada.",
    },
    bodyguard: {
      names: ["Guardaespaldas", "Guardaespaldas"],
      short: "Vigila a un jugador, pero nunca al mismo dos noches seguidas.",
      description:
        "Cada noche el Guardaespaldas elige a otro jugador para cuidarlo. Los hombres lobo no pueden matar a ese jugador esa noche. El Guardaespaldas no puede proteger al mismo jugador dos noches seguidas.",
    },
    hunter: {
      names: ["Cazador", "Cazadores"],
      short: "Si el Cazador cae, se lleva a alguien con él.",
      description:
        "El Cazador no tiene acción nocturna. Cuando el Cazador es eliminado, ya sea de noche o por votación, elige de inmediato a otro jugador para eliminarlo con su último disparo.",
    },
    cupid: {
      names: ["Cupido", "Cupidos"],
      short: "La primera noche une a dos jugadores como enamorados.",
      description:
        "La primera noche Cupido elige a dos jugadores que se enamorarán. Si uno de los enamorados muere, el otro muere de inmediato de tristeza. Si los enamorados son de bandos opuestos, solo ganan si son los dos últimos jugadores en pie.",
    },
    mason: {
      names: ["Masón", "Masones"],
      short: "Los Masones se conocen y pueden responder el uno por el otro.",
      description:
        "Los Masones despiertan la primera noche para ver quiénes son los otros Masones. Saben que pueden confiar entre sí. Juega siempre con dos Masones, o con ninguno.",
    },
    lycan: {
      names: ["Licántropo", "Licántropos"],
      short: "Un aldeano maldito que la Vidente ve como hombre lobo.",
      description:
        "El Licántropo es del bando de la aldea, pero carga con la maldición del lobo. Si la Vidente revisa al Licántropo, el moderador le indica que es un hombre lobo. El Licántropo no despierta de noche.",
    },
    minion: {
      names: ["Secuaz", "Secuaces"],
      short: "Sirve a los hombres lobo sin ser uno de ellos.",
      description:
        "El Secuaz sabe quiénes son los hombres lobo, pero los hombres lobo no saben quién es el Secuaz. El Secuaz gana con los hombres lobo y con gusto recibirá un voto destinado a uno de ellos.",
    },
    tanner: {
      names: ["Curtidor", "Curtidores"],
      short: "Odia tanto su trabajo que quiere que lo eliminen por votación.",
      description:
        "El Curtidor solo gana si la aldea lo elimina en la votación. Si el Curtidor es expulsado, el Curtidor gana y todos los demás pierden. Actúa lo justo de sospechoso.",
    },
    robber: {
      names: ["Ladrón", "Ladrones"],
      short: "Le roba el rol a otro jugador, y también su bando.",
      description:
        "Solo en Una Noche. El Ladrón puede intercambiar su carta con la de otro jugador y mirar su nueva carta. El Ladrón pasa a ser ese rol y juega para su bando, mientras que el otro jugador se convierte en el Ladrón.",
    },
    troublemaker: {
      names: ["Alborotador", "Alborotadores"],
      short: "Intercambia en secreto los roles de otros dos jugadores.",
      description:
        "Solo en Una Noche. El Alborotador puede intercambiar las cartas de otros dos jugadores sin mirarlas. Esos jugadores ahora tienen el rol que les tocó, sin saberlo.",
    },
    drunk: {
      names: ["Borracho", "Borrachos"],
      short: "Cambia su carta por una del centro y no tiene idea de en qué se convirtió.",
      description:
        "Solo en Una Noche. El Borracho debe intercambiar su carta por una de las cartas del centro sin mirarla. Ahora es lo que fuera esa carta, y debe seguir jugando sin saberlo.",
    },
    insomniac: {
      names: ["Insomne", "Insomnes"],
      short: "Despierta al final de la noche para revisar su propio rol.",
      description:
        "Solo en Una Noche. El Insomne despierta al último y mira su propia carta para ver si se la cambiaron durante la noche.",
    },
  },
};

/** Localized role name. */
function roleName(role, lang, plural) {
  const text = ROLE_TEXT[lang] && ROLE_TEXT[lang][role.id];
  if (text) return plural ? text.names[1] : text.names[0];
  return plural ? role.plural || `${role.name}s` : role.name;
}

/** Localized role field ("short" or "description"). */
function roleText(role, field, lang) {
  const text = ROLE_TEXT[lang] && ROLE_TEXT[lang][role.id];
  return (text && text[field]) || role[field];
}
