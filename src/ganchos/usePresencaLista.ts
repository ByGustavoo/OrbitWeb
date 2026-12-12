import { useEffect, useReducer, useRef } from 'react';
import { prefereMovimentoReduzido } from '@/utilitarios/movimento';
import { mesclarPresenca } from '@/utilitarios/presencaLista';
import type { ChaveLista, ItemPresente } from '@/utilitarios/presencaLista';

const DURACAO_SAIDA_MS = 360;

export function usePresencaLista<T>(itens: T[], chaveDe: (item: T) => ChaveLista): ItemPresente<T>[] {
  const [, atualizar] = useReducer((versao: number) => versao + 1, 0);
  const presentes = useRef<ItemPresente<T>[]>([]);
  const remocoes = useRef(new Map<ChaveLista, number>());
  presentes.current = mesclarPresenca(presentes.current, itens, chaveDe);

  useEffect(() => {
    const pendentes = remocoes.current;
    const saindo = new Set(presentes.current.filter((presente) => presente.saindo).map((presente) => presente.chave));

    pendentes.forEach((temporizador, chave) => {
      if (saindo.has(chave)) return;
      window.clearTimeout(temporizador);
      pendentes.delete(chave);
    });

    saindo.forEach((chave) => {
      if (pendentes.has(chave)) return;
      const temporizador = window.setTimeout(
        () => {
          pendentes.delete(chave);
          presentes.current = presentes.current.filter((presente) => presente.chave !== chave);
          atualizar();
        },
        prefereMovimentoReduzido() ? 0 : DURACAO_SAIDA_MS,
      );
      pendentes.set(chave, temporizador);
    });
  });

  useEffect(() => {
    const pendentes = remocoes.current;
    return () => {
      pendentes.forEach((temporizador) => window.clearTimeout(temporizador));
      pendentes.clear();
    };
  }, []);

  return presentes.current;
}
