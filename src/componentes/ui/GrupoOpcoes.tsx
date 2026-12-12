import { useId, useRef } from 'react';
import { useIndicadorDeslizante } from '@/ganchos/useIndicadorDeslizante';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './GrupoOpcoes.module.css';

export interface OpcaoGrupo<T extends string> {
  valor: T;
  rotulo: string;
}

export interface GrupoOpcoesProps<T extends string> {
  rotulo: string;
  opcoes: OpcaoGrupo<T>[];
  valor: T;
  aoMudar: (valor: T) => void;
  tamanho?: 'sm' | 'md';
  className?: string;
}

export function GrupoOpcoes<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  tamanho = 'md',
  className,
}: GrupoOpcoesProps<T>) {
  const nome = useId();
  const grupoRef = useRef<HTMLDivElement>(null);
  useIndicadorDeslizante(grupoRef, valor);

  return (
    <div
      ref={grupoRef}
      role="radiogroup"
      aria-label={rotulo}
      className={juntarClasses(estilos.grupo, estilos[tamanho], className)}
    >
      <span className={estilos.indicador} aria-hidden="true" />
      {opcoes.map((opcao) => (
        <label key={opcao.valor} className={estilos.opcao} data-ativo={valor === opcao.valor}>
          <input
            type="radio"
            name={nome}
            value={opcao.valor}
            checked={valor === opcao.valor}
            onChange={() => aoMudar(opcao.valor)}
            className={estilos.entrada}
          />
          <span className={estilos.rotulo}>{opcao.rotulo}</span>
        </label>
      ))}
    </div>
  );
}
