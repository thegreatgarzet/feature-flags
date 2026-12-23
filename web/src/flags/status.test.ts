import { describe, expect, it } from 'vitest';
import { makeFlag } from '../test/fixtures';
import { getStatus } from './status';

const now = new Date('2026-06-10T12:00:00Z');
const statusOf = (values: Parameters<typeof makeFlag>[0]) =>
  getStatus(makeFlag({ enabled: true, ...values }), now);

describe('getStatus', () => {
  it('resume uma flag sem agendamento', () => {
    expect(statusOf({ enabled: false }).label).toBe('Desligada');
    expect(statusOf({}).label).toBe('Ativa para todos');
    expect(statusOf({ rolloutPercent: 25 }).label).toBe('Ativa para 25%');
    expect(statusOf({ rolloutPercent: 0 }).label).toBe('Ninguém recebe');
  });

  it('o início conta como dentro do período, e o fim como fora', () => {
    expect(statusOf({ startsAt: '2026-06-10T12:00:01Z' }).tone).toBe('waiting');
    expect(statusOf({ startsAt: '2026-06-10T12:00:00Z' }).tone).toBe('on');
    expect(statusOf({ endsAt: '2026-06-10T12:00:00Z' }).tone).toBe('off');
  });
});
