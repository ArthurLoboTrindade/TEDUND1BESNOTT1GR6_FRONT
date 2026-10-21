import { PontoMonitoramento } from './ponto.model';

// RN16 / RF34: torre e posto exigem ao menos um equipamento e um software.
// O formulario generico nao tem listas: ele mostra o PRIMEIRO equipamento e o PRIMEIRO software
// em campos planos, e estas funcoes convertem nos dois sentidos. Na edicao, os itens alem do
// primeiro sao preservados (nada se perde ao salvar).

type Plano = Record<string, unknown>;

/** Item do back → formulario: listas viram os campos planos equipamento.* e software.*. */
export function pontoParaTela(ponto: PontoMonitoramento): object {
  const equipamento = ponto.equipamentos?.[0];
  const software = ponto.softwares?.[0];
  return {
    ...ponto,
    equipamento: equipamento ? { tipo: equipamento.tipo, descricao: equipamento.descricao ?? null } : null,
    software: software
      ? {
          nome: software.nome,
          urlDownload: software.urlDownload,
          tipoLicenca: software.tipoLicenca,
          objetivo: software.objetivo ?? null,
          especies: software.especiesAtividades.join(', '),
        }
      : null,
  };
}

/** Formulario → back: campos planos viram as listas equipamentos e softwares. */
export function pontoParaEnvio(valor: Plano, original: PontoMonitoramento | null): Plano {
  const { equipamento, software, ...resto } = valor;
  const eq = (equipamento ?? {}) as Plano;
  const sw = (software ?? {}) as Plano;

  const novosEquipamentos = eq['tipo'] ? [{ tipo: eq['tipo'], descricao: eq['descricao'] ?? null }] : [];
  const especies = String(sw['especies'] ?? '')
    .split(',')
    .map((especie) => especie.trim())
    .filter((especie) => especie !== '');
  const novosSoftwares = sw['nome']
    ? [
        {
          nome: sw['nome'],
          urlDownload: sw['urlDownload'] ?? null,
          tipoLicenca: sw['tipoLicenca'] ?? null,
          objetivo: sw['objetivo'] ?? null,
          especiesAtividades: especies,
        },
      ]
    : [];

  return {
    ...resto,
    equipamentos: [...novosEquipamentos, ...(original?.equipamentos?.slice(1) ?? [])],
    softwares: [...novosSoftwares, ...(original?.softwares?.slice(1) ?? [])],
  };
}