"""
Pydantic Schemas for Request & Response DTOs.
"""
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

# Camera Schemas
class CameraBase(BaseModel):
    name: str
    location: str
    source: str
    status: Optional[str] = "ONLINE"

class CameraCreate(CameraBase):
    pass

class CameraUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    source: Optional[str] = None
    status: Optional[str] = None

class CameraResponse(CameraBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Event Schemas
class EventUpdateStatus(BaseModel):
    status: str  # NEW, ACKNOWLEDGED, RESOLVED

class EventResponse(BaseModel):
    id: int
    event_type: str
    camera_id: int
    location: str
    tracking_id: Optional[int] = None
    severity: str
    description: str
    timestamp: datetime
    status: str

    class Config:
        from_attributes = True

# Analytics Summary Schema
class AnalyticsSummary(BaseModel):
    current_occupancy: int
    total_entries_today: int
    total_exits_today: int
    active_alerts_count: int
    total_events_today: int
    cameras_online: int
    total_cameras: int

class HourlyTrend(BaseModel):
    hour: str
    entries: int
    exits: int
    alerts: int

# Restricted Zone Schemas
class RestrictedZoneBase(BaseModel):
    camera_id: int
    name: str
    coordinates: str
    enabled: bool = True

class RestrictedZoneCreate(RestrictedZoneBase):
    pass

class RestrictedZoneResponse(RestrictedZoneBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Setting Schemas
class SystemSettingBase(BaseModel):
    camera_id: Optional[int] = None
    crowd_threshold: int = 5
    entry_line_coords: str = "[[100,400],[600,400]]"
    enabled: bool = True

class SystemSettingUpdate(BaseModel):
    crowd_threshold: Optional[int] = None
    entry_line_coords: Optional[str] = None
    enabled: Optional[bool] = None

class SystemSettingResponse(SystemSettingBase):
    id: int
    updated_at: datetime

    class Config:
        from_attributes = True
