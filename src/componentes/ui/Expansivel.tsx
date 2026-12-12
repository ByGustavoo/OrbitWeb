import { useRef, useState } from 'react';
import type { AnimationEvent, CSSProperties, ReactNode } from 'react';
import { usePresenca } from '@/ganchos/usePresenca';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './Expansivel.module.css';

const DURACAO_SAIDA_MS = 240;

export interface ExpansivelProps {
  aberto: boolean;
  vao?: string;
  className?: string;
  children: ReactNode;
}

export function Expansivel({ aberto, vao, className, children }: ExpansivelProps) {
  const { montado, saindo } = usePresenca(aberto, DURACAO_SAIDA_MS);
  const [abertoAntes, setAbertoAntes] = useState(aberto);
  const [abrindo, setAbrindo] = useState(false);
  const ultimoConteudo = useRef(children);
  if (aberto) ultimoConteudo.current = children;

  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto);
    setAbrindo(aberto);
  }

  if (!montado) return null;

  const aoTerminar = (evento: AnimationEvent<HTMLDivElement>) => {
    if (evento.target === evento.currentTarget) setAbrindo(false);
  };

  return (
    <div
      className={juntarClasses(estilos.expansivel, abrindo && estilos.abrindo, saindo && estilos.fechando, className)}
      style={vao ? ({ '--vao': vao } as CSSProperties) : undefined}
      aria-hidden={saindo || undefined}
      onAnimationEnd={aoTerminar}
    >
      <div className={estilos.interno}>{ultimoConteudo.current}</div>
    </div>
  );
}
