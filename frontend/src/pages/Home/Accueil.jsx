import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../Composant/Navbar';
import Footer from '../../Composant/Footer';
import '../../App.css';

export default class Accueil extends Component {
    render() {
        return (
            <div className="accueil-container">
                <Navbar />

                <main className="accueil-hero">
                    <h1>Bienvenue sur <span>UniAffect</span></h1>
                    <p>
                        La plateforme intelligente de gestion des inscriptions universitaires et d'affectation des filières. 
                        Simplifiez vos démarches académiques en toute simplicité.
                    </p>
                    <div className="hero-actions">
                        <Link to="/Register" className="btn btn-primary">Créer un Compte</Link>
                        <Link to="/Login" className="btn btn-secondary">Se connecter</Link>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }
}