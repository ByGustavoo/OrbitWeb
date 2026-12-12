import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ambiente } from '@/configuracoes/ambiente';
import { estadoComParametros } from '@/ganchos/useParametrosPagina';
import { LayoutAplicacao } from '@/layouts/LayoutAplicacao';
import { ProvedorTrocaDePagina } from '@/provedores/ProvedorTrocaDePagina';
import { caminhos } from './caminhos';

const carregarPagina = {
  dashboard: () => import('@/paginas/PaginaDashboard'),
  calendario: () => import('@/paginas/PaginaCalendario'),
  tarefas: () => import('@/paginas/PaginaTarefas'),
  estudos: () => import('@/paginas/PaginaEstudos'),
  historico: () => import('@/paginas/PaginaHistorico'),
  revisao: () => import('@/paginas/PaginaRevisaoSemanal'),
  configuracoes: () => import('@/paginas/PaginaConfiguracoes'),
};

const PaginaDashboard = lazy(carregarPagina.dashboard);
const PaginaCalendario = lazy(carregarPagina.calendario);
const PaginaTarefas = lazy(carregarPagina.tarefas);
const PaginaEstudos = lazy(carregarPagina.estudos);
const PaginaHistorico = lazy(carregarPagina.historico);
const PaginaRevisaoSemanal = lazy(carregarPagina.revisao);
const PaginaConfiguracoes = lazy(carregarPagina.configuracoes);
const PaginaComponentes = ambiente.desenvolvimento ? lazy(() => import('@/paginas/PaginaComponentes')) : null;
const PaginaNaoEncontrada = lazy(() => import('@/paginas/PaginaNaoEncontrada'));

const ESPERA_PARA_ADIANTAR_PAGINAS_MS = 1500;

function useAdiantarPaginas() {
  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      void Promise.allSettled(Object.values(carregarPagina).map((carregar) => carregar()));
    }, ESPERA_PARA_ADIANTAR_PAGINAS_MS);
    return () => window.clearTimeout(temporizador);
  }, []);
}

function RedirecionarParaDashboard() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: caminhos.dashboard, search }} replace />;
}

function RedirecionarParaHistoricoDeEstudos() {
  return <Navigate to={caminhos.historico} state={estadoComParametros({ area: 'estudos' })} replace />;
}

export function RotasAplicacao() {
  useAdiantarPaginas();

  return (
    <ProvedorTrocaDePagina>
      {(localizacao) => (
        <Routes location={localizacao}>
          <Route element={<LayoutAplicacao />}>
            <Route path={caminhos.inicio} element={<RedirecionarParaDashboard />} />
            <Route path={caminhos.dashboard} element={<PaginaDashboard />} />
            <Route path={caminhos.calendario} element={<PaginaCalendario />} />
            <Route path={caminhos.tarefas} element={<PaginaTarefas />} />
            <Route path={caminhos.estudos} element={<PaginaEstudos />} />
            <Route path={caminhos.historico} element={<PaginaHistorico />} />
            <Route path={caminhos.historicoEstudos} element={<RedirecionarParaHistoricoDeEstudos />} />
            <Route path={caminhos.revisao} element={<PaginaRevisaoSemanal />} />
            <Route path={caminhos.configuracoes} element={<PaginaConfiguracoes />} />
            {PaginaComponentes ? <Route path={caminhos.componentes} element={<PaginaComponentes />} /> : null}
          </Route>

          <Route
            path="*"
            element={
              <Suspense fallback={null}>
                <PaginaNaoEncontrada />
              </Suspense>
            }
          />
        </Routes>
      )}
    </ProvedorTrocaDePagina>
  );
}
