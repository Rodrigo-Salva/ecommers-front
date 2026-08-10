"use client";
import React, { useEffect, useState } from 'react';
import { getMyOrders, Order } from '@/services/orderService';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import Timeline from '@/components/ui/Timeline';

export default function MyOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders(token);
        setOrders(data);
      } catch (error) {
        console.error("Error fetching orders", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  if (!token) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Debes iniciar sesión para ver tus órdenes</h2>
        <Link href="/login" style={{ display: 'inline-block', marginTop: '1rem', padding: '0.75rem 1.5rem', backgroundColor: '#0f172a', color: 'white', borderRadius: '0.25rem', textDecoration: 'none' }}>
          Ir a Login
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="container" style={{ padding: '4rem 0' }}>Cargando tus órdenes...</div>;
  }

  return (
    <div className="container" style={{ padding: '4rem 0' }}>
      <h1 style={{ marginBottom: '2rem' }}>Mis Órdenes y Envíos</h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: '#f8fafc', borderRadius: '1rem', border: '1px dashed #cbd5e1' }}>
          <h2 style={{ color: '#475569', marginBottom: '1rem' }}>No tienes órdenes aún</h2>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>¡Empieza a comprar y da seguimiento a tus envíos aquí!</p>
          <Link href="/shop" style={{ display: 'inline-block', padding: '0.75rem 1.5rem', backgroundColor: '#0f172a', color: 'white', borderRadius: '0.25rem', textDecoration: 'none' }}>
            Explorar Tienda
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {orders.map((order: any) => (
            <div key={order.id} style={{ border: '1px solid #e2e8f0', borderRadius: '1rem', padding: '1.5rem', backgroundColor: 'white', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Orden #{order.orderNumber || order.id}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.25rem' }}>{new Date(order.createdAt).toLocaleDateString()} - Total: <strong>${Number(order.total || 0).toFixed(2)}</strong></p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Dirección de Entrega:</span>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>{order.Address ? `${order.Address.street}, ${order.Address.city}` : 'No registrada'}</p>
                </div>
              </div>

              {/* Timeline Component */}
              <div style={{ padding: '1rem 2rem' }}>
                <Timeline status={order.status} />
              </div>

              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Artículos:</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  {order.OrderItems?.map((item: any) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#f8fafc', padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid #f1f5f9' }}>
                      <span style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{item.quantity}x</span>
                      <span>{item.Product?.name || 'Producto eliminado'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
