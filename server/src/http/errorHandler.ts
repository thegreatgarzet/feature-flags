import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

/** Códigos de erro do PostgreSQL. */
const UNIQUE_VIOLATION = '23505';
const CHECK_VIOLATION = '23514';

/**
 * Transforma qualquer erro lançado nas rotas em uma resposta HTTP.
 * São os quatro parâmetros que fazem o Express reconhecer a função como tratador de erros.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    const details = error.issues.map(({ path, message }) => ({ field: path.join('.'), message }));
    res.status(400).json({ error: 'Dados inválidos.', details });
    return;
  }
  if (error?.code === UNIQUE_VIOLATION) {
    res.status(409).json({ error: 'Já existe uma flag com essa key.' });
    return;
  }
  // Regras que dependem de dados já salvos, como o fim vir depois do início.
  if (error?.code === CHECK_VIOLATION) {
    res.status(400).json({ error: 'Os valores não respeitam as regras da flag.' });
    return;
  }
  // Erros do próprio express.json(), como um JSON malformado.
  if (error?.status >= 400 && error?.status < 500) {
    res.status(error.status).json({ error: 'Requisição inválida.' });
    return;
  }
  // O detalhe fica no log do servidor: mostrá-lo ao cliente exporia o funcionamento interno.
  console.error(error);
  res.status(500).json({ error: 'Erro interno.' });
};
