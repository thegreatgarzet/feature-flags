import { Link, Route, Routes } from 'react-router';
import { LoginPage } from './auth/LoginPage';
import { useSession } from './auth/SessionContext';
import { FlagPage } from './flags/FlagPage';
import { FlagsPage } from './flags/FlagsPage';
import { NewFlagPage } from './flags/NewFlagPage';

export function App() {
  const { session, logout } = useSession();
  const isAdmin = session.role === 'admin';

  return (
    <>
      <header className="top">
        <Link to="/">Feature Flags</Link>
        {isAdmin ? (
          <button onClick={() => logout().catch(() => {})}>Sair</button>
        ) : (
          <Link to="/login">Entrar</Link>
        )}
      </header>
      {!isAdmin && (
        <p className="visitor">
          <strong>Você está no modo visitante.</strong> Pode ligar, desligar, mudar a porcentagem e
          as datas. O resto fica travado.
        </p>
      )}
      <main>
        <Routes>
          <Route path="/" element={<FlagsPage />} />
          <Route path="/new" element={<NewFlagPage />} />
          <Route path="/flags/:key" element={<FlagPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<p className="note">Página não encontrada.</p>} />
        </Routes>
      </main>
    </>
  );
}
