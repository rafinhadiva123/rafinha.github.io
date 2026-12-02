// Contagem regressiva até 18 de dezembro às 18h (horário de Brasília): um
// selo no alto do palco, no meio, com dias, horas e minutos. Vale para o 3D
// e para a planta (ui/pagina.js monta depois da versão escolhida).

/* 18/12/2026, 18h em Brasília (UTC−3, sem horário de verão) */
export const ALVO = new Date('2026-12-18T18:00:00-03:00');
export const ROTULO_ALVO = '18 de dezembro · 18h';

const MIN = 60 * 1000;

/**
 * Quanto falta de `agora` até `alvo`, em dias, horas e minutos. Pura.
 * Arredonda o minuto para cima: com 30 s faltando ainda mostra "1 min", e
 * só zera (acabou=true) quando a hora chega.
 */
export function faltaPara(agora, alvo = ALVO) {
  const ms = alvo.getTime() - agora.getTime();
  if (!(ms > 0)) return { dias: 0, horas: 0, minutos: 0, acabou: true };
  const total = Math.ceil(ms / MIN);
  return {
    dias: Math.floor(total / 1440),
    horas: Math.floor((total % 1440) / 60),
    minutos: total % 60,
    acabou: false,
  };
}

/** Frase curta para leitor de tela e para a planta sem 3D. Pura. */
export function fraseFalta(f) {
  if (f.acabou) return 'Chegou o dia 18 de dezembro, 18h!';
  const p = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  return `Faltam ${p(f.dias, 'dia', 'dias')}, ${p(f.horas, 'hora', 'horas')} e ${p(f.minutos, 'minuto', 'minutos')}`;
}

/**
 * Chama fn(falta) agora e depois a cada virada de minuto, até parar().
 * @returns parar
 */
export function acompanhar(fn, { alvo = ALVO, relogio = () => new Date() } = {}) {
  let id = 0, parado = false;
  function passo() {
    if (parado) return;
    const agora = relogio();
    const f = faltaPara(agora, alvo);
    fn(f);
    if (f.acabou) return;
    /* acorda logo depois da próxima virada de minuto da contagem */
    const resto = (alvo.getTime() - agora.getTime()) % MIN;
    id = setTimeout(passo, (resto || MIN) + 50);
  }
  passo();
  return () => { parado = true; clearTimeout(id); };
}

/**
 * Põe o selo da contagem no alto do palco, no meio.
 * @returns parar (tira o selo e o relógio)
 */
export function montarContagem(palco, opcoes) {
  const selo = document.createElement('div');
  selo.className = 'esc-contagem';
  selo.setAttribute('role', 'timer');
  const tit = document.createElement('span');
  tit.className = 'ct-tit';
  tit.textContent = `Faltam para ${ROTULO_ALVO}`;
  const num = document.createElement('span');
  num.className = 'ct-num';
  num.setAttribute('aria-hidden', 'true');
  selo.append(tit, num);
  palco.appendChild(selo);

  const dois = n => String(n).padStart(2, '0');
  const pararRelogio = acompanhar(f => {
    selo.setAttribute('aria-label', fraseFalta(f));
    if (f.acabou) {
      tit.textContent = ROTULO_ALVO;
      num.innerHTML = '<span class="ct-fim">Chegou!</span>';
      return;
    }
    num.innerHTML = '';
    for (const [n, rot] of [[f.dias, f.dias === 1 ? 'dia' : 'dias'], [f.horas, 'h'], [f.minutos, 'min']]) {
      const b = document.createElement('b'); b.textContent = dois(n);
      const i = document.createElement('i'); i.textContent = rot;
      num.append(b, i);
    }
  }, opcoes);
  return () => { pararRelogio(); selo.remove(); };
}
