from pymongo import MongoClient
import json
from bson.objectid import ObjectId

def check_db():
    client = MongoClient('mongodb://localhost:27017/')
    db = client.ask_ai
    
    print("--- ask_ai Database Stats ---")
    print(f"Users: {db.users.count_documents({})}")
    print(f"Chats: {db.chats.count_documents({})}")
    print(f"Messages: {db.messages.count_documents({})}")
    
    print("\n--- Sample User ---")
    user = db.users.find_one()
    if user:
        print(f"ID: {user['_id']}")
        print(f"Username: {user['username']}")
        print(f"Full Name: {user['full_name']}")
    
    print("\n--- Sample Chat ---")
    chat = db.chats.find_one()
    if chat:
        print(f"ID: {chat['_id']}")
        print(f"User ID: {chat['user_id']}")
        print(f"Title: {chat['title']}")

if __name__ == "__main__":
    check_db()
