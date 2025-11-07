# from resemblyzer import VoiceEncoder, preprocess_wav
# import numpy as np
# from pathlib import Path
# from sklearn.metrics.pairwise import cosine_similarity
# import os
# import sys

# # Path to your test audio
# test_audio_path = "voices/Recording.wav"  # <-- Change this to your actual file

# if not os.path.isfile(test_audio_path):
#     print(f"❌ Test audio file not found: {test_audio_path}")
#     sys.exit(1)

# # Load the model
# encoder = VoiceEncoder()

# # Load input audio for matching
# test_audio = preprocess_wav(test_audio_path)
# test_embedding = encoder.embed_utterance(test_audio)

# # Compare with stored embeddings
# embeddings_folder = "embeddings"
# if not os.path.isdir(embeddings_folder):
#     print(f"❌ Embeddings folder not found: {embeddings_folder}")
#     sys.exit(1)

# similarities = []

# for file in os.listdir(embeddings_folder):
#     if file.endswith(".npy"):
#         known_embedding = np.load(os.path.join(embeddings_folder, file))
#         sim = cosine_similarity([test_embedding], [known_embedding])[0][0]
#         similarities.append((file, sim))

# if not similarities:
#     print("❌ No .npy embedding files found in the embeddings folder.")
#     sys.exit(1)

# # Sort and print top matches
# similarities.sort(key=lambda x: x[1], reverse=True)

# print("\nTop matches:")
# for file, sim in similarities[:3]:  # Show top 3
#     print(f"{file}: Similarity = {sim:.4f}")

from resemblyzer import VoiceEncoder, preprocess_wav
import numpy as np
from pathlib import Path
from sklearn.metrics.pairwise import cosine_similarity
import os, sys, noisereduce as nr, librosa

test_audio_path = "voices/Recording.wav"
if not os.path.isfile(test_audio_path):
    print(f"❌ Test audio file not found: {test_audio_path}")
    sys.exit(1)

encoder = VoiceEncoder()

# --- Clean audio ---
y, sr = librosa.load(test_audio_path, sr=16000)
reduced = nr.reduce_noise(y=y, sr=sr)
wav = preprocess_wav(reduced)
test_embedding = encoder.embed_utterance(wav)

# --- Compare with stored embeddings ---
embeddings_folder = "embeddings"
if not os.path.isdir(embeddings_folder):
    print(f"❌ Embeddings folder not found: {embeddings_folder}")
    sys.exit(1)

similarities = []
for file in os.listdir(embeddings_folder):
    if file.endswith(".npy"):
        known_embedding = np.load(os.path.join(embeddings_folder, file))
        sim = cosine_similarity([test_embedding], [known_embedding])[0][0]
        similarities.append((file, sim))

similarities.sort(key=lambda x: x[1], reverse=True)
top_file, top_score = similarities[0]

# --- Adaptive threshold ---
base_threshold = 0.75
if np.std(y) > 0.05:  # estimate of noise level
    threshold = base_threshold - 0.05
else:
    threshold = base_threshold

print(f"\n🎯 Best match: {top_file} | Similarity: {top_score:.3f}")
print(f"Threshold used: {threshold:.2f}")

if top_score >= threshold:
    print("✅ Access Granted (same speaker)")
else:
    print("❌ Access Denied (different speaker)")