export type ChaveLista = string | number;

export interface ItemPresente<T> {
  chave: ChaveLista;
  item: T;
  saindo: boolean;
}

export function mesclarPresenca<T>(
  anteriores: ItemPresente<T>[],
  atuais: T[],
  chaveDe: (item: T) => ChaveLista,
): ItemPresente<T>[] {
  const resultado: ItemPresente<T>[] = atuais.map((item) => ({ chave: chaveDe(item), item, saindo: false }));
  const chavesAtuais = new Set(resultado.map((presente) => presente.chave));
  if (!anteriores.some((anterior) => chavesAtuais.has(anterior.chave))) return resultado;

  let chaveVizinha: ChaveLista | null = null;
  for (const anterior of anteriores) {
    if (!chavesAtuais.has(anterior.chave)) {
      const posicao = chaveVizinha === null ? 0 : resultado.findIndex((presente) => presente.chave === chaveVizinha) + 1;
      resultado.splice(posicao, 0, { ...anterior, saindo: true });
    }
    chaveVizinha = anterior.chave;
  }
  return resultado;
}
