import { NavLink, Link } from 'react-router-dom'
import { useState } from 'react'

const navItems = [
  { to: '/', label: 'Accueil' },
  { to: '/detect', label: 'Détection' },
  { to: '/history', label: 'Historique' },
  { to: '/dashboard', label: 'Statistiques' },
  { to: '/categories', label: 'Catégories' },
  { to: '/about', label: 'À propos' },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3 group">
      <div className="h-10 w-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-soft group-hover:bg-brand-700 transition">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M2 7V5a2 2 0 0 1 2-2h2M18 3h2a2 2 0 0 1 2 2v2M22 17v2a2 2 0 0 1-2 2h-2M6 21H4a2 2 0 0 1-2-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
          <path d="M9 12H7m10 0h-2M12 9V7m0 10v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="leading-tight">
        <div className="font-display text-lg font-bold tracking-tight text-slate-900">VISIONA</div>
        <div className="text-[11px] text-slate-500 -mt-0.5 hidden sm:block">Vision artificielle intelligente</div>
      </div>
    </Link>
  )
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="container-page h-16 flex items-center justify-between gap-4">
          <Logo />

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/detect" className="btn-primary">
              <span>Lancer une détection</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
          </div>

          <button
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg border border-slate-300 text-slate-700"
            onClick={() => setOpen((v) => !v)}
            aria-label="Ouvrir le menu"
            aria-expanded={open}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              )}
            </svg>
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="container-page py-3 flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link to="/detect" onClick={() => setOpen(false)} className="btn-primary mt-2">
                Lancer une détection
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="container-page py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-slate-900">VISIONA</span>
              <span className="text-xs text-slate-400">v1.0 MVP</span>
            </div>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              Plateforme intelligente de détection, reconnaissance et compréhension des objets par vision artificielle.
            </p>
          </div>
          <div className="text-sm text-slate-500">
            <span className="text-slate-400">Moteur :</span> YOLO · OpenCV · FastAPI · React
          </div>
        </div>
      </footer>
    </div>
  )
}
