"""
Event Manager.
Persists generated security events to SQLite/PostgreSQL database
and triggers real-time WebSocket notifications to connected frontend clients.
"""
import logging
from datetime import datetime
from typing import List, Callable, Optional

logger = logging.getLogger(__name__)

class EventManager:
    def __init__(self, websocket_broadcast_func: Optional[Callable] = None):
        self.websocket_broadcast_func = websocket_broadcast_func

    def dispatch_events(self, db_session, camera_id: int, location: str, events: List[dict]):
        """Persist events to DB and broadcast via WebSockets."""
        if not events:
            return

        # Import DB models dynamically to prevent circular imports
        from app.models.models import Event

        for ev in events:
            try:
                db_event = Event(
                    event_type=ev["event_type"],
                    camera_id=camera_id,
                    location=location,
                    tracking_id=ev.get("tracking_id"),
                    severity=ev["severity"],
                    description=ev["description"],
                    timestamp=datetime.utcnow(),
                    status="NEW"
                )
                db_session.add(db_event)
                db_session.commit()
                db_session.refresh(db_event)

                logger.info(f"[EVENT GENERATED] {db_event.severity} | {db_event.event_type} | {db_event.description}")

                # Trigger WebSocket broadcast if available
                if self.websocket_broadcast_func:
                    event_payload = {
                        "type": "SECURITY_ALERT",
                        "event": {
                            "id": db_event.id,
                            "event_type": db_event.event_type,
                            "camera_id": db_event.camera_id,
                            "location": db_event.location,
                            "tracking_id": db_event.tracking_id,
                            "severity": db_event.severity,
                            "description": db_event.description,
                            "timestamp": db_event.timestamp.isoformat(),
                            "status": db_event.status
                        }
                    }
                    self.websocket_broadcast_func(event_payload)

            except Exception as e:
                logger.error(f"Error dispatching event to DB: {e}")
                db_session.rollback()
