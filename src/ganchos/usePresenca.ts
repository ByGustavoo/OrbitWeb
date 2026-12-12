import { useEffect, useState } from 'react';
import { prefereMovimentoReduzido } from '@/utilitarios/movimento';

export interface Presenca {
  montado: boolean;
  saindo: boolean;
}

export function usePresenca(visivel: boolean, duracaoSaidaMs: number): Presenca {
  const [montado, setMontado] = useState(visivel);
  if (visivel && !montado) setMontado(true);

  useEffect(() => {
    if (visivel || !montado) return;
    const temporizador = window.setTimeout(() => setMontado(false), prefereMovimentoReduzido() ? 0 : duracaoSaidaMs);
    return () => window.clearTimeout(temporizador);
  }, [visivel, montado, duracaoSaidaMs]);

  return { montado: visivel || montado, saindo: !visivel && montado };
}
