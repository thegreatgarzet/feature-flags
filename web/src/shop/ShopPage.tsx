import '@fontsource-variable/fredoka';
import './shop.css';
import { useState } from 'react';
import { Link } from 'react-router';
import { ClassicCheckout, QuickCheckout } from './Checkout';
import { Mug } from './Mug';
import { formatPrice, PRODUCTS } from './products';
import { useFlags } from './useFlags';
import { useFocusCount } from './useFocusCount';

const CUSTOMERS = Array.from({ length: 10 }, (_, index) => `cliente-${index + 1}`);

export function ShopPage() {
  const [userId, setUserId] = useState('cliente-1');
  const [product, setProduct] = useState(PRODUCTS[0]);
  const flags = useFlags(userId, useFocusCount());

  const darkMode = flags['dark-mode'] ?? false;
  const promoBanner = flags['promo-banner'] ?? false;
  const newCheckout = flags['new-checkout'] ?? false;

  return (
    <div className="shop" data-theme={darkMode ? 'dark' : 'light'}>
      <aside className="demo-bar" aria-label="Controles da demonstração">
        <label>
          Ver a loja como
          <select value={userId} onChange={(event) => setUserId(event.target.value)}>
            {CUSTOMERS.map((customer) => (
              <option key={customer} value={customer}>
                {customer.replace('cliente-', 'Cliente ')}
              </option>
            ))}
          </select>
        </label>
        <ul>
          <li data-on={darkMode}>Tema escuro</li>
          <li data-on={promoBanner}>Faixa de promoção</li>
          <li data-on={newCheckout}>Novo checkout</li>
        </ul>
        <Link to="/">Abrir o painel</Link>
      </aside>

      {promoBanner && <p className="promo">Semana da caneca: frete grátis em toda a loja</p>}

      <main className="shop-main">
        <header>
          <h1>Canecaria</h1>
          <p>Loja fictícia, feita para mostrar as flags em ação.</p>
        </header>

        <ul className="products">
          {PRODUCTS.map((item) => (
            <li key={item.id}>
              <button aria-pressed={item.id === product.id} onClick={() => setProduct(item)}>
                <span className="picture" style={{ background: item.ground }}>
                  <Mug color={item.color} />
                </span>
                <span className="product-name">{item.name}</span>
                <span>{formatPrice(item.price)}</span>
              </button>
            </li>
          ))}
        </ul>

        {newCheckout ? (
          <QuickCheckout key={`${product.id}-quick`} product={product} />
        ) : (
          <ClassicCheckout key={product.id} product={product} />
        )}
      </main>
    </div>
  );
}
