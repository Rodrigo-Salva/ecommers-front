"use client";
import React from 'react';
import styles from '../admin.module.css';

export default function AdminOrdersPage() {
  return (
    <div>
      <h1 className={styles.pageTitle}>Gestión de Órdenes</h1>
      <div className={styles.recentActivity}>
        <p>Próximamente: Lista de órdenes de los clientes para cambiar su estado (Enviado, Entregado, etc).</p>
      </div>
    </div>
  );
}
