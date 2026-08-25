from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import random

router = APIRouter()

class PredictorRequest(BaseModel):
    title: str
    abstract: str
    reference_count: int
    experiment_count: int
    has_results: bool
    paper_length_words: int

class JournalRecommendRequest(BaseModel):
    abstract: str
    keywords: List[str]
    domain: Optional[str] = "Computer Science"

@router.post("/predict")
def predict_publication_readiness(request: PredictorRequest):
    # Establish a transparent scientific heuristic (mimicking an ML decision tree)
    score = 35.0 # Base score

    weak_sections = []
    missing_experiments = []
    suggestions = []

    # 1. Reference Analysis (Weighted)
    if request.reference_count < 10:
        score += request.reference_count * 1.0
        weak_sections.append("References & Citations")
        suggestions.append("Increase reference count. Top-tier journals expect 20+ relevant literature citations.")
    elif request.reference_count < 20:
        score += 15.0 + (request.reference_count - 10) * 0.5
        suggestions.append("Add more recent references from 2024-2026 to prove topic currency.")
    else:
        score += 25.0 # Max citation credit

    # 2. Experimental Verification
    if request.experiment_count == 0:
        weak_sections.append("Methodology & Experimental Results")
        missing_experiments.append("Ablation study (testing individual component impacts)")
        missing_experiments.append("Comparative benchmarking against standard state-of-the-art baselines")
        suggestions.append("Include at least 2 structured experiments verifying model accuracy or throughput.")
    elif request.experiment_count < 3:
        score += request.experiment_count * 10.0
        missing_experiments.append("Statistical significance tests (e.g., p-value, t-test)")
        suggestions.append("Consider adding standard deviations and statistical error bars to comparison charts.")
    else:
        score += 30.0 # Max experiment credit

    # 3. Results Verification
    if request.has_results:
        score += 15.0
    else:
        weak_sections.append("Discussion & Findings")
        suggestions.append("Ensure the paper presents graphical plots, tables, or numeric outputs of results.")

    # 4. Length Analysis
    if request.paper_length_words < 3000:
        score -= 10.0
        weak_sections.append("Paper Structure Length")
        suggestions.append("Paper is too short (under 3000 words). Expand introduction, literature, and methodology details.")
    elif request.paper_length_words > 8000:
        score -= 5.0
        suggestions.append("Paper exceeds 8000 words. Consider condensing discussions to stay within standard 8-page templates.")
    else:
        score += 10.0 # Ideal length credit

    # Clamp final acceptance probability percentage
    acceptance_prob = max(12.0, min(97.5, score))

    return {
        "title": request.title,
        "publicationScore": round(acceptance_prob, 1),
        "weakSections": list(set(weak_sections)),
        "missingExperiments": missing_experiments,
        "suggestions": suggestions
    }

@router.post("/recommend-journals")
def recommend_journals(request: JournalRecommendRequest):
    # Specialized pool of journals and conferences
    all_recommendations = [
        {
            "name": "IEEE Transactions on Pattern Analysis and Machine Intelligence (TPAMI)",
            "type": "IEEE Journal",
            "impactFactor": "24.3",
            "quartile": "Q1",
            "acceptanceProbability": "12%",
            "submissionLink": "https://ieee-tpami-submission.org",
            "matchingKeywords": ["cnn", "deep learning", "image", "gan", "vision", "segmentation"]
        },
        {
            "name": "IEEE Internet of Things Journal (IoT-J)",
            "type": "IEEE Journal",
            "impactFactor": "10.6",
            "quartile": "Q1",
            "acceptanceProbability": "22%",
            "submissionLink": "https://ieee-iotj.org/submit",
            "matchingKeywords": ["iot", "sensors", "wireless", "lora", "smart agriculture", "edge computing"]
        },
        {
            "name": "IEEE Transactions on Software Engineering (TSE)",
            "type": "IEEE Journal",
            "impactFactor": "9.6",
            "quartile": "Q1",
            "acceptanceProbability": "15%",
            "submissionLink": "https://ieee-tse.org",
            "matchingKeywords": ["software engineering", "refactoring", "agile", "testing", "architecture"]
        },
        {
            "name": "IEEE Access",
            "type": "IEEE Open-Access Journal",
            "impactFactor": "3.9",
            "quartile": "Q2",
            "acceptanceProbability": "45%",
            "submissionLink": "https://ieeeaccess.ieee.org",
            "matchingKeywords": ["general", "ml", "database", "analytics", "security"]
        },
        {
            "name": "Information Sciences (Elsevier)",
            "type": "Scopus Journal",
            "impactFactor": "8.1",
            "quartile": "Q1",
            "acceptanceProbability": "18%",
            "submissionLink": "https://www.editorialmanager.com/infsci",
            "matchingKeywords": ["nlp", "sentiment", "bert", "blockchain", "ethereum", "data science"]
        },
        {
            "name": "IEEE International Conference on Computer Vision (ICCV)",
            "type": "IEEE Conference",
            "impactFactor": "N/A (H5-Index: 178)",
            "quartile": "Tier-1",
            "acceptanceProbability": "21%",
            "submissionLink": "https://iccv2026.thecvf.com",
            "matchingKeywords": ["cnn", "gan", "image", "vision", "detection"]
        },
        {
            "name": "International Conference on Learning Representations (ICLR)",
            "type": "Conference",
            "impactFactor": "N/A (H5-Index: 280)",
            "quartile": "Tier-1",
            "acceptanceProbability": "24%",
            "submissionLink": "https://iclr.cc/Conferences/2026",
            "matchingKeywords": ["transformers", "bert", "deep learning", "nlp", "reinforcement learning"]
        }
    ]

    # Matching logic based on keywords
    kws_lower = [k.lower() for k in request.keywords]
    matched = []
    
    for j in all_recommendations:
        match_count = sum(1 for mk in j["matchingKeywords"] if any(mk in kw for kw in kws_lower))
        j_copy = j.copy()
        j_copy["score"] = match_count
        matched.append(j_copy)

    # Sort by matching score descending, fallback to default ordering
    matched = sorted(matched, key=lambda x: x["score"], reverse=True)

    # Clean up temporary score field
    for m in matched:
        m.pop("score", None)

    return {
        "abstractExcerpt": request.abstract[:150] + "...",
        "recommendations": matched[:4]
    }
