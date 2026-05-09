import { useEffect, useRef, useState, useCallback } from 'react';
import HeroCanvas from './HeroCanvas';

// ─────────────────────────────────────────
// hooks
// ─────────────────────────────────────────

function useScrollReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.rv, .section-fade').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function useCounter(target, duration = 2000) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let start = null;
      const ease = t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        setVal(Math.round(ease(p) * target));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [target, duration]);
  return [val, ref];
}

function useCursor() {
  useEffect(() => {
    const cur = document.querySelector('.cur');
    if (!cur) return;
    let rx = 0, ry = 0, tx = 0, ty = 0;
    const onMove = (e) => { tx = e.clientX; ty = e.clientY; };
    window.addEventListener('mousemove', onMove);
    let raf;
    const tick = () => {
      rx += (tx - rx) * 0.1; ry += (ty - ry) * 0.1;
      cur.style.left = rx + 'px'; cur.style.top = ry + 'px';
      raf = requestAnimationFrame(tick);
    };
    tick();
    const onEnter = () => cur.classList.add('big');
    const onLeave = () => cur.classList.remove('big');
    const attachHover = () =>
      document.querySelectorAll('a, button, [data-hover]')
        .forEach(el => { el.addEventListener('mouseenter', onEnter); el.addEventListener('mouseleave', onLeave); });
    attachHover();
    const mo = new MutationObserver(attachHover);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf); mo.disconnect(); };
  }, []);
}

// ─────────────────────────────────────────
// sub-components
// ─────────────────────────────────────────

function Stat({ value, suffix = '', label }) {
  const [v, ref] = useCounter(value);
  return (
    <div ref={ref} style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(56px,6vw,86px)', color: 'var(--amber)', lineHeight: 1, letterSpacing: '2px' }}>
        {v}{suffix}
      </div>
      <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '8px' }}>
        {label}
      </div>
    </div>
  );
}

function FlipCard({ icon, title, front, back, delay }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={`rv d${delay}`}
      style={{ perspective: '1100px', height: '280px', cursor: 'none' }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      data-hover
    >
      <div style={{
        position: 'relative', width: '100%', height: '100%',
        transformStyle: 'preserve-3d',
        transition: 'transform .7s cubic-bezier(.4,0,.2,1)',
        transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
      }}>
        {/* front */}
        <div style={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
          background: 'var(--white)', border: '1px solid var(--border)',
          padding: '36px 32px', display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 0, height: 0, borderStyle: 'solid', borderWidth: '0 40px 40px 0', borderColor: 'transparent var(--amber) transparent transparent' }} />
          <div style={{ fontSize: '36px', marginBottom: '20px' }}>{icon}</div>
          <h3 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: '20px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--charcoal)', marginBottom: '14px' }}>{title}</h3>
          <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: 1.7, flexGrow: 1 }}>{front}</p>
          <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--amber)', fontFamily: "'Courier Prime',monospace", fontSize: '11px', letterSpacing: '2px' }}>
            HOVER TO LEARN MORE <span>→</span>
          </div>
        </div>
        {/* back */}
        <div style={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          background: 'var(--amber)', padding: '36px 32px',
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
        }}>
          <h3 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: '22px', letterSpacing: '2px', textTransform: 'uppercase', color: '#fff', marginBottom: '18px' }}>{title}</h3>
          <p style={{ color: 'rgba(255,255,255,.88)', fontSize: '14px', lineHeight: 1.75 }}>{back}</p>
          <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,.3)', paddingTop: '20px', fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '3px', color: 'rgba(255,255,255,.6)', textTransform: 'uppercase' }}>
            Northforge Construction
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ name, category, year, bg, delay }) {
  const [hov, setHov] = useState(false);
  return (
    <div className={`rv d${delay}`}
      style={{ position: 'relative', aspectRatio: '4/3', background: bg, border: '1px solid var(--border)', overflow: 'hidden', cursor: 'none' }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      data-hover
    >
      {/* blueprint grid */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: '24px', opacity: hov ? 0.25 : 0.12, transition: 'opacity .4s' }} viewBox="0 0 200 150">
        {Array.from({ length: 11 }, (_, i) => <line key={'h'+i} x1="0" y1={i * 15} x2="200" y2={i * 15} stroke="#c8891f" strokeWidth=".4" />)}
        {Array.from({ length: 14 }, (_, i) => <line key={'v'+i} x1={i * 15} y1="0" x2={i * 15} y2="150" stroke="#c8891f" strokeWidth=".4" />)}
        <rect x="30" y="20" width="140" height="110" fill="none" stroke="#c8891f" strokeWidth="1" />
        <rect x="42" y="32" width="50" height="65" fill="none" stroke="#c8891f" strokeWidth=".7" />
        <rect x="106" y="32" width="50" height="65" fill="none" stroke="#c8891f" strokeWidth=".7" />
        <line x1="30" y1="82" x2="170" y2="82" stroke="#c8891f" strokeWidth=".6" opacity=".7" />
        <text x="100" y="148" fill="#c8891f" fontSize="7" opacity=".5" fontFamily="monospace" textAnchor="middle">{category.toUpperCase()} · {year}</text>
      </svg>

      {/* hover overlay */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(200,137,31,.92)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '28px', opacity: hov ? 1 : 0, transition: 'opacity .4s cubic-bezier(.4,0,.2,1)', textAlign: 'center' }}>
        <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '3px', color: 'rgba(255,255,255,.7)', marginBottom: '12px', textTransform: 'uppercase' }}>{category} · {year}</div>
        <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: '22px', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase' }}>{name}</div>
        <div style={{ marginTop: '16px', width: '40px', height: '2px', background: 'rgba(255,255,255,.5)' }} />
      </div>

      {/* resting label */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 16px', background: 'linear-gradient(transparent,rgba(0,0,0,.6))', opacity: hov ? 0 : 1, transition: 'opacity .3s' }}>
        <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '15px', color: '#fff' }}>{name}</div>
      </div>
    </div>
  );
}

function TestimonialCard({ quote, name, role, delay }) {
  return (
    <div className={`rv d${delay}`} style={{ background: 'var(--white)', border: '1px solid var(--border)', padding: '36px 32px', position: 'relative' }}>
      <div style={{ position: 'absolute', top: '28px', left: '32px', fontFamily: "'Bebas Neue',sans-serif", fontSize: '80px', color: 'var(--amber)', lineHeight: 1, opacity: .15, pointerEvents: 'none' }}>"</div>
      <p style={{ color: 'var(--ink)', fontSize: '15px', lineHeight: 1.8, fontStyle: 'italic', marginBottom: '24px', paddingTop: '16px' }}>{quote}</p>
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '18px' }}>
        <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '16px', color: 'var(--charcoal)', letterSpacing: '.5px', textTransform: 'uppercase' }}>{name}</div>
        <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '2px', color: 'var(--muted)', marginTop: '4px', textTransform: 'uppercase' }}>{role}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Main App
// ─────────────────────────────────────────

export default function App() {
  useScrollReveal();
  useCursor();

  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const navScrolled = scrollY > 60;
  const par = (rate) => ({ transform: `translateY(${scrollY * rate}px)` });

  return (
    <div style={{ width: '100%' }}>

      {/* cursor */}
      <div className="cur">
        <div className="cur-dot" />
        <div className="cur-ring" />
      </div>

      {/* ════════ NAV ════════ */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 8000,
        height: '68px', padding: '0 clamp(20px,5vw,64px)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: navScrolled ? 'rgba(245,240,235,.9)' : 'transparent',
        backdropFilter: navScrolled ? 'blur(14px) saturate(1.5)' : 'none',
        borderBottom: navScrolled ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'background .4s, border-color .4s, backdrop-filter .4s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
            <polygon points="16,2 30,28 2,28" fill="none" stroke="var(--amber)" strokeWidth="2.5" />
            <line x1="16" y1="2" x2="16" y2="28" stroke="var(--amber)" strokeWidth="1" opacity=".4" />
          </svg>
          <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: '18px', letterSpacing: '4px', textTransform: 'uppercase', color: navScrolled ? 'var(--charcoal)' : '#fff' }}>
            Northforge
          </span>
        </div>
        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
          {['Services', 'Projects', 'About', 'Contact'].map(n => (
            <a key={n} href={'#' + n.toLowerCase()} style={{ fontFamily: "'Courier Prime',monospace", fontSize: '11px', letterSpacing: '2.5px', textTransform: 'uppercase', color: navScrolled ? 'var(--muted)' : 'rgba(255,255,255,.7)', textDecoration: 'none', transition: 'color .2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--amber)'}
              onMouseLeave={e => e.target.style.color = navScrolled ? 'var(--muted)' : 'rgba(255,255,255,.7)'}
            >{n}</a>
          ))}
          <a href="#contact" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', color: '#fff', background: 'var(--amber)', padding: '10px 22px', textDecoration: 'none', transition: 'background .2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--amber2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--amber)'}
          >Get a Quote</a>
        </div>
      </nav>

      {/* ════════ HERO ════════ */}
      <section style={{ position: 'relative', height: '100vh', minHeight: '680px', overflow: 'hidden', display: 'flex', alignItems: 'center', background: '#08080a' }}>
        {/* parallax canvas wrapper — moves at 40% scroll speed */}
        <div style={{ position: 'absolute', top: '-25%', left: 0, right: 0, bottom: '-25%', zIndex: 0, transform: `translateY(${scrollY * 0.4}px)` }}>
          <HeroCanvas />
        </div>

        {/* overlays */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(110deg, rgba(8,8,10,.92) 40%, rgba(8,8,10,.3) 100%)', zIndex: 1 }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(transparent,#08080a)', zIndex: 1 }} />

        {/* hero content with parallax layers */}
        <div style={{ position: 'relative', zIndex: 2, padding: '0 clamp(24px,6vw,88px)', width: '100%' }}>
          <div style={{ maxWidth: '900px', ...par(-0.05) }}>
            <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '11px', letterSpacing: '5px', color: 'var(--amber)', marginBottom: '24px', opacity: 0, animation: 'enterUp .8s .2s forwards' }}>
              ◆ PRINCE GEORGE, BC · EST. 2001
            </div>
            <h1 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 'clamp(62px,10vw,148px)', lineHeight: .86, textTransform: 'uppercase', letterSpacing: '-1px', color: '#fff', opacity: 0, animation: 'enterUp 1s .45s forwards' }}>
              Forged<br />
              <em style={{ color: 'var(--amber)', fontWeight: 300, fontStyle: 'italic' }}>in the North.</em><br />
              Built to<br />
              Endure.
            </h1>
          </div>
          <div style={{ maxWidth: '480px', ...par(-0.03) }}>
            <p style={{ marginTop: '32px', color: 'rgba(255,255,255,.55)', fontSize: '16px', lineHeight: 1.8, opacity: 0, animation: 'enterUp .9s .75s forwards' }}>
              Northforge Construction Ltd. delivers commercial, industrial, and civil projects across Northern BC — on time, on spec, every season.
            </p>
            <div style={{ display: 'flex', gap: '14px', marginTop: '44px', flexWrap: 'wrap', opacity: 0, animation: 'enterUp .9s 1s forwards' }}>
              <a href="#projects" className="btn-cta" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '2.5px', textTransform: 'uppercase', color: '#fff', background: 'var(--amber)', padding: '16px 38px', textDecoration: 'none', gap: '10px' }}
                onMouseEnter={e => { e.currentTarget.style.gap = '16px'; }}
                onMouseLeave={e => { e.currentTarget.style.gap = '10px'; }}
              >View Projects <span>→</span></a>
              <a href="#contact" className="btn-outline" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '2.5px', textTransform: 'uppercase', color: '#fff', border: '1px solid rgba(255,255,255,.28)', padding: '16px 38px', textDecoration: 'none' }}
              >Request a Quote</a>
            </div>
          </div>
        </div>

        {/* scroll cue — floats continuously */}
        <div style={{ position: 'absolute', bottom: '36px', right: 'clamp(24px,5vw,64px)', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', opacity: 0, animation: 'fadeIn 1s 1.8s forwards' }}>
          <span style={{ fontFamily: "'Courier Prime',monospace", fontSize: '9px', letterSpacing: '3px', color: 'rgba(255,255,255,.4)', writingMode: 'vertical-rl', animation: 'floatSlow 3.5s ease-in-out 2s infinite' }}>SCROLL</span>
          <div style={{ width: '1px', height: '60px', background: 'linear-gradient(var(--amber),transparent)', animation: 'pulseH 2.4s ease-in-out infinite' }} />
        </div>

        {/* floating amber dot accent — top right */}
        <div style={{ position: 'absolute', top: '22%', right: 'clamp(60px,8vw,120px)', zIndex: 2, animation: 'floatY 4s ease-in-out 1s infinite' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--amber)', opacity: .6 }} />
        </div>
        <div style={{ position: 'absolute', top: '36%', right: 'clamp(40px,5vw,80px)', zIndex: 2, animation: 'floatY 5.5s ease-in-out 0.5s infinite' }}>
          <div style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'var(--amber)', opacity: .35 }} />
        </div>
      </section>

      {/* ════════ STATS ════════ */}
      <section className="section-fade" style={{ background: 'var(--charcoal)', padding: 'clamp(48px,7vw,80px) clamp(24px,6vw,80px)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '48px', maxWidth: '1000px', margin: '0 auto' }}>
          <Stat value={23} suffix="+" label="Years in Business" />
          <Stat value={410} suffix="+" label="Projects Delivered" />
          <Stat value={12} suffix="M+" label="Sq Ft Constructed" />
          <Stat value={97} suffix="%" label="On-Time Completion" />
        </div>
      </section>

      {/* ════════ SERVICES ════════ */}
      <section id="services" className="section-fade" style={{ padding: 'clamp(80px,10vw,140px) clamp(24px,6vw,80px)', background: 'var(--bg)' }}>
        <div style={{ marginBottom: '64px' }}>
          <div className="rv" style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '4px', color: 'var(--amber)', marginBottom: '14px', textTransform: 'uppercase' }}>What We Build</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
            <h2 className="rv d1" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 'clamp(40px,6.5vw,80px)', textTransform: 'uppercase', color: 'var(--charcoal)', lineHeight: .9 }}>
              Our<br /><em style={{ color: 'var(--amber)', fontWeight: 300 }}>Services</em>
            </h2>
            <p className="rv d2" style={{ maxWidth: '360px', color: 'var(--muted)', fontSize: '15px', lineHeight: 1.75 }}>
              From earthworks to envelope — we manage every phase of construction with the precision and grit Northern BC demands.
            </p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '2px' }}>
          <FlipCard delay={1} icon="🏗" title="Commercial Build"
            front="Office towers, retail complexes, and mixed-use developments engineered to perform for decades in northern climates."
            back="From site prep to final inspection, we deliver commercial projects with ISO 9001 quality standards, local labour, and a track record that speaks for itself. Average project size: $4–28M." />
          <FlipCard delay={2} icon="⛏" title="Industrial"
            front="Processing plants, sawmills, and heavy industrial infrastructure built for Prince George's resource economy."
            back="Our industrial division specializes in operational-critical builds where downtime costs millions. Certified welders, structural steel crews, and process equipment installation — all in-house." />
          <FlipCard delay={3} icon="🛣" title="Civil & Infrastructure"
            front="Roads, bridges, utility networks, and earthworks forming the backbone of Northern BC's growth."
            back="From culvert replacements to full highway realignments, Northforge's civil team holds Class A highway contracting certification and extensive grading equipment owned outright — no sub-lease delays." />
          <FlipCard delay={4} icon="🏛" title="Institutional"
            front="Schools, hospitals, and government facilities built with precision, accountability, and community care."
            back="We understand the sensitivity of occupied institutional spaces — phased construction, noise management, and CPTED principles are embedded in every institutional project we execute." />
          <FlipCard delay={5} icon="🔧" title="Renovation & Retrofit"
            front="Structural upgrades, seismic retrofits, and full-scope modernization of existing commercial assets."
            back="Heritage buildings, aging industrial sites, and 1980s office stock all present unique challenges. Our retrofit team delivers code compliance and modern performance with minimal operational disruption." />
          <FlipCard delay={6} icon="📐" title="Design-Build"
            front="End-to-end delivery — architecture, engineering, and construction — under a single accountable team."
            back="Integrated project delivery cuts 15–25% off typical timelines by eliminating the design-construction gap. Our in-house drafting and structural engineering teams collaborate from day one." />
        </div>
      </section>

      {/* ════════ PROJECTS ════════ */}
      <section id="projects" className="section-fade" style={{ padding: 'clamp(80px,10vw,140px) clamp(24px,6vw,80px)', background: 'var(--bg2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div className="rv" style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '4px', color: 'var(--amber)', marginBottom: '14px', textTransform: 'uppercase' }}>Selected Work</div>
            <h2 className="rv d1" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 'clamp(40px,6.5vw,80px)', textTransform: 'uppercase', color: 'var(--charcoal)', lineHeight: .9 }}>
              Our<br /><em style={{ color: 'var(--amber)', fontWeight: 300 }}>Projects</em>
            </h2>
          </div>
          <a className="rv d2" href="#contact" style={{ fontFamily: "'Courier Prime',monospace", fontSize: '11px', letterSpacing: '3px', color: 'var(--amber)', textDecoration: 'none', textTransform: 'uppercase', borderBottom: '1px solid var(--amber)', paddingBottom: '2px' }}>View All Work →</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: '3px' }}>
          <ProjectCard delay={1} name="CN Rail Northern Maintenance Hub" category="Industrial" year="2024" bg="#e8e4dc" />
          <ProjectCard delay={2} name="UNBC Research Sciences Wing" category="Institutional" year="2023" bg="#e4e0d8" />
          <ProjectCard delay={3} name="Canfor Biomass Facility" category="Industrial" year="2023" bg="#e8e0d4" />
          <ProjectCard delay={4} name="Hart Highway Bridge Deck" category="Civil" year="2022" bg="#e4e4dc" />
          <ProjectCard delay={5} name="Prince George Civic Library" category="Commercial" year="2022" bg="#dce4e0" />
          <ProjectCard delay={6} name="Northern Interior Regional Hospital" category="Institutional" year="2021" bg="#e4dcd4" />
        </div>
      </section>

      {/* ════════ TESTIMONIALS ════════ */}
      <section className="section-fade" style={{ padding: 'clamp(80px,10vw,140px) clamp(24px,6vw,80px)', background: 'var(--bg)' }}>
        <div className="rv" style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '4px', color: 'var(--amber)', marginBottom: '14px', textTransform: 'uppercase' }}>Client Words</div>
        <h2 className="rv d1" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 'clamp(40px,6.5vw,80px)', textTransform: 'uppercase', color: 'var(--charcoal)', lineHeight: .9, marginBottom: '52px' }}>
          What Clients<br /><em style={{ color: 'var(--amber)', fontWeight: 300 }}>Say</em>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '2px' }}>
          <TestimonialCard delay={1}
            quote="Northforge delivered our 42,000 sq ft processing facility three weeks ahead of schedule. In 30 years of capital projects I've never seen that. Extraordinary team."
            name="James Hartley" role="VP Operations · Canfor" />
          <TestimonialCard delay={2}
            quote="They navigated our complex institutional specs — infection control zones, structural isolation, phased occupancy — with total precision. UNBC's new wing is a landmark."
            name="Dr. Sarah Chen" role="Facilities Director · UNBC" />
          <TestimonialCard delay={3}
            quote="The only contractor I've ever seen hold schedule through a -38°C January without cutting corners on safety. These people are fundamentally different."
            name="Mike Volkov" role="Senior Project Lead · CN Rail" />
        </div>
      </section>

      {/* ════════ ABOUT ════════ */}
      <section id="about" className="section-fade" style={{ padding: 'clamp(80px,10vw,140px) clamp(24px,6vw,80px)', background: 'var(--bg2)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 'clamp(48px,6vw,100px)', alignItems: 'center', maxWidth: '1240px', margin: '0 auto' }}>

          {/* blueprint panel */}
          <div className="rv from-left" style={{ position: 'relative' }}>
            <div style={{ background: '#0e1420', border: '1px solid #1e2a3a', overflow: 'hidden', aspectRatio: '1', position: 'relative' }}>
              <svg viewBox="0 0 420 420" style={{ width: '100%', height: '100%', padding: '28px' }}>
                {/* blueprint grid */}
                {Array.from({ length: 22 }, (_, i) => (
                  <g key={i}>
                    <line x1={i * 20} y1="0" x2={i * 20} y2="420" stroke="#1a6aaa" strokeWidth=".3" opacity=".35" />
                    <line x1="0" y1={i * 20} x2="420" y2={i * 20} stroke="#1a6aaa" strokeWidth=".3" opacity=".35" />
                  </g>
                ))}
                {/* main building outline */}
                <rect x="60" y="70" width="300" height="300" fill="none" stroke="#5aacff" strokeWidth="1.5" />
                {/* floors */}
                {[135, 195, 255, 305].map(y => <line key={y} x1="60" y1={y} x2="360" y2={y} stroke="#5aacff" strokeWidth=".8" opacity=".5" />)}
                {/* rooms */}
                <rect x="80" y="90" width="115" height="85" fill="rgba(90,172,255,.04)" stroke="#5aacff" strokeWidth=".8" />
                <rect x="210" y="90" width="130" height="85" fill="rgba(90,172,255,.04)" stroke="#5aacff" strokeWidth=".8" />
                <rect x="80" y="215" width="260" height="80" fill="rgba(90,172,255,.03)" stroke="#5aacff" strokeWidth=".8" />
                <rect x="140" y="320" width="80" height="50" fill="rgba(90,172,255,.04)" stroke="#5aacff" strokeWidth=".8" />
                {/* crane */}
                <line x1="330" y1="25" x2="330" y2="70" stroke="#e8a832" strokeWidth="2.5" />
                <line x1="250" y1="25" x2="370" y2="25" stroke="#e8a832" strokeWidth="2.5" />
                <line x1="252" y1="25" x2="252" y2="50" stroke="#e8a832" strokeWidth="1" strokeDasharray="4,4" />
                {/* dimension lines */}
                <text x="28" y="230" fill="#5aacff" fontSize="9" opacity=".6" fontFamily="monospace">32.5m</text>
                <text x="176" y="388" fill="#5aacff" fontSize="9" opacity=".6" fontFamily="monospace" textAnchor="middle">40.8m</text>
                <line x1="42" y1="70" x2="42" y2="370" stroke="#5aacff" strokeWidth=".5" opacity=".4" />
                <line x1="60" y1="384" x2="360" y2="384" stroke="#5aacff" strokeWidth=".5" opacity=".4" />
                {/* north arrow */}
                <text x="390" y="90" fill="#5aacff" fontSize="9" fontFamily="monospace" opacity=".5">N ↑</text>
                {/* watermark */}
                <text x="210" y="418" fill="#5aacff" fontSize="7" opacity=".08" fontFamily="'Barlow Condensed',sans-serif" fontWeight="900" letterSpacing="8" textAnchor="middle">NORTHFORGE CONSTRUCTION</text>
              </svg>
              {/* amber top border */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'var(--amber)' }} />
            </div>
            {/* badge — bobs gently */}
            <div style={{ position: 'absolute', bottom: '-22px', right: '-22px', background: 'var(--amber)', padding: '20px 24px', textAlign: 'center', zIndex: 1, animation: 'bobBadge 3.8s ease-in-out infinite' }}>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '34px', color: '#fff', lineHeight: 1 }}>ISO</div>
              <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '8px', letterSpacing: '2px', color: 'rgba(255,255,255,.8)' }}>9001 CERTIFIED</div>
            </div>
          </div>

          {/* text */}
          <div>
            <div className="rv" style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '4px', color: 'var(--amber)', marginBottom: '14px', textTransform: 'uppercase' }}>About Us</div>
            <h2 className="rv d1" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 'clamp(36px,5.5vw,64px)', textTransform: 'uppercase', color: 'var(--charcoal)', lineHeight: .92, marginBottom: '28px' }}>
              Prince George's<br />Own Since 2001
            </h2>
            <p className="rv d2" style={{ color: 'var(--muted)', fontSize: '15px', lineHeight: 1.85, marginBottom: '20px' }}>
              Viktor Strand founded Northforge with three crew members and a single excavator on a borrowed yard in Tabor. Today we operate 200+ tradespeople, a fabrication shop on Quinn Road, and a fleet that handles everything from grade work to structural steel.
            </p>
            <p className="rv d3" style={{ color: 'var(--muted)', fontSize: '15px', lineHeight: 1.85, marginBottom: '40px' }}>
              We're not a Lower Mainland firm with a regional office. Every dollar of equipment, payroll, and profit stays in this region. We hire here, source here, and build here — because this is home.
            </p>

            {/* team grid */}
            <div className="rv d4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '36px' }}>
              {[
                ['Viktor Strand', 'Founder & CEO'],
                ['Dana Okafor', 'VP Operations'],
                ['Ren Matsuda', 'Chief Engineer'],
                ['Lucia Bramblett', 'Project Director'],
              ].map(([name, role]) => (
                <div key={name} style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '14px' }}>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '15px', color: 'var(--charcoal)', textTransform: 'uppercase' }}>{name}</div>
                  <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', color: 'var(--muted)', letterSpacing: '1.5px' }}>{role}</div>
                </div>
              ))}
            </div>

            <div className="rv d5" style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              {[['WorkSafeBC','Gold Certified'],['BCCSA','Active Member'],['CCA','Member in Good Standing']].map(([org,status]) => (
                <div key={org} style={{ background: 'var(--white)', border: '1px solid var(--border)', padding: '12px 16px' }}>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '13px', color: 'var(--charcoal)', textTransform: 'uppercase' }}>{org}</div>
                  <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '9px', color: 'var(--muted)', letterSpacing: '1.5px' }}>{status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════ MARQUEE ════════ */}
      <div style={{ overflow: 'hidden', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '16px 0', background: 'var(--charcoal)' }}>
        <div style={{ display: 'flex', animation: 'marquee 28s linear infinite', whiteSpace: 'nowrap', width: 'max-content' }}>
          {Array(4).fill(['Commercial Construction','Industrial Build','Civil Engineering','Prince George BC','Design-Build','Site Prep & Earthworks','Structural Steel','ISO 9001 Certified']).flat().map((t, i) => (
            <span key={i} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '3px', textTransform: 'uppercase', color: i % 2 === 0 ? 'rgba(255,255,255,.25)' : 'var(--amber)', padding: '0 26px' }}>
              {t} {i % 2 === 0 ? '·' : '◆'}
            </span>
          ))}
        </div>
      </div>

      {/* ════════ CONTACT ════════ */}
      <section id="contact" className="section-fade" style={{ padding: 'clamp(80px,10vw,140px) clamp(24px,6vw,80px)', background: 'var(--bg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 'clamp(48px,6vw,100px)', maxWidth: '1100px', margin: '0 auto' }}>

          <div>
            <div className="rv" style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '4px', color: 'var(--amber)', marginBottom: '14px', textTransform: 'uppercase' }}>Start a Project</div>
            <h2 className="rv d1" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 'clamp(40px,6.5vw,80px)', textTransform: 'uppercase', color: 'var(--charcoal)', lineHeight: .9, marginBottom: '28px' }}>
              Let's Build<br /><em style={{ color: 'var(--amber)', fontWeight: 300 }}>Something</em>
            </h2>
            <p className="rv d2" style={{ color: 'var(--muted)', fontSize: '15px', lineHeight: 1.85, marginBottom: '36px' }}>
              Whether you have detailed drawings or just a napkin sketch — our project team responds within one business day.
            </p>
            <div className="rv d3" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {[
                ['📍', '1420 Quinn Road, Prince George, BC  V2K 3R1'],
                ['📞', '(250) 562-4800'],
                ['✉', 'projects@northforge.ca'],
              ].map(([icon, val]) => (
                <div key={val} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '18px', marginTop: '2px' }}>{icon}</span>
                  <span style={{ fontFamily: "'Courier Prime',monospace", fontSize: '13px', color: 'var(--muted)', letterSpacing: '.5px' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>

          <form className="rv d2" onSubmit={e => e.preventDefault()} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {[
              ['Name', 'text', 'Your full name'],
              ['Company', 'text', 'Organization'],
              ['Email', 'email', 'your@email.com'],
              ['Phone', 'tel', '(250) 000-0000'],
            ].map(([label, type, ph]) => (
              <div key={label}>
                <label style={{ fontFamily: "'Courier Prime',monospace", fontSize: '9px', letterSpacing: '2.5px', color: 'var(--muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>{label}</label>
                <input type={type} placeholder={ph} style={{ width: '100%', background: 'var(--white)', border: '1px solid var(--border)', color: 'var(--ink)', padding: '13px 16px', fontSize: '14px', fontFamily: 'Barlow,sans-serif', outline: 'none', transition: 'border-color .2s', marginBottom: '2px' }}
                  onFocus={e => e.target.style.borderColor = 'var(--amber)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            ))}
            <div>
              <label style={{ fontFamily: "'Courier Prime',monospace", fontSize: '9px', letterSpacing: '2.5px', color: 'var(--muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Project Details</label>
              <textarea placeholder="Describe your project, timeline, and approximate budget..." rows={4} style={{ width: '100%', background: 'var(--white)', border: '1px solid var(--border)', color: 'var(--ink)', padding: '13px 16px', fontSize: '14px', fontFamily: 'Barlow,sans-serif', outline: 'none', resize: 'vertical', transition: 'border-color .2s' }}
                onFocus={e => e.target.style.borderColor = 'var(--amber)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <button type="submit" className="btn-submit" style={{ background: 'var(--amber)', color: '#fff', border: 'none', padding: '17px', fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: '14px', letterSpacing: '3px', textTransform: 'uppercase', cursor: 'none', marginTop: '2px' }}
            >Send Request →</button>
          </form>
        </div>
      </section>

      {/* ════════ FOOTER ════════ */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: 'clamp(28px,4vw,52px) clamp(24px,6vw,80px)', background: 'var(--charcoal)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', maxWidth: '1240px', margin: '0 auto' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
                <polygon points="16,2 30,28 2,28" fill="none" stroke="var(--amber)" strokeWidth="2.5" />
                <line x1="16" y1="2" x2="16" y2="28" stroke="var(--amber)" strokeWidth="1" opacity=".4" />
              </svg>
              <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: '16px', letterSpacing: '4px', textTransform: 'uppercase', color: '#fff' }}>Northforge Construction</span>
            </div>
            <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '1.5px', color: 'rgba(255,255,255,.3)' }}>
              1420 Quinn Road · Prince George, BC · V2K 3R1 · (250) 562-4800
            </div>
          </div>
          <div style={{ fontFamily: "'Courier Prime',monospace", fontSize: '10px', letterSpacing: '1.5px', color: 'rgba(255,255,255,.25)' }}>
            © 2025 Northforge Construction Ltd. All rights reserved.
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes enterUp { from { opacity:0; transform:translateY(32px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
        @keyframes pulseH  { 0%,100% { opacity:1; } 50% { opacity:.2; } }
        @keyframes marquee { from { transform:translateX(0); } to { transform:translateX(-50%); } }
        input::placeholder, textarea::placeholder { color: var(--light); }
        input, textarea, button { border-radius: 0 !important; }

        /* section fade-up — every section wrapper */
        .section-fade {
          opacity: 0;
          transform: translateY(48px);
          transition: opacity .95s cubic-bezier(.16,1,.3,1), transform .95s cubic-bezier(.16,1,.3,1);
        }
        .section-fade.show { opacity: 1; transform: translateY(0); }

        /* nav quote btn hover */
        nav a[href="#contact"]:last-child {
          transition: background .2s, transform .25s cubic-bezier(.34,1.56,.64,1), box-shadow .25s !important;
        }
        nav a[href="#contact"]:last-child:hover {
          transform: scale(1.05) rotate(-0.5deg) !important;
          box-shadow: 0 6px 22px rgba(200,137,31,.4) !important;
        }
      `}</style>
    </div>
  );
}
