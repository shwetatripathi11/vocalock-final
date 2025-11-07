# from resemblyzer import VoiceEncoder, preprocess_wav
# from pathlib import Path
# import numpy as np
# import os

# # Load the pre-trained encoder
# encoder = VoiceEncoder()

# # Folder containing your .wav files
# audio_folder = Path("voices")
# embedding_folder = Path("embeddings")
# embedding_folder.mkdir(exist_ok=True)

# # Process all .wav files in voices/
# for audio_file in audio_folder.glob("*.wav"):
#     print(f"Processing: {audio_file.name}")

#     # Load and preprocess the audio file
#     wav = preprocess_wav(audio_file)

#     # Generate 256-dim voice embedding
#     embedding = encoder.embed_utterance(wav)

#     # Save as .npy file for future use
#     np.save(embedding_folder / (audio_file.stem + ".npy"), embedding)

#     print(f"Embedding saved for {audio_file.name}\n")
from resemblyzer import VoiceEncoder, preprocess_wav
from pathlib import Path
import numpy as np
import os
import librosa  # ✅ add this for pitch/tempo change
import random

encoder = VoiceEncoder()

audio_folder = Path("voices")
embedding_folder = Path("embeddings")
embedding_folder.mkdir(exist_ok=True)

def augment_audio(y, sr):
    """create small random variations"""
    choice = random.choice(["pitch", "tempo", "noise"])
    if choice == "pitch":
        steps = random.uniform(-1.0, 1.0)
        y_aug = librosa.effects.pitch_shift(y, sr, steps)
    elif choice == "tempo":
        rate = random.uniform(0.9, 1.1)
        y_aug = librosa.effects.time_stretch(y, rate)
    else:
        noise = np.random.randn(len(y)) * 0.005
        y_aug = y + noise
    return np.clip(y_aug, -1.0, 1.0)

for audio_file in audio_folder.glob("*.wav"):
    print(f"Processing: {audio_file.name}")
    wav, sr = librosa.load(audio_file, sr=16000)
    wavs = [wav] + [augment_audio(wav, sr) for _ in range(3)]

    # embeddings of all variants
    embeds = [encoder.embed_utterance(preprocess_wav(w)) for w in wavs]
    mean_emb = np.mean(embeds, axis=0)

    np.save(embedding_folder / (audio_file.stem + ".npy"), mean_emb)
    print(f"✅ Saved robust embedding for {audio_file.name}\n")