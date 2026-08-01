"use client";
import React from 'react';
import { usePathname } from 'next/navigation';
import styles from './Footer.module.css';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer className={styles.footer}>
      <div className="container">
        <p>&copy; 2026 Example. All rights reserved.</p>
      </div>
    </footer>
  );
}
