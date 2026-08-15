"""
Main FastAPI Application Entrypoint.
Configures CORS middleware, WebSocket connection manager, REST routers,
and initializes database tables & seed data.
"""
import logging
import asyncio
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from backend.app.database.session import engine, Base, SessionLocal
from backend.app.models.models import User, Camera, Setting, RestrictedZone
from backend.app.core.security import hash_password

from backend.app.api.auth import router as auth_router
from backend.app.api.cameras import router as cameras_router
from backend.app.api.events import router as events_router
from backend.app.api.analytics import router as analytics_router
from backend.app.api.settings import router as settings_router
from backend.app.api.zones import router as zones_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("surveillance")

# Initialize Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-Powered Smart College Surveillance API",
    description="Intelligent Video Analytics, Multi-Object Tracking & Event Detection Platform",
    version="1.0.0"
)

# CORS Policy configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket Real-Time Alert Manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.loop = asyncio.get_event_loop() if asyncio._get_running_loop() is not None else None

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"Client connected to alert WebSocket stream. Total: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info("Client disconnected from WebSocket.")

    async def broadcast_async(self, message: dict):
        dead_connections = []
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                dead_connections.append(connection)
        for dc in dead_connections:
            self.disconnect(dc)

    def broadcast(self, message: dict):
        """Thread-safe sync wrapper for dispatching WebSocket alert from AI thread."""
        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                asyncio.run_coroutine_threadsafe(self.broadcast_async(message), loop)
        except Exception as ex:
            logger.warning(f"Could not broadcast WS message: {ex}")

manager = ConnectionManager()

def app_broadcast_websocket(message: dict):
    manager.broadcast(message)

# Include API Routers
app.include_router(auth_router)
app.include_router(cameras_router)
app.include_router(events_router)
app.include_router(analytics_router)
app.include_router(settings_router)
app.include_router(zones_router)

@app.websocket("/ws/alerts")
async def websocket_alerts_endpoint(websocket: WebSocket):
    """Real-Time WebSocket stream for push security event alerts."""
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.on_event("startup")
def startup_event():
    """Auto-seed default user, sample camera, settings, and restricted zone if empty."""
    db = SessionLocal()
    try:
        # 1. Seed Admin User
        if not db.query(User).filter(User.email == "admin@college.edu").first():
            admin = User(
                name="Chief Security Officer",
                email="admin@college.edu",
                password_hash=hash_password("admin123"),
                role="ADMIN"
            )
            db.add(admin)
            logger.info("Seeded default admin user: admin@college.edu / admin123")

        # 2. Seed Camera 1
        if not db.query(Camera).first():
            cam = Camera(
                name="Main Entrance & Hallway",
                location="Academic Block A",
                source="./sample_videos/campus_entrance.mp4",
                status="ONLINE"
            )
            db.add(cam)
            logger.info("Seeded primary camera CAM-01")

        # 3. Seed System Setting
        if not db.query(Setting).first():
            sett = Setting(crowd_threshold=5, entry_line_coords="[[100,400],[600,400]]", enabled=True)
            db.add(sett)

        # 4. Seed Restricted Zone
        if not db.query(RestrictedZone).first():
            zone = RestrictedZone(
                camera_id=1,
                name="Server Room / Lab Block B",
                coordinates="[[800,150],[1150,150],[1150,450],[800,450]]",
                enabled=True
            )
            db.add(zone)

        db.commit()
    except Exception as e:
        logger.error(f"Error during startup DB seeding: {e}")
        db.rollback()
    finally:
        db.close()

import os
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Mount Production Frontend SPA if dist folder exists
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    logger.info(f"Mounting compiled production frontend static files from: {frontend_dist}")
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Allow API routes, WebSocket, and docs to pass through
        if full_path.startswith("api") or full_path.startswith("ws") or full_path.startswith("docs") or full_path.startswith("openapi.json"):
            return None
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    def root_status():
        return {
            "system": "AI-Powered Smart College Surveillance System",
            "status": "ONLINE",
            "version": "1.0.0",
            "docs": "/docs"
        }
