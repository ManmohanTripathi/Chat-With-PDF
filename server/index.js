require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const mongoose = require('mongoose');
const DocumentModel = require('./models/document');


const {Queue} = require("bullmq");
const { QdrantVectorStore } = require ("@langchain/qdrant");
const  { Document } = require ("@langchain/core/documents");
const { GoogleGenerativeAIEmbeddings } = require( "@langchain/google-genai");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

const queue = new Queue("file-upload-queue",
  {connection:
    {
      host: 'localhost',
      port: process.env.REDIS_PORT
    },
  }
);




const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, `${uniqueSuffix}-${file.originalname}`)
  }
});


const upload = multer({ storage: storage})

const app = express()
app.use(cors());

mongoose.connect(process.env.MONGODB_URL);

app.get('/chat',async (req,res)=>{
  const userId = req.headers['x-user-id']
  const userQuery = req.query.message;
  const collectionName = req.query.collection;
  if (!collectionName)
    return res.status(400).json({ error: "collection missing" });
  const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-embedding-001",
});
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
  embeddings,
  {
    url: process.env.QDRANT_URL, // qdrant docker
    collectionName,
  }); 
  const ret = vectorStore.asRetriever({
    k:2,
  });
  const result = await ret.invoke(userQuery);
  const context = result.map(d => d.pageContent).join("\n\n");
  const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash", // fast + cheap
});
  const SYSTEM_PROMPT=`You are a helpful AI assistant who answers the user query based on the available context from PDF file. For the question given below return a coherent article based on the context provided
  Question:
${userQuery}
  Context:
  ${context}`

  const chatresult = await model.invoke(SYSTEM_PROMPT);
  return res.json({
    message: chatresult.content,
    docs: result,
  });
});

app.post('/upload/pdf', upload.single('pdf'), async (req,res) =>{
  const  userId  = req.headers['x-user-id'];
  const collectionName = `pdf-${Date.now()}-${req.file.originalname}`
  await queue.add('file-ready', JSON.stringify({
    filename: req.file.originalname,
    destination: req.file.destination,
    path: req.file.path,
    collectionName
  })) ; 
  await DocumentModel.create({
  userId,
  fileName: req.file.originalname,
  collectionName: collectionName
});
  return res.json({
    message : 'upload',
    collectionName,
  });
});

app.get('/documents', async (req,res)=>{
  const userId  = req.headers['x-user-id'];

  const docs = await DocumentModel.find({ userId });

  res.json(docs);
});
app.listen(8000, ()=> console.log(`server started on PORT: ${8000}`))