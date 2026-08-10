"use client";
import React, { useEffect, useState } from 'react';
import styles from './admin.module.css';
import { Package, ShoppingBag, Users, DollarSign, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getDashboardStats, AdminStats } from '@/services/adminService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      if (!token) return;
      try {
        const data = await getDashboardStats(token);
        setStats(data);
      } catch (error) {
        console.error("Error loading dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadStats();
  }, [token]);

  if (loading || !stats) return <div className={styles.loadingScreen}>Cargando panel...</div>;

  const totalSales = stats.sales.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  const ordersCount = stats.sales.length; // Approximate, depends on grouping

  return (
    <div>
      <h1 className={styles.pageTitle}>Panel de Estadísticas</h1>
      
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <DollarSign size={24} />
          </div>
          <div>
            <p className={styles.statLabel}>Ventas Últimos 30 Días</p>
            <p className={styles.statValue}>${totalSales.toFixed(2)}</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.2) 100%)', color: '#ef4444' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className={styles.statLabel}>Alertas de Stock</p>
            <p className={styles.statValue}>{stats.lowStock.length}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className={styles.recentActivity}>
          <h2>Ventas en el Tiempo</h2>
          <div style={{ height: 300, marginTop: '1.5rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.sales} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Ventas']}
                  labelStyle={{ color: '#64748b', marginBottom: '4px' }}
                />
                <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <div className={styles.recentActivity} style={{ marginBottom: '2rem' }}>
            <h2>Top 5 Productos</h2>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {stats.topProducts.map((item, index) => (
                <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#f1f5f9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.Product.imageUrl ? (
                      <img src={item.Product.imageUrl} alt={item.Product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Package size={20} color="#94a3b8" />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{item.Product.name}</p>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.totalSold} vendidos</p>
                  </div>
                </div>
              ))}
              {stats.topProducts.length === 0 && <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No hay ventas registradas.</p>}
            </div>
          </div>

          <div className={styles.recentActivity}>
            <h2>Alertas de Inventario</h2>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {stats.lowStock.map(product => (
                <div key={product.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#fef2f2', borderRadius: '8px', border: '1px solid #fee2e2' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <AlertTriangle size={16} color="#ef4444" />
                    <span style={{ fontWeight: 500, fontSize: '0.9rem', color: '#991b1b' }}>{product.name}</span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#ef4444' }}>Quedan {product.stock}</span>
                </div>
              ))}
              {stats.lowStock.length === 0 && <p style={{ color: '#64748b', fontSize: '0.9rem' }}>El inventario está saludable.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
