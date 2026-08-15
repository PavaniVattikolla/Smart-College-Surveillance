"""
SQLAlchemy ORM Models for Smart College Surveillance System.
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from backend.app.database.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="ADMIN")
    created_at = Column(DateTime, default=datetime.utcnow)

class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    location = Column(String(150), nullable=False)
    source = Column(String(255), nullable=False, default="./sample_videos/campus_entrance.mp4")
    status = Column(String(50), default="ONLINE")  # ONLINE, OFFLINE
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    events = relationship("Event", back_populates="camera")
    restricted_zones = relationship("RestrictedZone", back_populates="camera")

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(100), nullable=False)  # ENTRY_DETECTED, EXIT_DETECTED, OVERCROWDING_DETECTED, RESTRICTED_AREA_ENTRY
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    location = Column(String(150), nullable=False)
    tracking_id = Column(Integer, nullable=True)
    severity = Column(String(20), nullable=False, default="LOW")  # LOW, MEDIUM, HIGH
    description = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    status = Column(String(20), default="NEW")  # NEW, ACKNOWLEDGED, RESOLVED

    camera = relationship("Camera", back_populates="events")

class Count(Base):
    __tablename__ = "counts"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    entry_count = Column(Integer, default=0)
    exit_count = Column(Integer, default=0)
    current_count = Column(Integer, default=0)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class RestrictedZone(Base):
    __tablename__ = "restricted_zones"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    name = Column(String(100), nullable=False)
    coordinates = Column(Text, nullable=False)  # JSON string: "[[800,150],[1150,150],...]"
    enabled = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    camera = relationship("Camera", back_populates="restricted_zones")

class Setting(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=True)
    crowd_threshold = Column(Integer, default=5)
    entry_line_coords = Column(Text, default="[[100,400],[600,400]]")
    enabled = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
