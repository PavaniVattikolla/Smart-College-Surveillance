"""
Synthetic CCTV Video Generator for Smart College Surveillance System.
Generates a realistic 30-second 1280x720 30fps surveillance video
featuring walking human figures, line crossing, restricted area breaches, and overcrowding.
"""
import os
import cv2
import numpy as np
import math

def draw_person(frame, x, y, color=(220, 200, 180), height=70):
    """Draw a realistic stylized human figure on frame."""
    x = int(x)
    y = int(y)
    head_radius = int(height * 0.15)
    shoulder_w = int(height * 0.35)
    torso_h = int(height * 0.45)
    leg_h = int(height * 0.4)
    
    # Shadow
    cv2.ellipse(frame, (x, y + height // 2 + 5), (int(shoulder_w * 0.6), 8), 0, 0, 360, (30, 30, 30), -1)
    
    # Head
    head_center = (x, y - torso_h - head_radius)
    cv2.circle(frame, head_center, head_radius, color, -1)
    cv2.circle(frame, head_center, head_radius, (40, 40, 40), 2)
    
    # Torso (Jacket/Shirt)
    torso_pts = np.array([
        [x - shoulder_w // 2, y - torso_h],
        [x + shoulder_w // 2, y - torso_h],
        [x + int(shoulder_w * 0.4), y],
        [x - int(shoulder_w * 0.4), y]
    ], np.int32)
    cv2.fillPoly(frame, [torso_pts], color)
    cv2.polylines(frame, [torso_pts], True, (40, 40, 40), 2)
    
    # Legs (Animated walking stance based on y coordinate)
    stride = int(12 * math.sin(y * 0.1))
    cv2.line(frame, (x - 6, y), (x - 10 + stride, y + leg_h), (50, 50, 50), 6)
    cv2.line(frame, (x + 6, y), (x + 10 - stride, y + leg_h), (50, 50, 50), 6)

def main():
    output_dir = os.path.join(os.path.dirname(__file__), "..", "sample_videos")
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "campus_entrance.mp4")

    width, height = 1280, 720
    fps = 30
    duration_sec = 30
    total_frames = fps * duration_sec

    # FourCC codec
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

    print(f"Generating synthetic video: {output_path} ({total_frames} frames)...")

    # Define persons with starting positions, speeds, trajectories
    persons = [
        # ID 1: Crosses line top->bottom (Entry)
        {"id": 1, "path": lambda f: (300, 150 + f * 2.5), "color": (180, 130, 70)},
        # ID 2: Crosses line top->bottom (Entry)
        {"id": 2, "path": lambda f: (450, 100 + f * 2.8), "color": (70, 130, 180)},
        # ID 3: Crosses line bottom->top (Exit)
        {"id": 3, "path": lambda f: (380, 650 - f * 2.2), "color": (100, 180, 100)},
        # ID 4: Enters Restricted Zone (x: 800-1150, y: 150-450)
        {"id": 4, "path": lambda f: (650 + min(f * 2.5, 300), 200 + math.sin(f * 0.05) * 50), "color": (60, 60, 200)},
        # ID 5, 6, 7, 8: Walk into center lobby area to create Crowd (> 5 people) between frame 200 and 600
        {"id": 5, "path": lambda f: (500 + math.sin(f * 0.03) * 60, 350 + math.cos(f * 0.03) * 40), "color": (180, 180, 70)},
        {"id": 6, "path": lambda f: (560 + math.cos(f * 0.04) * 50, 380 + math.sin(f * 0.04) * 30), "color": (180, 70, 180)},
        {"id": 7, "path": lambda f: (620 + math.sin(f * 0.05) * 70, 360 + math.cos(f * 0.05) * 50), "color": (70, 180, 180)},
        {"id": 8, "path": lambda f: (530 + math.cos(f * 0.02) * 80, 420 + math.sin(f * 0.02) * 60), "color": (200, 100, 100)},
    ]

    for frame_idx in range(total_frames):
        # Create background (Simulated surveillance camera background)
        frame = np.full((height, width, 3), (35, 30, 30), dtype=np.uint8)
        
        # Draw floor tiles grid
        for x in range(0, width, 100):
            cv2.line(frame, (x, 0), (x, height), (45, 42, 42), 1)
        for y in range(0, height, 100):
            cv2.line(frame, (0, y), (width, y), (45, 42, 42), 1)

        # Draw Zone 1: Main Corridor Entrance Line (Green dashed line)
        cv2.line(frame, (100, 400), (600, 400), (0, 230, 100), 3)
        cv2.putText(frame, "ENTRY / EXIT VIRTUAL LINE", (120, 390), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 230, 100), 2)

        # Draw Zone 2: Restricted Area (Server Room / Lab Block) (Red Polygon)
        pts = np.array([[800, 150], [1150, 150], [1150, 450], [800, 450]], np.int32)
        overlay = frame.copy()
        cv2.fillPoly(overlay, [pts], (0, 0, 180))
        cv2.addWeighted(overlay, 0.25, frame, 0.75, 0, frame)
        cv2.polylines(frame, [pts], True, (0, 0, 255), 2)
        cv2.putText(frame, "[!] RESTRICTED ZONE: LAB / SERVER ROOM", (810, 180), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (50, 50, 255), 2)

        # Draw CCTV Overlay HUD
        cv2.putText(frame, "CAM-01: MAIN ENTRANCE HALL", (30, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (255, 255, 255), 2)
        sec = frame_idx // fps
        time_str = f"2026-08-08 10:15:{sec:02d} HD 1080P"
        cv2.putText(frame, time_str, (width - 380, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 255, 255), 2)
        cv2.circle(frame, (width - 400, 35), 6, (0, 0, 255), -1)

        # Render Persons based on current frame
        for p in persons:
            px, py = p["path"](frame_idx)
            # Only show person if inside frame bounds
            if 50 <= px <= width - 50 and 50 <= py <= height - 50:
                draw_person(frame, px, py, color=p["color"], height=80)

        out.write(frame)

    out.release()
    print(f"Video generated successfully at {output_path}!")

if __name__ == "__main__":
    main()
