# Pamflex

A fully responsive, modern AI-powered search interface modeled after Perplexity AI. Built with React, Tailwind CSS, and Google Gemini API.

## Features

*   **AI Search Assistant**: Clean, chat-style interface for detailed answers.
*   **Live Streaming**: Real-time text generation from Gemini 2.5 Flash.
*   **Search Grounding**: Citations and sources from Google Search.
*   **RAG Support**: Optional integration with Pinecone for custom knowledge base retrieval.
*   **Local History**: Save and manage interesting conversations.
*   **Responsive Design**: Mobile-friendly UI with Tailwind CSS.

## Prerequisites

*   Node.js 18+
*   Google AI Studio API Key (Get one at [aistudio.google.com](https://aistudio.google.com))
*   (Optional) Pinecone API Key & Index for RAG features

## Local Development

1.  **Clone the repository**

2.  **Install Dependencies**
    Assuming you are using Vite or a similar bundler (recommended for React):
    ```bash
    npm install
    ```

3.  **Environment Variables**
    Create a `.env` file in the root of your project:
    ```env
    # Required
    API_KEY=your_google_ai_studio_key

    # Optional (for RAG/Knowledge Base)
    PINECONE_API_KEY=your_pinecone_key
    PINECONE_INDEX=your_pinecone_index_name
    ```

4.  **Start the Dev Server**
    ```bash
    npm run dev
    ```

## Pinecone RAG Setup (Optional)

To enable the app to answer questions based on specific documents (Retrieval Augmented Generation):

1.  **Create Index**: Go to the Pinecone console and create a serverless index.
    *   **Dimensions**: 768 (for `text-embedding-004`)
    *   **Metric**: Cosine
2.  **Ingest Data**:
    Edit `scripts/ingest.mjs` to add your own documents to the `documents` array.
    Run the ingestion script (ensure your `.env` is loaded or pass keys inline):
    ```bash
    # Using dotenv-cli or similar to load .env
    node --env-file=.env scripts/ingest.mjs
    ```
3.  **Restart App**: The app checks for Pinecone keys on startup.

## Deployment

### Vercel / Netlify

1.  **Push to Git**: Push your code to a repository (GitHub/GitLab/Bitbucket).
2.  **Import Project**: Go to Vercel or Netlify and import your repository.
3.  **Build Settings**:
    *   Framework Preset: Vite (or Create React App depending on your bundler)
    *   Build Command: `npm run build`
    *   Output Directory: `dist` (or `build`)
4.  **Environment Variables**:
    *   Go to the "Settings" > "Environment Variables" section of your deployment.
    *   Add `API_KEY`, and optionally `PINECONE_API_KEY` and `PINECONE_INDEX`.
5.  **Deploy**: Click deploy.

## Important Caveats

### API Security
This project currently uses the Google GenAI SDK client-side for demonstration purposes.
*   **Risk**: Your API Key is exposed to the user's browser network tab.
*   **Production Fix**: For a real production app, move the `services/gemini.ts` logic to a backend server (Node.js/Express, Next.js API Routes, or Edge Functions) to keep your keys secret.

### Streaming
The app uses streaming responses. When deploying to serverless platforms (like Vercel Functions), ensure your timeout limits are high enough if you move logic server-side, though the current client-side implementation avoids server timeouts.

### API Limits
Gemini 2.5 Flash has rate limits. If you encounter 429 errors, you may need to implement exponential backoff or upgrade your tier.