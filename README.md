# 📄 Chat With PDF - Talk to Your Documents

A full-stack RAG-based PDF chatbot that lets you upload any PDF and ask natural-language questions about it, with context-aware answers powered by Google Gemini. Built as a personal project — turning static documents into something you can actually have a conversation with.

💡 Author - [Manmohan Tripathi](https://github.com/manmohanTripathi)

---

## ✅ Overview

A full-stack **Retrieval-Augmented Generation (RAG) platform** for document Q&A:
- Upload any **PDF document** and get it processed in the background
- Ask **natural-language questions** and receive context-aware answers grounded in your document
- View **source page references** alongside every assistant response
- Per-user **document isolation** — each upload gets its own dedicated vector collection
- Background processing via a **job queue**, so uploads never block on parsing/embedding
- Secured with **Clerk authentication**, with chat history scoped per active document

---

## 🛠 Tech Stack

| Category | Technologies Used |
|---|---|
| Frontend | Next.js, React, Tailwind CSS |
| Backend | Node.js, Express.js |
| Authentication | Clerk |
| AI Integration | Google Gemini (chat + embeddings) |
| Orchestration | LangChain |
| Vector Database | Qdrant |
| Job Queue | BullMQ |
| Queue Broker | Redis |
| Metadata Database | MongoDB |
| File Uploads | Multer |
| Containerization | Docker (Qdrant, Redis) |

---

## 📁 Folder Structure

```
chat-with-pdf/
├── client/                            # Next.js frontend
│   ├── .clerk/                        # Clerk local config
│   ├── .next/                         # Next.js build output
│   ├── app/                           # Next.js App Router
│   │   ├── components/                # App-level components
│   │   │   ├── chat.tsx               # Chat interface & message handling
│   │   │   └── file-upload.tsx        # PDF upload component
│   │   ├── favicon.ico                # App favicon
│   │   ├── globals.css                # Global styles
│   │   ├── layout.tsx                 # Root layout (Clerk auth gating)
│   │   └── page.tsx                   # Landing page (upload + chat split view)
│   ├── components/ui/                 # Shared/global UI primitives
│   │   ├── button.tsx                 # Reusable button component
│   │   └── input.tsx                  # Reusable input component
│   ├── lib/                           # Utility libraries
│   ├── node_modules/                  # Dependencies
│   ├── public/                        # Static assets
│   ├── .env                           # Environment variables
│   ├── .gitignore                     # Git ignore rules
│   ├── components.json                # UI component config
│   ├── eslint.config.mjs              # ESLint configuration
│   ├── middleware.ts                  # Clerk auth middleware
│   ├── next.config.ts                 # Next.js configuration
│   ├── package.json                   # Project dependencies
│   └── postcss.config.mjs             # PostCSS configuration
├── server/                            # Express backend
│   ├── models/                        # Mongoose models
│   │   └── document.tsx               # Document metadata schema
│   ├── uploads/                       # Temporary PDF storage
│   ├── index.js                       # API server (upload, chat, documents)
│   └── worker.js                      # Background job processor (parse, chunk, embed)
└── docker-compose.yml                 # Qdrant & Redis service definitions
```

---

## 🚀 Features

### 📤 Upload
- Drag-and-drop or browse to **upload a PDF**
- File is saved to disk and queued for background processing immediately — no waiting on the upload request
- A dedicated **Qdrant collection** is created per uploaded document

### ⚙️ Background Processing
- A **BullMQ worker** picks up each upload job independently of the API server
- PDF is parsed page-by-page and **split into overlapping chunks** for retrieval
- Each chunk is embedded using **Gemini's embedding model** and stored in Qdrant
- Decoupled architecture means large PDFs never block the HTTP request or risk timeouts

### 💬 Chat
- Ask questions about the currently active document in natural language
- The query is embedded and matched against the document's vector collection to retrieve the most relevant chunks
- Retrieved context is passed to **Gemini** to generate a coherent, grounded answer
- Each assistant response shows the **source page numbers** it was generated from

### 🔐 Authentication & Isolation
- All routes are gated behind **Clerk authentication**
- Every uploaded document is tied to a `userId` and stored with its own collection, keeping documents scoped per user
- Switching the active document automatically resets the chat view

### 📜 Document History
- Every uploaded document is recorded with its filename and collection reference
- Users can retrieve their list of previously uploaded documents at any time

---

## ⚙️ Setup Guide

**1. Clone the repository**
```bash
git clone https://github.com/your-username/chat-with-pdf.git
cd chat-with-pdf
```

**2. Start supporting services (Qdrant & Redis)**
```bash
docker-compose up -d
```

**3. Install server dependencies**
```bash
cd server
npm install
```

**4. Configure server environment**

Create a `.env` file inside `server/`:
```
GEMINI_API_KEY=your_google_gemini_api_key
MONGODB_URL=your_mongodb_connection_string
QDRANT_URL=http://localhost:6333
REDIS_PORT=6379
```

**5. Start the API server**
```bash
node index.js
```

**6. Start the background worker** (in a separate terminal)
```bash
node worker.js
```

**7. Install client dependencies**
```bash
cd ../client
npm install
```

**8. Configure client environment**

Create a `.env` file inside `client/`:
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

Get your Clerk keys from [Clerk Dashboard](https://clerk.com) and your Gemini API key from [Google AI Studio](https://aistudio.google.com).

**9. Start the development server**
```bash
npm run dev
```
App runs at `http://localhost:3000`

---

## 📌 API Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload/pdf` | Upload a PDF and queue it for processing |
| GET | `/chat` | Send a query and get a context-aware answer |
| GET | `/documents` | Fetch the current user's uploaded documents |

---

## 🗂 Core Pipeline

| # | Stage | Description |
|---|---|---|
| 1 | Upload | PDF saved to disk via Multer, job queued via BullMQ |
| 2 | Load | PDF parsed page-by-page using LangChain's `PDFLoader` |
| 3 | Split | Pages split into overlapping chunks via `CharacterTextSplitter` |
| 4 | Embed | Each chunk embedded using Gemini's embedding model |
| 5 | Store | Embeddings written into a dedicated Qdrant collection |
| 6 | Retrieve | User query embedded and matched against the document's collection |
| 7 | Generate | Retrieved context + query passed to Gemini for a final answer |

---

## 🤝 Contributing

1. Fork the repository
2. Create a new branch (`feature/new-feature`)
3. Commit changes and push
4. Open a PR 🎉

---

## 📄 License

Built as a Personal Project — making document Q&A accessible to every reader.

*From research papers to contracts to textbooks — Chat With PDF turns any document into a conversation.*
