// Todas as palavras das páginas em português de Portugal. As dos jogos estão em js/lang/pt.js.
// Depois de mudar alguma coisa aqui, corre: npm run release
// [estas palavras|learn] passam a ser uma ligação para a página "learn" na mesma língua.

import { BANDS, LINKS, POINTS, RULES } from '../js/config.js';
import { MATCH, STARS, STARS_NEEDED } from '../js/football/config.js';
import { HALF, KICKS } from '../js/football/together.js';
import { DAYS } from '../js/postcards/engine.js';
import { MAPS } from '../js/postcards/facts.js';
import { MOST as POSTIES } from '../js/postcards/together.js';
import { THROWS, plots } from '../js/street/engine.js';
import { MOST as ISLANDERS, QUESTIONS as SHARED } from '../js/island/together.js';
import { MOST, ROUNDS } from '../js/street/together.js';
import { landsOf } from '../js/island/engine.js';
import { ANIMALS } from '../js/footprint/animals.js';
import { CARDS, STEPS } from '../js/footprint/engine.js';
import { ALL } from '../js/express/events.js';
import { FIRST, PLACED } from '../js/express/engine.js';
import { GUESSED, MOST as RIDERS, PLACED as TICKETS, TRAINS } from '../js/express/together.js';
import { TRAILS } from '../js/footprint/together.js';
import { SUMS } from '../js/whales/together.js';
import { SIDE, total as sums } from '../js/whales/engine.js';
import { SLOW, TRIES, read } from '../js/lighthouse/engine.js';
import hidden from '../js/lighthouse/words/pt.js';
import words from '../js/lang/pt.js';

const HIDDEN = Object.values(hidden.lists).reduce((n, list) => n + read(list).length, 0); // the words of Word Lighthouse

const link = (url, text) => `<a href="${url}">${text}</a>`;
const ages = BANDS.map(b => words.bands[b.id]);
const [six, ten, fourteen, eighteen] = BANDS.map(b => b.seconds);
const times = `${six} segundos dos 6 aos 9 anos, ${ten} dos 10 aos 13, ${fourteen} dos 14 aos 17 e ${eighteen} a partir dos 18`;

export default {
  code: 'pt', html: 'pt-PT', locale: 'pt_PT', label: 'Português', path: 'pt/', manifest: 'manifest.pt.webmanifest', installed: 'GOK',
  name: words.app,
  skip: 'Saltar para o conteúdo',
  trouble: ['A atualizar os jogos…', 'Tenta de novo daqui a uns minutos.'],
  noscript: 'Os jogos precisam de JavaScript. Liga-o no teu navegador e abre esta página outra vez.',

  games: {
    title: 'Escolhe um jogo',
    play: 'Jogar', how: 'Como se joga',
    town: {
      name: words.title, about: 'Constrói uma vila, da Idade das Trevas à Idade Imperial. Cada edifício começa com uma pergunta.',
      facts: 'Cerca de 2 h 40 min, de uma vez ou aos poucos.',
      picture: 'Uma vila ao pôr do sol, com um castelo, uma biblioteca, um moinho e um porto.',
    },
    football: {
      name: words.football.title, about: 'Vai da equipa da aldeia à grande taça. Cada passe, cada corte e cada remate é uma pergunta.',
      facts: 'Partidas de cerca de 4 minutos. Só tu, com um amigo ou contra o computador.',
      picture: 'Um campo de futebol visto de cima, em que os jogadores são caricas com cara.',
    },
    postcards: {
      name: words.postcards.title, about: 'Entrega postais pela Europa e por África. Cada resposta certa leva-te ao país seguinte.',
      facts: 'Viagens de cerca de 4 minutos. Só tu, com amigos ou contra o computador.',
      picture: 'Um mapa da Europa com um carteiro de madeira, o caminho que já fez e uma caixa de correio vermelha.',
    },
    street: {
      name: words.street.title, about: 'Lança o dado, dá a volta à rua e compra as lojas. Cada compra e cada cliente é uma conta.',
      facts: 'Dias de cerca de 4 minutos. Só tu ou com amigos.',
      picture: 'Uma rua redonda vista de cima, com lojas, terrenos à venda, um dado no meio e três bonecos a passear.',
    },
    island: {
      name: words.island.title, about: 'Cada terra da ilha tem um tema. Acerta, junta madeira, pedra e trigo, e faz caminhos e casas.',
      facts: 'Ilhas de cerca de 5 a 10 minutos. Só tu, com amigos ou com o computador.',
      picture: 'Uma ilha verde vista de cima, com florestas, montanhas, campos de trigo, casas de telhado vermelho e um barco no porto.',
    },
    footprint: {
      name: words.footprint.title, about: 'Lê a pista e vira os animais que não são assim, até ficar só um: o que deixou a pegada.',
      facts: 'Pegadas de cerca de 2 minutos. Só tu, com um amigo ou com o computador.',
      picture: 'Cartas com caras de animais numa clareira. Duas estão viradas e têm uma pegada nas costas.',
    },
    express: {
      name: words.express.title, about: 'Descobre onde entra cada vagão, do mais antigo para o mais recente, e enche a tua linha do tempo.',
      facts: 'Comboios de cerca de 2 minutos. Só tu, com amigos ou contra o computador.',
      picture: 'Um comboio vermelho entre montes verdes, com vagões que levam uma pirâmide, um barco à vela e a Torre Eiffel. Um lugar está vazio e tem um ponto de interrogação.',
    },
    whales: {
      name: words.whales.title, about: 'Cada quadrado do mar é uma conta da tabuada. Acerta e espreita lá para dentro: há quatro baleias escondidas.',
      facts: 'Mares de cerca de 3 minutos. Só tu, com um amigo ou contra o computador.',
      picture: 'Um mar dividido em quadrados, com números em cima e ao lado. Vê-se uma baleia-azul, parte de outra baleia, bolhas e um quadrado amarelo com um ponto de interrogação.',
    },
    lighthouse: {
      name: words.lighthouse.title, about: 'Descobre a palavra escondida com uma pista. As lâmpadas dizem-te que letras estão certas.',
      facts: 'Uma palavra nova por dia, e mais para treinar.',
      picture: 'Um farol às riscas vermelhas e brancas, de noite. Na luz dele há duas filas de lâmpadas com letras: umas acesas, outras a meia luz e outras apagadas.',
    },
    next: { name: 'Próximo jogo', about: 'Ainda é segredo.' },
  },

  ranking: {
    title: 'Uma classificação para todos os jogos',
    about: 'Começa um jogo e recebes um nome à sorte, como GuardanapoMaluco. Cada resposta certa dá-te pontos.',
  },

  calm: {
    title: 'Feito para jogar com calma',
    facts: questions => [
      ['Nada para comprar', 'Não há anúncios nem registo, e ninguém ganha por pagar.'],
      ['Perguntas para a tua idade', `Escolhes ${ages[0]}, ${ages[1]}, ${ages[2]} ou ${ages[3]}, e as perguntas mudam contigo.`],
      ['Tempo para pensar', `Cada pergunta dá-te de ${eighteen} a ${six} segundos, conforme a idade. Entre perguntas, para quando quiseres e continua noutro dia.`],
      [`Mais de ${questions} perguntas`, 'Geografia, história, ciência, arte e música, desporto, natureza e números.'],
    ],
    install: 'Instalar neste dispositivo',
  },

  footer: {
    label: 'Mais páginas',
    games: 'Todos os jogos',
    code: 'Ver o código',
    note: 'Os nossos jogos inspiram-se em videojogos e jogos de tabuleiro conhecidos, com uma variante para aprender. Somos um projeto independente, sem ligação aos criadores desses jogos.',
  },

  pages: {
    home: {
      slug: '',
      title: 'Jogos de cultura geral grátis | Joga com o Conhecimento',
      description: 'Jogos educativos online e grátis, a partir dos 6 anos. Constrói uma vila, faz carreira no futebol, viaja pela Europa e por África ou enche uma rua de lojas.',
      heading: 'Jogos de cultura geral em\u00a0que o\u00a0que\u00a0sabes te leva mais longe',
      intro: 'Constrói uma vila, faz carreira no futebol, entrega postais pela Europa e por África, compra lojas, enche uma ilha de casas, segue pegadas de animais, põe a história por ordem, procura baleias com a tabuada ou descobre a palavra do dia. Jogos educativos grátis e sem anúncios, a partir dos 6 anos.',
      picture: 'Uma vila numa colina verde, com bonecos de madeira a jogar à bola ao lado.',
      faq: 'Perguntas frequentes',
      questions: [
        ['É mesmo grátis?', 'Sim. Não há nada para comprar e não há anúncios.'],
        ['São jogos educativos?', 'Sim. Enquanto jogas, treinas geografia, história, ciência, arte, desporto, natureza e contas. Vê [o que se aprende em cada idade|learn].'],
        ['Como são as perguntas?', 'Vão das muito fáceis às mesmo difíceis. Vê aqui [100 delas, com as respostas|questions].'],
        ['Posso mudar a dificuldade das perguntas?', 'Sim, no menu de cada jogo, ao escolher outra idade. Nesse caso, esse jogo começa do princípio.'],
        ['Quanto tempo tenho para responder?', `Depende da idade que escolheste: ${times}. Se precisares de mais tempo para ler, o menu de cada jogo dá-te o dobro. Se o tempo acabar, conta como uma resposta errada. O tempo continua a contar se fechares o jogo a meio de uma pergunta, por isso para entre duas.`],
        ['Posso escolher os temas das perguntas?', `Sim, no menu da ${words.title}, do ${words.football.title} e da ${words.island.title}: só história, por exemplo, ou história e ciência. Vale para os três e podes mudar quando quiseres. A ${words.postcards.title} é sempre sobre geografia, a ${words.street.title} é só de contas, a ${words.footprint.title} é só de animais, o ${words.express.title} é só de história, a ${words.whales.title} é só da tabuada e o ${words.lighthouse.title} é só de palavras. Para um trabalho de casa, há [ligações com os temas, a idade e o tempo já escolhidos|teachers].`],
        ['As perguntas são as mesmas em todos os jogos?', `A ${words.title}, o ${words.football.title} e a ${words.island.title} usam as mesmas, mas cada um dá-te primeiro as que ainda não viste nos outros. As da ${words.postcards.title} são outras: vêm do mapa. As contas da ${words.street.title} são feitas na altura, a ${words.footprint.title} tem pistas em vez de perguntas, o ${words.express.title} tem vagões para pôr por ordem, a ${words.whales.title} tem a tabuada, e o ${words.lighthouse.title} tem palavras escondidas.`],
        ['Posso jogar com amigos?', `Sim, em sete jogos, cada um no seu dispositivo. Na [${words.street.title}|street], na [${words.island.title}|island], na [${words.postcards.title}|postcards] e no [${words.express.title}|express] podem ser até ${MOST}. No [${words.football.title}|football], na [${words.footprint.title}|footprint] e na [${words.whales.title}|whales] são dois. Na ilha e na pegada jogam todos na mesma equipa, e nos outros ganha quem se sair melhor. Os outros dois jogos são para uma pessoa.`],
        ['E se não tiver com quem jogar?', `Podes jogar com o computador em seis jogos. É um adversário no [${words.football.title}|football], na [${words.postcards.title}|postcards], no [${words.express.title}|express] e na [${words.whales.title}|whales], e um colega de equipa na [${words.island.title}|island] e na [${words.footprint.title}|footprint]. Acerta mais ou menos vezes conforme a idade que escolheste, espera por ti e funciona sem internet. Na [${words.street.title}|street], quando jogas sozinho, as lojas dos vizinhos já são do computador.`],
        ['Posso jogar noutro dispositivo?', `A tua vila, sim. No menu da ${words.title}, «Ver o meu código» transforma-a num código. No outro dispositivo, escolhe «Tenho um código» e cola-o. O teu nome, os teus pontos e, para já, os outros jogos ficam no dispositivo onde começaste.`],
        ['Para que servem os pontos?', `Para a classificação, que é a mesma em todos os jogos. Cada resposta certa vale ${POINTS} pontos, seja qual for a tua idade, e no ${words.lighthouse.title} cada letra da palavra descoberta conta como uma resposta. Não compram nada e ninguém os pode comprar.`],
        ['Posso escolher o meu nome?', 'Não. Os jogos escolhem-no à sorte, para ninguém escrever o nome verdadeiro nem palavras feias. Nunca muda, a não ser que apagues os dados do navegador. Se já houver alguém com o mesmo, o teu leva um número.'],
        ['O que já fiz nos jogos pode desaparecer?', 'Pode, se apagares os dados do navegador ou jogares numa janela privada, porque só está guardado neste navegador. Alguns navegadores também apagam os dados de sites que não abres há algum tempo. Para não perderes a vila, guarda uma cópia do código dela.'],
        ['Funciona sem internet?', 'Sim, depois de o abrires uma vez com ligação. Só a classificação e os jogos com amigos precisam dela.'],
        ['Como o instalo?', 'No menu do navegador, escolhe «Instalar» ou «Adicionar ao ecrã principal». No iPhone e no iPad, está no botão Partilhar.'],
        ['Encontrei um erro numa pergunta. E agora?', 'Obrigado por reparares! Abre o menu desse jogo e escolhe «Avisar de um erro». Não precisas de conta, e só quem faz os jogos lê o que escreveres.'],
      ],
    },

    town: {
      slug: 'jogo-de-construir-cidades/', label: words.title,
      title: 'Era das Missões: jogo de construir cidades online grátis',
      description: 'Um jogo de construir cidades em que cada passo é uma missão: uma pergunta de cultura geral. Grátis, online, sem anúncios, a partir dos 6 anos.',
      heading: 'Era das Missões: um jogo de construir cidades com missões',
      intro: 'Começas com uma casa e um campo vazio. Cada resposta certa dá início a uma obra, melhora um edifício ou leva a tua vila à Idade seguinte.',
      sections: [
        ['Como se joga?', 'Toca num terreno, escolhe Construir e responde a uma pergunta. Se acertares, a obra começa. Os edifícios produzem recursos, e com eles constróis mais, melhoras o que já tens e avanças de Idade.'],
        ['Quais são as missões?', 'Tudo o que quiseres para a tua vila: um edifício novo, um melhor, mais soldados, uma caçada, um ataque ou a Idade seguinte. Para cada uma respondes a uma pergunta de cultura geral e, num ataque, a três.'],
        ['As quatro Idades', `A tua vila cresce da ${words.ages[0]} à ${words.ages[1]}, à ${words.ages[2]} e à ${words.ages[3]}. Cada uma traz novos edifícios e outra hora do dia, até a Grande Biblioteca abrir e a tua cidade ficar completa.`],
        ['Para que servem os soldados?', 'Para trazerem mais recursos. No Quartel, cada resposta certa treina mais soldados. Envia-os à caça, para trazerem cereal, ou, a partir da Idade Feudal, ao ataque a inimigos. Ninguém ataca a tua vila.'],
        ['Quanto tempo demora uma obra?', `${RULES.buildMinutes} minutos. Enquanto esperas, podes responder a mais perguntas: uma resposta certa tira ${RULES.speedUpRight * 100}% desse tempo e uma errada acrescenta ${RULES.slowDownWrong * 100}%.`],
        ['O que acontece se eu errar?', `Ao começar uma obra, nada: tentas outra pergunta. Ao acelerar, a obra demora um pouco mais. Ao melhorar um edifício, perdes ${RULES.evolveWrongLoss * 100}% do recurso que ele produz. Num ataque, um soldado volta para casa. Se o tempo acabar, é igual. Nunca perdes edifícios.`],
        ['A vila continua quando fecho o jogo?', 'Sim. As obras avançam e os edifícios continuam a produzir. Volta quando quiseres.'],
        ['Quanto tempo demora o jogo todo?', 'Cerca de 2 horas e 40 minutos se acertares em tudo, e mais se fores errando. Não tens de o fazer de uma só vez.'],
      ],
    },

    football: {
      slug: 'jogo-de-futebol/', label: words.football.title,
      title: 'Conhecimento Tático: quiz de futebol online grátis',
      description: 'Leva um jogador da equipa da aldeia à Taça do Planeta, ou joga contra um amigo. Cada passe, corte e remate é uma pergunta. Grátis e online, desde os 6 anos.',
      heading: 'Conhecimento Tático: um quiz de futebol em que as respostas certas dão golos',
      intro: 'Começas num campo enlameado de aldeia. As respostas certas fazem avançar a bola, marcam golos e recuperam-na, e os bons jogos trazem clubes melhores.',
      sections: [
        ['Como se joga uma partida?', `Um jogo tem ${MATCH.questions} perguntas, cada uma com o seu tempo para responder. Com a bola, escolhes a quem passar: cada lado tem o seu tema. Uma resposta certa aproxima a bola da baliza deles e, perto da baliza, é golo. Uma errada, ou o fim do tempo, dá a bola à outra equipa, e aí uma resposta certa recupera-a. Se errares ${MATCH.theirSteps} seguidas enquanto a bola é deles, eles marcam.`],
        ['As perguntas são sobre futebol?', 'Algumas são, mas a maioria não. São de cultura geral: geografia, história, ciência, arte e música, desporto, natureza e números. Antes de cada passe, escolhes entre dois temas. No menu também podes ficar só com os que quiseres.'],
        ['Como chego a um clube melhor?', `Com estrelas. Uma vitória vale ${STARS.win}, um empate ${STARS.draw} e uma derrota ${STARS.loss}, por isso avanças sempre. Com ${STARS_NEEDED} estrelas, um clube melhor convida-te. Depois de quatro clubes vem a Seleção Nacional e, com ela, a Taça do Planeta.`],
        ['Para que servem as moedas?', 'Para o aspeto do teu jogador: cabelo, chuteiras e festejos dos golos. Nunca ajudam a ganhar.'],
        ['E se eu perder um jogo da taça?', 'Podes repeti-lo, e a tua equipa ajuda-te um pouco mais de cada vez.'],
        ['Quanto tempo demora até levantar a taça?', 'Cerca de uma hora e meia se acertares na maioria das perguntas, e mais se fores errando. Um jogo dura uns 4 minutos, e podes parar entre duas perguntas e continuar depois.'],
        ['Dá para jogar com amigos?', `Sim, com um amigo, cada um no seu dispositivo e com a sua equipa. Escolhe «Com um amigo» e envia o convite, que é uma ligação ou um código de seis algarismos. Quem tem a bola escolhe um lado, e o outro escolhe o lado que fecha, sem saber qual foi. Depois respondem os dois ao mesmo tempo, cada um a uma pergunta para a sua idade. Uma resposta certa faz avançar a bola, e a segunda seguida é golo, a não ser que o outro feche esse lado e também acerte. São ${HALF} perguntas em cada parte, e um empate vai a penáltis, no máximo ${KICKS} para cada um. Dura cerca de 6 minutos, e a tua carreira fica guardada para depois. E se ninguém puder jogar agora, escolhe «Contra o computador».`],
        ['Os clubes são verdadeiros?', 'Não. Os clubes, os jogadores e os países são todos inventados.'],
      ],
    },

    postcards: {
      slug: 'jogo-de-geografia/', label: words.postcards.title,
      title: 'Jogo de geografia: capitais e bandeiras, Europa e África',
      description: 'Um jogo de geografia online e grátis: entrega postais pela Europa e por África e aprende os países, as capitais e as bandeiras. Desde os 6 anos.',
      heading: 'Rota dos Postais: um jogo de geografia para conhecer a Europa e África',
      intro: 'Tens um saco de postais para entregar. Cada resposta certa leva-te ao país seguinte, e pelo caminho aprendes onde fica, qual é a capital e como é a bandeira.',
      sections: [
        ['Como se joga?', `Uma viagem dura ${DAYS} dias, com uma pergunta por dia. Em cada paragem, escolhes o país vizinho para onde queres ir e respondes a uma pergunta sobre ele. Se acertares, segues para lá. Se errares, ou se o tempo acabar, vês a resposta certa, passa um dia e tentas outra vez. O objetivo é entregar todos os postais que conseguires.`],
        ['Que perguntas aparecem?', 'Onde fica um país no mapa, como se chama, qual é a capital e qual é a bandeira. A partir dos 14 anos, aparecem também as fronteiras, as línguas, os rios das capitais e a forma dos países.'],
        ['Que países tem o mapa?', `Os ${MAPS.af.countries.length} países de África e ${MAPS.eu.countries.length} da Europa, da Islândia à Turquia. Escolhes um dos dois mapas e podes trocar entre viagens, sem perderes nada. Dos 6 aos 9 anos começas com os mais conhecidos: ${MAPS.eu.levels[0].length} na Europa e ${MAPS.af.levels[0].length} em África. Os outros aparecem quando já conheceres bem os primeiros. A partir dos 14 anos estão lá todos desde o início.`],
        ['Para que serve o passaporte?', 'Para veres o que já sabes. Cada país tem três carimbos: onde fica, a capital e a bandeira. O que ainda trocas volta a aparecer nas viagens seguintes, até o saberes. Os carimbos nunca se perdem.'],
        ['O que acontece quando entrego um postal?', 'Recebes um postal desse país, com um desenho e uma curiosidade verdadeira. Fica guardado no teu passaporte.'],
        ['Dá para jogar com amigos?', `Sim, até ${POSTIES} pessoas, cada uma no seu dispositivo. Escolhe «Com amigos», depois a Europa ou África, e envia o convite, que é uma ligação ou um código de seis algarismos. Partem todos do mesmo país, com os mesmos postais, e viajam ao mesmo tempo, cada um pelo seu caminho e com perguntas para a sua idade. Todos têm ${DAYS} dias, por isso não é preciso ter pressa. Ganha quem entregar mais postais e, se entregarem os mesmos, quem acertar em mais perguntas. No mapa vês por onde anda cada um. O teu passaporte fica como estava. E se ninguém puder jogar agora, escolhe «Contra o computador».`],
        ['Quanto tempo demora?', 'Uma viagem dura cerca de 4 minutos, e podes parar entre duas perguntas. Para juntares todos os carimbos de um dos mapas, conta com 30 a 60 viagens, conforme o que já souberes.'],
        ['Vai haver mais mapas?', 'Sim. Queremos juntar o resto do mundo, um continente de cada vez.'],
      ],
    },

    street: {
      slug: 'jogo-de-matematica/', label: words.street.title,
      title: 'Jogo de matemática: contas, tabuada e percentagens',
      description: 'Um jogo de matemática online e grátis, só para ti ou com amigos: acerta nas contas e compra as lojas da rua. Tabuada, trocos e percentagens, desde os 6 anos.',
      heading: 'Rua das Contas: um jogo de matemática com lojas, clientes e trocos',
      intro: 'Dás a volta a uma rua cheia de terrenos à venda. Cada conta certa dá-te uma loja ou umas moedas, até não sobrar nenhum terreno.',
      sections: [
        ['Como se joga?', `Lanças o dado e andas pela rua. Se paraste num terreno à venda, uma conta certa dá-te a loja, e as moedas são as do jogo. Se a loja já for de alguém, ajudas na caixa e ganhas uma gorjeta, ou pagas uma taxa se errares. Um dia tem ${THROWS} lançamentos.`],
        ['Que contas aparecem?', 'Dos 6 aos 9 anos, somas, subtrações e trocos em euros. Dos 10 aos 13, tabuada, divisões, dinheiro com cêntimos e áreas. A partir dos 14, percentagens, descontos, médias, frações e escalas. Para adultos há também IVA, juros e margens de lucro. De rua para rua, ficam mais difíceis.'],
        ['E se eu errar?', 'Num terreno à venda, ou numa loja tua, não perdes nada. Na loja de um vizinho ou de um amigo, pagas-lhe uma taxa. O jogo diz-te quanto é antes de responderes, e nunca é mais do que as moedas que tens. As tuas lojas ficam sempre contigo. Vês a conta feita passo a passo, e a partir do dia seguinte ela volta a aparecer, até a acertares. Se o tempo acabar, é igual.'],
        ['Quem são a Ana e o Rui?', 'São os teus vizinhos, e quem joga por eles é o jogo. Também compram lojas e, quando vão às tuas, pagam-te. Nas deles, ganhas uma gorjeta se acertares na conta e pagas uma taxa se errares.'],
        ['Dá para jogar com amigos?', `Sim, até ${MOST} pessoas na mesma rua, cada uma no seu dispositivo. Escolhe «Com amigos» e envia o convite, que é uma ligação ou um código de seis algarismos. Cada um recebe contas e tempo para a sua idade e lança o dado ${ROUNDS} vezes. No fim, ganha quem tiver mais lojas. Se forem só dois, a Ana também joga. A tua rua fica guardada para depois.`],
        ['O que faço enquanto os meus amigos jogam?', 'Vês o que lhes acontece e podes fazer uma conta pequena, que vale 1 moeda. Um jogo a dois dura cerca de 6 minutos e um a quatro cerca de 12.'],
        ['E se alguém sair a meio?', 'O jogo joga por essa pessoa, para ninguém ficar à espera. Se ela quiser voltar, basta abrir outra vez o convite.'],
        ['O que acontece quando a rua fica cheia?', `As tuas lojas ficam tuas para sempre e mudas para uma rua maior. A primeira tem ${plots(1)} terrenos e a quarta tem ${plots(4)}. Com quatro ruas cheias ganhaste o jogo, mas podes continuar.`],
        ['Quanto tempo demora?', 'Um dia dura cerca de 4 minutos, e podes parar entre duas contas. As quatro ruas levam mais ou menos uma hora, e mais se fores errando.'],
        ['As moedas são de verdade?', 'Não. Só existem dentro do jogo, ganham-se a acertar e ninguém as pode comprar.'],
      ],
    },

    island: {
      slug: 'quiz-de-cultura-geral/', label: words.island.title,
      title: 'Quiz de cultura geral grátis: Ilha dos Saberes',
      description: 'Um quiz de cultura geral, só para ti ou com amigos: as respostas certas dão madeira, pedra e trigo para encher uma ilha de casas. Grátis, desde os 6 anos.',
      heading: 'Ilha dos Saberes: um quiz de cultura geral para construir uma ilha',
      intro: 'Chegas ao porto de uma ilha vazia. Cada terra tem um tema, e cada resposta certa ajuda-te a fazer caminhos e casas, até não sobrar nenhuma terra sem casa.',
      sections: [
        ['Como se joga?', 'Toca numa terra onde já chegue um caminho e responde a uma pergunta sobre o tema dela. Se acertares, a terra dá-te o que lá há: madeira na floresta, pedra na montanha e trigo no campo. Com isso fazes caminhos para as terras vizinhas e casas nas terras onde já acertaste.'],
        ['Que temas há?', 'Geografia, história, ciência, arte e música, desporto e natureza, um em cada terra, e números no porto. Vês o tema antes de escolheres para onde ir, por isso podes começar pelos que sabes melhor. Mas para encher a ilha é preciso acertar em todas as terras.'],
        ['O que se faz no porto?', 'No porto, a pergunta é de números. Se acertares, chega um barco e escolhes o que ele traz: madeira, pedra ou trigo. Serve para quando te falta só uma coisa.'],
        ['O que é a estrela?', 'Uma terra a brilhar, que dá o dobro. Muda de lugar depois de cada pergunta.'],
        ['E se eu errar?', 'Não perdes nada. Vês a resposta certa e continuas, naquela terra ou noutra. Se o tempo acabar, é igual.'],
        ['O que acontece quando a ilha fica cheia?', `O barco leva-te a uma ilha maior, e o que juntaste vai contigo. A primeira tem ${landsOf(1)} terras, a segunda ${landsOf(2)} e a terceira ${landsOf(3)}. Com as três cheias ganhaste o jogo, mas podes continuar noutras.`],
        ['Quanto tempo demora?', 'Uma ilha leva cerca de 5 a 10 minutos, e mais se fores errando. Podes parar entre duas perguntas e continuar noutro dia.'],
        ['Dá para jogar com amigos?', `Sim, até ${ISLANDERS} pessoas na mesma ilha, cada uma no seu dispositivo. Escolhe «Com amigos» e envia o convite, que é uma ligação ou um código de seis algarismos. Respondem todos ao mesmo tempo, cada um a perguntas para a sua idade, e o que cada um ganha vai para o mesmo monte. Ganham juntos se todas as terras tiverem uma casa antes de acabarem as perguntas: são ${SHARED[2]} para dois, ${SHARED[3]} para três e ${SHARED[4]} para quatro. A tua ilha fica guardada para depois. E se ninguém puder jogar agora, escolhe «Com o computador».`],
      ],
    },

    footprint: {
      slug: 'jogo-de-animais/', label: words.footprint.title,
      title: 'Jogo de animais online grátis: Pegada Misteriosa',
      description: 'Um jogo de animais com pistas verdadeiras: tem penas, põe ovos, vive no mar. Descobre quem deixou a pegada. Grátis, sem anúncios, a partir dos 6 anos.',
      heading: 'Pegada Misteriosa: um jogo de animais e de pistas',
      intro: `Há ${CARDS} animais na clareira, e um deles deixou uma pegada. Com ${STEPS} pistas descobres qual foi, e ele vai para o teu caderno.`,
      sections: [
        ['Como se joga?', `Lês uma pista, como «tem penas», e viras os animais que não são assim. O jogo diz-te quantos são. Depois vem outra pista, e outra, até só restar um: foi esse que deixou a pegada.`],
        ['Que pistas há?', 'O que o animal tem, o que come, onde vive, como nasce e a que grupo pertence: mamíferos, aves, répteis, anfíbios, peixes e os que não têm ossos. A última pista só serve para ele, como «tem três corações e muda de cor».'],
        ['E se eu errar?', 'O jogo mostra-te os animais que era preciso virar, e a procura continua. Podes falhar uma pista. Se falhares duas, o animal foge, mas a pegada dele há de voltar a aparecer. Nunca perdes os animais que já encontraste.'],
        ['O que é o caderno?', `É onde ficam os animais que encontraste, separados por grupos. Tocas num e lês duas curiosidades sobre ele. São ${ANIMALS.length} ao todo. Com o caderno cheio ganhaste o jogo, mas podes continuar a seguir pegadas.`],
        ['O que muda com a idade?', 'As pistas, os animais e o tempo. Dos 6 aos 9 anos, as pistas são sobre o que se vê, como as penas, as patas e as riscas. Para os mais velhos há moluscos, marsupiais e animais de sangue frio, e os animais menos conhecidos aparecem logo no início.'],
        ['Quanto tempo demora?', 'Uma pegada leva cerca de 2 minutos, e encher o caderno cerca de 2 horas, aos poucos. Podes parar entre duas pegadas e continuar noutro dia.'],
        ['Dá para jogar com amigos?', `Sim, com um amigo, cada um no seu dispositivo. Escolhe «Com um amigo» e envia o convite, que é uma ligação ou um código de seis algarismos. São os dois da mesma equipa: seguem ${TRAILS} pegadas, com as mesmas pistas ao mesmo tempo, e em cada pista basta um acertar. Se falharem os dois em duas pistas da mesma pegada, o animal foge. As pistas vão ficando mais difíceis, e cada um tem o tempo da sua idade. O teu caderno fica guardado para depois. E se ninguém puder jogar agora, escolhe «Com o computador».`],
      ],
    },

    express: {
      slug: 'jogo-de-historia/', label: words.express.title,
      title: 'Jogo de história online grátis: Comboio da História',
      description: 'Um jogo de história para pôr acontecimentos por ordem, dos dinossauros aos nossos dias, com muita história de Portugal. Grátis e a partir dos 6 anos.',
      heading: 'Comboio da História: um jogo para pôr o passado por ordem',
      intro: `Cada vagão é um acontecimento, e o comboio leva-os por ordem, do mais antigo para o mais recente. Descobre onde entra cada vagão novo e enche a tua linha do tempo.`,
      sections: [
        ['Como se joga?', `O comboio começa com ${FIRST} vagões, e chegam mais ${PLACED}, um de cada vez. Vês o acontecimento, tocas no lugar onde ele entra e confirmas. Depois o jogo mostra-te a data e conta-te uma curiosidade.`],
        ['Que acontecimentos há?', `São ${ALL.length}: do fim dos dinossauros às pirâmides, de Roma às viagens dos portugueses, da Torre Eiffel à chegada à Lua. Muitos são da história de Portugal, como a fundação, o terramoto de Lisboa e o 25 de Abril.`],
        ['É preciso saber as datas de cor?', 'Não. Basta pensar no que veio antes e no que veio depois: já havia comboios quando se fez a Torre Eiffel? As datas aparecem nos vagões e ajudam-te a decidir.'],
        ['E se eu errar?', 'Não perdes nada. O vagão vai para o lugar certo, vês a data, e o acontecimento volta a aparecer noutro comboio.'],
        ['O que é a linha do tempo?', 'É onde ficam os acontecimentos que puseste no lugar certo, separados por épocas, da Pré-História ao século XXI. Tocas num e lês mais sobre ele. Com a linha do tempo completa ganhaste o jogo, mas podes continuar a preparar comboios.'],
        ['O que muda com a idade?', 'Os acontecimentos, o tempo para responder e a distância entre os vagões. Dos 6 aos 9 anos, os acontecimentos são os mais conhecidos e estão longe uns dos outros. Para os mais velhos, podem ter só alguns anos de diferença.'],
        ['Quanto tempo demora?', 'Um comboio leva cerca de 2 minutos, e completar a linha do tempo cerca de uma hora, aos poucos. Podes parar quando quiseres e continuar noutro dia.'],
        ['Dá para jogar com amigos?', `Sim, até ${RIDERS} pessoas, cada uma no seu dispositivo. Escolhe «Com amigos» e envia o convite, que é uma ligação ou um código de seis algarismos. O comboio é o mesmo para todos, e cada um recebe vagões para a sua idade. Na tua vez, chamas um vagão e descobres onde ele entra: se acertares, ganhas ${TICKETS} bilhetes. Enquanto esperas, dás o teu palpite sobre o vagão dos outros, e cada palpite certo vale ${GUESSED}. Ao fim de ${TRAINS} comboios, ganha quem tiver mais bilhetes. A tua linha do tempo fica guardada para depois. E se ninguém puder jogar agora, escolhe «Contra o computador».`],
      ],
    },

    whales: {
      slug: 'jogo-da-tabuada/', label: words.whales.title,
      title: 'Jogo da tabuada online grátis: Tabuada à Vista',
      description: 'Um jogo para treinar a tabuada: cada conta certa deixa-te espreitar um quadrado do mar, onde há quatro baleias escondidas. Grátis e a partir dos 6 anos.',
      heading: 'Tabuada à Vista: um jogo da tabuada com baleias',
      intro: 'Há quatro baleias escondidas num mar de quadrados. Cada quadrado é uma conta de multiplicar: acerta e espreita lá para dentro com o óculo.',
      sections: [
        ['Como se joga?', `O mar tem ${SIDE} linhas e ${SIDE} colunas, cada uma com um número. Tocas num quadrado e fazes a conta: linha vezes coluna. Se acertares, vês o que lá está: uma baleia, só ondas, ou bolhas, que querem dizer que há uma baleia mesmo ao lado.`],
        ['Que tabuada se treina?', `Dos 6 aos 9 anos, as tabuadas do 1 ao 5 e do 10. Dos 10 aos 13, do 1 ao 10. Dos 14 aos 17, do 3 ao 12. Para adultos, contas como 14\u00a0×\u00a07, até 20\u00a0×\u00a012. Cada tabuada tem entre ${sums('b1')} e ${sums('b2')} contas.`],
        ['E se eu errar?', 'Não perdes nada. O jogo mostra uma maneira de lá chegar, como 7\u00a0×\u00a08 = 5\u00a0×\u00a08 + 2\u00a0×\u00a08 = 40 + 16 = 56, e podes voltar a tentar pouco depois.'],
        ['Ajuda mesmo a decorar a tabuada?', 'É essa a ideia. As baleias escondem-se sobretudo nas contas que ainda não acertaste e nas que falhaste, por isso são essas que mais te aparecem.'],
        ['O que é a minha tabuada?', 'É uma tabela com todas as contas para a tua idade. As que acertas ficam preenchidas, e 7\u00a0×\u00a08 também preenche 8\u00a0×\u00a07. Com a tabela completa ganhaste o jogo, mas podes continuar à procura de baleias.'],
        ['Quanto tempo demora?', 'Um mar leva cerca de 3 minutos, e completar a tabuada entre meia hora e uma hora, aos poucos. Podes parar quando quiseres e continuar noutro dia.'],
        ['Dá para jogar com amigos?', `Sim, com um amigo, cada um no seu dispositivo. Escolhe «Com um amigo» e envia o convite, que é uma ligação ou um código de seis algarismos. Cada um esconde quatro baleias no seu mar e procura as do outro, os dois ao mesmo tempo, com contas para a sua idade. Têm ${SUMS} contas cada um, por isso não é preciso ter pressa. Ganha quem encontrar mais baleias e, se encontrarem as mesmas, quem precisar de menos contas. A tua tabuada fica guardada para depois. E se ninguém puder jogar agora, escolhe «Contra o computador».`],
      ],
    },

    lighthouse: {
      slug: 'jogo-de-palavras/', label: words.lighthouse.title,
      title: 'Jogo de palavras online grátis: Farol das Palavras',
      description: 'Descobre a palavra escondida com uma pista e com a luz das lâmpadas. Uma palavra nova por dia, em português de Portugal. Grátis e a partir dos 6 anos.',
      heading: 'Farol das Palavras: um jogo de palavras com pistas',
      intro: 'Há uma palavra escondida no escuro, e tens uma pista. Junta letras, acende as lâmpadas do farol e vê quais estão certas.',
      sections: [
        ['Como se joga?', `Lês a pista e juntas letras até encher as lâmpadas. Quando as acendes, a luz cheia mostra uma letra certa no sítio certo, e a meia luz uma letra que existe na palavra, mas noutro sítio. As letras certas ficam acesas na tentativa seguinte. Tens ${TRIES} tentativas.`],
        ['Que palavras são?', `São ${HIDDEN} palavras em português de Portugal, cada uma com a sua pista. Dos 6 aos 9 anos são curtas, como «barco», e a primeira letra já está acesa. Para adultos são mais raras, como «efémero». Os acentos e a cedilha não contam.`],
        ['Há uma palavra por dia?', 'Sim, e é a mesma para todos os que têm a tua idade, por isso podem comparar em quantas tentativas lá chegaram. Depois dessa, podes jogar com as palavras de outros dias, quantas quiseres.'],
        ['Quanto tempo tenho?', `Juntar letras leva mais tempo do que escolher uma resposta, por isso cada tentativa tem o dobro do tempo das outras perguntas: de ${eighteen * SLOW} segundos para adultos a ${six * SLOW} dos 6 aos 9 anos.`],
        ['E se não descobrir?', 'O jogo mostra-te a palavra com a pista, e ela volta noutro dia. Não perdes nada.'],
        ['Quantos pontos dá?', 'Dez por cada letra da palavra, quando a descobres.'],
        ['Dá para jogar com amigos?', `Ao mesmo tempo, não. Mas a palavra do dia é a mesma para quem tem a tua idade. No fim, «Desafiar um amigo» envia-lhe a pista e em quantas tentativas lá chegaste, sem dizer qual é a palavra. Para jogarem juntos, experimentem a [${words.island.title}|island] ou a [${words.footprint.title}|footprint].`],
      ],
    },

    learn: {
      slug: 'jogos-educativos/', label: 'Jogos educativos',
      title: 'Jogos educativos online grátis, dos 6 anos aos adultos',
      description: 'Jogos educativos online e grátis para crianças dos 6 aos 9 e dos 10 aos 13 anos, jovens e adultos. Geografia, história, ciência e contas. Sem anúncios.',
      heading: 'Jogos educativos grátis para crianças e adultos',
      intro: 'Nove jogos que transformam o que sabes numa vila, numa carreira no futebol, numa viagem pela Europa e por África, numa rua de lojas, numa ilha cheia de casas, num caderno de animais, numa linha do tempo, num mar com baleias ou num farol aceso. Escolhes a idade, e as perguntas mudam contigo.',
      // O que cada jogo ensina, e o que muda com a idade. Não repetir as frases da página inicial, para as duas não ficarem quase iguais.
      games: {
        title: 'O que se aprende em cada jogo',
        town: ['Cultura geral de sete temas, da geografia aos números, e a arte de planear: o que fazer primeiro, o que melhorar e quando vale a pena esperar.', 'Em cada obra há uma pergunta: simples para os mais novos, um desafio a sério para adultos.'],
        football: ['Decidir com estratégia: antes de cada passe há dois temas à escolha. Como as perguntas são de cultura geral, também serve a quem não liga a futebol.', 'Dos 6 anos aos adultos: quanto maior a idade, mais difíceis as perguntas e mais curto o tempo.'],
        postcards: ['Onde ficam os países, quem são os vizinhos, que capital têm e que bandeira usam, na Europa e em África.', 'Dos 6 aos 9 anos começa pelos países mais conhecidos. A partir dos 14 junta línguas, rios e fronteiras.'],
        street: ['Matemática do dia a dia: preços, pagamentos e trocos. Quando uma conta sai mal, aparece resolvida, um passo de cada vez.', 'A partir dos 6 anos, somas e trocos. Dos 10, tabuada e cêntimos. Dos 14, percentagens. Para adultos, IVA e juros.'],
        island: ['Saber um pouco de tudo: para encher a ilha não chega ser bom num tema, e é isso que leva a experimentar os outros.', 'Boa para irmãos de idades diferentes: jogam na mesma ilha, e cada um recebe perguntas para a sua idade.'],
        footprint: ['Como são os animais, o que comem, onde vivem e como nascem. Também ensina a pensar por exclusão de partes, pista a pista.', 'Aos mais novos pergunta o que se vê, como penas ou riscas. Aos mais velhos fala de moluscos e marsupiais.'],
        express: ['A ordem da História, em Portugal e no mundo: o que veio antes e o que veio depois, sem decorar datas.', 'Dos 6 aos 9 anos, acontecimentos famosos e bem separados no tempo. Nos adultos, às vezes com poucos anos de diferença.'],
        whales: ['A tabuada, com mais treino nas contas que ainda falham. Depois de um erro, ensina um truque para chegar ao resultado.', 'Dos 6 aos 9 anos, as mais fáceis: até ao 5, e a do 10. Dos 10 em diante, todas. Para adultos, contas como 15 × 8.'],
        lighthouse: ['Vocabulário e ortografia: ler bem uma pista, lembrar a palavra e escrevê-la letra a letra.', 'Dos 6 aos 9 anos, palavras curtas e a primeira letra já à vista. Para adultos, palavras que se ouvem pouco.'],
      },
      sections: [
        ['Jogos educativos dos 6 aos 9 anos', 'Perguntas curtas e com palavras simples, sobre animais, o corpo, as cores e os países, e contas pequenas. Por exemplo: «Quantas patas tem uma aranha?»'],
        ['Jogos educativos dos 10 aos 13 anos', 'Capitais, planetas, exploradores, instrumentos e contas que pedem um pouco mais de cabeça. Por exemplo: «Que planeta está mais perto do Sol?»'],
        ['Jogos educativos dos 14 aos 17 anos', 'Mais perto do que se estuda na escola, da química às revoluções e aos grandes pintores. Por exemplo: «Em que ano começou a Revolução Francesa?»'],
        ['Jogos educativos para adultos', 'Para quem gosta de um desafio. Por exemplo: «Que hormona baixa o açúcar no sangue?» Podes experimentar [100 perguntas de todos os níveis|questions], com as respostas.'],
        ['O que se treina?', 'Geografia, história, sobretudo no [Comboio da História|express], ciência, arte e música, desporto, natureza, sobretudo na [Pegada Misteriosa|footprint], e cálculo mental, sobretudo na [Rua das Contas|street] e na [Tabuada à Vista|whales]. No [Farol das Palavras|lighthouse] treinas o vocabulário e a ortografia. Também se treina a leitura atenta e o planeamento: o que construir a seguir, ou que tema escolher para um passe ou para a próxima casa.'],
        ['O que acontece depois de uma resposta errada?', 'O jogo mostra a certa e só avança quando quiseres. É uma boa altura para falarem sobre ela, sem relógio a contar.'],
        ['Há um limite de tempo?', `Sim: ${times}. Chega para ler e pensar, mas não para ir procurar a resposta à internet. Quem precisar de mais tempo para ler pode ter o dobro: escolhe-se no menu de cada jogo.`],
        ['Para trabalhos de casa', 'Os jogos abrem no navegador do computador, do tablet ou do telemóvel, e não é preciso registo. Uma partida de futebol, uma viagem da Rota dos Postais ou um dia da Rua das Contas dura cerca de 4 minutos, um mar da Tabuada à Vista cerca de 3, uma pegada da Pegada Misteriosa ou um comboio do Comboio da História cerca de 2, e uma ilha da Ilha dos Saberes entre 5 e 10, por isso cabem bem num trabalho de casa. Depois de abertos uma vez, os jogos também funcionam sem internet. Há [uma página para professores|teachers], com ideias para trabalhos de casa e de grupo.'],
        ['Para os pais', 'Não há nada para comprar, não há anúncios e os jogadores não podem escrever uns aos outros. A classificação só mostra nomes à sorte. Num jogo com amigos só entra quem tiver o convite. Lê [o que guardamos e o que não guardamos|privacy].'],
      ],
    },

    teachers: {
      slug: 'para-professores/', label: 'Para professores',
      title: 'Para professores: jogos para trabalhos de casa e de grupo',
      description: 'Prepare um trabalho de casa com um jogo de perguntas: escolha os temas, a idade e o tempo, e envie a ligação. Grátis, sem registo nem anúncios.',
      heading: 'Jogos de cultura geral para trabalhos de casa e de grupo',
      intro: 'Os alunos jogam em casa ou em grupo, e trazem para a aula o que aprenderam, sem telemóveis. É grátis, sem anúncios, e ninguém precisa de se registar.',
      homework: {
        title: 'Preparar um trabalho de casa',
        about: 'Escolha o jogo, os temas, a idade e o tempo para responder. Quem abrir a ligação joga com estas escolhas e não as pode mudar.',
        game: 'Jogo', subjects: 'Temas das perguntas', none: 'Se não escolher nenhum, saem perguntas de todos.', age: 'Idade dos alunos', time: words.time.heading,
        ready: 'Pronto a enviar', share: 'Partilhar', copy: 'Copiar mensagem', link: 'Copiar só a ligação', print: 'Imprimir com código QR', attempt: 'Experimentar',
        words: {
          title: words.homework.title, all: 'Todos os temas', seconds: '{n} segundos', each: '{n} segundos para cada resposta', code: 'Código QR com a ligação para o trabalho',
          usual: 'O normal para esta idade são {n} segundos. Com mais tempo, também é mais fácil ir procurar a resposta.',
          fixed: 'Neste jogo o tema é sempre o mesmo: {subject}.',
          copied: 'Mensagem copiada. Agora cole-a onde costuma enviar os trabalhos.', linked: 'Ligação copiada.', failed: 'O navegador não deixou copiar. O texto já está selecionado: copie-o a partir daí.',
        },
        games: {
          football: [`${MATCH.questions} perguntas, cerca de 4 minutos`, 'Joga uma partida até ao fim.'],
          island: ['Uma ilha para encher, 5 a 10 minutos', 'Joga até a tua ilha ficar cheia.'],
          town: ['Uma vila que cresce ao longo dos dias', 'Responde a dez perguntas e melhora a tua vila.'],
          street: [`Contas para a idade, cerca de 4 minutos`, 'Joga um dia até ao fim.', 'Depois, copia para o caderno três contas que erraste ou achaste difíceis, com o resultado certo.'],
          whales: ['Só a tabuada, cerca de 3 minutos', 'Encontra as quatro baleias.', 'Depois, copia para o caderno três contas que erraste ou achaste difíceis, com o resultado certo.'],
          postcards: ['Países, capitais e bandeiras, cerca de 4 minutos', 'Faz uma viagem até ao fim.'],
          express: ['Acontecimentos por ordem, cerca de 2 minutos', 'Completa um comboio.', 'Depois, copia para o caderno três acontecimentos, do mais antigo para o mais recente.'],
          footprint: [`Pistas sobre ${ANIMALS.length} animais, cerca de 2 minutos`, 'Segue uma pegada até ao fim.', 'Depois, escreve no caderno três coisas que aprendeste sobre o animal.'],
          lighthouse: ['Uma palavra por dia, igual para todos', 'Descobre a palavra do dia.', 'Depois, escreve no caderno uma frase com essa palavra.'],
        },
        notebook: 'Depois, copia para o caderno três perguntas que erraste ou achaste difíceis, com a resposta certa.',
      },
      plans: [
        ['Como fazer um trabalho de casa', [
          ['Preparar e enviar', 'Faça as escolhas na caixa mais acima. Partilhe a mensagem com os alunos ou as famílias, como faz com os outros trabalhos, ou imprima a folha.'],
          ['Jogar em casa', `Cada aluno abre a ligação e começa a jogar, sem registo. Uma partida do ${words.football.title}, por exemplo, tem ${MATCH.questions} perguntas e dura cerca de 4 minutos.`],
          ['Escrever no caderno', 'Copia três perguntas que errou, ou que achou difíceis, com a resposta certa. Depois de responder já não há relógio, por isso tem tempo.'],
          ['Contar na aula', 'Cada um lê uma das suas perguntas e a turma responde. Basta o caderno.'],
        ]],
        ['Como fazer um trabalho de grupo', [
          ['Um tema por grupo', 'Cada grupo de três ou quatro alunos recebe uma ligação com o seu tema.'],
          ['Jogar juntos', 'Num só computador, em casa ou na biblioteca, leem as perguntas em voz alta e decidem cada resposta. Ao preparar a ligação, dê mais tempo para conversarem.'],
          ['Inventar perguntas', 'Com o que aprenderam e com a ajuda do manual, escrevem cinco perguntas sobre o tema, cada uma com quatro respostas.'],
          ['Apresentar', 'Na aula, em papel, cada grupo faz as suas perguntas aos outros.'],
        ]],
      ],
      ages: { title: 'O que se treina em cada idade', name: band => band.includes(' ou ') ? band.replace(' ou ', ' anos ou ') : `${band} anos`, time: n => `${n} segundos para cada resposta. Por exemplo:` },
      sections: ([young, others]) => [
        ['As perguntas seguem o programa?', 'Não. São de cultura geral, e não seguem nenhum manual nem programa. Antes de enviar uma ligação, carregue em «Experimentar» e jogue uma vez, para ver se serve.'],
        ['Os alunos podem mudar a idade, os temas ou o tempo?', 'Na ligação do trabalho, não. As escolhas aparecem no menu do jogo, mas só para ver. O trabalho fica à parte dos jogos que cada um já tinha, que não mudam. Quem abrir o site sem a ligação joga com as suas próprias escolhas.'],
        ['Como sei que o trabalho foi feito?', 'Pelo caderno. Os jogos não enviam resultados nem nomes ao professor. No menu do jogo, cada aluno pode mostrar quantas perguntas acertou e o que estava escolhido no trabalho.'],
        ['E um quiz na aula, sem telemóveis?', 'Pode ler em voz alta [as 100 perguntas, com as respostas|questions]. Estão separadas por idades.'],
        ['Os alunos podem jogar uns com os outros?', `Sim, em sete jogos, cada um em sua casa. Na [${words.street.title}|street], na [${words.island.title}|island], na [${words.postcards.title}|postcards] e no [${words.express.title}|express] podem ser até ${MOST}, e no [${words.football.title}|football], na [${words.footprint.title}|footprint] e na [${words.whales.title}|whales] são dois. Um deles escolhe jogar com amigos e envia o convite aos colegas. Cada um tem perguntas e tempo para a idade que escolheu, por isso irmãos e colegas de anos diferentes também podem jogar juntos. Só na pegada é que as pistas são iguais para os dois. Para um trabalho de grupo, a ilha é a melhor escolha, porque todos ajudam a enchê-la. Para dois, a pegada também se joga em equipa. Com amigos, saem perguntas de todos os temas, e por isso nas ligações de trabalho de casa cada um joga sozinho.`],
        ['Quantas perguntas há?', `De cada tema, mais de ${young} dos 6 aos 9 anos e mais de ${others} em cada um dos níveis seguintes. Quando um aluno já viu todas, voltam ao princípio. As contas são feitas na altura, por isso nunca acabam.`],
        ['E quem precisa de mais tempo?', 'Escolha mais tempo ao preparar o trabalho. Se for só para um aluno, envie-lhe uma ligação própria. O tempo só conta enquanto há uma pergunta por responder.'],
        ['Que dados dos alunos são guardados?', 'Nenhum que diga quem são. Não há registo nem emails, e os alunos não podem escrever uns aos outros. A classificação só recebe um nome à sorte e os pontos, e é possível sair dela. Num jogo entre colegas, as jogadas ficam guardadas menos de um dia, com os mesmos nomes à sorte. Leia [a política de privacidade|privacy].'],
        ['O que é preciso?', 'Um computador, um tablet ou um telemóvel com um navegador atual. Depois de abertos uma vez, os jogos também funcionam sem internet. Quem não tem nada disto em casa pode jogar em grupo ou na biblioteca. Se a rede de lá bloquear sites, basta deixar passar gameofknowledge.pt e, para os jogos entre colegas, zvzijgbrewpxfqnzvqnm.supabase.co.'],
        ['E se irmãos ou colegas usarem o mesmo computador?', `O jogo fica guardado no navegador. Para quem vem a seguir, escolha «${words.startOver}» no menu. O nome à sorte e os pontos são do computador, e por isso continuam.`],
        ['Encontrou um erro ou tem uma ideia?', `No menu de cada jogo há «Avisar de um erro»: não precisa de conta, e só quem faz os jogos lê o aviso. Para uma ideia, há uma caixa em [Sobre nós|about#ideas], também sem conta. Não conseguimos responder por aí: se quiser resposta, escreva-nos ${link(LINKS.report, 'no GitHub')}, que é público e precisa de conta.`],
      ],
    },

    questions: {
      slug: 'perguntas-de-cultura-geral/', label: 'Perguntas e respostas',
      title: '100 perguntas de cultura geral com respostas, por idade',
      description: 'Perguntas de cultura geral com respostas para crianças, jovens e adultos, das fáceis às difíceis: geografia, história, ciência, arte, desporto e natureza.',
      heading: '100 perguntas de cultura geral com respostas',
      intro: 'Das fáceis às difíceis, para um quiz em casa, na escola ou no carro. Toca numa pergunta para veres a resposta.',
      groups: ['Perguntas fáceis para crianças, dos 6 aos 9 anos', 'Perguntas para crianças, dos 10 aos 13 anos', 'Perguntas para jovens, dos 14 aos 17 anos', 'Perguntas difíceis para adultos'],
      jump: 'Escolhe um nível', subject: 'Cultura geral',
      more: questions => ['Queres mais perguntas?', `Estas 100 vêm da ${words.title}, do ${words.football.title} e da ${words.island.title}, três jogos grátis com mais de ${questions}, e ainda desafios com números. Lá escolhes entre quatro respostas, e cada resposta certa constrói uma vila, faz avançar a bola ou enche uma ilha. Vê [os jogos|learn].`],
      play: 'Jogar com estas perguntas',
    },

    about: {
      slug: 'sobre-nos/', label: 'Sobre nós',
      title: 'Sobre nós | Joga com o Conhecimento',
      description: 'Quem faz o Joga com o Conhecimento e porquê: jogos educativos pequenos e calmos, sem nada para comprar, sem anúncios e com o código todo à vista.',
      heading: 'Sobre nós',
      intro: 'Joga com o Conhecimento é um sítio com jogos pequenos e calmos, em que avanças com o que sabes e com o que vais aprendendo.',
      sections: [
        ['Só para divertir', 'Não há nada para comprar, não há anúncios e ninguém ganha por pagar. Paras quando quiseres, e os jogos esperam por ti.'],
        ['Também podes fazer coisas destas', `Queremos mostrar aos mais novos que é possível fazer jogos como estes. O código está todo à vista ${link(LINKS.code, 'no GitHub')}.`],
        ['Fala connosco', 'Encontraste um erro? Abre o menu desse jogo e escolhe «Avisar de um erro», para sabermos onde é. Tens uma ideia? Escreve-a aqui, sem criar conta.', {
          what: 'A tua ideia', care: 'Não escrevas o teu nome, a tua escola nem contactos. Lemos tudo, mas não conseguimos responder.', send: 'Enviar', sending: 'A enviar…',
          missing: 'Falta escreveres a tua ideia.', failed: 'A ideia não chegou cá. O que escreveste continua aqui: confirma que tens internet e tenta daqui a pouco.', thanks: 'Obrigado! A tua ideia já chegou.',
        }],
        ['De onde vêm as ideias', 'Os nossos jogos inspiram-se em videojogos e jogos de tabuleiro que muita gente conhece. A diferença é que aqui avanças com o que sabes, e vais aprendendo pelo caminho. Somos um projeto independente, sem ligação aos criadores desses jogos. Os clubes, os jogadores e os países do Conhecimento Tático são inventados.'],
        ['O mapa', 'O mapa da Rota dos Postais foi feito a partir do Natural Earth, que qualquer pessoa pode usar, com as fronteiras que Portugal reconhece.'],
      ],
    },

    privacy: {
      slug: 'privacidade/', label: 'Privacidade',
      title: 'Política de privacidade | Joga com o Conhecimento',
      description: 'O Joga com o Conhecimento nunca pergunta quem és: sem registo, anúncios nem cookies. A classificação só recebe um nome à sorte e os teus pontos.',
      heading: 'Política de privacidade',
      intro: '<b>Em poucas palavras: não sabemos quem és.</b> Não há registo, anúncios nem cookies. Para a classificação, o teu dispositivo envia um nome à sorte e os teus pontos. Se jogares com amigos, envia também as tuas jogadas, que apagamos em menos de um dia. Se nos avisares de um erro, recebemos o que escreveres. E contamos as visitas e o que se joga, sem saber quem foi.',
      sections: [
        ['O que fica no teu dispositivo', 'A tua vila, a tua carreira de futebol, o teu passaporte da Rota dos Postais, as tuas lojas da Rua das Contas, as tuas casas da Ilha dos Saberes, o teu caderno da Pegada Misteriosa, a tua linha do tempo do Comboio da História, a tua tabuada da Tabuada à Vista, as tuas palavras do Farol das Palavras, o teu lugar no último jogo com amigos, o jogo com o computador que deixaste a meio, o aspeto do teu boneco, as faixas etárias que escolheste, os temas, se pediste mais tempo para responder, o último idioma que usaste e uma cópia dos jogos para funcionarem sem internet. Fica tudo guardado no teu navegador. Só nos é enviado o que explicamos a seguir.'],
        ['O que vai para a classificação', 'Quando começas um jogo, recebes um nome à sorte, como GuardanapoMaluco. A partir da primeira resposta certa, a classificação guarda esse nome, os teus pontos, quando entraste, quando pontuaste pela última vez e uma chave aleatória que prova que os pontos são teus. Toda a gente pode ver o nome e os pontos. A classificação nunca recebe a tua faixa etária nem as tuas respostas.'],
        ['Sair da classificação', 'Abre a classificação e escolhe «Sair da classificação». O teu nome, os pontos e a chave são apagados de lá, e podes continuar a jogar sem ela.'],
        ['Quando jogas com amigos', 'No Conhecimento Tático, na Rota dos Postais, na Rua das Contas, na Ilha dos Saberes, na Pegada Misteriosa, no Comboio da História e na Tabuada à Vista podes jogar com quem tiver o convite, que só leva um número. Para todos verem o mesmo, guardamos o nome à sorte de cada um, as jogadas (por exemplo, lançar o dado, comprar uma loja, ir para uma terra, fazer uma casa, chegar a um país, escolher um lado do campo, acertar ou errar, sair e voltar), quando cada um entrou e quando lá esteve pela última vez, o aspeto do boneco de cada um (o cabelo, o chapéu e o resto do que escolheste), e uma chave aleatória que prova qual é o teu lugar. No Comboio da História, as jogadas dizem também que acontecimento vem no vagão que chamaste, e esse é escolhido para a tua idade. Na Tabuada à Vista, dizem em que quadrados escondeste as baleias e em quais procuraste. Só quem está nesse jogo vê os nomes, os bonecos e as jogadas. A tua faixa etária e a resposta que escolhes nunca são enviadas, nem as outras perguntas e contas que te saem, e ninguém pode escrever mensagens. Apagamos tudo em menos de um dia.'],
        ['Quando nos avisas de um erro ou dás uma ideia', 'O menu de cada jogo tem «Avisar de um erro», e a página [Sobre nós|about#ideas] tem uma caixa para ideias. Só recebemos alguma coisa se carregares em «Enviar»: o que escreveste, o jogo e onde está o erro (se for um erro), o idioma, o tamanho do teu ecrã, o navegador e o sistema (por exemplo, Safari e iOS), a data e a hora e, se deixares, a última pergunta que viste. Não vai o teu nome à sorte nem nada que diga quem és, por isso não conseguimos responder. Pedimos que ninguém escreva dados pessoais, e o que parecer um email ou um número de telefone é retirado antes de sair do teu dispositivo. Só quem faz os jogos lê o que chega. Apagamos cada aviso ou ideia quando já tratámos do assunto, ou ao fim de 180 dias.'],
        ['Como contamos as visitas e os jogos', 'Para sabermos quantas pessoas vêm cá, e de que países, cada visita soma um a alguns totais do dia: o fuso horário do teu dispositivo, que indica o país; se é um telemóvel, um tablet ou um computador; o idioma; a primeira página que abriste; o tipo de sítio de onde vieste, como o Google; e os jogos que abres. Em cada jogo, somamos também as perguntas que saem, as que estão certas, o tempo que se joga e os jogos com amigos que começam. Só guardamos os totais de cada dia, de todas as pessoas juntas. Não guardamos o teu endereço IP nem nada que te distinga das outras pessoas, e não deixamos nada no teu dispositivo para te contar. Uma visita só conta depois de tocares, deslizares ou escreveres. Se o teu navegador pedir aos sites para não te seguirem, não é contada.'],
        ['Onde estão a classificação, os jogos com amigos, os avisos e os totais', `Numa base de dados na Supabase, uma empresa que trata de bases de dados. Durante um jogo com amigos, o teu dispositivo fica ligado a ela para saber logo quando há novidades. Quando fala com ela, a Supabase recebe o teu endereço IP, como acontece em qualquer site. Lê a ${link(LINKS.database, 'política de privacidade da Supabase')}.`],
        ['As ligações de trabalho de casa', 'Um professor escolhe o jogo, os temas, a idade e o tempo, e essas escolhas vão escritas na ligação. Não levam nomes. O que jogares fica no teu dispositivo, à parte dos teus outros jogos, e o professor não recebe nada.'],
        ['O código da tua vila', 'Contém a tua vila, a faixa etária e as perguntas que já viste. Não leva nome nem contactos, e só sai do teu dispositivo se o partilhares.'],
        ['Onde estão os jogos', `Os jogos estão alojados no GitHub Pages. Quando os abres, o GitHub recebe o teu endereço IP, como acontece em qualquer site, e guarda-o por segurança. Nós não vemos esses registos. Lê a ${link(LINKS.host, 'declaração de privacidade do GitHub')}.`],
        ['Crianças', 'Os jogos nunca pedem nome, email, fotografia nem outros dados pessoais. Só perguntam a faixa etária, para escolher a dificuldade das perguntas. O único sítio onde se pode escrever uma mensagem é o aviso de um erro, e essa mensagem nunca é mostrada a outros jogadores.'],
        ['Apagar tudo', '«Começar de novo», no menu de cada jogo, apaga o que fizeste nesse jogo. Para apagar também o nome, os pontos, o idioma e a cópia dos jogos, sai primeiro da classificação e depois limpa os dados deste site no navegador. Sem a chave, ninguém consegue saber qual era o teu nome na classificação.'],
        ['Dúvidas', `Podes escrever-nos na caixa de [Sobre nós|about#ideas], sem conta, mas por aí não conseguimos responder. Se quiseres uma resposta, escreve-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública, por isso não deixes lá dados pessoais. O que lá escreveres segue as regras do próprio GitHub.`],
        ['Alterações', 'Se alguma coisa mudar, esta página vai dizê-lo. Última atualização: 29 de dezembro de 2026.'],
      ],
    },
  },
};
