"""
Events Management API Router.
Provides historical security event logs with search, filtering, and status updates.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from backend.app.database.session import get_db
from backend.app.models.models import Event
from backend.app.schemas.schemas import EventResponse, EventUpdateStatus

router = APIRouter(prefix="/api/events", tags=["Security Events"])

@router.get("", response_model=List[EventResponse])
def get_events(
    severity: Optional[str] = Query(None, description="Filter by severity: LOW, MEDIUM, HIGH"),
    event_type: Optional[str] = Query(None, description="Filter by type: ENTRY_DETECTED, OVERCROWDING_DETECTED, RESTRICTED_AREA_ENTRY"),
    status: Optional[str] = Query(None, description="Filter by status: NEW, ACKNOWLEDGED, RESOLVED"),
    search: Optional[str] = Query(None, description="Search description or location"),
    limit: int = Query(50, ge=1, le=500),
    db: Session = Depends(get_db)
):
    """Retrieve security events with search and filtering options."""
    query = db.query(Event)

    if severity:
        query = query.filter(Event.severity == severity.upper())
    if event_type:
        query = query.filter(Event.event_type == event_type.upper())
    if status:
        query = query.filter(Event.status == status.upper())
    if search:
        query = query.filter(
            (Event.description.ilike(f"%{search}%")) | (Event.location.ilike(f"%{search}%"))
        )

    return query.order_by(Event.timestamp.desc()).limit(limit).all()

@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    """Retrieve single event by ID."""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@router.put("/{event_id}", response_model=EventResponse)
def update_event_status(event_id: int, status_in: EventUpdateStatus, db: Session = Depends(get_db)):
    """Update status of security event (ACKNOWLEDGED / RESOLVED)."""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    event.status = status_in.status.upper()
    db.commit()
    db.refresh(event)
    return event
