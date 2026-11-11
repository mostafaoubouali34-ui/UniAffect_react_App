import React, { Component } from 'react';
import '../../App.css';

class SuiviDossier extends Component {
    state = {
        cne: "K130098452",
        statut: "En cours de traitement",
        filiere: "Génie Informatique"
    };

    render() {
        return (
            <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">Suivi de mon Dossier</h2>
                
                <div className="space-y-3 text-sm">
                    <p><strong>CNE :</strong> {this.state.cne}</p>
                    <p><strong>Statut :</strong> <span className="text-orange-600 font-semibold">{this.state.statut}</span></p>
                    <p><strong>Filière :</strong> {this.state.filiere}</p>
                </div>
            </div>
        );
    }
}

export default SuiviDossier;