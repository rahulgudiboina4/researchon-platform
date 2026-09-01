import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import semantic, topic_gen, lit_review, graph, predictor

app = FastAPI(
    title="ReseArchon AI Microservice",
    description="Intelligent AI modules for ReseArchon platform - Semantic checks, Graph relations, ML predictors",
    version="1.0.0"
)

# CORS configs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For flexible developer setups
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(semantic.router, prefix="/ai/proposal", tags=["Semantic Analysis"])
app.include_router(topic_gen.router, prefix="/ai/topics", tags=["Topic Generation"])
app.include_router(lit_review.router, prefix="/ai/literature", tags=["Literature Review"])
app.include_router(graph.router, prefix="/ai/knowledge-graph", tags=["Knowledge Graph"])
app.include_router(predictor.router, prefix="/ai/publication", tags=["Publication Analytics"])

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "ReseArchon AI Engine",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
