"use client";
import Link from 'next/link';
import { Search, ShoppingCart, User, Heart, LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) return null;

  return (
    <header className={styles.header}>
      <div className={`container ${styles.container}`}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>X</span>
          Example
        </Link>
        
        <nav className={styles.nav}>
          <Link href="/">Inicio</Link>
          <Link href="/shop">Tienda</Link>
          <Link href="/shop">Categorías</Link>
          <Link href="/shop">Ofertas</Link>
        </nav>

        <div className={styles.search}>
          <input 
            type="text" 
            placeholder="Buscar productos..." 
            className={styles.searchInput}
          />
        </div>

        <div className={styles.actions}>
          <button className={styles.iconButton}>
            <Search size={20} />
          </button>
          
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link href="/profile/orders" style={{ fontSize: '0.875rem', fontWeight: 'bold', textDecoration: 'none', color: 'inherit' }} title="Mis Órdenes">
                {user.name}
              </Link>
              <button className={styles.iconButton} onClick={logout} title="Cerrar sesión">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link href="/login" className={styles.iconButton}>
              <User size={20} />
            </Link>
          )}

          <Link href="/profile/wishlist" className={styles.iconButton} title="Lista de Deseos">
            <Heart size={20} />
          </Link>
          
          <Link href="/cart" className={styles.iconButton}>
            <ShoppingCart size={20} />
            {totalItems > 0 && <span className={styles.badge}>{totalItems}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
