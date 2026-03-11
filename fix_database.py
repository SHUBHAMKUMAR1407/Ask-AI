import os
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv

load_dotenv()

def fix_database():
    MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/')
    client = MongoClient(MONGO_URI)
    db = client.ask_ai
    
    print("--- Starting Database Fix ---")
    
    # 1. Define specific IDs and values
    OLD_USER_ID = ObjectId("69b0ba95e85b61ecc3801f99")
    CORRECT_USER_ID = ObjectId("69b0d2326fdb8ad8426745a3")
    CORRECT_USERNAME = "shubham@gmail.com"
    
    # 2. Clean up Corrupted Usernames and merge users if necessary
    print("\nCleaning up users...")
    all_users = list(db.users.find())
    for user in all_users:
        username = user.get('username', '')
        # Check for duplicated string corruption
        if username.count(CORRECT_USERNAME) > 1:
            print(f"Fixing corrupted username: {username} -> {CORRECT_USERNAME}")
            db.users.update_one({'_id': user['_id']}, {'$set': {'username': CORRECT_USERNAME}})
        
        # If this is a secondary user account for the same email, we might want to consolidate
        # But for now, let's just ensure the one we want to link chats to is clean.
    
    # 3. Re-link Orphan Chats
    print("\nRe-linking orphaned chats...")
    orphan_chats_count = db.chats.count_documents({"user_id": OLD_USER_ID})
    if orphan_chats_count > 0:
        print(f"Found {orphan_chats_count} chats linked to non-existent User ID {OLD_USER_ID}")
        result = db.chats.update_many(
            {"user_id": OLD_USER_ID},
            {"$set": {"user_id": CORRECT_USER_ID}}
        )
        print(f"Successfully re-linked {result.modified_count} chats to User ID {CORRECT_USER_ID}")
    else:
        print("No orphan chats found for the specified old User ID.")

    # 4. Verify all chats for Shubham are linked correctly
    shubham_chats = list(db.chats.find({"user_id": CORRECT_USER_ID}))
    print(f"\nUser {CORRECT_USERNAME} now has {len(shubham_chats)} chats.")
    for chat in shubham_chats:
        print(f" - Chat Title: {chat.get('title')}, ID: {chat['_id']}")

    print("\n--- Database Fix Completed ---")

if __name__ == "__main__":
    fix_database()
