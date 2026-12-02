// Relógio de contagem regressiva na parede cinza do logo, à direita dele,
// virado para o corredor: quantos dias, horas e minutos faltam para 18 de
// dezembro às 18h. É um painel desenhado num canvas que vira textura; o
// desenho só muda na virada do minuto, e aí o andar redesenha um quadro.
import * as THREE from 'three';
import { acompanhar, ROTULO_ALVO } from '../ui/contagem.js';

/* parede cinza: face sul em z = 7,0; o logo ocupa x de 4,5 a 9,7 */
const POS = { x: 11.9, y: 1.85, z: 7.0 };
const LARG = 2.8;                        /* metros */
const ALT = 1.2;
const PX = 512;                          /* pixels por metro na textura */

const FUNDO = '#14171c';
const DIGITO = '#ffcf5a';
const TEXTO = '#e9e6df';
const SUAVE = '#9aa0a8';
const FONTE = "system-ui, -apple-system, 'Segoe UI', sans-serif";

const dois = n => String(n).padStart(2, '0');

/** Desenha o painel no canvas. Exportada para dar para testar sem WebGL. */
export function desenharRelogio(ctx, w, h, f) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = FUNDO;
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = SUAVE;
  ctx.font = `600 ${h * 0.075}px ${FONTE}`;
  ctx.fillText('CONTAGEM REGRESSIVA', w / 2, h * 0.14);
  ctx.fillStyle = TEXTO;
  ctx.font = `700 ${h * 0.1}px ${FONTE}`;
  ctx.fillText(ROTULO_ALVO, w / 2, h * 0.27);

  if (f.acabou) {
    ctx.fillStyle = DIGITO;
    ctx.font = `800 ${h * 0.3}px ${FONTE}`;
    ctx.fillText('Chegou!', w / 2, h * 0.7);
    return;
  }

  const blocos = [
    [f.dias > 99 ? String(f.dias) : dois(f.dias), f.dias === 1 ? 'DIA' : 'DIAS'],
    [dois(f.horas), f.horas === 1 ? 'HORA' : 'HORAS'],
    [dois(f.minutos), f.minutos === 1 ? 'MINUTO' : 'MINUTOS'],
  ];
  const coluna = w / 3;
  const base = h * 0.75;
  const tam = h * 0.42;
  for (let i = 0; i < 3; i++) {
    const cx = coluna * (i + 0.5);
    const [num, rot] = blocos[i];
    ctx.font = `800 ${tam}px ${FONTE}`;
    ctx.fillStyle = DIGITO;
    ctx.fillText(num, cx, base);
    ctx.fillStyle = SUAVE;
    ctx.font = `600 ${h * 0.075}px ${FONTE}`;
    ctx.fillText(rot, cx, h * 0.9);
    if (i < 2) {
      ctx.fillStyle = DIGITO;
      ctx.font = `800 ${tam * 0.8}px ${FONTE}`;
      ctx.fillText(':', coluna * (i + 1), base - tam * 0.06);
    }
  }
}

/**
 * Pendura o relógio na cena.
 * @param cena    THREE.Scene
 * @param marcar  pede um quadro novo ao andar
 * @returns {{malha, parar()}}
 */
export function criarRelogio(cena, marcar) {
  const grupo = new THREE.Group();
  grupo.name = 'relogio';

  /* moldura escura saindo um pouco da parede */
  const moldura = new THREE.Mesh(
    new THREE.BoxGeometry(LARG + 0.12, ALT + 0.12, 0.06),
    new THREE.MeshLambertMaterial({ color: 0x2a2c31 }),
  );
  moldura.position.set(POS.x, POS.y, POS.z + 0.03);
  grupo.add(moldura);

  const cv = document.createElement('canvas');
  cv.width = Math.round(LARG * PX);
  cv.height = Math.round(ALT * PX);
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(LARG, ALT), new THREE.MeshBasicMaterial({ map: tex }));
  malha.position.set(POS.x, POS.y, POS.z + 0.065);
  grupo.add(malha);
  cena.add(grupo);

  let ultima = null, parado = false;
  function desenhar(f) {
    ultima = f;
    if (!ctx || parado) return;
    desenharRelogio(ctx, cv.width, cv.height, f);
    tex.needsUpdate = true;
    marcar();
  }
  const pararContagem = acompanhar(desenhar);
  /* a fonte do site pode chegar depois do primeiro desenho */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (ultima) desenhar(ultima); }).catch(() => {});

  return {
    malha,
    parar() { parado = true; pararContagem(); },
  };
}
