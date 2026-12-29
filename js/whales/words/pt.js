// Tudo o que a Tabuada à Vista diz em português europeu.

const whales = ['a baleia-azul', 'o cachalote', 'a baleia-de-bossa', 'a cria'];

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

  // Para quem ouve o ecrã.
  sea: 'O mar: seis linhas e seis colunas de quadrados',
  squares: { empty: 'só ondas', bubbles: 'bolhas', part: 'parte de uma baleia', found: 'uma baleia inteira', fog: 'nevoeiro, por agora', looking: 'o quadrado escolhido', closed: '' },
};
