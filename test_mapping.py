from app import detect_emotion

texts = [
    "I am so happy today!",
    "This is frustrating, I hate this error.",
    "What is the capital of France?",
    "I'm feeling a bit down after the news.",
    "Wow, I didn't expect that to happen."
]

for t in texts:
    print(f"'{t}' -> {detect_emotion(t)}")
