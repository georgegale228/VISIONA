# Déploiement gratuit (VISIONA)

## Option A — La plus simple (1 seul service, full stack)
### Hugging Face Spaces (Docker) — gratuit
Idéal pour la démo YOLO.

1. Crée un Space sur https://huggingface.co/spaces (SDK: **Docker**)
2. Pousse ce repo dans le Space (ou connecte GitHub)
3. Le `Dockerfile` à la racine build le frontend + lance le backend sur le port `7860`

Résultat : une seule URL pour l'app complète.

> Note: le disque peut être éphémère sur les tiers gratuits. Pour persistance, utilise une DB externe (Neon) et un stockage objet.

## Option B — Frontend + Backend séparés (gratuit)

### Frontend (Vercel)
- Importer le repo GitHub dans Vercel
- Root directory: `frontend`
- Build command: `npm run build`
- Output: `dist`
- Variable d'env: `VITE_API_URL=https://<ton-backend>`

### Backend (Render / Koyeb / HF Space)
- Déployer le dossier `backend` (Dockerfile fourni)
- Variables d'env:
  - `FRONTEND_URL=https://<ton-frontend-vercel>`
  - `DATABASE_URL=...` (SQLite par défaut, ou Neon Postgres)
  - `SECRET_KEY=...`

## Option C — Docker local
```bash
cp .env.example .env
docker compose up --build
```
