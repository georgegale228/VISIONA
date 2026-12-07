import { useEffect, useState } from 'react'
import api from '../services/api'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('fr-FR')
  } catch {
    return iso
  }
}

export default function HistoryPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [sourceType, setSourceType] = useState('')
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (query.trim()) params.label = query.trim()
      if (sourceType) params.source_type = sourceType
      const data = await api.history(params)
      setItems(data)
    } catch (err) {
      setError(err.message || "Impossible de charger l'historique.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function openDetail(id) {
    setSelected(id)
    setDetailLoading(true)
    try {
      const data = await api.getAnalysis(id)
      setDetail(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setDetailLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer cette analyse ?")) return
    try {
      await api.deleteAnalysis(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
      if (selected === id) { setSelected(null); setDetail(null) }
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleClear() {
    if (!confirm("Supprimer tout l'historique ? Cette action est irréversible.")) return
    try {
      await api.clearHistory()
      setItems([])
      setSelected(null)
      setDetail(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-semibold text-brand-600 mb-1">Suivi</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Historique des analyses</h1>
          <p className="mt-2 text-slate-600">Consultez, filtrez et gérez les analyses effectuées par VISIONA.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={load}>Actualiser</button>
          {items.length > 0 && (
            <button className="btn-ghost text-rose-600 hover:bg-rose-50" onClick={handleClear}>Tout supprimer</button>
          )}
        </div>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="label">Filtrer par objet</label>
            <input
              className="input"
              placeholder="Ex: person, bottle, laptop..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') load() }}
            />
          </div>
          <div className="sm:w-48">
            <label className="label">Source</label>
            <select className="input" value={sourceType} onChange={(e) => setSourceType(e.target.value)}>
              <option value="">Toutes</option>
              <option value="image">Image</option>
              <option value="webcam">Webcam</option>
              <option value="video">Vidéo</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full sm:w-auto" onClick={load}>Filtrer</button>
          </div>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Analyses</h2>
              <span className="text-sm text-slate-500">{items.length} élément(s)</span>
            </div>

            {loading ? (
              <div className="p-8 text-sm text-slate-500">Chargement...</div>
            ) : items.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-slate-700 font-medium">Aucune analyse pour le moment</p>
                <p className="text-sm text-slate-500 mt-1">Lancez une détection pour alimenter l'historique.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => openDetail(a.id)}
                    className={`w-full text-left px-5 py-4 hover:bg-slate-50 transition ${selected === a.id ? 'bg-brand-50/50' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-900">Analyse #{a.id}</span>
                          <span className="badge bg-slate-100 text-slate-600">{a.source_type}</span>
                          <span className="badge bg-brand-50 text-brand-700">{a.object_count} objet(s)</span>
                        </div>
                        <p className="text-sm text-slate-600 mt-1 truncate">{a.summary || 'Aucun résumé'}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {a.unique_labels.slice(0, 6).map((l) => (
                            <span key={l} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]">{l}</span>
                          ))}
                          {a.unique_labels.length > 6 && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px]">+{a.unique_labels.length - 6}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-slate-400 whitespace-nowrap pt-1">
                        {formatDate(a.created_at)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card p-5 sticky top-20">
            <h2 className="font-semibold text-slate-900 mb-4">Détail</h2>
            {!selected ? (
              <p className="text-sm text-slate-500">Sélectionnez une analyse pour voir les détails.</p>
            ) : detailLoading ? (
              <p className="text-sm text-slate-500">Chargement...</p>
            ) : detail ? (
              <div className="space-y-4">
                {detail.image_path && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={detail.image_path} alt={`Analyse ${detail.id}`} className="w-full h-auto max-h-64 object-contain bg-slate-950" />
                  </div>
                )}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-slate-900">Analyse #{detail.id}</p>
                    <button onClick={() => handleDelete(detail.id)} className="text-xs text-rose-600 hover:underline">Supprimer</button>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{formatDate(detail.created_at)} · {detail.model_name}</p>
                  <p className="text-sm text-slate-700 mt-2">{detail.summary}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Objets détectés</p>
                  <div className="space-y-2 max-h-[360px] overflow-auto pr-1">
                    {detail.detections.length === 0 && <p className="text-sm text-slate-500">Aucun objet.</p>}
                    {detail.detections.map((d) => (
                      <div key={d.id} className="rounded-lg border border-slate-200 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-800 capitalize">{d.label}</span>
                          <span className="text-xs font-semibold text-slate-600">{(d.confidence * 100).toFixed(1)}%</span>
                        </div>
                        {d.description && <p className="text-xs text-slate-500 mt-1 leading-relaxed">{d.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Aucun détail.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
