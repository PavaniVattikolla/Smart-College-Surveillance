"""
Spatial Video Analytics Module.
Handles Line Crossing (Entry/Exit counting), Polygon Restricted Area Detection, and Overcrowding Analytics.
"""
import cv2
import numpy as np
import time
from typing import Dict, List, Tuple, Optional

def line_side(p1: Tuple[int, int], p2: Tuple[int, int], pt: Tuple[int, int]) -> float:
    """
    Calculates cross product vector orientation of point `pt` relative to line `p1 -> p2`.
    > 0: left / side A
    < 0: right / side B
    = 0: collinear
    """
    return (p2[0] - p1[0]) * (pt[1] - p1[1]) - (p2[1] - p1[1]) * (pt[0] - p1[0])

class VideoAnalyticsEngine:
    def __init__(self, crowd_threshold: int = 5):
        self.crowd_threshold = crowd_threshold
        
        # Track IDs that crossed lines to avoid duplicate counting
        self.crossed_entry_ids = set()
        self.crossed_exit_ids = set()
        
        # Track IDs inside restricted zones
        self.restricted_zone_occupants = set()
        
        # Counters
        self.total_entries = 0
        self.total_exits = 0
        
        # Cooldown management for overcrowding alerts
        self.last_crowd_alert_time = 0.0
        self.crowd_alert_cooldown = 15.0  # seconds

    def process_line_crossing(self, active_tracks: Dict[int, dict], line_p1: Tuple[int, int], line_p2: Tuple[int, int]) -> List[dict]:
        """
        Detects if tracked persons crossed virtual line segment `line_p1 -> line_p2`.
        Returns list of new generated event dicts.
        """
        events = []
        
        for track_id, track in active_tracks.items():
            history = track["history"]
            if len(history) < 2:
                continue

            # Check position in previous frame vs current frame
            prev_pt = history[-2]
            curr_pt = history[-1]

            prev_side = line_side(line_p1, line_p2, prev_pt)
            curr_side = line_side(line_p1, line_p2, curr_pt)

            # A sign flip indicates crossing the line segment
            if (prev_side * curr_side) < 0:
                # Top-to-bottom or Side-A-to-Side-B -> ENTRY
                if prev_side < 0 and curr_side > 0:
                    if track_id not in self.crossed_entry_ids:
                        self.crossed_entry_ids.add(track_id)
                        self.total_entries += 1
                        events.append({
                            "event_type": "ENTRY_DETECTED",
                            "tracking_id": track_id,
                            "severity": "LOW",
                            "description": f"Person ID #{track_id} entered building through Main Entrance line."
                        })
                # Side-B-to-Side-A -> EXIT
                elif prev_side > 0 and curr_side < 0:
                    if track_id not in self.crossed_exit_ids:
                        self.crossed_exit_ids.add(track_id)
                        self.total_exits += 1
                        events.append({
                            "event_type": "EXIT_DETECTED",
                            "tracking_id": track_id,
                            "severity": "LOW",
                            "description": f"Person ID #{track_id} exited building through Main Entrance line."
                        })

        return events

    def process_restricted_zones(self, active_tracks: Dict[int, dict], zones: List[dict]) -> List[dict]:
        """
        Checks if tracked persons are inside any defined polygon restricted zones.
        `zones`: [{"name": "Server Room", "polygon": [(x1,y1), (x2,y2), ...]}]
        """
        events = []
        current_in_zone = set()

        for zone in zones:
            poly_pts = np.array(zone["polygon"], dtype=np.int32)
            zone_name = zone.get("name", "Restricted Area")

            for track_id, track in active_tracks.items():
                cx, cy = track["centroid"]
                # pointPolygonTest returns >= 0 if inside or on edge
                is_inside = cv2.pointPolygonTest(poly_pts, (float(cx), float(cy)), False) >= 0

                if is_inside:
                    current_in_zone.add((zone_name, track_id))
                    # Trigger alert if newly entered
                    if (zone_name, track_id) not in self.restricted_zone_occupants:
                        events.append({
                            "event_type": "RESTRICTED_AREA_ENTRY",
                            "tracking_id": track_id,
                            "severity": "HIGH",
                            "description": f"SECURITY ALERT: Unsanctioned entry detected! Person ID #{track_id} breached {zone_name}."
                        })

        # Update persistent zone occupancy
        self.restricted_zone_occupants = current_in_zone
        return events

    def process_crowd_detection(self, current_person_count: int, camera_name: str = "Main Hall") -> List[dict]:
        """
        Generates overcrowding security alert if active detected people exceed threshold.
        """
        events = []
        now = time.time()

        if current_person_count > self.crowd_threshold:
            if (now - self.last_crowd_alert_time) >= self.crowd_alert_cooldown:
                self.last_crowd_alert_time = now
                events.append({
                    "event_type": "OVERCROWDING_DETECTED",
                    "tracking_id": None,
                    "severity": "MEDIUM",
                    "description": f"OVERCROWDING WARNING: {current_person_count} persons detected at {camera_name} (Threshold: {self.crowd_threshold})."
                })

        return events
