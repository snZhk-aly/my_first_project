import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../data/products';

const Products = () => {
  const [filter, setFilter] = useState('all');

  const filteredProducts =
    filter === 'all'
      ? products
      : products.filter((p) => p.category === filter);

  return (
    <div>
      <h2>Наши товары</h2>

      <div style={{ marginBottom: '20px' }}>
        <label>Фильтр по категории: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Все</option>
          <option value="electronics">Электроника</option>
          <option value="books">Книги</option>
          <option value="clothing">Одежда</option>
        </select>
      </div>

      <div style={{ display: 'grid', gap: '10px' }}>
        {filteredProducts.map((product) => (
          <div key={product.id} style={{ border: '1px solid #ccc', padding: '10px' }}>
            <h3>{product.name}</h3>
            <p>Цена: {product.price} руб.</p>
            <p>Категория: {product.category}</p>
            {/* ВАЖНО: обратные кавычки, а не двойные! */}
            <Link to={`/products/${product.id}`}>Подробнее</Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;