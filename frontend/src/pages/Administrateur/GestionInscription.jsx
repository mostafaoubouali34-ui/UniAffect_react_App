import React, { Component } from 'react';
import '../../App.css';


export default class GestionInscriptions extends Component {
    constructor(props) {
        super(props);
        this.state = {
            inscriptions: [
                { id: 1, nom: 'El Amrani', prenom: 'Youssef', filiere: 'Génie Logiciel', statut: 'En attente' },
                { id: 2, nom: 'Bennani', prenom: 'Fatima', filiere: 'Réseaux & Systèmes', statut: 'Validée' },
                { id: 3, nom: 'Tazi', prenom: 'Mehdi', filiere: 'Intelligence Artificielle', statut: 'En attente' }
            ]
        };
    }

    handleStatusChange = (id, nouveauStatut) => {
        this.setState(prevState => ({
            inscriptions: prevState.inscriptions.map(item => 
                item.id === id ? { ...item, statut: nouveauStatut } : item
            )
        }));
    }

    render() {
        return (
            <div className="admin-page">
                <h2>Gestion des Inscriptions</h2>
                <p className="page-description">Validez ou rejetez les demandes d'inscription des étudiants.</p>

                <div className="table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nom & Prénom</th>
                                <th>Filière Demandée</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {this.state.inscriptions.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.prenom} {item.nom}</td>
                                    <td>{item.filiere}</td>
                                    <td>
                                        <span className={`badge ${item.statut === 'Validée' ? 'badge-success' : 'badge-warning'}`}>
                                            {item.statut}
                                        </span>
                                    </td>
                                    <td>
                                        <button 
                                            className="btn-action btn-accept"
                                            onClick={() => this.handleStatusChange(item.id, 'Validée')}
                                        >
                                            Valider
                                        </button>
                                        <button 
                                            className="btn-action btn-reject"
                                            onClick={() => this.handleStatusChange(item.id, 'Rejetée')}
                                        >
                                            Rejeter
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }
}