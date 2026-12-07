import { useEffect, useRef, useState } from 'react'
import api from '../services/api'

const TABS = [
  { id: 'image', label: 'Image' },
  { id: 'webcam', label: 'Webcam' },
  { id: 'ocr', label: 'OCR / Texte' },
]

function formatPct(v) {
  return `${(v * 100).toFixed(1)}%`
}

function colorForLabel(label) {
  const palette = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']
  let hash = 0
  for (let i = 0; i < label.length; i++) hash += label.charCodeAt(i)
  return palette[hash % palette.length]
}

export default function DetectPage() {
  const [tab, setTab] = useState('image')
  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-600 mb-1">Analyse visuelle</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Détecter des objets</h1>
        <p className="mt-2 text-slate-600 max-w-2xl">
          Importez une image, utilisez votre webcam ou extrayez du texte. VISIONA identifie les objets et affiche les résultats de manière claire.
        </p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t.id
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'image' && <ImageDetectPanel />}
      {tab === 'webcam' && <WebcamPanel />}
      {tab === 'ocr' && <OcrPanel />}
    </div>
  )
}

function ImageDetectPanel() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [conf, setConf] = useState(0.25)
  const inputRef = useRef(null)

  function onFile(f) {
    if (!f) return
    setFile(f)
    setResult(null)
    setError('')
    const url = URL.createObjectURL(f)
    setPreview(url)
  }

  function onDrop(e) {
    e.preventDefault()
    const f = e.dataTransfer.files?.[0]
    if (f) onFile(f)
  }

  async function runDetection() {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const data = await api.detectImage(file, { conf, annotate: true, sourceType: 'image' })
      setResult(data)
    } catch (err) {
      setError(err.message || 'Erreur lors de la détection.')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-4">
        <div className="card p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-semibold text-slate-900">Image à analyser</h2>
            {file && (
              <button onClick={reset} className="btn-ghost text-xs">Réinitialiser</button>
            )}
          </div>

          {!preview ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              className="border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 p-10 text-center hover:border-brand-400 hover:bg-brand-50/30 transition cursor-pointer"
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click() }}
            >
              <div className="mx-auto h-14 w-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 mb-4">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0 4 4m-4-4-4 4M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <p className="text-sm font-medium text-slate-800">Glissez-déposez une image ici</p>
              <p className="text-sm text-slate-500 mt-1">ou cliquez pour parcourir (JPEG, PNG, WebP)</p>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={result?.annotated_image || preview}
                alt="Aperçu"
                className="w-full h-auto max-h-[560px] object-contain bg-slate-950"
              />
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />

          <div className="mt-5 flex flex-col sm:flex-row gap-4 sm:items-end">
            <div className="flex-1">
              <label className="label">Seuil de confiance: <span className="text-brand-700 font-semibold">{Math.round(conf * 100)}%</span></label>
              <input
                type="range"
                min="0.05"
                max="0.95"
                step="0.05"
                value={conf}
                onChange={(e) => setConf(parseFloat(e.target.value))}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>Plus sensible</span>
                <span>Plus strict</span>
              </div>
            </div>
            <div className="flex gap-2">
              {!preview && (
                <button className="btn-secondary" onClick={() => inputRef.current?.click()}>Choisir une image</button>
              )}
              <button className="btn-primary min-w-[160px]" onClick={runDetection} disabled={!file || loading}>
                {loading ? (
                  <>
                    <Spinner /> Analyse...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8"/><path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                    Lancer la détection
                  </>
                )}
              </button>
            </div>
          </div>

          {error && <ErrorBox message={error} />}
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <ResultPanel result={result} loading={loading} />
      </div>
    </div>
  )
}

function WebcamPanel() {
  const videoRef = useRef(null)
  const overlayRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const inFlightRef = useRef(false)

  const [running, setRunning] = useState(false)
  const [detecting, setDetecting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [conf, setConf] = useState(0.35)
  const [fps, setFps] = useState(0)
  const lastTimeRef = useRef(null)

  async function startCamera() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setRunning(true)
    } catch (err) {
      setError("Impossible d'accéder à la caméra. Vérifiez les permissions du navigateur.")
    }
  }

  function stopCamera() {
    setDetecting(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setRunning(false)
    inFlightRef.current = false
  }

  function drawOverlay(detections, sourceW, sourceH) {
    const canvas = overlayRef.current
    const video = videoRef.current
    if (!canvas || !video) return
    const displayW = video.clientWidth
    const displayH = video.clientHeight
    canvas.width = displayW
    canvas.height = displayH
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, displayW, displayH)
    if (!detections || !detections.length) return

    const scaleX = displayW / sourceW
    const scaleY = displayH / sourceH

    detections.forEach((det) => {
      const x = det.x1 * scaleX
      const y = det.y1 * scaleY
      const w = (det.x2 - det.x1) * scaleX
      const h = (det.y2 - det.y1) * scaleY
      const color = colorForLabel(det.label)
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, w, h)
      const text = `${det.label} ${(det.confidence * 100).toFixed(0)}%`
      ctx.font = '600 14px Inter, sans-serif'
      const metrics = ctx.measureText(text)
      const pad = 6
      const th = 20
      const tx = x
      const ty = Math.max(0, y - th - 2)
      ctx.fillStyle = color
      ctx.fillRect(tx, ty, metrics.width + pad * 2, th)
      ctx.fillStyle = '#ffffff'
      ctx.fillText(text, tx + pad, ty + 14)
    })
  }

  async function captureAndDetect() {
    if (inFlightRef.current) return
    const video = videoRef.current
    if (!video || video.readyState < 2) return
    inFlightRef.current = true
    try {
      const canvas = document.createElement('canvas')
      const targetW = 960
      const scale = targetW / video.videoWidth
      canvas.width = targetW
      canvas.height = Math.round(video.videoHeight * scale)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
      if (!blob) return
      const data = await api.detectFrame(blob, { conf, annotate: false })
      setResult(data)
      drawOverlay(data.detections, data.image_width, data.image_height)

      const now = performance.now()
      if (lastTimeRef.current) {
        const delta = (now - lastTimeRef.current) / 1000
        if (delta > 0) setFps((prev) => prev * 0.7 + (1 / delta) * 0.3)
      }
      lastTimeRef.current = now
    } catch (err) {
      // don't spam errors during live loop; show once
      setError(err.message || 'Erreur pendant la détection.')
      setDetecting(false)
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    } finally {
      inFlightRef.current = false
    }
  }

  function startDetection() {
    if (!running) return
    setError('')
    setDetecting(true)
    lastTimeRef.current = null
    captureAndDetect()
    timerRef.current = setInterval(captureAndDetect, 900)
  }

  function stopDetection() {
    setDetecting(false)
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    const canvas = overlayRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Redraw overlay on resize
  useEffect(() => {
    function handleResize() {
      if (result) drawOverlay(result.detections, result.image_width, result.image_height)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  })

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-4">
        <div className="card p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-semibold text-slate-900">Caméra en direct</h2>
              <p className="text-xs text-slate-500 mt-0.5">Les frames sont analysées périodiquement par le backend.</p>
            </div>
            <div className="flex items-center gap-2">
              {running && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${detecting ? 'text-emerald-600' : 'text-slate-500'}`}>
                  <span className={`h-2 w-2 rounded-full ${detecting ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                  {detecting ? `Analyse active${fps > 0 ? ` · ${fps.toFixed(1)} img/s` : ''}` : 'Caméra active'}
                </span>
              )}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 aspect-video flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-contain" playsInline muted />
            <canvas ref={overlayRef} className="absolute inset-0 w-full h-full pointer-events-none" />
            {!running && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-900/80">
                <div className="h-14 w-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 mb-4">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M15 10l4.553-2.276A1 1 0 0 1 21 8.618v6.764a1 1 0 0 1-1.447.894L15 14v-4Z" stroke="currentColor" strokeWidth="1.8"/><rect x="3" y="6" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.8"/></svg>
                </div>
                <p className="text-white font-medium">Caméra inactive</p>
                <p className="text-sm text-slate-400 mt-1 max-w-sm">Autorisez l'accès à la caméra pour lancer la détection en direct.</p>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-4 sm:items-end">
            <div className="flex-1">
              <label className="label">Seuil de confiance: <span className="text-brand-700 font-semibold">{Math.round(conf * 100)}%</span></label>
              <input type="range" min="0.05" max="0.95" step="0.05" value={conf}
                onChange={(e) => setConf(parseFloat(e.target.value))} className="w-full accent-brand-600" />
            </div>
            <div className="flex flex-wrap gap-2">
              {!running ? (
                <button className="btn-primary" onClick={startCamera}>
                  Activer la caméra
                </button>
              ) : (
                <>
                  {!detecting ? (
                    <button className="btn-primary" onClick={startDetection}>Démarrer l'analyse</button>
                  ) : (
                    <button className="btn-secondary" onClick={stopDetection}>Pause</button>
                  )}
                  <button className="btn-ghost text-rose-600 hover:bg-rose-50" onClick={stopCamera}>Arrêter</button>
                </>
              )}
            </div>
          </div>

          {error && <ErrorBox message={error} />}
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <ResultPanel result={result} loading={detecting && !result} live />
      </div>
    </div>
  )
}

function OcrPanel() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  function onFile(f) {
    if (!f) return
    setFile(f)
    setResult(null)
    setError('')
    setPreview(URL.createObjectURL(f))
  }

  async function runOcr() {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const data = await api.ocr(file)
      setResult(data)
    } catch (err) {
      setError(err.message || "Erreur lors de l'OCR.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Image contenant du texte</h2>
        {!preview ? (
          <div
            className="border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 p-10 text-center hover:border-brand-400 transition cursor-pointer"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]) }}
          >
            <p className="text-sm font-medium text-slate-800">Déposez une image ou cliquez pour parcourir</p>
            <p className="text-sm text-slate-500 mt-1">Étiquettes, panneaux, captures, documents...</p>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
            <img src={preview} alt="Aperçu OCR" className="w-full max-h-[420px] object-contain bg-slate-950" />
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <div className="mt-4 flex gap-2">
          <button className="btn-secondary" onClick={() => inputRef.current?.click()}>{file ? 'Changer l\'image' : 'Choisir une image'}</button>
          <button className="btn-primary" onClick={runOcr} disabled={!file || loading}>
            {loading ? <><Spinner /> Extraction...</> : 'Extraire le texte'}
          </button>
        </div>
        {error && <ErrorBox message={error} />}
        <p className="mt-4 text-xs text-slate-500">
          Note : l'OCR nécessite Tesseract installé sur la machine (backend). Sinon, le service retournera un message explicite.
        </p>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Texte extrait</h2>
        {!result ? (
          <div className="text-sm text-slate-500 py-10 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50">
            Le texte extrait apparaîtra ici.
          </div>
        ) : result.available === false ? (
          <div className="space-y-3">
            <ErrorBox message={result.error || "OCR indisponible."} />
            {result.detail && <p className="text-xs text-slate-500">{result.detail}</p>}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              {result.average_confidence != null && (
                <span className="badge bg-emerald-50 text-emerald-700">Confiance moy. {result.average_confidence}%</span>
              )}
              <span className="badge bg-slate-100 text-slate-600">{(result.text || '').length} caractères</span>
            </div>
            <textarea
              className="input min-h-[260px] font-mono text-[13px] leading-relaxed"
              value={result.text || ''}
              readOnly
            />
            {result.warning && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{result.warning}</p>}
            <button
              className="btn-secondary"
              onClick={() => navigator.clipboard?.writeText(result.text || '')}
            >
              Copier le texte
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function ResultPanel({ result, loading, live = false }) {
  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3 text-slate-600">
          <Spinner />
          <span className="text-sm">Analyse en cours...</span>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="card p-6">
        <h3 className="font-semibold text-slate-900 mb-2">Résultats</h3>
        <p className="text-sm text-slate-500">
          {live ? "Lancez l'analyse pour voir les objets détectés en direct." : "Lancez une détection pour afficher les objets identifiés, les confidences et les descriptions."}
        </p>
        <div className="mt-5 space-y-3">
          {['Détection multi-objets', 'Niveau de confiance', 'Description automatique'].map((t) => (
            <div key={t} className="flex items-center gap-3 text-sm text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
              {t}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-semibold text-slate-900">Résultats</h3>
            <p className="text-xs text-slate-500 mt-0.5">Analyse #{result.analysis_id} · {result.model_name}</p>
          </div>
          <span className="badge bg-brand-50 text-brand-700">{result.total_objects} objet(s)</span>
        </div>

        <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 mb-4">
          {result.summary}
        </p>

        {result.counts && Object.keys(result.counts).length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">Comptage</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(result.counts).map(([label, count]) => (
                <span key={label} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: colorForLabel(label) }} />
                  <span className="text-slate-700">{label}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 max-h-[520px] overflow-auto pr-1">
          {result.detections.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">Aucun objet détecté. Essayez de baisser le seuil de confiance.</p>
          ) : (
            result.detections.map((det, idx) => (
              <div key={det.id || idx} className="border border-slate-200 rounded-xl p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: colorForLabel(det.label) }} />
                    <span className="font-medium text-slate-900 capitalize truncate">{det.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{formatPct(det.confidence)}</span>
                </div>
                <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${det.confidence * 100}%`, backgroundColor: colorForLabel(det.label) }} />
                </div>
                {det.description && (
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{det.description}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V3a10 10 0 00-10 10h1z" />
    </svg>
  )
}

function ErrorBox({ message }) {
  return (
    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  )
}
