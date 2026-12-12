import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { Location } from 'react-router-dom';
import { caminhos } from '@/rotas/caminhos';
import { podeAnimar } from '@/utilitarios/movimento';

const DURACAO_SAIDA_PAGINA_MS = 140;
const CAMINHOS_DE_REDIRECIONAMENTO: string[] = [caminhos.inicio, caminhos.historicoEstudos];

interface TrocaDePagina {
  caminhoAtual: string;
  saindo: boolean;
}

const ContextoTrocaDePagina = createContext<TrocaDePagina | null>(null);

interface ProvedorTrocaDePaginaProps {
  children: (localizacaoExibida: Location) => ReactNode;
}

export function ProvedorTrocaDePagina({ children }: ProvedorTrocaDePaginaProps) {
  const atual = useLocation();
  const [exibida, setExibida] = useState(atual);
  const saindo =
    atual.pathname !== exibida.pathname && !CAMINHOS_DE_REDIRECIONAMENTO.includes(exibida.pathname) && podeAnimar();

  if (!saindo && exibida !== atual) setExibida(atual);

  useEffect(() => {
    if (!saindo) return;
    const temporizador = window.setTimeout(() => setExibida(atual), DURACAO_SAIDA_PAGINA_MS);
    return () => window.clearTimeout(temporizador);
  }, [saindo, atual]);

  const valor = useMemo(() => ({ caminhoAtual: atual.pathname, saindo }), [atual.pathname, saindo]);

  return (
    <ContextoTrocaDePagina.Provider value={valor}>{children(saindo ? exibida : atual)}</ContextoTrocaDePagina.Provider>
  );
}

export function useTrocaDePagina(): TrocaDePagina {
  const contexto = useContext(ContextoTrocaDePagina);
  if (!contexto) throw new Error('useTrocaDePagina precisa estar dentro de <ProvedorTrocaDePagina>.');
  return contexto;
}
