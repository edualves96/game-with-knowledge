// Tudo o que a Ilha dos Saberes diz em português europeu.

import shared from '../../together/words/pt.js';

const goods = { wood: 'madeira', stone: 'pedra', wheat: 'trigo' };
const kinds = { harbour: ['o', 'porto'], wood: ['a', 'floresta'], stone: ['a', 'montanha'], wheat: ['o', 'campo de trigo'] };
const list = new Intl.ListFormat('pt-PT');
const some = (n, good) => `${n} de ${goods[good]}`;
const all = what => list.format(Object.entries(what).map(([good, n]) => some(n, good)));
const names = ['Ilha da Chegada', 'Ilha do Meio', 'Ilha Grande'];
const island = n => `${names[Math.min(n, 3) - 1]}${n > 3 ? ` ${n - 2}` : ''}`;

const casas = n => n === 1 ? '1 casa' : `${n} casas`;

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

  // Jogar com amigos. good: nada, se foi o barco que trouxe.
  friends: {
    ...shared('Ilha dos Saberes', { robot: 'com' }),
    about: 'Com amigos, a ilha é de todos: enchem-na juntos, e cada um recebe perguntas para a sua idade. A tua ilha fica guardada.',
    how: 'Respondem todos ao mesmo tempo, e o que cada um ganha é de todos. Ganham juntos se todas as terras tiverem uma casa antes de acabarem as perguntas.',
    needed: 'Falta pelo menos um amigo.',

    questions: n => n === 0 ? 'Acabaram as perguntas' : n === 1 ? 'Falta 1 pergunta' : `Faltam ${n} perguntas`,
    built: casas,
    gives: { harbour: n => `Se acertares, o barco traz ${n} do que mais falta.`, land: (n, good) => `Uma resposta certa junta ${some(n, good)} ao monte de todos.` },
    home: 'Já conta com a casa que lá está.',
    plant: 'Quando alguém acertar aqui, planta uma bandeira, e já se pode fazer uma casa.',
    last: names => `Já não há mais perguntas.${names.length ? ` ${list.format(names)} ainda ${names.length > 1 ? 'estão' : 'está'} a responder.` : ''}`,
    stakes: { harbour: n => `Se acertares, o barco traz ${n} do que mais falta. Se errares, ninguém perde nada.`, land: (n, good) => `Se acertares, juntas ${some(n, good)} ao monte de todos. Se errares, ninguém perde nada.` },
    got: (n, good) => good ? `Certo! Juntaste ${some(n, good)} ao monte de todos.` : `Certo! O barco trouxe ${n} do que mais faltava.`,
    returned: 'Estiveste algum tempo fora, por isso essa pergunta ficou para quem a quiser.',
    faster: 'Alguém foi mais rápido e já usou o que era preciso.',
    news: { house: who => `${who} fez uma casa`, path: who => `${who} fez um caminho`, away: who => `${who} saiu`, back: who => `${who} voltou` },

    full: 'Encheram a ilha!',
    fullBody: (lands, left) => `As ${lands} terras têm todas uma casa${left ? `, e ainda ${left === 1 ? 'sobrou 1 pergunta' : `sobraram ${left} perguntas`}` : ''}.`,
    ended: 'Acabaram as perguntas!',
    endedBody: (n, lands) => `Juntos fizeram <b>${n} de ${lands}</b> casas.`,
    both: (right, all) => `Acertaram em <b>${right} de ${all}</b> perguntas.`,
    did: (built, right) => `${casas(built)}, ${right} ${right === 1 ? 'certa' : 'certas'}`,
    learn: 'Para aprenderes',
  },

  // Para quem ouve o ecrã. now: brilha, casa, bandeira, sem caminho.
  land: (kind, subject, { star, house, flag, there }) => [`${kinds[kind][1]}, ${subject}`, star && 'brilha', house ? 'com casa' : flag && 'com bandeira', !there && 'sem caminho'].filter(Boolean).join(', '),
  map: 'As terras da ilha',
};
