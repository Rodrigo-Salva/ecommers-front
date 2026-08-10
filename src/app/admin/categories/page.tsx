"use client";
import React, { useState, useEffect } from 'react';
import { getCategories, deleteCategory, updateCategory } from '@/services/categoryService';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { Trash2, Plus, Edit, X } from 'lucide-react';
import styles from '../admin.module.css';

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const { showNotification } = useNotification();
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (e) {
      showNotification('Error cargando las categorías', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsSaving(true);
    
    try {
      if (editId) {
        await updateCategory(token, editId, { name, description });
        showNotification('Categoría actualizada', 'success');
      } else {
        await api.post('/categories', { name, description }, { headers: { Authorization: `Bearer ${token}` }});
        showNotification('Categoría creada', 'success');
      }
      setIsModalOpen(false);
      setEditId(null);
      setName('');
      setDescription('');
      loadCategories();
    } catch (err) {
      showNotification(`Error al ${editId ? 'actualizar' : 'crear'} la categoría.`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const openCreateModal = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat: any) => {
    setEditId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
    setIsModalOpen(true);
  };

  const confirmDelete = (id: number) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    if (!token || deleteId === null) return;
    try {
      await deleteCategory(token, deleteId);
      showNotification('Categoría eliminada', 'info');
      setDeleteId(null);
      loadCategories();
    } catch (err) {
      showNotification("Error al eliminar la categoría.", 'error');
      setDeleteId(null);
    }
  };

  if (isLoading) {
    return <div className={styles.loadingScreen}>Cargando categorías...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className={styles.pageTitle} style={{ marginBottom: 0 }}>Gestión de Categorías</h1>
        <button onClick={openCreateModal} className={styles.primaryBtn}>
          <Plus size={20} /> Nueva Categoría
        </button>
      </div>
      
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id}>
                <td>#{cat.id}</td>
                <td style={{ fontWeight: '500' }}>{cat.name}</td>
                <td style={{ color: 'var(--admin-text)' }}>{cat.description}</td>
                <td>
                  <div className={styles.actionBtns}>
                    <button onClick={() => openEditModal(cat)} className={styles.editBtn}>
                      <Edit size={16} />
                    </button>
                    <button onClick={() => confirmDelete(cat.id)} className={styles.deleteBtn}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                  No hay categorías disponibles. Añade una para empezar.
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
              <h2>{editId ? 'Editar Categoría' : 'Crear Categoría'}</h2>
              <button onClick={() => setIsModalOpen(false)} className={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave}>
              <div className={styles.formGroup}>
                <label>Nombre de la Categoría</label>
                <input className={styles.formInput} type="text" value={name} onChange={e=>setName(e.target.value)} required />
              </div>
              <div className={styles.formGroup}>
                <label>Descripción</label>
                <textarea className={styles.formInput} value={description} onChange={e=>setDescription(e.target.value)} rows={3} />
              </div>
              
              <button type="submit" className={styles.primaryBtn} disabled={isSaving} style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}>
                {isSaving ? 'Guardando...' : (editId ? 'Actualizar Categoría' : 'Guardar Categoría')}
              </button>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem' }}>Confirmar Eliminación</h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer.</p>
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
