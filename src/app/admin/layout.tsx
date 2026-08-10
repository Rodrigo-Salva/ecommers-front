"use client";
import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { LayoutDashboard, Package, Tags, ShoppingBag, LogOut, Ticket } from 'lucide-react';
import styles from './admin.module.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role !== 'admin') {
        router.replace('/');
      } else {
        setIsChecking(false);
      }
    }
  }, [user, loading, router]);

  if (loading || isChecking) {
    return <div className={styles.loadingScreen}>Cargando Panel de Administración...</div>;
  }

  return (
    <div className={styles.adminLayout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Admin Panel</h2>
        </div>
        
        <nav className={styles.sidebarNav}>
          <Link href="/admin" className={`${styles.navItem} ${pathname === '/admin' ? styles.active : ''}`}>
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link href="/admin/products" className={`${styles.navItem} ${pathname.includes('/admin/products') ? styles.active : ''}`}>
            <Package size={20} /> Productos
          </Link>
          <Link href="/admin/categories" className={`${styles.navItem} ${pathname.includes('/admin/categories') ? styles.active : ''}`}>
            <Tags size={20} /> Categorías
          </Link>
          <Link href="/admin/orders" className={`${styles.navItem} ${pathname.includes('/admin/orders') ? styles.active : ''}`}>
            <ShoppingBag size={20} /> Órdenes
          </Link>
          <Link href="/admin/coupons" className={`${styles.navItem} ${pathname.includes('/admin/coupons') ? styles.active : ''}`}>
            <Ticket size={20} /> Cupones
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <button onClick={() => { logout(); router.push('/'); }} className={styles.logoutBtn}>
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
