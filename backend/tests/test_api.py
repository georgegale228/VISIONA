import os
import sys

# Ensure backend is on path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    r = client.get("/")
    assert r.status_code == 200
    data = r.json()
    assert data["name"] == "VISIONA"


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert "model" in data


def test_knowledge_list():
    r = client.get("/api/knowledge")
    assert r.status_code == 200
    data = r.json()
    assert data["count"] > 0


def test_knowledge_label():
    r = client.get("/api/knowledge/laptop")
    assert r.status_code == 200
    data = r.json()
    assert data["label"] == "laptop"
    assert "description" in data
