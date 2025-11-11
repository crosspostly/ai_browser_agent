# AI Browser Agent

This project is an AI-powered browser agent that can autonomously understand and execute natural language commands to perform tasks in a web browser. The agent "sees" the screen via screenshots, analyzes the visual content using the Google Gemini 2.5 Pro vision model, generates a sequence of actions (clicks, text input, navigation), and executes them in a simulated browser environment.

The user can interact with the agent via text or voice and receives spoken feedback summarizing the completed tasks.

## ✨ Key Features

- **Natural Language Control**: Give commands in plain English, either by typing or speaking.
- **Visual Analysis**: Uses Gemini 2.5 Pro to understand the content of the browser window from a screenshot.
- **Autonomous Action Planning**: Generates a step-by-step plan (click, type, navigate) to achieve the user's goal.
- **Voice Feedback**: Uses Gemini TTS to provide a spoken summary of its actions.
- **Self-Correction**: Can detect when an action fails, re-analyze the screen, and create a new plan to recover.
- **Streaming Responses**: Provides real-time, word-by-word feedback on its summary.
- **Session Management**: Save and load the agent's state, including logs and conversation history.
- **Debug Mode**: Provides detailed logs with before-and-after screenshots for each action.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **AI Models**:
  - **`gemini-2.5-pro`**: For multimodal analysis (screenshot + text) and action generation.
  - **`gemini-2.5-flash`**: For generating streaming text summaries.
  - **`gemini-2.5-flash-preview-tts`**: for Text-to-Speech voice generation.
- **Environment**: Node.js, Vite for the development server.

## 🚀 Getting Started

Follow these instructions to set up and run the project on your local machine.

### Prerequisites

- **Node.js**: Version 18.x or later. You can download it from [nodejs.org](https://nodejs.org/).
- **npm**: Should be included with your Node.js installation.
- **Google Gemini API Key**:
  1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
  2. Click **Create API key** to get your free key.

### Installation & Setup

1.  **Download or Clone the Code**
    Download all the project files into a single folder on your computer.

2.  **Install Dependencies**
    Open your terminal, navigate to the project directory, and run:
    ```bash
    npm install
    ```

3.  **Set Up Environment Variables**
    In the root of the project folder, create a new file named `.env`. Add your Gemini API key to this file:
    ```
    API_KEY=YOUR_GEMINI_API_KEY_HERE
    ```
    **Important**: The project is configured to read this specific variable name.

4.  **Run the Application**
    Once the dependencies are installed and the API key is set, run the following command in your terminal:
    ```bash
    npm run dev
    ```
    This will start the local development server. You should see output similar to this:
    ```
    ➜  Local:   http://localhost:5173/
    ```

5.  **Open in Browser**
    Open your web browser (Google Chrome is recommended for the best Web Speech API support) and navigate to the local URL provided (e.g., `http://localhost:5173`).

## 🎮 How to Use

- **Give a Command**: Type a command into the "Command" text area (e.g., `Log in with username "admin" and password "password123"`) or click the microphone icon to speak your command.
- **Use Examples**: Click one of the "Try an example" buttons to pre-fill the command input.
- **Submit**: Press the "Submit" button or hit `Enter` (without `Shift`) in the text area.
- **Observe**: Watch the agent execute the plan in the "Browser View" and see a detailed log in the "Activity Log".
- **Agent Response**: Read the agent's real-time summary in the "Agent Response" panel.
- **Settings**:
  - **Voice**: Choose between a male (Kore) or female (Puck) voice for TTS feedback.
  - **Debug Mode**: Toggle to see before-and-after screenshots for every action in the log.
- **Session Control**: Use the save and load icons to manage your session state.

## 🚧 Project Status & Next Steps

This project is currently a fully interactive **proof-of-concept** that runs in a **simulated browser environment**. The `utils/browser.ts` file contains a state machine that mimics a real website's behavior, allowing for a complete feedback loop for development and testing.

The next major step is to connect this frontend to a backend service that can control a real browser instance using a tool like **Playwright** or **Puppeteer**.
