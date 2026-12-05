# AI ChatBot — Java Full-Stack College Project

## Stack
- Java 17+
- Spring Boot 3.4.5, Spring Web, Spring Security, Spring Data MongoDB, Validation
- JWT authentication (JJWT)
- React + Vite
- MongoDB
- OpenAI Chat Completions API (optional; local fallback works without a key)

## 1. Requirements
Install Java 17 or newer, Maven 3.9+, Node.js 20+, and MongoDB (local) OR create a MongoDB Atlas database.

## 2. Configure backend
Open `backend/src/main/resources/application.properties`.
- Local MongoDB: default URI is `mongodb://localhost:27017/aichatbot`
- Atlas: replace `spring.data.mongodb.uri` with your Atlas connection string.
- Optional AI: set environment variable `OPENAI_API_KEY` to your API key. Without it, the chatbot uses a built-in demo response engine.

## 3. Run backend (Terminal 1)
```bash
cd backend
mvn spring-boot:run
```
Backend: http://localhost:8080

## 4. Run frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## 5. Test
1. Register with a name, email and password (minimum 6 characters).
2. Log in.
3. Send a message. A conversation is created automatically.
4. Click a conversation in the sidebar to load its history.
5. Log out and log in again; data remains in MongoDB.

## API
- `POST /api/auth/register` — `{ "name":"Demo User", "email":"demo@example.com", "password":"password123" }`
- `POST /api/auth/login` — `{ "email":"demo@example.com", "password":"password123" }`
- `POST /api/chat` — authenticated; `{ "conversationId":null, "message":"Hello" }`
- `GET /api/chat/conversations` — authenticated
- `GET /api/chat/{conversationId}` — authenticated

## Important notes
- Never commit your API key or MongoDB credentials to GitHub.
- The built-in fallback is for demonstration and does not call a real AI model. For AI-generated answers, configure `OPENAI_API_KEY`.
- This is a college demonstration starter, not a production-ready service. Before public deployment, add rate limiting, email verification, stronger operational logging, and production secrets management.
