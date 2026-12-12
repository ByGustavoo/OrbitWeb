import { usePresencaLista } from '@/ganchos/usePresencaLista';
import type { TarefaDTO } from '@/modelos/tarefas';
import { ItemTarefa } from './ItemTarefa';

export interface ItensTarefaProps {
  tarefas: TarefaDTO[];
  hojeIso: string;
  idsEnviando: ReadonlySet<number>;
  aoAlternarConclusao: (tarefa: TarefaDTO) => void;
  aoAbrir: (tarefa: TarefaDTO) => void;
  indiceInicial?: number;
  mostrarDia?: boolean;
  mostrarSituacao?: boolean;
  rotulo?: string;
  className?: string;
}

const chaveDaTarefa = (tarefa: TarefaDTO) => tarefa.id;

export function ItensTarefa({
  tarefas,
  hojeIso,
  idsEnviando,
  aoAlternarConclusao,
  aoAbrir,
  indiceInicial = 0,
  mostrarDia = false,
  mostrarSituacao = false,
  rotulo,
  className,
}: ItensTarefaProps) {
  const presentes = usePresencaLista(tarefas, chaveDaTarefa);

  return (
    <ul className={className} aria-label={rotulo}>
      {presentes.map(({ chave, item: tarefa, saindo }, indice) => (
        <ItemTarefa
          key={chave}
          tarefa={tarefa}
          hojeIso={hojeIso}
          indice={indice + indiceInicial}
          mostrarDia={mostrarDia}
          mostrarSituacao={mostrarSituacao}
          enviando={idsEnviando.has(tarefa.id)}
          saindo={saindo}
          aoAlternarConclusao={aoAlternarConclusao}
          aoAbrir={aoAbrir}
        />
      ))}
    </ul>
  );
}
