import os
import requests
from dotenv import load_dotenv
import json

load_dotenv()
api_key = os.environ.get("OPENROUTER_API_KEY")
url = "https://openrouter.ai/api/v1/chat/completions"
headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost:5000",
    "X-Title": "Local Chatbot"
}
payload = {
    "model": "google/gemini-2.5-flash",
    "messages": [
        {"role": "user", "content": "hi"}
    ]
}

response = requests.post(url, headers=headers, json=payload)
with open("test_or_output.txt", "w") as f:
    f.write(f"Status: {response.status_code}\nText: {response.text}")
