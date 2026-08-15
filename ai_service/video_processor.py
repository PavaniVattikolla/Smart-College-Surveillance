"""
End-to-End Video Stream Processing Engine.
Captures frames from video file or camera, runs YOLO object detection, multi-object tracking,
executes spatial analytics, draws bounding box overlays and HUD, and yields MJPEG stream frames.
"""
import cv2
import numpy as np
import time
import os
import logging
from typing import Generator, Dict, Any

from ai_service.detector import PersonDetector
from ai_service.tracker import CentroidTracker
from ai_service.analytics import VideoAnalyticsEngine
from ai_service.event_manager import EventManager

logger = logging.getLogger(__name__)

class StreamProcessor:
    def __init__(self, camera_id: int = 1, source: str = "./sample_videos/campus_entrance.mp4",
                 camera_name: str = "Main Entrance Hall", location: str = "Academic Block A",
                 db_session_factory=None, websocket_broadcast_func=None):
        self.camera_id = camera_id
        self.source = source
        self.camera_name = camera_name
        self.location = location
        self.db_session_factory = db_session_factory

        self.detector = PersonDetector()
        self.tracker = CentroidTracker()
        self.analytics = VideoAnalyticsEngine(crowd_threshold=5)
        self.event_manager = EventManager(websocket_broadcast_func=websocket_broadcast_func)

        self.line_p1 = (100, 400)
        self.line_p2 = (600, 400)
        self.restricted_zones = [
            {
                "name": "Server Room / Lab B",
                "polygon": [(800, 150), (1150, 150), (1150, 450), (800, 450)]
            }
        ]
        self.is_running = True

    def process_frame(self, frame: np.ndarray, db_session) -> np.ndarray:
        """Process a single frame through AI pipeline and draw analytics overlays."""
        if frame is None:
            return frame

        h, w = frame.shape[:2]

        # 1. Person Detection
        detections = self.detector.detect(frame)

        # 2. Multi-Object Tracking
        active_tracks = self.tracker.update(detections)
        current_occupancy = len(active_tracks)

        # 3. Spatial Analytics
        line_events = self.analytics.process_line_crossing(active_tracks, self.line_p1, self.line_p2)
        zone_events = self.analytics.process_restricted_zones(active_tracks, self.restricted_zones)
        crowd_events = self.analytics.process_crowd_detection(current_occupancy, self.camera_name)

        all_events = line_events + zone_events + crowd_events

        # 4. Dispatch Events to DB & WebSockets
        if db_session and all_events:
            self.event_manager.dispatch_events(db_session, self.camera_id, self.location, all_events)

        # 5. Draw Annotations on Frame

        # A. Draw Restricted Zone Polygon
        for zone in self.restricted_zones:
            pts = np.array(zone["polygon"], dtype=np.int32)
            overlay = frame.copy()
            # Translucent red overlay
            cv2.fillPoly(overlay, [pts], (0, 0, 200))
            cv2.addWeighted(overlay, 0.25, frame, 0.75, 0, frame)
            cv2.polylines(frame, [pts], True, (0, 0, 255), 2)
            cv2.putText(frame, f"[!] RESTRICTED: {zone['name']}", (pts[0][0] + 10, pts[0][1] + 30),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 255), 2)

        # B. Draw Virtual Entry/Exit Line
        cv2.line(frame, self.line_p1, self.line_p2, (0, 230, 100), 3)
        cv2.circle(frame, self.line_p1, 5, (0, 230, 100), -1)
        cv2.circle(frame, self.line_p2, 5, (0, 230, 100), -1)
        cv2.putText(frame, "VIRTUAL ENTRY/EXIT LINE", (self.line_p1[0] + 10, self.line_p1[1] - 10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 230, 100), 2)

        # C. Draw Bounding Boxes and Trajectory Lines for Active Tracks
        for track_id, track in active_tracks.items():
            x1, y1, x2, y2, conf = track["bbox"]
            cx, cy = track["centroid"]
            history = track["history"]

            # Draw trajectory path
            for i in range(1, len(history)):
                cv2.line(frame, history[i - 1], history[i], (255, 200, 0), 2)

            # Draw bounding box (Cyan / Blue gradient)
            cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 170, 0), 2)
            
            # Label background box
            label = f"Person #{track_id} ({int(conf * 100)}%)"
            (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
            cv2.rectangle(frame, (x1, y1 - th - 10), (x1 + tw + 10, y1), (255, 170, 0), -1)
            cv2.putText(frame, label, (x1 + 5, y1 - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1)

            # Center point
            cv2.circle(frame, (cx, cy), 4, (0, 255, 255), -1)

        # D. Draw Top HUD Dashboard Banner
        hud_bg = frame.copy()
        cv2.rectangle(hud_bg, (0, 0), (w, 65), (15, 15, 20), -1)
        cv2.addWeighted(hud_bg, 0.85, frame, 0.15, 0, frame)

        # HUD Text
        cv2.putText(frame, f"AI SURVEILLANCE FEED: {self.camera_name.upper()}", (20, 28),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.65, (255, 255, 255), 2)
        
        hud_stats = f"OCCUPANCY: {current_occupancy} | ENTRIES: {self.analytics.total_entries} | EXITS: {self.analytics.total_exits} | THRESHOLD: {self.analytics.crowd_threshold}"
        cv2.putText(frame, hud_stats, (20, 52), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 230, 255), 1)

        # Alert Warning Banner if overcrowding
        if current_occupancy > self.analytics.crowd_threshold:
            cv2.rectangle(frame, (w - 380, 10), (w - 20, 55), (0, 0, 220), -1)
            cv2.putText(frame, "[!] OVERCROWDING ALERT [!]", (w - 365, 38),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.65, (255, 255, 255), 2)

        return frame

    def generate_frames(self) -> Generator[bytes, None, None]:
        """Reads video source continuously, runs pipeline, yields JPEG bytes for HTTP MJPEG stream."""
        # Ensure source exists (if path)
        if isinstance(self.source, str) and not self.source.isdigit() and not os.path.exists(self.source):
            # If sample video doesn't exist yet, trigger generator script
            try:
                from scripts.generate_sample_video import main as gen_video
                gen_video()
            except Exception as e:
                logger.error(f"Could not generate sample video: {e}")

        # Open capture (webcam int index or file string)
        src = int(self.source) if str(self.source).isdigit() else self.source
        cap = cv2.VideoCapture(src)

        if not cap.isOpened():
            logger.error(f"Failed to open video source {self.source}. Creating blank fallback stream.")
            # Blank fallback frame generator
            blank = np.zeros((720, 1280, 3), dtype=np.uint8)
            cv2.putText(blank, f"CAMERA OFFLINE: {self.source}", (400, 360), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 2)
            _, encoded = cv2.imencode('.jpg', blank)
            while True:
                yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n' + encoded.tobytes() + b'\r\n')
                time.sleep(1.0)

        prev_time = time.time()

        while self.is_running:
            ret, frame = cap.read()
            if not ret:
                # Loop video file for continuous demonstration
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                continue

            db_session = None
            if self.db_session_factory:
                db_session = self.db_session_factory()

            try:
                processed = self.process_frame(frame, db_session)
            finally:
                if db_session:
                    db_session.close()

            # Encode frame to JPEG
            _, buffer = cv2.imencode('.jpg', processed, [cv2.IMWRITE_JPEG_QUALITY, 80])
            frame_bytes = buffer.tobytes()

            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

            # Cap frame rate at ~30 FPS
            time.sleep(0.033)

        cap.release()
