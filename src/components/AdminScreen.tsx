import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  MapPin,
  Download,
  UserPlus,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import {
  ConfigSede,
  PerfilUsuario,
  RegistroPonto,
  TipoPonto,
  Usuario,
} from '../types';
import {
  alternarStatusUsuario,
  listarTodosPontos,
  listarUsuarios,
  obterConfigSede,
  salvarConfigSede,
  salvarUsuario,
} from '../services/pontoService';
import { formatarData, formatarHora } from '../utils/geo';

const LABELS_TIPO: Record<TipoPonto, string> = {
  entrada: 'Entrada',
  almoco_ida: 'Saída Almoço',
  almoco_volta: 'Volta Almoço',
  saida: 'Saída',
};

export const AdminScreen: React.FC = () => {
  const [aba, setAba] = useState<'pontos' | 'usuarios' | 'sede'>('pontos');
  const [pontos, setPontos] = useState<RegistroPonto[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [sede, setSede] = useState<ConfigSede>({
    nome: 'CSOAM — Manaus',
    latitude: -3.1190275,
    longitude: -60.0217314,
    raioMetros: 150,
  });

  const [filtroNome, setFiltroNome] = useState('');
  const [novoMat, setNovoMat] = useState('');
  const [novoNome, setNovoNome] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [novoPerfil, setNovoPerfil] = useState<PerfilUsuario>('funcionario');
  const [aviso, setAviso] = useState('');

  const carregarTudo = useCallback(async () => {
    const [p, u, s] = await Promise.all([
      listarTodosPontos(300),
      listarUsuarios(),
      obterConfigSede(),
    ]);
    setPontos(p);
    setUsuarios(u);
    setSede(s);
  }, []);

  useEffect(() => {
    carregarTudo();
  }, [carregarTudo]);

  const pontosFiltrados = pontos.filter((p) => {
    const termo = filtroNome.trim().toLowerCase();
    if (!termo) return true;
    return (
      p.nome.toLowerCase().includes(termo) ||
      p.matricula.toLowerCase().includes(termo)
    );
  });

  const exportarCsv = () => {
    const cabecalho = 'Matricula;Nome;Tipo;Data;Hora;Distancia(m)\n';
    const linhas = pontosFiltrados
      .map(
        (p) =>
          `${p.matricula};${p.nome};${LABELS_TIPO[p.tipo]};${formatarData(
            p.dataHora
          )};${formatarHora(p.dataHora)};${p.distanciaMetros}`
      )
      .join('\n');
    const blob = new Blob([cabecalho + linhas], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `csoam-pontos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCriarUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoMat.trim() || !novoNome.trim() || !novaSenha.trim()) return;
    await salvarUsuario({
      matricula: novoMat.trim(),
      nome: novoNome.trim(),
      senha: novaSenha.trim(),
      perfil: novoPerfil,
      ativo: true,
    });
    setNovoMat('');
    setNovoNome('');
    setNovaSenha('');
    setAviso('Colaborador salvo com sucesso!');
    await carregarTudo();
  };

  const handleSalvarSede = async (e: React.FormEvent) => {
    e.preventDefault();
    await salvarConfigSede(sede);
    setAviso('Configuração da sede CSOAM atualizada!');
  };

  const usarLocalizacaoAtualComoSede = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setSede((prev) => ({
        ...prev,
        latitude: Number(pos.coords.latitude.toFixed(7)),
        longitude: Number(pos.coords.longitude.toFixed(7)),
      }));
      setAviso('Coordenadas atuais preenchidas! Clique em Salvar para confirmar.');
    });
  };

  return (
    <div>
      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${aba === 'pontos' ? 'active' : ''}`}
          onClick={() => {
            setAba('pontos');
            setAviso('');
          }}
        >
          <ClipboardList size={16} />
          Todos os Pontos
        </button>
        <button
          type="button"
          className={`tab-btn ${aba === 'usuarios' ? 'active' : ''}`}
          onClick={() => {
            setAba('usuarios');
            setAviso('');
          }}
        >
          <Users size={16} />
          Colaboradores
        </button>
        <button
          type="button"
          className={`tab-btn ${aba === 'sede' ? 'active' : ''}`}
          onClick={() => {
            setAba('sede');
            setAviso('');
          }}
        >
          <MapPin size={16} />
          Localização CSOAM
        </button>
      </div>

      {aviso && (
        <div
          className="badge badge-success"
          style={{ width: '100%', padding: 12, borderRadius: 12, marginBottom: 14 }}
        >
          <CheckCircle2 size={16} />
          <span>{aviso}</span>
        </div>
      )}

      {aba === 'pontos' && (
        <div className="card">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <input
              type="text"
              placeholder="Filtrar por nome ou matrícula..."
              value={filtroNome}
              onChange={(e) => setFiltroNome(e.target.value)}
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                border: '1.5px solid var(--border)',
                minWidth: 220,
              }}
            />
            <button type="button" className="btn btn-secondary" onClick={exportarCsv}>
              <Download size={16} />
              Exportar CSV
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Matrícula</th>
                  <th>Colaborador</th>
                  <th>Data</th>
                  <th>Hora</th>
                  <th>Tipo</th>
                  <th>Distância</th>
                </tr>
              </thead>
              <tbody>
                {pontosFiltrados.map((p) => (
                  <tr key={p.id}>
                    <td>{p.matricula}</td>
                    <td>
                      <strong>{p.nome}</strong>
                    </td>
                    <td>{formatarData(p.dataHora)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--forest)' }}>
                      {formatarHora(p.dataHora)}
                    </td>
                    <td>{LABELS_TIPO[p.tipo]}</td>
                    <td>{p.distanciaMetros}m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === 'usuarios' && (
        <div>
          <div className="card">
            <h3 style={{ marginTop: 0, marginBottom: 14, fontSize: 16 }}>
              Adicionar / Atualizar Colaborador
            </h3>
            <form onSubmit={handleCriarUsuario}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: 12,
                }}
              >
                <div className="input-group">
                  <label>Matrícula</label>
                  <input
                    type="text"
                    placeholder="Ex: 0321"
                    value={novoMat}
                    onChange={(e) => setNovoMat(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label>Nome</label>
                  <input
                    type="text"
                    placeholder="Nome completo"
                    value={novoNome}
                    onChange={(e) => setNovoNome(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label>Senha</label>
                  <input
                    type="text"
                    placeholder="Senha de acesso"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label>Perfil</label>
                  <select
                    value={novoPerfil}
                    onChange={(e) => setNovoPerfil(e.target.value as PerfilUsuario)}
                  >
                    <option value="funcionario">Funcionário</option>
                    <option value="rh">RH</option>
                    <option value="dev">Desenvolvedora</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                <UserPlus size={16} />
                Salvar Colaborador
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 16 }}>
              Colaboradores Cadastrados
            </h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Matrícula</th>
                    <th>Nome</th>
                    <th>Perfil</th>
                    <th>Status</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.matricula}>
                      <td>{u.matricula}</td>
                      <td>
                        <strong>{u.nome}</strong>
                      </td>
                      <td style={{ textTransform: 'uppercase', fontSize: 12 }}>
                        {u.perfil}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            u.ativo ? 'badge-success' : 'badge-error'
                          }`}
                        >
                          {u.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: 12 }}
                          onClick={async () => {
                            await alternarStatusUsuario(u.matricula, !u.ativo);
                            await carregarTudo();
                          }}
                        >
                          {u.ativo ? 'Desativar' : 'Ativar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {aba === 'sede' && (
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: 14, fontSize: 16 }}>
            Cerca Virtual da CSOAM (Manaus)
          </h3>
          <form onSubmit={handleSalvarSede}>
            <div className="input-group">
              <label>Nome da Sede</label>
              <input
                type="text"
                value={sede.nome}
                onChange={(e) => setSede({ ...sede, nome: e.target.value })}
              />
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 12,
              }}
            >
              <div className="input-group">
                <label>Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={sede.latitude}
                  onChange={(e) =>
                    setSede({ ...sede, latitude: Number(e.target.value) })
                  }
                />
              </div>
              <div className="input-group">
                <label>Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={sede.longitude}
                  onChange={(e) =>
                    setSede({ ...sede, longitude: Number(e.target.value) })
                  }
                />
              </div>
              <div className="input-group">
                <label>Raio permitido (metros)</label>
                <input
                  type="number"
                  value={sede.raioMetros}
                  onChange={(e) =>
                    setSede({ ...sede, raioMetros: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={usarLocalizacaoAtualComoSede}
              >
                <MapPin size={16} />
                Usar minha localização atual
              </button>
              <button type="submit" className="btn btn-primary">
                Salvar Configuração
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
