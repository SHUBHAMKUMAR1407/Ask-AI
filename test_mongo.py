import os
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError
from dotenv import load_dotenv

load_dotenv()

def test_connection():
    URI = os.environ.get('MONGO_URI')
    print(f"Testing connection to: {URI}")
    
    try:
        client = MongoClient(URI, serverSelectionTimeoutMS=5000)
        client.admin.command('ping')
        print("Pinged your deployment. You successfully connected to MongoDB!")
    except ServerSelectionTimeoutError as e:
        print(f"\nConnection Timeout Error:\n{e}")
        print("\nPossible reasons:")
        print("1. Your current IP address is not whitelisted in MongoDB Atlas.")
        print("2. The username/password in the URI is incorrect.")
        print("3. Network connectivity issues.")

if __name__ == "__main__":
    test_connection()
