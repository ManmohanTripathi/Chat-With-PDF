require("dotenv").config();
const { Worker } = require( 'bullmq');
const { QdrantVectorStore } = require ("@langchain/qdrant");
const  { Document } = require ("@langchain/core/documents");
const { GoogleGenerativeAIEmbeddings } = require( "@langchain/google-genai");
const { PDFLoader } = require( "@langchain/community/document_loaders/fs/pdf");
const { CharacterTextSplitter } = require("@langchain/textsplitters");
const worker = new Worker('file-upload-queue', async job => {
    console.log(`Job:`, job.data);
    const data = JSON.parse(job.data);
    const loader = new PDFLoader(data.path);
    const docs = await loader.load();
    const splitter = new CharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
});

const splitDocs = await splitter.splitDocuments(docs);
  
const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-embedding-001",
});
const vectorStore = await QdrantVectorStore.fromExistingCollection(
  embeddings,
  {
    url: "http://localhost:6333", // qdrant docker
    collectionName: data.collectionName,
  }
);
 await vectorStore.addDocuments(splitDocs);
console.log("All docs are added");
}, 
    { concurrency: 100, connection:{
            host: 'localhost',
            port: '6379'
        },
    }
);