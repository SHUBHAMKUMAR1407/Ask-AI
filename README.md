<div align="center">

# 🧠 Emotion-Sensitive AI Chatbot

A next-generation, visually stunning conversational AI powered by **Google Gemini 2.5 Flash** and **Hugging Face Transformers**. This chatbot analyzes the emotional sentiment of your messages in real-time and dynamically adapts its conversational tone to be empathetic, cheerful, professional, or simplistic based on your current mood.

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-Backend-black.svg?logo=flask)](https://flask.palletsprojects.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-Emotion_Model-ee4c2c.svg?logo=pytorch)](https://pytorch.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248.svg?logo=mongodb)](https://www.mongodb.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

<br />

## ✨ Key Features

- 🎭 **Real-Time Emotion Detection:** Analyzes input locally using a fine-tuned Hugging Face Transformer model (`BERT`/`DistilRoBERTa`) to classify user statements into 5 core emotions: `happy`, `sad`, `angry`, `confused`, or `neutral`.
- 💬 **Contextual Tone Adaptation:** Leverages the **Gemini 2.5 Flash API** (via OpenRouter) to adjust its response style. If you are frustrated, it becomes calming. If you are confused, it simplifies its answers. 
- 📸 **Multimodal Image Attachments:** Secure, instant image uploads powered by **Cloudinary**. Users can attach images to their messages for vision-based AI insights.
- 🔒 **Secure Authentication & Management:** Full JWT-based authentication system with encrypted passwords (`bcrypt`). Offers Guest mode, password resets, and user profile management.
- 🎨 **Premium UI/UX:** A stunning, animated Glassmorphism design system built with responsive Vanilla HTML/CSS/JS. Features a highly requested **Dark/Light Mode** toggle that preserves your preferences across sessions.
- 💾 **Persistent Chat History:** Safely stores your entire chat history in a robust MongoDB database, allowing you to resume conversations effortlessly.

---

## 🛠 Tech Stack

### Backend & AI
- **Python (Flask):** Robust API server routing and session management.
- **PyTorch & Transformers:** Local NLP emotion classification.
- **Google Gemini 2.5 Flash / OpenRouter:** Generative AI for highly contextual replies.

### Data & Storage
- **MongoDB:** NoSQL database handling users, chats, and messages.
- **Cloudinary:** Scalable remote blob storage for image attachments.

### Frontend
- **HTML5, CSS3, ES6 JavaScript:** No heavy frameworks, just pure, optimized, and gorgeous glassmorphic UI design.
- **FontAwesome & Google Fonts (Inter/Outfit):** Modern typography and professional iconography.

---

## 🚀 Setup & Installation

### 1. Prerequisites
Before you begin, ensure you have the following installed:
- [Python 3.8+](https://www.python.org/downloads/)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local instance or Atlas URL)
- An API Key from [OpenRouter](https://openrouter.ai/) for the Gemini Model.
- A [Cloudinary](https://cloudinary.com/) account for image uploads.

### 2. Clone and Install
Open your terminal and clone the repository, then install the dependencies:

```bash
# Clone the repository
git clone https://github.com/SHUBHAMKUMAR1407/Ask-AI.git
cd Ask-AI

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install the required dependencies
pip install -r requirements.txt
```

### 3. Environment Variables
Create a file named `.env` in the root directory of your project. Provide the following configuration details:

```env
# Server & Auth Configuration
SECRET_KEY=your_secure_random_string_here

# Database Configuration
MONGO_URI=mongodb://localhost:27017/  # Or your MongoDB Atlas URI

# OpenRouter (Generative AI) Configuration
OPENROUTER_API_KEY=your_openrouter_api_key_here

# Cloudinary (Image Uploads) Configuration
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 4. Run the Application
With your dependencies installed and environment variables securely set, launch the application server:

```bash
python app.py
```

The application will start running at `http://127.0.0.1:5000`. 
*(Note: On the first run, the local PyTorch transformer model will be downloaded automatically.)*

---

## 📚 Project Structure

```
Ask-AI/
├── app.py                  # Main Flask application and API routing
├── emotion_model.py        # Local NLP emotion classification logic
├── survey_analysis.py      # Analytics script for bot evaluations
├── requirements.txt        # Backend dependencies
├── .env                    # Environment variables (Ignored in Git)
├── static/
│   ├── css/
│   │   └── index.css       # Core styling & Dark Mode palette
│   └── js/
│       └── main.js         # Chat logic, API calls, DOM manipulation
└── templates/
    └── index.html          # Global markup and Component structure
```

---

## 🔮 Future Enhancements
- **Voice Integrations:** TTS (Text-to-Speech) to hear the empathetic responses aloud.
- **RAG Implementation:** Allowing users to upload PDF documents to chat directly with their local data files.
- **Advanced Sentiment Dashboard:** Allowing users to track their emotional trends over time.

---

<p align="center">
  <i>Developed with ❤️ for creating more empathetic human-computer interactions.</i>
</p>
