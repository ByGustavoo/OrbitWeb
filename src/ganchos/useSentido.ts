import { useState } from 'react';

export type Sentido = -1 | 0 | 1;

export function useSentido(valor: string | number): Sentido {
  const [estado, setEstado] = useState<{ valor: string | number; sentido: Sentido }>({ valor, sentido: 0 });
  if (valor === estado.valor) return estado.sentido;
  const sentido: Sentido = valor > estado.valor ? 1 : -1;
  setEstado({ valor, sentido });
  return sentido;
}
