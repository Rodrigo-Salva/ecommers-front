"use client";
import React, { useEffect, useState } from 'react';
import styles from './admin.module.css';
import { Package, ShoppingBag, Users, DollarSign } from 'lucide-react';
import { getAllOrdersAdmin, Order } from '@/services/orderService';
import { getProducts } from '@/services/productService';
import { useAuth } from '@/context/AuthContext';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    sales: 0,
    ordersCount: 0,
    productsCount: 0,
    clientsCount: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      if (!token) return;
      try {
        const [orders, products] = await Promise.all([
          getAllOrdersAdmin(token),
          getProducts()
        ]);
        
        const totalSales = orders.reduce((sum, order) => sum + (Number(order.totalPrice) || 0), 0);
        const uniqueClients = new Set(orders.map(order => order.userId)).size;

        setStats({
          sales: totalSales,
          ordersCount: orders.length,
          productsCount: products.length,
          clientsCount: uniqueClients
        });
        
        // Show 5 most recent orders
        setRecentOrders(orders.slice(0, 5));
      } catch (error) {
        console.error("Error loading dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadStats();
  }, [token]);

  if (loading) return <div style={{ padding: '2rem' }}>Cargando estadísticas...</div>;

  return (
    <div>
      <h1 className={styles.pageTitle}>Resumen General</h1>
      
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: '#dbeafe', color: '#3b82f6' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <p className={styles.statLabel}>Ventas Totales</p>
            <p className={styles.statValue}>${stats.sales.toFixed(2)}</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: '#fef3c7', color: '#f59e0b' }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <p className={styles.statLabel}>Órdenes</p>
            <p className={styles.statValue}>{stats.ordersCount}</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: '#e0e7ff', color: '#6366f1' }}>
            <Package size={24} />
          </div>
          <div>
            <p className={styles.statLabel}>Productos</p>
            <p className={styles.statValue}>{stats.productsCount}</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: '#dcfce7', color: '#22c55e' }}>
            <Users size={24} />
          </div>
          <div>
            <p className={styles.statLabel}>Clientes Activos</p>
            <p className={styles.statValue}>{stats.clientsCount}</p>
          </div>
        </div>
      </div>

      <div className={styles.recentActivity}>
        <h2>Últimas Órdenes</h2>
        {recentOrders.length === 0 ? (
          <p>Aún no hay órdenes registradas en el sistema.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', textAlign: 'left' }}>
                <th style={{ padding: '1rem' }}>ID Orden</th>
                <th style={{ padding: '1rem' }}>Estado</th>
                <th style={{ padding: '1rem' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '1rem', fontWeight: 'bold' }}>#{order.id}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ backgroundColor: '#ede9fe', color: 'var(--primary-color)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>${Number(order.totalPrice).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
