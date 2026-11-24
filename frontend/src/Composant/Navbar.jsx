import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import '../App.css';

class Navbar extends Component {
    handleLogout = () => {
        window.location.href = '/login';
    };

    render() {
        const { role, isLoggedIn } = this.props;
        console.log("Navbar State -> isLoggedIn:", isLoggedIn, "| role:", role);

        return (
            <nav className="navbar">
                <div className="navbar-brand">
                    <Link to="/" className="navbar-logo">UniAffect</Link>
                </div>

                <ul className="navbar-links">
                    {isLoggedIn && role === 'students' && (
                        <>
                            <li><Link to="/students/profil">profil</Link></li>
                            <li><Link to="/students/Suivi">Formation Disponible</Link></li>
                            <li><Link to="/students/Notifications">Notifications</Link></li>
                        </>
                    )}

                    {isLoggedIn && role === 'admin' && (
                        <>
                            <li><Link to="/admin/inscriptions">Gestion Inscriptions</Link></li>
                            <li><Link to="/admin/affectations">Affectation Filières</Link></li>
                            <li><Link to="/admin/AjouterFiliere">Ajouter Filiere</Link></li>
                        </>
                    )}

                    {!isLoggedIn ? (
                        <>
                            <li><Link to="/login" className="nav-btn-login">Connexion</Link></li>
                            <li><Link to="/register" className="nav-btn-register">Inscription</Link></li>
                        </>
                    ) : (
                        <li><button onClick={this.handleLogout} className="nav-btn-logout">Déconnexion</button></li>
                    )}
                </ul>
            </nav>
        );
    }
}

export default Navbar;