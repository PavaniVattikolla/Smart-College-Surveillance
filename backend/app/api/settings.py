"""
System Settings API Router.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.models import Setting
from backend.app.schemas.schemas import SystemSettingResponse, SystemSettingUpdate

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("", response_model=SystemSettingResponse)
def get_settings(db: Session = Depends(get_db)):
    """Retrieve system settings."""
    setting = db.query(Setting).first()
    if not setting:
        setting = Setting(crowd_threshold=5, entry_line_coords="[[100,400],[600,400]]", enabled=True)
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting

@router.put("", response_model=SystemSettingResponse)
def update_settings(setting_in: SystemSettingUpdate, db: Session = Depends(get_db)):
    """Update global crowd threshold and line crossing ROI settings."""
    setting = db.query(Setting).first()
    if not setting:
        setting = Setting(crowd_threshold=5, entry_line_coords="[[100,400],[600,400]]", enabled=True)
        db.add(setting)

    update_data = setting_in.model_dump(exclude_unset=True)
    for key, val in update_data.items():
        setattr(setting, key, val)

    db.commit()
    db.refresh(setting)
    return setting
