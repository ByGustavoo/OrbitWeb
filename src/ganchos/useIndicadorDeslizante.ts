import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';

const SELETOR_ATIVO = '[data-ativo="true"]';

function posicaoDentroDe(elemento: HTMLElement, conteiner: HTMLElement): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (let atual: HTMLElement | null = elemento; atual && atual !== conteiner; atual = atual.offsetParent as HTMLElement | null) {
    x += atual.offsetLeft;
    y += atual.offsetTop;
  }
  return { x, y };
}

export function useIndicadorDeslizante(conteiner: RefObject<HTMLElement>, ativo: unknown): void {
  useLayoutEffect(() => {
    const elemento = conteiner.current;
    if (!elemento) return;

    const posicionar = () => {
      const alvo = elemento.querySelector<HTMLElement>(SELETOR_ATIVO);
      if (!alvo) {
        delete elemento.dataset.indicador;
        return;
      }
      const { x, y } = posicaoDentroDe(alvo, elemento);
      elemento.style.setProperty('--indicador-x', `${x}px`);
      elemento.style.setProperty('--indicador-y', `${y}px`);
      elemento.style.setProperty('--indicador-largura', `${alvo.offsetWidth}px`);
      elemento.style.setProperty('--indicador-altura', `${alvo.offsetHeight}px`);
      if (elemento.dataset.indicador) return;
      elemento.dataset.indicador = 'posicionado';
      void elemento.offsetWidth;
      elemento.dataset.indicador = 'pronto';
    };

    posicionar();
    const observador = new ResizeObserver(posicionar);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [conteiner, ativo]);
}
