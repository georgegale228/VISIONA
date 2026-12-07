"""
Rule-based description service for detected objects.
Provides general, safe descriptions. It clearly separates general info
from what is visually observed (handled at API layer).
"""

from typing import Optional

# Knowledge base: common COCO / everyday objects (French)
_KB: dict[str, dict[str, str]] = {
    "person": {
        "name": "Personne",
        "category": "Être humain",
        "description": "Un être humain détecté dans l'image.",
        "usage": "La détection de personnes peut servir au comptage, à la sécurité ou à l'analyse de scènes.",
    },
    "bicycle": {
        "name": "Vélo",
        "category": "Véhicule",
        "description": "Un véhicule à deux roues propulsé par la force humaine.",
        "usage": "Utilisé pour le transport, le sport ou les loisirs.",
    },
    "car": {
        "name": "Voiture",
        "category": "Véhicule",
        "description": "Un véhicule motorisé à quatre roues destiné au transport de personnes.",
        "usage": "Transport personnel ou professionnel.",
    },
    "motorcycle": {
        "name": "Moto",
        "category": "Véhicule",
        "description": "Un véhicule motorisé à deux roues.",
        "usage": "Transport rapide de personnes ou de petits biens.",
    },
    "bus": {
        "name": "Bus",
        "category": "Véhicule",
        "description": "Un grand véhicule de transport collectif.",
        "usage": "Transport en commun de passagers.",
    },
    "truck": {
        "name": "Camion",
        "category": "Véhicule",
        "description": "Un véhicule motorisé conçu pour transporter des marchandises.",
        "usage": "Logistique et transport de marchandises.",
    },
    "bottle": {
        "name": "Bouteille",
        "category": "Contenant",
        "description": "Un récipient généralement cylindrique utilisé pour contenir des liquides.",
        "usage": "Stockage et transport de boissons ou d'autres liquides.",
    },
    "cup": {
        "name": "Tasse",
        "category": "Contenant",
        "description": "Un petit récipient utilisé pour boire.",
        "usage": "Boire des boissons chaudes ou froides.",
    },
    "chair": {
        "name": "Chaise",
        "category": "Mobilier",
        "description": "Un meuble conçu pour s'asseoir, généralement pour une personne.",
        "usage": "S'asseoir pour travailler, manger ou se reposer.",
    },
    "couch": {
        "name": "Canapé",
        "category": "Mobilier",
        "description": "Un siège rembourré pouvant accueillir plusieurs personnes.",
        "usage": "S'asseoir ou se reposer dans un espace de vie.",
    },
    "potted plant": {
        "name": "Plante en pot",
        "category": "Plante/Décoration",
        "description": "Une plante cultivée dans un pot.",
        "usage": "Décoration, amélioration de l'air intérieur ou jardinage.",
    },
    "bed": {
        "name": "Lit",
        "category": "Mobilier",
        "description": "Un meuble conçu pour dormir ou se reposer.",
        "usage": "Sommeil et repos.",
    },
    "dining table": {
        "name": "Table",
        "category": "Mobilier",
        "description": "Un meuble avec une surface plane supportée par des pieds.",
        "usage": "Manger, travailler ou poser des objets.",
    },
    "tv": {
        "name": "Télévision",
        "category": "Électronique",
        "description": "Un appareil électronique qui affiche des images et du son.",
        "usage": "Divertissement, information et affichage de contenu.",
    },
    "laptop": {
        "name": "Ordinateur portable",
        "category": "Électronique",
        "description": "Un ordinateur compact et transportable intégrant écran, clavier et batterie.",
        "usage": "Travail, communication, études et divertissement.",
    },
    "mouse": {
        "name": "Souris",
        "category": "Électronique",
        "description": "Un périphérique de pointage pour ordinateur.",
        "usage": "Contrôler le curseur et interagir avec un ordinateur.",
    },
    "remote": {
        "name": "Télécommande",
        "category": "Électronique",
        "description": "Un appareil permettant de contrôler un dispositif à distance.",
        "usage": "Contrôler un téléviseur ou un autre appareil électronique.",
    },
    "keyboard": {
        "name": "Clavier",
        "category": "Électronique",
        "description": "Un périphérique d'entrée composé de touches pour saisir du texte et des commandes.",
        "usage": "Saisie de texte et contrôle d'un ordinateur.",
    },
    "cell phone": {
        "name": "Téléphone portable",
        "category": "Électronique",
        "description": "Un appareil électronique portable de communication.",
        "usage": "Appels, messagerie, internet et applications diverses.",
    },
    "microwave": {
        "name": "Micro-ondes",
        "category": "Électroménager",
        "description": "Un appareil électroménager qui chauffe les aliments par micro-ondes.",
        "usage": "Chauffer ou décongeler des aliments.",
    },
    "oven": {
        "name": "Four",
        "category": "Électroménager",
        "description": "Un appareil utilisé pour cuire les aliments.",
        "usage": "Cuisson et chauffage des aliments.",
    },
    "refrigerator": {
        "name": "Réfrigérateur",
        "category": "Électroménager",
        "description": "Un appareil qui conserve les aliments au froid.",
        "usage": "Conservation des aliments et boissons.",
    },
    "book": {
        "name": "Livre",
        "category": "Objet culturel",
        "description": "Un ensemble de pages imprimées ou écrites reliées ensemble.",
        "usage": "Lecture, apprentissage et documentation.",
    },
    "clock": {
        "name": "Horloge",
        "category": "Objet",
        "description": "Un dispositif qui indique l'heure.",
        "usage": "Consulter l'heure.",
    },
    "scissors": {
        "name": "Ciseaux",
        "category": "Outil",
        "description": "Un outil à deux lames servant à couper.",
        "usage": "Découper du papier, du tissu ou d'autres matériaux fins.",
    },
    "backpack": {
        "name": "Sac à dos",
        "category": "Accessoire",
        "description": "Un sac porté sur le dos à l'aide de bretelles.",
        "usage": "Transporter des affaires personnelles.",
    },
    "handbag": {
        "name": "Sac à main",
        "category": "Accessoire",
        "description": "Un sac porté à la main ou à l'épaule.",
        "usage": "Transporter des effets personnels.",
    },
    "umbrella": {
        "name": "Parapluie",
        "category": "Accessoire",
        "description": "Un objet portable utilisé pour se protéger de la pluie ou du soleil.",
        "usage": "Protection contre la pluie ou le soleil.",
    },
    "banana": {"name": "Banane", "category": "Aliment", "description": "Un fruit allongé à peau jaune lorsqu'il est mûr.", "usage": "Alimentation."},
    "apple": {"name": "Pomme", "category": "Aliment", "description": "Un fruit rond, généralement rouge, vert ou jaune.", "usage": "Alimentation."},
    "orange": {"name": "Orange", "category": "Aliment", "description": "Un agrume de couleur orange riche en vitamine C.", "usage": "Alimentation."},
}


def describe_label(label: str, confidence: Optional[float] = None) -> str:
    """Return a human-readable description for a detected label."""
    key = label.lower().strip()
    info = _KB.get(key)
    conf_txt = ""
    if confidence is not None:
        conf_txt = f" (confiance {confidence*100:.1f}%)"

    if info:
        return (
            f"{info['name']}{conf_txt} — {info['description']} "
            f"Catégorie : {info['category']}. Usage courant : {info['usage']}"
        )

    # Fallback generic
    nice = label.replace("_", " ")
    return (
        f"{nice}{conf_txt} — Objet détecté par le modèle de vision. "
        f"Aucune fiche descriptive détaillée n'est encore disponible pour cette catégorie."
    )


def describe_label_short(label: str) -> str:
    key = label.lower().strip()
    info = _KB.get(key)
    if info:
        return info["description"]
    return "Objet détecté par le modèle de vision."


def get_info(label: str) -> dict:
    key = label.lower().strip()
    info = _KB.get(key)
    if info:
        return {"label": label, **info}
    return {
        "label": label,
        "name": label.replace("_", " ").title(),
        "category": "Non catégorisé",
        "description": "Aucune fiche descriptive détaillée n'est encore disponible pour cette catégorie.",
        "usage": "Inconnu",
    }
