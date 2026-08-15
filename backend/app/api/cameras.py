"""
Camera Management & Live MJPEG Video Stream Endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Dict
import os

from backend.app.database.session import get_db, SessionLocal
from backend.app.models.models import Camera
from backend.app.schemas.schemas import CameraResponse, CameraCreate, CameraUpdate
from ai_service.video_processor import StreamProcessor

router = APIRouter(prefix="/api/cameras", tags=["Cameras"])

# Dictionary holding active stream processor instances keyed by camera_id
stream_processors: Dict[int, StreamProcessor] = {}

def get_or_create_processor(camera: Camera, websocket_broadcast_func=None) -> StreamProcessor:
    """Helper to maintain persistent camera stream processors."""
    if camera.id not in stream_processors:
        stream_processors[camera.id] = StreamProcessor(
            camera_id=camera.id,
            source=camera.source,
            camera_name=camera.name,
            location=camera.location,
            db_session_factory=SessionLocal,
            websocket_broadcast_func=websocket_broadcast_func
        )
    return stream_processors[camera.id]

@router.get("", response_model=List[CameraResponse])
def get_cameras(db: Session = Depends(get_db)):
    """Retrieve all registered surveillance cameras."""
    return db.query(Camera).all()

@router.post("", response_model=CameraResponse, status_code=status.HTTP_201_CREATED)
def create_camera(camera_in: CameraCreate, db: Session = Depends(get_db)):
    """Register a new camera feed."""
    camera = Camera(**camera_in.model_dump())
    db.add(camera)
    db.commit()
    db.refresh(camera)
    return camera

@router.get("/{camera_id}", response_model=CameraResponse)
def get_camera(camera_id: int, db: Session = Depends(get_db)):
    """Retrieve camera details by ID."""
    camera = db.query(Camera).filter(Camera.id == camera_id).first()
    if not camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    return camera

@router.put("/{camera_id}", response_model=CameraResponse)
def update_camera(camera_id: int, camera_in: CameraUpdate, db: Session = Depends(get_db)):
    """Update camera details or stream source."""
    camera = db.query(Camera).filter(Camera.id == camera_id).first()
    if not camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    
    update_data = camera_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(camera, key, value)
    
    db.commit()
    db.refresh(camera)

    # Invalidate existing stream processor if source changed
    if camera_id in stream_processors:
        del stream_processors[camera_id]

    return camera

@router.delete("/{camera_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_camera(camera_id: int, db: Session = Depends(get_db)):
    """Delete camera entry."""
    camera = db.query(Camera).filter(Camera.id == camera_id).first()
    if not camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    
    if camera_id in stream_processors:
        del stream_processors[camera_id]
        
    db.delete(camera)
    db.commit()
    return None

@router.get("/{camera_id}/feed")
def get_camera_live_feed(camera_id: int, db: Session = Depends(get_db)):
    """Stream live annotated AI MJPEG video feed for camera."""
    camera = db.query(Camera).filter(Camera.id == camera_id).first()
    if not camera:
        # Fallback to default virtual camera if not found
        camera = Camera(id=1, name="Main Entrance Hall", location="Academic Block A", source="./sample_videos/campus_entrance.mp4")

    # Access websocket broadcaster registered on app state
    from backend.app.main import app_broadcast_websocket
    processor = get_or_create_processor(camera, websocket_broadcast_func=app_broadcast_websocket)

    return StreamingResponse(
        processor.generate_frames(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )
