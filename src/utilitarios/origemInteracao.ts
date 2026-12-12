const VALIDADE_DO_TOQUE_MS = 1500;

interface PontoInteracao {
  x: number;
  y: number;
  instante: number;
}

let ultimoToque: PontoInteracao | null = null;

document.addEventListener(
  'pointerdown',
  (evento) => {
    ultimoToque = { x: evento.clientX, y: evento.clientY, instante: performance.now() };
  },
  true,
);

document.addEventListener(
  'keydown',
  () => {
    ultimoToque = null;
  },
  true,
);

export function pontoDaInteracao(): { x: number; y: number } | null {
  if (!ultimoToque || performance.now() - ultimoToque.instante > VALIDADE_DO_TOQUE_MS) return null;
  return { x: ultimoToque.x, y: ultimoToque.y };
}
