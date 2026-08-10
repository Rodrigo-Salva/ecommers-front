"use client";
import React, { useEffect, useState } from 'react';
import { getCoupons, createCoupon, toggleCouponStatus, deleteCoupon, Coupon } from '@/services/couponService';
import { getProducts, Product } from '@/services/productService';
import { getCategories, Category } from '@/services/categoryService';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { Plus, X, Trash2, Power, Tag } from 'lucide-react';
import styles from '../admin.module.css';

export default function AdminCouponsPage() {
  const { token } = useAuth();
  const { showNotification } = useNotification();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Form states
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [appliesTo, setAppliesTo] = useState<'all' | 'category' | 'product'>('all');
  const [categoryId, setCategoryId] = useState('');
  const [productId, setProductId] = useState('');

  const loadData = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [couponsData, prodData, catData] = await Promise.all([
        getCoupons(token),
        getProducts(),
        getCategories()
      ]);
      setCoupons(couponsData);
      setProducts(prodData);
      setCategories(catData);
      if (catData.length > 0) setCategoryId(catData[0].id.toString());
      if (prodData.length > 0) setProductId(prodData[0].id.toString());
    } catch (error) {
      showNotification('Error al cargar datos de cupones', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [token]);

  const openCreateModal = () => {
    setCode('');
    setDiscountValue('');
    setUsageLimit('');
    setValidUntil('');
    setAppliesTo('all');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsSaving(true);
    
    try {
      const payload = {
        code,
        discountType,
        discountValue: parseFloat(discountValue),
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        validUntil: validUntil ? new Date(validUntil).toISOString() : null,
        categoryId: appliesTo === 'category' ? parseInt(categoryId) : null,
        productId: appliesTo === 'product' ? parseInt(productId) : null,
      };

      await createCoupon(token, payload);
      showNotification('Cupón creado con éxito', 'success');
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Error al crear el cupón', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    if (!token) return;
    try {
      await toggleCouponStatus(token, id);
      showNotification('Estado del cupón actualizado', 'info');
      loadData();
    } catch (err) {
      showNotification('Error al cambiar el estado', 'error');
    }
  };

  const handleDelete = async () => {
    if (!token || deleteId === null) return;
    try {
      await deleteCoupon(token, deleteId);
      showNotification('Cupón eliminado', 'info');
      setDeleteId(null);
      loadData();
    } catch (err) {
      showNotification('Error al eliminar cupón', 'error');
      setDeleteId(null);
    }
  };

  if (isLoading) return <div className={styles.loadingScreen}>Cargando cupones...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className={styles.pageTitle} style={{ marginBottom: 0 }}>Gestión de Cupones</h1>
        <button onClick={openCreateModal} className={styles.primaryBtn}>
          <Plus size={20} /> Nuevo Cupón
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Código</th>
              <th>Descuento</th>
              <th>Aplica a</th>
              <th>Uso</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map(coupon => (
              <tr key={coupon.id} style={{ opacity: coupon.isActive ? 1 : 0.6 }}>
                <td style={{ fontWeight: '700', color: 'var(--admin-primary)', letterSpacing: '1px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Tag size={16} /> {coupon.code}
                  </div>
                </td>
                <td style={{ fontWeight: '600' }}>
                  {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `$${coupon.discountValue}`}
                </td>
                <td>
                  {coupon.productId && coupon.Product ? `Prod: ${coupon.Product.name}` : 
                   coupon.categoryId && coupon.Category ? `Cat: ${coupon.Category.name}` : 
                   'Toda la tienda'}
                </td>
                <td>
                  {coupon.usedCount} / {coupon.usageLimit ? coupon.usageLimit : '∞'}
                </td>
                <td>
                  <span style={{ 
                    backgroundColor: coupon.isActive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                    color: coupon.isActive ? '#10b981' : '#ef4444', 
                    padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase'
                  }}>
                    {coupon.isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <div className={styles.actionBtns}>
                    <button onClick={() => handleToggle(coupon.id)} className={styles.editBtn} style={{ color: coupon.isActive ? '#f59e0b' : '#10b981' }} title={coupon.isActive ? 'Desactivar' : 'Activar'}>
                      <Power size={16} />
                    </button>
                    <button onClick={() => setDeleteId(coupon.id)} className={styles.deleteBtn} title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr><td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>No hay cupones creados.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '600px' }}>
            <div className={styles.modalHeader}>
              <h2>Crear Cupón</h2>
              <button onClick={() => setIsModalOpen(false)} className={styles.closeBtn}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                <label>Código del Cupón</label>
                <input className={styles.formInput} type="text" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="EJ: VERANO20" required />
              </div>
              
              <div className={styles.formGroup}>
                <label>Tipo de Descuento</label>
                <select className={styles.formInput} value={discountType} onChange={e=>setDiscountType(e.target.value as any)}>
                  <option value="percentage">Porcentaje (%)</option>
                  <option value="fixed">Monto Fijo ($)</option>
                </select>
              </div>
              
              <div className={styles.formGroup}>
                <label>Valor de Descuento</label>
                <input className={styles.formInput} type="number" step="0.01" value={discountValue} onChange={e=>setDiscountValue(e.target.value)} required />
              </div>

              <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                <label>Aplicar a</label>
                <select className={styles.formInput} value={appliesTo} onChange={e=>setAppliesTo(e.target.value as any)}>
                  <option value="all">Toda la tienda (Cualquier producto)</option>
                  <option value="category">Una Categoría específica</option>
                  <option value="product">Un Producto específico</option>
                </select>
              </div>

              {appliesTo === 'category' && (
                <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                  <label>Seleccionar Categoría</label>
                  <select className={styles.formInput} value={categoryId} onChange={e=>setCategoryId(e.target.value)}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}

              {appliesTo === 'product' && (
                <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                  <label>Seleccionar Producto</label>
                  <select className={styles.formInput} value={productId} onChange={e=>setProductId(e.target.value)}>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}

              <div className={styles.formGroup}>
                <label>Límite de Usos Totales</label>
                <input className={styles.formInput} type="number" placeholder="Ej: 100 (vacío = sin límite)" value={usageLimit} onChange={e=>setUsageLimit(e.target.value)} />
              </div>

              <div className={styles.formGroup}>
                <label>Válido hasta</label>
                <input className={styles.formInput} type="datetime-local" value={validUntil} onChange={e=>setValidUntil(e.target.value)} />
              </div>
              
              <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                <button type="submit" className={styles.primaryBtn} disabled={isSaving} style={{ width: '100%', justifyContent: 'center' }}>
                  {isSaving ? 'Creando...' : 'Guardar Cupón'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem' }}>Confirmar Eliminación</h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>¿Eliminar este cupón permanentemente?</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={() => setDeleteId(null)} className={styles.formInput} style={{ cursor: 'pointer', flex: 1, background: 'transparent' }}>Cancelar</button>
              <button onClick={handleDelete} className={styles.primaryBtn} style={{ background: 'var(--admin-danger)', flex: 1, justifyContent: 'center', boxShadow: 'none' }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
