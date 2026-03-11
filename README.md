# Emotion-Aware Gemini Chatbot

A simple, yet visually stunning chatbot web application powered by the **Gemini 2.5 Flash API**. 

The chatbot goes a step further than normal conversations: it analyzes the sentiment/emotion of the user's input before answering, then adjusts its conversational tone based on that emotion (happy, sad, angry, confused, or neutral).

## Features
- **Emotion Detection:** Analyzes input to detect `happy`, `sad`, `angry`, `confused`, or `neutral` emotion tags.
- **Contextual Responses:** Employs empathetic, calming, cheerful, or simplistic tones based on the derived emotion.
- **Premium User Interface:** A gorgeous, glassmorphism-inspired chat UI with a toggleable Dark/Light mode and responsive design.

## Tech Stack
- **Backend:** Python, Flask, Google Generative AI SDK
- **Frontend:** HTML, CSS (Vanilla, Glassmorphism design), JavaScript

## Setup Instructions

### 1. Prerequisites
- Python 3.8+ installed
- A valid Gemini API Key from Google AI Studio.

### 2. Installation
Open your terminal (or command prompt), navigate to this project folder, and run:

```bash
# Optional: Create a virtual environment
python -m venv venv
# Activate the virtual environment (Windows)
venv\Scripts\activate
# Activate the virtual environment (Mac/Linux)
# source venv/bin/activate

# Install the required dependencies
pip install -r requirements.txt
```

### 3. Environment Variables
You need to set your Gemini API key. There are two ways to do this:

**Option A:** Create a `.env` file in the root directory:
```
GEMINI_API_KEY=your_api_key_here
```

**Option B:** Export it directly in your terminal:
*(Windows CMD)*
```cmd
set GEMINI_API_KEY=your_api_key_here
```
*(Windows PowerShell)*
```powershell
$env:GEMINI_API_KEY="your_api_key_here"
```
*(Mac/Linux)*
```bash
export GEMINI_API_KEY="your_api_key_here"
```

### 4. Running the Application
Once dependencies are installed and the API key is set, start the Flask server:

```bash
python app.py
```

The application will now be running on `http://127.0.0.1:5000`.

### 5. Using the Bot
- Open `http://127.0.0.1:5000` in your web browser.
- Type a message that leans heavily into an emotion (e.g., *"I'm so frustrated today!"* or *"I am really confused about math!"*)
- Watch the detected tone appear on the right side above the input box as the bot replies contextually!

## Prompt Structure
The app uses two main prompts:

**Prompt 1 (Emotion Detection):**
```text
Analyze the following text and determine the primary emotion of the user.
You must respond with ONLY ONE of the following exact words depending on the emotion:
- happy
- sad
- angry
- confused
- neutral

Text: "{text}"
Emotion:
```

**Prompt 2 (Response Generation):**
```text
You are a helpful AI chatbot. Respond to the user's message.

Instruction for your response style:
{tone_instructions_based_on_detected_emotion}

User's message: "{text}"
```
