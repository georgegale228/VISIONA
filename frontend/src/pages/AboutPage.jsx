export default function AboutPage() {
  return (
    <div className="container-page py-8">
      <div className="max-w-3xl mb-10">
        <p className="text-sm font-semibold text-brand-600 mb-1">Le projet</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">À propos de VISIONA</h1>
        <p className="mt-4 text-slate-600 leading-relaxed">
          <strong className="text-slate-800">VISIONA</strong> est une plateforme intelligente de détection, de reconnaissance et de
          compréhension des objets par vision artificielle. Elle combine détection d'objets, classification,
          OCR, description et modules métiers pour transformer une image en information utile.
        </p>
        <p className="mt-3 text-slate-600 leading-relaxed">
          L'objectif n'est pas seulement de « voir » des objets, mais d'aider les utilisateurs à comprendre ce qu'ils voient
          et à prendre de meilleures décisions.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-10">
        {[
          { title: 'Vision', text: "Rendre la vision artificielle accessible, personnalisable et utile dans les contextes réels (éducation, entreprises, inclusion, environnement)." },
          { title: 'Approche', text: "Un moteur central YOLO/OpenCV exposé via une API FastAPI, avec une interface React claire et des modules extensibles." },
          { title: 'MVP actuel', text: "Détection image + webcam, comptage, confiance, descriptions, historique, statistiques, OCR et gestion de catégories personnalisées." },
        ].map((c) => (
          <div key={c.title} className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-2">{c.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-10">
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Modules de la plateforme</h2>
          <ul className="space-y-3">
            {[
              ['Capture & acquisition', 'Webcam, import d’images, base pour la vidéo.'],
              ['Détection d’objets', 'YOLO pour localiser et identifier les objets (boîtes + confiance).'],
              ['Description & compréhension', 'Fiches descriptives par catégorie, résumés lisibles.'],
              ['OCR', 'Extraction de texte depuis les images (Tesseract).'],
              ['Historique & statistiques', 'Suivi des analyses, comptages, top labels, tendances.'],
              ['Reconnaissance personnalisée', 'Gestion des catégories et base pour l’entraînement futur.'],
            ].map(([name, desc]) => (
              <li key={name} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{name}</p>
                  <p className="text-sm text-slate-500">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Stack technique</h2>
          <div className="space-y-3">
            {[
              ['Frontend', 'React, Vite, Tailwind CSS'],
              ['Backend', 'Python, FastAPI, SQLAlchemy'],
              ['Vision IA', 'Ultralytics YOLO, OpenCV, Pillow'],
              ['OCR', 'Pytesseract / Tesseract'],
              ['Base de données', 'SQLite (MVP) / PostgreSQL (prod)'],
              ['Déploiement', 'Docker, docker-compose'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-500">{k}</span>
                <span className="text-sm font-medium text-slate-800 text-right">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 mb-4">Roadmap (phases)</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { phase: 'Phase 1', title: 'Étude & conception', status: 'done', items: ['Besoins, cas d’usage', 'Architecture', 'Choix du modèle YOLO'] },
            { phase: 'Phase 2', title: 'Moteur de détection', status: 'done', items: ['YOLO + OpenCV', 'Détection image/webcam', 'Confiance & comptage'] },
            { phase: 'Phase 3', title: 'Application web', status: 'done', items: ['API FastAPI', 'Interface React', 'Historique & utilisateurs (base)'] },
            { phase: 'Phase 4', title: 'Personnalisation IA', status: 'next', items: ['Datasets personnalisés', 'Entraînement/fine-tuning', 'Évaluation mAP'] },
            { phase: 'Phase 5', title: 'Impact social', status: 'planned', items: ['Assistance vocale avancée', 'Tri déchets spécialisé', 'Mode hors connexion'] },
            { phase: 'Phase 6', title: 'Stabilisation', status: 'planned', items: ['Tests & sécurité', 'Docker prod', 'Documentation utilisateur'] },
          ].map((p) => (
            <div key={p.phase} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{p.phase}</span>
                <StatusBadge status={p.status} />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">{p.title}</h3>
              <ul className="space-y-1">
                {p.items.map((it) => (
                  <li key={it} className="text-xs text-slate-600 flex gap-2">
                    <span className="text-slate-400">•</span>{it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    done: { label: 'MVP livré', cls: 'bg-emerald-50 text-emerald-700' },
    next: { label: 'Prochaine étape', cls: 'bg-brand-50 text-brand-700' },
    planned: { label: 'Planifié', cls: 'bg-slate-100 text-slate-600' },
  }
  const s = map[status] || map.planned
  return <span className={`badge ${s.cls}`}>{s.label}</span>
}
