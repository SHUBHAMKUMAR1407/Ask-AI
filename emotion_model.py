from transformers import pipeline

# emotion detection model
classifier = pipeline(
    "text-classification",
    model="bhadresh-savani/bert-base-go-emotion"
)

def detect_emotion_local(text):
    """
    Analyzes the text using the local BERT model to determine emotion.
    """
    try:
        result = classifier(text)
        return result[0]["label"]
    except Exception as e:
        print(f"Error in local emotion detection: {e}")
        return "neutral"
