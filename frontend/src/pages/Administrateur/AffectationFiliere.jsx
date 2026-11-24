import React, { Component } from 'react';
import api from '../../api/axios';
import '../../App.css';

const normalizeCycle = (val) => {
    const clean = String(val ?? '').trim();
    if (!clean) return '';
    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
};

export default class ConsultationEtudiantsFiliere extends Component {
    constructor(props) {
        super(props);

        this.state = {
            niveaux: ['Licence', 'Master', 'Doctorat'],
            niveauActuel: 'Master',
            filieres: [],
            etudiants: [],
            filiereActive: '',
            loading: true,
            error: ''
        };

        this.pollInterval = null;
    }

    componentDidMount() {
        this.fetchDonnees(true);
        // Mise à jour automatique en arrière-plan toutes les 10 secondes
        this.pollInterval = setInterval(() => {
            this.fetchDonnees(false);
        }, 10000);
    }

    componentWillUnmount() {
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
        }
    }

    fetchDonnees = async (showLoader = true) => {
        if (showLoader) {
            this.setState({ loading: true, error: '' });
        }

        try {
            const response = await api.get('/admin/affectations');
            const rawFilieres = Array.isArray(response.data?.filieres) ? response.data.filieres : [];
            const etudiants = Array.isArray(response.data?.etudiants) ? response.data.etudiants : [];

            const filieres = rawFilieres.map(f => ({
                ...f,
                nom: String(f.nom ?? '').trim(),
                cycle: normalizeCycle(f.cycle)
            }));

            const cyclesDynamiques = Array.from(
                new Set([
                    ...this.state.niveaux.map(normalizeCycle),
                    ...filieres.map(f => f.cycle).filter(Boolean)
                ])
            );

            const niveauActuelNormalise = normalizeCycle(this.state.niveauActuel);
            const niveauInitial = cyclesDynamiques.includes(niveauActuelNormalise)
                ? niveauActuelNormalise
                : (cyclesDynamiques[0] || 'Master');

            const filieresDuNiveau = filieres.filter(f => f.cycle === niveauInitial);

            const filiereCouranteValide = filieresDuNiveau.some(
                f => f.nom.toLowerCase() === String(this.state.filiereActive || '').toLowerCase()
            );

            const filiereActive = filiereCouranteValide
                ? this.state.filiereActive
                : (filieresDuNiveau.length > 0 ? filieresDuNiveau[0].nom : '');

            this.setState({
                niveaux: cyclesDynamiques,
                niveauActuel: niveauInitial,
                filieres,
                etudiants,
                filiereActive,
                loading: false,
                error: ''
            });
        } catch (err) {
            this.setState({
                loading: false,
                error: err.response?.data?.message || 'Erreur lors du chargement des filières et étudiants.'
            });
        }
    };

    escapeHtml = (str) =>
        String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    getEtudiantsFiltres = () => {
        const { filiereActive, etudiants } = this.state;
        if (!filiereActive) return [];
        return etudiants.filter(
            e => String(e.filiere_actuelle || '').trim().toLowerCase() === String(filiereActive).trim().toLowerCase()
        );
    };

    handleNiveauChange = (niveau) => {
        const { filieres } = this.state;
        const filieresDuNiveau = filieres.filter(f => f.cycle === niveau);

        this.setState({
            niveauActuel: niveau,
            filiereActive: filieresDuNiveau.length > 0 ? filieresDuNiveau[0].nom : ''
        });
    };

    handleSelectFiliere = (nomFiliere) => {
        this.setState({ filiereActive: nomFiliere });
    };

    handleDownloadPDF = () => {
        const { filiereActive, niveauActuel } = this.state;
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
                        <p><strong>Cycle :</strong> ${esc(niveauActuel)} | <strong>Filière :</strong> ${esc(filiereActive)} | <strong>Plateforme :</strong> UniAffect</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>CNE / ID</th>
                                <th>Nom &amp; Prénom</th>
                                <th>Email</th>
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
                    <td>${esc(et.email || '-')}</td>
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
        const { niveaux, niveauActuel, filieres, etudiants, filiereActive, loading, error } = this.state;

        const filieresFiltrees = filieres.filter(f => f.cycle === niveauActuel);
        const etudiantsFiltres = this.getEtudiantsFiltres();

        return (
            <div className="admin-page">
                <div>
                    <h2>Consultation des Étudiants par Filière</h2>
                    <p className="page-description">
                        Sélectionnez un niveau, puis cliquez sur une filière pour afficher la liste des étudiants inscrits et exporter en PDF.
                    </p>
                </div>

                {error && (
                    <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '15px' }}>
                        {error}
                    </div>
                )}

                {loading ? (
                    <p style={{ padding: '20px', color: '#64748b' }}>Chargement des filières et des étudiants...</p>
                ) : (
                    <>
                        <div className="niveaux-tabs" style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
                            {niveaux.map(niveau => (
                                <button
                                    key={niveau}
                                    type="button"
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
                                    filieresFiltrees.map(filiere => {
                                        const count = etudiants.filter(
                                            e => String(e.filiere_actuelle || '').trim().toLowerCase() === String(filiere.nom).trim().toLowerCase()
                                        ).length;

                                        const isSelected = filiereActive === filiere.nom;

                                        return (
                                            <button
                                                key={filiere.id}
                                                type="button"
                                                onClick={() => this.handleSelectFiliere(filiere.nom)}
                                                style={{
                                                    padding: '10px 18px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #cbd5e1',
                                                    background: isSelected ? '#2563eb' : '#ffffff',
                                                    color: isSelected ? '#ffffff' : '#1e293b',
                                                    cursor: 'pointer',
                                                    fontWeight: '600',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                {filiere.nom} ({count})
                                            </button>
                                        );
                                    })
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
                                        type="button"
                                        onClick={this.handleDownloadPDF}
                                        className="btn btn-primary"
                                        style={{ padding: '8px 16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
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
                                            <th>CNE / ID</th>
                                            <th>Nom &amp; Prénom</th>
                                            <th>Email</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {etudiantsFiltres.map((etudiant, index) => (
                                            <tr key={`${etudiant.id}-${index}`}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <span className="badge-cycle" style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                                                        {etudiant.cne}
                                                    </span>
                                                </td>
                                                <td><strong>{etudiant.nom} {etudiant.prenom}</strong></td>
                                                <td>{etudiant.email || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </>
                )}
            </div>
        );
    }
}