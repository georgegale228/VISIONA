"""
Simple IoU-based multi-object tracker for sequential frames.
Suitable for MVP/demo. For production, consider ByteTrack/DeepSORT.
"""
from __future__ import annotations
from typing import List, Dict, Any
import itertools


def _iou(a: Dict[str, float], b: Dict[str, float]) -> float:
    ax1, ay1, ax2, ay2 = a["x1"], a["y1"], a["x2"], a["y2"]
    bx1, by1, bx2, by2 = b["x1"], b["y1"], b["x2"], b["y2"]
    inter_x1 = max(ax1, bx1)
    inter_y1 = max(ay1, by1)
    inter_x2 = min(ax2, bx2)
    inter_y2 = min(ay2, by2)
    inter_w = max(0.0, inter_x2 - inter_x1)
    inter_h = max(0.0, inter_y2 - inter_y1)
    inter = inter_w * inter_h
    area_a = max(0.0, ax2 - ax1) * max(0.0, ay2 - ay1)
    area_b = max(0.0, bx2 - bx1) * max(0.0, by2 - by1)
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0


class SimpleTracker:
    def __init__(self, iou_threshold: float = 0.3, max_age: int = 15):
        self.iou_threshold = iou_threshold
        self.max_age = max_age
        self._next_id = 1
        self._tracks: Dict[int, Dict[str, Any]] = {}  # id -> {bbox, label, age, hits}

    def reset(self):
        self._next_id = 1
        self._tracks = {}

    def update(self, detections: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Assign track_id to detections in place and return them.
        detections: list of dicts with x1,y1,x2,y2,label,confidence
        """
        # age existing tracks
        for t in self._tracks.values():
            t["age"] += 1

        unmatched_tracks = set(self._tracks.keys())
        unmatched_dets = list(range(len(detections)))
        assignments: List[tuple[int, int]] = []

        # greedy matching by IoU (same label preferred)
        pairs = []
        for tid in list(unmatched_tracks):
            for di in unmatched_dets:
                det = detections[di]
                tr = self._tracks[tid]
                if tr["label"] != det["label"]:
                    continue
                score = _iou(tr["bbox"], det)
                if score >= self.iou_threshold:
                    pairs.append((score, tid, di))
        pairs.sort(reverse=True)
        used_t = set()
        used_d = set()
        for score, tid, di in pairs:
            if tid in used_t or di in used_d:
                continue
            assignments.append((tid, di))
            used_t.add(tid)
            used_d.add(di)

        # apply assignments
        for tid, di in assignments:
            det = detections[di]
            self._tracks[tid]["bbox"] = {k: det[k] for k in ("x1", "y1", "x2", "y2")}
            self._tracks[tid]["age"] = 0
            self._tracks[tid]["hits"] += 1
            det["track_id"] = tid
            unmatched_tracks.discard(tid)
            if di in unmatched_dets:
                unmatched_dets.remove(di)

        # create new tracks for unmatched detections
        for di in unmatched_dets:
            det = detections[di]
            tid = self._next_id
            self._next_id += 1
            self._tracks[tid] = {
                "bbox": {k: det[k] for k in ("x1", "y1", "x2", "y2")},
                "label": det["label"],
                "age": 0,
                "hits": 1,
            }
            det["track_id"] = tid

        # prune old tracks
        to_delete = [tid for tid, t in self._tracks.items() if t["age"] > self.max_age]
        for tid in to_delete:
            del self._tracks[tid]

        return detections
