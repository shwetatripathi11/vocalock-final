# import os, tempfile, json, time
# os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'
# from flask import Flask, request, jsonify
# from flask_cors import CORS  # ✅ ADD THIS LINE
# from werkzeug.utils import secure_filename
# from dotenv import load_dotenv 
# import numpy as np 
# from resemblyzer import VoiceEncoder, preprocess_wav
# from faiss_index import FaissStore  # helper below

# from speech_recognition import Recognizer, AudioFile


# load_dotenv()

# # ---------------------- App setup ----------------------
# app = Flask(__name__)
# CORS(app , supports_credentials=True)  # ✅ ADD THIS LINE - Enable CORS for all routes
# app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024  # 30 MB, tune as needed

# # Models / index (load once)
# encoder = VoiceEncoder()
# store = FaissStore(
#     dim=256,
#     index_path=os.getenv("INDEX_PATH", "data/faiss.index"),
#     id_map_path=os.getenv("ID_MAP_PATH", "data/id_map.json")
# )

# ALLOWED_EXTENSIONS = {"wav", "mp3", "m4a", "flac", "ogg", "webm"}
# def allowed_file(filename: str) -> bool:
#     return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# def save_temp(file_storage):
#     """Save FileStorage to a secure temp file and return its path."""
#     fname = secure_filename(file_storage.filename or "audio")
#     suffix = "." + (fname.rsplit(".", 1)[1].lower() if "." in fname else "wav")
#     fd, path = tempfile.mkstemp(prefix="vocalock_", suffix=suffix)
#     os.close(fd)
#     file_storage.save(path)
#     return path

# # ---------------------- Endpoints ----------------------

# @app.post("/embed")
# def embed():
#     """
#     Form-data:
#       - voiceSample: audio file (wav/mp3/...)
#     Response:
#       { "embedding": [float, ...] }  // length 256
#     """
#     # ✅ DEBUG LOGS - Request info
#     print("📥 Received request to /embed")
#     print("Keys in request.files:", list(request.files.keys()))
#     print("Content-Type:", request.content_type)
    
#     f = request.files.get("voiceSample")
    
#     # ✅ DEBUG LOG - File check
#     if f:
#         print("✅ File received - filename:", f.filename, "mimetype:", f.content_type)
#     else:
#         print("❌ No file found in voiceSample key")
#         return jsonify({"error": "voiceSample missing"}), 400
    
#     # Check filename
#     if not f.filename or f.filename == '':
#         print("❌ Empty filename")
#         return jsonify({"error": "No selected file"}), 400
    
#     # Check file type
#     if not allowed_file(f.filename):
#         print("❌ File type not allowed:", f.filename)
#         return jsonify({"error": "Unsupported file type"}), 415

#     path = save_temp(f)
#     print("💾 File saved temporarily at:", path)
    
#     try:
#         start = time.time()
#         print("🎤 Preprocessing audio...")
#         wav = preprocess_wav(path)          # mono 16k preprocessing
#         print("✅ Audio preprocessed, shape:", wav.shape)
        
#         print("🧠 Generating embedding...")
#         emb = encoder.embed_utterance(wav)  # np.ndarray (256,)
#         took_ms = int((time.time() - start) * 1000)
        
#         print(f"✅ Embedding generated, length: {len(emb)}, took: {took_ms}ms")
        
#         # Return as normal Python list (JSON serializable)
#         return jsonify({"embedding": emb.astype(float).tolist(), "tookMs": took_ms}), 200
#     except Exception as e:
#         import traceback
#         print("❌ Error generating embedding:")
#         print(traceback.format_exc())  # Full error trace
#         return jsonify({"error": str(e)}), 500
#     finally:
#         try: 
#             os.remove(path)
#             print("🗑️ Temp file cleaned up")
#         except: 
#             pass


# @app.post("/faiss/upsert")
# def faiss_upsert():
#     """
#     JSON:
#       { "embeddingId": "string", "embedding": [float, ...] }
#     Response:
#       { "ok": true }
#     """
#     try:
#         data = request.get_json(force=True, silent=False)
#     except Exception:
#         return jsonify({"error": "Invalid JSON"}), 400

#     embedding_id = data.get("embeddingId")
#     embedding = data.get("embedding")

#     if not embedding_id or not isinstance(embedding, list):
#         return jsonify({"error": "embeddingId and embedding are required"}), 400

#     try:
#         store.upsert(embedding_id, np.asarray(embedding, dtype="float32"))
#         print(f"✅ Stored embedding for ID: {embedding_id}")
#         return jsonify({"ok": True}), 200
#     except Exception as e:
#         print(f"❌ FAISS upsert error: {e}")
#         return jsonify({"error": str(e)}), 500


# @app.post("/faiss/search")
# def faiss_search():
#     """
#     JSON:
#       { "embedding": [float, ...], "topK": 3 }  // topK optional, default 3
#     Response:
#       { "matches": [{ "embeddingId": "...", "score": 0.82 }, ...], "tookMs": 2 }
#     """
#     try:
#         data = request.get_json(force=True, silent=False)
#     except Exception:
#         return jsonify({"error": "Invalid JSON"}), 400

#     embedding = data.get("embedding")
#     topk = int(data.get("topK", 3))
#     if not isinstance(embedding, list):
#         return jsonify({"error": "embedding (float array) is required"}), 400
#     if topk <= 0:
#         topk = 1

#     try:
#         start = time.time()
#         matches = store.search(np.asarray(embedding, dtype="float32"), topk)
#         took_ms = int((time.time() - start) * 1000)
#         print(f"🔍 FAISS search complete: {len(matches)} matches, took {took_ms}ms")
#         return jsonify({"matches": matches, "tookMs": took_ms}), 200
#     except Exception as e:
#         print(f"❌ FAISS search error: {e}")
#         return jsonify({"error": str(e)}), 500


# @app.get("/health")
# def health():
#     return jsonify({"ok": True, "indexSize": store.size()}), 200




# if __name__ == "__main__":
#     os.makedirs("data", exist_ok=True)
#     print("🚀 Starting Flask server on port 7001...")
#     app.run(host="0.0.0.0", port=int(os.getenv("PORT", 7001)))




import os, tempfile, json, time
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
import numpy as np
from resemblyzer import VoiceEncoder, preprocess_wav
from faiss_index import FaissStore
#from speech_recognition import Recognizer, AudioFile
from speech_recognition import Recognizer, AudioFile
import speech_recognition as sr
from difflib import SequenceMatcher
import re


# 🆕 New imports for preprocessing
import librosa
import noisereduce as nr

load_dotenv()

# ---------------------- App setup ----------------------
app = Flask(__name__)
CORS(app, supports_credentials=True)
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024  # 30 MB

# Models / index (load once)
encoder = VoiceEncoder()
store = FaissStore(
    dim=256,
    index_path=os.getenv("INDEX_PATH", "data/faiss.index"),
    id_map_path=os.getenv("ID_MAP_PATH", "data/id_map.json")
)

ALLOWED_EXTENSIONS = {"wav", "mp3", "m4a", "flac", "ogg", "webm"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def save_temp(file_storage):
    """Save FileStorage to a secure temp file and return its path."""
    fname = secure_filename(file_storage.filename or "audio")
    suffix = "." + (fname.rsplit(".", 1)[1].lower() if "." in fname else "wav")
    fd, path = tempfile.mkstemp(prefix="vocalock_", suffix=suffix)
    os.close(fd)
    file_storage.save(path)
    return path


# ---------------------- Endpoints ----------------------

@app.post("/embed")
def embed():
    """
    Form-data:
      - voiceSample: audio file (wav/mp3/...)
    Response:
      { "embedding": [float, ...], "tookMs": int }
    """
    print("📥 Received request to /embed")
    f = request.files.get("voiceSample")

    if not f:
        print("❌ No file found in voiceSample key")
        return jsonify({"error": "voiceSample missing"}), 400

    if not f.filename or f.filename == '':
        print("❌ Empty filename")
        return jsonify({"error": "No selected file"}), 400

    if not allowed_file(f.filename):
        print("❌ File type not allowed:", f.filename)
        return jsonify({"error": "Unsupported file type"}), 415

    path = save_temp(f)
    print("💾 File saved temporarily at:", path)

    try:
        start = time.time()
        print("🎤 Preprocessing audio...")

        # 🆕 Advanced preprocessing (Noise + Normalization + Pitch correction)
        y, sr = librosa.load(path, sr=16000)

        # 1️⃣ Noise Reduction
        y = nr.reduce_noise(y=y, sr=sr)

        # 2️⃣ Normalize loudness
        y = librosa.util.normalize(y)

        # 3️⃣ Optional slight pitch correction (helps if cold/hoarse)
        # y = librosa.effects.pitch_shift(y, sr, n_steps=0.2)
        y = librosa.effects.pitch_shift(y=y, sr=sr, n_steps=0.2)


        # 4️⃣ Convert to Resemblyzer format
        wav = preprocess_wav(y)

        print("✅ Audio cleaned & preprocessed, shape:", wav.shape)

        print("🧠 Generating embedding...")
        emb = encoder.embed_utterance(wav)
        took_ms = int((time.time() - start) * 1000)

        print(f"✅ Embedding generated, length: {len(emb)}, took: {took_ms}ms")

        return jsonify({"embedding": emb.astype(float).tolist(), "tookMs": took_ms}), 200

    except Exception as e:
        import traceback
        print("❌ Error generating embedding:")
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 500

    finally:
        try:
            os.remove(path)
            print("🗑 Temp file cleaned up")
        except:
            pass


@app.post("/faiss/upsert")
def faiss_upsert():
    """
    JSON:
      { "embeddingId": "string", "embedding": [float, ...] }
    Response:
      { "ok": true }
    """
    try:
        data = request.get_json(force=True, silent=False)
    except Exception:
        return jsonify({"error": "Invalid JSON"}), 400

    embedding_id = data.get("embeddingId")
    embedding = data.get("embedding")

    if not embedding_id or not isinstance(embedding, list):
        return jsonify({"error": "embeddingId and embedding are required"}), 400

    try:
        store.upsert(embedding_id, np.asarray(embedding, dtype="float32"))
        print(f"✅ Stored embedding for ID: {embedding_id}")
        return jsonify({"ok": True}), 200
    except Exception as e:
        print(f"❌ FAISS upsert error: {e}")
        return jsonify({"error": str(e)}), 500


@app.post("/faiss/search")
def faiss_search():
    """
    JSON:
      { "embedding": [float, ...], "topK": 3 }
    Response:
      { "matches": [{ "embeddingId": "...", "score": 0.82 }, ...], "tookMs": 2 }
    """
    try:
        data = request.get_json(force=True, silent=False)
    except Exception:
        return jsonify({"error": "Invalid JSON"}), 400

    embedding = data.get("embedding")
    topk = int(data.get("topK", 3))
    if not isinstance(embedding, list):
        return jsonify({"error": "embedding (float array) is required"}), 400
    if topk <= 0:
        topk = 1

    try:
        start = time.time()
        matches = store.search(np.asarray(embedding, dtype="float32"), topk)
        took_ms = int((time.time() - start) * 1000)

        print(f"🔍 FAISS search complete: {len(matches)} matches, took {took_ms}ms")

        # 🧠 Optional adaptive threshold decision
        threshold = 0.70
        best_score = matches[0]["score"] if matches else 0
        access = best_score >= threshold

        return jsonify({
            "matches": matches,
            "tookMs": took_ms,
            "threshold": threshold,
            "accessGranted": access
        }), 200

    except Exception as e:
        print(f"❌ FAISS search error: {e}")
        return jsonify({"error": str(e)}), 500


@app.post("/verify-speech")
def verify_speech():
    """
    Form-data:
      - voiceSample: audio file (wav/mp3/...)
      - expectedPhrase: string (the challenge phrase)
    Response:
      { "match": bool, "similarity": float, "recognizedText": str }
    """
    f = request.files.get("voiceSample")
    expected_phrase = request.form.get("expectedPhrase", "").strip().lower()
    
    if not f:
        return jsonify({"error": "voiceSample missing"}), 400
    
    if not expected_phrase:
        return jsonify({"error": "expectedPhrase missing"}), 400
    
    if not allowed_file(f.filename):
        return jsonify({"error": "Unsupported file type"}), 415
    
    path = save_temp(f)
    
    try:
        # Convert audio to WAV format compatible with speech_recognition
        # Load audio using librosa (handles various formats)
        print(f"🎤 Loading audio file: {path}")
        y, sr_original = librosa.load(path, sr=None, mono=True)
        
        # Convert to 16kHz (required by Google Speech Recognition)
        if sr_original != 16000:
            y = librosa.resample(y, orig_sr=sr_original, target_sr=16000)
            print(f"   Resampled from {sr_original}Hz to 16000Hz")
        
        # Normalize audio
        y = librosa.util.normalize(y)
        
        # Save as temporary WAV file for speech_recognition
        import soundfile as sf
        temp_wav_path = path + "_converted.wav"
        sf.write(temp_wav_path, y, 16000, format='WAV', subtype='PCM_16')
        print(f"   Converted audio saved to: {temp_wav_path}")
        
        # Initialize recognizer
        recognizer = sr.Recognizer()
        
        # Load converted audio file
        with sr.AudioFile(temp_wav_path) as source:
            # Adjust for ambient noise
            recognizer.adjust_for_ambient_noise(source, duration=0.2)
            audio_data = recognizer.record(source)
        
        # Recognize speech using Google Speech Recognition
        try:
            print("   Sending to Google Speech Recognition API...")
            recognized_text = recognizer.recognize_google(audio_data).lower().strip()
            print(f"   ✅ Recognized: '{recognized_text}'")
        except sr.UnknownValueError:
            print("   ⚠️ Could not understand audio")
            recognized_text = ""
        except sr.RequestError as e:
            print(f"❌ Speech recognition service error: {e}")
            print("   This usually means:")
            print("   1. No internet connection (Google Speech Recognition requires internet)")
            print("   2. Google API quota exceeded")
            print("   3. Network connectivity issues")
            recognized_text = ""
        finally:
            # Clean up converted file
            try:
                os.remove(temp_wav_path)
            except:
                pass
        
        # Normalize both phrases for better matching
        # Remove punctuation and extra spaces
        expected_normalized = re.sub(r'[^\w\s]', '', expected_phrase.lower()).strip()
        recognized_normalized = re.sub(r'[^\w\s]', '', recognized_text.lower()).strip()
        
        # Calculate similarity using SequenceMatcher
        similarity = SequenceMatcher(None, expected_normalized, recognized_normalized).ratio()
        
        # Also check word-level matching (more lenient)
        expected_words = set(expected_normalized.split())
        recognized_words = set(recognized_normalized.split())
        
        if len(expected_words) > 0:
            word_match_ratio = len(expected_words & recognized_words) / len(expected_words)
        else:
            word_match_ratio = 0.0
        
        # Use the higher of the two similarity scores
        # This helps when some words are recognized but order is slightly different
        final_similarity = max(similarity, word_match_ratio * 0.9)  # Slight penalty for word-only match
        
        # Lower threshold to 0.65 (65%) for better user experience
        # Still prevents replay attacks while being more forgiving
        match_threshold = 0.65
        match = final_similarity >= match_threshold
        
        print(f"🎤 Speech verification:")
        print(f"   Expected: '{expected_phrase}'")
        print(f"   Recognized: '{recognized_text}'")
        print(f"   Expected (normalized): '{expected_normalized}'")
        print(f"   Recognized (normalized): '{recognized_normalized}'")
        print(f"   String similarity: {similarity:.3f}")
        print(f"   Word match ratio: {word_match_ratio:.3f}")
        print(f"   Final similarity: {final_similarity:.3f}, Match: {match} (threshold: {match_threshold})")
        
        return jsonify({
            "match": match,
            "similarity": float(final_similarity),
            "recognizedText": recognized_text,
            "expectedPhrase": expected_phrase,
            "stringSimilarity": float(similarity),
            "wordMatchRatio": float(word_match_ratio)
        }), 200
        
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print("❌ Error in speech verification:")
        print(error_trace)
        
        # Provide more helpful error messages
        error_msg = str(e)
        if "AudioFile" in error_msg or "format" in error_msg.lower():
            error_msg = "Audio format not supported. Please ensure the audio is in a valid format (WAV, MP3, etc.)"
        elif "connection" in error_msg.lower() or "network" in error_msg.lower():
            error_msg = "Network error. Please check your internet connection (Google Speech Recognition requires internet)"
        
        return jsonify({
            "error": error_msg,
            "detail": str(e),
            "match": False,
            "similarity": 0.0,
            "recognizedText": ""
        }), 500
    finally:
        try:
            os.remove(path)
        except:
            pass




@app.get("/health")
def health():
    return jsonify({"ok": True, "indexSize": store.size()}), 200


if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)
    print("🚀 Starting Flask server on port 7001...")
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 7001))) 