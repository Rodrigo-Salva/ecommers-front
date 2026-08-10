"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getMyOrders, Order } from '@/services/orderService';
import { getMyAddresses, Address } from '@/services/addressService';
import { Package, MapPin, User as UserIcon } from 'lucide-react';
import styles from './page.module.css';

export default function ProfilePage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');

  const [editProfile, setEditProfile] = useState(false);
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (token) {
      getMyOrders(token).then(setOrders).catch(console.error);
      getMyAddresses(token).then(setAddresses).catch(console.error);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatarUrl(user.avatarUrl || '');
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    try {
      if (token) {
        const { updateProfile } = await import('@/services/authService');
        await updateProfile(token, { name, avatarUrl });
        alert('Perfil actualizado. Recarga la página para ver los cambios.');
        setEditProfile(false);
      }
    } catch (e) {
      alert('Error al actualizar');
    }
  };

  if (loading || !user) return <div className="container" style={{ padding: '4rem 0' }}>Cargando perfil...</div>;

  return (
    <div className="container" style={{ padding: '4rem 0' }}>
      <div className={styles.profileHeader}>
        <div className={styles.avatar}>
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          ) : (
            <UserIcon size={40} color="white" />
          )}
        </div>
        <div>
          <h1>Hola, {user.name}</h1>
          <p>{user.email}</p>
        </div>
      </div>

      <div className={styles.profileLayout}>
        <div className={styles.sidebar}>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'profile' ? styles.active : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <UserIcon size={20} /> Mi Perfil
          </button>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'orders' ? styles.active : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={20} /> Mis Órdenes
          </button>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'addresses' ? styles.active : ''}`}
            onClick={() => setActiveTab('addresses')}
          >
            <MapPin size={20} /> Direcciones Guardadas
          </button>
        </div>

        <div className={styles.content}>
          {activeTab === 'profile' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>Información Personal</h2>
                <button className={styles.addBtn} onClick={() => setEditProfile(!editProfile)}>
                  {editProfile ? 'Cancelar' : 'Editar'}
                </button>
              </div>
              {editProfile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
                  <input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Nombre" style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid #ccc' }} />
                  <input type="text" value={avatarUrl} onChange={e=>setAvatarUrl(e.target.value)} placeholder="URL de Foto de Perfil" style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid #ccc' }} />
                  <button onClick={handleUpdateProfile} className={styles.primaryBtn} style={{ padding: '0.8rem' }}>Guardar Cambios</button>
                </div>
              ) : (
                <div>
                  <p><strong>Nombre:</strong> {user.name}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h2>Historial de Órdenes</h2>
              {orders.length === 0 ? (
                <p>Aún no has realizado ninguna compra.</p>
              ) : (
                <div className={styles.list}>
                  {orders.map(order => (
                    <div key={order.id} className={styles.card}>
                      <div className={styles.cardHeader}>
                        <strong>Orden #{order.id}</strong>
                        <span className={styles.status}>{order.status}</span>
                      </div>
                      <p>Fecha: {new Date(order.createdAt).toLocaleDateString()}</p>
                      <p>Total: <strong>${order.totalPrice.toFixed(2)}</strong></p>
                      <p>Items: {order.items.length}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>Mis Direcciones</h2>
                <button className={styles.addBtn}>+ Agregar Nueva</button>
              </div>
              
              {addresses.length === 0 ? (
                <p>No tienes direcciones guardadas.</p>
              ) : (
                <div className={styles.list}>
                  {addresses.map(address => (
                    <div key={address.id} className={styles.card} style={{ borderLeft: address.isDefault ? '4px solid var(--primary-color)' : 'none' }}>
                      <p style={{ fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '0.5rem' }}>{address.label}</p>
                      <p><strong>{address.street}</strong></p>
                      {address.district && <p>{address.district}</p>}
                      <p>{address.city} {address.zipCode ? `, ${address.zipCode}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
