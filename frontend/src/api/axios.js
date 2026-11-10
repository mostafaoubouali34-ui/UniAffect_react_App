import axios from 'axios';

// 1. Création d'une instance Axios personnalisée
const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api', // L'adresse de base de votre backend Laravel
    withCredentials: true,               // Indispensable pour Laravel Sanctum (gestion des cookies/sessions)
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// 2. Intercepteur de requête : Ajoute automatiquement le token de sécurité
api.interceptors.request.use(
    (config) => {
        // On va chercher le token stocké lors de la connexion
        const token = localStorage.getItem('token');
        if (token) {
            // On l'ajoute dans les en-têtes (Headers) de la requête
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 3. Intercepteur de réponse : Gère les erreurs globales (ex: Token expiré)
api.interceptors.response.use(
    (response) => response, // Si tout va bien, on retourne la réponse normalement
    (error) => {
        // Si le serveur répond par une erreur 401 (Non autorisé / Token invalide)
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token'); // On nettoie le mauvais token
            window.location.href = '/login';   // On redirige l'utilisateur vers la page de connexion
        }
        return Promise.reject(error);
    }
);

export default api;