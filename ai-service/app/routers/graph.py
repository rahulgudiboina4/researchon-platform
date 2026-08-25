from fastapi import APIRouter, Query
import networkx as nx
from typing import Optional, List, Dict, Any

router = APIRouter()

# Setup a static Knowledge Graph of the department's research ecosystem
def build_default_graph() -> nx.DiGraph:
    G = nx.DiGraph()
    
    # 1. Guides (Faculty)
    G.add_node("guide-1", label="anjaiah pole", type="Guide", area="NLP, Deep Learning")
    G.add_node("guide-2", label="apparao", type="Guide", area="IoT, Blockchain")
    G.add_node("guide-3", label="gifta jeritha", type="Guide", area="Computer Vision, GANs")

    # 2. Students
    G.add_node("student-1", label="Arjun Mehta", type="Student", dept="CSE")
    G.add_node("student-2", label="Simran Kaur", type="Student", dept="CSE")
    G.add_node("student-3", label="Rohan Das", type="Student", dept="IT")
    G.add_node("student-4", label="Neha Sharma", type="Student", dept="ECE")

    # 3. Projects
    G.add_node("proj-1", label="ReseArchon AI Platform", type="Project", domain="Software Engineering")
    G.add_node("proj-2", label="Twitter Sentiment Analyzer via BERT", type="Project", domain="NLP")
    G.add_node("proj-3", label="IoT Smart Farming Irrigation", type="Project", domain="IoT")
    G.add_node("proj-4", label="CNN-based Medical Imaging", type="Project", domain="Computer Vision")

    # 4. Datasets
    G.add_node("data-1", label="MIMIC CT Lung Scan DB", type="Dataset", size="4.2 GB")
    G.add_node("data-2", label="Sentinel Soil Vitals Stream", type="Dataset", size="250 MB")
    G.add_node("data-3", label="SST Twitter Corpus", type="Dataset", size="1.2 GB")

    # 5. Technologies
    G.add_node("tech-1", label="BERT", type="Technology")
    G.add_node("tech-2", label="CNN", type="Technology")
    G.add_node("tech-3", label="IoT Sensors", type="Technology")
    G.add_node("tech-4", label="Blockchain", type="Technology")
    G.add_node("tech-5", label="FastAPI", type="Technology")

    # 6. Relations (Edges)
    # Project members
    G.add_edge("student-1", "proj-1", relation="member_of")
    G.add_edge("student-2", "proj-1", relation="member_of")
    G.add_edge("student-1", "proj-2", relation="member_of")
    G.add_edge("student-3", "proj-3", relation="member_of")
    G.add_edge("student-4", "proj-4", relation="member_of")

    # Guides supervising projects
    G.add_edge("guide-1", "proj-1", relation="supervises")
    G.add_edge("guide-1", "proj-2", relation="supervises")
    G.add_edge("guide-2", "proj-3", relation="supervises")
    G.add_edge("guide-3", "proj-4", relation="supervises")

    # Technologies used
    G.add_edge("proj-1", "tech-5", relation="uses_tech")
    G.add_edge("proj-2", "tech-1", relation="uses_tech")
    G.add_edge("proj-3", "tech-3", relation="uses_tech")
    G.add_edge("proj-3", "tech-4", relation="uses_tech")
    G.add_edge("proj-4", "tech-2", relation="uses_tech")

    # Datasets produced/used
    G.add_edge("proj-2", "data-3", relation="uses_dataset")
    G.add_edge("proj-3", "data-2", relation="produces_dataset")
    G.add_edge("proj-4", "data-1", relation="uses_dataset")

    return G

@router.get("")
def get_knowledge_graph(query: Optional[str] = Query(None, description="Search term to filter the graph")):
    G = build_default_graph()
    
    nodes_out: List[Dict[str, Any]] = []
    edges_out: List[Dict[str, Any]] = []

    # If there is no query, return the entire graph
    if not query or not query.strip():
        for node_id, data in G.nodes(data=True):
            nodes_out.append({"id": node_id, **data})
        for u, v, data in G.edges(data=True):
            edges_out.append({"source": u, "target": v, "relation": data.get("relation", "relates_to")})
        return {"nodes": nodes_out, "edges": edges_out}

    query_lower = query.lower()
    
    # Filter nodes. Keep a node if its label, type, or area matches the query
    matching_node_ids = set()
    for node_id, data in G.nodes(data=True):
        label = data.get("label", "").lower()
        node_type = data.get("type", "").lower()
        area = data.get("area", "").lower()
        domain = data.get("domain", "").lower()
        
        # Match matches
        if (query_lower in label or 
            query_lower in node_type or 
            query_lower in area or 
            query_lower in domain or
            (query_lower == "nlp" and "bert" in label) or
            (query_lower == "cnn" and "vision" in label) or
            (query_lower == "iot" and "farming" in label)):
            matching_node_ids.add(node_id)

    # Grow the matching node set to include immediate neighbors (1-degree connection)
    expanded_node_ids = set(matching_node_ids)
    for node_id in matching_node_ids:
        # Successors
        for succ in G.successors(node_id):
            expanded_node_ids.add(succ)
        # Predecessors
        for pred in G.predecessors(node_id):
            expanded_node_ids.add(pred)

    # Extract nodes and edges that connect the matched subset
    for node_id in expanded_node_ids:
        nodes_out.append({"id": node_id, **G.nodes[node_id]})

    for u, v, data in G.edges(data=True):
        if u in expanded_node_ids and v in expanded_node_ids:
            edges_out.append({"source": u, "target": v, "relation": data.get("relation", "relates_to")})

    return {
        "query": query,
        "nodes": nodes_out,
        "edges": edges_out
    }
