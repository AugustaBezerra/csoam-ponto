import { useState } from 'react';
import { Clock, History, ShieldCheck, LogOut } from 'lucide-react';
import { Usuario } from './types';
import { LoginScreen } from './components/LoginScreen';
import { PontoScreen } from './components/PontoScreen';
import { HistoricoScreen } from './components/HistoricoScreen';
import { AdminScreen } from './components/AdminScreen';

type Aba = 'ponto' | 'historico' | 'admin';

export function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const salvo = localStorage.getItem('csoam_ponto_user');
    return salvo ? (JSON.parse(salvo) as Usuario) : null;
  });
  const [aba, setAba] = useState<Aba>('ponto');

  const handleLogin = (user: Usuario) => {
    localStorage.setItem('csoam_ponto_user', JSON.stringify(user));
    setUsuario(user);
    setAba('ponto');
  };

  const handleLogout = () => {
    localStorage.removeItem('csoam_ponto_user');
    setUsuario(null);
  };

  if (!usuario) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const podeAdmin = usuario.perfil === 'dev' || usuario.perfil === 'rh';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <Clock size={22} />
          <span>CSOAM Ponto</span>
        </div>
        <div className="topbar-actions">
          <span style={{ fontSize: 13, opacity: 0.9 }}>
            {usuario.nome} ({usuario.perfil.toUpperCase()})
          </span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            <LogOut size={15} />
            Sair
          </button>
        </div>
      </header>

      <main className="container">
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${aba === 'ponto' ? 'active' : ''}`}
            onClick={() => setAba('ponto')}
          >
            <Clock size={16} />
            Bater Ponto
          </button>
          <button
            type="button"
            className={`tab-btn ${aba === 'historico' ? 'active' : ''}`}
            onClick={() => setAba('historico')}
          >
            <History size={16} />
            Meu Histórico
          </button>
          {podeAdmin && (
            <button
              type="button"
              className={`tab-btn ${aba === 'admin' ? 'active' : ''}`}
              onClick={() => setAba('admin')}
            >
              <ShieldCheck size={16} />
              Painel RH / Dev
            </button>
          )}
        </div>

        {aba === 'ponto' && <PontoScreen usuario={usuario} />}
        {aba === 'historico' && <HistoricoScreen usuario={usuario} />}
        {aba === 'admin' && podeAdmin && <AdminScreen />}
      </main>
    </div>
  );
}

export default App;
