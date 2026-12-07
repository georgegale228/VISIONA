# VISIONA — Guide de démarrage (MVP)

Ce guide permet de lancer la version MVP de VISIONA (backend FastAPI + frontend React).

## Prérequis

- Python 3.10+ (recommandé 3.11)
- Node.js 18+ (recommandé 20)
- (Optionnel) Tesseract OCR pour le module OCR
  - Ubuntu/Debian: `sudo apt-get install tesseract-ocr tesseract-ocr-fra`
  - macOS: `brew install tesseract tesseract-lang`

## 1) Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Lancer l'API (depuis le dossier backend)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API disponible sur: http://localhost:8000  
Documentation Swagger: http://localhost:8000/docs

> Au premier lancement de la détection, le modèle YOLO (`yolov8n.pt`) sera téléchargé automatiquement par Ultralytics.

## 2) Frontend

Dans un autre terminal:

```bash
cd frontend
npm install
npm run dev
```

Application disponible sur: http://localhost:5173

Le proxy Vite redirige `/api` et `/uploads` vers le backend (`http://localhost:8000`).

## 3) Lancer avec Docker (optionnel)

À la racine du projet:

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000

## 4) Tests backend

```bash
cd backend
source .venv/bin/activate
PYTHONPATH=. pytest -q
```

## Structure livrée (MVP)

- Détection d'objets sur image (upload)
- Détection en quasi temps réel via webcam (frames envoyées à l'API)
- Boîtes englobantes, labels, confiance, comptage
- Descriptions automatiques (base de connaissances)
- Historique des analyses (SQLite)
- Statistiques
- OCR (si Tesseract est installé)
- Gestion des catégories personnalisées (base CRUD, préparation à l'entraînement)

## Notes

- La base SQLite est créée automatiquement dans `storage/visiona.db`.
- Les images uploadées sont stockées dans `storage/uploads/`.
- Pour la production, configurez `DATABASE_URL` vers PostgreSQL et définissez un `SECRET_KEY` fort.
