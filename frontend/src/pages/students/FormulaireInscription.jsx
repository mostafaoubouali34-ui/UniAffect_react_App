import React, { Component } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

class FormulaireInscription extends Component {
    state = {
        niveau: "bac",
        photo: null, cin: null, bac: null, releve_bac: null,
        deug: null, releve_deug_1_2: null, releve_deug_3_4: null,
        licence: null, releve_licence: null,
        master: null, releve_master: null, cv: null, lettre: null,

        existing: {},   // fichiers déjà enregistrés en base
        errors: {},     // erreurs de validation Laravel
        message: "",
        loading: false
    }

    // Au chargement : récupérer le dossier déjà envoyé
    componentDidMount() {
        api.get('/document')
            .then((res) => {
                const doc = res.data.data;
                if (doc) {
                    this.setState({ existing: doc, niveau: doc.niveau });
                }
            })
            .catch((err) => console.log(err));
    }

    handleFileChange = (field, e) => {
        if (e.target.files && e.target.files[0]) {
            this.setState({ [field]: e.target.files[0] });
        }
    }

    handleSubmit = async () => {
        this.setState({ loading: true, errors: {}, message: "" });

        const formData = new FormData();
        formData.append('niveau', this.state.niveau);

        const champs = [
            'photo', 'cin', 'bac', 'releve_bac',
            'deug', 'releve_deug_1_2', 'releve_deug_3_4',
            'licence', 'releve_licence',
            'master', 'releve_master', 'cv', 'lettre'
        ];

        champs.forEach((champ) => {
            if (this.state[champ]) {
                formData.append(champ, this.state[champ]);
            }
        });

        try {
            const res = await api.post('/document', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            this.setState({
                existing: res.data.data,
                message: "Documents enregistrés avec succès ✅",
                loading: false
            });

            // Aller à la page profil après 1 seconde
            setTimeout(() => this.props.navigate('/students/profil'), 1000);

        } catch (error) {
            if (error.response?.status === 422) {
                this.setState({ errors: error.response.data.errors });
            } else {
                this.setState({ message: "Erreur du serveur, réessayez." });
            }
            this.setState({ loading: false });
        }
    }

    // Un champ fichier (titre + input + état + erreur)
    renderChamp = (field, titre) => {
        const { existing, errors } = this.state;
        const fichierChoisi = this.state[field];

        return (
            <div style={{ marginBottom: '15px' }}>
                <h3>{titre}</h3>
                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => this.handleFileChange(field, e)}
                />

                {fichierChoisi && (
                    <p style={{ color: '#2563eb', margin: '5px 0' }}>
                        Sélectionné : {fichierChoisi.name}
                    </p>
                )}

                {!fichierChoisi && existing[field] && (
                    <p style={{ color: 'green', margin: '5px 0' }}>✅ Déjà envoyé</p>
                )}

                {errors[field] && (
                    <p style={{ color: 'red', margin: '5px 0' }}>{errors[field][0]}</p>
                )}
            </div>
        );
    }

    render() {
        const { niveau, message, loading } = this.state;

        return (
            <div className="doc" style={{ padding: '20px', maxWidth: '700px', margin: '0 auto' }}>
                <h1>Dossier d'inscription</h1>

                <h2>1. Choisissez votre niveau</h2>
                <select
                    style={{
                        padding: "8px 12px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "1rem",
                        backgroundColor: "#fff",
                        cursor: "pointer",
                        marginBottom: "20px",
                        width: "100%"
                    }}
                    value={niveau}
                    onChange={(e) => this.setState({ niveau: e.target.value })}
                >
                    <option value="bac">Bac</option>
                    <option value="deug">DEUG</option>
                    <option value="licence">Licence</option>
                    <option value="master">Master</option>
                </select>

                <hr style={{ border: '0', borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />

                <h2>2. Documents requis pour le cycle : BAC</h2>

                {this.renderChamp('photo', 'Photo de profil')}
                {this.renderChamp('cin', 'CIN')}
                {this.renderChamp('bac', 'Diplôme Bac')}
                {this.renderChamp('releve_bac', 'Relevé de notes Bac')}

                {(niveau === "deug" || niveau === "licence" || niveau === "master") && (
                    <div style={{ borderTop: "2px solid #e2e8f0", marginTop: "20px", paddingTop: "10px" }}>
                        <h2>Complément DEUG / Bac+2</h2>
                        {this.renderChamp('deug', 'Diplôme DEUG ou Attestation de Réussite')}
                        {this.renderChamp('releve_deug_1_2', 'Relevé des notes S1 - S2')}
                        {this.renderChamp('releve_deug_3_4', 'Relevé des notes S3 - S4')}
                    </div>
                )}

                {(niveau === "licence" || niveau === "master") && (
                    <div style={{ borderTop: "2px solid #e2e8f0", marginTop: "20px", paddingTop: "10px" }}>
                        <h2>Complément Licence / Bac+3</h2>
                        {this.renderChamp('licence', 'Diplôme Licence')}
                        {this.renderChamp('releve_licence', 'Relevé Licence S5 - S6')}
                    </div>
                )}

                {niveau === "master" && (
                    <div style={{ borderTop: "2px solid #e2e8f0", marginTop: "20px", paddingTop: "10px" }}>
                        <h2>Complément Master</h2>
                        {this.renderChamp('master', 'Diplôme Master')}
                        {this.renderChamp('releve_master', 'Relevé de notes Master')}
                        {this.renderChamp('cv', 'CV')}
                        {this.renderChamp('lettre', 'Lettre de motivation')}
                    </div>
                )}

                {message && <p style={{ marginTop: '20px', fontWeight: 'bold' }}>{message}</p>}

                <div style={{ marginTop: '30px', display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => this.props.navigate(-1)}
                        style={{ padding: '10px 20px', cursor: 'pointer' }}
                    >
                        Retour
                    </button>
                    <button
                        onClick={this.handleSubmit}
                        disabled={loading}
                        style={{
                            padding: '10px 20px',
                            background: '#2563eb',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            opacity: loading ? 0.6 : 1
                        }}
                    >
                        {loading ? 'Envoi...' : 'Continuer'}
                    </button>
                </div>
            </div>
        );
    }
}

// Wrapper : permet d'utiliser useNavigate dans un composant classe
function FormulaireInscriptionWrapper(props) {
    const navigate = useNavigate();
    return <FormulaireInscription {...props} navigate={navigate} />;
}

export default FormulaireInscriptionWrapper;