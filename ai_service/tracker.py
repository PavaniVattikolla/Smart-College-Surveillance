"""
Multi-Object Tracking (MOT) Engine.
Associates person detections across video frames to assign persistent Tracking IDs,
track centroids, speed vectors, and movement history trajectories.
"""
import numpy as np
from scipy.spatial import distance as dist
from collections import OrderedDict

class CentroidTracker:
    def __init__(self, max_disappeared: int = 25, max_distance: int = 100):
        self.next_object_id = 1
        self.objects = OrderedDict()          # ID -> (cx, cy)
        self.bboxes = OrderedDict()           # ID -> (x1, y1, x2, y2, conf)
        self.disappeared = OrderedDict()      # ID -> num consecutive frames missed
        self.history = OrderedDict()          # ID -> list of past centroids [(cx, cy), ...]
        
        self.max_disappeared = max_disappeared
        self.max_distance = max_distance

    def register(self, centroid, bbox):
        """Register a new tracked object with a unique ID."""
        self.objects[self.next_object_id] = centroid
        self.bboxes[self.next_object_id] = bbox
        self.disappeared[self.next_object_id] = 0
        self.history[self.next_object_id] = [centroid]
        self.next_object_id += 1

    def deregister(self, object_id):
        """Remove tracked object."""
        del self.objects[object_id]
        del self.bboxes[object_id]
        del self.disappeared[object_id]
        del self.history[object_id]

    def update(self, rects):
        """
        Update tracker with new frame detection bounding boxes: [(x1, y1, x2, y2, conf), ...]
        Returns dict of active tracks: {object_id: (bbox, history)}
        """
        if len(rects) == 0:
            # Mark all existing objects as disappeared
            for object_id in list(self.disappeared.keys()):
                self.disappeared[object_id] += 1
                if self.disappeared[object_id] > self.max_disappeared:
                    self.deregister(object_id)
            return self.get_active_tracks()

        # Compute input centroids
        input_centroids = np.zeros((len(rects), 2), dtype="int")
        for i, (x1, y1, x2, y2, _) in enumerate(rects):
            cx = int((x1 + x2) / 2.0)
            cy = int((y1 + y2) / 2.0)
            input_centroids[i] = (cx, cy)

        # If currently tracking no objects, register all input centroids
        if len(self.objects) == 0:
            for i in range(0, len(input_centroids)):
                self.register(input_centroids[i], rects[i])
        else:
            object_ids = list(self.objects.keys())
            object_centroids = list(self.objects.values())

            # Compute pairwise Euclidean distances between existing object centroids and input centroids
            D = dist.cdist(np.array(object_centroids), input_centroids)

            rows = D.min(axis=1).argsort()
            cols = D.argmin(axis=1)[rows]

            used_rows = set()
            used_cols = set()

            for (row, col) in zip(rows, cols):
                if row in used_rows or col in used_cols:
                    continue

                if D[row, col] > self.max_distance:
                    continue

                object_id = object_ids[row]
                self.objects[object_id] = input_centroids[col]
                self.bboxes[object_id] = rects[col]
                self.disappeared[object_id] = 0

                # Append to centroid trajectory history (keep last 30 points)
                self.history[object_id].append(tuple(input_centroids[col]))
                if len(self.history[object_id]) > 30:
                    self.history[object_id].pop(0)

                used_rows.add(row)
                used_cols.add(col)

            # Check unused rows & columns
            unused_rows = set(range(0, D.shape[0])).difference(used_rows)
            unused_cols = set(range(0, D.shape[1])).difference(used_cols)

            # Deregister missing objects if max_disappeared exceeded
            for row in unused_rows:
                object_id = object_ids[row]
                self.disappeared[object_id] += 1
                if self.disappeared[object_id] > self.max_disappeared:
                    self.deregister(object_id)

            # Register new objects
            for col in unused_cols:
                self.register(input_centroids[col], rects[col])

        return self.get_active_tracks()

    def get_active_tracks(self):
        """Returns dict of current active tracks."""
        active = {}
        for object_id, bbox in self.bboxes.items():
            active[object_id] = {
                "bbox": bbox,
                "centroid": self.objects[object_id],
                "history": self.history[object_id]
            }
        return active
