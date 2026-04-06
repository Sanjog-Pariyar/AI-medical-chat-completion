# Agent Guidelines for Medical Chat Application

## Project Overview

This is a medical disease information chat application with:
- **Frontend**: Next.js (TypeScript)
- **Backend**: Go (API server)
- **Database**: PostgreSQL (Docker)
- **AI**: Ollama with `gemma2:2b` model for disease information queries

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        docker-compose                        │
│  ┌───────────┐  ┌──────────────┐  ┌──────────────────────┐ │
│  │ postgres  │  │   backend    │  │      frontend         │ │
│  │  :5432    │◀─│    :8080     │  │        :3000         │ │
│  └───────────┘  └──────┬───────┘  └──────────┬───────────┘ │
│         │              │                      │            │
│         └──────────────┴──────────────────────┘            │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │            host.docker.internal:11434                  │  │
│  │                    (Ollama - local)                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Docker Commands

```bash
# Start all services (in project root)
docker compose up -d

# Start with rebuild
docker compose up -d --build

```go
import (
    // Standard library
    "encoding/json"
    "net/http"

    // Third-party
    "github.com/gorilla/mux"
    "github.com/jmoiron/sqlx"
    _ "github.com/lib/pq"

    // Internal
    "medical-chat/internal/handlers"
    "medical-chat/internal/models"
)
```

---

## Medical Disclaimer Requirements

All AI responses MUST include:

```
⚠️ Medical Disclaimer: This information is for educational purposes only 
and should not be considered medical advice. Always consult a qualified 
healthcare professional for diagnosis and treatment.
```

---

## API Endpoints

### Backend (Go)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check + Ollama connectivity |
| `/api/sessions` | GET | List all chat sessions |
| `/api/sessions` | POST | Create new chat session |
| `/api/sessions/{id}/messages` | GET | Get messages for session |
| `/api/sessions/{id}/messages` | POST | Send message, returns AI response |
