from resemblyzer import VoiceEncoder, preprocess_wav
from pathlib import Path
from scipy.spatial.distance import cosine
import itertools

# Load encoder
encoder = VoiceEncoder()

# Load voice files
voice_folder = Path("voices")
voice_files = list(voice_folder.glob("*.wav"))

if not voice_files:
    print("❌ No .wav files found in the 'voices' folder. Please generate them first.")
    exit()

# Dictionary to hold embeddings
embeddings = {}

# Extract embeddings
for file in voice_files:
    print(f"Processing {file.name}...")  # Debug: show which file is being processed
    wav = preprocess_wav(file)
    embeddings[file.name] = encoder.embed_utterance(wav)

# Pairwise similarity testing
print("\n🔍 Cosine Similarity Results:\n")
for file1, file2 in itertools.combinations(voice_files, 2):
    emb1 = embeddings[file1.name]
    emb2 = embeddings[file2.name]
    similarity = 1 - cosine(emb1, emb2)
    print(f"DEBUG: {file1.name} vs {file2.name} similarity = {similarity:.4f}")  # Debug line

    # You can adjust the threshold if needed
    verdict = "✅ Same Speaker" if similarity > 0.85 else "❌ Different Speakers"
    print(f"{file1.name} vs {file2.name} → Similarity: {round(similarity, 4)} | {verdict}")