import React, { Component } from 'react';
import '../../App.css';

export default class AffectationFiliere extends Component {
    constructor(props) {
        super(props);
        this.state = {
            etudiants: [
                { id: 1, nom: 'El Amrani', prenom: 'Youssef', moyenne: 15.5, filiereActuelle: 'Non affecté' },
                { id: 2, nom: 'Bennani', prenom: 'Fatima', moyenne: 17.2, filiereActuelle: 'Non affecté' },
                { id: 3, nom: 'Tazi', prenom: 'Mehdi', moyenne: 14.0, filiereActuelle: 'Non affecté' }
            ],
            filiereSelectionnee: 'Génie Logiciel'
        };
    }

    handleFiliereChange = (id, filiere) => {
        this.setState(prevState => ({
            etudiants: prevState.etudiants.map(etudiant => 
                etudiant.id === id ? { ...etudiant, filiereActuelle: filiere } : etudiant
            )
        }));
    }

    handleAffecter = (id) => {
        const etudiant = this.state.etudiants.find(e => e.id === id);
        if (etudiant.filiereActuelle === 'Non affecté') {
            alert("Veuillez d'abord choisir une filière pour cet étudiant.");
            return;
        }
        alert(`Étudiant ${etudiant.prenom} ${etudiant.nom} affecté avec succès à la filière : ${etudiant.filiereActuelle}`);
    }

    render() {
        return (
            <div className="admin-page">
                <h2>Affectation des Filières</h2>
                <p className="page-description">Attribuez une filière définitive aux étudiants en fonction de leurs notes et de leurs choix.</p>

                <div className="table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Étudiant</th>
                                <th>Moyenne</th>
                                <th>Choisir une Filière</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {this.state.etudiants.map((etudiant) => (
                                <tr key={etudiant.id}>
                                    <td>{etudiant.prenom} {etudiant.nom}</td>
                                    <td><strong>{etudiant.moyenne} / 20</strong></td>
                                    <td>
                                        <select 
                                            className="select-filiere"
                                            value={etudiant.filiereActuelle === 'Non affecté' ? '' : etudiant.filiereActuelle}
                                            onChange={(e) => this.handleFiliereChange(etudiant.id, e.target.value)}
                                        >
                                            <option value="" disabled>-- Sélectionner une filière --</option>
                                            <option value="Génie Logiciel">Génie Logiciel</option>
                                            <option value="Intelligence Artificielle">Intelligence Artificielle</option>
                                            <option value="Réseaux & Systèmes">Réseaux & Systèmes</option>
                                            <option value="Cyber sécurité">Cyber sécurité</option>
                                        </select>
                                    </td>
                                    <td>
                                        <button 
                                            className="btn-action btn-accept"
                                            onClick={() => this.handleAffecter(etudiant.id)}
                                        >
                                            Confirmer l'affectation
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