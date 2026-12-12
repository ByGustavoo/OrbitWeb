import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { KeyboardEvent, ReactNode, RefObject } from 'react';
import { usePresenca } from '@/ganchos/usePresenca';
import { manterTabDentro } from '@/utilitarios/foco';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import { desacelerar, podeAnimar } from '@/utilitarios/movimento';
import estilos from './Flutuante.module.css';

const DISTANCIA_ANCORA = 6;
const MARGEM_LIMITE = 8;
const DURACAO_SAIDA_MS = 170;
const DURACAO_ACOMODACAO_MS = 260;
const SELETOR_LIMITE = '[data-limite-flutuante]';

export interface FlutuanteProps {
  aberto: boolean;
  ancora: RefObject<HTMLElement>;
  aoFechar: (devolverFocoParaAncora: boolean) => void;
  larguraMinimaDaAncora?: boolean;
  id?: string;
  papel?: 'dialog' | 'listbox';
  rotulo?: string;
  className?: string;
  children: ReactNode;
}

interface Limites {
  topo: number;
  base: number;
  esquerda: number;
  direita: number;
}

interface Folga {
  conteiner: HTMLElement;
  paddingOriginal: string;
  paddingBase: number;
  valor: number;
}

function alturaDoCabecalho(): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--altura-cabecalho')) || 0;
}

function limitesDaAncora(ancora: HTMLElement): Limites {
  const conteiner = ancora.closest(SELETOR_LIMITE);
  if (!conteiner) {
    return {
      topo: alturaDoCabecalho(),
      base: window.innerHeight - MARGEM_LIMITE,
      esquerda: MARGEM_LIMITE,
      direita: window.innerWidth - MARGEM_LIMITE,
    };
  }
  const retangulo = conteiner.getBoundingClientRect();
  return {
    topo: Math.max(retangulo.top, 0),
    base: Math.min(retangulo.bottom, window.innerHeight) - MARGEM_LIMITE,
    esquerda: Math.max(retangulo.left, 0) + MARGEM_LIMITE,
    direita: Math.min(retangulo.right, window.innerWidth) - MARGEM_LIMITE,
  };
}

function conteinerRolavel(ancora: HTMLElement): HTMLElement | null {
  return ancora.closest<HTMLElement>(SELETOR_LIMITE) ?? (document.scrollingElement as HTMLElement | null);
}

export function Flutuante({
  aberto,
  ancora,
  aoFechar,
  larguraMinimaDaAncora = false,
  id,
  papel = 'dialog',
  rotulo,
  className,
  children,
}: FlutuanteProps) {
  const painelRef = useRef<HTMLDivElement>(null);
  const folgaRef = useRef<Folga | null>(null);
  const quadroRef = useRef(0);
  const acomodando = useRef(false);
  const { montado, saindo } = usePresenca(aberto, DURACAO_SAIDA_MS);
  const [abertoAntes, setAbertoAntes] = useState(false);
  const [abertura, setAbertura] = useState(0);

  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto);
    if (aberto) setAbertura((atual) => atual + 1);
  }

  const posicionar = useCallback(() => {
    const elementoAncora = ancora.current;
    const painel = painelRef.current;
    if (!elementoAncora || !painel) return;

    const retangulo = elementoAncora.getBoundingClientRect();
    const limites = limitesDaAncora(elementoAncora);
    const topo = retangulo.bottom + DISTANCIA_ANCORA;
    painel.style.minWidth = larguraMinimaDaAncora ? `${retangulo.width}px` : '';
    painel.style.maxWidth = `${limites.direita - limites.esquerda}px`;
    painel.style.setProperty('--altura-disponivel', `${Math.max(limites.base - topo, 0)}px`);
    const esquerda = Math.min(retangulo.left, limites.direita - painel.offsetWidth);
    painel.style.top = `${topo}px`;
    painel.style.left = `${Math.max(esquerda, limites.esquerda)}px`;
  }, [ancora, larguraMinimaDaAncora]);

  const aplicarFolga = useCallback((valor: number) => {
    const folga = folgaRef.current;
    if (!folga) return;
    folga.valor = valor;
    folga.conteiner.style.paddingBottom = valor > 0 ? `${folga.paddingBase + valor}px` : folga.paddingOriginal;
  }, []);

  const animar = useCallback((passo: (progresso: number) => void) => {
    cancelAnimationFrame(quadroRef.current);
    if (!podeAnimar()) {
      acomodando.current = false;
      passo(1);
      return;
    }
    acomodando.current = true;
    const inicio = performance.now();
    const avancar = (agora: number) => {
      const progresso = Math.min(Math.max((agora - inicio) / DURACAO_ACOMODACAO_MS, 0), 1);
      passo(desacelerar(progresso));
      if (progresso < 1) quadroRef.current = requestAnimationFrame(avancar);
      else acomodando.current = false;
    };
    quadroRef.current = requestAnimationFrame(avancar);
  }, []);

  const acomodar = useCallback(() => {
    const elementoAncora = ancora.current;
    const painel = painelRef.current;
    const conteiner = elementoAncora ? conteinerRolavel(elementoAncora) : null;
    if (!elementoAncora || !painel || !conteiner) return;

    painel.style.removeProperty('--altura-disponivel');
    const alturaPainel = painel.offsetHeight;
    const medirFalta = () =>
      elementoAncora.getBoundingClientRect().bottom + DISTANCIA_ANCORA + alturaPainel - limitesDaAncora(elementoAncora).base;
    const falta = medirFalta();
    if (falta <= 0) return;

    if (!folgaRef.current || folgaRef.current.valor === 0) {
      folgaRef.current = {
        conteiner,
        paddingOriginal: conteiner.style.paddingBottom,
        paddingBase: parseFloat(getComputedStyle(conteiner).paddingBottom) || 0,
        valor: 0,
      };
    }
    const folgaInicial = folgaRef.current.valor;
    const rolagemInicial = conteiner.scrollTop;

    aplicarFolga(folgaInicial + falta);
    const alcanceAteOTopo = Math.max(
      elementoAncora.getBoundingClientRect().top - limitesDaAncora(elementoAncora).topo - MARGEM_LIMITE,
      0,
    );
    const rolagemRestante = conteiner.scrollHeight - conteiner.clientHeight - rolagemInicial;
    const deslocamento = Math.min(Math.max(medirFalta(), 0), alcanceAteOTopo, Math.max(rolagemRestante, 0));
    const folgaFinal = Math.max(folgaInicial + falta - Math.max(rolagemRestante - deslocamento, 0), 0);

    const aplicarPasso = (progresso: number) => {
      const valor = folgaInicial + (folgaFinal - folgaInicial) * progresso;
      aplicarFolga(valor);
      conteiner.scrollTop = rolagemInicial + deslocamento * progresso;
      posicionar();
    };
    aplicarPasso(0);
    animar(aplicarPasso);
  }, [ancora, animar, aplicarFolga, posicionar]);

  useLayoutEffect(() => {
    if (!aberto) return;
    posicionar();
    acomodar();
    posicionar();
    return () => {
      const folgaInicial = folgaRef.current?.valor ?? 0;
      cancelAnimationFrame(quadroRef.current);
      acomodando.current = false;
      if (folgaInicial > 0) animar((progresso) => aplicarFolga(folgaInicial * (1 - progresso)));
    };
  }, [aberto, acomodar, animar, aplicarFolga, posicionar]);

  useEffect(
    () => () => {
      cancelAnimationFrame(quadroRef.current);
      aplicarFolga(0);
    },
    [aplicarFolga],
  );

  useEffect(() => {
    if (!montado) return;
    let quadro = 0;
    const agendar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        posicionar();
        const elementoAncora = ancora.current;
        if (!aberto || acomodando.current || !elementoAncora) return;
        const retangulo = elementoAncora.getBoundingClientRect();
        const limites = limitesDaAncora(elementoAncora);
        if (retangulo.bottom <= limites.topo || retangulo.top >= limites.base) aoFechar(false);
      });
    };
    const observador = new ResizeObserver(agendar);
    if (painelRef.current) observador.observe(painelRef.current);
    window.addEventListener('resize', agendar);
    window.addEventListener('scroll', agendar, true);
    return () => {
      cancelAnimationFrame(quadro);
      observador.disconnect();
      window.removeEventListener('resize', agendar);
      window.removeEventListener('scroll', agendar, true);
    };
  }, [aberto, montado, ancora, aoFechar, posicionar]);

  useEffect(() => {
    if (!aberto) return;
    const aoPressionarFora = (evento: PointerEvent) => {
      const alvo = evento.target as Node;
      if (painelRef.current?.contains(alvo) || ancora.current?.contains(alvo)) return;
      aoFechar(false);
    };
    document.addEventListener('pointerdown', aoPressionarFora, true);
    return () => document.removeEventListener('pointerdown', aoPressionarFora, true);
  }, [aberto, ancora, aoFechar]);

  const aoPressionarTecla = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      evento.nativeEvent.stopPropagation();
      aoFechar(true);
      return;
    }
    if (evento.key === 'Tab' && painelRef.current) {
      evento.nativeEvent.stopPropagation();
      manterTabDentro(evento.nativeEvent, painelRef.current);
    }
  };

  if (!montado) return null;

  return createPortal(
    <div
      ref={painelRef}
      id={id}
      role={papel === 'dialog' ? 'dialog' : undefined}
      aria-label={papel === 'dialog' ? rotulo : undefined}
      aria-hidden={saindo || undefined}
      className={juntarClasses(estilos.flutuante, saindo && estilos.saindo, className)}
      onKeyDown={aoPressionarTecla}
    >
      <Fragment key={abertura}>{children}</Fragment>
    </div>,
    document.body,
  );
}
