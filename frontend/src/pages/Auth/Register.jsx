import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../Composant/Navbar';
import Footer from '../../Composant/Footer';
import Input from '../../Composant/Input';
import '../../App.css';

export default class Register extends Component {
    constructor(props) {
        super(props);
        this.state = {
            nom: '',
            prenom: '',
            email: '',
            password: '',
            password_confirmation: '',
            error: '',
            loading: false
        };
    }

    handleChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    };

    handleSubmit = (e) => {
        e.preventDefault();
        const { nom, prenom, email, password, password_confirmation } = this.state;

        
        if (password !== password_confirmation) {
            this.setState({ error: "Les mots de passe ne correspondent pas." });
            return;
        }

        this.setState({ loading: true, error: '' });

        
        console.log("Tentative d'inscription avec :", { nom, prenom, email, password });

        setTimeout(() => {
            this.setState({ loading: false });
        }, 1000);
    };

    render() {
        const { nom, prenom, email, password, password_confirmation, error, loading } = this.state;

        return (
            <div className="auth-container">
                <Navbar />

                <main className="auth-content">
                    <div className="auth-card">
                        <h2>Inscription à <span>UniAffect</span></h2>
                        <p className="auth-subtitle">Créez votre compte étudiant</p>

                        {error && <div className="alert-error">{error}</div>}

                        <form onSubmit={this.handleSubmit} className="auth-form">
                            <Input
                                label="Nom"
                                type="text"
                                name="nom"
                                value={nom}
                                onChange={this.handleChange}
                                placeholder="Votre nom"
                                required={true}
                            />

                            <Input
                                label="Prénom"
                                type="text"
                                name="prenom"
                                value={prenom}
                                onChange={this.handleChange}
                                placeholder="Votre prénom"
                                required={true}
                            />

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

                            <Input
                                label="Confirmer le mot de passe"
                                type="password"
                                name="password_confirmation"
                                value={password_confirmation}
                                onChange={this.handleChange}
                                placeholder="••••••••"
                                required={true}
                            />

                            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                                {loading ? 'Inscription en cours...' : "S'inscrire"}
                            </button>
                        </form>

                        <div className="auth-footer-links">
                            <p>Déjà un compte ? <Link to="/Login">Se connecter</Link></p>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }
}