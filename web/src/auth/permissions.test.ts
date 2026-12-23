import { describe, expect, it } from 'vitest';
import { ADMIN, VISITOR } from '../test/fixtures';
import { canEdit } from './permissions';

describe('canEdit', () => {
  it('admin muda qualquer campo', () => {
    expect(canEdit(ADMIN, 'name')).toBe(true);
    expect(canEdit(ADMIN, 'enabled')).toBe(true);
  });

  it('visitante muda os campos que a API liberou', () => {
    expect(canEdit(VISITOR, 'enabled')).toBe(true);
    expect(canEdit(VISITOR, 'rolloutPercent')).toBe(true);
  });

  it('visitante não muda os outros', () => {
    expect(canEdit(VISITOR, 'name')).toBe(false);
    expect(canEdit(VISITOR, 'archived')).toBe(false);
  });
});
