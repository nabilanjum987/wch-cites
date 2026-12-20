import ProductClient from './ProductClient';
import { PRODUCTS } from '@/lib/data/products';

export function generateStaticParams() {
  return Object.keys(PRODUCTS).map((slug) => ({ slug }));
}

export default function Page() {
  return <ProductClient />;
}
