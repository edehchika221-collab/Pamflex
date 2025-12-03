import { GoogleGenAI } from "@google/genai";
import { Pinecone } from "@pinecone-database/pinecone";

// Load keys from environment
// Note: When running in Node, make sure process.env is populated (e.g. via dotenv or command line)
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const PINECONE_INDEX = process.env.PINECONE_INDEX;

if (!process.env.API_KEY || !PINECONE_API_KEY || !PINECONE_INDEX) {
  const msg = "Missing required API keys (API_KEY, PINECONE_API_KEY, PINECONE_INDEX)";
  console.error(msg);
  throw new Error(msg);
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const pc = new Pinecone({ apiKey: PINECONE_API_KEY });
const index = pc.index(PINECONE_INDEX);

// Sample documents for Pamflex knowledge base
const documents = [
  { 
    id: "info-1", 
    text: "Pamflex is a next-generation search interface founded in 2025. It prioritizes minimalist design and fast, accurate citations." 
  },
  { 
    id: "info-2", 
    text: "The platform uses Gemini 2.5 Flash for high-speed reasoning and text-embedding-004 for semantic search grounding." 
  },
  { 
    id: "info-3", 
    text: "Users can navigate between Home, Discover, and Saved (Library) views using the sidebar." 
  },
  { 
    id: "tech-1", 
    text: "To ingest data, use the provided scripts/ingest.mjs utility. It automatically embeds text and upserts vectors to Pinecone." 
  }
];

async function ingest() {
  console.log("Starting ingestion...");

  const records = [];

  for (const doc of documents) {
    console.log(`Embedding doc: ${doc.id}`);
    const res = await ai.models.embedContent({
      model: "text-embedding-004",
      content: { parts: [{ text: doc.text }] }
    });

    const values = res.embedding?.values;

    if (values) {
      records.push({
        id: doc.id,
        values: values,
        metadata: { text: doc.text }
      });
    }
  }

  if (records.length > 0) {
    await index.upsert(records);
    console.log(`Successfully indexed ${records.length} documents into '${PINECONE_INDEX}'.`);
  } else {
    console.log("No records to index.");
  }
}

ingest().catch((err) => {
  console.error("Ingestion failed:", err);
  process['exit'](1);
});