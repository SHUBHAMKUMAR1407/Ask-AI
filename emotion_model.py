import os
import requests

# Remote Emotion API configuration
EMOTION_API_URL = os.environ.get("EMOTION_API_URL", "http://65.0.105.9:8000/predict")
API_KEY = os.environ.get("EMOTION_API_KEY", "PUT_YOUR_SECRET_KEY_HERE")

def detect_emotion_local(text):
    """
    Analyzes the text by calling the remote emotion inference API.
    Falls back to 'neutral' on any error.
    """
    try:
        headers = {
            "Content-Type": "application/json",
            "X-API-Key": API_KEY
        }
        payload = {"text": text}

        response = requests.post(EMOTION_API_URL, json=payload, headers=headers, timeout=10)
        response.raise_for_status()

        data = response.json()
        print(payload)
        print(response)
        print(data)
        # Support both {"emotion": "..."} and {"label": "..."} response shapes
        emotion = data.get("emotion") or data.get("label") or data.get("prediction") or "neutral"
        return str(emotion)

    except requests.exceptions.Timeout:
        print("Emotion API request timed out.")
        return "neutral"
    except requests.exceptions.RequestException as e:
        print(f"Emotion API request failed: {e}")
        return "neutral"
    except Exception as e:
        print(f"Unexpected error in emotion detection: {e}")
        return "neutral"
