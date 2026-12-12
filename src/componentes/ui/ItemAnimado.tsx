import type { LiHTMLAttributes } from 'react';
import { useAlturaDeSaida } from '@/ganchos/useAlturaDeSaida';
import { juntarClasses } from '@/utilitarios/juntarClasses';

export interface ItemAnimadoProps extends LiHTMLAttributes<HTMLLIElement> {
  saindo?: boolean;
}

export function ItemAnimado({ saindo = false, className, style, children, ...resto }: ItemAnimadoProps) {
  const { referencia, classe, estilo } = useAlturaDeSaida<HTMLLIElement>(saindo);

  return (
    <li
      ref={referencia}
      className={juntarClasses(className, classe)}
      style={{ ...style, ...estilo }}
      aria-hidden={saindo || undefined}
      {...resto}
    >
      {children}
    </li>
  );
}
