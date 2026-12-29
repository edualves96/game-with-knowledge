// Tudo o que o jogo dos postais diz em português europeu. As tabelas seguem os códigos de facts.js.

import { DAYS } from '../engine.js';
import shared from '../../together/words/pt.js';

// O artigo de cada país, para poder dizer "da Grécia", "aos Países Baixos" ou "em Portugal".
const countries = {
  ad: ['', 'Andorra'], al: ['a', 'Albânia'], at: ['a', 'Áustria'], ba: ['a', 'Bósnia-Herzegovina'], be: ['a', 'Bélgica'], bg: ['a', 'Bulgária'], by: ['a', 'Bielorrússia'],
  ch: ['a', 'Suíça'], cy: ['', 'Chipre'], cz: ['a', 'Chéquia'], de: ['a', 'Alemanha'], dk: ['a', 'Dinamarca'], ee: ['a', 'Estónia'], es: ['', 'Espanha'], fi: ['a', 'Finlândia'],
  fr: ['', 'França'], gb: ['o', 'Reino Unido'], gr: ['a', 'Grécia'], hr: ['a', 'Croácia'], hu: ['a', 'Hungria'], ie: ['a', 'Irlanda'], is: ['a', 'Islândia'], it: ['', 'Itália'],
  li: ['o', 'Liechtenstein'], lt: ['a', 'Lituânia'], lu: ['o', 'Luxemburgo'], lv: ['a', 'Letónia'], mc: ['o', 'Mónaco'], md: ['a', 'Moldávia'], me: ['o', 'Montenegro'],
  mk: ['a', 'Macedónia do Norte'], mt: ['', 'Malta'], nl: ['os', 'Países Baixos'], no: ['a', 'Noruega'], pl: ['a', 'Polónia'], pt: ['', 'Portugal'], ro: ['a', 'Roménia'],
  rs: ['a', 'Sérvia'], ru: ['a', 'Rússia'], se: ['a', 'Suécia'], si: ['a', 'Eslovénia'], sk: ['a', 'Eslováquia'], sm: ['', 'São Marinho'], tr: ['a', 'Turquia'], ua: ['a', 'Ucrânia'],
  va: ['o', 'Vaticano'], xk: ['o', 'Kosovo'],
};
const article = id => countries[id][0], name = id => countries[id][1];
const with_ = forms => id => `${forms[article(id)]}${name(id)}`;
const the = with_({ '': '', a: 'a ', o: 'o ', os: 'os ' }), The = with_({ '': '', a: 'A ', o: 'O ', os: 'Os ' });
const of = with_({ '': 'de ', a: 'da ', o: 'do ', os: 'dos ' });
const to = with_({ '': 'a ', a: 'à ', o: 'ao ', os: 'aos ' });
const into = id => `para ${the(id)}`;
const in_ = with_({ '': 'em ', a: 'na ', o: 'no ', os: 'nos ' });
const by = with_({ '': 'por ', a: 'pela ', o: 'pelo ', os: 'pelos ' });
const many = id => article(id) === 'os';

const winds = ['a norte', 'a nordeste', 'a leste', 'a sudeste', 'a sul', 'a sudoeste', 'a oeste', 'a noroeste'];
const marks = { place: 'onde fica', capital: 'a capital', flag: 'a bandeira' };
const rivers = {
  thames: 'Tamisa', seine: 'Sena', tagus: 'Tejo', danube: 'Danúbio', spree: 'Spree', vistula: 'Vístula', tiber: 'Tibre', vltava: 'Vltava', dnieper: 'Dniepre',
  manzanares: 'Manzanares', sava: 'Sava', aare: 'Aar', liffey: 'Liffey', amstel: 'Amstel', daugava: 'Daugava', neris: 'Neris',
};
// A capital e outras três cidades.
const cities = {
  ad: 'Andorra-a-Velha, Encamp, Ordino, La Massana', al: 'Tirana, Durrës, Vlorë, Shkodër', at: 'Viena, Salzburgo, Graz, Innsbruck', ba: 'Sarajevo, Mostar, Banja Luka, Tuzla',
  be: 'Bruxelas, Antuérpia, Bruges, Gante', bg: 'Sófia, Plovdiv, Varna, Burgas', by: 'Minsk, Brest, Gomel, Vitebsk', ch: 'Berna, Zurique, Genebra, Basileia',
  cy: 'Nicósia, Limassol, Lárnaca, Pafos', cz: 'Praga, Brno, Ostrava, Pilsen', de: 'Berlim, Munique, Hamburgo, Frankfurt', dk: 'Copenhaga, Aarhus, Odense, Aalborg',
  ee: 'Talin, Tartu, Narva, Pärnu', es: 'Madrid, Barcelona, Sevilha, Valência', fi: 'Helsínquia, Tampere, Turku, Oulu', fr: 'Paris, Marselha, Nice, Bordéus',
  gb: 'Londres, Manchester, Liverpool, Birmingham', gr: 'Atenas, Salónica, Patras, Corinto', hr: 'Zagreb, Split, Dubrovnik, Rijeka', hu: 'Budapeste, Debrecen, Szeged, Pécs',
  ie: 'Dublin, Cork, Galway, Limerick', is: 'Reiquiavique, Akureyri, Keflavík, Húsavík', it: 'Roma, Milão, Veneza, Nápoles', li: 'Vaduz, Schaan, Triesen, Balzers',
  lt: 'Vílnius, Kaunas, Klaipeda, Siauliai', lu: 'Luxemburgo', lv: 'Riga, Daugavpils, Liepaja, Jelgava', mc: 'Mónaco', md: 'Chisinau, Balti, Tiraspol, Orhei', me: 'Podgorica, Kotor, Budva, Niksic',
  mk: 'Escópia, Bitola, Ohrid, Tetovo', mt: 'Valeta, Sliema, Mdina, Birkirkara', nl: 'Amesterdão, Roterdão, Haia, Utreque', no: 'Oslo, Bergen, Trondheim, Stavanger',
  pl: 'Varsóvia, Cracóvia, Gdansk, Lodz', pt: 'Lisboa, Porto, Coimbra, Faro', ro: 'Bucareste, Cluj-Napoca, Timisoara, Brasov', rs: 'Belgrado, Novi Sad, Nis, Subotica',
  ru: 'Moscovo, São Petersburgo, Kazan, Sóchi', se: 'Estocolmo, Gotemburgo, Malmö, Uppsala', si: 'Liubliana, Maribor, Celje, Koper', sk: 'Bratislava, Kosice, Zilina, Nitra',
  sm: 'São Marinho', tr: 'Ancara, Istambul, Esmirna, Antália', ua: 'Kiev, Odessa, Lviv, Kharkiv', va: 'Vaticano', xk: 'Pristina, Prizren, Mitrovica, Gjilan',
};
for (const id in cities) cities[id] = cities[id].split(', ');
const days = n => `${n} dias`;
const cards = n => n === 1 ? '1 postal' : `${n} postais`;

export default {
  name, the, The, in: in_, winds, marks, rivers, cities,
  languages: {
    ca: 'Catalão', sq: 'Albanês', de: 'Alemão', bs: 'Bósnio', hr: 'Croata', sr: 'Sérvio', nl: 'Neerlandês', fr: 'Francês', bg: 'Búlgaro', be: 'Bielorrusso', ru: 'Russo', it: 'Italiano',
    rm: 'Romanche', el: 'Grego', tr: 'Turco', cs: 'Checo', da: 'Dinamarquês', et: 'Estónio', es: 'Espanhol', fi: 'Finlandês', sv: 'Sueco', en: 'Inglês', hu: 'Húngaro', ga: 'Irlandês',
    is: 'Islandês', lt: 'Lituano', lb: 'Luxemburguês', lv: 'Letão', ro: 'Romeno', cnr: 'Montenegrino', mk: 'Macedónio', mt: 'Maltês', no: 'Norueguês', pl: 'Polaco', pt: 'Português',
    sl: 'Esloveno', sk: 'Eslovaco', uk: 'Ucraniano', la: 'Latim',
  },
  flags: {
    ad: 'Azul, amarelo e vermelho, na vertical, com um brasão', al: 'Vermelha, com uma águia preta de duas cabeças', at: 'Vermelho, branco e vermelho, na horizontal',
    ba: 'Azul, com um triângulo amarelo e uma fila de estrelas brancas', be: 'Preto, amarelo e vermelho, na vertical', bg: 'Branco, verde e vermelho, na horizontal',
    by: 'Vermelho e verde, na horizontal, com um bordado ao lado', ch: 'Quadrada e vermelha, com uma cruz branca', cy: 'Branca, com uma ilha cor de cobre e dois ramos de oliveira',
    cz: 'Branco e vermelho, na horizontal, com um triângulo azul ao lado', de: 'Preto, vermelho e dourado, na horizontal', dk: 'Vermelha, com uma cruz branca de ponta a ponta',
    ee: 'Azul, preto e branco, na horizontal', es: 'Vermelho, amarelo e vermelho, na horizontal, com um brasão', fi: 'Branca, com uma cruz azul de ponta a ponta',
    fr: 'Azul, branco e vermelho, na vertical', gb: 'Azul, com cruzes vermelhas e brancas umas sobre as outras', gr: 'Riscas azuis e brancas, com uma cruz branca ao canto',
    hr: 'Vermelho, branco e azul, na horizontal, com um brasão aos quadrados', hu: 'Vermelho, branco e verde, na horizontal', ie: 'Verde, branco e laranja, na vertical',
    is: 'Azul, com uma cruz vermelha e branca de ponta a ponta', it: 'Verde, branco e vermelho, na vertical', li: 'Azul e vermelho, na horizontal, com uma coroa dourada',
    lt: 'Amarelo, verde e vermelho, na horizontal', lu: 'Vermelho, branco e azul-claro, na horizontal', lv: 'Vermelho-escuro, com uma risca branca estreita no meio, na horizontal',
    mc: 'Vermelho em cima e branco em baixo', md: 'Azul, amarelo e vermelho, na vertical, com uma águia', me: 'Vermelha, com margem dourada e uma águia dourada de duas cabeças',
    mk: 'Vermelha, com um sol amarelo de oito raios', mt: 'Branco e vermelho, na vertical, com uma pequena cruz cinzenta', nl: 'Vermelho, branco e azul-escuro, na horizontal',
    no: 'Vermelha, com uma cruz azul e branca de ponta a ponta', pl: 'Branco em cima e vermelho em baixo', pt: 'Verde e vermelho, na vertical, com um escudo e uma esfera amarela',
    ro: 'Azul, amarelo e vermelho, na vertical', rs: 'Vermelho, azul e branco, na horizontal, com um brasão com coroa', ru: 'Branco, azul e vermelho, na horizontal',
    se: 'Azul, com uma cruz amarela de ponta a ponta', si: 'Branco, azul e vermelho, na horizontal, com montanhas num escudo', sk: 'Branco, azul e vermelho, na horizontal, com uma cruz dupla num escudo',
    sm: 'Branco e azul-claro, na horizontal, com torres num brasão', tr: 'Vermelha, com uma lua e uma estrela brancas', ua: 'Azul em cima e amarelo em baixo',
    va: 'Quadrada, amarela e branca, com duas chaves cruzadas', xk: 'Azul, com o mapa do país a dourado e seis estrelas',
  },
  facts: {
    ad: 'Andorra fica no meio dos Pirenéus e tem dois príncipes ao mesmo tempo: o bispo de Urgel, em Espanha, e o presidente de França.',
    al: 'Em albanês, a Albânia chama-se Shqipëria.',
    at: 'Mozart, que aos cinco anos já compunha música, nasceu em Salzburgo, na Áustria.',
    ba: 'A Ponte Velha de Mostar caiu em 1993, durante a guerra. Em 2004 estava outra vez de pé, igual à antiga.',
    be: 'O saxofone foi inventado por um belga, Adolphe Sax, e é dele que vem o nome.',
    bg: 'No Vale das Rosas, na Bulgária, cultivam-se rosas para fazer perfume.',
    by: 'Na floresta de Białowieża, entre a Bielorrússia e a Polónia, os bisontes vivem em liberdade.',
    ch: 'A Suíça tem quatro línguas nacionais: alemão, francês, italiano e romanche.',
    cy: 'Nas histórias da Grécia Antiga, a deusa Afrodite nasceu da espuma do mar, em Chipre.',
    cz: 'A palavra «robô» vem da língua checa. Apareceu numa peça de teatro de Karel Čapek, há mais de cem anos.',
    de: 'A Alemanha faz fronteira com nove países.',
    dk: 'O autor de «O Patinho Feio» e de «A Pequena Sereia», Hans Christian Andersen, era dinamarquês.',
    ee: 'Cerca de metade da Estónia é floresta.',
    es: 'Além do espanhol, em Espanha há regiões onde também são oficiais o catalão, o galego ou o basco.',
    fi: 'A Finlândia tem mais de 160 mil lagos, a contar com os pequenos.',
    fr: 'A Torre Eiffel foi construída para uma grande exposição, em 1889, e era para durar só vinte anos.',
    gb: 'O Reino Unido junta quatro nações: Inglaterra, Escócia, País de Gales e Irlanda do Norte.',
    gr: 'A Grécia tem milhares de ilhas. Só em cerca de duzentas vivem pessoas.',
    hr: 'A Croácia tem mais de mil ilhas e ilhéus.',
    hu: 'Buda e Peste eram duas cidades, uma de cada lado do Danúbio. Juntaram-se em 1873 e formaram Budapeste.',
    ie: 'O símbolo da Irlanda é uma harpa. Podes vê-la nas moedas de euro irlandesas.',
    is: 'Na Islândia há vulcões e glaciares e, em junho, quase não chega a ser noite.',
    it: 'Dentro de Itália há dois outros países: São Marinho e o Vaticano.',
    li: 'O Liechtenstein não tem aeroporto nem moeda própria: usa o franco suíço.',
    lt: 'Nas praias da Lituânia, o mar traz âmbar: resina de árvores com milhões de anos.',
    lu: 'O Luxemburgo tem três línguas oficiais: luxemburguês, francês e alemão.',
    lv: 'De cinco em cinco anos, milhares de letões juntam-se em Riga para cantar todos ao mesmo tempo.',
    mc: 'O Mónaco é o segundo país mais pequeno do mundo: tem cerca de dois quilómetros quadrados.',
    md: 'A Moldávia só toca no rio Danúbio em algumas centenas de metros. Mesmo assim, tem lá um porto.',
    me: 'Montenegro quer dizer «monte negro». Na língua do país diz-se Crna Gora.',
    mk: 'O lago de Ohrid, entre a Macedónia do Norte e a Albânia, é um dos mais antigos do mundo.',
    mt: 'Em Malta há templos de pedra mais antigos do que as pirâmides do Egito.',
    nl: 'Cerca de um quarto dos Países Baixos fica abaixo do nível do mar.',
    no: 'A Noruega tem mais de mil fiordes: braços de mar compridos, entre montanhas.',
    pl: 'Marie Curie, a primeira pessoa a ganhar dois prémios Nobel, nasceu em Varsóvia, na Polónia.',
    pt: 'A fronteira de Portugal é uma das mais antigas da Europa: quase não muda desde 1297.',
    ro: 'No delta do Danúbio, quase todo na Roménia, já se viram mais de 300 espécies de aves.',
    rs: 'O nome de Belgrado, a capital da Sérvia, quer dizer «cidade branca».',
    ru: 'A Rússia é o maior país do mundo e fica em dois continentes: a Europa e a Ásia.',
    se: 'Na Suécia há um hotel feito de gelo e de neve. Todos os invernos volta a ser construído.',
    si: 'A gruta de Postojna, na Eslovénia, é tão comprida que se visita de comboio.',
    sk: 'Bratislava, a capital da Eslováquia, faz fronteira com dois países: a Áustria e a Hungria.',
    sm: 'Segundo a tradição, São Marinho nasceu no ano 301. É uma das repúblicas mais antigas do mundo.',
    tr: 'Istambul fica em dois continentes: uma parte na Europa e a outra na Ásia.',
    ua: 'A Ucrânia é o maior país que fica todo na Europa.',
    va: 'O Vaticano é o país mais pequeno do mundo e fica dentro da cidade de Roma.',
    xk: 'O Kosovo é um dos países mais novos do mundo: declarou a independência em 2008.',
  },

  how: (seconds, n) => `Tens um saco de postais para entregar pela Europa. Cada viagem dura ${days(n)}: escolhes o caminho e respondes a uma pergunta por dia. Se acertares, segues para o país seguinte. Tens ${seconds} segundos para cada resposta.`,
  start: 'Começar a viagem', another: 'Nova viagem',
  carrying: id => `Levas um postal ${into(id)}.`,
  address: id => `Postal ${into(id)}`,
  day: (n, all) => `Dia ${n} de ${all}`,

  where: 'Para onde vais agora?',
  hint: (id, wind) => `${The(id)} ${many(id) ? 'ficam' : 'fica'} ${winds[wind]} daqui.`,
  next: (id, wind) => `${The(id)} ${many(id) ? 'ficam' : 'fica'} já aqui ao lado, ${winds[wind]}.`,
  only: id => `Daqui só se sai ${by(id)}.`,

  questions: {
    find: id => `Onde ${many(id) ? 'ficam' : 'fica'} ${the(id)}?`,
    name: () => 'Que país é este, a amarelo no mapa?',
    capital: id => `Qual é a capital ${of(id)}?`,
    flag: id => `Qual é a bandeira ${of(id)}?`,
    border: id => `Qual destes países faz fronteira com ${the(id)}?`,
    language: id => `Qual destas línguas é oficial ${in_(id)}?`,
    river: id => `Que rio passa em ${cities[id][0]}, a capital ${of(id)}?`,
    shape: id => `Qual destas é a forma ${of(id)}?`,
  },
  // Para quem não vê o mapa nem os desenhos.
  spot: (wind, steps) => `${winds[wind]} daqui, ${steps === 1 ? 'mesmo ao lado' : `a ${steps} países de distância`}`,
  outline: (tall, isles) => `País ${tall > 1.35 ? 'alto e estreito' : tall < 0.74 ? 'largo e baixo' : 'quase tão largo como alto'}${isles > 2 ? ', com ilhas' : ''}`,
  stakes: (id, last) => `Se acertares, ${last ? 'entregas o postal' : `segues ${into(id)}`}. Se errares, passa um dia e tentas outra vez.`,

  stakesName: 'Se acertares, segues para lá. Se errares, passa um dia e tentas outra vez.',

  arrived: id => `Certo! Chegaste ${to(id)}.`,
  delivered: id => `Certo! Entregaste o postal ${in_(id)}.`,
  stamp: mark => `Carimbo novo: ${marks[mark]}.`,
  stay: id => `Hoje ficas ${in_(id)}.`,
  opened: 'O teu mapa cresceu: há países novos para visitar!',
  postcard: id => `Postal ${of(id)}`,
  onward: 'Continuar', ready: 'Pronto',

  report: {
    title: n => n ? `Entregaste ${cards(n)}!` : 'A viagem chegou ao fim',
    none: 'Desta vez não chegou nenhum postal, mas o caminho já é teu.',
    record: 'É o teu recorde numa viagem.',
    stamps: n => n === 1 ? '1 carimbo novo no passaporte' : `${n} carimbos novos no passaporte`,
    learn: 'Para a próxima viagem',
    places: ids => `A amarelo no mapa: ${ids.map(name).join(', ')}.`,
    capital: id => `A capital ${of(id)} é ${cities[id][0]}.`,
    flag: id => `Esta é a bandeira ${of(id)}.`,
    waiting: id => `O postal ${into(id)} fica no saco para a próxima viagem.`,
  },

  passport: 'O meu passaporte',
  stamps: (n, all) => `${n} de ${all} carimbos`,
  delivery: (n, all) => `${n} de ${all} postais entregues`,
  best: n => `O teu recorde é de ${cards(n)} numa viagem.`,
  legend: 'Cada país tem três carimbos: onde fica, a capital e a bandeira. Se a capital tiver o mesmo nome do país, são só dois.',
  toVisit: 'Por visitar',
  more: n => n === 1 ? 'Há mais 1 país à tua espera. Aparece quando conheceres bem estes.' : `Há mais ${n} países à tua espera. Aparecem quando conheceres bem estes.`,
  stamped: list => list.length ? `Carimbos: ${list.map(m => marks[m]).join(', ')}` : 'Ainda sem carimbos',
  capital: 'Capital', flag: 'Bandeira', unknown: 'Por descobrir',
  noCard: id => `Quando entregares um postal ${in_(id)}, ele aparece aqui.`,

  whole: 'Conheces a Europa toda!',
  wholeBody: (stamps, trips) => `Juntaste os <b>${stamps}</b> carimbos do passaporte, em <b>${trips}</b> viagens.`,
  wholeNext: 'Podes continuar a viajar, para não te esqueceres de nada.',

  friends: {
    ...shared('Rota dos Postais'),
    about: 'Com amigos, partem todos do mesmo país, com os mesmos postais e perguntas para a idade de cada um. O teu passaporte fica guardado.',
    how: `Viajam todos ao mesmo tempo, com os mesmos postais. Cada um tem ${DAYS} dias, por isso não é preciso ter pressa. Ganha quem entregar mais postais.`,
    needed: 'Falta pelo menos um amigo.',

    cards,
    rest: who => who.length > 1 ? 'Os outros ainda estão a viajar' : `${who[0] ?? ''} ainda está a viajar`,
    restAbout: n => `Acabaram os teus dias, e entregaste ${n ? cards(n) : 'zero postais'}. No mapa vês por onde anda cada um.`,
    news: { card: (who, id) => `${who} entregou um postal ${in_(id)}`, finished: who => `${who} já acabou a viagem`, away: who => `${who} saiu`, back: who => `${who} voltou` },

    whoWon: who => `${who} ganhou!`, youWon: 'Ganhaste!', draw: 'Empate!',
    did: (n, right) => `${cards(n)}, ${right} ${right === 1 ? 'certa' : 'certas'}`,
    closer: 'Entregaram os mesmos postais, e ganha quem acertou em mais perguntas.',
    both: (n, been) => `Juntos entregaram <b>${cards(n)}</b> e passaram por <b>${been} ${been === 1 ? 'país' : 'países'}</b>.`,
    learn: 'Para aprenderes',
  },
};
