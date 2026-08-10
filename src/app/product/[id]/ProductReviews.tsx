"use client";
import React, { useEffect, useState } from 'react';
import { getProductReviews, createReview, Review } from '@/services/reviewService';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { Star, Send } from 'lucide-react';
import styles from './page.module.css';

interface ProductReviewsProps {
  productId: number;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { token } = useAuth();
  const { showNotification } = useNotification();

  const loadReviews = async () => {
    try {
      const data = await getProductReviews(productId);
      setReviews(data);
    } catch (error) {
      console.error("Error loading reviews", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showNotification('Debes iniciar sesión para dejar una reseña', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      await createReview(token, productId, rating, comment);
      showNotification('Reseña guardada con éxito', 'success');
      setRating(5);
      setComment('');
      loadReviews();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Error al guardar la reseña', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array(5).fill(0).map((_, i) => (
      <Star key={i} size={16} fill={i < rating ? "#fbbf24" : "#e5e7eb"} color={i < rating ? "#fbbf24" : "#e5e7eb"} />
    ));
  };

  return (
    <div style={{ marginTop: '4rem', borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
      <h2>Reseñas de Clientes</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '3rem', marginTop: '2rem' }}>
        <div>
          <h3>Deja tu reseña</h3>
          {!token ? (
            <p style={{ color: '#64748b', marginTop: '1rem' }}>Inicia sesión para compartir tu experiencia.</p>
          ) : (
            <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Calificación</label>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button 
                      key={num} 
                      type="button" 
                      onClick={() => setRating(num)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <Star size={24} fill={num <= rating ? "#fbbf24" : "transparent"} color={num <= rating ? "#fbbf24" : "#cbd5e1"} />
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Comentario (opcional)</label>
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="¿Qué te pareció este producto?"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #cbd5e1', minHeight: '100px' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', backgroundColor: '#0f172a', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
              >
                <Send size={18} /> {isSubmitting ? 'Enviando...' : 'Publicar Reseña'}
              </button>
            </form>
          )}
        </div>

        <div>
          {isLoading ? (
            <p>Cargando reseñas...</p>
          ) : reviews.length === 0 ? (
            <p style={{ color: '#64748b' }}>Este producto aún no tiene reseñas. ¡Sé el primero en dejar una!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {reviews.map(review => (
                <div key={review.id} style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <div style={{ display: 'flex', gap: '0.1rem', marginBottom: '0.25rem' }}>
                        {renderStars(review.rating)}
                      </div>
                      <strong style={{ display: 'block', color: '#1e293b' }}>{review.User?.name || 'Usuario Anónimo'}</strong>
                    </div>
                    <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {review.comment && (
                    <p style={{ color: '#475569', marginTop: '0.5rem', lineHeight: 1.5 }}>
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
