import os
import numpy as np
import faiss

# Path to your embeddings
embedding_folder = "embeddings/"  # <-- Update this to your actual folder name

if not os.path.isdir(embedding_folder):
    print(f"❌ Embedding folder not found: {embedding_folder}")
    exit(1)

# Lists to hold data
embeddings = []
labels = []

# Load all .npy files
for file in os.listdir(embedding_folder):
    if file.endswith(".npy"):
        path = os.path.join(embedding_folder, file)
        vector = np.load(path)
        embeddings.append(vector)
        labels.append(file)  # Store file name as label

if not embeddings:
    print("❌ No .npy files found in the embedding folder.")
    exit(1)

# Convert to FAISS format (float32 and 2D)
embedding_matrix = np.vstack(embeddings).astype('float32')

# Create FAISS index
dimension = embedding_matrix.shape[1]
index = faiss.IndexFlatL2(dimension)  # You can also use IndexFlatIP for cosine

# Add embeddings
index.add(embedding_matrix)

# Save index
faiss.write_index(index, "faiss_voice_index.index")

# Save labels separately
with open("faiss_labels.txt", "w") as f:
    for label in labels:
        f.write(label + "\n")

print(f"🔎 FAISS index saved with {len(labels)} vectors.")