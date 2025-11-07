import os, json
import numpy as np
import faiss

class FaissStore:
    """
    Cosine similarity via IndexFlatIP and L2-normalized vectors.
    Persists the FAISS index and an id-map (row -> embeddingId).
    """
    def __init__(self, dim=256, index_path="data/faiss.index", id_map_path="data/id_map.json"):
        self.dim = dim
        self.index_path = index_path
        self.id_map_path = id_map_path
        self.index = faiss.IndexFlatIP(dim)  # inner product
        self.id_map = []
        self._load()

    # ---------- persistence ----------
    def _load(self):
        os.makedirs(os.path.dirname(self.index_path), exist_ok=True)
        if os.path.exists(self.index_path):
            self.index = faiss.read_index(self.index_path)
        if os.path.exists(self.id_map_path):
            with open(self.id_map_path, "r") as f:
                self.id_map = json.load(f)
        # keep lengths consistent
        assert self.index.ntotal == len(self.id_map), "Index and id_map size mismatch"

    def _persist(self):
        faiss.write_index(self.index, self.index_path)
        with open(self.id_map_path, "w") as f:
            json.dump(self.id_map, f)

    # ---------- math helpers ----------
    @staticmethod
    def _l2norm(v: np.ndarray) -> np.ndarray:
        v = np.asarray(v, dtype="float32").reshape(1, -1)
        n = np.linalg.norm(v, axis=1, keepdims=True)
        n[n == 0.0] = 1.0
        return v / n

    # ---------- public API ----------
    def upsert(self, embedding_id: str, vec: np.ndarray):
        # normalize → add to IP index
        v = self._l2norm(vec)
        self.index.add(v)
        self.id_map.append(embedding_id)
        self._persist()

    def search(self, vec: np.ndarray, topk: int = 3):
       if self.index.ntotal == 0:
         return []
       v = self._l2norm(vec)
       D, I = self.index.search(v, topk)
    # Since vectors are unit-normalized, inner product == cosine similarity in [-1, 1]
       results = []
       for score, idx in zip(D[0], I[0]):
         if idx < 0:
            continue
        # Clamp score into [-1, 1] just in case of tiny numeric drift
         s = float(max(min(score, 1.0), -1.0))
         results.append({"embeddingId": self.id_map[idx], "score": s})
    
    # 👇 DEBUG PRINT - Add this line
       print(f"🔍 Voice search results: {results}")
    
       return results

    def size(self) -> int:
        return int(self.index.ntotal)

    # ...your FaissStore class..

    
  # np.ndarray, shape (256,)
