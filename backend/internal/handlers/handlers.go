package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"medical-chat/internal/models"
	"medical-chat/internal/ollama"

	"github.com/gorilla/mux"
	"github.com/jmoiron/sqlx"
)

type Handler struct {
	db           *sqlx.DB
	ollamaClient *ollama.Client
}

func NewHandler(router *mux.Router, db *sqlx.DB, ollamaClient *ollama.Client) {
	h := &Handler{
		db:           db,
		ollamaClient: ollamaClient,
	}

	router.HandleFunc("/health", h.HealthCheck).Methods(http.MethodGet)
	router.HandleFunc("/api/sessions", h.ListSessions).Methods(http.MethodGet)
	router.HandleFunc("/api/sessions", h.CreateSession).Methods(http.MethodPost)
	router.HandleFunc("/api/sessions/{id}/messages", h.GetMessages).Methods(http.MethodGet)
	router.HandleFunc("/api/sessions/{id}/messages", h.SendMessage).Methods(http.MethodPost)
}

func (h *Handler) HealthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	response := map[string]interface{}{
		"status":      "ok",
		"ollama":      "unknown",
		"ollama_host": h.ollamaClient.GetHost(),
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	ollamaStatus := "connected"
	if err := h.ollamaClient.HealthCheck(ctx); err != nil {
		ollamaStatus = fmt.Sprintf("error: %v", err)
	}
	response["ollama"] = ollamaStatus

	json.NewEncoder(w).Encode(response)
}

func (h *Handler) ListSessions(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var sessions []models.Session
	err := h.db.Select(&sessions, `
		SELECT id, title, created_at, updated_at 
		FROM sessions 
		ORDER BY updated_at DESC
	`)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "Failed to fetch sessions: %v"}`, err), http.StatusInternalServerError)
		return
	}

	if sessions == nil {
		sessions = []models.Session{}
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"sessions": sessions,
	})
}

func (h *Handler) CreateSession(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req models.CreateSessionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		req = models.CreateSessionRequest{}
	}

	title := req.Title
	if title == "" {
		title = "New Chat"
	}

	var session models.Session
	err := h.db.QueryRow(`
		INSERT INTO sessions (title) 
		VALUES ($1) 
		RETURNING id, title, created_at, updated_at
	`, title).Scan(&session.ID, &session.Title, &session.CreatedAt, &session.UpdatedAt)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "Failed to create session: %v"}`, err), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(models.CreateSessionResponse{
		ID:    session.ID,
		Title: session.Title,
	})
}

func (h *Handler) GetMessages(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	sessionID := mux.Vars(r)["id"]

	var messages []models.Message
	err := h.db.Select(&messages, `
		SELECT id, session_id, role, content, created_at 
		FROM messages 
		WHERE session_id = $1 
		ORDER BY created_at ASC
	`, sessionID)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "Failed to fetch messages: %v"}`, err), http.StatusInternalServerError)
		return
	}

	if messages == nil {
		messages = []models.Message{}
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"messages": messages,
	})
}

func (h *Handler) SendMessage(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	sessionID := mux.Vars(r)["id"]

	var req models.SendMessageRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error": "Invalid request body"}`, http.StatusBadRequest)
		return
	}

	if req.Content == "" {
		http.Error(w, `{"error": "Message content is required"}`, http.StatusBadRequest)
		return
	}

	var sessionExists bool
	err := h.db.Get(&sessionExists, "SELECT EXISTS(SELECT 1 FROM sessions WHERE id = $1)", sessionID)
	if err != nil || !sessionExists {
		http.Error(w, `{"error": "Session not found"}`, http.StatusNotFound)
		return
	}

	var userMessage models.Message
	err = h.db.QueryRow(`
		INSERT INTO messages (session_id, role, content) 
		VALUES ($1, 'user', $2) 
		RETURNING id, session_id, role, content, created_at
	`, sessionID, req.Content).Scan(
		&userMessage.ID, &userMessage.SessionID, &userMessage.Role,
		&userMessage.Content, &userMessage.CreatedAt,
	)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "Failed to save user message: %v"}`, err), http.StatusInternalServerError)
		return
	}

	var isFirstMessage bool
	err = h.db.Get(&isFirstMessage, `
		SELECT NOT EXISTS(
			SELECT 1 FROM messages 
			WHERE session_id = $1 AND role = 'user' AND id != $2
		)
	`, sessionID, userMessage.ID)
	if err == nil && isFirstMessage {
		title := req.Content
		if len(title) > 50 {
			title = title[:50] + "..."
		}
		h.db.Exec("UPDATE sessions SET title = $1 WHERE id = $2", title, sessionID)
	}

	ctx, cancel := context.WithTimeout(r.Context(), 120*time.Second)
	defer cancel()

	aiResponse, err := h.ollamaClient.GenerateResponse(ctx, req.Content)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "Failed to get AI response: %v"}`, err), http.StatusInternalServerError)
		return
	}

	medicalDisclaimer := "\n\n⚠️ Medical Disclaimer: This information is for educational purposes only and should not be considered medical advice. Always consult a qualified healthcare professional for diagnosis and treatment."
	fullResponse := aiResponse + medicalDisclaimer

	var assistantMessage models.Message
	err = h.db.QueryRow(`
		INSERT INTO messages (session_id, role, content) 
		VALUES ($1, 'assistant', $2) 
		RETURNING id, session_id, role, content, created_at
	`, sessionID, fullResponse).Scan(
		&assistantMessage.ID, &assistantMessage.SessionID, &assistantMessage.Role,
		&assistantMessage.Content, &assistantMessage.CreatedAt,
	)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "Failed to save assistant message: %v"}`, err), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(models.SendMessageResponse{
		UserMessage:      userMessage,
		AssistantMessage: assistantMessage,
	})
}
