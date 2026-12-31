export interface Product {
  id: string;
  name: string;
  /** Em reais. */
  price: number;
  /** Cor da caneca e cor do fundo. */
  color: string;
  ground: string;
}

/** Produtos fictícios, só para a demonstração. */
export const PRODUCTS: [Product, ...Product[]] = [
  { id: 'tomate', name: 'Caneca Tomate', price: 48, color: '#e2452b', ground: '#f7c6d0' },
  { id: 'mostarda', name: 'Caneca Mostarda', price: 45, color: '#f2b61f', ground: '#1f6f78' },
  { id: 'lagoa', name: 'Caneca Lagoa', price: 52, color: '#1d8a94', ground: '#f6d873' },
  { id: 'uva', name: 'Caneca Uva', price: 50, color: '#5b3a8c', ground: '#f29a7a' },
];

const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatPrice = (price: number) => formatter.format(price);
