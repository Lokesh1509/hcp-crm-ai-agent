from fastapi import FastAPI
from dotenv import load_dotenv
load_dotenv()
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api import chat, interactions, hcps
from app.db.session import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-First CRM — HCP Module", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(hcps.router, prefix="/api/hcps", tags=["hcps"])
app.include_router(interactions.router, prefix="/api/interactions", tags=["interactions"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])

@app.get("/api/health")
def health():
    return {"status": "ok"}
