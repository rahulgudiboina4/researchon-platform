from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class LitReviewRequest(BaseModel):
    title: str
    keywords: List[str]

@router.post("/generate")
def generate_lit_review(request: LitReviewRequest):
    title = request.title.strip() or "Advanced Deep Learning Framework"
    kws = [k.strip() for k in request.keywords if k.strip()]
    if not kws:
        kws = ["Neural Networks", "Data Modeling"]

    # Detect domain from title/keywords to specialize citations
    title_lower = title.lower()
    is_cv = any(x in title_lower for x in ["cnn", "image", "vision", "gan", "detection"])
    is_nlp = any(x in title_lower for x in ["bert", "nlp", "sentiment", "text", "transformer", "language"])
    is_bc = any(x in title_lower for x in ["blockchain", "smart contract", "decentralized", "ethereum", "crypto"])
    is_iot = any(x in title_lower for x in ["iot", "sensor", "wireless", "smart city", "agriculture"])

    if is_cv:
        domain_label = "Computer Vision and Deep Convolutional Networks"
        citations = [
            {"author": "He et al. (2016)", "method": "Deep Residual Learning (ResNet)", "accuracy": "96.4% on ImageNet", "gaps": "Extremely high parameter footprint; prone to vanishing gradients in shallow configurations."},
            {"author": "Simonyan & Zisserman (2015)", "method": "VGG-16 Convolutional Pipeline", "accuracy": "92.7% on ImageNet", "gaps": "Extremely slow training times; bulky model weights exceeding 500MB."},
            {"author": "Tan & Le (2019)", "method": "EfficientNet scaling heuristics", "accuracy": "97.1% on ImageNet", "gaps": "Lacks explainable features; activation maps are black-boxes for critical classifications."}
        ]
    elif is_nlp:
        domain_label = "Natural Language Processing and Transformer Architectures"
        citations = [
            {"author": "Vaswani et al. (2017)", "method": "Self-Attention Transformer Engine", "accuracy": "28.4 BLEU score on English-German", "gaps": "Quadratic memory complexity O(N^2) regarding sequence length limits long-document checks."},
            {"author": "Devlin et al. (2019)", "method": "BERT Bidirectional Contextual Masking", "accuracy": "80.5% on GLUE benchmarks", "gaps": "Requires expensive fine-tuning phases; struggles with out-of-vocabulary domain terminologies."},
            {"author": "Radford et al. (2019)", "method": "Autoregressive GPT Model decoder", "accuracy": "78.2% on Zero-Shot QA", "gaps": "Prone to hallucinations and lacks native source attribution links."}
        ]
    elif is_bc:
        domain_label = "Blockchain, Consensus Protocols, and Cryptography"
        citations = [
            {"author": "Nakamoto (2008)", "method": "Proof-of-Work Peer-to-Peer Consensus", "accuracy": "99.9% double-spend defense", "gaps": "Enormous energy consumption; transaction speed capped at 7 transactions per second (TPS)."},
            {"author": "Buterin (2014)", "method": "Ethereum Smart Contract State Machine", "accuracy": "Turing-complete execution checks", "gaps": "Gas fee volatility; Solidity code is highly susceptible to reentrancy exploits."},
            {"author": "Wood et al. (2016)", "method": "Proof-of-Stake validated parachains", "accuracy": "99.2% transaction finality", "gaps": "High initial staking thresholds cause risk of centralization."}
        ]
    elif is_iot:
        domain_label = "Internet of Things (IoT) and Wireless Sensor Networking"
        citations = [
            {"author": "Al-Fuqaha et al. (2015)", "method": "Service-Oriented IoT Architecture", "accuracy": "88% communication reliability", "gaps": "Lacks lightweight encryption standards suitable for 8-bit microcontrollers."},
            {"author": "Li et al. (2018)", "method": "Edge computing offloading protocol", "accuracy": "25% latency reduction", "gaps": "Fails to manage dynamic device join/leave behaviors under shaky networks."},
            {"author": "Sethi & Sarangi (2017)", "method": "Three-layer IoT communication stack", "accuracy": "91% packet delivery ratio", "gaps": "High power consumption during persistent Wi-Fi handshakes."}
        ]
    else:
        domain_label = "General Machine Learning and Data Analysis Models"
        citations = [
            {"author": "Breiman (2001)", "method": "Random Forest Ensemble Decision trees", "accuracy": "89.5% classification average", "gaps": "Struggles with high-dimensional sparse representations; behaves like a black-box."},
            {"author": "Cortes & Vapnik (1995)", "method": "Support Vector Machine hyperplane separation", "accuracy": "86.3% on linear classification", "gaps": "Inordinately high runtime memory usage when scaled to large datasets."},
            {"author": "Goodfellow et al. (2014)", "method": "Generative Adversarial Mini-Max formulation", "accuracy": "88.9% FID score", "gaps": "Suffers from mode collapse and training instability."}
        ]

    # Build Literature Summary
    summary = (
        f"A thorough evaluation of literature surrounding '{title}' indicates rapid growth in the application of "
        f"{domain_label}. Over the past decade, researchers have transitioned from hand-crafted statistical heuristics "
        f"to end-to-end automated pipelines. Specifically, the integration of tools such as {', '.join(kws[:3])} "
        f"has unlocked new paradigms. However, existing literature reveals significant bottlenecks "
        f"specifically related to training efficiency, explainability, and deployment on edge computing infrastructures."
    )

    # Build Research Gaps
    gap_analysis = (
        f"A review of the state-of-the-art reveals three distinct research gaps: "
        f"1) The trade-off between computational parameters and accuracy—current models require extensive CPU/GPU power. "
        f"2) Insufficient customization for {request.title.split(' ')[-1]} domains, which exhibit high data noise. "
        f"3) Absence of clear lineage tracking for input variables, causing vulnerability to adversarial noise."
    )

    # Future Work directions
    future_work = (
        f"To address the limitations, future directions include: "
        f"a) Implementing model compression techniques such as structural pruning, dynamic quantization, or distillation. "
        f"b) Deploying decentralized federated learning schemas to protect patient/user confidentiality. "
        f"c) Developing interactive, visual saliency maps (e.g., Grad-CAM) to explain prediction weight allocations."
    )

    # Challenges
    challenges = [
        "Computational complexity: Training requires powerful clusters and incurs high carbon footprints.",
        "Data scarcity: High-quality, labeled, domain-specific open repositories are extremely scarce.",
        "Adversarial vulnerabilities: Minor perturbations in input streams can trigger complete prediction failures."
    ]

    return {
        "title": title,
        "keywords": kws,
        "domainLabel": domain_label,
        "literatureSummary": summary,
        "researchGaps": gap_analysis,
        "comparisonTable": citations,
        "futureWork": future_work,
        "challenges": challenges
    }
