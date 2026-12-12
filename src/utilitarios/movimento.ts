export function prefereMovimentoReduzido(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function podeAnimar(): boolean {
  return !prefereMovimentoReduzido() && !document.hidden;
}

export function desacelerar(progresso: number): number {
  return 1 - (1 - progresso) ** 3;
}
