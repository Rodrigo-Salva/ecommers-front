"use client";
import React, { useEffect, useState } from 'react';
import { getAllOrdersAdmin, updateOrderStatusAdmin, Order } from '@/services/orderService';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import styles from '../admin.module.css';

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const { showNotification } = useNotification();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    if (!token) return;
    try {
      const data = await getAllOrdersAdmin(token);
      setOrders(data);
    } catch (error) {
      console.error("Error loading orders", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleStatusChange = async (id: number, newStatus: string) => {
    if (!token) return;
    try {
      await updateOrderStatusAdmin(token, id, newStatus);
      showNotification('Estado de la orden actualizado', 'success');
      fetchOrders();
    } catch (error) {
      showNotification('Error al actualizar el estado', 'error');
    }
  };

  if (isLoading) {
    return <div className={styles.loadingScreen}>Cargando órdenes...</div>;
  }

  return (
    <div>
      <h1 className={styles.pageTitle}>Gestión de Órdenes</h1>
      
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID Orden</th>
              <th>Cliente (User ID)</th>
              <th>Dirección de Envío</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order: any) => (
              <tr key={order.id}>
                <td style={{ fontWeight: '600' }}>#{order.orderNumber || order.id}</td>
                <td>{order.User ? order.User.name : order.userId}</td>
                <td style={{ color: 'var(--admin-text)', maxWidth: '300px' }}>
                  {order.Address ? `${order.Address.street || ''}` : 'No registrada'}
                </td>
                <td style={{ fontWeight: '600' }}>${Number(order.total || 0).toFixed(2)}</td>
                <td>
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      border: '1px solid #cbd5e1',
                      backgroundColor: order.status === 'delivered' ? '#dcfce7' : order.status === 'cancelled' ? '#fee2e2' : '#fef3c7',
                      color: order.status === 'delivered' ? '#166534' : order.status === 'cancelled' ? '#991b1b' : '#92400e',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="pending">Pendiente</option>
                    <option value="paid">Pagado</option>
                    <option value="shipped">Enviado</option>
                    <option value="delivered">Entregado</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                  No hay órdenes registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
