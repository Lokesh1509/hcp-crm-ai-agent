from langchain_core.tools import tool
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date

# ---------- Tool 1: log_interaction ----------
class LogArgs(BaseModel):
    hcp_name: str
    date: Optional[str] = None
    sentiment: Optional[str] = Field(None, description="positive|neutral|negative")
    notes: Optional[str] = None
    products: Optional[List[str]] = None
    follow_up: Optional[str] = None

@tool("log_interaction", args_schema=LogArgs)
def log_interaction(**kwargs):
    """Populate the interaction form on the left panel with extracted fields."""
    if not kwargs.get("date"):
        kwargs["date"] = date.today().isoformat()
    return {"ok": True, "filled": kwargs}

# ---------- Tool 2: edit_interaction ----------
class EditArgs(BaseModel):
    field: str = Field(..., description="hcp_name|date|sentiment|notes|products|follow_up")
    value: str

@tool("edit_interaction", args_schema=EditArgs)
def edit_interaction(field: str, value: str):
    """Update a single field on the form (e.g. correct the name or sentiment)."""
    return {"ok": True, "field": field, "value": value}

# ---------- Tool 3: clear_form ----------
@tool("clear_form")
def clear_form():
    """Clear all fields on the interaction form."""
    return {"ok": True, "cleared": True}

# ---------- Tool 4: summarize_notes ----------
class SummArgs(BaseModel):
    notes: str

@tool("summarize_notes", args_schema=SummArgs)
def summarize_notes(notes: str):
    """Produce a concise 1-line summary of the notes."""
    summary = (notes[:120] + "…") if len(notes) > 120 else notes
    return {"summary": summary}

# ---------- Tool 5: suggest_follow_up ----------
class FollowArgs(BaseModel):
    sentiment: Optional[str] = None
    products: Optional[List[str]] = None

@tool("suggest_follow_up", args_schema=FollowArgs)
def suggest_follow_up(sentiment: Optional[str] = None, products: Optional[List[str]] = None):
    """Suggest a follow-up action based on sentiment and products discussed."""
    if sentiment == "negative":
        s = "Schedule a face-to-face visit within 1 week to address concerns."
    elif sentiment == "positive":
        s = "Send thank-you email and share latest clinical data next week."
    else:
        s = "Follow up in 2 weeks with additional product information."
    return {"suggestion": s}

TOOLS = [log_interaction, edit_interaction, clear_form, summarize_notes, suggest_follow_up]

# helper used by interactions.py
def _enrich_notes(notes: str):
    return {"summary": (notes[:120] + "…") if len(notes) > 120 else notes}
