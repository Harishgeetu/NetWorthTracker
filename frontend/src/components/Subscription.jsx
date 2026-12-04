import React from 'react';
import { useTracker } from '../context/TrackerContext';
import { 
  Check, 
  X, 
  Shield, 
  Zap, 
  Sparkles, 
  CreditCard,
  Lock
} from 'lucide-react';

const Subscription = () => {
  const { user, updateSubscriptionPlan } = useTracker();
  const currentPlan = user.plan || 'Free';

  const plans = [
    {
      id: 'Free',
      name: 'Free Plan',
      price: '$0',
      period: 'forever',
      description: 'Essential tracking for basic asset and liability logging.',
      icon: Shield,
      iconColor: '#94a3b8',
      features: [
        { name: 'Core Net Worth Dashboard', included: true },
        { name: 'Assets & Liabilities Ledger', included: true },
        { name: 'Standard Transactions Feed', included: true },
        { name: 'Unlimited Wealth Goals', included: false },
        { name: 'Budgets & Expense Planner', included: false },
        { name: 'Reminders & Bills Tracker', included: false },
        { name: 'Secure Cloud Database Backups', included: false },
        { name: 'Simulated Real-Time Investments', included: false },
        { name: 'AI Wealth Advisory Coach', included: false },
        { name: 'Generated Statements & Reports', included: false }
      ],
      buttonText: 'Current Plan',
      accentColor: '#64748b'
    },
    {
      id: 'Go',
      name: 'Go Plan',
      price: '$9.99',
      period: 'month',
      description: 'Empowers active savers with budgets, goals, and offline backups.',
      icon: Zap,
      iconColor: '#38bdf8',
      features: [
        { name: 'Core Net Worth Dashboard', included: true },
        { name: 'Assets & Liabilities Ledger', included: true },
        { name: 'Standard Transactions Feed', included: true },
        { name: 'Unlimited Wealth Goals', included: true },
        { name: 'Budgets & Expense Planner', included: true },
        { name: 'Reminders & Bills Tracker', included: true },
        { name: 'Secure Cloud Database Backups', included: true },
        { name: 'Simulated Real-Time Investments', included: false },
        { name: 'AI Wealth Advisory Coach', included: false },
        { name: 'Generated Statements & Reports', included: false }
      ],
      buttonText: 'Select Go',
      accentColor: '#38bdf8'
    },
    {
      id: 'Pro',
      name: 'Pro Plan',
      price: '$24.99',
      period: 'month',
      description: 'Unlocks complete wealth intelligence, investment feeds, and AI coaching.',
      icon: Sparkles,
      iconColor: '#c084fc',
      features: [
        { name: 'Core Net Worth Dashboard', included: true },
        { name: 'Assets & Liabilities Ledger', included: true },
        { name: 'Standard Transactions Feed', included: true },
        { name: 'Unlimited Wealth Goals', included: true },
        { name: 'Budgets & Expense Planner', included: true },
        { name: 'Reminders & Bills Tracker', included: true },
        { name: 'Secure Cloud Database Backups', included: true },
        { name: 'Simulated Real-Time Investments', included: true },
        { name: 'AI Wealth Advisory Coach', included: true },
        { name: 'Generated Statements & Reports', included: true }
      ],
      buttonText: 'Upgrade to Pro',
      accentColor: '#a855f7',
      isPopular: true
    }
  ];

  return (
    <div className="animate-fade-in">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', marginBottom: '8px' }}>
          WealthFlow Premium Access
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
          Upgrade your access level to unlock advanced calculators, real-time portfolios, and AI wealth coaching.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        {plans.map((plan) => {
          const PlanIcon = plan.icon;
          const isActive = currentPlan === plan.id;
          
          return (
            <div 
              key={plan.id}
              className="glass-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: isActive 
                  ? `2px solid ${plan.accentColor}` 
                  : plan.isPopular 
                  ? '1px solid rgba(192, 132, 252, 0.3)' 
                  : '1px solid var(--glass-border)',
                boxShadow: isActive ? `0 0 25px rgba(var(--accent-primary-rgb), 0.15)` : 'var(--shadow-md)',
                transform: isActive ? 'scale(1.02)' : 'none',
                position: 'relative'
              }}
            >
              {plan.isPopular && (
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  backgroundColor: 'rgba(192, 132, 252, 0.15)',
                  border: '1px solid rgba(192, 132, 252, 0.3)',
                  color: '#c084fc',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Best Value
                </div>
              )}

              <div>
                {/* Plan Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <div style={{
                    backgroundColor: `${plan.accentColor}15`,
                    padding: '8px',
                    borderRadius: '8px',
                    color: plan.accentColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <PlanIcon size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                      {plan.name}
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{plan.description}</span>
                  </div>
                </div>

                {/* Plan Price */}
                <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>
                    {plan.price}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    / {plan.period}
                  </span>
                </div>

                {/* Plan Features */}
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px', 
                  borderTop: '1px solid var(--border-color)', 
                  paddingTop: '20px',
                  marginBottom: '30px'
                }}>
                  {plan.features.map((feature, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '10px',
                        opacity: feature.included ? 1 : 0.4
                      }}
                    >
                      {feature.included ? (
                        <Check size={14} style={{ color: 'var(--success)', flexShrink: 0 }} />
                      ) : (
                        <Lock size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                      )}
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => {
                  if (!isActive) {
                    updateSubscriptionPlan(plan.id);
                  }
                }}
                className={`btn w-full ${isActive ? 'btn-success' : plan.isPopular ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  padding: '12px',
                  cursor: isActive ? 'default' : 'pointer'
                }}
                disabled={isActive}
              >
                <CreditCard size={16} />
                <span>{isActive ? 'Active Plan' : plan.buttonText}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Subscription;
