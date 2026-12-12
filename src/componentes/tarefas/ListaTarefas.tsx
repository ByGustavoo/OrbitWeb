import type { CSSProperties } from 'react';
import { useAlturaDeSaida } from '@/ganchos/useAlturaDeSaida';
import { usePresencaLista } from '@/ganchos/usePresencaLista';
import type { TarefaDTO } from '@/modelos/tarefas';
import { deDataIso, diasEntre } from '@/utilitarios/datas';
import { formatarDiaCompleto } from '@/utilitarios/formatacao';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import type { ItemPresente } from '@/utilitarios/presencaLista';
import { ItemTarefa } from './ItemTarefa';
import { ItensTarefa } from './ItensTarefa';
import estilos from './ListaTarefas.module.css';

export interface ListaTarefasProps {
  tarefas: TarefaDTO[];
  hojeIso: string;
  agruparPorDia: boolean;
  idsEnviando: ReadonlySet<number>;
  aoAlternarConclusao: (tarefa: TarefaDTO) => void;
  aoAbrir: (tarefa: TarefaDTO) => void;
}

interface Grupo {
  data: string | null;
  tarefas: ItemPresente<TarefaDTO>[];
  indiceInicial: number;
}

const chaveDaTarefa = (tarefa: TarefaDTO) => tarefa.id;

function agrupar(tarefas: ItemPresente<TarefaDTO>[]): Grupo[] {
  const grupos = new Map<string | null, Grupo>();
  tarefas.forEach((presente, indice) => {
    const { data } = presente.item;
    const grupo = grupos.get(data);
    if (grupo) grupo.tarefas.push(presente);
    else grupos.set(data, { data, tarefas: [presente], indiceInicial: indice });
  });
  return [...grupos.values()];
}

function tituloGrupo(data: string | null, hojeIso: string): { principal: string; relativo: string | null } {
  if (!data) return { principal: 'Sem data', relativo: null };
  const distancia = diasEntre(hojeIso, data);
  const relativo = distancia === 0 ? 'Hoje' : distancia === 1 ? 'Amanhã' : distancia === -1 ? 'Ontem' : null;
  const outroAno = deDataIso(data).getFullYear() !== deDataIso(hojeIso).getFullYear();
  return { principal: `${formatarDiaCompleto(data)}${outroAno ? ` de ${deDataIso(data).getFullYear()}` : ''}`, relativo };
}

type GrupoDoDiaProps = Omit<ListaTarefasProps, 'tarefas' | 'agruparPorDia'> & { grupo: Grupo };

function GrupoDoDia({ grupo, hojeIso, idsEnviando, aoAlternarConclusao, aoAbrir }: GrupoDoDiaProps) {
  const { principal, relativo } = tituloGrupo(grupo.data, hojeIso);
  const passado = grupo.data !== null && grupo.data < hojeIso;
  const restantes = grupo.tarefas.filter((presente) => !presente.saindo).length;
  const grupoSaindo = restantes === 0;
  const { referencia, classe, estilo } = useAlturaDeSaida<HTMLElement>(grupoSaindo);

  return (
    <section
      ref={referencia}
      className={juntarClasses(estilos.grupo, classe)}
      style={estilo ?? undefined}
      aria-label={relativo ? `${relativo}, ${principal}` : principal}
      aria-hidden={grupoSaindo || undefined}
    >
      <h2
        className={juntarClasses(estilos.tituloGrupo, passado && estilos.passado, 'item-em-cascata')}
        style={{ '--indice': grupo.indiceInicial } as CSSProperties}
      >
        {relativo ? <span className={estilos.relativo}>{relativo}</span> : null}
        <span>{principal}</span>
        <span className={estilos.contagem} aria-hidden="true">
          {grupoSaindo ? grupo.tarefas.length : restantes}
        </span>
      </h2>
      <ul className={estilos.itens}>
        {grupo.tarefas.map(({ chave, item: tarefa, saindo }, indice) => (
          <ItemTarefa
            key={chave}
            tarefa={tarefa}
            hojeIso={hojeIso}
            indice={grupo.indiceInicial + indice}
            mostrarSituacao
            enviando={idsEnviando.has(tarefa.id)}
            saindo={saindo && !grupoSaindo}
            aoAlternarConclusao={aoAlternarConclusao}
            aoAbrir={aoAbrir}
          />
        ))}
      </ul>
    </section>
  );
}

function ListaPorDia({ tarefas, ...resto }: Omit<ListaTarefasProps, 'agruparPorDia'>) {
  const presentes = usePresencaLista(tarefas, chaveDaTarefa);
  return agrupar(presentes).map((grupo) => <GrupoDoDia key={grupo.data ?? 'sem-data'} grupo={grupo} {...resto} />);
}

export function ListaTarefas({ agruparPorDia, ...resto }: ListaTarefasProps) {
  return (
    <div className={estilos.lista}>
      {agruparPorDia ? <ListaPorDia {...resto} /> : <ItensTarefa className={estilos.itens} mostrarDia mostrarSituacao {...resto} />}
    </div>
  );
}
