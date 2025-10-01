require("dotenv").config();
const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs").promises;
const { Pinecone } = require("@pinecone-database/pinecone");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ dest: "uploads/" });

// 🔹 Initialize Pinecone
const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const index = pc.Index("pdf"); // Ensure index name matches your Pinecone setup

// 🔹 Function to split text into chunks
const chunkText = (text, chunkSize = 500, chunkOverlap = 20) => {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.substring(start, end));
    start += chunkSize - chunkOverlap; // Move the start index forward with overlap
  }

  return chunks;
};
async function loadPipeline() {
  const { pipeline } = await import("@xenova/transformers"); // Dynamic import
  return pipeline;
}

async function getEmbeddings(sentences) {
  const pipeline = await loadPipeline(); // Wait for the pipeline function to be available
  const embedder = await pipeline(
    "feature-extraction",
    "Xenova/all-MiniLM-L6-v2"
  );

  const embeddings = await embedder(sentences, {
    pooling: "mean",
    normalize: true,
  });

  return embeddings;
}

// 🔹 Upload PDF, extract text, and store embeddings in Pinecone
app.post("/upload", upload.single("file"), async (req, res) => {
  let curitem = {};
  try {
    const pdfData = await pdfParse(await fs.readFile(req.file.path));
    const textChunks = chunkText(pdfData.text);
    let tempindex = 0;
    for (const item of textChunks) {
      tempindex++;
      const embedding = await getEmbeddings(item);
      curitem = {
        id: req.file.filename + "_" + Date.now() + "_" + tempindex,
        values: Object.values(embedding?.data) || [], // Ensure values is an array
        metadata: {
          text: item,
        },
      };
      await index.upsert([curitem]);
    }

    console.log("GOT EM");
    res.json({ message: "Success to process embeddings" });
  } catch (e) {
    console.log("Error:", e);
    res.status(500).json({ message: e.toString(), data: curitem });
  }
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY); // Set your API key

app.get("/query", async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: "Query is required" });

    // Generate embedding for query
    const queryEmbedding = await getEmbeddings(query);
    if (!queryEmbedding) {
      return res
        .status(500)
        .json({ error: "Failed to generate query embedding" });
    }

    // Search vector database for relevant content
    const results = await index.query({
      topK: 30,
      vector: Object.values(queryEmbedding?.data),
      includeMetadata: true,
    });

    if (!results.matches || results.matches.length === 0) {
      return res.json({ response: "No relevant results found." });
    }

    // Retrieve matched text content

    const retrievedTexts =
      results?.matches
        ?.map((match) => match.metadata?.text ?? "")
        .filter(Boolean) ?? [];
    const context = retrievedTexts.join("\n");

    // **Use Gemini LLM to generate a response**
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `
      You are an AI assistant with deep knowledge of programming. 
      Given the following context and user query, generate a well-structured response.
      **Context:** ${context}.
      **User Query:** ${query}.
      talk like you aren't a agent but a real programmer but dont tell that you are a programmer in response.
      if you are providing code wrap it with <code></code> tag else ignore this command.
      if you dont have context answer from general knowlegde
    `;

    console.log(prompt);

    const result = await model.generateContent(prompt);
    const geminiResponse = result.response.text();

    res.json({
      response: geminiResponse,
      context: retrievedTexts,
      vectorData: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error processing query" });
  }
});

app.listen(3001, () => console.log("Server running on port 3001"));
