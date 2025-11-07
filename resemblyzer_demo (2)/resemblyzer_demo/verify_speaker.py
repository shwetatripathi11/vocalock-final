import os
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

# Path to folder containing all speaker embeddings
EMBEDDINGS_FOLDER = "embeddings"

# Load the test (unknown) embedding – assumed to be from 'recording.npy'
test_embedding_path = os.path.join(EMBEDDINGS_FOLDER, "recording.npy")
test_embedding = np.load(test_embedding_path).reshape(1, -1)

# Threshold for deciding same speaker
SIMILARITY_THRESHOLD = 0.75

# Store results
results = []

# Compare with all other embeddings in folder
for file in os.listdir(EMBEDDINGS_FOLDER):
    if file.endswith(".npy") and file != "recording.npy":
        compare_embedding = np.load(os.path.join(EMBEDDINGS_FOLDER, file)).reshape(1, -1)
        similarity = cosine_similarity(test_embedding, compare_embedding)[0][0]
        
        is_same = "✅ Same Speaker" if similarity >= SIMILARITY_THRESHOLD else "❌ Different Speaker"
        results.append((file, similarity, is_same))

# Print the results
print("🎤 Speaker Verification Results:")
for file, sim, status in sorted(results, key=lambda x: x[1], reverse=True):
    print(f"{file}: Similarity = {sim:.4f} --> {status}")
