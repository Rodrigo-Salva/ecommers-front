"use client";
import React, { useState, useEffect } from 'react';
import { getCategories, deleteCategory, updateCategory } from '@/services/categoryService';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { Trash2, Plus, Edit } from 'lucide-react';
import styles from '../admin.module.css';

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (e) {}
  };

  useEffect(() => { loadCategories(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      setError(null);
      if (editId) {
        await updateCategory(token, editId, { name, description });
      } else {
        await api.post('/categories', { name, description }, { headers: { Authorization: `Bearer ${token}` }});
      }
      setIsModalOpen(false);
      setEditId(null);
      setName('');
      setDescription('');
      loadCategories();
    } catch (err) {
      setError(`Error al ${editId ? 'actualizar' : 'crear'} la categoría. Por favor, intenta de nuevo.`);
    }
  };

  const openCreateModal = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: any) => {
    setEditId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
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
      await deleteCategory(token, deleteId);
      setDeleteId(null);
      loadCategories();
    } catch (err) {
      setError("Error al eliminar la categoría.");
      setDeleteId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className={styles.pageTitle} style={{ marginBottom: 0 }}>Gestión de Categorías</h1>
        <button 
          onClick={openCreateModal}
          className={styles.primaryBtn} 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--primary-color)', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer' }}
        >
          <Plus size={20} /> Nueva Categoría
        </button>
      </div>
      
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>{editId ? 'Editar Categoría' : 'Crear Categoría'}</h2>
              <button onClick={() => setIsModalOpen(false)} className={styles.closeBtn}>&times;</button>
            </div>
            
            <form onSubmit={handleSave}>
              {error && <div style={{ padding: '0.75rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
              <div className={styles.formGroup}>
                <label>Nombre de la Categoría</label>
                <input className={styles.formInput} type="text" value={name} onChange={e=>setName(e.target.value)} required />
              </div>
              <div className={styles.formGroup}>
                <label>Descripción</label>
                <textarea className={styles.formInput} value={description} onChange={e=>setDescription(e.target.value)} rows={3} />
              </div>
              
              <button type="submit" style={{ width: '100%', padding: '0.75rem', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold', marginTop: '1rem' }}>
                {editId ? 'Actualizar Categoría' : 'Guardar Categoría'}
              </button>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem' }}>Confirmar Eliminación</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer.</p>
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
              <th style={{ padding: '1rem' }}>Nombre</th>
              <th style={{ padding: '1rem' }}>Descripción</th>
              <th style={{ padding: '1rem' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '1rem' }}>#{cat.id}</td>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{cat.name}</td>
                <td style={{ padding: '1rem' }}>{cat.description}</td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => openEditModal(cat)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }}>
                      <Edit size={20} />
                    </button>
                    <button 
                      onClick={() => confirmDelete(cat.id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
