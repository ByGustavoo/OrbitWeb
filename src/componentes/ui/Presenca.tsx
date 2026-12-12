import { useRef } from 'react';
import type { HTMLAttributes } from 'react';
import { usePresenca } from '@/ganchos/usePresenca';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './Presenca.module.css';

const DURACAO_SAIDA_MS = 160;

export interface PresencaProps extends HTMLAttributes<HTMLDivElement> {
  visivel: boolean;
}

export function Presenca({ visivel, className, children, ...resto }: PresencaProps) {
  const { montado, saindo } = usePresenca(visivel, DURACAO_SAIDA_MS);
  const ultimoConteudo = useRef(children);
  if (visivel) ultimoConteudo.current = children;

  if (!montado) return null;

  return (
    <div
      className={juntarClasses(estilos.presenca, saindo && estilos.saindo, className)}
      aria-hidden={saindo || undefined}
      {...resto}
    >
      {ultimoConteudo.current}
    </div>
  );
}
