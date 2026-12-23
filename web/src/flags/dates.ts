const formatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export const formatDate = (iso: string) => formatter.format(new Date(iso));

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Da API (UTC) para o campo de data, que usa o horário do computador: 2026-06-10T09:00. */
export function toInputValue(iso: string | null): string {
  if (iso === null) return '';
  const date = new Date(iso);
  const day = [date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate())];
  return `${day.join('-')}T${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

/** Do campo de data para a API. Campo vazio vira null, que limpa a data. */
export const fromInputValue = (value: string) =>
  value === '' ? null : new Date(value).toISOString();
