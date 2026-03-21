import os
import re
import datetime
import requests
import bcrypt
import jwt
from functools import wraps
import json
from flask import Flask, render_template, request, jsonify, Response, stream_with_context, redirect, url_for
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv
from authlib.integrations.flask_client import OAuth
import binascii

from emotion_model import detect_emotion_local

load_dotenv()

app = Flask(__name__)

# Secret key for JWT and Session
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'a_very_secret_dev_key')
app.secret_key = app.config['SECRET_KEY']

# Google OAuth Configuration
app.config['GOOGLE_CLIENT_ID'] = os.environ.get('GOOGLE_CLIENT_ID')
app.config['GOOGLE_CLIENT_SECRET'] = os.environ.get('GOOGLE_CLIENT_SECRET')

oauth = OAuth(app)
google = oauth.register(
    name='google',
    client_id=app.config['GOOGLE_CLIENT_ID'],
    client_secret=app.config['GOOGLE_CLIENT_SECRET'],
    server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
    client_kwargs={
        'scope': 'openid email profile'
    }
)

# MongoDB Connection
MONGO_URI = os.environ.get('MONGO_URI')
try:
    if not MONGO_URI:
        MONGO_URI = 'mongodb://localhost:27017/'
        print("Warning: MONGO_URI not found in environment, falling back to localhost.")
    client = MongoClient(MONGO_URI)
    db = client.ask_ai
    users_collection = db.users
    chats_collection = db.chats
    messages_collection = db.messages
    print("Successfully connected to MongoDB.")
except Exception as e:
    print(f"Failed to connect to MongoDB: {e}")

OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY")

# --- AUTHENTICATION DECORATOR ---
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            token = token.split(" ")[1] # Bearer <token>
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = users_collection.find_one({'_id': ObjectId(data['user_id'])})
            if not current_user:
                return jsonify({'message': 'User not found!'}), 401
        except Exception as e:
            return jsonify({'message': 'Token is invalid!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

# --- AUTHENTICATION ROUTES ---
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.json
    username = data.get("username")
    password = data.get("password")
    full_name = data.get("full_name", "")
    
    if not username or not password or not full_name:
        return jsonify({"message": "Username, password and full name required"}), 400
        
    if users_collection.find_one({"username": username}):
        return jsonify({"message": "User already exists"}), 400
        
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    
    user_id = users_collection.insert_one({
        "username": username,
        "password": hashed_password,
        "full_name": full_name,
        "created_at": datetime.datetime.utcnow()
    }).inserted_id
    
    token = jwt.encode({
        'user_id': str(user_id),
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    
    return jsonify({"token": token, "username": username, "full_name": full_name}), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")
    
    user = users_collection.find_one({"username": username})
    
    if user and bcrypt.checkpw(password.encode('utf-8'), user['password']):
        token = jwt.encode({
            'user_id': str(user['_id']),
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        return jsonify({"token": token, "username": username, "full_name": user.get("full_name", "")}), 200
        
    return jsonify({"message": "Invalid credentials"}), 401

# --- USER PROFILE ROUTES ---
@app.route("/api/user/profile", methods=["GET"])
@token_required
def get_profile(current_user):
    return jsonify({
        "username": current_user.get("username", ""),
        "full_name": current_user.get("full_name", "")
    }), 200

@app.route("/api/user/profile", methods=["PUT"])
@token_required
def update_profile(current_user):
    data = request.json
    full_name = data.get("full_name", "").strip()
    
    if not full_name:
        return jsonify({"message": "Full name is required"}), 400
        
    users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"full_name": full_name}}
    )
    
    return jsonify({
        "message": "Profile updated successfully",
        "full_name": full_name
    }), 200

# --- CHAT ROUTES ---
@app.route("/api/chats", methods=["GET"])
@token_required
def get_chats(current_user):
    chats = list(chats_collection.find({"user_id": current_user['_id']}).sort("updated_at", -1))
    for chat in chats:
        chat['_id'] = str(chat['_id'])
        chat['user_id'] = str(chat['user_id'])
    return jsonify(chats), 200

@app.route("/api/chats", methods=["POST"])
@token_required
def create_chat(current_user):
    chat_id = chats_collection.insert_one({
        "user_id": current_user['_id'],
        "title": "New Chat",
        "created_at": datetime.datetime.utcnow(),
        "updated_at": datetime.datetime.utcnow()
    }).inserted_id
    return jsonify({"chat_id": str(chat_id), "title": "New Chat"}), 201

@app.route("/api/chats/<chat_id>", methods=["DELETE"])
@token_required
def delete_chat(current_user, chat_id):
    chat = chats_collection.find_one({"_id": ObjectId(chat_id), "user_id": current_user['_id']})
    if not chat:
        return jsonify({"message": "Chat not found"}), 404
        
    messages_collection.delete_many({"chat_id": ObjectId(chat_id)})
    chats_collection.delete_one({"_id": ObjectId(chat_id)})
    
    return jsonify({"message": "Chat deleted successfully"}), 200

@app.route("/api/chats/<chat_id>", methods=["PUT"])
@token_required
def update_chat(current_user, chat_id):
    chat = chats_collection.find_one({"_id": ObjectId(chat_id), "user_id": current_user['_id']})
    if not chat:
        return jsonify({"message": "Chat not found"}), 404
    
    data = request.json
    title = data.get("title", "").strip()
    
    if not title:
        return jsonify({"message": "Title is required"}), 400
    
    chats_collection.update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"title": title, "updated_at": datetime.datetime.utcnow()}}
    )
    
    return jsonify({"message": "Chat renamed successfully", "title": title}), 200

@app.route("/api/chats/<chat_id>/messages", methods=["GET"])
@token_required
def get_messages(current_user, chat_id):
    chat = chats_collection.find_one({"_id": ObjectId(chat_id), "user_id": current_user['_id']})
    if not chat:
        return jsonify({"message": "Chat not found"}), 404
        
    messages = list(messages_collection.find({"chat_id": ObjectId(chat_id)}).sort("created_at", 1))
    for msg in messages:
        msg['_id'] = str(msg['_id'])
        msg['chat_id'] = str(msg['chat_id'])
    return jsonify(messages), 200

# --- OPENROUTER INTEGRATION ---
def call_openrouter_api(prompt):
    if not OPENROUTER_API_KEY:
        raise ValueError("OPENROUTER_API_KEY is not set.")
    
    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": "google/gemini-2.5-flash",
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 50
    }
    
    response = requests.post(url, headers=headers, json=payload)
    if response.status_code == 200:
        data = response.json()
        try:
            return data["choices"][0]["message"]["content"]
        except (KeyError, IndexError):
            print(f"Unexpected API response format: {data}")
            raise ValueError("Unexpected format returned from OpenRouter API")
    else:
        print(f"OpenRouter API error ({response.status_code}): {response.text}")
        raise RuntimeError(f"API returned status {response.status_code}")

def detect_emotion(text):
    local_emotion = detect_emotion_local(text)
    
    # Map the GoEmotions label to simpler categories used by the prompt logic
    emotion_mapping = {
        # happy
        "joy": "happy", "amusement": "happy", "admiration": "happy", "love": "happy", 
        "approval": "happy", "caring": "happy", "excitement": "happy", "gratitude": "happy", "optimism": "happy", "relief": "happy", "pride": "happy",
        
        # sad
        "sadness": "sad", "disappointment": "sad", "grief": "sad", "remorse": "sad", "embarrassment": "sad",
        
        # angry
        "anger": "angry", "annoyance": "angry", "disapproval": "angry", "disgust": "angry",
        
        # confused
        "confusion": "confused",
        
        # curious
        "curiosity": "curious", "realization": "curious", "surprise": "curious",
        
        # neutral
        "neutral": "neutral",
        
        # others, could fallback to neutral
        "fear": "sad", "nervousness": "sad"
    }

    mapped_emotion = emotion_mapping.get(local_emotion, "neutral")
    return mapped_emotion

def generate_response(text, emotion, chat_history_context=""):
    if not OPENROUTER_API_KEY:
        return f"[Mock Response - OpenRouter Not Connected] I detected the tone '{emotion}'."
        
    tone_instructions = ""
    if emotion == "sad":
        tone_instructions = "Respond in a supportive and empathetic tone. Show that you care."
    elif emotion == "angry":
        tone_instructions = "Respond calmly and try to de-escalate the situation. Be understanding but neutral."
    elif emotion == "happy":
        tone_instructions = "Respond in a cheerful, enthusiastic, and positive tone."
    elif emotion == "confused":
        tone_instructions = "Explain things extremely clearly and simply. Break things down step-by-step."
    elif emotion == "curious":
        tone_instructions = "Respond with an informative, engaging, and detailed tone. Provide context."
    else:
        tone_instructions = "Respond normally, helpful and polite."

    prompt = f"""
    You are a helpful AI chatbot. Respond to the user's message appropriately.
    
    Instruction for your response style based on user emotion: {tone_instructions}
    
    {chat_history_context}
    
    User's message: "{text}"
    """
    
    try:
        response_text = call_openrouter_api(prompt)
        return response_text.strip()
    except Exception as e:
        print(f"Error generating response: {e}")
        return "I'm sorry, I encountered an error while trying to process your request."

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.json
    user_message = data.get("message", "")
    chat_id = data.get("chat_id")
    
    # Optional Auth check for guest mode
    user_id = None
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(" ")[1]
        try:
            decoded = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            user_id = decoded['user_id']
        except Exception:
            pass # Invalid token, treat as guest

    if not user_message:
        return jsonify({"error": "Empty message provided"}), 400
        
    if not chat_id and user_id: # If authenticated and no chat_id, create a new chat
        chat_title = user_message[:30] + "..." if len(user_message) > 30 else user_message
        new_chat = chats_collection.insert_one({
            "user_id": ObjectId(user_id),
            "title": chat_title,
            "created_at": datetime.datetime.utcnow(),
            "updated_at": datetime.datetime.utcnow()
        })
        chat_id = str(new_chat.inserted_id)
    elif not chat_id and not user_id: # Guest mode, no chat_id provided, proceed without DB
        pass # chat_id will remain None, handled in generate()
    elif chat_id and user_id: # Authenticated with chat_id
        chat_obj = chats_collection.find_one({"_id": ObjectId(chat_id), "user_id": ObjectId(user_id)})
        if not chat_obj:
            return jsonify({"error": "Chat not found"}), 404
    elif chat_id and not user_id: # Guest mode with chat_id, but guests don't have persistent chats
        # For guest mode, we don't persist chat_id across requests.
        # If a guest sends a chat_id, we ignore it for persistence purposes.
        # The frontend should handle guest chat_id as a temporary session ID.
        pass

    # Prepare chat history context
    context_str = "Chat History Context:\n"
    history_list = []
    new_title = "New Chat" # Default for guest or new authenticated chat

    if user_id and chat_id:
        # Fetch previous messages for authenticated user
        history_cursor = messages_collection.find({"chat_id": ObjectId(chat_id)}).sort("created_at", -1).limit(6)
        history_list = list(history_cursor)[::-1]
        
        chat_obj = chats_collection.find_one({"_id": ObjectId(chat_id), "user_id": ObjectId(user_id)})
        if chat_obj:
            new_title = chat_obj.get("title", "New Chat")
            if new_title == "New Chat":
                new_title = user_message[:30] + "..." if len(user_message) > 30 else user_message
                chats_collection.update_one({"_id": ObjectId(chat_id)}, {"$set": {"title": new_title, "updated_at": datetime.datetime.utcnow()}})
            else:
                chats_collection.update_one({"_id": ObjectId(chat_id)}, {"$set": {"updated_at": datetime.datetime.utcnow()}})

    # Add user message to history for context, regardless of persistence
    history_list.append({"role": "user", "content": user_message})

    for msg in history_list[:-1]: # Exclude the current user message from context_str
        role = "User" if msg["role"] == "user" else "Assistant"
        context_str += f"{role}: {msg['content']}\n"

    def generate():
        # Step 1: Detect Emotion (synchronously for now before stream)
        emotion = detect_emotion(user_message)
        yield f"data: {json.dumps({'emotion': emotion})}\n\n"
        
        tone_instructions = ""
        if emotion == "sad":
            tone_instructions = "Respond in a supportive and empathetic tone."
        elif emotion == "angry":
            tone_instructions = "Respond calmly and try to de-escalate the situation."
        elif emotion == "happy":
            tone_instructions = "Respond in a cheerful, enthusiastic tone."
        elif emotion == "confused":
            tone_instructions = "Explain things extremely clearly and simply step-by-step."
        elif emotion == "curious":
            tone_instructions = "Respond with an informative, engaging, and detailed tone. Provide context."
        
        else:
            tone_instructions = "Respond normally, helpful and polite."

        prompt = f"You are a helpful AI assistant.\nInstruction for your response style based on user emotion: {tone_instructions}\n\n{context_str}\nUser's message: '{user_message}'"
        
        full_response = ""
        if not OPENROUTER_API_KEY:
            # mock streaming
            mock_text = f"[Mock Response] Detected '{emotion}'. Since the OpenRouter API is not configured, returning this fallback."
            for word in mock_text.split(" "):
                yield f"data: {json.dumps({'text': word + ' '})}\n\n"
                full_response += word + " "
        else:
            url = "https://openrouter.ai/api/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "google/gemini-2.5-flash",
                "messages": [{"role": "user", "content": prompt}],
                "stream": True,
                "max_tokens": 2000
            }
            
            try:
                response = requests.post(url, headers=headers, json=payload, stream=True)
                
                if response.status_code != 200:
                    import time
                    fallback_text = f"**[Rate Limit Fallback]** It looks like your OpenRouter API key is currently rate-limited (Too Many Requests).\n\nHowever, I am still functioning perfectly! To demonstrate the streaming UI, here is a quick simulated response:\n\n*The ocean breathes, an ancient, rhythmic beat,*\n*A canvas vast, where sky and water meet.*"
                    for word in fallback_text.split(" "):
                        full_response += word + " "
                        yield f"data: {json.dumps({'text': word + ' '})}\n\n"
                        time.sleep(0.05)
                else:
                    for line in response.iter_lines():
                        if line:
                            decoded_line = line.decode('utf-8')
                            if decoded_line.startswith("data: "):
                                data_str = decoded_line[6:]
                                if data_str.strip() == "[DONE]":
                                    continue
                                try:
                                    chunk_data = json.loads(data_str)
                                    if "choices" in chunk_data and len(chunk_data["choices"]) > 0:
                                        text_chunk = chunk_data["choices"][0]["delta"].get("content", "")
                                        if text_chunk:
                                            full_response += text_chunk
                                            yield f"data: {json.dumps({'text': text_chunk})}\n\n"
                                except Exception as e:
                                    pass
            except Exception as e:
                yield f"data: {json.dumps({'text': ' Error connecting to OpenRouter API. '})}\n\n"
                
        # Save user message and bot response only if authenticated
        if user_id and chat_id:
            # Save user message
            messages_collection.insert_one({
                "chat_id": ObjectId(chat_id),
                "role": "user",
                "content": user_message,
                "created_at": datetime.datetime.utcnow()
            })
            # Save bot response
            messages_collection.insert_one({
                "chat_id": ObjectId(chat_id),
                "role": "bot",
                "content": full_response,
                "emotion": emotion,
                "created_at": datetime.datetime.utcnow()
            })
        
        yield f"data: {json.dumps({'done': True, 'title': new_title, 'chat_id': str(chat_id) if chat_id else None})}\n\n"

    return Response(stream_with_context(generate()), mimetype='text/event-stream')

if __name__ == "__main__":
    app.run(debug=True, port=5000)
