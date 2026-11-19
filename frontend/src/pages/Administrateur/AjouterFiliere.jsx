import React, { Component } from 'react';
import api from '../../api/axios';
import '../../App.css';

export default class AjouterFiliere extends Component {
    constructor(props) {
        super(props);
        this.state = {
            nomFiliere: '',
            niveau: 'Master', 
            description: '',
            ouvreInscription: true, 
            message: '',
            erreur: '',
            loading: false
        };
    }

    handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        this.setState({ [e.target.name]: value });
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        const { nomFiliere, niveau } = this.state;

        this.setState({ loading: true, message: '', erreur: '' });

        try {
            // Envoi vers l'API Laravel
            await api.post('/admin/filieres', {
                nom: nomFiliere,
                cycle: niveau
            });

            this.setState({
                loading: false,
                message: `La filière "${nomFiliere}" (${niveau}) a été ajoutée avec succès dans la base de données !`,
                nomFiliere: '',
                description: ''
            });
        } catch (err) {
            console.error("Détail de l'erreur :", err);
            
            // 🔍 Récupère l'erreur exacte envoyée par Laravel si elle existe
            const serveurMessage = err.response?.data?.message || 
                                   (err.response?.data?.errors ? Object.values(err.response.data.errors)[0][0] : null) || 
                                   "Erreur de connexion avec le serveur Laravel.";

            this.setState({
                loading: false,
                erreur: serveurMessage
            });
        }
    };

    render() {
        const { nomFiliere, niveau, description, ouvreInscription, message, erreur, loading } = this.state;

        return (
            <div className="admin-page">
                <h2>Ajouter un Niveau et une Filière</h2>
                <p className="page-description">
                    Configurez un nouveau cycle d'études et ouvrez les inscriptions pour les étudiants.
                </p>

                <div className="auth-card" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
                    {message && (
                        <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '12px', borderRadius: '6px', marginBottom: '15px', border: '1px solid #bbf7d0', fontSize: '0.9rem' }}>
                            {message}
                        </div>
                    )}
                    {/* Affiche maintenant l'erreur exacte renvoyée par le backend */}
                    {erreur && (
                        <div style={{ backgroundColor: '#fef2f2', color: '#991b1b', padding: '12px', borderRadius: '6px', marginBottom: '15px', border: '1px solid #fecaca', fontSize: '0.9rem' }}>
                            ⚠️ {erreur}
                        </div>
                    )}

                    <form onSubmit={this.handleSubmit} className="auth-form">
                        
                        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontWeight: '600', fontSize: '0.875rem', color: '#334155' }}>Cycle / Niveau</label>
                            <select 
                                name="niveau" 
                                value={niveau} 
                                onChange={this.handleChange} 
                                className="select-filiere"
                                style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            >
                                <option value="Licence">Licence</option>
                                <option value="Master">Master</option>
                                <option value="Doctorat">Doctorat</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontWeight: '600', fontSize: '0.875rem', color: '#334155' }}>Nom de la Filière</label>
                            <input 
                                type="text" 
                                name="nomFiliere" 
                                value={nomFiliere} 
                                onChange={this.handleChange} 
                                placeholder="Ex: Génie Logiciel & Systèmes Distribués" 
                                required 
                                style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                            />
                        </div>

                        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontWeight: '600', fontSize: '0.875rem', color: '#334155' }}>Description (Optionnel)</label>
                            <textarea 
                                name="description" 
                                value={description} 
                                onChange={this.handleChange} 
                                placeholder="Brève description de la filière..." 
                                rows="3"
                                style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
                            <input 
                                type="checkbox" 
                                id="ouvreInscription" 
                                name="ouvreInscription" 
                                checked={ouvreInscription} 
                                onChange={this.handleChange}
                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                            <label htmlFor="ouvreInscription" style={{ cursor: 'pointer', fontSize: '0.9rem', fontWeight: '500', color: '#1e293b' }}>
                                Lancer immédiatement les inscriptions pour cette filière
                            </label>
                        </div>

                        <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: '15px' }}>
                            {loading ? 'Enregistrement...' : 'Ajouter la filière & Ouvrir les inscriptions'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }
}