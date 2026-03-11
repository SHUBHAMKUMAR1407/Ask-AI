from pymongo import MongoClient
import os
from dotenv import load_dotenv
from bson.objectid import ObjectId

load_dotenv()

def check():
    MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/')
    client = MongoClient(MONGO_URI)
    missing_user_id = ObjectId("69b0ba95e85b61ecc3801f99")
    
    with open('db_search.txt', 'w') as f:
        f.write(f"Searching for User ID: {missing_user_id}\n")
        for db_name in client.list_database_names():
            db = client[db_name]
            f.write(f"\nChecking DB: {db_name}\n")
            try:
                user = db.users.find_one({"_id": missing_user_id})
                if user:
                    f.write(f"FOUND in {db_name}.users: {user}\n")
                else:
                    f.write(f"Not found in {db_name}.users\n")
            except Exception as e:
                f.write(f"Error checking {db_name}.users: {e}\n")

if __name__ == "__main__":
    check()
