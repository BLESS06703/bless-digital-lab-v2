import {
  ArrowDownRight,
  ArrowUpRight,
  Code2,
  Palette,
  Smartphone,
  Sparkles,
  Globe2,
  Layers3,
} from 'lucide-react'

const scenes = [
  {
    number: '01',
    category: 'WEB DEVELOPMENT',
    title: 'Digital experiences.',
    description: 'Modern websites built to move businesses forward.',
    type: 'web',
  },
  {
    number: '02',
    category: 'GRAPHIC DESIGN',
    title: 'Ideas made visual.',
    description: 'Distinctive visual identities that make brands memorable.',
    type: 'design',
  },
  {
    number: '03',
    category: 'DIGITAL INVITATIONS',
    title: 'Moments worth sharing.',
    description: "Beautiful invitations for life's important occasions.",
    type: 'invitation',
  },
  {
    number: '04',
    category: 'APP DEVELOPMENT',
    title: 'Built for what is next.',
    description: 'Thoughtful mobile experiences for everyday life.',
    type: 'app',
  },
]

function WebScene() {
  return (
    <div className="showreel-art web-art">
      <div className="web-window">
        <div className="window-bar">
          <span /><span /><span />
          <small>blessdigital.com</small>
        </div>
        <div className="web-layout">
          <div className="web-nav">
            <b>BDL.</b>
            <span>WORK</span><span>ABOUT</span><span>CONTACT</span>
          </div>
          <div className="web-hero-copy">
            <small>CREATIVE DIGITAL STUDIO</small>
            <strong>Build your<br />next chapter.</strong>
            <i />
            <div className="web-button">DISCOVER MORE ↗</div>
          </div>
          <div className="web-image-block">
            <div className="web-image-shape" />
            <span>01 / DIGITAL</span>
          </div>
        </div>
      </div>
      <div className="art-caption"><Globe2 size={13} /> RESPONSIVE WEB EXPERIENCE</div>
    </div>
  )
}

function DesignScene() {
  return (
    <div className="showreel-art design-art">
      <div className="design-sheet sheet-back">
        <span>CREATE<br />WITHOUT<br />LIMITS.</span>
      </div>
      <div className="design-sheet sheet-front">
        <small>BDL / VISUAL IDENTITY</small>
        <div className="design-orb" />
        <strong>MAKE<br />IT MATTER.</strong>
        <span>BRAND DESIGN — 2026</span>
      </div>
      <div className="design-mini-card">
        <div className="mini-color" />
        <div className="mini-color" />
        <div className="mini-color" />
        <small>COLOUR / FORM / IDENTITY</small>
      </div>
      <div className="art-caption"><Palette size={13} /> CREATIVE GRAPHIC DESIGN</div>
    </div>
  )
}

function InvitationScene() {
  return (
    <div className="showreel-art invitation-art">
      <div className="invitation-glow" />
      <div className="invitation-card">
        <small>TOGETHER WITH THEIR FAMILIES</small>
        <span className="invitation-flourish">✳</span>
        <span className="invitation-script">The Wedding Of</span>
        <strong>AMARA <i>&</i> DAVID</strong>
        <span className="invitation-line" />
        <small>JOIN US FOR A CELEBRATION</small>
        <b>20 · 12 · 2026</b>
        <small>YOU ARE CORDIALLY INVITED</small>
      </div>
      <div className="art-caption"><Sparkles size={13} /> DIGITAL INVITATION STUDIO</div>
    </div>
  )
}

function AppScene() {
  return (
    <div className="showreel-art app-art">
      <div className="app-device">
        <div className="app-camera" />
        <div className="app-screen">
          <div className="app-top"><span>9:41</span><span>•••</span></div>
          <div className="app-greeting">Good morning,<br /><strong>Let's get things done.</strong></div>
          <div className="app-feature">
            <small>YOUR WORKSPACE</small>
            <strong>Everything<br />in one place.</strong>
            <span>EXPLORE ↗</span>
          </div>
          <div className="app-widgets">
            <span /><span /><span />
          </div>
          <div className="app-tabbar"><i /><i /><i /><i /></div>
        </div>
      </div>
      <div className="app-floating-tag">MOBILE FIRST <Smartphone size={13} /></div>
      <div className="art-caption"><Smartphone size={13} /> APPLICATION EXPERIENCES</div>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-grid" />
      <div className="hero-ambient" />

      <div className="hero-content">
        <div className="hero-eyebrow">
          <span className="status-dot" />
          Available for selected projects
        </div>

        <h1>
          Building
          <span>digital</span>
          experiences.
        </h1>

        <p className="hero-description">
          Bless Digital Lab creates modern websites, applications and visual
          identities for people and businesses ready to move forward.
        </p>

        <div className="hero-actions">
          <a className="button button-primary" href="#work">
            Explore my work
            <ArrowUpRight size={18} />
          </a>

          <a className="button button-secondary" href="/signin">
            Request a quote
            <ArrowUpRight size={18} />
          </a>
        </div>

        <div className="hero-disciplines">
          <div><Code2 size={20} /><span>Web Development</span></div>
          <div><Palette size={20} /><span>Graphic Design</span></div>
          <div><Sparkles size={20} /><span>Digital Invitations</span></div>
          <div><Smartphone size={20} /><span>Applications</span></div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="showreel-heading">
          <span>THE BLESS DIGITAL EXPERIENCE</span>
          <span className="showreel-live"><i /> SHOWREEL / 2026</span>
        </div>

        <div className="showreel-stage">
          <div className="showreel-orbit showreel-orbit-one" />
          <div className="showreel-orbit showreel-orbit-two" />

          {scenes.map((scene, index) => (
            <div
              className={`showreel-scene scene-${scene.type}`}
              style={{ '--scene-delay': `${index * 4.5}s` }}
              key={scene.type}
            >
              <div className="scene-heading">
                <span>{scene.number} / 04</span>
                <span>{scene.category}</span>
              </div>

              {scene.type === 'web' && <WebScene />}
              {scene.type === 'design' && <DesignScene />}
              {scene.type === 'invitation' && <InvitationScene />}
              {scene.type === 'app' && <AppScene />}

              <div className="scene-footer">
                <strong>{scene.title}</strong>
                <span>{scene.description}</span>
              </div>
            </div>
          ))}

          <div className="showreel-brand">
            <div className="brand-emblem-ring">
              <img
                src="/images/brand/bdl-emblem-transparent.png"
                alt="Bless Digital Lab emblem"
              />
            </div>
            <span>BLESS DIGITAL LAB</span>
            <small>DESIGN · DEVELOP · CREATE</small>
          </div>
        </div>

        <div className="showreel-progress">
          {scenes.map((scene) => (
            <span key={scene.type} />
          ))}
        </div>

        <div className="showreel-bottom">
          <span>CREATIVITY MEETS TECHNOLOGY</span>
          <span><Layers3 size={13} /> FOUR CREATIVE DISCIPLINES</span>
        </div>
      </div>

      <div className="hero-scroll">
        <span>Scroll to explore</span>
        <ArrowDownRight size={17} />
      </div>
    </section>
  )
}

export default Hero
