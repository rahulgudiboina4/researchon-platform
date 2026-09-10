from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import sqlite3
import os

router = APIRouter()

class ProposalCheckRequest(BaseModel):
    title: str
    abstract: str
    keywords: Optional[List[str]] = []

# ---------------------------------------------------------------------------
# Sentence-BERT model — loaded once at startup (with graceful TF-IDF fallback)
# ---------------------------------------------------------------------------
_sbert_model = None

def _get_sbert():
    """Lazy-load the Sentence-BERT model; return None if not installed."""
    global _sbert_model
    if _sbert_model is not None:
        return _sbert_model
    try:
        from sentence_transformers import SentenceTransformer
        _sbert_model = SentenceTransformer("paraphrase-MiniLM-L6-v2")
        print("✓ Sentence-BERT model loaded.")
        return _sbert_model
    except Exception as e:
        print(f"⚠ sentence-transformers not available, falling back to TF-IDF: {e}")
        return None


def _tfidf_similarity(input_text: str, corpus: list) -> list:
    """Pure TF-IDF cosine similarity fallback."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    vectorizer = TfidfVectorizer(stop_words='english')
    full_corpus = [input_text] + corpus
    try:
        matrix = vectorizer.fit_transform(full_corpus)
        sims = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
        return sims.tolist()
    except Exception:
        return [0.0] * len(corpus)


def _sbert_similarity(model, input_text: str, corpus: list) -> list:
    """Compute cosine similarity using Sentence-BERT embeddings."""
    import numpy as np
    all_texts = [input_text] + corpus
    embeddings = model.encode(all_texts, convert_to_numpy=True, show_progress_bar=False)
    input_emb = embeddings[0:1]
    rest_emb = embeddings[1:]
    input_norm = input_emb / (np.linalg.norm(input_emb, axis=1, keepdims=True) + 1e-10)
    rest_norm = rest_emb / (np.linalg.norm(rest_emb, axis=1, keepdims=True) + 1e-10)
    dot = input_norm @ rest_norm.T
    return dot.flatten().tolist()


# ---------------------------------------------------------------------------
# Fetch live project pool from SQLite
# ---------------------------------------------------------------------------
DATABASE_FILE = os.path.join(os.path.dirname(__file__), "..", "..", "researchon.db")

def _fetch_db_projects(exclude_title: str) -> list:
    """Read all projects from the SQLite database as comparison candidates."""
    candidates = []
    try:
        conn = sqlite3.connect(DATABASE_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT title, description FROM projects")
        for row in cursor.fetchall():
            if row["title"].strip().lower() == exclude_title.strip().lower():
                continue
            candidates.append({
                "title": row["title"],
                "abstract": row["description"] or "",
                "keywords": []
            })
        conn.close()
    except Exception as e:
        print(f"DB fetch for similarity check failed: {e}")
    return candidates


# Static reference proposals (benchmark scientific papers)
BENCHMARK_PROPOSALS = [
    {
        "title": "Deep Learning based Lung Cancer Detection using CNN on CT Images",
        "abstract": "This research proposes a Convolutional Neural Network (CNN) architecture for early-stage lung cancer classification using chest CT scans. The system preprocesses images and extracts nodules to classify them as malignant or benign with high accuracy.",
        "keywords": ["lung cancer", "deep learning", "CNN", "CT scan", "medical imaging"]
    },
    {
        "title": "A Secure Healthcare Monitoring System using IoT and BlockChain Technology",
        "abstract": "We present a decentralized healthcare monitoring platform that records real-time patient vitals via wearable IoT sensors. The data is securely stored on an Ethereum private blockchain, using smart contracts to manage access permissions.",
        "keywords": ["IoT", "blockchain", "smart contract", "healthcare", "ethereum"]
    },
    {
        "title": "Sentiment Analysis on Twitter Data using Bidirectional Encoder Representations (BERT)",
        "abstract": "This project applies Google's BERT model to analyze public sentiment on social media. The model is fine-tuned on Twitter datasets to categorize tweets into positive, negative, or neutral sentiment, outperforming traditional LSTM networks.",
        "keywords": ["sentiment analysis", "BERT", "NLP", "transformers", "twitter"]
    },
    {
        "title": "Generative Adversarial Networks (GANs) for High Resolution Image Synthesis",
        "abstract": "We explore deep generative models focusing on StyleGAN architectures to synthesize high-resolution photorealistic images.",
        "keywords": ["GAN", "deep learning", "generative models", "computer vision"]
    },
    {
        "title": "Predictive Analytics in Agriculture using IoT Sensors and Random Forest Regressor",
        "abstract": "A smart agriculture project proposing soil moisture, humidity, and temperature monitoring using LoRaWAN IoT nodes. A Random Forest model predicts optimal crop yields.",
        "keywords": ["IoT", "agriculture", "machine learning", "random forest"]
    },
    {
        "title": "Decentralized Finance (DeFi) Security: Vulnerability Detection in Ethereum Smart Contracts",
        "abstract": "This research analyzes reentrancy and integer overflow bugs in Solidity smart contracts using static analysis and symbolic execution.",
        "keywords": ["blockchain", "ethereum", "smart contracts", "DeFi", "security"]
    }
]


@router.post("/check-similarity")
def check_similarity(request: ProposalCheckRequest):
    if not request.title.strip() or not request.abstract.strip():
        raise HTTPException(status_code=400, detail="Title and Abstract cannot be empty")

    # Build comparison pool: live DB projects + benchmark proposals
    comparison_pool = _fetch_db_projects(request.title)
    comparison_pool.extend(BENCHMARK_PROPOSALS)

    if not comparison_pool:
        return {
            "similarity": 0.0,
            "noveltyScore": 1.0,
            "topMatches": [],
            "recommendation": "Excellent novelty. No existing projects found in database.",
            "engine": "none"
        }

    # Build text representations
    input_text = f"{request.title}. {request.abstract}. {' '.join(request.keywords or [])}"
    corpus = [
        f"{p['title']}. {p.get('abstract', '')}. {' '.join(p.get('keywords', []))}"
        for p in comparison_pool
    ]

    # Compute similarity — prefer Sentence-BERT, fall back to TF-IDF
    model = _get_sbert()
    engine = "Sentence-BERT (paraphrase-MiniLM-L6-v2)"
    if model is not None:
        try:
            similarities = _sbert_similarity(model, input_text, corpus)
        except Exception as e:
            print(f"SBERT inference failed: {e}")
            similarities = _tfidf_similarity(input_text, corpus)
            engine = "TF-IDF (fallback)"
    else:
        similarities = _tfidf_similarity(input_text, corpus)
        engine = "TF-IDF (sentence-transformers not installed)"

    # Build and sort match results
    matches = []
    max_sim = 0.0
    for idx, sim in enumerate(similarities):
        sim_pct = float(sim)
        if sim_pct > max_sim:
            max_sim = sim_pct
        matches.append({
            "title": comparison_pool[idx]["title"],
            "similarity": round(sim_pct * 100, 2),
            "abstract": comparison_pool[idx].get("abstract", ""),
            "keywords": comparison_pool[idx].get("keywords", [])
        })

    matches = sorted(matches, key=lambda x: x["similarity"], reverse=True)
    novelty_score = max(0.0, round(1.0 - max_sim, 2))

    # Recommendation using 0.75 threshold from proposal specification
    if max_sim >= 0.75:
        recommendation = (
            f"HIGH SIMILARITY DETECTED ({round(max_sim * 100, 1)}% match with '{matches[0]['title']}'). "
            "Your proposal is being flagged for review. To increase novelty, consider incorporating a novel "
            "hybrid model (e.g., adding self-attention mechanism or transformer layers) or applying the solution "
            "to a completely different, unaddressed domain or dataset."
        )
    elif max_sim >= 0.40:
        recommendation = (
            f"MODERATE SIMILARITY ({round(max_sim * 100, 1)}% match). "
            "The topic overlaps with existing work. Consider focusing on a specific research gap such as "
            "improving edge computing resource footprints, adding differential privacy constraints, or "
            "optimizing hyper-parameters with evolutionary algorithms."
        )
    else:
        recommendation = (
            "EXCELLENT NOVELTY score detected! The proposal shows minimal overlap with existing university archives. "
            "Ensure the research gap is well-defined and datasets are readily available for your methodology."
        )

    return {
        "similarity": round(max_sim * 100, 2),
        "noveltyScore": novelty_score,
        "topMatches": matches[:3],
        "recommendation": recommendation,
        "engine": engine
    }

