// Tudo o que o Comboio da História diz em português europeu.

import { EVENTS, yearOf } from '../events.js';
import { TRAINS } from '../together.js';
import shared from '../../together/words/pt.js';

// Cada acontecimento: o artigo, o nome, as palavras curtas do vagão e uma curiosidade.
const events = {
  dinosaurs: ['o', 'fim dos dinossauros', 'Fim dos dinossauros', 'Um asteroide enorme chocou com a Terra. Dos dinossauros, só ficou uma família: as aves.'],
  people: ['o', 'aparecimento dos seres humanos', 'Primeiros humanos', 'As pessoas mais antigas que conhecemos viviam em África, e já usavam o fogo.'],
  caves: ['o', 'início das gravuras do vale do Côa', 'Gravuras do Côa', 'São milhares de desenhos riscados na rocha, ao ar livre. Quase todos são de animais.'],
  farming: ['a', 'invenção da agricultura', 'Agricultura', 'Em vez de procurarem comida, as pessoas começaram a semear trigo e a criar animais.'],
  wheel: ['a', 'invenção da roda', 'Roda', 'As primeiras rodas eram de madeira maciça e muito pesadas.'],
  writing: ['a', 'invenção da escrita', 'Escrita', 'Os sumérios escreviam em placas de barro, com uma cana cortada.'],
  pyramid: ['a', 'construção da Grande Pirâmide', 'Grande Pirâmide', 'Foi o edifício mais alto do mundo durante mais de 3800 anos.'],
  olympics: ['o', 'início dos Jogos Olímpicos na Grécia', 'Jogos de Olímpia', 'Eram em Olímpia, e no início só havia uma prova: uma corrida.'],
  democracy: ['o', 'início da democracia em Atenas', 'Democracia em Atenas', 'Os cidadãos votavam as leis, mas as mulheres e os escravos não podiam votar.'],
  china: ['o', 'primeiro imperador da China', 'Imperador da China', 'Foi enterrado com milhares de soldados de barro, para o guardarem.'],
  augustus: ['o', 'primeiro imperador de Roma', 'Imperador Augusto', 'Chamava-se Augusto, e o mês de agosto tem o nome dele.'],
  pompeii: ['a', 'destruição de Pompeia', 'Pompeia', 'O vulcão Vesúvio tapou a cidade com cinza, e ela ficou escondida durante séculos.'],
  colosseum: ['a', 'abertura do Coliseu de Roma', 'Coliseu de Roma', 'Cabiam lá cerca de 50 mil pessoas, como num grande estádio.'],
  rome: ['a', 'queda de Roma', 'Queda de Roma', 'O último imperador do Ocidente, Rómulo Augusto, era ainda um rapaz.'],
  muslims: ['a', 'chegada dos muçulmanos à Península Ibérica', 'Muçulmanos na Península', 'Deixaram-nos muitas palavras, como azeite, algodão e aldeia.'],
  vikings: ['a', 'chegada dos vikings à América', 'Vikings na América', 'Chegaram lá quase 500 anos antes de Colombo.'],
  portugal: ['a', 'fundação de Portugal', 'Fundação de Portugal', 'Em Zamora, o rei de Leão aceitou que D. Afonso Henriques também fosse rei.'],
  marcopolo: ['a', 'partida de Marco Polo para a China', 'Marco Polo', 'Tinha 17 anos, e só voltou a casa 24 anos depois.'],
  plague: ['a', 'chegada da Peste Negra à Europa', 'Peste Negra', 'Em poucos anos, matou cerca de um terço das pessoas da Europa.'],
  aljubarrota: ['a', 'batalha de Aljubarrota', 'Aljubarrota', 'Conta a lenda que uma padeira também lutou, com a pá do forno.'],
  machupicchu: ['a', 'construção de Machu Picchu', 'Machu Picchu', 'Os incas ergueram esta cidade nos Andes sem usarem rodas nem ferro.'],
  printing: ['a', 'Bíblia de Gutenberg', 'Bíblia de Gutenberg', 'Foi o primeiro grande livro impresso na Europa com letras de metal que se podiam voltar a usar.'],
  columbus: ['a', 'chegada de Colombo à América', 'Colombo na América', 'Ele pensava que tinha chegado à Ásia.'],
  india: ['a', 'chegada de Vasco da Gama à Índia', 'Chegada à Índia', 'A viagem desde Lisboa demorou mais de dez meses.'],
  brazil: ['a', 'chegada de Cabral ao Brasil', 'Chegada ao Brasil', 'Pero Vaz de Caminha contou tudo ao rei numa carta.'],
  monalisa: ['a', 'pintura da Mona Lisa', 'Mona Lisa', 'Foi pintada por Leonardo da Vinci. É pequena: tem 77 centímetros de altura.'],
  world: ['a', 'primeira volta ao mundo', 'Volta ao mundo', 'Partiram cinco navios com Fernão de Magalhães, e só um acabou a volta.'],
  lusiadas: ['a', 'publicação de «Os Lusíadas»', 'Os Lusíadas', 'Luís de Camões conta, em verso, a viagem de Vasco da Gama.'],
  jupiter: ['a', 'descoberta das luas de Júpiter', 'Luas de Júpiter', 'Galileu viu quatro com o seu telescópio. Hoje conhecemos mais de 90.'],
  restoration: ['a', 'Restauração da Independência de Portugal', 'Restauração', 'Acabaram 60 anos de reis espanhóis. É por isso que o 1.º de Dezembro é feriado.'],
  gravity: ['a', 'lei da gravidade de Newton', 'Lei da gravidade', 'A força que faz cair uma maçã é a mesma que prende a Lua à Terra.'],
  earthquake: ['o', 'grande terramoto de Lisboa', 'Terramoto de Lisboa', 'Depois do tremor vieram ondas gigantes e incêndios. A Baixa foi feita de novo, com ruas direitas.'],
  america: ['a', 'independência dos Estados Unidos', 'Estados Unidos', 'Começaram por ser 13 colónias britânicas. Hoje são 50 estados.'],
  balloon: ['a', 'primeira viagem de balão', 'Viagem de balão', 'Antes das pessoas, voaram uma ovelha, um pato e um galo.'],
  france: ['a', 'Revolução Francesa', 'Revolução Francesa', 'O povo de Paris tomou a Bastilha a 14 de julho, que ainda hoje é feriado em França.'],
  vaccine: ['a', 'primeira vacina', 'Primeira vacina', 'Protegia da varíola, uma doença que já não existe.'],
  napoleon: ['a', 'derrota de Napoleão em Waterloo', 'Waterloo', 'Napoleão acabou os seus dias numa ilha no meio do Atlântico, Santa Helena.'],
  ipiranga: ['a', 'independência do Brasil', 'Grito do Ipiranga', 'Foi declarada por D. Pedro, que era filho do rei de Portugal.'],
  train: ['a', 'primeira linha pública de comboios a vapor', 'Comboios a vapor', 'Foi em Inglaterra. Na primeira viagem, centenas de pessoas iam em vagões de carvão.'],
  photo: ['a', 'primeira fotografia', 'Primeira fotografia', 'A máquina teve de ficar parada durante horas para captar a vista de uma janela.'],
  carregado: ['o', 'primeiro comboio em Portugal', 'Comboio em Portugal', 'Foi de Lisboa ao Carregado, com o rei D. Pedro V a bordo.'],
  darwin: ['o', 'livro de Darwin sobre a evolução', 'Livro de Darwin', 'Darwin publicou-o mais de 20 anos depois da sua viagem à volta do mundo.'],
  slavery: ['o', 'fim da escravatura nos Estados Unidos', 'Fim da escravatura', 'Cerca de 4 milhões de pessoas ficaram livres.'],
  phone: ['a', 'invenção do telefone', 'Telefone', 'A primeira frase foi para o ajudante: «Senhor Watson, venha cá.»'],
  bulb: ['a', 'lâmpada elétrica de Edison', 'Lâmpada de Edison', 'Ficou acesa mais de 13 horas seguidas.'],
  car: ['o', 'primeiro automóvel', 'Automóvel', 'Tinha três rodas. A primeira viagem longa foi feita por Bertha Benz, com os filhos.'],
  eiffel: ['a', 'inauguração da Torre Eiffel', 'Torre Eiffel', 'Era para ficar de pé só 20 anos.'],
  vote: ['o', 'voto das mulheres na Nova Zelândia', 'Voto das mulheres', 'Foi o primeiro país do mundo onde as mulheres puderam votar.'],
  cinema: ['a', 'primeira sessão de cinema', 'Cinema', 'Foi em Paris, e cada filme durava menos de um minuto.'],
  plane: ['o', 'primeiro voo de avião', 'Avião', 'Os irmãos Wright voaram durante 12 segundos.'],
  republic: ['a', 'implantação da República em Portugal', 'República em Portugal', 'O último rei foi D. Manuel II, que foi viver para Inglaterra.'],
  titanic: ['o', 'naufrágio do Titanic', 'Titanic', 'Bateu num icebergue logo na primeira viagem.'],
  war: ['o', 'início da Primeira Guerra Mundial', 'Primeira Guerra', 'Durou quatro anos. Portugal entrou na guerra em 1916.'],
  penicillin: ['a', 'descoberta da penicilina', 'Penicilina', 'Alexander Fleming descobriu-a por acaso, num prato com bolor.'],
  pessoa: ['o', 'livro «Mensagem», de Fernando Pessoa', 'Livro de Pessoa', 'Foi o único livro em português que Pessoa publicou em vida.'],
  peace: ['o', 'fim da Segunda Guerra Mundial', 'Fim da Segunda Guerra', 'No mesmo ano nasceu a ONU, para ajudar os países a viver em paz.'],
  everest: ['a', 'primeira subida ao cimo do Evereste', 'Evereste', 'Chegaram lá juntos Tenzing Norgay, um xerpa dos Himalaias, e Edmund Hillary, da Nova Zelândia.'],
  sputnik: ['o', 'primeiro satélite no espaço', 'Sputnik', 'Chamava-se Sputnik e era do tamanho de uma bola de praia.'],
  gagarin: ['a', 'viagem da primeira pessoa ao espaço', 'Gagarin no espaço', 'Iuri Gagarin deu uma volta à Terra em menos de duas horas.'],
  bridge: ['a', 'inauguração da ponte vermelha de Lisboa', 'Ponte sobre o Tejo', 'Só em 1974 passou a chamar-se Ponte 25 de Abril.'],
  moon: ['a', 'chegada à Lua', 'Chegada à Lua', 'As pegadas ainda lá estão, porque na Lua não há vento.'],
  april: ['o', '25 de Abril', '25 de Abril', 'Os soldados puseram cravos nas espingardas, e Portugal voltou a ser livre.'],
  europe: ['a', 'entrada de Portugal na CEE', 'Portugal na CEE', 'Entrou no mesmo dia que Espanha. Hoje a CEE chama-se União Europeia.'],
  wall: ['a', 'queda do Muro de Berlim', 'Queda do Muro', 'O muro dividiu a cidade em duas durante 28 anos.'],
  web: ['o', 'primeiro site da internet', 'Primeiro site', 'Explicava o que era a Web e como se fazia uma página.'],
  mandela: ['a', 'eleição de Nelson Mandela', 'Mandela presidente', 'Depois de 27 anos preso, foi o primeiro presidente negro da África do Sul.'],
  dolly: ['o', 'nascimento da ovelha Dolly', 'Ovelha Dolly', 'Foi o primeiro mamífero copiado a partir de uma célula de um adulto.'],
  expo: ['a', 'exposição dos oceanos em Lisboa', 'Expo em Lisboa', 'Chamava-se Expo 98. O Oceanário, feito para ela, ainda lá está.'],
  euro: ['a', 'chegada das notas de euro', 'Notas de euro', 'Em Portugal, o euro tomou o lugar do escudo.'],
  smartphone: ['o', 'primeiro iPhone', 'Primeiro iPhone', 'Ainda não tinha loja de aplicações: ela só chegou um ano depois.'],
  champions: ['a', 'vitória de Portugal no Europeu de futebol', 'Portugal campeão', 'Éder marcou o golo da final, contra a França, já no prolongamento.'],
  covid: ['o', 'início da pandemia de covid', 'Pandemia de covid', 'As escolas fecharam, e as aulas passaram a ser em casa.'],
};

const capital = text => text.replace(/^«?./, start => start.toUpperCase());
const name = id => events[id][1], the = id => `${events[id][0]} ${name(id)}`, of = id => `d${the(id)}`;

// Antes de haver escrita, ninguém apontava datas: conta-se há quanto tempo foi.
const ago = { dinosaurs: ['há 66 milhões de anos', 'há cerca de 66 milhões de anos'], people: ['há 300 mil anos', 'há cerca de 300 mil anos'], caves: ['há 20 mil anos', 'há mais de 20 mil anos'], farming: ['há 11 mil anos', 'há cerca de 11 mil anos'] };
const year = id => { const y = yearOf(id); return y < 0 ? `${-y} a.\u00a0C.` : y < 500 ? `${y} d.\u00a0C.` : `${y}`; };
const when = id => ago[id]?.[1] ?? `${EVENTS[id].about ? 'por volta de' : 'em'} ${year(id)}`;
// O lugar entre dois vagões. O primeiro e o último lugar só têm um vizinho.
const gap = (before, after) => before && after ? `entre ${the(before)} e ${the(after)}` : before ? `depois ${of(before)}` : `antes ${of(after)}`;

const tickets = n => `${n} ${n === 1 ? 'bilhete' : 'bilhetes'}`;

export default {
  name: id => capital(name(id)),
  label: id => events[id][2],
  fact: id => events[id][3],
  date: id => ago[id]?.[0] ?? year(id),
  when: id => `Foi ${when(id)}.`,
  eras: { prehistory: 'Pré-História', ancient: 'Antiguidade', middle: 'Idade Média', modern: 'Séculos XV a XVIII', century19: 'Século XIX', century20: 'Século XX', century21: 'Século XXI' },

  how: seconds => `Cada vagão é um acontecimento, e o comboio leva-os por ordem: primeiro os mais antigos. Quando chega um vagão novo, tens ${seconds} segundos para descobrir onde entra.`,
  start: 'Preparar o comboio', another: 'Preparar outro comboio', timeline: 'A minha linha do tempo',
  have: (n, all) => n ? `Na tua linha do tempo: ${n} de ${all} acontecimentos` : 'A tua linha do tempo ainda está vazia.',
  step: (n, all) => `Vagão ${n} de ${all}`,
  ask: id => `Onde entra ${the(id)}?`,
  hint: 'Toca no lugar dele no comboio.',
  place: (before, after) => capital(gap(before, after)),
  button: 'Pôr aqui', waiting: 'Escolhe um lugar',

  right: id => `Certo! Foi ${when(id)}.`,
  wrong: (id, before, after) => `Foi ${when(id)}, ${gap(before, after)}.`,
  onward: 'Continuar', leave: 'Dar a partida',

  left: 'O comboio partiu!',
  score: (right, all) => right === all ? `Os ${all} vagões ficaram no sítio certo à primeira. Que viagem!` : right ? `Acertaste no lugar de ${right} de ${all} vagões.` : 'Desta vez não acertaste em nenhum lugar, mas agora já sabes as datas.',
  added: (n, right) => n === right ? n === 1 ? 'É novo na tua linha do tempo.' : 'São todos novos na tua linha do tempo.' : `${n} ${n === 1 ? 'é novo' : 'são novos'} na tua linha do tempo.`,
  whole: 'A linha do tempo está completa!',
  wholeBody: (n, right, total) => `Puseste os ${n} acontecimentos no lugar certo e acertaste em ${right} de ${total} vagões. Parabéns! Podes continuar a preparar comboios sempre que quiseres.`,
  missing: n => n === 1 ? 'Falta 1.' : `Faltam ${n}.`,
  look: 'Toca num acontecimento para saberes mais.',
  ready: 'Voltar',

  // Com amigos. who: um nome à sorte, como PinguimVeloz. n: bilhetes, menos quando se diz.
  friends: {
    ...shared('Comboio da História', { artigo: 'o', robot: 'contra' }),
    about: 'Com amigos, o comboio é o mesmo para todos, e cada um recebe vagões para a sua idade. A tua linha do tempo fica guardada.',
    how: `Põem ${TRAINS} comboios por ordem, um vagão de cada vez. Quem acerta no lugar ganha bilhetes, e no fim ganha quem tiver mais.`,
    needed: 'Falta pelo menos um amigo.',

    train: (n, all) => `Comboio ${n} de ${all}`,
    tickets,
    yours: 'É a tua vez',
    callAbout: n => `Chama o próximo vagão. Se o puseres no lugar certo, ganhas ${tickets(n)}.`,
    call: 'Chamar o vagão',
    won: n => `Ganhaste ${tickets(n)}.`,

    turn: who => `É a vez de ${who}`,
    calling: 'O próximo vagão está quase a chegar.',
    gone: who => `${who} não está aqui. O jogo joga por essa pessoa.`,
    guessAbout: (who, n) => `É a vez de ${who}. Se o teu palpite estiver certo, ganhas ${tickets(n)}.`,
    guessHint: 'Toca no lugar onde o punhas.',
    yourGuess: place => `${place}. É este o teu palpite.`,
    noGuess: 'O tempo para dares o teu palpite acabou.',
    placed: who => `${who} acertou!`, missed: who => `${who} não acertou desta vez.`,
    auto: 'O jogo pôs este vagão no lugar.',
    guessed: n => `O teu palpite estava certo. Ganhaste ${tickets(n)}!`, notGuessed: 'O teu palpite não estava certo.',
    another: 'Vem aí outro.',
    away: 'O jogo está a jogar por ti', awayAbout: 'Estiveste algum tempo sem tocar em nada, e os teus amigos não ficaram à espera.', comeBack: 'Voltar a jogar',

    whoWon: who => `${who} ficou com mais bilhetes!`, youWon: 'Ficaste com mais bilhetes!', draw: 'Empate!',
    both: (right, all) => `Juntos puseram <b>${right} de ${all}</b> vagões no lugar certo.`,
    learn: 'Para aprenderes',
  },

  // Para quem ouve o ecrã.
  train: 'O comboio, do mais antigo para o mais recente', latest: 'Os últimos que puseste na linha do tempo',
  marks: { good: 'acabou de entrar', bad: 'era aqui que entrava', chosen: 'O lugar que escolheste' },
};
