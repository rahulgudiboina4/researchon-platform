from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

router = APIRouter()

class ProposalCheckRequest(BaseModel):
    title: str
    abstract: str
    keywords: Optional[List[str]] = []

# Mock database of existing proposals in university records
EXISTING_PROPOSALS = [
    {
        "id": "ref-1",
        "title": "Deep Learning based Lung Cancer Detection using CNN on CT Images",
        "abstract": "This research proposes a Convolutional Neural Network (CNN) architecture for early-stage lung cancer classification using chest CT scans. The system preprocesses images and extracts nodules to classify them as malignant or benign with high accuracy.",
        "keywords": ["lung cancer", "deep learning", "CNN", "CT scan", "medical imaging"]
    },
    {
        "id": "ref-2",
        "title": "A Secure Healthcare Monitoring System using IoT and BlockChain Technology",
        "abstract": "We present a decentralized healthcare monitoring platform that records real-time patient vitals via wearable IoT sensors. The data is securely stored on an Ethereum private blockchain, using smart contracts to manage access permissions.",
        "keywords": ["IoT", "blockchain", "smart contract", "healthcare", "ethereum"]
    },
    {
        "id": "ref-3",
        "title": "Sentiment Analysis on Twitter Data using Bidirectional Encoder Representations (BERT)",
        "abstract": "This project applies Google's BERT model to analyze public sentiment on social media. The model is fine-tuned on Twitter datasets to categorize tweets into positive, negative, or neutral sentiment, outperforming traditional LSTM networks.",
        "keywords": ["sentiment analysis", "BERT", "NLP", "transformers", "twitter"]
    },
    {
        "id": "ref-4",
        "title": "Generative Adversarial Networks (GANs) for High Resolution Image Synthesis",
        "abstract": "We explore deep generative models, focusing on StyleGAN architectures to synthesize high-resolution photorealistic images. The study introduces adaptive discriminator augmentation to stabilize training under limited dataset conditions.",
        "keywords": ["GAN", "deep learning", "generative models", "computer vision", "stylegan"]
    },
    {
        "id": "ref-5",
        "title": "Predictive Analytics in Agriculture using IoT Sensors and Random Forest Regressor",
        "abstract": "A smart agriculture project proposing soil moisture, humidity, and temperature monitoring using LoRaWAN IoT nodes. A Random Forest model predicts optimal crop yields and water requirements based on environmental trends.",
        "keywords": ["IoT", "agriculture", "machine learning", "random forest", "crop prediction"]
    },
    {
        "id": "ref-6",
        "title": "Decentralized Finance (DeFi) Security: Vulnerability Detection in Ethereum Smart Contracts",
        "abstract": "This research analyzes reentrancy and integer overflow bugs in Solidity smart contracts. By combining static analysis with symbolic execution, the framework identifies potential exploits in DeFi lending protocols.",
        "keywords": ["blockchain", "ethereum", "smart contracts", "DeFi", "security", "solidity"]
    }
]

import requests

@router.post("/check-similarity")
def check_similarity(request: ProposalCheckRequest):
    if not request.title.strip() or not request.abstract.strip():
        raise HTTPException(status_code=400, detail="Title and Abstract cannot be empty")

    comparison_pool = []

    # Attempt to fetch live projects from the Spring Boot/Mock database
    try:
        response = requests.get("http://127.0.0.1:8080/api/projects", timeout=2)
        if response.status_code == 200:
            db_projects = response.json()
            for p in db_projects:
                # Exclude the current proposal being checked itself
                if p.get("title", "").strip().lower() == request.title.strip().lower():
                    continue
                comparison_pool.append({
                    "title": p.get("title", ""),
                    "abstract": p.get("description", "") or "",
                    "keywords": []
                })
    except Exception as e:
        # Fallback to console debug if database service is starting
        print("Live database fetch bypassed. Processing static references:", e)

    # Merge database records with benchmark scientific papers
    comparison_pool.extend(EXISTING_PROPOSALS)

    # Construct corpus: input is first, followed by existing papers
    input_text = f"{request.title}. {request.abstract}. Keywords: {' '.join(request.keywords or [])}"
    corpus = [input_text]
    for p in comparison_pool:
        corpus.append(f"{p['title']}. {p['abstract']}. Keywords: {' '.join(p.get('keywords', []))}")

    # Vectorize corpus using TF-IDF
    vectorizer = TfidfVectorizer(stop_words='english')
    try:
        tfidf_matrix = vectorizer.fit_transform(corpus)
    except Exception as e:
        # Fallback if vocabulary is completely empty or error occurs
        return {
            "similarity": 0.0,
            "noveltyScore": 1.0,
            "matches": [],
            "recommendation": "Excellent novelty. No matching projects found in database."
        }

    # Calculate cosine similarity of input (index 0) with all other documents (index 1 to N)
    similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

    matches = []
    max_sim = 0.0
    for idx, sim in enumerate(similarities):
        sim_percentage = float(sim)
        if sim_percentage > max_sim:
            max_sim = sim_percentage
            
        matches.append({
            "title": comparison_pool[idx]["title"],
            "similarity": round(sim_percentage * 100, 2),
            "abstract": comparison_pool[idx]["abstract"],
            "keywords": comparison_pool[idx].get("keywords", [])
        })

    # Sort matches by similarity descending
    matches = sorted(matches, key=lambda x: x["similarity"], reverse=True)

    novelty_score = max(0.0, 1.0 - max_sim)
    
    # Generate recommendations
    if max_sim > 0.70:
        recommendation = (
            f"HIGH SIMILARITY ({round(max_sim*100, 1)}% matching with '{matches[0]['title']}'). "
            "To increase novelty, we recommend pivoting the research methodology. For example, "
            "incorporate a novel hybrid model (e.g., adding self-attention mechanism, transformer layers) "
            "or apply the solution to a completely different, unaddressed domain/dataset."
        )
    elif max_sim > 0.40:
        recommendation = (
            f"MODERATE SIMILARITY ({round(max_sim*100, 1)}% match). "
            "The topic overlaps with existing work. Consider focusing on a specific research gap such as "
            "improving edge computing resource footprints, adding differential privacy constraints, or "
            "optimizing hyper-parameters with evolutionary algorithms."
        )
    else:
        recommendation = (
            "EXCELLENT NOVELTY score detected! The proposal shows minimal overlap with existing university archives. "
            "Ensure the research gap is well-defined and datasets are readily available."
        )

    return {
        "similarity": round(max_sim * 100, 2),
        "noveltyScore": round(novelty_score, 2),
        "topMatches": matches[:3],
        "recommendation": recommendation
    }
