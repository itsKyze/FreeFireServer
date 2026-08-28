package anticheat

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/gorilla/mux"
)

// APIServer serves admin and forensic endpoints for Anti-Cheat dashboard and operations.
type APIServer struct {
	cfg     *Config
	storage Storage
	manager *Manager
	router  *mux.Router
	server  *http.Server
}

// NewAPIServer creates an APIServer instance.
func NewAPIServer(cfg *Config, storage Storage, manager *Manager) *APIServer {
	router := mux.NewRouter()
	api := &APIServer{
		cfg:     cfg,
		storage: storage,
		manager: manager,
		router:  router,
	}

	api.routes()
	return api
}

func (api *APIServer) routes() {
	v1 := api.router.PathPrefix("/api/v1/anticheat").Subrouter()
	v1.Use(api.authMiddleware)

	v1.HandleFunc("/health", api.handleHealth).Methods("GET")
	v1.HandleFunc("/detections", api.handleGetDetections).Methods("GET")
	v1.HandleFunc("/bans", api.handleGetBans).Methods("GET")
	v1.HandleFunc("/evidence/{id}", api.handleGetEvidence).Methods("GET")
	v1.HandleFunc("/player/{id}", api.handleGetPlayer).Methods("GET")
	v1.HandleFunc("/unban/{account}", api.handleUnban).Methods("POST")
}

func (api *APIServer) authMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token := r.Header.Get("X-Admin-Token")
		if token == "" {
			token = r.URL.Query().Get("token")
		}

		if api.cfg.AdminAPIToken != "" && token != api.cfg.AdminAPIToken {
			http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (api *APIServer) handleHealth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]interface{}{
		"status":  "healthy",
		"service": "anticheat-api",
		"time":    time.Now().Format(time.RFC3339),
	})
}

func (api *APIServer) handleGetDetections(w http.ResponseWriter, r *http.Request) {
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	if limit <= 0 {
		limit = 50
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	detections, err := api.storage.GetRecentDetections(ctx, limit)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error":%q}`, err.Error()), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]interface{}{
		"count":      len(detections),
		"detections": detections,
	})
}

func (api *APIServer) handleGetBans(w http.ResponseWriter, r *http.Request) {
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	if limit <= 0 {
		limit = 50
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	bans, err := api.storage.GetRecentBans(ctx, limit)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error":%q}`, err.Error()), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]interface{}{
		"count": len(bans),
		"bans":  bans,
	})
}

func (api *APIServer) handleGetEvidence(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	evidenceID := vars["id"]

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	ev, err := api.storage.GetEvidence(ctx, evidenceID)
	if err != nil {
		http.Error(w, `{"error":"evidence not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(ev)
}

func (api *APIServer) handleGetPlayer(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	accountID, err := strconv.ParseUint(vars["id"], 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid account id"}`, http.StatusBadRequest)
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	history, err := api.storage.GetPlayerHistory(ctx, accountID)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error":%q}`, err.Error()), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(history)
}

func (api *APIServer) handleUnban(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	accountID, err := strconv.ParseUint(vars["account"], 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid account id"}`, http.StatusBadRequest)
		return
	}

	var req struct {
		Reason string `json:"reason"`
		Admin  string `json:"admin"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)
	if req.Admin == "" {
		req.Admin = "admin-api"
	}
	if req.Reason == "" {
		req.Reason = "Manual unban by administrator"
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	if err := api.manager.BanManager().UnbanPlayer(ctx, accountID, req.Admin, req.Reason); err != nil {
		http.Error(w, fmt.Sprintf(`{"error":%q}`, err.Error()), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]interface{}{
		"success":    true,
		"account_id": accountID,
		"message":    "Account successfully unbanned",
	})
}

// Start runs the HTTP server.
func (api *APIServer) Start() error {
	addr := fmt.Sprintf(":%d", api.cfg.APIPort)
	api.server = &http.Server{
		Addr:         addr,
		Handler:      api.router,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
	}

	log.Printf("[anticheat-api] listening on http://0.0.0.0:%d", api.cfg.APIPort)
	return api.server.ListenAndServe()
}

// Shutdown stops the server gracefully.
func (api *APIServer) Shutdown(ctx context.Context) error {
	if api.server != nil {
		return api.server.Shutdown(ctx)
	}
	return nil
}
