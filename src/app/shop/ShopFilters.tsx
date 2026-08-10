"use client";
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

export default function ShopFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');

  // Debounce search update
  useEffect(() => {
    const timer = setTimeout(() => {
      applyFilters(search, minPrice, maxPrice, categoryId, sortBy);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, minPrice, maxPrice, categoryId, sortBy]);

  const applyFilters = (s: string, min: string, max: string, cat: string, sort: string) => {
    const params = new URLSearchParams();
    if (s) params.set('search', s);
    if (min) params.set('minPrice', min);
    if (max) params.set('maxPrice', max);
    if (cat && cat !== 'all') params.set('categoryId', cat);
    if (sort) params.set('sortBy', sort);

    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div style={{ padding: '1.5rem', backgroundColor: '#fff', borderRadius: '1rem', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
      <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 'bold' }}>Filtros</h3>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ flex: '1 1 250px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 0.6rem 0.6rem 2.2rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', outline: 'none' }}
          />
        </div>

        {/* Categories */}
        <div style={{ flex: '1 1 150px' }}>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', outline: 'none' }}>
            <option value="all">Todas las Categorías</option>
            <option value="1">Electrónica</option>
            <option value="2">Ropa</option>
            <option value="3">Hogar</option>
          </select>
        </div>

        {/* Price Range */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flex: '1 1 200px' }}>
          <input type="number" placeholder="Min $" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={{ width: '80px', padding: '0.6rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', outline: 'none' }} />
          <span>-</span>
          <input type="number" placeholder="Max $" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ width: '80px', padding: '0.6rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', outline: 'none' }} />
        </div>

        {/* Sorting */}
        <div style={{ flex: '1 1 150px' }}>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', outline: 'none' }}>
            <option value="newest">Más nuevos</option>
            <option value="price_asc">Menor Precio</option>
            <option value="price_desc">Mayor Precio</option>
          </select>
        </div>
      </div>
    </div>
  );
}
