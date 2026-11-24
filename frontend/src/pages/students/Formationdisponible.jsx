import React, { Component } from 'react';
import { jsPDF } from 'jspdf';
import api from '../../api/axios';
import '../../App.css';

const NIVEAUX = {
    licence: 'Licence',
    master: 'Master',
    doctorat: 'Doctorat',
};

const CYCLE_PAR_NIVEAU = {
    licence: 'licence',
    master: 'master',
    doctorat: 'doctorat',
};

export default class FormationDisponible extends Component {
    constructor(props) {
        super(props);
        this.state = {
            etudiant: null,
            niveau: '',
            filieres: [],
            recherche: '',
            loading: false,
            submittingId: null,
            erreur: '',
            message: '',
        };
    }

    componentDidMount() {
        this.chargerEtudiant();
    }

    chargerEtudiant = async () => {
        try {
            const res = await api.get('/me');
            const profil = res.data?.user || res.data;
            this.setState({ etudiant: profil });
        } catch (err) {
            this.setState({ erreur: 'Impossible de charger votre profil.' });
        }
    };

    handleNiveau = async (e) => {
        const niveau = e.target.value;
        this.setState({ niveau, filieres: [], recherche: '', message: '', erreur: '' });

        if (!niveau) return;

        this.setState({ loading: true });
        try {
            const res = await api.get('/filieres', {
                params: {
                    cycle: CYCLE_PAR_NIVEAU[niveau],
                    ouverte: 1,
                },
            });

            const liste = Array.isArray(res.data) ? res.data : (res.data?.filieres || []);
            const ouvertes = liste.filter((f) => f.inscription_ouverte !== false);

            this.setState({ filieres: ouvertes, loading: false });
        } catch (err) {
            const status = err.response?.status;
            this.setState({
                loading: false,
                erreur: `Impossible de charger les filières${status ? ` (erreur ${status})` : ''}.`,
            });
        }
    };

    handleRecherche = (e) => {
        this.setState({ recherche: e.target.value });
    };

    getFilieresAffichees() {
        const { filieres, recherche } = this.state;
        const q = recherche.trim().toLowerCase();
        if (!q) return filieres;
        return filieres.filter((f) => (f.nom || '').toLowerCase().includes(q));
    }

    postuler = async (filiere) => {
        const { etudiant, niveau } = this.state;
        if (!etudiant) {
            this.setState({ erreur: 'Profil étudiant introuvable.' });
            return;
        }

        this.setState({ submittingId: filiere.id, erreur: '', message: '' });

        try {
            await api.post(`/filieres/${filiere.id}/postuler`);

            const doc = new jsPDF();
            const datePostulation = new Date().toLocaleDateString('fr-FR');

            doc.setFontSize(20);
            doc.text('UniAffect', 105, 25, { align: 'center' });
            doc.setFontSize(15);
            doc.text('Attestation de candidature', 105, 38, { align: 'center' });
            doc.line(20, 44, 190, 44);

            const lignes = [
                ['Nom', etudiant.nom || ''],
                ['Prénom', etudiant.prenom || ''],
                ['CNE', etudiant.cne || 'Non renseigné'],
                ['Niveau visé', NIVEAUX[niveau] || niveau],
                ['Filière', filiere.nom],
                ['Date de postulation', datePostulation],
            ];

            doc.setFontSize(12);
            let y = 62;
            lignes.forEach(([libelle, valeur]) => {
                doc.setFont('helvetica', 'bold');
                doc.text(libelle + ' :', 25, y);
                doc.setFont('helvetica', 'normal');
                doc.text(String(valeur), 80, y);
                y += 14;
            });

            doc.setFontSize(10);
            doc.text('Document généré automatiquement par UniAffect.', 105, 270, { align: 'center' });

            doc.save(`candidature_${etudiant.nom || 'etudiant'}_${filiere.nom.replace(/\s+/g, '_')}.pdf`);
            this.setState({
                submittingId: null,
                message: `Candidature enregistrée et PDF téléchargé pour « ${filiere.nom} ».`,
            });
        } catch (err) {
            this.setState({
                submittingId: null,
                erreur: err.response?.data?.message || 'Erreur lors de la postulation.',
            });
        }
    };

    renderCarte(f) {
        const isSubmitting = this.state.submittingId === f.id;

        return (
            <div key={f.id} style={{
                background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px',
                padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '8px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '8px' }}>
                    <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.05rem' }}>{f.nom}</h4>
                    <span style={{
                        background: '#e0f2fe', color: '#0369a1', padding: '2px 10px',
                        borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600',
                        textTransform: 'capitalize', whiteSpace: 'nowrap'
                    }}>
                        {f.cycle}
                    </span>
                </div>

                <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>
                    {f.description || 'Aucune description.'}
                </p>

                <button
                    className="btn btn-primary"
                    style={{ marginTop: '8px' }}
                    disabled={!this.state.etudiant || isSubmitting}
                    onClick={() => this.postuler(f)}
                >
                    {isSubmitting ? 'Enregistrement...' : 'Postuler (télécharger le PDF)'}
                </button>
            </div>
        );
    }

    render() {
        const { niveau, recherche, loading, erreur, message } = this.state;
        const filieres = this.getFilieresAffichees();

        return (
            <div className="admin-page" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <h2>Formations disponibles</h2>
                <p className="page-description">
                    Choisissez un niveau pour voir les filières ouvertes, puis postulez.
                </p>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '4px' }}>
                        Niveau
                    </label>
                    <select
                        value={niveau}
                        onChange={this.handleNiveau}
                        style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                    >
                        <option value="">-- Choisir un niveau --</option>
                        <option value="licence">Licence</option>
                        <option value="master">Master</option>
                        <option value="doctorat">Doctorat</option>
                    </select>
                </div>

                {niveau && (
                    <input
                        type="text"
                        value={recherche}
                        onChange={this.handleRecherche}
                        placeholder="Rechercher une filière..."
                        style={{
                            width: '100%', padding: '10px', border: '1px solid #cbd5e1',
                            borderRadius: '8px', marginBottom: '20px', boxSizing: 'border-box'
                        }}
                    />
                )}

                {erreur && <div className="alert-error">{erreur}</div>}
                {message && (
                    <div style={{ color: '#15803d', fontWeight: '600', marginBottom: '16px' }}>{message}</div>
                )}

                {!niveau ? (
                    <p style={{ color: '#64748b' }}>Sélectionnez un niveau pour afficher les filières.</p>
                ) : loading ? (
                    <p>Chargement...</p>
                ) : filieres.length === 0 && !erreur ? (
                    <p style={{ color: '#64748b' }}>Aucune filière ouverte pour ce niveau.</p>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: '20px'
                    }}>
                        {filieres.map((f) => this.renderCarte(f))}
                    </div>
                )}
            </div>
        );
    }
}