import React, { Component } from 'react';

class Document extends Component {
    state = {
        niveau: "bac", 
        photo: null,
        bac: null,
        releve_bac: null,
        cin: null,
        deug: null,
        releve_deug_1_2: null,
        releve_deug_3_4: null,
        licence: null,
        releve_licence: null,
        master: null,
        releve_master: null,
        cv: null,
        lettre: null
    }

    // Gestion générique pour enregistrer le fichier sélectionné
    handleFileChange = (field, e) => {
        if (e.target.files && e.target.files[0]) {
            this.setState({ [field]: e.target.files[0] });
        }
    }

    render() {
        const { niveau } = this.state; 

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

                <h2>2. Documents requis pour le cycle : {niveau.toUpperCase()}</h2>

                <h3>Photo de profil</h3>
                <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('photo', e)} />

                <h3>CIN</h3>
                <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('cin', e)} />

                <h3>Diplôme Bac</h3>
                <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('bac', e)} />

                <h3>Relevé de notes Bac</h3>
                <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('releve_bac', e)} />

                {(niveau === "deug" || niveau === "licence" || niveau === "master") && (
                    <div style={{ borderTop: "2px solid #e2e8f0", marginTop: "20px", paddingTop: "10px" }}>
                        <h2>Complément DEUG / Bac+2</h2>
                        <h3>Diplôme DEUG ou Attestation de Réussite</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('deug', e)} />

                        <h3>Relevé des notes S1 - S2</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('releve_deug_1_2', e)} />

                        <h3>Relevé des notes S3 - S4</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('releve_deug_3_4', e)} />
                    </div>
                )} 

                {(niveau === "licence" || niveau === "master") && (
                    <div style={{ borderTop: "2px solid #e2e8f0", marginTop: "20px", paddingTop: "10px" }}>
                        <h2>Complément Licence / Bac+3</h2>
                        <h3>Diplôme Licence</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('licence', e)} />

                        <h3>Relevé Licence S5 - S6</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('releve_licence', e)} />
                    </div>
                )}

                {/* --- COMPLÉMENT MASTER --- */}
                {niveau === "master" && (
                    <div style={{ borderTop: "2px solid #e2e8f0", marginTop: "20px", paddingTop: "10px" }}>
                        <h2>Complément Master</h2>
                        <h3>Diplôme Master</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('master', e)} />

                        <h3>Relevé de notes Master</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('releve_master', e)} />

                        <h3>CV</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('cv', e)} />

                        <h3>Lettre de motivation</h3>
                        <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => this.handleFileChange('lettre', e)} />
                    </div>
                )}

                <div style={{ marginTop: '30px', display: 'flex', gap: '10px' }}>
                    {this.props.onRetour && (
                        <button onClick={this.props.onRetour} style={{ padding: '10px 20px', cursor: 'pointer' }}>
                            Retour
                        </button>
                    )}
                    <button 
                        onClick={() => this.props.onSuivant && this.props.onSuivant(this.state)}
                        style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Continuer 
                    </button>
                </div>
            </div>
        );
    }
}

export default Document;