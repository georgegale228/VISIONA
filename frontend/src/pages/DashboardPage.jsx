import { useEffect, useState } from 'react'
import api from '../services/api'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.stats()
      .then(setStats)
      .catch((e) => setError(e.message || 'Impossible de charger les statistiques.'))
      .finally(() => setLoading(false))
  }, [])

  const maxCount = stats?.top_labels?.length ? Math.max(...stats.top_labels.map((x) => x.count)) : 0
  const maxDay = stats?.detections_by_day?.length ? Math.max(...stats.detections_by_day.map((x) => x.count)) : 0

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-600 mb-1">Vue d'ensemble</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Statistiques</h1>
        <p className="mt-2 text-slate-600">Suivez l'activité de détection et les objets les plus fréquemment identifiés.</p>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="card p-8 text-sm text-slate-500">Chargement des statistiques...</div>
      ) : !stats ? null : (
        <div className="space-y-6">
          {/* KPI cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Analyses" value={stats.total_analyses} hint="Nombre total d'analyses" />
            <KpiCard label="Objets détectés" value={stats.total_detections} hint="Toutes détections confondues" />
            <KpiCard label="Labels uniques" value={stats.unique_labels} hint="Catégories différentes observées" />
            <KpiCard
              label="Top objet"
              value={stats.top_labels[0]?.label || '—'}
              hint={stats.top_labels[0] ? `${stats.top_labels[0].count} détection(s)` : 'Aucune donnée'}
              small
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h2 className="font-semibold text-slate-900 mb-1">Objets les plus détectés</h2>
              <p className="text-sm text-slate-500 mb-5">Top catégories sur l'ensemble de l'historique.</p>
              {stats.top_labels.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="space-y-3">
                  {stats.top_labels.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-slate-700 capitalize">{item.label}</span>
                        <span className="font-medium text-slate-900">{item.count}</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${maxCount ? (item.count / maxCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-5">
              <h2 className="font-semibold text-slate-900 mb-1">Détections par jour</h2>
              <p className="text-sm text-slate-500 mb-5">Volume de détections enregistrées.</p>
              {stats.detections_by_day.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="flex items-end gap-2 h-52">
                  {stats.detections_by_day.map((d) => {
                    const h = maxDay ? Math.max(6, (d.count / maxDay) * 100) : 6
                    return (
                      <div key={d.day} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                        <div className="text-[11px] text-slate-500">{d.count}</div>
                        <div className="w-full bg-brand-100 rounded-t-md relative flex-1 flex items-end">
                          <div
                            className="w-full bg-brand-500 rounded-t-md transition-all"
                            style={{ height: `${h}%` }}
                            title={`${d.day}: ${d.count}`}
                          />
                        </div>
                        <div className="text-[10px] text-slate-400 truncate w-full text-center">
                          {formatDay(d.day)}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-slate-900 mb-1">Analyses récentes</h2>
            <p className="text-sm text-slate-500 mb-4">Les dernières analyses effectuées sur la plateforme.</p>
            {stats.recent_analyses.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-200">
                      <th className="py-2.5 pr-4 font-medium">ID</th>
                      <th className="py-2.5 pr-4 font-medium">Source</th>
                      <th className="py-2.5 pr-4 font-medium">Objets</th>
                      <th className="py-2.5 pr-4 font-medium">Résumé</th>
                      <th className="py-2.5 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recent_analyses.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 pr-4 text-slate-700">#{a.id}</td>
                        <td className="py-3 pr-4"><span className="badge bg-slate-100 text-slate-600">{a.source_type}</span></td>
                        <td className="py-3 pr-4 font-medium text-slate-900">{a.object_count}</td>
                        <td className="py-3 pr-4 text-slate-600 max-w-md truncate">{a.summary || '—'}</td>
                        <td className="py-3 text-slate-500 whitespace-nowrap">{formatDate(a.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function KpiCard({ label, value, hint, small = false }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-2 font-display font-bold text-slate-900 ${small ? 'text-2xl capitalize' : 'text-3xl'}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl bg-slate-50">
      Aucune donnée disponible pour le moment.
    </div>
  )
}

function formatDay(dayStr) {
  // dayStr like 2026-05-07
  try {
    const d = new Date(dayStr)
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
  } catch {
    return dayStr
  }
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('fr-FR')
  } catch {
    return iso
  }
}
