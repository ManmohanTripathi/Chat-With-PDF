# 📄 Chat with PDF – GenAI RAG App

AI-powered chatbot that answers questions from uploaded PDFs using Retrieval-Augmented Generation (RAG).

## 🚀 Features
- PDF upload
- Vector search using Qdrant
- Gemini embeddings + LLM
- Clerk authentication
- Multi-document support
- Per-user collections

## 🛠 Tech Stack
Frontend: Next.js, React, Tailwind  
Backend: Express.js  
Vector DB: Qdrant  
Database: MongoDB  
Queue: BullMQ + Redis  
Auth: Clerk  

## ⚙️ Setup

### 1. Clone
git clone <repo-url>

### 2. Install
cd client && npm install
cd server && npm install

### 3. Setup env
cp .env.example .env

### 4. Start services
docker run -p 6333:6333 qdrant/qdrant
redis-server

### 5. Run
npm run dev