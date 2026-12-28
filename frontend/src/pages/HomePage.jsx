import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { HOME_SERVICES } from '../constants/categories';

export default function HomePage() {
  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/index"
        subtitle="Home Services"
        centerLinks={
          <>
            <li><a href="#services" className="qh-nav-link">Services</a></li>
            <li><a href="#howItWorks" className="qh-nav-link">How It Works</a></li>
            <li><a href="#whyChooseUs" className="qh-nav-link">Why Us</a></li>
            <li><Link to="/searchProvider" className="qh-nav-link">Find Providers</Link></li>
          </>
        }
        actions={
          <>
            <Link to="/userlogin" className="qh-btn qh-btn-outline qh-btn-sm">
              Customer Sign In
            </Link>
            <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary qh-btn-sm">
              Book a Service
            </Link>
          </>
        }
      />

      <main className="qh-container">
        {/* Hero Section */}
        <section className="editorial-hero">
          <div>
            <div className="hero-tagline">
              <i className="fas fa-compass" /> Trusted On-Demand Craftsmanship
            </div>
            <h1 className="hero-heading font-serif">
              Your Home.
              <br />
              Our Expertise.
            </h1>
            <p className="hero-subheading font-sans">
              A thoughtfully curated marketplace connecting homeowners with verified plumbers,
              electricians, carpenters, painters, and maintenance specialists.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary qh-btn-lg">
                <i className="fas fa-calendar-check" /> Book a Service
              </Link>
              <Link to="/provider_register" className="qh-btn qh-btn-secondary qh-btn-lg">
                <i className="fas fa-handshake" /> Become a Partner
              </Link>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2rem',
                marginTop: '2.75rem',
                paddingTop: '1.75rem',
                borderTop: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: 'var(--charcoal)', fontWeight: 700 }}>
                  100%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Vetted Pros
                </div>
              </div>
              <div style={{ width: 1, height: 32, background: 'var(--border)' }} />
              <div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: 'var(--charcoal)', fontWeight: 700 }}>
                  4.9 / 5
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Customer Rating
                </div>
              </div>
              <div style={{ width: 1, height: 32, background: 'var(--border)' }} />
              <div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: 'var(--charcoal)', fontWeight: 700 }}>
                  Instant
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Confirmation
                </div>
              </div>
            </div>
          </div>

          <div className="hero-image-frame">
            <img
              src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1000&q=80"
              alt="Home Repair Professional"
              loading="eager"
            />
            <div className="hero-stat-floating">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--sage-light)',
                  color: 'var(--sage)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                }}
              >
                <i className="fas fa-shield-halved" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--charcoal)' }}>
                  Guaranteed Standard
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  Fair upfront pricing on every fix
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Role Portals */}
        <section style={{ margin: '3.5rem 0' }}>
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 2.5rem auto' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--terracotta)', marginBottom: '0.5rem' }}>
              Platform Access
            </div>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--charcoal)' }}>Select Your Portal</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Dedicated workspaces tailored for customers, verified partners, and administrative staff.
            </p>
          </div>

          <div className="portal-editorial-grid">
            <Link to="/userlogin" className="qh-nav-card" style={{ borderTop: '4px solid var(--terracotta)' }}>
              <div className="qh-nav-card-icon" style={{ background: 'var(--terracotta-light)', color: 'var(--terracotta)' }}>
                <i className="fas fa-user" />
              </div>
              <h3 className="qh-nav-card-title">Customer Portal</h3>
              <p className="qh-nav-card-desc">
                Explore local providers by trade and pincode, book appointments with vetted
                technicians, and monitor status.
              </p>
              <div className="qh-nav-card-action">
                <span>Sign In as Customer</span>
                <i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/providerLogin" className="qh-nav-card active-sage" style={{ borderTop: '4px solid var(--sage)' }}>
              <div className="qh-nav-card-icon" style={{ background: 'var(--sage-light)', color: 'var(--sage)' }}>
                <i className="fas fa-briefcase" />
              </div>
              <h3 className="qh-nav-card-title">Provider Portal</h3>
              <p className="qh-nav-card-desc">
                Accept incoming job requests, check daily appointments, manage weekly dispatch
                timelines, and grow your local client base.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--sage)' }}>
                <span>Sign In as Provider</span>
                <i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/adminLogin" className="qh-nav-card" style={{ borderTop: '4px solid var(--charcoal)' }}>
              <div className="qh-nav-card-icon" style={{ background: 'var(--sand-soft)', color: 'var(--charcoal)' }}>
                <i className="fas fa-shield-halved" />
              </div>
              <h3 className="qh-nav-card-title">Admin Console</h3>
              <p className="qh-nav-card-desc">
                Review and approve partner applications, inspect customer registries, monitor
                service quality, and govern compliance.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--charcoal)' }}>
                <span>Sign In as Admin</span>
                <i className="fas fa-arrow-right" />
              </div>
            </Link>
          </div>
        </section>

        {/* Popular Services */}
        <section id="services" style={{ margin: '4.5rem 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--terracotta)', marginBottom: '0.4rem' }}>
                Our Specializations
              </div>
              <h2 style={{ fontSize: '2.2rem', color: 'var(--charcoal)' }}>Curated Trade Services</h2>
            </div>
            <Link to="/bookServiceStep1" className="qh-btn qh-btn-outline qh-btn-sm">
              View All Services <i className="fas fa-arrow-right" />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {HOME_SERVICES.map((svc) => (
              <Link
                key={svc.title}
                to="/bookServiceStep1"
                state={{ category: svc.category || svc.title }}
                className="service-editorial-card"
              >
                <div className="service-card-img">
                  <img src={svc.img} alt={svc.alt} />
                </div>
                <div className="service-card-content">
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: 'var(--charcoal)', marginBottom: '0.35rem' }}>
                    {svc.title}
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.5, marginBottom: '1rem', flexGrow: 1 }}>
                    {svc.desc}
                  </p>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--terracotta)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{svc.cta}</span>
                    <i className="fas fa-arrow-right" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="howItWorks"
          style={{
            margin: '5rem 0',
            padding: '4rem 2.5rem',
            backgroundColor: 'var(--white)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 3rem auto' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--terracotta)', marginBottom: '0.5rem' }}>
              Simplicity &amp; Speed
            </div>
            <h2 style={{ fontSize: '2.3rem', color: 'var(--charcoal)' }}>How QuickFixHub Works</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Book your fix in three simple steps without lengthy phone calls or guesswork.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
            <div className="step-block">
              <div className="step-num">01</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '0.6rem' }}>
                Choose Service &amp; Area
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                Select your trade specialty (Plumbing, Electrical, Carpentry, etc.) and specify your
                6-digit postal code.
              </p>
            </div>
            <div className="step-block">
              <div className="step-num">02</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '0.6rem' }}>
                Select Verified Partner
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                Review certified local professionals operating in your neighborhood, complete with
                credentials and contact numbers.
              </p>
            </div>
            <div className="step-block">
              <div className="step-num">03</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '0.6rem' }}>
                Schedule &amp; Confirm
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                Pick your preferred appointment slot and time. Your assigned technician accepts and
                attends to your home.
              </p>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section id="whyChooseUs" style={{ margin: '5rem 0' }}>
          <div className="editorial-hero" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--terracotta)', marginBottom: '0.5rem' }}>
                Our Standards
              </div>
              <h2 style={{ fontSize: '2.4rem', color: 'var(--charcoal)', marginBottom: '1.25rem' }}>
                Why Homeowners Rely on QuickFixHub
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '1rem', lineHeight: 1.65, marginBottom: '2rem' }}>
                We believe quality repairs start with trust. That&apos;s why every trade specialist on
                our platform undergoes background audits and rigorous validation before ever taking
                on jobs.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--terracotta-light)', color: 'var(--terracotta)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className="fas fa-check" />
                  </div>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Rigorous Onboarding
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      Administrator verification of identification, age, and professional skills.
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--sage-light)', color: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className="fas fa-tag" />
                  </div>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Transparent Pricing
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      Direct communication with technicians without inflated broker margins.
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--sand-soft)', color: 'var(--charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className="fas fa-clock-rotate-left" />
                  </div>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Prompt Fulfillment
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      Same-day slots available for emergency plumbing and power cuts.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ position: 'relative', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)', height: 440 }}>
              <img
                src="https://images.unsplash.com/photo-1541888946425-d0fbb186f5f8?auto=format&fit=crop&w=800&q=80"
                alt="Quality Craftsmanship"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section
          style={{
            margin: '5rem 0',
            padding: '4rem 2rem',
            backgroundColor: 'var(--sand-soft)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 650, margin: '0 auto 3rem auto' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--terracotta)', marginBottom: '0.4rem' }}>
              Homeowner Reviews
            </div>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--charcoal)' }}>Trusted by Local Families</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.75rem' }}>
            {[
              {
                quote: '"The plumber arrived precisely on time, diagnosed our concealed shower leak immediately, and repaired it cleanly. The 3-step booking was effortless."',
                name: 'Ananya Deshmukh',
                meta: 'Bandra West • Plumbing Service',
              },
              {
                quote: '"Booked an emergency electrician when our main fuse tripped. The provider accepted within 10 minutes and arrived fully equipped with spare parts."',
                name: 'Vikram Singhania',
                meta: 'Andheri • Electrical Fix',
              },
              {
                quote: '"As a service provider, QuickFixHub has connected me with reliable customers right in my area without agency commissions. Highly recommended!"',
                name: 'Ramesh Kumar',
                meta: 'Master Carpenter • Partner',
              },
            ].map((item) => (
              <div
                key={item.name}
                style={{ background: 'var(--white)', padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}
              >
                <div style={{ color: 'var(--amber)', marginBottom: '0.75rem' }}>
                  <i className="fas fa-star" /><i className="fas fa-star" /><i className="fas fa-star" /><i className="fas fa-star" /><i className="fas fa-star" />
                </div>
                <p style={{ fontSize: '0.92rem', color: 'var(--charcoal)', fontStyle: 'italic', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                  {item.quote}
                </p>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{item.meta}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section
          className="qh-hero-banner"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '2rem',
            background: 'linear-gradient(135deg, var(--white) 0%, var(--sand-soft) 100%)',
          }}
        >
          <div>
            <div className="qh-hero-tag">Ready to experience quality home care?</div>
            <h2 style={{ fontSize: '2.4rem', color: 'var(--charcoal)', marginBottom: '0.5rem' }}>
              Schedule Your First Service Today
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '1rem', maxWidth: 500 }}>
              Join thousands of satisfied homeowners who trust QuickFixHub for all their domestic
              repairs.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary qh-btn-lg">
              Book Service Now
            </Link>
            <Link to="/user_register" className="qh-btn qh-btn-secondary qh-btn-lg">
              Create Free Account
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
