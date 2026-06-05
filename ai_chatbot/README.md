# QuickGPT Frontend

This folder contains the React frontend for QuickGPT.

QuickGPT is a full-stack AI chatbot application with text generation, image generation, chat history, community image publishing, authentication, and credit purchasing.

For the complete project documentation, setup instructions, architecture overview, backend details, environment variables, and deployment notes, see the root project README:

```text
../README.md
```

## Frontend Stack

- React
- Vite
- React Router
- Axios
- Tailwind CSS
- React Hot Toast
- React Markdown
- PrismJS
- Moment

## Available Commands

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Run ESLint:

```bash
npm run lint
```

Preview the production build:

```bash
npm run preview
```

## Docker Setup

Build and run the frontend inside a Docker container:

```bash
docker build -t quickgpt-frontend .
docker run -p 4173:4173 quickgpt-frontend
```
