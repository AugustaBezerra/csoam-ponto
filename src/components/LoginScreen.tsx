import React, { useState } from 'react';
import { Clock, Lock, User, AlertCircle } from 'lucide-react';
import { autenticarUsuario } from '../services/pontoService';
import { Usuario } from '../types';

interface Props {
  onLogin: (usuario: Usuario) => void;
}

export const LoginScreen: React.FC<Props> = ({ onLogin }) => {
  const [matricula, setMatricula] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    if (!matricula.trim() || !senha.trim()) {
      setErro('Informe sua matrícula e senha.');
      return;
    }
    setCarregando(true);
    try {
      const user = await autenticarUsuario(matricula, senha);
      if (!user) {
        setErro('Matrícula ou senha inválidos, ou usuário inativo.');
      } else {
        onLogin(user);
      }
    } catch (err) {
      console.error(err);
      setErro('Erro ao conectar com o servidor. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="app-shell" style={{ justifyContent: 'center', padding: '20px 16px' }}>
      <div className="container container-narrow" style={{ padding: 0 }}>
        <div className="banner" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: 'rgba(255,255,255,0.16)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Clock size={30} color="#FFFFFF" />
          </div>
          <h2 style={{ margin: 0, fontSize: 24 }}>CSOAM Ponto</h2>
          <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: 14 }}>
            Registro Eletrônico de Ponto • Manaus
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: 16, fontSize: 18 }}>Entrar no sistema</h3>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="matricula">Matrícula / Login</label>
              <div style={{ position: 'relative' }}>
                <User
                  size={18}
                  color="var(--muted)"
                  style={{ position: 'absolute', left: 12, top: 13 }}
                />
                <input
                  id="matricula"
                  type="text"
                  placeholder="Ex: 0320"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  style={{ paddingLeft: 38 }}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="senha">Senha</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={18}
                  color="var(--muted)"
                  style={{ position: 'absolute', left: 12, top: 13 }}
                />
                <input
                  id="senha"
                  type="password"
                  placeholder="••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  style={{ paddingLeft: 38 }}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {erro && (
              <div
                className="badge badge-error"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  marginBottom: 14,
                }}
              >
                <AlertCircle size={16} />
                <span>{erro}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={carregando}
            >
              {carregando ? 'Verificando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
