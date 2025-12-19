import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../featutes/products/productSlice';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const dispatch = useDispatch();
  const { list } = useSelector(s => s.products);

  useEffect(() => { dispatch(fetchProducts()); }, [dispatch]);

  return (
    <div className="home-page">
      <h2>Available Products</h2>
      <div className="product-grid">
        {list.map(p => <ProductCard key={p._id} item={p} />)}
      </div>
    </div>
  );
}
