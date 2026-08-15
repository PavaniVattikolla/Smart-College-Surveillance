"""
Database Pre-population & Historical Event Generator Script.
Populates SQLite database with sample cameras and historical security events over the past 48 hours.
"""
import os
import sys
import random
from datetime import datetime, timedelta

# Ensure parent directory is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.app.database.session import SessionLocal, Base, engine
from backend.app.models.models import User, Camera, Event, Count, RestrictedZone, Setting
from backend.app.core.security import hash_password

def seed():
    print("Initializing DB tables and seeding demo records...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Seed User
        if not db.query(User).filter(User.email == "admin@college.edu").first():
            db.add(User(
                name="Chief Security Officer",
                email="admin@college.edu",
                password_hash=hash_password("admin123"),
                role="ADMIN"
            ))

        # Seed Cameras
        cameras_data = [
            {"name": "Main Entrance & Lobby", "location": "Academic Block A", "source": "./sample_videos/campus_entrance.mp4", "status": "ONLINE"},
            {"name": "Server Room Corridor", "location": "Tech Block C", "source": "0", "status": "ONLINE"},
            {"name": "Library Reading Hall", "location": "Central Library", "source": "sample_videos/campus_entrance.mp4", "status": "OFFLINE"},
            {"name": "Hostel Gate 2", "location": "Boys Hostel Area", "source": "sample_videos/campus_entrance.mp4", "status": "ONLINE"},
        ]

        for cam in cameras_data:
            if not db.query(Camera).filter(Camera.name == cam["name"]).first():
                db.add(Camera(**cam))

        db.commit()

        # Seed Settings & Restricted Zones
        if not db.query(Setting).first():
            db.add(Setting(crowd_threshold=5, entry_line_coords="[[100,400],[600,400]]", enabled=True))

        if not db.query(RestrictedZone).first():
            db.add(RestrictedZone(
                camera_id=1,
                name="Server Room / Lab Block B",
                coordinates="[[800,150],[1150,150],[1150,450],[800,450]]",
                enabled=True
            ))

        db.commit()

        # Seed Historical Events over past 48 hours
        if db.query(Event).count() < 10:
            print("Generating 40 historical surveillance events...")
            event_types = ["ENTRY_DETECTED", "EXIT_DETECTED", "OVERCROWDING_DETECTED", "RESTRICTED_AREA_ENTRY"]
            locations = ["Academic Block A", "Tech Block C - Server Room", "Central Library", "Hostel Gate 2"]
            severities = {"ENTRY_DETECTED": "LOW", "EXIT_DETECTED": "LOW", "OVERCROWDING_DETECTED": "MEDIUM", "RESTRICTED_AREA_ENTRY": "HIGH"}
            statuses = ["NEW", "ACKNOWLEDGED", "RESOLVED"]

            now = datetime.utcnow()
            for i in range(40):
                ev_type = random.choice(event_types)
                sev = severities[ev_type]
                loc = random.choice(locations)
                cam_id = random.randint(1, 4)
                track_id = random.randint(1, 45) if ev_type != "OVERCROWDING_DETECTED" else None
                time_offset = random.randint(5, 2880)  # Up to 48 hours ago
                ev_time = now - timedelta(minutes=time_offset)

                desc = ""
                if ev_type == "ENTRY_DETECTED":
                    desc = f"Person ID #{track_id} entered through main virtual line."
                elif ev_type == "EXIT_DETECTED":
                    desc = f"Person ID #{track_id} exited through main virtual line."
                elif ev_type == "OVERCROWDING_DETECTED":
                    desc = f"OVERCROWDING WARNING: 12 persons detected at {loc} (Threshold: 5)."
                elif ev_type == "RESTRICTED_AREA_ENTRY":
                    desc = f"SECURITY ALERT: Person ID #{track_id} entered restricted server room polygon."

                db.add(Event(
                    event_type=ev_type,
                    camera_id=cam_id,
                    location=loc,
                    tracking_id=track_id,
                    severity=sev,
                    description=desc,
                    timestamp=ev_time,
                    status=random.choice(statuses)
                ))

            db.commit()

        print("Database seeding completed successfully!")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed()
