import React, { Component } from 'react';
import '../../App.css';

// Données locales (à remplacer par vos propres données)
const FILIERES = [
    { id: 1, nom: 'Informatique', cycle: 'Licence' },
    { id: 2, nom: 'Mathématiques', cycle: 'Licence' },
    { id: 3, nom: 'Génie Logiciel', cycle: 'Master' },
    { id: 4, nom: 'Data Science', cycle: 'Master' },
    { id: 5, nom: 'Intelligence Artificielle', cycle: 'Doctorat' }
];

const ETUDIANTS = [
    { id: 1, cne: 'R130012345', nom: 'Alaoui', prenom: 'Youssef', filiere_actuelle: 'Informatique' },
    { id: 2, cne: 'R130012346', nom: 'Bennani', prenom: 'Sara', filiere_actuelle: 'Informatique' },
    { id: 3, cne: 'R130012347', nom: 'Idrissi', prenom: 'Omar', filiere_actuelle: 'Mathématiques' },
    { id: 4, cne: 'R130012348', nom: 'Tazi', prenom: 'Salma', filiere_actuelle: 'Génie Logiciel' },
    { id: 5, cne: 'R130012349', nom: 'Fassi', prenom: 'Karim', filiere_actuelle: 'Génie Logiciel' },
    { id: 6, cne: 'R130012350', nom: 'Chraibi', prenom: 'Nada', filiere_actuelle: 'Data Science' },
    { id: 7, cne: 'R130012351', nom: 'Amrani', prenom: 'Hamza', filiere_actuelle: 'Intelligence Artificielle' }
];

export default class ConsultationEtudiantsFiliere extends Component {
    constructor(props) {
        super(props);

        const niveauInitial = 'Master';
        const premiere = FILIERES.find(f => f.cycle === niveauInitial);

        this.state = {
            niveaux: ['Licence', 'Master', 'Doctorat'],
            niveauActuel: niveauInitial,
            filiereActive: premiere ? premiere.nom : ''
        };
    }

    // Protection contre l'injection HTML dans l'export PDF
    escapeHtml = (str) =>
        String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    getEtudiantsFiltres = () => {
        const { filiereActive } = this.state;
        return ETUDIANTS.filter(e => e.filiere_actuelle === filiereActive);
    };

    handleNiveauChange = (niveau) => {
        const filieresDuNiveau = FILIERES.filter(f => f.cycle === niveau);
        this.setState({
            niveauActuel: niveau,
            filiereActive: filieresDuNiveau.length > 0 ? filieresDuNiveau[0].nom : ''
        });
    };

    handleSelectFiliere = (nomFiliere) => {
        this.setState({ filiereActive: nomFiliere });
    };

    handleDownloadPDF = () => {
        const { filiereActive } = this.state;
        const etudiantsFiltres = this.getEtudiantsFiltres();
        const esc = this.escapeHtml;

        if (etudiantsFiltres.length === 0) {
            alert("Aucun étudiant à exporter pour cette filière.");
            return;
        }

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert("Veuillez autoriser les fenêtres pop-up pour exporter le PDF.");
            return;
        }

        let htmlContent = `
            <html>
                <head>
                    <title>Liste des étudiants - ${esc(filiereActive)}</title>
                    <style>
                        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #1e293b; }
                        .header { margin-bottom: 25px; border-bottom: 2px solid #2563eb; padding-bottom: 15px; }
                        h2 { color: #0f172a; margin: 0 0 5px 0; font-size: 22px; }
                        p { color: #64748b; margin: 0; font-size: 14px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #cbd5e1; padding: 12px 15px; text-align: left; font-size: 14px; }
                        th { background-color: #f8fafc; color: #334155; font-weight: bold; text-transform: uppercase; font-size: 12px; }
                        tr:nth-child(even) { background-color: #f8fafc; }
                        .badge { padding: 4px 8px; background: #e2e8f0; border-radius: 4px; font-size: 12px; font-weight: 600; font-family: monospace; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h2>Liste des Étudiants Inscrits</h2>
                        <p><strong>Filière :</strong> ${esc(filiereActive)} | <strong>Plateforme :</strong> UniAffect</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>CNE</th>
                                <th>Nom &amp; Prénom</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        etudiantsFiltres.forEach((et, index) => {
            htmlContent += `
                <tr>
                    <td>${index + 1}</td>
                    <td><span class="badge">${esc(et.cne)}</span></td>
                    <td><strong>${esc(et.nom)} ${esc(et.prenom)}</strong></td>
                </tr>
            `;
        });

        htmlContent += `
                        </tbody>
                    </table>
                </body>
            </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();

        setTimeout(() => {
            printWindow.print();
        }, 500);
    };

    render() {
        const { niveaux, niveauActuel, filiereActive } = this.state;

        const filieresFiltrees = FILIERES.filter(f => f.cycle === niveauActuel);
        const etudiantsFiltres = this.getEtudiantsFiltres();

        return (
            <div className="admin-page">
                <h2>Consultation des Étudiants par Filière</h2>
                <p className="page-description">
                    Sélectionnez un niveau, puis cliquez sur une filière pour afficher la liste des étudiants et exporter le tableau en PDF.
                </p>

                <div className="niveaux-tabs" style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                    {niveaux.map(niveau => (
                        <button
                            key={niveau}
                            onClick={() => this.handleNiveauChange(niveau)}
                            style={{
                                padding: '12px 24px',
                                borderRadius: '8px',
                                border: niveauActuel === niveau ? '2px solid #2563eb' : '1px solid #cbd5e1',
                                background: niveauActuel === niveau ? '#eff6ff' : '#ffffff',
                                color: niveauActuel === niveau ? '#1d4ed8' : '#334155',
                                cursor: 'pointer',
                                fontWeight: '700',
                                fontSize: '1rem',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {niveau}
                        </button>
                    ))}
                </div>

                <div className="filieres-section" style={{ marginBottom: '30px' }}>
                    <h4 style={{ marginBottom: '10px', color: '#475569', fontSize: '0.95rem' }}>
                        Filières du cycle <span style={{ color: '#2563eb' }}>{niveauActuel}</span> :
                    </h4>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {filieresFiltrees.length === 0 ? (
                            <p style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.9rem' }}>
                                Aucune filière enregistrée pour ce niveau.
                            </p>
                        ) : (
                            filieresFiltrees.map(filiere => (
                                <button
                                    key={filiere.id}
                                    onClick={() => this.handleSelectFiliere(filiere.nom)}
                                    style={{
                                        padding: '10px 18px',
                                        borderRadius: '6px',
                                        border: '1px solid #cbd5e1',
                                        background: filiereActive === filiere.nom ? '#2563eb' : '#ffffff',
                                        color: filiereActive === filiere.nom ? '#ffffff' : '#1e293b',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {filiere.nom}
                                </button>
                            ))
                        )}
                    </div>
                </div>

                <div className="table-container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                        <h3 style={{ margin: 0 }}>
                            Étudiants inscrits dans : <span style={{ color: '#2563eb' }}>{filiereActive || 'Aucune'}</span>
                        </h3>

                        {etudiantsFiltres.length > 0 && (
                            <button
                                onClick={this.handleDownloadPDF}
                                className="btn btn-primary"
                                style={{ padding: '8px 16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                📄 Télécharger la liste en PDF
                            </button>
                        )}
                    </div>

                    {etudiantsFiltres.length === 0 ? (
                        <p style={{ padding: '20px', color: '#64748b', fontStyle: 'italic' }}>
                            Aucun étudiant n'est actuellement inscrit dans cette filière.
                        </p>
                    ) : (
                        <table className="admin-table" style={{ width: '100%', marginTop: '15px' }}>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>CNE</th>
                                    <th>Nom & Prénom</th>
                                </tr>
                            </thead>
                            <tbody>
                                {etudiantsFiltres.map((etudiant, index) => (
                                    <tr key={etudiant.id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <span className="badge-cycle" style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                                                {etudiant.cne}
                                            </span>
                                        </td>
                                        <td><strong>{etudiant.nom} {etudiant.prenom}</strong></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        );
    }
}