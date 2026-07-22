# Nexora 🚀
### *Premium Enterprise CRM & Multimodal AI RAG Chatbot Platform*

Nexora is an enterprise-grade Customer Relationship Management (CRM) system integrated with a Multimodal Retrieval-Augmented Generation (RAG) AI Assistant. Developed as a full-stack internship project, Nexora streamlines customer relationships, lead generation, deals pipelines, task scheduling, and analytics, while leveraging generative AI to process documents and answer user queries with contextual awareness.

---

## 🏗️ Architecture Overview

The platform uses a **three-tier architecture** with a modular microservice setup:
1. **Frontend**: Interactive Single Page Application (SPA) built with React, Vite, Redux Toolkit, and Tailwind CSS.
2. **Backend Services**: Robust REST API built on Node.js/Express handling data models, authentication, and core CRM pipelines.
3. **AI Chatbot Service**: Python/FastAPI microservice executing document loading, text chunking, vector embedding, and multimodal vision processing.
4. **Database**: MongoDB serving as both the relational-style CRM datastore and a Vector Store for RAG embeddings.

```mermaid
graph TD
    User([User Browser]) <--> |React / RTK Query| FE[Vite / React Frontend]
    FE <--> |JSON API / REST| BE[Node.js / Express Backend]
    FE <--> |HTTP / JSON| PyAPI[Python / FastAPI Chatbot API]
    BE <--> |Mongoose| DB[(MongoDB Database)]
    PyAPI <--> |PyMongo Vector Query| DB
    PyAPI --> |Document Processing| ML[Vision & LLM APIs]
```

---

## ✨ Features & Modules

### 💼 1. CRM & Core Business Modules
* **Lead & Deal Pipeline**: Full lifecycle tracking of business leads. Includes automated validation via Formik & Yup, RTK Query cache synchronization, and status progression metrics.
* **Interactive Kanban Board**: Dynamic task tracking with drag-and-drop capabilities built with React DnD, complete with status tags and inline editing.
* **Quotation Management**: Direct generation and rendering of sales quotations. Features a signature box (`react-signature-canvas`) for instant digital approval.
* **Meetings & Ticketing**: In-app scheduling, ticketing logs, and detailed support tickets to address customer service workflows.
* **Role-Based Access Control (RBAC)**: Fine-grained user roles and permissions configuration to secure sensitive corporate data.

### 📊 2. Executive Analytics Dashboard
* Driven by high-performance **Nivo Charts** and **Ant Design** components.
* Visualizes real-time metrics for:
  * Industry-type conversion rates.
  * Lead count ratios based on deal stages.
  * Staff call/meeting performance metrics.
  * Monthly sales and quotation funnels.

### 🤖 3. Multimodal RAG AI Chatbot
* **Document Ingestion**: Advanced PDF loader and chunker pipelines designed to index reference materials.
* **Multimodal Vision Processing**: Utilizes vision models to auto-caption images and diagrams inside imported documents.
* **Vector Store Integration**: Stores chunks and high-dimensional embeddings inside MongoDB, allowing fast semantic searches.
* **Contextual Response Generation**: Uses a Retrieval-Augmented Generation loop to provide factual responses referencing corporate knowledge bases.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite | Fast, modern UI rendering engine |
| | Redux Toolkit & RTK Query | State management and declarative caching queries |
| | Tailwind CSS v4, Styled-Components | Responsive design framework & scoped styling |
| | Ant Design (antd) v6 | High-quality pre-designed UI elements |
| | Formik & Yup | Form state management and schema validation |
| | Nivo Charts, Lucide Icons | Premium data visualizations and iconography |
| **Backend** | Node.js, Express v5 | RESTful API server structure |
| | Mongoose | ODM schemas for MongoDB document mapping |
| | JWT, Bcrypt | Secure token authentication and credential hashing |
| | Zod | Server-side request schema validation |
| **AI & Chatbot** | Python 3.10+, FastAPI | RAG API service and document processor |
| | PyMongo | Native MongoDB vector queries and indexing |
| | Uvicorn | High-performance ASGI web server |
| **Database** | MongoDB | General storage and high-dimensional vector index |

---

## 🚀 Installation & Local Setup

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **Python** (v3.10 or higher)
* **MongoDB** (Local instance or MongoDB Atlas account)

---

### Step 1: Clone and Set Up the Base Directory
```bash
git clone https://github.com/VivekArote/Nexora.git
cd Nexora
```

---

### Step 2: Set Up Backend Services
1. Navigate to the backend folder:
   ```bash
   cd nexora-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `nexora-backend` root:
   ```env
   PORT=8000
   MONGO_URI=mongodb://localhost:27017/nexora
   JWT_SECRET=your_jwt_secret_key
   # Add other custom parameters if required
   ```
4. Start the Node backend in development mode:
   ```bash
   npm run dev
   ```

---

### Step 3: Set Up the AI Chatbot Microservice
1. Run this service in parallel. Navigate back to the root folder and create a python virtual environment:
   ```bash
   # From project root
   python -m venv .venv
   ```
2. Activate the virtual environment:
   * **Windows (PowerShell)**: `.venv\Scripts\Activate.ps1`
   * **macOS/Linux**: `source .venv/bin/activate`
3. Install Python dependencies:
   ```bash
   pip install -r nexora-backend/chatbot/requirements.txt
   ```
4. Configure Python variables inside `nexora-backend/chatbot/.env`:
   ```env
   MONGO_URI=mongodb://localhost:27017/nexora
   # Add LLM or Gemini API keys here if needed
   ```
5. Start the FastAPI server using the backend script wrapper:
   ```bash
   # Make sure you are in the backend directory
   cd nexora-backend
   npm run chatbot
   ```
   *The chatbot API will start running at `http://localhost:8001`.*

---

### Step 4: Set Up Frontend Application
1. Navigate to the frontend directory:
   ```bash
   cd ../nexora_frontend
   ```
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 🔒 Security & Best Practices
* **Environment Variables**: Never commit `.env` files. Template configuration files are provided as reference patterns.
* **Input Sanitization**: Client forms are validated with Yup schemas, and all server endpoints are protected with Zod validation.
* **Secured API endpoints**: Core routes are protected using JSON Web Tokens (JWT) stored in secure cookies or authorization headers.
