import React, { Component } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '../../Composant/Navbar';
import Footer from '../../Composant/Footer';
import Input from '../../Composant/Input';
import '../../App.css';

export default class Login extends Component {
    constructor(props) {
        super(props);
        this.state = {
            email: '',
            password: '',
            error: '',
            loading: false,
            redirectTo: null // Pour gérer la redirection automatique après succès
        };
    }

    // Gestion des changements dans les champs de saisie
    handleChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    };

    // Soumission du formulaire de connexion vers l'API Laravel
    handleSubmit = (e) => {
        e.preventDefault();
        const { email, password } = this.state;

        this.setState({ loading: true, error: '' });

    }
        

    render() {
        const { email, password, error, loading, redirectTo } = this.state;

        // Redirection automatique si le state redirectTo est défini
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

