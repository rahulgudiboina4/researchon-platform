from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import random

router = APIRouter()

class TopicGenRequest(BaseModel):
    domain: str
    keywords: List[str]
    interest_area: Optional[str] = "General"
    difficulty: str # BEGINNER, INTERMEDIATE, ADVANCED

@router.post("/generate")
def generate_topics(request: TopicGenRequest):
    domain = request.domain.strip() or "Computer Science"
    interest = request.interest_area.strip() or "Modern Applications"
    diff = request.difficulty.upper()
    
    # Ensure we have at least 2 keywords
    kws = [k.strip() for k in request.keywords if k.strip()]
    if not kws:
        kws = ["Machine Learning", "Neural Networks"]
    elif len(kws) == 1:
        kws.append("Data Analytics")

    # Generate 10 customized topics
    topics = []
    
    # Template fragments to make the generated topics sound realistic
    architectures = [
        "A Hybrid {kw1} and {kw2} Approach",
        "An Optimized {kw1} Pipeline for Real-time {kw2}",
        "Designing Next-Generation {kw1} frameworks for {interest}",
        "Enhancing {interest} Security using Decentralized {kw1} and {kw2}",
        "A Resource-Efficient {kw1} Model for {interest} on Edge Devices",
        "Comparative Analysis of {kw1} vs {kw2} in High-Dimensional {interest}",
        "Leveraging {kw1} with {kw2} for Predictive Modeling in {interest}",
        "Adaptive {kw1} Systems for Self-Healing {interest} Architectures",
        "Explainable AI: Interpreting {kw1} Decisions in {interest}",
        "Cross-Domain Transfer Learning using {kw1} for {interest} Classification"
    ]

    gaps = [
        "Current frameworks do not scale well under high-frequency throughput or resource-constrained nodes.",
        "Existing research has separately evaluated these techniques but has not combined them for hybrid resilience.",
        "There is a lack of explainability and transparency in current model decisions, causing trust bottlenecks.",
        "Most state-of-the-art models suffer from overfitting on small, skewed historical datasets.",
        "Real-time processing latency remains unaddressed in standard cloud-hosted implementations."
    ]

    problems = [
        "Traditional structures in {domain} struggle to provide robust accuracy in {interest} environments due to noise and high variability.",
        "System administrators face severe security vulnerabilities when scaling traditional models in {interest} environments.",
        "Data sparsity and sensor failure in {interest} compromise the reliability of predictive algorithms.",
        "High computational footprints limit the deployment of deep learning models in edge-computing scenarios of {interest}.",
        "Heterogeneous data formats make integration of traditional {kw1} techniques highly complex."
    ]

    datasets_pool = [
        "Kaggle Open Research dataset, UCI Machine Learning Repository, and custom synthetic data.",
        "IEEE Dataport, PhysioNet Clinical databases, and GitHub open logs.",
        "NASA Prognostics Dataset, Google Dataset Search, and local department testbed logs.",
        "MIMIC-IV database, ImageNet subsets, and Stanford Sentiment Treebank.",
        "Eurostat Open Portal, Cityscapes dataset, and edge sensor streams."
    ]

    for i in range(10):
        # Pick keywords to shuffle
        kw1 = kws[i % len(kws)]
        kw2 = kws[(i + 1) % len(kws)]
        if kw1 == kw2 and len(kws) > 1:
            kw2 = kws[(i + 2) % len(kws)]
            
        title = architectures[i].format(kw1=kw1, kw2=kw2, interest=interest)
        problem = problems[i % len(problems)].format(domain=domain, interest=interest, kw1=kw1)
        gap = gaps[i % len(gaps)]
        
        # Calculate mock expected accuracies based on difficulty
        if diff == "BEGINNER":
            acc = f"{85.0 + (i * 0.9) % 5:.1f}% - {90.0 + (i * 0.7) % 4:.1f}%"
        elif diff == "INTERMEDIATE":
            acc = f"{91.0 + (i * 0.6) % 4:.1f}% - {95.0 + (i * 0.4) % 3:.1f}%"
        else: # ADVANCED
            acc = f"{96.0 + (i * 0.3) % 2.5:.1f}% - {98.9 + (i * 0.1) % 1:.1f}%"
            
        dataset = datasets_pool[i % len(datasets_pool)]
        
        # IEEE Styled References
        ref_year = 2023 + (i % 4)
        author_names = ["J. Doe", "A. Smith", "K. Patel", "M. Schmidt", "Y. Tanaka", "R. Sharma"]
        journal_names = ["IEEE Transactions on Pattern Analysis", "IEEE Access", "Journal of Research Systems", "IEEE Internet of Things Journal", "ACM Computing Surveys"]
        
        ref1 = f"[{i*3 + 1}] {random.choice(author_names)} and {random.choice(author_names)}, \"Recent advances in {kw1} applied to {interest},\" {random.choice(journal_names)}, vol. 14, no. 3, pp. 120-135, {ref_year}."
        ref2 = f"[{i*3 + 2}] {random.choice(author_names)}, \"State of the Art in {kw2} for industrial applications,\" in Proceedings of the IEEE Conference on {domain.split(' ')[0]}, {ref_year-1}, pp. 45-52."
        ref3 = f"[{i*3 + 3}] {random.choice(author_names)} et al., \"An empirical study of {kw1} models on resource-constrained devices,\" {random.choice(journal_names)}, vol. 22, no. 1, pp. 88-102, {ref_year}."

        topics.append({
            "id": f"topic-{i+1}",
            "title": title,
            "problemStatement": problem,
            "researchGap": gap,
            "expectedAccuracy": acc,
            "datasets": dataset,
            "futureScope": "Deploying the model in micro-containerized clusters, improving parameter quantization for mobile platforms, and adding federated learning nodes.",
            "references": [ref1, ref2, ref3]
        })

    return {
        "domain": domain,
        "difficulty": diff,
        "keywords": kws,
        "interest": interest,
        "topics": topics
    }
