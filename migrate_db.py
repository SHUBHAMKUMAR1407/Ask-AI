from pymongo import MongoClient
import sys

def migrate():
    try:
        client = MongoClient('mongodb://localhost:27017/')
        old_db = client.chatgpt_clone
        new_db = client.ask_ai

        print("Starting migration from chatgpt_clone to ask_ai...")

        # 1. Users
        users = list(old_db.users.find())
        if users:
            print(f"Migrating {len(users)} users...")
            for user in users:
                # Use update_one with upsert to avoid duplicates if script is re-run
                new_db.users.update_one({'_id': user['_id']}, {'$set': user}, upsert=True)
        
        # 2. Chats
        chats = list(old_db.chats.find())
        if chats:
            print(f"Migrating {len(chats)} chats...")
            for chat in chats:
                new_db.chats.update_one({'_id': chat['_id']}, {'$set': chat}, upsert=True)

        # 3. Messages
        messages = list(old_db.messages.find())
        if messages:
            print(f"Migrating {len(messages)} messages...")
            for msg in messages:
                new_db.messages.update_one({'_id': msg['_id']}, {'$set': msg}, upsert=True)

        print("Migration completed successfully!")

    except Exception as e:
        print(f"Error during migration: {e}")
        sys.exit(1)

if __name__ == "__main__":
    migrate()
