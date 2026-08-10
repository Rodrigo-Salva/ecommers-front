"use client";
import React from 'react';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/ui/ProductCard';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function WishlistPage() {
  const { wishlistItems, isLoading } = useWishlist();
  const { token } = useAuth();

  if (!token) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Debes iniciar sesión para ver tus favoritos</h2>
        <Link href="/login" style={{ display: 'inline-block', marginTop: '1rem', padding: '0.75rem 1.5rem', backgroundColor: '#0f172a', color: 'white', borderRadius: '0.25rem', textDecoration: 'none' }}>
          Ir a Login
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="container" style={{ padding: '4rem 0' }}>Cargando tus favoritos...</div>;
  }

  return (
    <div className="container" style={{ padding: '4rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Heart size={32} color="#ef4444" fill="#ef4444" />
        <h1 style={{ margin: 0 }}>Mi Lista de Deseos</h1>
      </div>

      {wishlistItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: '#f8fafc', borderRadius: '1rem', border: '1px dashed #cbd5e1' }}>
          <Heart size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: '#475569', marginBottom: '1rem' }}>Tu lista de deseos está vacía</h2>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>Explora nuestros productos y guárdalos para más tarde.</p>
          <Link href="/shop" style={{ display: 'inline-block', padding: '0.75rem 1.5rem', backgroundColor: '#0f172a', color: 'white', borderRadius: '0.25rem', textDecoration: 'none' }}>
            Explorar Productos
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '2rem' }}>
          {wishlistItems.map(item => (
            item.Product && <ProductCard key={item.id} product={item.Product} />
          ))}
        </div>
      )}
    </div>
  );
}
