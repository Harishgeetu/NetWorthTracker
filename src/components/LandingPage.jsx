import React from 'react';
import { 
  TrendingUp, 
  ShieldCheck, 
  Sparkles, 
  UserPlus, 
  LogIn, 
  Briefcase, 
  Activity, 
  ChevronRight, 
  Globe, 
  Database,
  ArrowUpRight
} from 'lucide-react';

const LandingPage = ({ onNavigateToAuth }) => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      fontFamily: 'var(--font-sans)',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* Background Glowing Ambient Orbs */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        left: '20%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(var(--accent-primary-rgb), 0.12) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        top: '40%',
        right: '-10%',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(var(--accent-secondary-rgb), 0.08) 0%, transparent 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Header / Navbar */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '24px 40px',
        maxWidth: '1200px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            borderRadius: '10px',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <TrendingUp size={20} />
          </div>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.4rem',
            fontWeight: '800',
            letterSpacing: '-0.5px'
          }}>
            Wealth<span style={{ color: 'var(--accent-primary)' }}>Flow</span>
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => onNavigateToAuth(false)} 
            className="btn btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <LogIn size={14} />
            <span>Sign In</span>
          </button>
          <button 
            onClick={() => onNavigateToAuth(true)} 
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <UserPlus size={14} />
            <span>Create Account</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '60px 40px 100px',
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '60px',
        alignItems: 'center',
        position: 'relative',
        zIndex: 10
      }} className="responsive-hero-grid">
        <div className="animate-scale-in">
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(var(--accent-primary-rgb), 0.08)',
            border: '1px solid rgba(var(--accent-primary-rgb), 0.2)',
            padding: '6px 14px',
            borderRadius: '9999px',
            color: 'var(--accent-primary)',
            fontSize: '0.78rem',
            fontWeight: '600',
            marginBottom: '24px'
          }}>
            <Sparkles size={12} />
            <span>Premium Wealth Management Dashboard</span>
          </div>

          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '3.4rem',
            fontWeight: '800',
            lineHeight: '1.15',
            letterSpacing: '-1.5px',
            margin: '0 0 20px',
            color: 'var(--text-primary)'
          }}>
            Take Control of Your <br />
            <span style={{ 
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block'
            }}>Financial Destiny</span>
          </h2>

          <p style={{
            fontSize: '1rem',
            lineHeight: '1.6',
            color: 'var(--text-secondary)',
            maxWidth: '520px',
            margin: '0 0 36px'
          }}>
            WealthFlow unifies your checking accounts, portfolios, commodities, and debts into a single, cohesive private balance sheet. Analyze your cash flows and forecast future goals securely.
          </p>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <button 
              onClick={() => onNavigateToAuth(false)} 
              className="btn btn-primary"
              style={{ padding: '14px 28px', fontSize: '0.95rem' }}
            >
              <span>Get Started Now</span>
              <ChevronRight size={16} />
            </button>
            <button 
              onClick={() => {
                const element = document.getElementById('features');
                if (element) element.scrollIntoView({ behavior: 'smooth' });
              }} 
              className="btn btn-secondary"
              style={{ padding: '14px 24px', fontSize: '0.95rem' }}
            >
              <span>Explore Features</span>
            </button>
          </div>
        </div>

        {/* Hero Preview Card */}
        <div className="animate-scale-in" style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="glass-card w-full" style={{
            maxWidth: '420px',
            border: '1px solid rgba(var(--accent-primary-rgb), 0.15)',
            boxShadow: 'var(--shadow-glow), var(--shadow-lg)',
            padding: '28px',
            animation: 'pulseGlow 6s infinite ease-in-out'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Live Balance Sheet</span>
              </div>
              <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>Active Tracker</span>
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Aggregated Net Worth</div>
            <div className="metric-value glow-text" style={{ fontSize: '2.5rem', color: 'var(--success)', marginBottom: '16px' }}>$172,400.00</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Assets</span>
                <span style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)' }}>$648,350.00</span>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Liabilities</span>
                <span style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--danger)' }}>$312,150.00</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'var(--bg-tertiary)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <Sparkles size={16} style={{ color: 'var(--gold)' }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                AI Recommendation: You have <strong>6.8 months</strong> of liquid reserve runway.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '80px 40px',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', fontWeight: '800', marginBottom: '16px' }}>
            Built with Professional Tools
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
            WealthFlow integrates every metric required to analyze, preserve, and scale your personal wealth ledger.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {/* Feature 1 */}
          <div className="glass-card">
            <div style={{
              backgroundColor: 'rgba(var(--accent-primary-rgb), 0.08)',
              color: 'var(--accent-primary)',
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <Briefcase size={20} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>Asset & Debt Ledger</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Track cash, bank accounts, commodities, properties, and loans. Computes total holdings and liabilities dynamically.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="glass-card">
            <div style={{
              backgroundColor: 'rgba(var(--accent-secondary-rgb), 0.08)',
              color: 'var(--accent-secondary)',
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <Activity size={20} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>Ticking Ticker Portfolios</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Watch stock and cryptocurrency assets move in real-time. Set price alerts that post to your dashboard feed instantly.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="glass-card">
            <div style={{
              backgroundColor: 'rgba(234, 179, 8, 0.08)',
              color: 'var(--gold)',
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <Globe size={20} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>Foreign Exchange Sync</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Switch seamlessly between USD ($), EUR (€), GBP (£), JPY (¥), and INR (₹). Applies live exchange matrices to all displays.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="glass-card">
            <div style={{
              backgroundColor: 'rgba(52, 211, 153, 0.08)',
              color: 'var(--success)',
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <Sparkles size={20} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>AI Wealth Advisor</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Intelligent metrics analyze your savings rate and cash runway, giving you specific wealth-building feedback.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)',
        padding: '80px 40px',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', fontWeight: '800', marginBottom: '16px' }}>
              Seamless Flow to Dashboard
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
              Get from sign-up to tracking assets in three straightforward steps.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '40px',
            position: 'relative'
          }} className="how-it-works-grid">
            {/* Step 1 */}
            <div style={{ textAlign: 'center', position: 'relative' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(var(--accent-primary-rgb), 0.08)',
                border: '2px solid var(--accent-primary)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                fontWeight: '800',
                margin: '0 auto 20px',
                boxShadow: 'var(--shadow-glow)'
              }}>
                1
              </div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>Create Account</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5', maxWidth: '240px', margin: '0 auto' }}>
                Create your secure user profile using email or Google OAuth quickly.
              </p>
            </div>

            {/* Step 2 */}
            <div style={{ textAlign: 'center', position: 'relative' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(var(--accent-secondary-rgb), 0.08)',
                border: '2px solid var(--accent-secondary)',
                color: 'var(--accent-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                fontWeight: '800',
                margin: '0 auto 20px',
                boxShadow: '0 0 20px rgba(var(--accent-secondary-rgb), 0.15)'
              }}>
                2
              </div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>Log In</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5', maxWidth: '240px', margin: '0 auto' }}>
                Verify your credentials securely via Firebase auth to unlock files.
              </p>
            </div>

            {/* Step 3 */}
            <div style={{ textAlign: 'center', position: 'relative' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(52, 211, 153, 0.08)',
                border: '2px solid var(--success)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                fontWeight: '800',
                margin: '0 auto 20px',
                boxShadow: '0 0 20px rgba(52, 211, 153, 0.15)'
              }}>
                3
              </div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '10px' }}>Manage Wealth</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5', maxWidth: '240px', margin: '0 auto' }}>
                Access the dynamic wealth curves, Plaid syncing, and scanner tools.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About/Benefits Section */}
      <section style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '100px 40px',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '60px',
          alignItems: 'center'
        }} className="responsive-about-grid">
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', fontWeight: '800', marginBottom: '24px' }}>
              Why Choose WealthFlow?
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '14px' }}>
                <div style={{ color: 'var(--success)', marginTop: '2px' }}><ShieldCheck size={20} /></div>
                <div>
                  <h4 style={{ margin: '0 0 6px', fontSize: '0.95rem', fontWeight: '600' }}>100% Client-Side Privacy</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    All financial databases, transactions, and holdings reside strictly on your local browser local storage. We have zero access to your values.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px' }}>
                <div style={{ color: 'var(--accent-primary)', marginTop: '2px' }}><Database size={20} /></div>
                <div>
                  <h4 style={{ margin: '0 0 6px', fontSize: '0.95rem', fontWeight: '600' }}>Secure wtb Cloud Backups</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    Generate manually encrypted binary backups `.wtb` and migrate profiles across different desktop/mobile systems easily.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px' }}>
                <div style={{ color: 'var(--accent-secondary)', marginTop: '2px' }}><ArrowUpRight size={20} /></div>
                <div>
                  <h4 style={{ margin: '0 0 6px', fontSize: '0.95rem', fontWeight: '600' }}>No Hidden Limitations</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    Visit and operate all pages (Investments, Budgets, OCR scan, Tax estimation) seamlessly with full premium access capabilities.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '30px',
            boxShadow: 'var(--shadow-md)'
          }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-primary)' }}>
              Developer Project Review Note
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '20px' }}>
              WealthFlow was developed with zero reliance on heavy server infrastructures. Storing user state coordinates locally eliminates network delay while maintaining ironclad session authentication powered by the Firebase JS SDK.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(var(--accent-primary-rgb), 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                <strong>WF</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block' }}>WealthFlow Project Team</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Class Viva Core Presentation</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        padding: '40px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px'
        }} className="responsive-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '800' }}>
              Wealth<span style={{ color: 'var(--accent-primary)' }}>Flow</span>
            </span>
          </div>

          <div style={{ display: 'flex', gap: '24px', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => onNavigateToAuth(false)}>Login</span>
            <span style={{ color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => onNavigateToAuth(true)}>Create Account</span>
            <span style={{ color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => {
              const element = document.getElementById('features');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }}>Features</span>
          </div>

          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} WealthFlow. Developed for Senior Project Presentation. All Rights Reserved.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
