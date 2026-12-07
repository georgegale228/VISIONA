import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../services/api'

const features = [
  {
    title: 'Détection multi-objets',
    desc: 'Localisez plusieurs objets dans une image avec des boîtes englobantes et un score de confiance.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><rect x="8" y="8" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8"/></svg>
    ),
  },
  {
    title: 'Webcam & images',
    desc: 'Analysez un flux caméra en direct ou importez une image depuis votre appareil.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 10l4.553-2.276A1 1 0 0 1 21 8.618v6.764a1 1 0 0 1-1.447.894L15 14v-4Z" stroke="currentColor" strokeWidth="1.8"/><rect x="3" y="6" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.8"/></svg>
    ),
  },
  {
    title: 'Descriptions intelligentes',
    desc: 'Obtenez une description claire de chaque objet détecté pour mieux comprendre la scène.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 3v2m6.36.64-1.42 1.42M21 12h-2M6.64 6.64 5.22 5.22M5 12H3m3.64 5.36-1.42 1.42M12 19v2m6.36-3.64-1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8"/></svg>
    ),
  },
  {
    title: 'Historique & statistiques',
    desc: 'Retrouvez vos analyses, filtrez les résultats et suivez les objets les plus détectés.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 19h16M7 16V9m5 7V5m5 11v-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
    ),
  },
  {
    title: 'OCR intégré',
    desc: 'Extrayez le texte visible sur une image (étiquettes, panneaux, documents) quand Tesseract est disponible.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M7 3H5a2 2 0 0 0-2 2v2m14-4h2a2 2 0 0 1 2 2v2M3 17v2a2 2 0 0 0 2 2h2m10 0h2a2 2 0 0 0 2-2v-2M8 9h8M8 13h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
    ),
  },
  {
    title: 'Catégories personnalisées',
    desc: 'Créez vos propres catégories pour adapter VISIONA à vos objets et à votre contexte.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8"/></svg>
    ),
  },
]

export default function HomePage() {
  const [health, setHealth] = useState(null)

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth({ status: 'offline' }))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="absolute inset-0 bg-grid opacity-70" aria-hidden="true" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-100 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-100 blur-3xl" aria-hidden="true" />

        <div className="container-page relative py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              Plateforme de vision artificielle
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]">
              Voyez plus. <span className="text-brand-600">Comprenez mieux.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 max-w-xl leading-relaxed">
              VISIONA détecte, identifie et décrit les objets dans vos images et flux vidéo.
              Une plateforme modulaire pensée pour l'éducation, les entreprises et l'inclusion.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/detect" className="btn-primary px-6 py-3">
                Démarrer une détection
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </Link>
              <Link to="/about" className="btn-secondary px-6 py-3">
                Découvrir le projet
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${health?.status === 'ok' ? 'bg-emerald-500' : health ? 'bg-amber-400' : 'bg-slate-300'}`} />
                {health?.status === 'ok' ? (
                  <span>API connectée <span className="text-slate-400">· {health.model}</span></span>
                ) : health ? (
                  <span>API hors ligne (lancez le backend)</span>
                ) : (
                  <span>Vérification de l'API...</span>
                )}
              </div>
              <div className="text-slate-400">YOLO · OpenCV · FastAPI</div>
            </div>
          </div>

          <div className="relative">
            <div className="card p-3 md:p-4 bg-slate-900 border-slate-800 shadow-2xl">
              <div className="flex items-center justify-between px-2 py-2 mb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs text-slate-400 font-medium">Analyse en temps réel</span>
                <span className="text-xs text-emerald-400">● LIVE</span>
              </div>
              <div className="relative aspect-[4/3] rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 overflow-hidden">
                <SceneIllustration />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: 'Objets', value: '4' },
                  { label: 'Confiance moy.', value: '95%' },
                  { label: 'Latence', value: '< 200ms' },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg bg-slate-800/80 px-3 py-2">
                    <div className="text-[11px] text-slate-400">{s.label}</div>
                    <div className="text-sm font-semibold text-white">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-page py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand-600 mb-2">Fonctionnalités</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">Un moteur de vision, plusieurs usages</h2>
          <p className="mt-3 text-slate-600">
            Du MVP à la plateforme complète, VISIONA combine détection, reconnaissance et compréhension visuelle dans une interface simple.
          </p>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="h-11 w-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-slate-200">
        <div className="container-page py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-brand-600 mb-2">Comment ça marche</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">Trois étapes, un résultat clair</h2>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Fournissez une image', desc: 'Utilisez votre webcam, importez une photo ou une image depuis votre appareil.' },
              { step: '02', title: 'VISIONA analyse la scène', desc: 'Le moteur YOLO détecte les objets, calcule les positions et les niveaux de confiance.' },
              { step: '03', title: 'Comprenez le résultat', desc: 'Consultez les objets détectés, leurs descriptions et l’historique de vos analyses.' },
            ].map((s) => (
              <div key={s.step} className="relative p-6">
                <div className="text-5xl font-display font-bold text-brand-100 mb-3">{s.step}</div>
                <h3 className="font-semibold text-slate-900 text-lg">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Link to="/detect" className="btn-primary">Essayer maintenant</Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function SceneIllustration() {
  // A simple illustrative "detected scene" SVG so the home looks alive without external images
  return (
    <svg viewBox="0 0 800 600" className="w-full h-full" role="img" aria-label="Illustration d'une détection d'objets">
      <defs>
        <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      {/* background */}
      <rect width="800" height="600" fill="#0f172a" />
      <circle cx="650" cy="120" r="140" fill="#1e3a8a" opacity="0.25" />
      <circle cx="120" cy="480" r="160" fill="#164e63" opacity="0.2" />

      {/* desk */}
      <rect x="0" y="390" width="800" height="210" fill="url(#desk)" />
      <rect x="0" y="390" width="800" height="6" fill="#475569" />

      {/* laptop */}
      <rect x="270" y="200" width="260" height="165" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
      <rect x="282" y="212" width="236" height="130" rx="4" fill="#0b5ea8" />
      <rect x="282" y="212" width="236" height="130" rx="4" fill="url(#screenGlow)" />
      <path d="M240 365 L560 365 L585 395 L215 395 Z" fill="#334155" stroke="#64748b" strokeWidth="2" />
      <rect x="360" y="375" width="80" height="6" rx="3" fill="#475569" />

      {/* mug */}
      <rect x="610" y="300" width="55" height="70" rx="6" fill="#e2e8f0" />
      <path d="M665 315 H685 a15 15 0 0 1 0 35 H665" fill="none" stroke="#e2e8f0" strokeWidth="5" />
      <ellipse cx="637" cy="300" rx="27" ry="6" fill="#f1f5f9" />

      {/* phone */}
      <rect x="120" y="290" width="55" height="95" rx="8" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.5" />
      <rect x="126" y="302" width="43" height="68" rx="3" fill="#1d4ed8" />
      <circle cx="147" cy="378" r="3" fill="#64748b" />

      {/* plant */}
      <rect x="80" y="320" width="45" height="70" rx="4" fill="#92400e" />
      <ellipse cx="102" cy="290" rx="35" ry="25" fill="#16a34a" />
      <ellipse cx="78" cy="310" rx="26" ry="20" fill="#22c55e" />
      <ellipse cx="128" cy="312" rx="24" ry="18" fill="#15803d" />

      {/* detection boxes */}
      <g fontFamily="Inter, sans-serif">
        {/* laptop box */}
        <rect x="255" y="185" width="345" height="225" rx="4" fill="none" stroke="#3b82f6" strokeWidth="3" />
        <rect x="255" y="160" width="150" height="26" rx="4" fill="#3b82f6" />
        <text x="263" y="178" fill="white" fontSize="14" fontWeight="600">laptop 98%</text>

        {/* phone box */}
        <rect x="108" y="278" width="80" height="120" rx="4" fill="none" stroke="#22c55e" strokeWidth="3" />
        <rect x="108" y="253" width="140" height="26" rx="4" fill="#22c55e" />
        <text x="116" y="271" fill="white" fontSize="14" fontWeight="600">cell phone 96%</text>

        {/* cup box */}
        <rect x="598" y="285" width="110" height="100" rx="4" fill="none" stroke="#f59e0b" strokeWidth="3" />
        <rect x="598" y="260" width="85" height="26" rx="4" fill="#f59e0b" />
        <text x="606" y="278" fill="#1f2937" fontSize="14" fontWeight="700">cup 94%</text>

        {/* plant box */}
        <rect x="55" y="255" width="110" height="145" rx="4" fill="none" stroke="#a78bfa" strokeWidth="3" />
        <rect x="55" y="230" width="150" height="26" rx="4" fill="#8b5cf6" />
        <text x="63" y="248" fill="white" fontSize="14" fontWeight="600">potted plant 91%</text>
      </g>

      <defs>
        <linearGradient id="screenGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.0" />
        </linearGradient>
      </defs>
    </svg>
  )
}
