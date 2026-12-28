// Tudo o que a Ilha dos Saberes diz em português europeu.

const goods = { wood: 'madeira', stone: 'pedra', wheat: 'trigo' };
const kinds = { harbour: ['o', 'porto'], wood: ['a', 'floresta'], stone: ['a', 'montanha'], wheat: ['o', 'campo de trigo'] };
const list = new Intl.ListFormat('pt-PT');
const some = (n, good) => `${n} de ${goods[good]}`;
const all = what => list.format(Object.entries(what).map(([good, n]) => some(n, good)));
const names = ['Ilha da Chegada', 'Ilha do Meio', 'Ilha Grande'];
const island = n => `${names[Math.min(n, 3) - 1]}${n > 3 ? ` ${n - 2}` : ''}`;

export default {
  goods, some, island,
  kind: id => kinds[id][1][0].toUpperCase() + kinds[id][1].slice(1),

  how: seconds => `Cada terra tem um tema. Uma resposta certa dá-te madeira, pedra ou trigo, e com eles fazes caminhos e casas. Tens ${seconds} segundos para cada pergunta.`,
  have: (n, all) => `Casas nesta ilha: ${n} de ${all}`,
  gives: { harbour: n => `Se acertares, o barco traz ${n} do que tu quiseres.`, land: (n, good) => `Uma resposta certa dá-te ${some(n, good)}.` },
  shines: 'Está a brilhar, por isso já é o dobro.',
  home: 'A tua casa aqui já conta.',
  answer: 'Responder',
  plant: 'Quando acertares aqui, plantas a tua bandeira e já podes fazer uma casa.',
  house: 'Fazer uma casa', path: 'Fazer um caminho',
  needs: what => `Ainda precisas de ${all(what)}.`,
  noPath: 'Ainda não há caminho para esta terra.',
  far: 'Fica longe. Abre primeiro uma terra ao lado.',
  built: 'A casa está pronta!', opened: 'O caminho está feito!',
  walking: 'A caminho…',

  stakes: { harbour: n => `Se acertares, escolhes ${n} de madeira, pedra ou trigo. Se errares, não perdes nada.`, land: (n, good) => `Se acertares, ganhas ${some(n, good)}. Se errares, não perdes nada.` },
  got: (n, good) => `Certo! Ganhaste ${some(n, good)}.`,
  planted: 'E plantaste a tua bandeira.',
  boat: n => `Certo! O barco trouxe ${n}. O que queres?`,
  onward: 'Continuar',

  full: 'Todas as terras têm uma casa!',
  fullBody: (n, asked) => `${island(n)}: encheste-a com <b>${asked} perguntas</b>.`,
  next: (n, lands) => `Agora o barco leva-te a uma ilha maior: <b>${island(n)}</b>, com ${lands} terras. O que tens vai contigo.`,
  another: (n, lands) => `Se quiseres continuar, há outra à espera: <b>${island(n)}</b>, com ${lands} terras.`,
  whole: 'Encheste as três ilhas!',
  wholeBody: (houses, right, total) => `Fizeste ${houses} casas e acertaste em ${right} de ${total} perguntas. Parabéns!`,
  sail: 'Embarcar',

  // Para quem ouve o ecrã. now: brilha, casa, bandeira, sem caminho.
  land: (kind, subject, { star, house, flag, there }) => [`${kinds[kind][1]}, ${subject}`, star && 'brilha', house ? 'com casa' : flag && 'com bandeira', !there && 'sem caminho'].filter(Boolean).join(', '),
  map: 'As terras da ilha',
};
