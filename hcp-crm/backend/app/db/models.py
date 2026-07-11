from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Date
from sqlalchemy.orm import relationship
from app.db.session import Base

class HCP(Base):
    __tablename__ = "hcps"
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False, index=True)
    specialty = Column(String(120))
    location = Column(String(200))
    email = Column(String(200))
    interactions = relationship("Interaction", back_populates="hcp", cascade="all, delete-orphan")
    follow_ups = relationship("FollowUp", back_populates="hcp", cascade="all, delete-orphan")

class Interaction(Base):
    __tablename__ = "interactions"
    id = Column(Integer, primary_key=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id"), nullable=False, index=True)
    interaction_type = Column(String(50))          # call, visit, email, virtual
    product_discussed = Column(String(200))
    sentiment = Column(String(30))                 # positive, neutral, negative
    notes = Column(Text)
    summary = Column(Text)                         # LLM-generated
    next_steps = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    hcp = relationship("HCP", back_populates="interactions")

class FollowUp(Base):
    __tablename__ = "follow_ups"
    id = Column(Integer, primary_key=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id"), nullable=False)
    due_date = Column(Date, nullable=False)
    reason = Column(Text)
    status = Column(String(30), default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)
    hcp = relationship("HCP", back_populates="follow_ups")
