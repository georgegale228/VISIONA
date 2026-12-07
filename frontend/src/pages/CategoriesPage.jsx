import { useEffect, useState } from 'react'
import api from '../services/api'

const STATUS_LABELS = {
  draft: { label: 'Brouillon', className: 'bg-slate-100 text-slate-700' },
  training: { label: 'Entraînement', className: 'bg-amber-50 text-amber-700' },
  ready: { label: 'Prêt', className: 'bg-emerald-50 text-emerald-700' },
  disabled: { label: 'Désactivé', className: 'bg-rose-50 text-rose-700' },
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await api.categories()
      setCategories(data)
    } catch (err) {
      setError(err.message || 'Impossible de charger les catégories.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleCreate(e) {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    setError('')
    try {
      await api.createCategory({ name: name.trim(), description: description.trim() || null })
      setName('')
      setDescription('')
      await load()
    } catch (err) {
      setError(err.message || 'Erreur lors de la création.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Supprimer cette catégorie ?')) return
    try {
      await api.deleteCategory(id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-600 mb-1">Personnalisation</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Catégories personnalisées</h1>
        <p className="mt-2 text-slate-600 max-w-3xl">
          Définissez les objets propres à votre contexte (équipements, produits locaux, matériel spécifique).
          Cette base prépare l'entraînement et la reconnaissance personnalisée décrits dans la roadmap VISIONA.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <div className="card p-5">
            <h2 className="font-semibold text-slate-900 mb-4">Créer une catégorie</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label" htmlFor="cat-name">Nom de la catégorie</label>
                <input
                  id="cat-name"
                  className="input"
                  placeholder="Ex: Extincteur CO2, Gâterie locale..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={120}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="cat-desc">Description (optionnel)</label>
                <textarea
                  id="cat-desc"
                  className="input min-h-[110px]"
                  placeholder="Décrivez l'objet, son contexte d'usage, les variantes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" className="btn-primary w-full" disabled={saving || !name.trim()}>
                {saving ? 'Création...' : 'Créer la catégorie'}
              </button>
            </form>

            <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-sm font-medium text-slate-800 mb-2">Prochaine étape (roadmap)</p>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Ajouter des images d'exemple par catégorie</li>
                <li>Annoter les objets (bounding boxes)</li>
                <li>Lancer l'entraînement / fine-tuning</li>
                <li>Évaluer (mAP, precision, recall) puis publier</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Catégories enregistrées</h2>
              <span className="text-sm text-slate-500">{categories.length} catégorie(s)</span>
            </div>

            {loading ? (
              <div className="p-8 text-sm text-slate-500">Chargement...</div>
            ) : categories.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-slate-700 font-medium">Aucune catégorie personnalisée</p>
                <p className="text-sm text-slate-500 mt-1">Créez votre première catégorie pour commencer.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {categories.map((cat) => {
                  const st = STATUS_LABELS[cat.status] || STATUS_LABELS.draft
                  return (
                    <div key={cat.id} className="px-5 py-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium text-slate-900">{cat.name}</h3>
                          <span className={`badge ${st.className}`}>{st.label}</span>
                        </div>
                        {cat.description && (
                          <p className="text-sm text-slate-600 mt-1">{cat.description}</p>
                        )}
                        <p className="text-xs text-slate-400 mt-2">
                          {cat.samples_count} échantillon(s) · Créée le {new Date(cat.created_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="text-sm text-slate-400 hover:text-rose-600 px-2 py-1"
                        aria-label={`Supprimer ${cat.name}`}
                        title="Supprimer"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 7l1 12h10l1-12M9 7V5h6v2M4 7h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
