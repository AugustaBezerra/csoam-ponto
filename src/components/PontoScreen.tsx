import React, { useEffect, useState, useCallback } from 'react';
import {
  MapPin,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import {
  ConfigSede,
  RegistroPonto,
  TipoPonto,
  Usuario,
} from '../types';
import {
  listarPontosUsuario,
  obterConfigSede,
  registrarPonto,
} from '../services/pontoService';
import {
  calcularDistanciaMetros,
  formatarDataExtenso,
  formatarHora,
} from '../utils/geo';

interface Props {
  usuario: Usuario;
}

const LABELS_TIPO: Record<TipoPonto, string> = {
  entrada: 'Entrada',
  almoco_ida: 'Saída Almoço',
  almoco_volta: 'Volta Almoço',
  saida: 'Saída',
};

const ORDEM_TIPOS: TipoPonto[] = [
  'entrada',
  'almoco_ida',
  'almoco_volta',
  'saida',
];

export const PontoScreen: React.FC<Props> = ({ usuario }) => {
  const [agora, setAgora] = useState(new Date());
  const [sede, setSede] = useState<ConfigSede | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [distancia, setDistancia] = useState<number | null>(null);
  const [erroGps, setErroGps] = useState('');
  const [buscandoGps, setBuscandoGps] = useState(false);

  const [registrosHoje, setRegistrosHoje] = useState<RegistroPonto[]>([]);
  const [tipoSelecionado, setTipoSelecionado] = useState<TipoPonto>('entrada');
  const [registrando, setRegistrando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const carregarDados = useCallback(async () => {
    const [config, pontos] = await Promise.all([
      obterConfigSede(),
      listarPontosUsuario(usuario.matricula, 20),
    ]);
    setSede(config);

    const hojeStr = new Date().toDateString();
    const deHoje = pontos.filter((p) => p.dataHora.toDateString() === hojeStr);
    setRegistrosHoje(deHoje);

    const proximoIndex = Math.min(deHoje.length, ORDEM_TIPOS.length - 1);
    setTipoSelecionado(ORDEM_TIPOS[proximoIndex]);
  }, [usuario.matricula]);

  const atualizarGps = useCallback(() => {
    if (!navigator.geolocation) {
      setErroGps('Seu navegador não suporta geolocalização.');
      return;
    }
    setBuscandoGps(true);
    setErroGps('');

    let finalizado = false;
    const hardTimeout = setTimeout(() => {
      if (!finalizado) {
        finalizado = true;
        setBuscandoGps(false);
        setErroGps(
          'Tempo esgotado ao buscar GPS. Verifique se a localização está ativada no aparelho e clique em Atualizar GPS.'
        );
      }
    }, 7000);

    const onSuccess = (pos: GeolocationPosition) => {
      if (finalizado) return;
      finalizado = true;
      clearTimeout(hardTimeout);
      setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      setBuscandoGps(false);
    };

    const onErrorFinal = (err: GeolocationPositionError) => {
      if (finalizado) return;
      finalizado = true;
      clearTimeout(hardTimeout);
      setBuscandoGps(false);
      if (err.code === err.PERMISSION_DENIED) {
        setErroGps('Permissão de localização negada. Ative o GPS no navegador.');
      } else {
        setErroGps(
          `Não foi possível obter sua localização (código ${err.code}: ${err.message || 'indisponível'}).`
        );
      }
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          onErrorFinal(err);
          return;
        }
        navigator.geolocation.getCurrentPosition(onSuccess, onErrorFinal, {
          enableHighAccuracy: false,
          timeout: 4000,
          maximumAge: 60000,
        });
      },
      { enableHighAccuracy: true, timeout: 3500, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    carregarDados();
    atualizarGps();
  }, [carregarDados, atualizarGps]);

  useEffect(() => {
    if (coords && sede) {
      const dist = calcularDistanciaMetros(
        coords.lat,
        coords.lon,
        sede.latitude,
        sede.longitude
      );
      setDistancia(dist);
    }
  }, [coords, sede]);

  const dentroDoRaio =
    distancia !== null && sede !== null && distancia <= sede.raioMetros;

  const handleBaterPonto = async () => {
    if (!coords || distancia === null || !sede) return;
    setRegistrando(true);
    setMensagemSucesso('');
    try {
      await registrarPonto({
        matricula: usuario.matricula,
        nome: usuario.nome,
        tipo: tipoSelecionado,
        latitude: coords.lat,
        longitude: coords.lon,
        distanciaMetros: distancia,
        dentroDoRaio,
      });
      setMensagemSucesso(
        `${LABELS_TIPO[tipoSelecionado]} registrada às ${formatarHora(new Date())}!`
      );
      await carregarDados();
    } catch (err) {
      console.error(err);
      setErroGps('Erro ao salvar ponto. Verifique sua conexão.');
    } finally {
      setRegistrando(false);
    }
  };

  return (
    <div>
      {/* Relógio */}
      <div className="banner" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 13, opacity: 0.9, textTransform: 'capitalize' }}>
          {formatarDataExtenso(agora)}
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            letterSpacing: 1,
            margin: '6px 0 4px',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatarHora(agora)}
        </div>
        <div style={{ fontSize: 14, opacity: 0.9 }}>
          Olá, <strong>{usuario.nome}</strong> (Mat. {usuario.matricula})
        </div>
      </div>

      {/* Card de Geolocalização */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <MapPin size={18} color="var(--forest)" />
            <span>Localização</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: 13 }}
            onClick={atualizarGps}
            disabled={buscandoGps}
          >
            <RefreshCw size={14} />
            {buscandoGps ? 'Buscando...' : 'Atualizar GPS'}
          </button>
        </div>

        {erroGps ? (
          <div className="badge badge-error" style={{ width: '100%', padding: 10 }}>
            <AlertTriangle size={16} />
            <span>{erroGps}</span>
          </div>
        ) : distancia !== null && sede ? (
          <div>
            {dentroDoRaio ? (
              <div className="badge badge-success" style={{ padding: '8px 12px' }}>
                <CheckCircle2 size={16} />
                <span>
                  Você está na {sede.nome} ({distancia}m do centro)
                </span>
              </div>
            ) : (
              <div className="badge badge-error" style={{ padding: '8px 12px' }}>
                <AlertTriangle size={16} />
                <span>
                  Fora da área permitida ({distancia}m • Máx: {sede.raioMetros}m)
                </span>
              </div>
            )}
          </div>
        ) : (
          <div style={{ color: 'var(--muted)', fontSize: 14 }}>
            Obtendo coordenadas do dispositivo...
          </div>
        )}
      </div>

      {/* Card de Ação */}
      <div className="card">
        <div className="input-group">
          <label htmlFor="tipoPonto">Tipo de registro</label>
          <select
            id="tipoPonto"
            value={tipoSelecionado}
            onChange={(e) => setTipoSelecionado(e.target.value as TipoPonto)}
          >
            {ORDEM_TIPOS.map((t) => (
              <option key={t} value={t}>
                {LABELS_TIPO[t]}
              </option>
            ))}
          </select>
        </div>

        {mensagemSucesso && (
          <div
            className="badge badge-success"
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 10,
              marginBottom: 12,
            }}
          >
            <CheckCircle2 size={16} />
            <span>{mensagemSucesso}</span>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', padding: '15px 18px', fontSize: 16 }}
          disabled={!dentroDoRaio || registrando || buscandoGps}
          onClick={handleBaterPonto}
        >
          <Clock size={20} />
          {registrando
            ? 'Registrando...'
            : `Registrar ${LABELS_TIPO[tipoSelecionado]}`}
        </button>
      </div>

      {/* Registros de Hoje */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 16 }}>
          Registros de hoje
        </h3>
        {registrosHoje.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>
            Nenhum ponto registrado hoje.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {registrosHoje.map((r) => (
              <div
                key={r.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--bg)',
                  borderRadius: 12,
                }}
              >
                <div>
                  <strong style={{ fontSize: 14 }}>{LABELS_TIPO[r.tipo]}</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Distância: {r.distanciaMetros}m
                  </div>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--forest)' }}>
                  {formatarHora(r.dataHora)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
