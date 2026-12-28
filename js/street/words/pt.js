// Tudo o que a Rua das Contas diz em português europeu. As contas são feitas em js/street/sums.js, e os seus códigos estão aqui em "sums".

// Cada loja: o artigo e o nome; uma coisa barata, no singular e no plural; e uma cara, também.
const shops = {
  bakery: ['a', 'padaria', 'pão', 'pães', 'um bolo de anos', 'bolos de anos'],
  fish: ['a', 'peixaria', 'sardinha', 'sardinhas', 'uma lagosta', 'lagostas'],
  flowers: ['a', 'florista', 'rosa', 'rosas', 'um ramo de flores', 'ramos de flores'],
  books: ['a', 'livraria', 'caderno', 'cadernos', 'um dicionário', 'dicionários'],
  fruit: ['a', 'frutaria', 'maçã', 'maçãs', 'um cabaz de fruta', 'cabazes de fruta'],
  music: ['a', 'loja de música', 'apito', 'apitos', 'uma guitarra', 'guitarras'],
  cheese: ['a', 'queijaria', 'iogurte', 'iogurtes', 'um queijo da serra', 'queijos da serra'],
  toys: ['a', 'loja de brinquedos', 'berlinde', 'berlindes', 'um comboio de madeira', 'comboios de madeira'],
  icecream: ['a', 'gelataria', 'gelado', 'gelados', 'uma torta gelada', 'tortas geladas'],
  hats: ['a', 'chapelaria', 'laço', 'laços', 'um chapéu', 'chapéus'],
  cafe: ['o', 'café', 'chá', 'chás', 'um bule', 'bules'],
  pottery: ['a', 'olaria', 'azulejo', 'azulejos', 'uma jarra', 'jarras'],
  bikes: ['a', 'loja de bicicletas', 'campainha', 'campainhas', 'uma bicicleta', 'bicicletas'],
  clocks: ['a', 'relojoaria', 'pilha', 'pilhas', 'um relógio', 'relógios'],
  tools: ['a', 'drogaria', 'pincel', 'pincéis', 'um berbequim', 'berbequins'],
  chocolate: ['a', 'chocolataria', 'bombom', 'bombons', 'um ovo de Páscoa', 'ovos de Páscoa'],
  sports: ['a', 'loja de desporto', 'bola de ténis', 'bolas de ténis', 'um skate', 'skates'],
  kiosk: ['o', 'quiosque', 'postal', 'postais', 'um guarda-chuva', 'guarda-chuvas'],
};
const feminine = new Set(['sardinha', 'rosa', 'maçã', 'campainha', 'pilha', 'bola de ténis']);
const how = id => feminine.has(shops[id][2]) ? 'Quantas' : 'Quantos';

const name = id => shops[id][1], she = id => shops[id][0] === 'a';
const the = id => `${shops[id][0]} ${name(id)}`, The = id => `${she(id) ? 'A' : 'O'} ${name(id)}`;
const yours = id => she(id) ? 'tua' : 'teu';
const capital = text => text[0].toUpperCase() + text.slice(1);
const one = id => shops[id][2], many = id => shops[id][3], dear = id => shops[id][4], dears = id => shops[id][5];

const number = n => n.toLocaleString('pt-PT', { maximumFractionDigits: 2 });
const euro = (cents, exact = cents % 100 !== 0) => `${(cents / 100).toLocaleString('pt-PT', { minimumFractionDigits: exact ? 2 : 0 })}\u00a0€`;
const coins = n => n === 1 ? '1 moeda' : `${number(n)} moedas`;
const people = ['Tu', 'Ana', 'Rui'], person = who => ['', 'a Ana', 'o Rui'][who], Person = who => ['', 'A Ana', 'O Rui'][who];
const share = { 2: 'metade', 3: 'um terço', 4: 'um quarto', 5: 'um quinto', 6: 'um sexto', 8: 'um oitavo' };
const streets = ['Rua das Contas', 'Largo do Troco', 'Avenida das Tabuadas', 'Praça dos Números'];
const street = n => `${streets[(n - 1) % 4]}${n > 4 ? ` ${Math.ceil(n / 4)}` : ''}`;
const payees = ['', 'à Ana', 'ao Rui'], lose = (fee, payee) => fee ? `pagas ${coins(fee)} ${payee}` : 'não perdes nada';
const shopsOf = n => n === 1 ? '1 loja' : `${n} lojas`;

export default {
  name, the, The, coins, people, street, number, euro, divide: ':',

  how: (seconds, throws) => `Lança o dado e dá a volta à rua. Quando acertas numa conta, compras uma loja ou ganhas uma gorjeta. Um dia tem ${throws} lançamentos, e tens ${seconds} segundos para cada conta.`,
  start: 'Começar o primeiro dia',
  another: n => `Começar o dia ${n}`,
  have: (n, all) => n ? `Tens <b>${n} das ${all}</b> lojas desta rua.` : `Ainda não tens nenhuma das ${all} lojas desta rua.`,
  before: n => `Nas ruas de antes tens mais <b>${shopsOf(n)}</b>.`,
  forSale: 'À venda',
  best: n => `O teu melhor dia: <b>${coins(n)}</b>.`,

  day: n => `Dia ${n}`,
  again: 'Outra volta ao dado',
  standing: id => `Estás ao pé d${the(id)}.`,
  left: n => n === 1 ? 'É o último lançamento do dia.' : `Faltam ${n} lançamentos para o fim do dia.`,
  roll: 'Lançar o dado', rolling: 'A lançar…', walking: n => `Saiu ${n}!`,
  ahead: list => `À tua frente: ${list.map(({ steps, shop, price, owner, who }) => `${steps}, ${name(shop)}, ${owner === null ? `à venda por ${coins(price)}` : who ? `de ${who}` : owner ? `d${person(owner)}` : yours(shop)}`).join('; ')}.`,

  forSaleNow: (n, id) => `Saiu ${n}! ${The(id)} está à venda`,
  arrived: (n, id, owner) => `Saiu ${n}! Chegaste ${she(id) ? 'à' : 'ao'} ${owner ? `${name(id)} d${person(owner)}` : `${yours(id)} ${name(id)}`}`,
  offer: price => `Custa ${coins(price)}. Quando a Ana e o Rui lá forem às compras, pagam-te a ti.`,
  tooDear: (price, have, tip) => `Custa ${coins(price)} e ${have ? `só tens ${number(have)}` : 'não tens nenhuma'}. Ajuda com uma conta na obra e ganhas uma gorjeta de ${coins(tip)}.`,
  payee: who => payees[who],
  help: (tip, fee, payee) => `Há fila na caixa. Se acertares na conta, ganhas uma gorjeta de ${coins(tip)}. Se errares, ${lose(fee, payee)}.`,
  works: (tip, fee, payee) => `Há obras nesta loja. Se acertares na conta, ganhas uma gorjeta de ${coins(tip)}. Se errares, ${lose(fee, payee)}.`,
  serve: sale => `Há clientes à espera. Faz a conta e ganhas ${coins(sale)}.`,
  buy: 'Comprar', pass: 'Seguir caminho', helpNow: 'Ajudar', serveNow: 'Atender',

  fromBefore: 'Esta conta escapou-te noutro dia.',
  stakesBuy: id => `Se acertares, ${the(id)} é ${yours(id)}. Se errares, continua à venda.`,
  stakes: (n, fee, payee) => `Se acertares, ganhas ${coins(n)}. Se errares, ${lose(fee, payee)}.`,
  bought: id => `Certo! ${The(id)} é ${yours(id)}.`,
  earned: n => `Certo! Ganhaste ${coins(n)}.`,
  feePaid: (n, payee) => `Pagaste ${coins(n)} ${payee}.`,
  steps: 'A conta era assim:',
  stillForSale: id => `${The(id)} continua à venda.`,
  paid: (who, id, n) => `${Person(who)} foi ${she(id) ? 'à' : 'ao'} ${yours(id)} ${name(id)} e pagou ${coins(n)}.`,
  took: (who, id) => `${Person(who)} comprou ${the(id)}.`,
  endDay: 'Acabar o dia',
  onward: 'Continuar',

  report: {
    title: n => `Fim do dia ${n}`,
    earned: (all, sales) => !all ? 'Hoje não ganhaste moedas. Amanhã há mais clientes.' : `Hoje ganhaste <b>${coins(all)}</b>${!sales ? '' : sales === all ? ', todas das tuas lojas' : `, ${number(sales)} delas nas tuas lojas`}.`,
    fees: n => `Pagaste ${coins(n)} por contas erradas nas lojas dos vizinhos.`,
    record: 'Foi o teu melhor dia!',
    learn: 'Contas para treinar',
    back: 'Voltam a aparecer a partir de amanhã.',
  },
  full: 'Já não há terrenos à venda!',
  fullBody: (n, mine, all) => `${street(n)}: ficaste com <b>${mine} das ${all}</b> lojas, e são tuas para sempre.`,
  next: (n, all) => `Agora abre uma rua nova e maior: <b>${street(n)}</b>, com ${all} terrenos. Os preços são mais altos, e as contas mais difíceis.`,
  bring: n => `Levas as tuas moedas e recebes mais <b>${number(n)}</b> para começar.`,
  move: 'Ir para lá',
  whole: 'Quatro ruas cheias!',
  wholeBody: (days, shops, right, total) => `Em ${days} dias ficaste com <b>${shopsOf(shops)}</b> e acertaste em <b>${right} de ${total}</b> contas.`,
  wholeNext: (n, all) => `A cidade continua a crescer. A próxima é a <b>${street(n)}</b>, com ${all} terrenos.`,

  // Jogar com amigos. who: o nome de quem joga, ou nada para a Ana.
  friends: {
    ask: 'Só tu ou com amigos?',
    about: 'Com amigos, a rua é uma só e cada um recebe contas para a sua idade. A tua rua fica guardada.',
    alone: 'Só eu', together: 'Com amigos', have: 'Tenho um código',
    enter: 'Escreve o código do convite', digits: 'São seis algarismos.', go: 'Entrar', back: 'Voltar',
    coming: 'A entrar…', again: 'Tentar outra vez',
    problems: {
      none: 'Esse código não abre nenhum jogo. Confirma-o com quem te convidou.',
      started: 'Esse jogo já começou. Pede um convite para o próximo.',
      full: 'Esse jogo já está cheio.',
      busy: 'Há muita gente a entrar ao mesmo tempo. Tenta daqui a um minuto.',
      rules: 'Um dos aparelhos ainda tem a versão antiga do jogo. Fechem a página em todos e voltem a abri-la.',
      offline: 'Não foi possível ligar ao jogo. Vê se tens internet e tenta outra vez.',
      over: 'O jogo com os teus amigos já acabou.',
      left: 'Saíste do jogo. Podes voltar com o mesmo convite.',
    },

    waiting: 'Sala de espera',
    invite: n => n === 0 ? 'Estão todos!' : n === 1 ? 'Convida mais um amigo' : `Convida até ${n} amigos`,
    code: 'Código do convite', send: 'Enviar convite', copied: 'Convite copiado',
    message: code => `Joga comigo na Rua das Contas! O código do convite é ${code}.`,
    you: 'Tu', in: 'Já entrou', free: 'Lugar livre',
    came: who => `${who} entrou.`, went: who => `${who} saiu.`,
    how: throws => `Cada um lança o dado ${throws} vezes. Ganha quem ficar com mais lojas.`,
    safe: 'Só entra quem tiver o convite. Não há conversas: só se veem os nomes à sorte.',
    needed: 'Falta pelo menos um amigo. Se forem só dois, a Ana também joga.',
    start: n => `Começar com ${n}`,
    host: who => `${who} começa o jogo quando estiverem todos.`,

    round: (n, all) => `Volta ${n} de ${all}`,
    yours: 'É a tua vez',
    offer: (price, visit) => `Custa ${coins(price)}. Sempre que alguém lá parar, ganhas ${coins(visit)}.`,
    arrived: (n, id, who) => `Saiu ${n}! Chegaste ${she(id) ? 'à' : 'ao'} ${name(id)} ${who ? `de ${who}` : 'da Ana'}`,
    payee: who => who ? `a ${who}` : 'à Ana',
    help: (tip, visit, fee, who) => `Há fila na caixa. Se acertares na conta, ganhas ${coins(tip)} e ${who ?? 'a Ana'} ganha ${number(visit)}. Se errares, ${lose(fee, who ? `a ${who}` : 'à Ana')}.`,

    turn: who => `É a vez ${who ? `de ${who}` : 'da Ana'}`,
    rolled: n => `Saiu ${n}!`,
    sum: who => `${who} faz uma conta`,
    ifBuys: id => `Se acertar, fica com ${the(id)}.`,
    // payee: nada, se quem recebe és tu.
    ifEarns: (n, fee, payee) => `Se acertar, ganha ${coins(n)}.${!fee ? '' : payee ? ` Se errar, paga ${coins(fee)} ${payee}.` : ` Se errar, paga-te ${coins(fee)}.`}`,
    bought: (who, id) => `${who ?? 'A Ana'} ficou com ${the(id)}!`,
    earned: (who, n) => `${who ? `${who} acertou e` : 'A Ana'} ganhou ${coins(n)}.`,
    missed: who => `${who} não acertou desta vez.`,
    paid: (n, payee) => payee ? `Pagou ${coins(n)} ${payee}.` : `Pagou-te ${coins(n)}.`,
    passed: who => `${who ?? 'A Ana'} seguiu caminho.`,
    visit: (id, n) => `A visita ${she(id) ? 'à' : 'ao'} ${yours(id)} ${name(id)} deu-te ${coins(n)}.`,
    gone: who => `${who} não está aqui. O jogo joga por essa pessoa.`,
    left: 'saiu',
    away: 'O jogo está a jogar por ti', awayAbout: 'Estiveste algum tempo sem tocar em nada, e os teus amigos não ficaram à espera.', comeBack: 'Voltar a jogar',
    while: 'Enquanto esperas:', worth: n => `Vale ${coins(n)}`, gained: n => `Certo! Ganhaste ${coins(n)}.`,
    sending: 'Só um momento…', trouble: 'Sem ligação. A tentar outra vez…',

    over: 'Fim do jogo',
    won: who => `${who ?? 'A Ana'} ficou com mais lojas!`, youWon: 'Ficaste com mais lojas!', draw: 'Empate!',
    shops: shopsOf, shopsAnd: (n, c) => `${shopsOf(n)} e ${coins(c)}`,
    both: (right, all) => `Juntos acertaram em <b>${right} de ${all}</b> contas.`,
    practise: 'Para treinares',
    more: 'Jogar outra vez', leave: 'Sair',
    wants: names => `${names.join(' e ')} ${names.length > 1 ? 'querem' : 'quer'} jogar outra vez.`,
  },

  // id: a loja onde a conta aparece. e: escreve os cêntimos em euros.
  sums: {
    sold: id => (a, b) => `A loja vendeu ${number(a)} ${many(id)} de manhã e ${number(b)} à tarde. ${how(id)} vendeu ao todo?`,
    left: id => (a, b) => `Havia ${number(a)} ${many(id)} e venderam-se ${number(b)}. ${how(id)} sobram?`,
    change: () => (bill, given) => `A conta é ${euro(bill)}. O cliente dá-te ${euro(given)}. Quanto lhe dás de troco?`,
    missing: () => (part, bill) => `A conta é ${euro(bill)}. O cliente já te deu ${euro(part)}. Quanto falta?`,
    boxes: id => (a, b) => `Cada caixa leva ${a} ${many(id)}. ${how(id)} há em ${b} caixas?`,
    coins: () => (value, n) => `O cliente paga com ${n} ${value === 200 ? 'moedas' : 'notas'} de ${euro(value)}. Quanto dinheiro é?`,
    bags: () => (price, n) => `Cada saco custa ${euro(price)}. Quanto custam ${n} sacos?`,
    each: id => (price, n) => `Cada ${one(id)} custa ${euro(price)}. Quanto custam ${n}?`,
    crates: id => (price, n) => `A loja vendeu ${n} ${dears(id)} a ${euro(price)} cada. Quanto recebeu?`,
    twice: id => a => `Um cliente leva ${a} ${many(id)}. O seguinte leva o dobro. ${how(id)} leva?`,
    share: id => (all, k) => `Queres repartir ${all} ${many(id)} por ${k} sacos iguais. ${how(id)} vão em cada saco?`,
    two: () => (a, b) => `O cliente leva duas coisas, uma de ${euro(a)} e outra de ${euro(b)}. Quanto é a conta?`,
    part: id => (k, price) => `${capital(dear(id))} custava ${euro(price)}. Hoje custa ${share[k]} desse preço. Quanto custa agora?`,
    off: id => (p, price) => `${capital(dear(id))} custa ${euro(price)} e tem ${p}% de desconto. Quanto se paga?`,
    up: id => (p, price) => `${capital(dear(id))} custava ${euro(price)} e subiu ${p}%. Quanto custa agora?`,
    of: id => (p, n) => `Hoje vieram ${number(n)} clientes, e ${p}% deles levaram ${many(id)}. Quantos clientes foram?`,
    dropped: id => (from, to) => `O preço de ${dear(id)} baixou de ${euro(from)} para ${euro(to)}. De quanto foi o desconto, em percentagem?`,
    rate: id => (a, total, b) => `${capital(`${a} ${many(id)}`)} custam ${euro(total)}. Quanto custam ${b}?`,
    average: id => (a, b, c) => `Em três dias, a loja vendeu ${a}, ${b} e ${c} ${many(id)}. Qual foi a média por dia?`,
    equal: id => (n, extra, total) => `Um cliente levou ${n} ${many(id)} e um saco de ${euro(extra)}. Pagou ${euro(total)}. Quanto custou cada ${one(id)}?`,
    fraction: id => (a, b, n) => `A loja tinha ${n} ${many(id)} e vendeu ${a}/${b} ${feminine.has(one(id)) ? 'delas' : 'deles'}. ${how(id)} vendeu?`,
    twoOff: id => (p, q, price) => `${capital(dear(id))} custa ${euro(price)}. Tem ${p}% de desconto e, na caixa, mais ${q}% sobre o novo preço. Quanto se paga?`,
    was: id => (p, now) => `Com ${p}% de desconto, ${dear(id)} custa ${euro(now)}. Quanto custava antes?`,
    vat: id => (p, price) => `Sem IVA, ${dear(id)} custa ${euro(price)}. Com ${p}% de IVA, quanto custa?`,
    margin: id => (paid, price) => `A loja compra ${dear(id)} por ${euro(paid)} e vende por ${euro(price)}. Qual é o lucro, em percentagem do que pagou?`,
    interest: () => (sum, p, years) => `A loja põe ${euro(sum)} no banco, a ${p}% ao ano e com juros simples. Quanto rendem em ${years} anos?`,
    split: () => (total, n) => `A conta é ${euro(total)}, e ${n} amigos dividem-na em partes iguais. Quanto paga cada um?`,
    goal: () => (mean, a, b, c) => `A loja quer uma média de ${mean} clientes por dia. Em três dias vieram ${a}, ${b} e ${c}. Quantos têm de vir no quarto dia?`,

    bricks: () => (a, b) => `Chegaram ${a} tijolos vermelhos e ${b} amarelos. Quantos são ao todo?`,
    wall: () => (all, done) => `Uma parede leva ${all} tijolos. Já lá estão ${done}. Quantos faltam?`,
    fence: () => side => `O terreno é um quadrado com ${side} m de lado. Quantos metros tem a cerca à volta?`,
    area: () => (w, h) => `O terreno é um retângulo de ${w} m por ${h} m. Qual é a área?`,
    around: () => (w, h) => `O terreno é um retângulo de ${w} m por ${h} m. Quantos metros tem a cerca à volta?`,
    triangle: () => (b, h) => `O terreno é um triângulo com ${b} m de base e ${h} m de altura. Qual é a área?`,
    floor: () => (w, h, price) => `O chão mede ${w} m por ${h} m, e cada metro quadrado custa ${euro(price)}. Quanto custa o chão todo?`,
    scale: () => (mm, k) => `Numa planta à escala 1:${k}, uma parede tem ${number(mm / 10)} cm. Quantos metros tem na realidade?`,

    buy: id => (have, price) => `Tens ${coins(have)} e ${the(id)} custa ${number(price)}. Com quantas ficas?`,
    pay: id => (price, given) => `${The(id)} custa ${coins(price)} e dás ${number(given)}. Quantas recebes de troco?`,
    buyOff: id => (p, price) => `${The(id)} custa ${coins(price)} e hoje tem ${p}% de desconto. Quantas moedas pagas?`,
    minus: () => (a, b) => `Quanto é ${number(a)} − ${number(b)}?`,
  },
};
