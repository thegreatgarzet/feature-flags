import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { createFlag, errorMessage } from '../api/client';

export function NewFlagPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ key: '', name: '', description: '' });
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const flag = await createFlag(form);
      navigate(`/flags/${flag.key}`);
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  return (
    <>
      <Link className="back" to="/">
        Voltar às flags
      </Link>
      <form className="card narrow" onSubmit={handleSubmit}>
        <h1>Nova flag</h1>
        <label>
          Nome
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <label>
          Key
          <input
            required
            maxLength={60}
            pattern="[a-z0-9\-]+"
            title="Use só letras minúsculas, números e hífen."
            value={form.key}
            onChange={(event) => setForm({ ...form, key: event.target.value })}
          />
          <small>O nome usado no código, como novo-checkout. Não dá para mudar depois.</small>
        </label>
        <label>
          Descrição
          <textarea
            maxLength={500}
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button className="primary">Criar flag</button>
        </div>
      </form>
    </>
  );
}
