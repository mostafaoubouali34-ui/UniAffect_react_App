import React, { Component } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '../../Composant/Navbar';
import Footer from '../../Composant/Footer';
import Input from '../../Composant/Input';
import api from '../../api/axios';
import '../../App.css';

export default class Login extends Component {
    constructor(props) {
        super(props);
        this.state = {
            email: '',
            password: '',
            error: '',
            loading: false,
            redirectTo: null,
        };
    }

    handleChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    };

    isAdminSession = (data, submittedEmail) => {
        const user = data?.user;
        const cleanEmail = (user?.email || submittedEmail || '').trim().toLowerCase();

        return (
            data?.is_admin === true ||
            data?.role === 'admin' ||
            user?.role === 'admin' ||
            cleanEmail === 'admin@gmail.com'
        );
    };

    // Étudiant : profil s'il a déjà un dossier, sinon inscription
    getStudentRoute = async () => {
        try {
            const res = await api.get('/document');
            return res.data.data ? '/students/profil' : '/students/inscription';
        } catch (err) {
            return '/students/inscription';
        }
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        const email = this.state.email.trim();
        const { password } = this.state;

        this.setState({ loading: true, error: '' });

        try {
            const response = await api.post('/login', { email, password });
            const data = response.data || {};
            const isAdmin = this.isAdminSession(data, email);
            const role = isAdmin ? 'admin' : (data.role || data.user?.role || 'etudiant');

            if (data.token) {
                localStorage.setItem('token', data.token);
            }
            if (data.user) {
                localStorage.setItem('user', JSON.stringify({ ...data.user, role }));
            }
            localStorage.setItem('role', role);
            localStorage.setItem('is_admin', JSON.stringify(isAdmin));

            // Le token est déjà enregistré : api.get('/document') fonctionne
            const targetRoute = isAdmin
                ? '/admin/inscriptions'
                : await this.getStudentRoute();

            this.setState({ loading: false, redirectTo: targetRoute });
        } catch (err) {
            const errorData = err.response?.data;
            const message = errorData?.errors
                ? Object.values(errorData.errors)[0][0]
                : errorData?.message || 'Impossible de contacter le serveur.';

            this.setState({ error: message, loading: false });
        }
    };

    render() {
        const { email, password, error, loading, redirectTo } = this.state;

        if (redirectTo) {
            return <Navigate to={redirectTo} replace />;
        }

        return (
            <div className="auth-container">
                <Navbar />

                <main className="auth-content">
                    <div className="auth-card">
                        <h2>Connexion à <span>UniAffect</span></h2>
                        <p className="auth-subtitle">Accédez à votre espace universitaire</p>

                        {error && <div className="alert-error">{error}</div>}

                        <form onSubmit={this.handleSubmit} className="auth-form">
                            <Input
                                label="Adresse Email"
                                type="email"
                                name="email"
                                value={email}
                                onChange={this.handleChange}
                                placeholder="exemple@universite.ma"
                                required={true}
                            />

                            <Input
                                label="Mot de passe"
                                type="password"
                                name="password"
                                value={password}
                                onChange={this.handleChange}
                                placeholder="••••••••"
                                required={true}
                            />

                            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                                {loading ? 'Connexion en cours...' : 'Se connecter'}
                            </button>
                        </form>

                        <div className="auth-footer-links">
                            <p>Pas encore de compte ? <Link to="/Register">S'inscrire</Link></p>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }
}