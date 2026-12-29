// O que o Conhecimento Tático diz em português europeu quando se joga com um amigo. O resto está em js/lang/pt.js, em "football".

import { HALF, KICKS } from '../together.js';
import shared from '../../together/words/pt.js';

const goals = n => `${n} ${n === 1 ? 'golo' : 'golos'}`;

export default {
  ...shared('Conhecimento Tático', { artigo: 'o', pair: true, robot: 'contra' }),
  about: 'Com um amigo, cada um tem a sua equipa e perguntas para a sua idade. A tua carreira fica guardada.',
  how: `Quem tem a bola escolhe um lado, e o outro escolhe o lado que fecha. Depois respondem os dois ao mesmo tempo. São ${HALF} perguntas em cada parte, e ganha quem marcar mais golos.`,
  needed: 'Falta um amigo.',

  half: (part, n) => `${part}.ª parte, ${n} de ${HALF}`,
  penalties: 'Penáltis',
  shootout: (us, them) => `${us} a ${them} nos penáltis`,
  close: { pass: 'Que lado fechas?', shot: 'Que lado da baliza fechas?' },
  moves: { pass: 'Fechar o passe', shot: 'Defender o remate' },
  // O que está em jogo. who: o outro.
  attack: {
    pass: who => `Se acertares, a bola avança. Só não passa se ${who} fechar esse lado e também acertar.`,
    shot: who => `Se acertares, é golo. Só não entra se ${who} fechar esse lado e também acertar.`,
  },
  defend: {
    pass: who => `${who} tem a bola. Se fechares o lado certo e acertares, a bola é tua.`,
    shot: who => `${who} vai rematar. Se fechares o lado certo e acertares, defendes.`,
  },
  answered: who => `${who} já respondeu.`,
  thinking: who => `${who} ainda está a pensar.`,
  wait: 'À espera da resposta',
  right: 'Certo!',

  // O que aconteceu. closed: se quem defende fechou o lado certo. there: se o outro lá estava.
  mine: {
    pass: (who, closed, there) => `Passe feito!${!there ? '' : closed ? ` ${who} fechou esse lado, mas não acertou.` : ` ${who} fechou o outro lado.`}`,
    goal: (who, closed, there) => `Golo!${!there ? '' : closed ? ` ${who} fechou esse lado, mas não acertou.` : ` ${who} fechou o outro lado.`}`,
    stopped: (who, shot) => `${who} fechou esse lado e também acertou. ${shot ? 'O remate foi defendido.' : 'Perdeste a bola.'}`,
    missed: (who, shot) => shot ? 'O remate não entrou.' : `Perdeste a bola para ${who}.`,
  },
  theirs: {
    pass: (who, closed) => closed ? `Fechaste o lado certo, mas faltou a resposta, e ${who} passou a bola.` : `${who} passou a bola pelo outro lado.`,
    goal: (who, closed) => closed ? `Fechaste o lado certo, mas faltou a resposta. Golo de ${who}.` : `${who} rematou para o outro lado. Golo!`,
    stopped: (who, shot) => shot ? 'Fechaste o lado certo e defendeste o remate!' : 'Fechaste o lado certo e a bola é tua!',
    missed: (who, shot, there) => `${there ? `${who} não acertou` : `${who} não está cá agora`}, ${shot ? 'e o remate não entrou.' : 'e a bola é tua.'}`,
  },
  next: {
    half: who => `Intervalo! A segunda parte começa com a bola ${who ? `de ${who}` : 'do teu lado'}.`,
    penalties: `Está empatado, por isso vão aos penáltis: um remate de cada um, à vez, até alguém ficar à frente. São ${KICKS} para cada um, no máximo.`,
    over: 'O árbitro apita para o fim do jogo.',
  },
  onward: 'Continuar', end: 'Ver o resultado',
  meanwhile: 'O jogo continuou enquanto estiveste fora.',
  news: { away: who => `${who} saiu`, back: who => `${who} voltou` },

  whoWon: who => `${who} ganhou!`, youWon: 'Ganhaste!', draw: 'Empate!',
  did: (n, right) => `${goals(n)}, ${right} ${right === 1 ? 'certa' : 'certas'}`,
  both: (right, all) => `Juntos acertaram em <b>${right} de ${all}</b> perguntas.`,
  learn: 'Para aprenderes',
};
