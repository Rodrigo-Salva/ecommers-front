"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import styles from '../login/page.module.css';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { loginState } = useAuth();
  const { showNotification } = useNotification();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await register(name, email, password);
      // Tras registrar, iniciamos sesión automáticamente
      loginState(data.user, data.token);
      showNotification('Cuenta creada con éxito', 'success');
      
      if (data.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Error al crear la cuenta';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        <h2>Crear Cuenta</h2>
        <p>Únete y empieza a comprar.</p>
        
        {error && <div className={styles.errorMessage}>{error}</div>}
        
        <form onSubmit={handleSubmit} className={styles.loginForm}>
          <div className={styles.inputGroup}>
            <label htmlFor="name">Nombre Completo</label>
            <input 
              type="text" 
              id="name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
              placeholder="Juan Pérez"
            />
          </div>
          
          <div className={styles.inputGroup}>
            <label htmlFor="email">Correo Electrónico</label>
            <input 
              type="email" 
              id="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
              placeholder="tu@correo.com"
            />
          </div>
          
          <div className={styles.inputGroup}>
            <label htmlFor="password">Contraseña</label>
            <input 
              type="password" 
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              placeholder="••••••••"
              minLength={6}
            />
          </div>
          
          <button type="submit" className={styles.loginBtn} disabled={loading}>
            {loading ? 'Creando...' : 'Registrarse'}
          </button>
        </form>
        
        <div className={styles.registerLink}>
          ¿Ya tienes cuenta? <a href="/login">Inicia sesión aquí</a>
        </div>
      </div>
    </div>
  );
}
