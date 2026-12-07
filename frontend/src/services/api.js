const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Accept': 'application/json' }),
      ...(options.headers || {}),
    },
    ...options,
  });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const message = (data && data.detail) || (typeof data === 'string' ? data : 'Erreur serveur');
    throw new Error(message);
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),

  detectImage: (file, { conf, annotate = true, sourceType = 'image' } = {}) => {
    const form = new FormData();
    form.append('file', file);
    const params = new URLSearchParams();
    if (conf !== undefined && conf !== null && conf !== '') params.set('conf', conf);
    params.set('annotate', annotate ? 'true' : 'false');
    params.set('source_type', sourceType);
    return request(`/api/detect/image?${params.toString()}`, { method: 'POST', body: form });
  },

  detectFrame: (blob, { conf, annotate = false } = {}) => {
    const form = new FormData();
    form.append('file', blob, 'frame.jpg');
    const params = new URLSearchParams();
    if (conf !== undefined && conf !== null && conf !== '') params.set('conf', conf);
    params.set('annotate', annotate ? 'true' : 'false');
    return request(`/api/detect/frame?${params.toString()}`, { method: 'POST', body: form });
  },

  history: (params = {}) => {
    const q = new URLSearchParams();
    if (params.label) q.set('label', params.label);
    if (params.source_type) q.set('source_type', params.source_type);
    if (params.limit) q.set('limit', params.limit);
    const suffix = q.toString() ? `?${q.toString()}` : '';
    return request(`/api/history${suffix}`);
  },

  getAnalysis: (id) => request(`/api/history/${id}`),

  deleteAnalysis: (id) => request(`/api/history/${id}`, { method: 'DELETE' }),

  clearHistory: () => request('/api/history', { method: 'DELETE' }),

  stats: () => request('/api/stats'),

  ocr: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/api/ocr', { method: 'POST', body: form });
  },

  knowledge: (label) => request(`/api/knowledge/${encodeURIComponent(label)}`),
  knowledgeList: () => request('/api/knowledge'),

  categories: () => request('/api/categories'),
  createCategory: (payload) => request('/api/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }),
  deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),
};

export default api;
