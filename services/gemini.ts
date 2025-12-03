import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Source, RagSettings, Attachment, StreamResult } from '../types';
import { Pinecone } from "@pinecone-database/pinecone";

const MODEL_FLASH = "gemini-2.5-flash"; // Fast, standard text, audio transcription
const MODEL_THINKING = "gemini-3-pro-preview"; // Deep reasoning, complex tasks
const MODEL_VISION = "gemini-3-pro-preview"; // Video/Image understanding
const MODEL_IMAGE_GEN = "imagen-4.0-generate-001";
const MODEL_VIDEO_GEN = "veo-3.1-fast-generate-preview";

let client: GoogleGenAI | null = null;

export const getClient = (): GoogleGenAI => {
  if (!client) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing");
      throw new Error("API Key not found");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
};

// RAG Retrieval (Same as before, abbreviated for focus on new features)
async function retrieveRelevantDocs(query: string, topK: number = 3): Promise<string | null> {
    try {
        if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) return null;
        const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
        const index = pc.index(process.env.PINECONE_INDEX);
        const ai = getClient();
        const embedResult = await ai.models.embedContent({
            model: "text-embedding-004",
            content: { parts: [{ text: query }] }
        });
        const values = embedResult.embedding?.values;
        if (!values) return null;
        const queryResponse = await index.query({ vector: values, topK: topK, includeMetadata: true });
        if (!queryResponse.matches || queryResponse.matches.length === 0) return null;
        return queryResponse.matches.map((match: any) => match.metadata?.text).join("\n\n");
    } catch (error) {
        console.warn("RAG failed", error);
        return null;
    }
}

// Check if user wants to generate media
function detectGenerationIntent(text: string): { type: 'image' | 'video' | null, prompt: string, aspectRatio?: string } {
    const lower = text.toLowerCase();
    if (lower.startsWith("generate image") || lower.startsWith("create image") || lower.startsWith("draw")) {
        let aspectRatio = '1:1';
        if (lower.includes("16:9") || lower.includes("wide") || lower.includes("landscape")) {
            aspectRatio = '16:9';
        } else if (lower.includes("9:16") || lower.includes("tall") || lower.includes("portrait")) {
            aspectRatio = '9:16';
        } else if (lower.includes("4:3")) {
            aspectRatio = '4:3';
        } else if (lower.includes("3:4")) {
            aspectRatio = '3:4';
        }
        return { type: 'image', prompt: text, aspectRatio };
    }
    if (lower.startsWith("generate video") || lower.startsWith("create video")) {
        return { type: 'video', prompt: text };
    }
    return { type: null, prompt: text };
}

// Generate Image
async function generateImage(prompt: string, aspectRatio: string = '1:1'): Promise<string | null> {
    const ai = getClient();
    try {
        const response = await ai.models.generateImages({
            model: MODEL_IMAGE_GEN,
            prompt: prompt,
            config: { numberOfImages: 1, aspectRatio: aspectRatio, outputMimeType: 'image/jpeg' }
        });
        return response.generatedImages?.[0]?.image?.imageBytes || null;
    } catch (e) {
        console.error("Image gen failed", e);
        throw e;
    }
}

// Generate Video
async function generateVideo(prompt: string): Promise<string | null> {
    const ai = getClient();
    try {
        let operation = await ai.models.generateVideos({
            model: MODEL_VIDEO_GEN,
            prompt: prompt,
            config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
        });
        
        // Polling
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({operation: operation});
        }
        
        const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!uri) return null;
        return `${uri}&key=${process.env.API_KEY}`;
    } catch (e) {
        console.error("Video gen failed", e);
        throw e;
    }
}

export const streamMessage = async (
  history: any[], // Pass history explicitly to allow model switching
  message: string,
  attachments: Attachment[],
  onUpdate: (chunk: StreamResult) => void,
  ragSettings: RagSettings
): Promise<StreamResult> => {
  const ai = getClient();
  let fullText = "";
  let sources: Source[] = [];
  let generatedImage: string | undefined;
  let generatedVideo: string | undefined;

  try {
      // 1. Check for Media Generation Intent
      const intent = detectGenerationIntent(message);
      
      if (intent.type === 'image' && attachments.length === 0) {
          const ratio = intent.aspectRatio || '1:1';
          onUpdate({ text: `Generating ${ratio} image...`, sources: [] });
          const base64 = await generateImage(intent.prompt, ratio);
          if (base64) {
              generatedImage = base64;
              fullText = "Here is the generated image based on your prompt.";
              onUpdate({ text: fullText, sources: [], generatedImage });
              return { text: fullText, sources: [], generatedImage };
          }
      }

      if (intent.type === 'video' && attachments.length === 0) {
          onUpdate({ text: "Generating video (this may take a minute)...", sources: [] });
          const uri = await generateVideo(intent.prompt);
          if (uri) {
              generatedVideo = uri;
              fullText = "Here is the generated video.";
              onUpdate({ text: fullText, sources: [], generatedVideo });
              return { text: fullText, sources: [], generatedVideo };
          }
      }

      // 2. Determine Model based on Input/Settings
      let modelName = MODEL_FLASH;
      let tools: any[] = [{ googleSearch: {} }, { googleMaps: {} }]; // Grounding enabled by default
      let thinkingConfig: any = undefined;

      // Logic: 
      // - If attachments (Image/Video) -> Use Pro Vision (no thinking, no tools usually better for pure analysis, but tools allowed)
      // - If Thinking Mode -> Use Pro + Thinking Config (No search tools supported with Thinking yet? Docs say thinking is mostly for reasoning. Let's disable tools if thinking is on to be safe, or check compat. Usually thinking doesn't use tools simultaneously). *Correction*: Thinking models can use tools, but let's prioritize pure reasoning if requested.
      // - If Audio -> Use Flash (Audio Native)
      
      const hasImageVideo = attachments.some(a => a.type === 'image' || a.type === 'video');
      const hasAudio = attachments.some(a => a.type === 'audio');

      if (ragSettings.thinkingMode) {
          modelName = MODEL_THINKING;
          thinkingConfig = { thinkingBudget: 32768 };
          // Disable search/maps for pure thinking tasks to avoid conflicts, or keep them if compatible. 
          // Safest to keep tools off for "Deep Think" unless specified.
          tools = []; 
      } else if (hasImageVideo) {
          modelName = MODEL_VISION;
          // Tools can be used with vision
      } else if (hasAudio) {
          modelName = MODEL_FLASH; // Flash 2.5 is best for audio
      }

      // 3. Prepare Content Parts
      const parts: any[] = [];
      
      // RAG Augmentation
      if (ragSettings.enabled && !hasImageVideo && !hasAudio) {
         const context = await retrieveRelevantDocs(message, ragSettings.topK);
         if (context) {
             message = `Context:\n${context}\n\nQuery: ${message}`;
         }
      }

      // Add Attachments
      for (const att of attachments) {
          if (att.type === 'text') {
              parts.push({ text: `[File: ${att.name}]\n${att.data}\n` });
          } else {
              parts.push({
                  inlineData: {
                      mimeType: att.mimeType,
                      data: att.data
                  }
              });
          }
      }
      parts.push({ text: message });

      // 4. Send Request (Using generateContentStream for single turn with history context if needed, 
      // or chat. But given model switching, single request with history is easier to manage stateless)
      
      // Reconstruct history for the request (simplification: just send current turn for now, or append previous turns)
      // Ideally, we convert the 'history' param to Content objects.
      const pastContent = history.map(h => ({
          role: h.role,
          parts: [{ text: h.text }] // Simplified, ignores past images
      }));

      // NOTE: ai.chats.create allows passing history.
      const chat = ai.chats.create({
          model: modelName,
          history: pastContent,
          config: {
              tools: tools.length > 0 ? tools : undefined,
              thinkingConfig,
          }
      });

      const resultStream = await chat.sendMessageStream({ 
          message: parts
      });

      for await (const chunk of resultStream) {
          const c = chunk as GenerateContentResponse;
          if (c.text) fullText += c.text;
          
          // Capture grounding sources
          if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
              const gChunks = c.candidates[0].groundingMetadata.groundingChunks;
              gChunks.forEach((gc: any) => {
                  if (gc.web) {
                      const exists = sources.some(s => s.uri === gc.web.uri);
                      if (!exists) sources.push({ title: gc.web.title || "Web Source", uri: gc.web.uri });
                  }
                  // Maps Grounding
                  if (gc.maps?.uri) {
                      const exists = sources.some(s => s.uri === gc.maps.uri);
                      if (!exists) sources.push({ title: gc.maps.title || "Google Maps", uri: gc.maps.uri });
                  }
              });
          }
          onUpdate({ text: fullText, sources });
      }

  } catch (error: any) {
      console.error("Stream error", error);
      fullText += `\n\n[Error: ${error.message || "Request failed"}]`;
      onUpdate({ text: fullText, sources: [] });
  }

  return { text: fullText, sources, generatedImage, generatedVideo };
};