from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.models import Interaction
from app.schemas.models import InteractionCreate, InteractionUpdate, InteractionOut
from app.agent.tools import _enrich_notes
import json

router = APIRouter()

@router.get("", response_model=list[InteractionOut])
def list_interactions(hcp_id: int | None = None, db: Session = Depends(get_db)):
    q = db.query(Interaction)
    if hcp_id: q = q.filter(Interaction.hcp_id == hcp_id)
    return q.order_by(Interaction.created_at.desc()).all()

@router.post("", response_model=InteractionOut)
def create_interaction(payload: InteractionCreate, db: Session = Depends(get_db)):
    # Try AI enrichment, but never let it block saving
    try:
        enriched = _enrich_notes(payload.notes or "")
    except Exception as e:
        print(f"[interactions] _enrich_notes failed: {e}")
        enriched = {}

    data = payload.model_dump()
    # Normalize empty strings to None
    for k in ("notes", "sentiment", "product_discussed", "next_steps"):
        if data.get(k) == "":
            data[k] = None

    row = Interaction(
        **data,
        summary=enriched.get("summary") or None,
    )
    if not row.sentiment: row.sentiment = enriched.get("sentiment")
    if not row.product_discussed: row.product_discussed = enriched.get("product_discussed")
    if not row.next_steps: row.next_steps = enriched.get("next_steps")

    try:
        db.add(row); db.commit(); db.refresh(row)
    except Exception as e:
        db.rollback()
        print(f"[interactions] DB save failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save interaction: {e}")

    return row

@router.patch("/{iid}", response_model=InteractionOut)
def update_interaction(iid: int, payload: InteractionUpdate, db: Session = Depends(get_db)):
    row = db.get(Interaction, iid)
    if not row: raise HTTPException(404)
    data = payload.model_dump(exclude_unset=True)

    # Normalize empty strings
    for k in ("notes", "sentiment", "product_discussed", "next_steps"):
        if k in data and data[k] == "":
            data[k] = None

    if "notes" in data and data["notes"] != row.notes:
        try:
            row.summary = _enrich_notes(data["notes"] or "").get("summary")
        except Exception as e:
            print(f"[interactions] _enrich_notes (update) failed: {e}")

    for k, v in data.items():
        setattr(row, k, v)

    db.commit(); db.refresh(row)
    return row
