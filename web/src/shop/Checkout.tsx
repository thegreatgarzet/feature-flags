import { useState } from 'react';
import { formatPrice, type Product } from './products';

const DONE = 'Pedido de exemplo feito. Nada foi cobrado.';

const STEPS = [
  { title: 'Entrega', detail: 'Rua de Exemplo, 100' },
  { title: 'Pagamento', detail: 'Cartão de exemplo' },
  { title: 'Revisão', detail: 'Confira e finalize' },
];

/** O checkout antigo: três passos, um de cada vez. */
export function ClassicCheckout({ product }: { product: Product }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <section className="checkout">
      <h2>Finalizar compra</h2>
      <p>
        {product.name}, {formatPrice(product.price)}
      </p>
      <ol>
        {STEPS.map(({ title }, index) => (
          <li key={title} aria-current={index === step ? 'step' : undefined}>
            {title}
          </li>
        ))}
      </ol>
      {current ? (
        <>
          <p>{current.detail}</p>
          <button onClick={() => setStep(step + 1)}>
            {step === STEPS.length - 1 ? 'Finalizar pedido' : 'Continuar'}
          </button>
        </>
      ) : (
        <p role="status">{DONE}</p>
      )}
    </section>
  );
}

/** O checkout novo: tudo em um passo. */
export function QuickCheckout({ product }: { product: Product }) {
  const [done, setDone] = useState(false);

  return (
    <section className="checkout quick">
      <h2>Compra em um clique</h2>
      <p>{product.name}</p>
      <strong className="total">{formatPrice(product.price)}</strong>
      <p>Rua de Exemplo, 100, no cartão de exemplo</p>
      {done ? (
        <p role="status">{DONE}</p>
      ) : (
        <button onClick={() => setDone(true)}>Comprar agora</button>
      )}
    </section>
  );
}
