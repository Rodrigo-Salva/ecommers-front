"use client";
import React, { useEffect, useState } from 'react';
import { getProducts, Product, deleteProduct, createProduct, updateProduct } from '@/services/productService';
import { getCategories, Category } from '@/services/categoryService';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { Edit, Trash2, Plus, X } from 'lucide-react';
import styles from '../admin.module.css';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const { token } = useAuth();
  const { showNotification } = useNotification();
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [categoryId, setCategoryId] = useState(''); 

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        getProducts(),
        getCategories()
      ]);
      setProducts(prodData);
      setCategories(catData);
      if (catData.length > 0 && !categoryId) setCategoryId(catData[0].id.toString());
    } catch (error) {
      showNotification('Error al cargar los datos', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsSaving(true);
    
    try {
      const payload = { name, description, price: parseFloat(price), stock: parseInt(stock), categoryId: parseInt(categoryId) };
      
      if (editId) {
        await updateProduct(token, editId, payload);
        showNotification('Producto actualizado con éxito', 'success');
      } else {
        await createProduct(token, payload);
        showNotification('Producto creado con éxito', 'success');
      }
      setIsModalOpen(false);
      setEditId(null);
      setName(''); setDescription(''); setPrice(''); setStock('0');
      loadData();
    } catch (err) {
      showNotification(`Error al ${editId ? 'actualizar' : 'crear'} el producto. Revisa los datos.`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const openCreateModal = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setPrice('');
    setStock('0');
    if (categories.length > 0) setCategoryId(categories[0].id.toString());
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    setStock(product.stock !== undefined ? product.stock.toString() : '0');
    const catId = (product as any).categoryId || ((product as any).category ? (product as any).category.id : (categories.length > 0 ? categories[0].id : ''));
    setCategoryId(catId.toString());
    setIsModalOpen(true);
  };

  const confirmDelete = (id: number) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    if (!token || deleteId === null) return;
    try {
      await deleteProduct(token, deleteId);
      showNotification('Producto eliminado', 'info');
      setDeleteId(null);
      loadData();
    } catch (err) {
      showNotification("Hubo un error al eliminar el producto.", 'error');
      setDeleteId(null);
    }
  };

  if (isLoading) {
    return <div className={styles.loadingScreen}>Cargando datos...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className={styles.pageTitle} style={{ marginBottom: 0 }}>Gestión de Productos</h1>
        <button onClick={openCreateModal} className={styles.primaryBtn}>
          <Plus size={20} /> Nuevo Producto
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td>#{product.id}</td>
                <td>
                  <img 
                    src={product.imageUrl || 'https://via.placeholder.com/50'} 
                    alt={product.name} 
                    style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }} 
                  />
                </td>
                <td style={{ fontWeight: '500' }}>{product.name}</td>
                <td style={{ fontWeight: '600' }}>${product.price}</td>
                <td style={{ color: product.stock > 0 ? 'var(--success-color, #10b981)' : 'var(--danger-color, #ef4444)' }}>
                  {product.stock}
                </td>
                <td>
                  <div className={styles.actionBtns}>
                    <button onClick={() => openEditModal(product)} className={styles.editBtn}>
                      <Edit size={16} />
                    </button>
                    <button onClick={() => confirmDelete(product.id)} className={styles.deleteBtn}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                  No hay productos disponibles. Añade uno nuevo para empezar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>{editId ? 'Editar Producto' : 'Crear Producto'}</h2>
              <button onClick={() => setIsModalOpen(false)} className={styles.closeBtn}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSave}>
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
                <label>Stock</label>
                <input className={styles.formInput} type="number" step="1" value={stock} onChange={e=>setStock(e.target.value)} required />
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
              
              <button type="submit" className={styles.primaryBtn} disabled={isSaving} style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}>
                {isSaving ? 'Guardando...' : (editId ? 'Actualizar Producto' : 'Guardar Producto')}
              </button>
            </form>
          </div>
        </div>
      )}
      
      {deleteId !== null && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem' }}>Confirmar Eliminación</h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={() => setDeleteId(null)} className={styles.formInput} style={{ cursor: 'pointer', flex: 1, background: 'transparent' }}>
                Cancelar
              </button>
              <button onClick={handleDelete} className={styles.primaryBtn} style={{ background: 'var(--admin-danger)', flex: 1, justifyContent: 'center', boxShadow: 'none' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
