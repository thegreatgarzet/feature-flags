import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { ShopPage } from './ShopPage';
import { type FlagValues, useFlags } from './useFlags';

// Troca o hook: estes testes conferem só o que a loja faz com as flags.
vi.mock('./useFlags', () => ({ useFlags: vi.fn() }));

function renderShop(flags: FlagValues) {
  vi.mocked(useFlags).mockReturnValue(flags);
  const { container } = render(<ShopPage />, { wrapper: MemoryRouter });
  return {
    theme: container.querySelector('.shop')?.getAttribute('data-theme'),
    hasPromo: screen.queryByText(/frete grátis/) !== null,
    hasQuickCheckout: screen.queryByText('Comprar agora') !== null,
    hasClassicCheckout: screen.queryByText('Continuar') !== null,
  };
}

const DEFAULT_SHOP = {
  theme: 'light',
  hasPromo: false,
  hasQuickCheckout: false,
  hasClassicCheckout: true,
};

it('sem flags, mostra a loja padrão', () => {
  expect(renderShop({})).toEqual(DEFAULT_SHOP);
});

it('dark-mode troca o tema', () => {
  expect(renderShop({ 'dark-mode': true })).toEqual({ ...DEFAULT_SHOP, theme: 'dark' });
});

it('promo-banner mostra a faixa', () => {
  expect(renderShop({ 'promo-banner': true })).toEqual({ ...DEFAULT_SHOP, hasPromo: true });
});

it('new-checkout troca o checkout antigo pelo novo', () => {
  expect(renderShop({ 'new-checkout': true })).toEqual({
    ...DEFAULT_SHOP,
    hasQuickCheckout: true,
    hasClassicCheckout: false,
  });
});
