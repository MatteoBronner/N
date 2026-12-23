// =============================================================
//  EVERYTHING YOU NEED TO PERSONALISE THE CARD IS IN THIS FILE
// =============================================================

const CARD_CONFIG = {
  // Shown in the title: "Joyeux Noël, <recipient> !"  (leave "" for none)
  recipient: "Maman",

  // The card message, one entry per "page". Add or remove as many as you want.
  paragraphs: [
    "Un nouveau Noël... et c'est la première fois que je suis le père Noël !",
    "Je suis majeur, j'ai un travail et je fais beaucoup d'efforts pour mes études... mais je resterai toujours ton fils.",
    "Avant la fête, il manque quelque chose...",
    "...Ton cadeau ! Qu'est-ce que ça peut être ? 👀",
  ],

  // The "ridiculous" page: which paragraph goes completely over the top
  // (0 = first, 2 = third). Set to -1 to turn it off.
  ridiculousPage: 2,
  ridiculousBanner: "Joyeux Noël !",

  // Labels for the "next" button, picked in order (they loop if there are fewer).
  nextLabels: ["Suivant ➜", "Et ensuite ?", "ENCORE !", "Continue !!", "Je ne peux plus m'arrêter !"],

  // Button label on the last paragraph.
  revealButtonLabel: "Ouvre ton cadeau 🎁",

  // How many taps on the gift before it opens (to build the suspense).
  giftTapsToOpen: 3,
  giftHints: ["Appuie dessus !", "Plus fort !!", "Encore !!!"],

  // The present itself.
  // Put a photo path in `image` (file in the img/ folder); leave it "" to show `emoji` instead.
  present: {
    image: "img/lego-11518.jpg",
    imageAlt: "Le set LEGO Botanicals Lovely Plants : deux pots de fleurs souriants",
    emoji: "🎟️",
    title: "LEGO Lovely Plants 🌸",
    description: "Deux petits pots de fleurs qui sourient, pour completer la collection ! Il arrive début janvier... encore un peu de patience 😉",
  },

  // Countdown to January 1st of next year.
  // Set a date string like "2027-01-01T00:00:00" to override.
  countdownTarget: null,
  countdownTitle: "Compte à rebours jusqu'au Nouvel An 🥂",
  newYearMessage: "BONNE ANNÉE !!! 🎆🎆🎆",

  // Button at the bottom of the present page to watch the card again.
  restartLabel: "Encore une fois ! 🔁",

  // Emojis used for the explosions.
  emojis: ["🎄", "⭐", "🎅", "❄️", "🦌", "🍪", "🔔", "🎁", "☃️", "✨"],
};
