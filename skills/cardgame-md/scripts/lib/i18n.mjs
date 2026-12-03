// The few fixed words the engine prints on the booklet, the box and the play
// table. Pick by the game's "lang"; anything else falls back to English.

const WORDS = {
  en: {
    deck: 'In the deck', total: 'Total', cards: 'cards', card: 'card', players: 'Players', age: 'Age', time: 'Time',
    design: 'Design', pnp: 'A print-and-play card game', contents: 'Contents',
    shuffle: 'Shuffle and deal', draw: 'Draw', discard: 'Discard pile', hand: 'Your hand', play: 'On the table', pile: 'Draw pile',
    reset: 'Gather all', empty: 'Empty', tableHelp: 'Click a card in your hand to play it. Click a played card to discard it.',
    glue: 'glue', thumb: 'thumb notch',
  },
  pt: {
    deck: 'No baralho', total: 'Total', cards: 'cartas', card: 'carta', players: 'Jogadores', age: 'Idade', time: 'Duração',
    design: 'Design', pnp: 'Um jogo de cartas para imprimir e jogar', contents: 'Conteúdo',
    shuffle: 'Baralhar e dar', draw: 'Tirar', discard: 'Descarte', hand: 'A tua mão', play: 'Na mesa', pile: 'Monte',
    reset: 'Recolher tudo', empty: 'Vazio', tableHelp: 'Clica numa carta da mão para a jogar. Clica numa carta jogada para a descartar.',
    glue: 'cola', thumb: 'entalhe',
  },
  es: {
    deck: 'En la baraja', total: 'Total', cards: 'cartas', card: 'carta', players: 'Jugadores', age: 'Edad', time: 'Duración',
    design: 'Diseño', pnp: 'Un juego de cartas para imprimir y jugar', contents: 'Contenido',
    shuffle: 'Barajar y repartir', draw: 'Robar', discard: 'Descarte', hand: 'Tu mano', play: 'En la mesa', pile: 'Mazo',
    reset: 'Recoger todo', empty: 'Vacío', tableHelp: 'Pulsa una carta de tu mano para jugarla. Pulsa una carta jugada para descartarla.',
    glue: 'pegamento', thumb: 'muesca',
  },
  fr: {
    deck: 'Dans le paquet', total: 'Total', cards: 'cartes', card: 'carte', players: 'Joueurs', age: 'Âge', time: 'Durée',
    design: 'Conception', pnp: 'Un jeu de cartes à imprimer', contents: 'Contenu',
    shuffle: 'Mélanger et distribuer', draw: 'Piocher', discard: 'Défausse', hand: 'Votre main', play: 'Sur la table', pile: 'Pioche',
    reset: 'Tout ramasser', empty: 'Vide', tableHelp: 'Cliquez sur une carte de votre main pour la jouer. Cliquez sur une carte jouée pour la défausser.',
    glue: 'colle', thumb: 'encoche',
  },
  de: {
    deck: 'Im Stapel', total: 'Gesamt', cards: 'Karten', card: 'Karte', players: 'Spieler', age: 'Alter', time: 'Dauer',
    design: 'Design', pnp: 'Ein Kartenspiel zum Ausdrucken', contents: 'Inhalt',
    shuffle: 'Mischen und geben', draw: 'Ziehen', discard: 'Ablage', hand: 'Deine Hand', play: 'Auf dem Tisch', pile: 'Nachziehstapel',
    reset: 'Alles einsammeln', empty: 'Leer', tableHelp: 'Klicke eine Karte in deiner Hand, um sie zu spielen. Klicke eine gespielte Karte, um sie abzulegen.',
    glue: 'Kleber', thumb: 'Griffmulde',
  },
};

export const WORD_LANGS = Object.keys(WORDS);

/** The word table for a language tag such as "pt-PT". */
export function words(lang) {
  const base = String(lang || 'en').toLowerCase().split('-')[0];
  return WORDS[base] || WORDS.en;
}
