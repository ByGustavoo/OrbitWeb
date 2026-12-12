import { useEffect, useRef, useState } from 'react';
import { desacelerar, podeAnimar, prefereMovimentoReduzido } from '@/utilitarios/movimento';

const DURACAO_MS = 1500;

export function useContagem(alvo: number): number {
  const [valor, setValor] = useState(() => (prefereMovimentoReduzido() ? alvo : 0));
  const valorAtual = useRef(valor);

  useEffect(() => {
    const inicio = valorAtual.current;
    if (inicio === alvo) return;
    if (!podeAnimar()) {
      valorAtual.current = alvo;
      setValor(alvo);
      return;
    }

    let quadro = 0;
    const comeco = performance.now();
    const passo = (agora: number) => {
      const progresso = Math.min(1, (agora - comeco) / DURACAO_MS);
      const proximo = Math.round(inicio + (alvo - inicio) * desacelerar(progresso));
      valorAtual.current = proximo;
      setValor(proximo);
      if (progresso < 1) quadro = requestAnimationFrame(passo);
    };
    const concluirQuandoOculta = () => {
      if (!document.hidden) return;
      cancelAnimationFrame(quadro);
      valorAtual.current = alvo;
      setValor(alvo);
    };
    quadro = requestAnimationFrame(passo);
    document.addEventListener('visibilitychange', concluirQuandoOculta);
    return () => {
      cancelAnimationFrame(quadro);
      document.removeEventListener('visibilitychange', concluirQuandoOculta);
    };
  }, [alvo]);

  return valor;
}
