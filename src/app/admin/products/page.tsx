"use client";
import React, { useEffect, useState } from 'react';
import { getProducts, Product, deleteProduct, createProduct, updateProduct } from '@/services/productService';
import { getCategories, Category } from '@/services/categoryService';
import { useAuth } from '@/context/AuthContext';
import { Edit, Trash2, Plus, X } from 'lucide-react';
import styles from '../admin.module.css';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const { token } = useAuth();
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('1'); // Default fallback

  const loadData = async () => {
    const [prodData, catData] = await Promise.all([
      getProducts(),
      getCategories()
    ]);
    setProducts(prodData);
    setCategories(catData);
    if (catData.length > 0) setCategoryId(catData[0].id.toString());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      setError(null);
      const payload = { name, description, price: parseFloat(price), categoryId: parseInt(categoryId) };
      
      if (editId) {
        await updateProduct(token, editId, payload);
      } else {
        await createProduct(token, payload);
      }
      setIsModalOpen(false);
      setEditId(null);
      setName(''); setDescription(''); setPrice('');
      loadData();
    } catch (err) {
      setError(`Error al ${editId ? 'actualizar' : 'crear'} el producto. Revisa los datos.`);
    }
  };

  const openCreateModal = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setPrice('');
    if (categories.length > 0) setCategoryId(categories[0].id.toString());
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    // Find category ID from category object or default
    // We assume the product has a category or categoryId depending on the backend response.
    // If backend returns category.id, we use it. Else fallback to first category.
    const catId = (product as any).categoryId || ((product as any).category ? (product as any).category.id : (categories.length > 0 ? categories[0].id : ''));
    setCategoryId(catId.toString());
    setError(null);
    setIsModalOpen(true);
  };

  const confirmDelete = (id: number) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    if (!token || deleteId === null) return;
    try {
      setError(null);
      await deleteProduct(token, deleteId);
      setDeleteId(null);
      loadData(); // Recargar la lista
    } catch (err) {
      console.error("Error eliminando producto:", err);
      setError("Hubo un error al eliminar el producto.");
      setDeleteId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className={styles.pageTitle} style={{ marginBottom: 0 }}>Gestión de Productos</h1>
        <button 
          onClick={openCreateModal}
          className={styles.primaryBtn} 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--primary-color)', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer' }}
        >
          <Plus size={20} /> Nuevo Producto
        </button>
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>{editId ? 'Editar Producto' : 'Crear Producto'}</h2>
              <button onClick={() => setIsModalOpen(false)} className={styles.closeBtn}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSave}>
              {error && <div style={{ padding: '0.75rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
              <div className={styles.formGroup}>
                <label>Nombre</label>
                <input className={styles.formInput} type="text" value={name} onChange={e=>setName(e.target.value)} required />
              </div>
              <div className={styles.formGroup}>
                <label>Descripción</label>
                <textarea className={styles.formInput} value={description} onChange={e=>setDescription(e.target.value)} required rows={3} />
              </div>
              <div className={styles.formGroup}>
                <label>Precio ($)</label>
                <input className={styles.formInput} type="number" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} required />
              </div>
              <div className={styles.formGroup}>
                <label>Categoría</label>
                <select className={styles.formInput} value={categoryId} onChange={e=>setCategoryId(e.target.value)} required>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                  {categories.length === 0 && <option value="" disabled>Crea una categoría primero</option>}
                </select>
              </div>
              
              <button type="submit" style={{ width: '100%', padding: '0.75rem', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold', marginTop: '1rem' }}>
                {editId ? 'Actualizar Producto' : 'Guardar Producto'}
              </button>
            </form>
          </div>
        </div>
      )}
      
      {deleteId !== null && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem' }}>Confirmar Eliminación</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={() => setDeleteId(null)} style={{ padding: '0.75rem 1.5rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', backgroundColor: 'transparent', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={handleDelete} style={{ padding: '0.75rem 1.5rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {error && !isModalOpen && <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>{error}</div>}

      <div className={styles.recentActivity}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e5e7eb', textAlign: 'left' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Imagen</th>
              <th style={{ padding: '1rem' }}>Nombre</th>
              <th style={{ padding: '1rem' }}>Precio</th>
              <th style={{ padding: '1rem' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '1rem' }}>#{product.id}</td>
                <td style={{ padding: '1rem' }}>
                  <img 
                    src={product.imageUrl || 'https://via.placeholder.com/50'} 
                    alt={product.name} 
                    style={{ width: '50px', height: '50px', objectFit: 'contain', borderRadius: '0.5rem' }} 
                  />
                </td>
                <td style={{ padding: '1rem', fontWeight: '500' }}>{product.name}</td>
                <td style={{ padding: '1rem' }}>${product.price}</td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => openEditModal(product)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }}>
                      <Edit size={20} />
                    </button>
                    <button 
                      onClick={() => confirmDelete(product.id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                  No hay productos disponibles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
