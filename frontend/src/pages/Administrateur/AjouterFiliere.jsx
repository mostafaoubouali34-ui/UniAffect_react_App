import React, { Component } from 'react';
import api from '../../api/axios';
import '../../App.css';

const NOMS_CYCLES = {
    licence: 'Licence',
    master: 'Master',
    doctorat: 'Doctorat',
};

export default class AjouterFiliere extends Component {
    constructor(props) {
        super(props);
        this.state = {
            nomFiliere: '',
            niveau: 'master',
            description: '',
            ouvreInscription: true,
            filieres: [],
            loading: true,
            submitting: false,
            message: '',
            erreur: '',
        };
    }

    componentDidMount() {
        this.chargerFilieres();
    }

    chargerFilieres = async () => {
        this.setState({ loading: true, erreur: '' });
        try {
            const res = await api.get('/filieres');
            const liste = Array.isArray(res.data) ? res.data : (res.data?.filieres || []);
            this.setState({ filieres: liste, loading: false });
        } catch (err) {
            this.setState({
                loading: false,
                erreur: err.response?.data?.message || 'Erreur lors du chargement des filières.',
            });
        }
    };

    handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        this.setState({ [e.target.name]: value });
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        const { nomFiliere, niveau, description, ouvreInscription, filieres } = this.state;
        const nom = nomFiliere.trim();

        if (!nom) {
            this.setState({ erreur: 'Veuillez saisir le nom de la filière.', message: '' });
            return;
        }

        const existe = filieres.some(
            (f) => f.nom.toLowerCase() === nom.toLowerCase() && f.cycle === niveau
        );
        if (existe) {
            this.setState({ erreur: 'Cette filière existe déjà dans ce cycle.', message: '' });
            return;
        }

        this.setState({ submitting: true, erreur: '', message: '' });

        try {
            const res = await api.post('/admin/filieres', {
                nom,
                cycle: niveau,
                description: description.trim(),
                inscription_ouverte: ouvreInscription,
            });

            const nouvelle = res.data?.filiere || res.data;

            this.setState((prev) => ({
                filieres: [nouvelle, ...prev.filieres],
                message: `La filière "${nom}" (${NOMS_CYCLES[niveau]}) a été ajoutée avec succès !`,
                erreur: '',
                nomFiliere: '',
                description: '',
                submitting: false,
            }));
        } catch (err) {
            const data = err.response?.data;
            const msg = data?.errors
                ? Object.values(data.errors)[0][0]
                : data?.message || "Erreur lors de l'ajout de la filière.";
            this.setState({ erreur: msg, message: '', submitting: false });
        }
    };

    supprimer = async (filiere) => {
        if (!window.confirm(`Supprimer la filière "${filiere.nom}" ?`)) return;

        this.setState({ erreur: '', message: '' });

        try {
            await api.delete(`/admin/filieres/${filiere.id}`);
            this.setState((prev) => ({
                filieres: prev.filieres.filter((f) => f.id !== filiere.id),
                message: `La filière "${filiere.nom}" a été supprimée.`,
            }));
        } catch (err) {
            this.setState({
                erreur: err.response?.data?.message || 'Erreur lors de la suppression.',
            });
        }
    };

    render() {
        const {
            nomFiliere,
            niveau,
            description,
            ouvreInscription,
            filieres,
            loading,
            submitting,
            message,
            erreur,
        } = this.state;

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
                                <option value="licence">Licence</option>
                                <option value="master">Master</option>
                                <option value="doctorat">Doctorat</option>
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

                        <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '15px' }} disabled={submitting}>
                            {submitting ? 'Enregistrement...' : 'Ajouter la filière & Ouvrir les inscriptions'}
                        </button>
                    </form>
                </div>

                <div className="auth-card" style={{ maxWidth: '600px', margin: '24px auto 0', textAlign: 'left' }}>
                    <h4 style={{ margin: '0 0 12px 0' }}>Filières enregistrées ({filieres.length})</h4>

                    {loading ? (
                        <p style={{ color: '#64748b', margin: 0 }}>Chargement des filières...</p>
                    ) : filieres.length === 0 ? (
                        <p style={{ color: '#64748b', margin: 0 }}>Aucune filière pour le moment.</p>
                    ) : (
                        filieres.map((f) => (
                            <div key={f.id} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '10px 0', borderBottom: '1px solid #f1f5f9', gap: '8px'
                            }}>
                                <div>
                                    <strong>{f.nom}</strong>{' '}
                                    <span style={{
                                        background: '#e0f2fe', color: '#0369a1', padding: '2px 8px',
                                        borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600'
                                    }}>
                                        {NOMS_CYCLES[f.cycle] || f.cycle}
                                    </span>
                                    <div style={{ fontSize: '0.8rem', color: f.inscription_ouverte ? '#15803d' : '#b91c1c' }}>
                                        {f.inscription_ouverte ? 'Inscriptions ouvertes' : 'Inscriptions fermées'}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => this.supprimer(f)}
                                    style={{
                                        background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca',
                                        borderRadius: '6px', padding: '4px 10px', cursor: 'pointer'
                                    }}
                                >
                                    Supprimer
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        );
    }
}