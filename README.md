# QuickGPT

QuickGPT is a full-stack AI chatbot application with text generation, image generation, chat history, community image publishing, user authentication, and credit-based usage.

## Project Overview

QuickGPT is built as a React single-page frontend and an Express API backend. Authenticated users can create chats, send text prompts, generate images, publish generated images to a community gallery, and purchase credits through Stripe Checkout.

The backend stores users, chats, messages, and credit purchase transactions in MongoDB. AI text generation is handled through the OpenAI SDK configured for the Gemini API compatibility endpoint. Image generation and uploaded image hosting use ImageKit.

## Features

- User registration and login
- JWT-based protected API access
- Chat creation, retrieval, selection, search, and deletion
- Text prompt submission and AI response rendering
- Markdown rendering for assistant messages
- Prism code highlighting for message content
- Image generation mode
- Optional publishing of generated images
- Community image gallery
- Credit balance display
- Credit plan listing
- Stripe Checkout credit purchase flow
- Stripe webhook handling for completed payments
- Light and dark theme support
- Responsive sidebar navigation
- API Rate Limiting (Login, AI Text/Image Generations, Credit Purchases)
- Request body validation using Zod Schemas
- Global Express error handling and structured JSON logging
- Docker and Docker Compose containerization support

## Architecture Overview

```text
Browser
  |
  | React + Axios
  v
Frontend SPA (ai_chatbot)
  |
  | REST API requests with optional Bearer JWT
  v
Backend API (server)
  |
  | Mongoose
  v
MongoDB

Backend integrations:
  - Gemini API through OpenAI SDK
  - ImageKit for generated image delivery and upload
  - Stripe Checkout and Stripe webhooks
```

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- Axios
- Tailwind CSS v4
- React Hot Toast
- React Markdown
- PrismJS
- Moment

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose
- JSON Web Token
- bcryptjs
- CORS
- dotenv
- Axios
- OpenAI SDK
- ImageKit
- Stripe
- express-rate-limit (Rate Limiting)
- Zod (Request payload schema validation)

### Containerization

- Docker
- Docker Compose

### Deployment

- Vercel configuration exists for both frontend and backend.
- Frontend routes are rewritten to `/` for single-page app routing.
- Backend is configured to run `server.js` through `@vercel/node`.

## Project Structure

```text
Ai_chatbot
├── README.md
├── .gitignore
├── docker-compose.yml
├── ai_chatbot
│   ├── README.md
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   ├── index.html
│   ├── public
│   │   └── favicon.svg
│   └── src
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── Context
│       ├── Components
│       ├── Pages
│       └── assets
└── server
    ├── Dockerfile
    ├── .dockerignore
    ├── package.json
    ├── server.js
    ├── vercel.json
    ├── configs
    ├── controllers
    ├── middlewares
    │   ├── auth.js
    │   ├── errorHandler.js
    │   ├── rateLimiters.js
    │   └── validate.js
    ├── models
    ├── routes
    ├── utils
    │   └── logger.js
    └── validations
        └── apiValidation.js
```

## Frontend

The frontend lives in `ai_chatbot`.

Main frontend files:

- `src/main.jsx`: React entry point with `BrowserRouter` and `AppContextProvider`.
- `src/App.jsx`: App shell and route definitions.
- `src/Context/AppContext.jsx`: Global user, chat, theme, token, Axios, and navigation state.
- `src/Components/Sidebar.jsx`: Chat list, navigation, search, theme toggle, credits, logout.
- `src/Components/Chatbox.jsx`: Prompt input, message list, text/image mode, publish option.
- `src/Components/Message.jsx`: User and assistant message rendering.
- `src/Pages/Login.jsx`: Login and registration form.
- `src/Pages/Credits.jsx`: Credit plan display and Stripe purchase flow.
- `src/Pages/Community.jsx`: Public image gallery.
- `src/Pages/Loading.jsx`: Loading and redirect screen.

Frontend routes:

| Route | Page |
| --- | --- |
| `/` | Chatbox |
| `/credits` | Credits |
| `/community` | Community |
| `/loading` | Loading |

## Backend

The backend lives in `server`.

Main backend files:

- `server.js`: Express app setup, middleware, routes, database connection, and server listener.
- `configs/db.js`: MongoDB connection.
- `configs/openai.js`: OpenAI SDK client configured for Gemini API.
- `configs/imageKit.js`: ImageKit client configuration.
- `middlewares/auth.js`: JWT authentication middleware.
- `middlewares/errorHandler.js`: Express global error handling and 404 handler.
- `middlewares/rateLimiters.js`: Rate limiters for endpoints (login, AI generation, purchase).
- `middlewares/validate.js`: Request validation middleware using Zod.
- `controllers/userController.js`: Registration, login, user data, and published image aggregation.
- `controllers/chatController.js`: Chat creation, retrieval, and deletion.
- `controllers/messageController.js`: Text and image message handling.
- `controllers/creditController.js`: Credit plans and Stripe Checkout session creation.
- `controllers/webhooks.js`: Stripe webhook processing.
- `utils/logger.js`: Centralized error logging format.
- `validations/apiValidation.js`: Zod schemas for all validated API routes.

## API Overview

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/` | No | Server health response |
| POST | `/api/user/register` | No | Register a user |
| POST | `/api/user/login` | No | Log in a user |
| GET | `/api/user/data` | Yes | Fetch authenticated user data |
| GET | `/api/user/published-images` | No | Fetch published community images |
| GET | `/api/chat/create` | Yes | Create a new chat |
| GET | `/api/chat/get` | Yes | Fetch user chats |
| POST | `/api/chat/delete` | Yes | Delete a chat |
| POST | `/api/message/text` | Yes | Send text prompt and receive AI reply |
| POST | `/api/message/image` | Yes | Generate image reply |
| GET | `/api/credit/plan` | No | Fetch credit plans |
| POST | `/api/credit/purchase` | Yes | Create Stripe Checkout session |
| POST | `/api/stripe` | No | Stripe webhook endpoint |

## Database Models

### User

Stores registered users.

Important fields:

- `name`
- `email`
- `password`
- `credits`

### Chat

Stores user chats and embedded messages.

Important fields:

- `userId`
- `userName`
- `name`
- `messages`
- `createdAt`
- `updatedAt`

Message fields:

- `isImage`
- `isPublished`
- `role`
- `content`
- `timeStamp`

### Transaction

Stores credit purchase transactions.

Important fields:

- `userId`
- `planId`
- `amount`
- `credits`
- `isPaid`
- `createdAt`
- `updatedAt`

## Environment Variables

### Frontend

Create an `.env` file inside `ai_chatbot`.

```env
VITE_SERVER_URL=http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `VITE_SERVER_URL` | Backend API base URL used by Axios |

### Backend

Create an `.env` file inside `server`.

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
MOCK_PAYMENTS=true
```

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `GEMINI_API_KEY` | API key used by the OpenAI SDK client |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit URL endpoint |
| `STRIPE_SECRET_KEY` | Stripe server secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `MOCK_PAYMENTS` | Set to `true` to enable authenticated development payment mocking, bypassing Stripe APIs |

## Local Setup

### Prerequisites

- Node.js
- npm
- MongoDB connection string
- Gemini API key
- ImageKit credentials
- Stripe secret key and webhook secret

### Install Frontend Dependencies

```bash
cd ai_chatbot
npm install
```

### Install Backend Dependencies

```bash
cd server
npm install
```

### Run Backend

```bash
cd server
npm run server
```

The backend uses `PORT` from the environment, or `3000` if no port is provided.

### Run Frontend

```bash
cd ai_chatbot
npm run dev
```

### Run with Docker Compose

Ensure Docker Desktop is installed and running, then execute:

```bash
docker-compose up --build
```

This will run the frontend at `http://localhost:4173` and the backend at `http://localhost:3000`. You will need to define your environment variables either in your system environment or inside `server/.env` and `ai_chatbot/.env`.

## Build Commands

Frontend production build:

```bash
cd ai_chatbot
npm run build
```

Backend production start:

```bash
cd server
npm start
```

## Deployment

### Frontend Deployment

The frontend contains `ai_chatbot/vercel.json`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```

This supports React Router routes in a Vercel-hosted single-page application.

### Backend Deployment

The backend contains `server/vercel.json`, configured to deploy `server.js` using `@vercel/node` and route incoming requests to the Express app.

Required backend environment variables must be configured in the deployment environment.

## Screenshots

Add screenshots in this section when available.

### Login

Placeholder for login screen screenshot.

### Chat

Placeholder for chat interface screenshot.

### Image Generation

Placeholder for image generation screenshot.

### Community Images

Placeholder for community gallery screenshot.

### Credits

Placeholder for credits page screenshot.

