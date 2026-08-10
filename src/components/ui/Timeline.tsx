import React from 'react';

interface TimelineProps {
  status: string; // 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'
}

export default function Timeline({ status }: TimelineProps) {
  if (status === 'cancelled') {
    return (
      <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem', fontWeight: 'bold' }}>
        Orden Cancelada
      </div>
    );
  }

  const steps = [
    { key: 'pending', label: 'Orden Recibida' },
    { key: 'paid', label: 'Pago Confirmado' },
    { key: 'shipped', label: 'En Camino' },
    { key: 'delivered', label: 'Entregado' }
  ];

  const currentStepIndex = steps.findIndex(s => s.key === status);
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0; // fallback

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '2rem 0', position: 'relative' }}>
      {/* Background Line */}
      <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '4px', backgroundColor: '#e2e8f0', transform: 'translateY(-50%)', zIndex: 1 }} />
      
      {/* Active Line */}
      <div style={{ position: 'absolute', top: '50%', left: '0', width: `${(activeIndex / (steps.length - 1)) * 100}%`, height: '4px', backgroundColor: '#10b981', transform: 'translateY(-50%)', zIndex: 2, transition: 'width 0.3s ease' }} />

      {steps.map((step, index) => {
        const isCompleted = index <= activeIndex;
        const isCurrent = index === activeIndex;
        
        return (
          <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 3 }}>
            <div style={{ 
              width: '24px', height: '24px', borderRadius: '50%', 
              backgroundColor: isCompleted ? '#10b981' : '#fff', 
              border: `4px solid ${isCompleted ? '#10b981' : '#e2e8f0'}`,
              boxShadow: isCurrent ? '0 0 0 4px rgba(16, 185, 129, 0.2)' : 'none',
              transition: 'all 0.3s ease'
            }} />
            <span style={{ 
              marginTop: '0.5rem', 
              fontSize: '0.75rem', 
              fontWeight: isCurrent ? 'bold' : 'normal',
              color: isCompleted ? '#0f172a' : '#94a3b8'
            }}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
