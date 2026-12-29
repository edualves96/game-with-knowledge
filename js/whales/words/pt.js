// Tudo o que a Tabuada à Vista diz em português europeu.

import { SUMS } from '../together.js';
import shared from '../../together/words/pt.js';

const whales = ['a baleia-azul', 'o cachalote', 'a baleia-de-bossa', 'a cria'], yours = ['a tua baleia-azul', 'o teu cachalote', 'a tua baleia-de-bossa', 'a tua cria'];
const some = n => `${n} ${n === 1 ? 'baleia' : 'baleias'}`, sums = n => `${n} ${n === 1 ? 'conta' : 'contas'}`;

export default {
  how: seconds => `Há quatro baleias escondidas neste mar. Cada quadrado é uma conta: se acertares, espreitas esse quadrado com o óculo. Tens ${seconds} segundos para cada conta.`,
  start: 'Partir para o mar', another: 'Ir para outro mar', table: 'A minha tabuada',
  have: (n, all) => n ? `Na tua tabuada: ${n} de ${all} contas` : 'A tua tabuada ainda está vazia.',
  step: (n, all) => `Baleias: ${n} de ${all}`,

  where: 'Onde vais espreitar?',
  hint: 'Toca num quadrado. A conta é o número da linha vezes o número da coluna.',
  signs: 'Bolhas querem dizer que há uma baleia mesmo ao lado.',
  ask: (a, b) => `Quanto é ${a} × ${b}?`,
  stakes: 'Se acertares, espreitas esse quadrado.',

  right: sum => `Certo! ${sum}.`,
  empty: 'Aqui só há ondas.',
  bubbles: 'Há bolhas: está uma baleia mesmo ao lado!',
  part: 'É uma baleia! O resto dela está mesmo ao lado.',
  found: i => `Encontraste ${whales[i]}!`,
  alone: 'As baleias não se encostam, por isso à volta dela não há mais nenhuma.',
  fog: 'O nevoeiro tapou esse quadrado. Volta lá depois da próxima conta.',
  again: 'Não faz mal: podes tentar outra vez.',
  onward: 'Escolhe outro quadrado.',

  done: 'Encontraste as quatro baleias!',
  score: (right, all) => right === all ? `Fizeste ${all} contas e acertaste em todas. Que vista tão boa!` : `Fizeste ${all} contas e acertaste em ${right}.`,
  added: n => `A tua tabuada tem mais ${n} ${n === 1 ? 'conta' : 'contas'}.`,
  whole: 'Já sabes a tabuada toda!',
  wholeBody: (n, right, total) => `Acertaste nas ${n} contas da tua tabuada. No jogo todo foram ${right} respostas certas em ${total}. Parabéns! Podes continuar à procura de baleias sempre que quiseres.`,

  look: 'Aqui ficam as contas em que já acertaste.',
  review: n => n === 1 ? 'O <b>?</b> é uma conta que falhaste. Vai voltar a aparecer.' : 'Os <b>?</b> são contas que falhaste. Vão voltar a aparecer.',
  times: 'Tabuada: linhas vezes colunas', missed: 'a rever', missing: 'por descobrir',
  ready: 'Voltar',

  // Com um amigo. who: um nome à sorte, como PinguimVeloz. i: qual das quatro baleias.
  friends: {
    ...shared('Tabuada à Vista', { pair: true, robot: 'contra' }),
    about: 'Com um amigo, cada um esconde as suas baleias e procura as do outro, com contas para a sua idade. A tua tabuada fica guardada.',
    how: `Cada um esconde quatro baleias e procura as do outro, os dois ao mesmo tempo. Têm ${SUMS} contas cada um, por isso não é preciso ter pressa.`,
    needed: 'Falta um amigo.',

    hide: 'Esconde as tuas baleias',
    hideHow: 'Toca numa baleia e depois no sítio para onde vai. Toca outra vez nela para a virares.',
    hideTap: 'Agora estão à sorte. Muda as que quiseres.',
    hidden: 'Ficam aqui', shuffle: 'Baralhar',
    picked: i => `Escolheste ${whales[i]}. Para onde vai?`,
    moved: i => `Mudaste ${whales[i]}.`,
    pickFirst: 'Toca primeiro numa baleia.',
    noRoom: i => `Aí não cabe ${whales[i]}: as baleias não se encostam.`,
    waitHide: who => `${who} ainda está a esconder as baleias`,
    waitHideAbout: n => `Depois, cada um tem ${sums(n)} para encontrar as baleias do outro.`,

    search: who => `As baleias de ${who} estão neste mar. A conta é o número da linha vezes o número da coluna.`,
    sums: n => n === 1 ? 'Falta 1 conta' : `Faltam ${n} contas`,
    whales: some,
    noMore: 'Acabaram as tuas contas',
    onward: 'Continuar',
    rest: who => `${who} ainda anda à procura`,
    restAbout: (who, n, all) => `Encontraste ${some(n)} com ${sums(all)}. Este é o teu mar, e os círculos são os sítios onde ${who} já viu uma baleia.`,
    news: { hidden: who => `${who} já escondeu as baleias`, whole: (who, i) => `${who} encontrou ${yours[i]}`, finished: who => `${who} já acabou de procurar`, away: who => `${who} saiu`, back: who => `${who} voltou` },

    whoWon: who => `${who} ganhou!`, youWon: 'Ganhaste!', draw: 'Empate!',
    did: (n, all) => `${some(n)}, ${sums(all)}`,
    fewer: 'Encontraram as mesmas baleias, e ganha quem precisou de menos contas.',
    both: (right, all) => `Juntos acertaram em <b>${right} de ${all}</b> contas.`,
    practise: 'Para treinares',

    sea: 'O teu mar: seis linhas e seis colunas de quadrados',
    square: (row, col, i, seen) => `linha ${row}, coluna ${col}: ${i < 0 ? 'só água' : whales[i]}${seen ? ', já visto' : ''}`,
  },

  // Para quem ouve o ecrã.
  sea: 'O mar: seis linhas e seis colunas de quadrados',
  squares: { empty: 'só ondas', bubbles: 'bolhas', part: 'parte de uma baleia', found: 'uma baleia inteira', fog: 'nevoeiro, por agora', looking: 'o quadrado escolhido', closed: '' },
};
