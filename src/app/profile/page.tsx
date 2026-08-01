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
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses'>('orders');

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

  if (loading || !user) return <div className="container" style={{ padding: '4rem 0' }}>Cargando perfil...</div>;

  return (
    <div className="container" style={{ padding: '4rem 0' }}>
      <div className={styles.profileHeader}>
        <div className={styles.avatar}>
          <UserIcon size={40} color="white" />
        </div>
        <div>
          <h1>Hola, {user.name}</h1>
          <p>{user.email}</p>
        </div>
      </div>

      <div className={styles.profileLayout}>
        <div className={styles.sidebar}>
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
                    <div key={address.id} className={styles.card}>
                      <p><strong>{address.addressLine1}</strong></p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>{address.city}, {address.state} {address.postalCode}</p>
                      <p>{address.country}</p>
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
