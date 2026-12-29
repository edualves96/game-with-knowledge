// As palavras escondidas do Farol das Palavras, em português europeu, e tudo o que o jogo diz.
// Uma lista para cada idade, uma palavra por linha, com a pista. Nas lâmpadas, os acentos e a cedilha não contam.
// Podes juntar palavras em qualquer lista. As letras K, W e Y não têm lâmpada.

const b1 = `
gato|Mia e gosta de apanhar ratos
casa|É lá que vives com a tua família
bola|É redonda e serve para jogar
leite|É branco, e a vaca dá-o
porta|Abre-se para entrar numa sala
sapo|É verde, salta e vive ao pé da água
livro|Tem páginas com histórias
peixe|Vive na água e tem escamas
flor|Cheira bem, e as abelhas gostam dela
lápis|Serve para escrever e desenhar
barco|Anda na água e leva pessoas
neve|É branca, fria e cai no inverno
mesa|Tem pernas, mas não anda
pato|Tem o bico largo e faz «quá-quá»
chave|Abre e fecha a porta
uvas|Nascem em cachos, na vinha
fogo|Queima e dá calor
nariz|Serve para cheirar
dente|Lava-se com escova e pasta
praia|Tem areia e fica junto ao mar
banco|Serve para te sentares no jardim
lobo|Uiva e parece um cão grande
pera|É uma fruta mais fina em cima do que em baixo
avião|Voa e leva pessoas
cobra|Rasteja e não tem patas
festa|Há uma quando fazes anos
tigre|É um felino grande com riscas pretas
milho|Dá pipocas
ponte|Serve para passar por cima do rio
cama|É lá que dormes
bolo|Come-se nos anos, com velas
verde|É a cor da relva
vento|Faz mexer as folhas das árvores
areia|Com ela fazem-se castelos na praia
sopa|Come-se com colher e leva legumes
sofá|Sentas-te nele para ver televisão
vaca|Faz «muu» e dá leite
coala|Vive na Austrália e dorme nas árvores
roda|A bicicleta tem duas
carta|Vai num envelope, pelo correio
fada|Tem asas e uma varinha mágica
ilha|É terra com água a toda a volta
coroa|O rei usa-a na cabeça
doce|É assim o mel
folha|Cai das árvores no outono
galo|Canta de manhã cedo
hora|Tem sessenta minutos
jogo|Tem regras e serve para nos divertirmos
limão|É amarelo e muito azedo
luva|Aquece a mão no inverno
navio|É um barco muito grande
ninho|As aves põem lá os ovos
olho|Serve para ver
pente|Serve para arranjar o cabelo
perna|Tem o joelho a meio
prato|Põe-se na mesa, com a comida em cima
rato|Tem a cauda comprida e foge do gato
relva|É verde e cobre o campo de futebol
rosa|É uma flor com espinhos
sino|Toca na torre da igreja
sumo|Bebe-se, e pode ser de laranja
terra|É o planeta onde vivemos
trigo|Com ele faz-se a farinha do pão
urso|É grande, peludo e gosta de mel
vela|Acende-se e derrete devagar
zebra|Parece um cavalo com riscas
amigo|Brinca contigo e gosta de ti
anel|Usa-se no dedo
arroz|São grãos brancos, e comem-se cozidos
balde|Leva água ou areia e tem uma pega
bico|As aves têm-no em vez da boca
boca|Serve para falar e para comer
burro|Tem as orelhas grandes e zurra
carro|Tem quatro rodas e um volante
circo|Tem palhaços e uma tenda grande
corda|Serve para atar ou para saltar
dado|Tem seis lados com pintas
dedo|Tens cinco em cada mão
faca|Corta a comida
gelo|É água que ficou dura com o frio
lenço|Serve para assoar o nariz
leão|É um felino, e o macho tem juba
mala|Leva a roupa numa viagem
mapa|Mostra onde ficam os países
mosca|É um inseto que voa e faz «zzz»
nuvem|Está no céu e pode trazer chuva
osso|O cão gosta de o roer
pedra|É dura e encontra-se no chão
piano|Tem teclas brancas e pretas
raiz|É a parte da planta que fica debaixo da terra
robô|É uma máquina que pode parecer uma pessoa
tenda|Dorme-se nela quando se acampa
torre|É alta, e os castelos têm várias
vidro|As janelas são feitas disto
viola|É um instrumento com seis cordas`;

const b2 = `
aldeia|Povoação mais pequena do que uma vila
vulcão|Montanha que pode deitar lava
planta|Ser vivo que faz a fotossíntese
pulmão|Enche-se de ar quando respiras
pirata|Assaltava navios no mar
múmia|Corpo embrulhado em faixas no antigo Egito
faraó|Rei do antigo Egito
oásis|Lugar com água e plantas no meio do deserto
órbita|Caminho de um planeta à volta do Sol
cometa|Astro com uma cauda brilhante
átomo|Partícula muito pequena de que é feita a matéria
fóssil|Resto de um ser vivo de há milhões de anos
enigma|Mistério difícil de resolver
poema|Texto escrito em versos
fábula|História com animais que falam e uma moral
verbo|Palavra que muitas vezes indica uma ação
sílaba|A palavra «pato» tem duas
teatro|Lugar onde os atores representam
ópera|Peça de teatro cantada
flauta|Instrumento de sopro comprido e fino
tambor|Toca-se com as mãos ou com baquetas
pincel|O pintor usa-o para espalhar a tinta
museu|Guarda e mostra obras de arte ou objetos antigos
castor|Roedor que constrói diques nos rios
morsa|Animal do Ártico com dois dentes muito compridos
falcão|Ave de rapina muito rápida
coruja|Ave que caça de noite
lince|Felino com pelos na ponta das orelhas
baleia|O maior animal do mundo é uma
polvo|Tem oito braços e deita tinta
abelha|Faz mel e vive numa colmeia
casulo|A lagarta fecha-se nele antes de ter asas
girino|É o filho da rã
pastor|Guarda as ovelhas
moinho|Transforma o grão em farinha
túnel|Passagem por baixo da terra
farol|Avisa os barcos com a sua luz
âncora|Prende o navio ao fundo do mar
porto|É onde os navios carregam e descarregam
rocha|Os penhascos são feitos dela
lagoa|Lago pequeno
golfo|Parte do mar que entra pela terra dentro
norte|É para onde aponta a bússola
século|Cem anos
década|Dez anos
fração|Um meio ou um quarto, por exemplo
metade|Uma de duas partes iguais
dobro|Duas vezes mais
ângulo|Mede-se em graus
esfera|Tem a forma de uma bola
régua|Serve para medir e fazer linhas direitas
média|Soma-se tudo e divide-se pelo número de valores
espada|Arma de lâmina comprida dos cavaleiros
escudo|O cavaleiro protegia-se com ele
rainha|É a peça mais forte do xadrez
xadrez|Jogo com reis, torres e bispos
brasão|Emblema de uma família nobre ou de uma cidade
moeda|Dinheiro em metal
troca|Dar uma coisa e receber outra
greve|Os trabalhadores param para protestar
jornal|Dá as notícias, em papel ou na internet
janela|Deixa entrar a luz em casa
chuva|Cai das nuvens
trovão|Ouve-se depois do relâmpago
geada|Gelo fino que cobre os campos de manhã
inseto|Tem seis patas
réptil|A cobra é um, e o lagarto também
cereal|Trigo, milho ou cevada
azeite|Óleo que se faz com um fruto da oliveira
canela|Especiaria castanha que se põe no arroz-doce
gruta|Buraco natural na rocha, onde dormem morcegos
coral|Animal do mar que forma recifes
atleta|Pessoa que pratica desporto
baliza|É lá que entra a bola num golo
remate|Chuto à baliza
equipa|Grupo de pessoas que joga do mesmo lado
pódio|É onde sobem os três primeiros
vírus|É ele que causa a gripe
vacina|Protege-te de uma doença
febre|Tens isto quando o corpo está quente de mais
joelho|Dobra-se a meio da perna
código|Sinais secretos para escrever uma mensagem
sombra|Segue-te quando há sol
ouvido|Sentes os sons com ele
olfato|Sentido que te deixa cheirar
outono|Estação em que caem as folhas
verão|Estação mais quente do ano
prata|Medalha do segundo lugar
cobre|Metal avermelhado dos fios elétricos
motor|É ele que faz andar o carro`;

const b3 = `
bússola|Tem uma agulha que aponta para norte
deserto|Região onde quase não chove
músculo|Contrai-se para mover o corpo
cérebro|Órgão que comanda o corpo
artéria|Leva o sangue do coração para o corpo
glóbulo|Célula do sangue, branca ou vermelha
enzima|Proteína que acelera reações no corpo
célula|A unidade mais pequena dos seres vivos
mutação|Alteração no ADN
espécie|Grupo de seres vivos que se reproduzem entre si
habitat|Lugar onde vive um animal ou uma planta
carbono|Elemento do diamante e da grafite
cálcio|Elemento importante para os ossos
energia|Não se cria nem se perde, só se transforma
inércia|Tendência de um corpo para manter o seu movimento
fricção|Força que trava um objeto que desliza
prisma|Sólido que separa a luz branca em cores
galáxia|A Via Láctea é uma
planeta|Gira à volta de uma estrela
eclipse|A Lua tapa o Sol
equador|Linha que divide a Terra em dois hemisférios
trópico|Linha de Câncer ou de Capricórnio
glaciar|Grande massa de gelo que desliza devagar
savana|Terra de erva alta e poucas árvores, em África
tundra|Região onde o solo está quase sempre gelado
monção|Vento que traz as grandes chuvas à Ásia
erosão|Desgaste das rochas pela água e pelo vento
censos|Contagem de toda a população
império|Muitas terras com um só governante
feudal|Assim era a sociedade de senhores e servos
cruzada|Expedição militar cristã à Terra Santa
capela|Pequena igreja
gótico|Estilo das catedrais com arcos em ponta
barroco|Estilo do século XVII cheio de ornamentos
azulejo|Placa de cerâmica que cobre paredes em Portugal
escravo|Pessoa tratada como propriedade de outra
colónia|Território governado por outro país
tratado|Acordo assinado entre países
ditador|Governa sozinho e sem eleições livres
censura|Cortava livros e notícias antes do 25 de Abril
partido|Organização política que concorre às eleições
senado|Assembleia da Roma antiga
monarca|Rei ou rainha
imposto|Dinheiro que se paga ao Estado
salário|Recebe-se todos os meses pelo trabalho
mercado|É onde se compra e se vende
ironia|Dizer o contrário do que se pensa
soneto|Poema com catorze versos
estrofe|Conjunto de versos
romance|Narrativa longa, como «Os Maias»
crónica|Texto breve de jornal sobre a vida de todos os dias
prólogo|Texto que vem antes do início de uma obra
prefixo|Junta-se ao início de uma palavra
sufixo|Junta-se ao fim de uma palavra
plural|Contrário de singular
acorde|Várias notas tocadas ao mesmo tempo
maestro|Dirige a orquestra
violino|Toca-se com um arco, apoiado no ombro
retrato|Pintura ou fotografia de uma pessoa
estátua|Figura esculpida em pedra ou bronze
bronze|Liga de cobre e estanho
raquete|É precisa para jogar ténis
árbitro|Faz cumprir as regras do jogo
estádio|É onde se jogam as grandes partidas de futebol
vitória|Contrário de derrota
ginasta|Atleta das argolas ou da trave
equação|Igualdade com uma incógnita
divisor|Número que divide outro sem deixar resto
vértice|Ponto onde se encontram dois lados
gráfico|Mostra números em barras ou em linhas
amostra|Pequena parte que serve para estudar o todo
bateria|Guarda a energia do telemóvel
turbina|Roda que o vento ou a água fazem girar
reator|É nele que se produz a energia nuclear
alergia|Reação exagerada do corpo ao pólen, por exemplo
anemia|Falta de glóbulos vermelhos no sangue
coluna|Protege a medula espinal
diálogo|Conversa entre duas ou mais pessoas
empatia|Sentir o que o outro sente
coragem|Ajuda a enfrentar o medo
justiça|Tem uma balança e uma venda nos olhos
falésia|Costa alta e a pique junto ao mar
réplica|Cópia, ou pequeno sismo depois do grande
cratera|Buraco deixado por um meteorito
meteoro|Rasto de luz a que chamamos estrela cadente
foguete|Leva os satélites até ao espaço
marfim|Material das presas do elefante
cortiça|Vem do sobreiro
lagosta|Crustáceo de antenas compridas
medusa|Animal do mar que parece gelatina
camelo|Tem duas bossas
pinguim|Ave que nada, mas não voa
ouriço|Enrola-se e tem picos
veneno|Substância que pode matar
antena|Capta as ondas da rádio`;

const b4 = `
efémero|Que dura muito pouco
paradoxo|Afirmação que parece contradizer-se
ubíquo|Que está em todo o lado
cético|Duvida até ver provas
estoico|Suporta a dor sem se queixar
apatia|Falta de interesse ou de emoção
euforia|Alegria intensa e exagerada
saudade|Sente-se de quem está longe
astúcia|Habilidade para enganar sem ser enganado
audácia|Coragem para arriscar
prolixo|Que usa palavras a mais
lacónico|Que diz tudo em poucas palavras
retórica|Arte de falar para convencer
sofisma|Argumento falso que parece verdadeiro
axioma|Verdade aceite sem demonstração
teorema|Afirmação que se demonstra em matemática
hipótese|Suposição que a ciência põe à prova
empírico|Baseado na experiência
entropia|Medida da desordem de um sistema
isótopo|Átomo do mesmo elemento com outro número de neutrões
osmose|Passagem de água através de uma membrana
simbiose|Duas espécies que vivem juntas e se ajudam
genoma|Conjunto de todos os genes de um ser vivo
neurónio|Célula do sistema nervoso
sinapse|Ponto de contacto entre duas células nervosas
placebo|Comprimido sem substância ativa, usado em ensaios
insulina|Hormona que controla o açúcar no sangue
epidemia|Doença que se espalha depressa por uma região
bisturi|Instrumento cortante do cirurgião
estética|Ramo da filosofia que estuda o belo
cubismo|Movimento de Picasso e Braque
realismo|Corrente literária de Eça de Queirós
gárgula|Figura de pedra por onde sai a água do telhado
claustro|Pátio com galerias num mosteiro
mecenas|Apoia os artistas com dinheiro
sonata|Peça para um ou dois instrumentos, em vários andamentos
adágio|Andamento lento, ou provérbio
cadência|Ritmo regular de sons ou de passos
soprano|A voz feminina mais aguda
libreto|Texto de uma ópera
alegoria|História em que tudo representa outra coisa
epopeia|Longo poema sobre feitos heroicos
elegia|Poema triste, de lamento
sátira|Crítica feita com humor
anáfora|Repetição de uma palavra no início dos versos
epílogo|Parte final de uma obra
posfácio|Texto que vem no fim de um livro
léxico|Conjunto das palavras de uma língua
dialeto|Variante regional de uma língua
arcaico|Muito antigo, já fora de uso
vestígio|Sinal deixado por algo que já passou
relíquia|Objeto antigo e precioso, muitas vezes de um santo
papiro|Os egípcios escreviam nele
dinastia|Série de reis da mesma família
tirania|Governo cruel e injusto
anarquia|Ausência de governo
plebeu|Cidadão comum da Roma antiga
suserano|Senhor a quem o vassalo devia fidelidade
vassalo|Jurava fidelidade a um senhor
feitoria|Entreposto comercial dos portugueses no ultramar
sextante|Mede a altura dos astros, para navegar
estuário|Foz larga de um rio, como a do Tejo
enseada|Pequena baía
fiorde|Braço de mar entre montanhas, na Noruega
planície|Grande extensão de terra plana
altitude|Altura em relação ao nível do mar
latitude|Distância ao equador, em graus
embargo|Proibição de comércio com um país
subsídio|Ajuda em dinheiro dada pelo Estado
hipoteca|A casa serve de garantia a um empréstimo
défice|Gasta-se mais do que se recebe
falência|Fim de uma empresa que não consegue pagar
quórum|Número mínimo de pessoas para uma votação valer
decreto|Decisão do Governo com força de lei
jurista|Especialista em leis
arguido|Suspeito num processo-crime
sentença|Decisão final do juiz
perjúrio|Mentira dita sob juramento
amnistia|Perdão geral, dado por lei
plágio|Copiar a obra de outra pessoa
patente|Direito exclusivo sobre uma invenção
cursor|Mostra no ecrã onde estás a escrever
alicerce|Base que segura um edifício
abóbada|Teto curvo de muitas igrejas
viaduto|Passa por cima de uma estrada ou de um vale
aqueduto|Leva água por cima de arcos
enologia|Estudo dos vinhos
açafrão|Especiaria cara, tirada de uma flor
alecrim|Erva aromática de flores azuladas
alquimia|Procurava transformar chumbo em ouro
amuleto|Dizem que dá sorte a quem o traz
oráculo|Falava em nome dos deuses, como em Delfos
quimera|Monstro da mitologia, ou sonho impossível
odisseia|Viagem longa e cheia de aventuras
utopia|Sociedade perfeita que não existe`;

const order = n => `${n}.ª`;

export default {
  lists: { b1, b2, b3, b4 },
  letters: 'ABCDEFGHIJLMNOPQRSTUVXZ',

  how: (tries, seconds) => `Há uma palavra escondida, e tens uma pista. Junta letras e acende as lâmpadas: elas dizem-te quais estão certas. Tens ${tries} tentativas, com ${seconds} segundos para cada uma. Os acentos não contam.`,
  start: 'Acender o farol', today: 'A palavra de hoje', other: 'Palavra de outro dia', words: 'As minhas palavras',
  todayDone: 'Já viste a palavra de hoje. Amanhã há outra, igual para todos os da tua idade.',
  waiting: 'A palavra de hoje está à tua espera. É a mesma para todos os da tua idade.',
  have: (n, all) => n ? `Descobriste ${n} de ${all} palavras` : 'Ainda não descobriste nenhuma palavra.',
  step: (n, all) => `Tentativa ${n} de ${all}`,

  clue: 'Pista',
  signs: 'Luz cheia: letra certa no sítio certo. Meia luz: existe, mas noutro sítio.',
  first: 'A primeira letra já está acesa. Meia luz: a letra existe, mas noutro sítio.',
  button: 'Acender', erase: 'Apagar a última letra',
  result: (full, half) => full || half ? `${full} no sítio certo${half ? ` e ${half} noutro sítio` : ''}.` : 'Nenhuma destas letras existe na palavra.',
  late: 'O tempo acabou, e esta tentativa ficou às escuras.',
  twice: 'Já experimentaste essas letras.',
  go: 'Continuar',

  right: n => n === 1 ? 'Certo, logo à primeira!' : `Certo, à ${order(n)} tentativa!`,
  dark: 'Desta vez, o farol ficou às escuras.',
  was: word => `Era «${word}»`,
  back: 'Esta palavra vai voltar noutro dia.',
  share: 'Desafiar um amigo', shared: 'Desafio copiado',
  // tries: 0 se não a descobriu. A palavra nunca vai na mensagem.
  message: ({ letters, clue, tries, daily }) => `${daily ? `A palavra de hoje no Farol das Palavras tem ${letters} letras` : `Há uma palavra de ${letters} letras no Farol das Palavras`}, com esta pista: «${clue}». ${!tries ? 'Não a descobri' : tries === 1 ? 'Descobri-a logo à primeira' : `Descobri-a em ${tries} tentativas`}. E tu, consegues?`,
  whole: 'O farol está sempre aceso!',
  wholeBody: n => `Descobriste as ${n} palavras da tua idade. Parabéns! Podes continuar a acender o farol sempre que quiseres.`,

  book: 'Aqui ficam as palavras que descobriste, com as pistas.',
  ready: 'Voltar',

  // Para quem ouve o ecrã.
  marks: { full: 'luz cheia', half: 'meia luz', off: 'apagada' }, row: 'As tuas tentativas', empty: 'às escuras', typed: letters => `Letras: ${letters || 'nenhuma'}`,
};
