<div align="center">

<br />

<img src="https://img.icons8.com/fluency/96/bot.png" alt="Ask AI Logo" width="80" />

# Ask AI — Emotion-Aware Conversational Intelligence

**A next-generation AI chatbot that understands how you feel.**

Built with real-time emotion detection, adaptive tone generation, and a stunning glassmorphic interface — Ask AI doesn't just answer your questions, it empathizes with you.

<br />

[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-Backend-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-NLP_Engine-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-AI_Model-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![License](https://img.shields.io/badge/License-MIT-F5C518?style=for-the-badge)](LICENSE)

<br />

[Features](#-features) · [Architecture](#-architecture) · [Quick Start](#-quick-start) · [API Reference](#-api-reference) · [Contributing](#-contributing)

</div>

<br />

---

<br />

## 🔍 Overview

**Ask AI** is a full-stack emotion-sensitive chatbot that combines local NLP-based sentiment analysis with Google's Gemini 2.5 Flash generative model. Unlike traditional chatbots that treat every query identically, Ask AI first classifies the emotional tone of your input — happy, sad, angry, confused, or neutral — and then dynamically adjusts its response style to match your emotional state.

The result is a conversational experience that feels genuinely human: calming when you're frustrated, encouraging when you're down, and clear when you're confused.

<br />

## ✨ Features

### 🧠 Core Intelligence

| Feature | Description |
|---|---|
| **Real-Time Emotion Detection** | Classifies user sentiment locally using a fine-tuned BERT model ([`bhadresh-savani/bert-base-go-emotion`](https://huggingface.co/bhadresh-savani/bert-base-go-emotion)) — no external API calls for emotion analysis |
| **Adaptive Tone Generation** | Dynamically adjusts response style via Gemini 2.5 Flash based on detected emotion — empathetic for sadness, simplified for confusion, energetic for happiness |
| **Streaming Responses** | Server-Sent Events (SSE) deliver responses token-by-token for a real-time typing experience |
| **Multimodal Vision** | Attach images to messages via Cloudinary — the AI can analyze and respond to visual content |

### 🔐 Authentication & User Management

| Feature | Description |
|---|---|
| **JWT Authentication** | Secure token-based auth with 7-day expiration and `bcrypt` password hashing |
| **Guest Mode** | Full chatbot access without registration — conversations are ephemeral |
| **Google OAuth 2.0** | One-click sign-in via Google account integration |
| **Password Recovery** | Self-service password reset with full-name verification |
| **Profile Management** | Editable display name, profile picture uploads via Cloudinary |

### 💬 Chat Experience

| Feature | Description |
|---|---|
| **Persistent History** | Full conversation history stored in MongoDB, resumable across sessions |
| **Multi-Chat Management** | Create, rename, search, pin, archive, and delete individual conversations |
| **Chat Export** | Export conversations for external use |
| **Message Regeneration** | Re-generate AI responses from any point in the conversation |
| **Context Window** | Last 6 messages included as context for coherent multi-turn conversations |

### 🎨 Interface & Design

| Feature | Description |
|---|---|
| **Glassmorphism UI** | Premium frosted-glass design system with depth, blur, and layered transparency |
| **Dark / Light Mode** | System-aware theme toggle with persistent preference storage |
| **Responsive Layout** | Fully adaptive from mobile to desktop with collapsible sidebar navigation |
| **Markdown Rendering** | Bot responses rendered with `marked.js` and sanitized via `DOMPurify` |
| **Micro-Animations** | Smooth transitions, hover effects, and loading states throughout the interface |

<br />

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────────────┐ │
│  │ HTML5    │  │ Vanilla CSS  │  │ ES6 JavaScript             │ │
│  │ Semantic │  │ Glassmorphic │  │ • DOM Manipulation         │ │
│  │ Markup   │  │ Dark/Light   │  │ • SSE Stream Handling      │ │
│  │          │  │ Responsive   │  │ • JWT Token Management     │ │
│  └──────────┘  └──────────────┘  └────────────────────────────┘ │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP / SSE
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SERVER (Flask + Python)                       │
│                                                                 │
│  ┌─────────────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │  Auth Module     │  │  Chat Engine     │  │  Emotion NLP  │  │
│  │  • JWT Issue     │  │  • SSE Streaming │  │  • BERT Model │  │
│  │  • bcrypt Hash   │  │  • Context Build │  │  • Local GPU/ │  │
│  │  • Google OAuth  │  │  • History CRUD  │  │    CPU Infer  │  │
│  └─────────────────┘  └────────┬─────────┘  └───────────────┘  │
│                                │                                │
└────────────────────────────────┼────────────────────────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              ▼                  ▼                  ▼
   ┌──────────────────┐  ┌─────────────┐  ┌──────────────────┐
   │    MongoDB        │  │  OpenRouter  │  │   Cloudinary     │
   │  • users          │  │  (Gemini     │  │  • Image Upload  │
   │  • chats          │  │   2.5 Flash) │  │  • CDN Delivery  │
   │  • messages       │  │             │  │                  │
   └──────────────────┘  └─────────────┘  └──────────────────┘
```

<br />

## 🚀 Quick Start

### Prerequisites

| Requirement | Purpose |
|---|---|
| [Python 3.8+](https://www.python.org/downloads/) | Runtime environment |
| [MongoDB](https://www.mongodb.com/try/download/community) | Data persistence (local or Atlas) |
| [OpenRouter API Key](https://openrouter.ai/) | Gemini 2.5 Flash access |
| [Cloudinary Account](https://cloudinary.com/) | Image upload storage |

### 1️⃣ Clone & Install

```bash
# Clone the repository
git clone https://github.com/SHUBHAMKUMAR1407/Ask-AI.git
cd Ask-AI

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2️⃣ Configure Environment

Create a `.env` file in the project root:

```env
# ─── Server ───────────────────────────────────────────
SECRET_KEY=your_secure_random_secret_key

# ─── Database ─────────────────────────────────────────
MONGO_URI=mongodb://localhost:27017/

# ─── AI Model (OpenRouter) ────────────────────────────
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxxxxxx

# ─── Image Storage (Cloudinary) ──────────────────────
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ─── Google OAuth (Optional) ─────────────────────────
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 3️⃣ Launch

```bash
python app.py
```

The application will be live at **`http://127.0.0.1:5000`**

> **Note:** On first launch, the BERT emotion model (~500 MB) will be automatically downloaded from Hugging Face.

<br />

## 📁 Project Structure

```
Ask-AI/
│
├── app.py                   # Flask application — routing, auth, streaming, chat engine
├── emotion_model.py         # Local BERT-based emotion classification pipeline
├── requirements.txt         # Python dependencies
├── .env                     # Environment configuration (git-ignored)
├── .gitignore               # Git exclusion rules
│
├── static/
│   ├── style.css            # Complete design system — glassmorphism, dark/light, responsive
│   ├── script.js            # Client-side logic — SSE handling, auth, DOM, chat management
│   └── assets/              # Static media assets
│
├── templates/
│   └── index.html           # Single-page application markup — all modals and components
│
└── full_dataset/            # Training/evaluation data for emotion model
```

<br />

## 📡 API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Create new account | ❌ |
| `POST` | `/api/auth/login` | Login & receive JWT | ❌ |
| `POST` | `/api/auth/reset-password` | Reset password with name verification | ❌ |

### User Profile

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/user/profile` | Get current user profile | ✅ |
| `PUT` | `/api/user/profile` | Update display name / profile picture | ✅ |

### Chat Management

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/chats` | List all user chats | ✅ |
| `POST` | `/api/chats` | Create new chat | ✅ |
| `PUT` | `/api/chats/:id` | Rename a chat | ✅ |
| `DELETE` | `/api/chats/:id` | Delete chat and all messages | ✅ |
| `GET` | `/api/chats/:id/messages` | Get messages for a chat | ✅ |
| `DELETE` | `/api/chats/:id/messages_after/:msg_id` | Truncate messages from a point | ✅ |

### Core

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/chat` | Send message & receive SSE stream | Optional |
| `POST` | `/api/upload` | Upload image to Cloudinary | ✅ |

> All authenticated endpoints require a `Bearer <token>` header.

<br />

## 🛠 Tech Stack

<table>
  <tr>
    <th>Layer</th>
    <th>Technology</th>
    <th>Role</th>
  </tr>
  <tr>
    <td rowspan="3"><strong>Backend</strong></td>
    <td>Python / Flask</td>
    <td>API server, routing, session management</td>
  </tr>
  <tr>
    <td>PyTorch / Transformers</td>
    <td>Local BERT emotion classification</td>
  </tr>
  <tr>
    <td>Gunicorn</td>
    <td>Production WSGI server</td>
  </tr>
  <tr>
    <td rowspan="2"><strong>AI / ML</strong></td>
    <td>Google Gemini 2.5 Flash</td>
    <td>Generative AI via OpenRouter</td>
  </tr>
  <tr>
    <td>BERT (GoEmotions)</td>
    <td>28-class emotion detection</td>
  </tr>
  <tr>
    <td rowspan="2"><strong>Data</strong></td>
    <td>MongoDB</td>
    <td>Users, chats, messages persistence</td>
  </tr>
  <tr>
    <td>Cloudinary</td>
    <td>Image CDN and blob storage</td>
  </tr>
  <tr>
    <td rowspan="3"><strong>Frontend</strong></td>
    <td>HTML5 / CSS3 / ES6 JS</td>
    <td>Single-page application (no framework)</td>
  </tr>
  <tr>
    <td>Marked.js / DOMPurify</td>
    <td>Safe Markdown rendering</td>
  </tr>
  <tr>
    <td>Feather Icons / Google Fonts</td>
    <td>UI iconography and typography</td>
  </tr>
  <tr>
    <td><strong>Auth</strong></td>
    <td>JWT / bcrypt / Authlib</td>
    <td>Token auth, password hashing, OAuth 2.0</td>
  </tr>
</table>

<br />

## 🔮 Roadmap

- [ ] **Voice Integration** — Text-to-Speech for empathetic audio responses
- [ ] **RAG Pipeline** — Upload PDFs and chat directly with your documents
- [ ] **Sentiment Dashboard** — Track emotional trends over time with visual analytics
- [ ] **Multi-Language Support** — Emotion detection and responses in multiple languages
- [ ] **WebSocket Migration** — Replace SSE with WebSockets for bi-directional real-time communication

<br />

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

Please ensure your code follows the existing style and includes relevant documentation.

<br />

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

<br />

---

<div align="center">

**Built with ❤️ by [Shubham Kumar](https://github.com/SHUBHAMKUMAR1407)**

*Creating more empathetic human-computer interactions, one conversation at a time.*

<br />

⭐ Star this repo if you found it helpful!

</div>
