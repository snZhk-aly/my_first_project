import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { products } from '../data/products';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = products.find((p) => p.id === Number(id));

  if (!product) {
    return (
      <div>
        <h2>Товар не найден</h2>
        <p>Товара с ID {id} не существует.</p>
        <button onClick={() => navigate('/products')}>Вернуться к товарам</button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px' }}>
        Назад
      </button>

      <h2>{product.name}</h2>
      <div style={{ border: '1px solid #ccc', padding: '20px', maxWidth: '500px' }}>
        <p><strong>Цена:</strong> {product.price} руб.</p>
        <p><strong>Описание:</strong> {product.description}</p>
        <p><strong>Категория:</strong> {product.category}</p>
        <p><strong>ID товара:</strong> {id}</p>
      </div>

      <div style={{ marginTop: '20px' }}>
        <Link to="/products">К списку товаров</Link>
      </div>
    </div>
  );
};

export default ProductDetail;