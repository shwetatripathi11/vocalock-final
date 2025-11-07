import os
os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
import numpy as np
import faiss
from resemblyzer import VoiceEncoder, preprocess_wav

# Path to your new test recording
test_audio_path = "voices/Recording.wav"  # 👈 update this path if needed

if not os.path.isfile(test_audio_path):
    print(f"❌ Test audio file not found: {test_audio_path}")
    exit(1)

# Load the encoder
encoder = VoiceEncoder()

# Preprocess and embed the test voice
wav = preprocess_wav(test_audio_path)
test_embedding = encoder.embed_utterance(wav).astype('float32').reshape(1, -1)  # Reshape to (1, D)

# Load FAISS index and labels
index = faiss.read_index("faiss_voice_index.index")
with open("faiss_labels.txt", "r") as f:
    labels = f.read().splitlines()

# Search for top 3 closest matches
k = 3
D, I = index.search(test_embedding, k)  # D = distance, I = index of matched vectors

# Optional: Convert distance to cosine similarity if using L2 index
def l2_to_cosine(l2_dist):
    return 1 - (l2_dist / 4)  # Rough approximation, valid if vectors are normalized

# Print results
print("🎤 FAISS Voice Search Results:")
for i in range(k):
    label = labels[I[0][i]]
    distance = D[0][i]
    similarity = l2_to_cosine(distance)
    verdict = "✅ Same Speaker" if similarity > 0.85 else "❌ Different Speaker"
    print(f"{label}: Distance = {distance:.4f}, Similarity = {similarity:.4f} --> {verdict}")