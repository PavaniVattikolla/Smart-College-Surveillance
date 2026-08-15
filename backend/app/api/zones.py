"""
Restricted Zones Management Router.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database.session import get_db
from backend.app.models.models import RestrictedZone
from backend.app.schemas.schemas import RestrictedZoneResponse, RestrictedZoneCreate

router = APIRouter(prefix="/api/restricted-zones", tags=["Restricted Zones"])

@router.get("", response_model=List[RestrictedZoneResponse])
def get_restricted_zones(db: Session = Depends(get_db)):
    """List all polygon restricted zones."""
    return db.query(RestrictedZone).all()

@router.post("", response_model=RestrictedZoneResponse, status_code=status.HTTP_201_CREATED)
def create_restricted_zone(zone_in: RestrictedZoneCreate, db: Session = Depends(get_db)):
    """Add a new polygon restricted zone."""
    zone = RestrictedZone(**zone_in.model_dump())
    db.add(zone)
    db.commit()
    db.refresh(zone)
    return zone

@router.delete("/{zone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_restricted_zone(zone_id: int, db: Session = Depends(get_db)):
    """Delete a restricted zone by ID."""
    zone = db.query(RestrictedZone).filter(RestrictedZone.id == zone_id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    db.delete(zone)
    db.commit()
    return None
