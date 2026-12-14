import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { RegistroPonto, TipoPonto, Usuario } from '../types';
import { listarPontosUsuario } from '../services/pontoService';
import { formatarData, formatarHora } from '../utils/geo';

interface Props {
  usuario: Usuario;
}

const LABELS_TIPO: Record<TipoPonto, string> = {
  entrada: 'Entrada',
  almoco_ida: 'Saída Almoço',
  almoco_volta: 'Volta Almoço',
  saida: 'Saída',
};

export const HistoricoScreen: React.FC<Props> = ({ usuario }) => {
  const [registros, setRegistros] = useState<RegistroPonto[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    listarPontosUsuario(usuario.matricula, 100)
      .then(setRegistros)
      .finally(() => setCarregando(false));
  }, [usuario.matricula]);

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <Calendar size={18} color="var(--forest)" />
        <h3 style={{ margin: 0, fontSize: 17 }}>Meu Histórico de Pontos</h3>
      </div>

      {carregando ? (
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Carregando...</p>
      ) : registros.length === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          Você ainda não possui registros de ponto.
        </p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Hora</th>
                <th>Tipo</th>
                <th>Distância</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((r) => (
                <tr key={r.id}>
                  <td>{formatarData(r.dataHora)}</td>
                  <td style={{ fontWeight: 700, color: 'var(--forest)' }}>
                    {formatarHora(r.dataHora)}
                  </td>
                  <td>{LABELS_TIPO[r.tipo]}</td>
                  <td>{r.distanciaMetros}m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
