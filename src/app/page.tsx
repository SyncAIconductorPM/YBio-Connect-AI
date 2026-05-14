import Image from "next/image";

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        width: '100%',
        zIndex: 100,
        background: 'var(--nav-bg)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--card-border)'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '80px'
        }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Connect AI
          </div>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <a href="#features">Features</a>
            <a href="#solutions">Solutions</a>
            <a href="#pricing">Pricing</a>
            <button className="btn btn-primary">Get Started</button>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section style={{
          paddingTop: '160px',
          paddingBottom: '100px',
          background: 'radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.15) 0%, transparent 50%)'
        }}>
          <div className="container" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4rem',
            alignItems: 'center'
          }}>
            <div>
              <h1>Revolutionize Your Workflow with Connect AI</h1>
              <p>
                The all-in-one AI platform designed to connect your data, automate your processes, and scale your intelligence.
              </p>
              <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem' }}>
                <button className="btn btn-primary">Start Free Trial</button>
                <button className="btn btn-secondary">Watch Demo</button>
              </div>
            </div>
            <div className="glass" style={{
              position: 'relative',
              height: '450px',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
            }}>
              <Image
                src="/hero.png"
                alt="Connect AI Visual"
                fill
                style={{ objectFit: 'cover', opacity: 0.8 }}
              />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" style={{ padding: '100px 0' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Powerful Capabilities</h2>
              <p style={{ margin: '0 auto' }}>Everything you need to build the future of your business.</p>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              {[
                { title: 'Neural Integration', desc: 'Connect all your data sources seamlessly with our advanced neural connectors.' },
                { title: 'Predictive Analytics', desc: 'Stay ahead of the curve with AI-driven insights and forecasting.' },
                { title: 'Automated Workflows', desc: 'Let AI handle the repetitive tasks so you can focus on creativity.' }
              ].map((f, i) => (
                <div key={i} className="glass" style={{ padding: '2.5rem' }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '12px',
                    background: i === 0 ? 'var(--primary)' : i === 1 ? 'var(--secondary)' : 'var(--accent)',
                    marginBottom: '1.5rem',
                    opacity: 0.8
                  }} />
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{f.title}</h3>
                  <p style={{ fontSize: '1rem' }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{
        padding: '60px 0',
        borderTop: '1px solid var(--card-border)',
        background: 'rgba(255, 255, 255, 0.02)'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ color: 'var(--text-muted)' }}>
            © 2026 Connect AI. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '2rem' }}>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
