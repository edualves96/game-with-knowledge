// O que todos os jogos com amigos dizem da mesma maneira, em português europeu. game: o nome do jogo. artigo: o do nome, «a» ou «o».
// pair: se o jogo é só para dois. robot: «contra» ou «com», nos jogos em que o computador também joga (js/together/home.js).

export default (game, { artigo = 'a', pair = false, robot = null } = {}) => ({
  ask: robot ? 'Como queres jogar?' : `Só tu ou com ${pair ? 'um amigo' : 'amigos'}?`,
  ...(robot && { robot: { contra: 'Contra o computador', com: 'Com o computador' }[robot], robots: ['RobôCurioso', 'RobôRisonho', 'RobôSonhador', 'RobôTagarela', 'RobôAventureiro', 'RobôBrincalhão'] }),
  alone: 'Só eu', together: pair ? 'Com um amigo' : 'Com amigos', have: 'Tenho um código',
  enter: 'Escreve o código do convite', digits: 'São seis algarismos.', go: 'Entrar', back: 'Voltar',
  coming: 'A entrar…', again: 'Tentar outra vez',
  problems: {
    none: `Esse código não abre nenhum jogo d${artigo} ${game}. Confirma o código e o jogo com quem te convidou.`,
    started: 'Esse jogo já começou. Pede um convite para o próximo.',
    full: 'Esse jogo já está cheio.',
    busy: 'Há muita gente a entrar ao mesmo tempo. Tenta daqui a um minuto.',
    rules: 'Um dos aparelhos ainda tem a versão antiga do jogo. Fechem a página em todos e voltem a abri-la.',
    offline: 'Não foi possível ligar ao jogo. Vê se tens internet e tenta outra vez.',
    over: `O jogo com ${pair ? 'o teu amigo' : 'os teus amigos'} já acabou.`,
    left: 'Saíste do jogo. Podes voltar com o mesmo convite.',
  },

  waiting: 'Sala de espera',
  invite: n => n === 0 ? 'Estão todos!' : n === 1 ? pair ? 'Convida um amigo' : 'Convida mais um amigo' : `Convida até ${n} amigos`,
  code: 'Código do convite', send: 'Enviar convite', copied: 'Convite copiado',
  message: code => `Joga comigo n${artigo} ${game}! O código do convite é ${code}.`,
  you: 'Tu', in: 'Já entrou', free: 'Lugar livre',
  came: who => `${who} entrou.`, went: who => `${who} saiu.`,
  safe: 'Só entra quem tiver o convite. Não há conversas: só se veem os nomes à sorte.',
  start: n => `Começar com ${n}`,
  host: who => `${who} começa o jogo quando estiverem todos.`,

  left: 'saiu',
  sending: 'Só um momento…', trouble: 'Sem ligação. A tentar outra vez…',
  over: 'Fim do jogo',
  more: 'Jogar outra vez', leave: 'Sair',
  wants: names => `${names.join(' e ')} ${names.length > 1 ? 'querem' : 'quer'} jogar outra vez.`,
});
