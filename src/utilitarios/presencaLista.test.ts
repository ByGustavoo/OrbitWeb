import { describe, expect, it } from 'vitest';
import { mesclarPresenca } from './presencaLista';
import type { ItemPresente } from './presencaLista';

const identidade = (item: string) => item;
const presentes = (...itens: string[]): ItemPresente<string>[] => itens.map((item) => ({ chave: item, item, saindo: false }));
const resumir = (lista: ItemPresente<string>[]) => lista.map(({ item, saindo }) => (saindo ? `-${item}` : item)).join(' ');

describe('mesclarPresenca', () => {
  it('mantém o item removido na posição em que estava, marcado como saindo', () => {
    expect(resumir(mesclarPresenca(presentes('a', 'b', 'c'), ['a', 'c'], identidade))).toBe('a -b c');
  });

  it('mantém o primeiro e o último removidos nas pontas', () => {
    expect(resumir(mesclarPresenca(presentes('a', 'b', 'c'), ['b'], identidade))).toBe('-a b -c');
  });

  it('preserva a ordem de itens vizinhos removidos juntos', () => {
    expect(resumir(mesclarPresenca(presentes('a', 'b', 'c', 'd'), ['a', 'd'], identidade))).toBe('a -b -c d');
  });

  it('devolve o item ao estado normal quando ele volta antes de terminar a saída', () => {
    const saindo = mesclarPresenca(presentes('a', 'b'), ['a'], identidade);
    expect(resumir(mesclarPresenca(saindo, ['a', 'b'], identidade))).toBe('a b');
  });

  it('não muda nada ao repetir a mesma mesclagem', () => {
    const primeira = mesclarPresenca(presentes('a', 'b', 'c'), ['a', 'c'], identidade);
    expect(mesclarPresenca(primeira, ['a', 'c'], identidade)).toEqual(primeira);
  });

  it('inclui itens novos sem marcar saída', () => {
    expect(resumir(mesclarPresenca(presentes('a'), ['a', 'b'], identidade))).toBe('a b');
  });

  it('troca a lista inteira sem saída quando nenhum item continua', () => {
    expect(resumir(mesclarPresenca(presentes('a', 'b'), ['c', 'd'], identidade))).toBe('c d');
  });
});
