import os
import numpy as np
from resemblyzer import VoiceEncoder, preprocess_wav
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix
from itertools import combinations
from tqdm import tqdm

# Path to your dataset
DATA_DIR = "voices"  # Changed from "voice_data" to "voices"

# Load encoder model
encoder = VoiceEncoder()

def load_all_embeddings(data_dir):
    embeddings = []
    labels = []
    print("Loading voice embeddings...")
    for speaker in os.listdir(data_dir):
        speaker_path = os.path.join(data_dir, speaker)
        if not os.path.isdir(speaker_path):
            continue
        for wav_file in os.listdir(speaker_path):
            if not wav_file.endswith(".wav"):
                continue
            file_path = os.path.join(speaker_path, wav_file)
            try:
                wav = preprocess_wav(file_path)
                embed = encoder.embed_utterance(wav)
                embeddings.append(embed)
                labels.append(speaker)
            except Exception as e:
                print(f"Error with file {file_path}: {e}")
    return embeddings, labels

def create_pairs(embeddings, labels):
    pairs = list(combinations(range(len(embeddings)), 2))
    true_labels = []
    predicted_labels = []
    threshold = 0.75  # adjustable

    for i, j in tqdm(pairs):
        emb1, emb2 = embeddings[i], embeddings[j]
        label1, label2 = labels[i], labels[j]

        cosine_sim = np.dot(emb1, emb2) / (np.linalg.norm(emb1) * np.linalg.norm(emb2))
        predicted = 1 if cosine_sim >= threshold else 0
        actual = 1 if label1 == label2 else 0

        predicted_labels.append(predicted)
        true_labels.append(actual)

    return true_labels, predicted_labels

if __name__ == "__main__":
    if not os.path.exists(DATA_DIR):
        print(f"❌ Data directory '{DATA_DIR}' does not exist. Please create it and add your speaker subfolders with .wav files.")
        exit()
    embeddings, labels = load_all_embeddings(DATA_DIR)
    true_labels, predicted_labels = create_pairs(embeddings, labels)

    acc = accuracy_score(true_labels, predicted_labels)
    f1 = f1_score(true_labels, predicted_labels)
    cm = confusion_matrix(true_labels, predicted_labels)

    print("\n📊 Evaluation Results")
    print(f"✅ Accuracy: {acc:.4f}")
    print(f"✅ F1 Score: {f1:.4f}")
    print("🧾 Confusion Matrix:")
    print(cm)