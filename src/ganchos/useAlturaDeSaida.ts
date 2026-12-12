import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';

export const CLASSE_SAINDO_DA_LISTA = 'saindo-da-lista';

interface AlturaDeSaida<T extends HTMLElement> {
  referencia: RefObject<T>;
  classe: string | null;
  estilo: CSSProperties | null;
}

export function useAlturaDeSaida<T extends HTMLElement>(saindo: boolean): AlturaDeSaida<T> {
  const referencia = useRef<T>(null);
  const [altura, setAltura] = useState<number | null>(null);

  useLayoutEffect(() => {
    setAltura(saindo ? (referencia.current?.offsetHeight ?? null) : null);
  }, [saindo]);

  if (!saindo || altura === null) return { referencia, classe: null, estilo: null };
  return { referencia, classe: CLASSE_SAINDO_DA_LISTA, estilo: { '--altura-saida': `${altura}px` } as CSSProperties };
}
