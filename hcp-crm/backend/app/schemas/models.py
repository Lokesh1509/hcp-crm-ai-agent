from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel

class HCPOut(BaseModel):
    id: int
    name: str
    specialty: Optional[str] = None
    location: Optional[str] = None
    email: Optional[str] = None
    class Config: from_attributes = True

class InteractionCreate(BaseModel):
    hcp_id: int
    interaction_type: str
    product_discussed: Optional[str] = None
    sentiment: Optional[str] = None
    notes: Optional[str] = None
    next_steps: Optional[str] = None

class InteractionUpdate(BaseModel):
    interaction_type: Optional[str] = None
    product_discussed: Optional[str] = None
    sentiment: Optional[str] = None
    notes: Optional[str] = None
    next_steps: Optional[str] = None

class InteractionOut(BaseModel):
    id: int
    hcp_id: int
    interaction_type: Optional[str]
    product_discussed: Optional[str]
    sentiment: Optional[str]
    notes: Optional[str]
    summary: Optional[str]
    next_steps: Optional[str]
    created_at: datetime
    class Config: from_attributes = True

class ChatIn(BaseModel):
    message: str
    hcp_id: Optional[int] = None

class ChatOut(BaseModel):
    reply: str
    tool_calls: list
