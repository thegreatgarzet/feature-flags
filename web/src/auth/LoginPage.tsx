import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router';
import { errorMessage } from '../api/client';
import { useSession } from './SessionContext';

export function LoginPage() {
  const { login } = useSession();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // sem isto, o navegador recarregaria a página
    setError(null);
    try {
      await login(password);
      navigate('/');
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  return (
    <form className="card narrow" onSubmit={handleSubmit}>
      <h1>Entrar como administrador</h1>
      <label>
        Senha
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button className="primary">Entrar</button>
      </div>
    </form>
  );
}
