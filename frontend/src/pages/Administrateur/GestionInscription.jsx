import React, { Component } from 'react';
import '../../App.css';

export default class GestionInscription extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dossiers: [
                {
                    id: 1,
                    cne: 'D1219831',
                    nom: 'El Amrani',
                    prenom: 'Youssef',
                    cycle: 'Master',
                    filiereSouhaitee: 'Génie Logiciel',
                    statut: 'en_attente',
                    dateSoumission: '2026-11-10',
                    documents: [
                        { titre: 'Baccalauréat', nomFichier: 'bac_elamrani.pdf' },
                        { titre: 'Relevé de notes', nomFichier: 'releve_licence.pdf' },
                        { titre: 'CIN', nomFichier: 'cin_d1219831.pdf' }
                    ]
                },
                {
                    id: 2,
                    cne: 'D1354892',
                    nom: 'Bennani',
                    prenom: 'Fatima',
                    cycle: 'Master',
                    filiereSouhaitee: 'Intelligence Artificielle',
                    statut: 'valide',
                    dateSoumission: '2026-11-08',
                    documents: [
                        { titre: 'Baccalauréat', nomFichier: 'bac_bennani.pdf' }
                    ]
                },
                {
                    id: 3,
                    cne: 'M1002345',
                    nom: 'Tazi',
                    prenom: 'Mehdi',
                    cycle: 'Licence',
                    filiereSouhaitee: 'Réseaux & Systèmes',
                    statut: 'en_attente',
                    dateSoumission: '2026-11-12',
                    documents: [
                        { titre: 'Baccalauréat', nomFichier: 'bac_tazi.pdf' }
                    ]
                },
                {
                    id: 4,
                    cne: 'S1389012',
                    nom: 'Zahraoui',
                    prenom: 'Aymane',
                    cycle: 'Doctorat',
                    filiereSouhaitee: 'Informatique Avancée',
                    statut: 'en_attente',
                    dateSoumission: '2026-11-05',
                    documents: [
                        { titre: 'Master', nomFichier: 'diplome_master.pdf' }
                    ]
                }
            ],

            filtreStatut: 'tous',
            rechercheText: '',
            
            // Gestion de la sélection multiple
            idsSelectionnes: [],

            // Modale
            dossierSelectionne: null,
            modalOuverte: false,
            motifRefusSaisi: ''
        };
    }

    handleFiltreChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    };

    // Changement de statut unitaire
    handleChangerStatut = (id, nouveauStatut, motif = '') => {
        this.setState(prevState => ({
            dossiers: prevState.dossiers.map(dossier => 
                dossier.id === id ? { ...dossier, statut: nouveauStatut, motifRefus: motif } : dossier
            ),
            modalOuverte: false,
            dossierSelectionne: null,
            motifRefusSaisi: ''
        }));
    };

    // Sélection / Désélection d'un étudiant via la case à cocher
    handleToggleSelect = (id) => {
        this.setState(prevState => {
            const { idsSelectionnes } = prevState;
            if (idsSelectionnes.includes(id)) {
                return { idsSelectionnes: idsSelectionnes.filter(item => item !== id) };
            } else {
                return { idsSelectionnes: [...idsSelectionnes, id] };
            }
        });
    };

    // Sélectionner ou désélectionner tous les dossiers filtrés
    handleToggleSelectAll = (dossiersFiltres) => {
        const { idsSelectionnes } = this.state;
        if (idsSelectionnes.length === dossiersFiltres.length) {
            this.setState({ idsSelectionnes: [] });
        } else {
            this.setState({ idsSelectionnes: dossiersFiltres.map(d => d.id) });
        }
    };

    // Action en masse : Valider tous les sélectionnés
    handleValiderSelection = () => {
        const { idsSelectionnes } = this.state;
        if (idsSelectionnes.length === 0) return;

        this.setState(prevState => ({
            dossiers: prevState.dossiers.map(dossier => 
                idsSelectionnes.includes(dossier.id) ? { ...dossier, statut: 'valide' } : dossier
            ),
            idsSelectionnes: []
        }));
    };

    handleOuvrirModal = (dossier) => {
        this.setState({
            dossierSelectionne: dossier,
            modalOuverte: true,
            motifRefusSaisi: dossier.motifRefus || ''
        });
    };

    handleFermerModal = () => {
        this.setState({ modalOuverte: false, dossierSelectionne: null });
    };

    render() {
        const { dossiers, filtreStatut, rechercheText, idsSelectionnes, modalOuverte, dossierSelectionne, motifRefusSaisi } = this.state;

        const dossiersFiltres = dossiers.filter(dossier => {
            const matchStatut = filtreStatut === 'tous' || dossier.statut === filtreStatut;
            const rechercheLower = rechercheText.toLowerCase();
            const matchRecherche = 
                dossier.nom.toLowerCase().includes(rechercheLower) ||
                dossier.prenom.toLowerCase().includes(rechercheLower) ||
                dossier.cne.toLowerCase().includes(rechercheLower) ||
                dossier.filiereSouhaitee.toLowerCase().includes(rechercheLower);

            return matchStatut && matchRecherche;
        });

        const allSelected = dossiersFiltres.length > 0 && idsSelectionnes.length === dossiersFiltres.length;

        return (
            <div className="admin-page">
                <h2>Gestion des Inscriptions</h2>
                <p className="page-description">
                    Validez rapidement les dossiers en un clic ou utilisez la sélection multiple pour traiter les inscriptions en masse.
                </p>

                {/* --- BARRE DE FILTRES & ACTION EN MASSE --- */}
                <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '280px' }}>
                        <input 
                            type="text"
                            name="rechercheText"
                            placeholder="Rechercher par CNE, Nom, Prénom ou Filière..."
                            value={rechercheText}
                            onChange={this.handleFiltreChange}
                            style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                        />
                        <select
                            name="filtreStatut"
                            value={filtreStatut}
                            onChange={this.handleFiltreChange}
                            style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', cursor: 'pointer', background: '#fff' }}
                        >
                            <option value="tous">Tous les statuts</option>
                            <option value="en_attente">En attente</option>
                            <option value="valide">Validés</option>
                            <option value="rejete">Rejetés</option>
                        </select>
                    </div>

                    {idsSelectionnes.length > 0 && (
                        <button
                            onClick={this.handleValiderSelection}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                        >
                            ✅ Valider la sélection ({idsSelectionnes.length})
                        </button>
                    )}
                </div>

                {/* --- TABLEAU --- */}
                <div className="table-container">
                    <table className="admin-table" style={{ width: '100%' }}>
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={allSelected} 
                                        onChange={() => this.handleToggleSelectAll(dossiersFiltres)}
                                        style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                                    />
                                </th>
                                <th>CNE</th>
                                <th>Étudiant</th>
                                <th>Cycle & Filière</th>
                                <th>Statut</th>
                                <th>Actions Rapides</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dossiersFiltres.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                                        Aucun dossier ne correspond à votre recherche.
                                    </td>
                                </tr>
                            ) : (
                                dossiersFiltres.map(dossier => (
                                    <tr key={dossier.id}>
                                        <td>
                                            <input 
                                                type="checkbox" 
                                                checked={idsSelectionnes.includes(dossier.id)}
                                                onChange={() => this.handleToggleSelect(dossier.id)}
                                                style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                                            />
                                        </td>
                                        <td><span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{dossier.cne}</span></td>
                                        <td><strong>{dossier.nom} {dossier.prenom}</strong></td>
                                        <td>
                                            <span>{dossier.filiereSouhaitee}</span>
                                            <span className="badge-cycle" style={{ marginLeft: '8px' }}>{dossier.cycle}</span>
                                        </td>
                                        <td>
                                            {dossier.statut === 'en_attente' && <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600' }}>En attente</span>}
                                            {dossier.statut === 'valide' && <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600' }}>Validé</span>}
                                            {dossier.statut === 'rejete' && <span style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600' }}>Rejeté</span>}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                {dossier.statut !== 'valide' && (
                                                    <button
                                                        onClick={() => this.handleChangerStatut(dossier.id, 'valide')}
                                                        style={{ padding: '5px 10px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem' }}
                                                        title="Valider directement"
                                                    >
                                                        ✔ Valider
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => this.handleOuvrirModal(dossier)}
                                                    style={{ padding: '5px 10px', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem' }}
                                                >
                                                    📁 Pièces
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* --- MODALE DE CONSULTATION --- */}
                {modalOuverte && dossierSelectionne && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', width: '90%', maxWidth: '650px', borderRadius: '12px', padding: '25px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '15px' }}>
                                <h3 style={{ margin: 0, color: '#0f172a' }}>Dossier de {dossierSelectionne.nom} {dossierSelectionne.prenom}</h3>
                                <button onClick={this.handleFermerModal} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}>&times;</button>
                            </div>

                            <div style={{ marginBottom: '15px', fontSize: '0.95rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <p><strong>CNE :</strong> <span style={{ fontFamily: 'monospace' }}>{dossierSelectionne.cne}</span></p>
                                <p><strong>Cycle :</strong> {dossierSelectionne.cycle}</p>
                                <p><strong>Filière :</strong> {dossierSelectionne.filiereSouhaitee}</p>
                                <p><strong>Date :</strong> {dossierSelectionne.dateSoumission}</p>
                            </div>

                            <h4 style={{ margin: '15px 0 10px', color: '#334155' }}>Pièces justificatives :</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                                {dossierSelectionne.documents.map((doc, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>📄 {doc.titre} ({doc.nomFichier})</span>
                                        <button 
                                            onClick={() => alert(`Aperçu du fichier : ${doc.nomFichier}`)}
                                            style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                                        >
                                            Voir
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontWeight: '600', fontSize: '0.85rem', marginBottom: '5px', color: '#334155' }}>
                                    Motif du refus (si rejeté) :
                                </label>
                                <input 
                                    type="text"
                                    placeholder="Ex: Document illisible..."
                                    value={motifRefusSaisi}
                                    onChange={(e) => this.setState({ motifRefusSaisi: e.target.value })}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
                                <button
                                    onClick={() => this.handleChangerStatut(dossierSelectionne.id, 'valide')}
                                    style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                                >
                                    ✅ Valider l'inscription
                                </button>
                                <button
                                    onClick={() => this.handleChangerStatut(dossierSelectionne.id, 'rejete', motifRefusSaisi)}
                                    style={{ padding: '8px 16px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                                >
                                    ❌ Rejeter
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }
}