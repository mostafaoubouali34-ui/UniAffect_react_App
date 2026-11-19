import React, { Component } from 'react';
import '../../App.css';

export default class ProfilEtudiant extends Component {
    constructor(props) {
        super(props);
        this.state = {
            etudiant: {
                cne: 'D1219831',
                nom: 'El Amrani',
                prenom: 'Youssef',
                email: 'youssef.elamrani@etu.ua.ma',
                telephone: '+212 6 12 34 56 78'
            }
        };
    }

    renderRow(label, value, mono = false) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 0',
                borderBottom: '1px solid #f1f5f9'
            }}>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>{label}</span>
                <span style={{
                    fontSize: '1rem',
                    color: '#1e293b',
                    fontWeight: '500',
                    fontFamily: mono ? 'monospace' : 'inherit'
                }}>
                    {value}
                </span>
            </div>
        );
    }

    renderSection(title, children) {
        return (
            <div style={{
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.5rem 2rem',
                marginBottom: '20px'
            }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '1.1rem' }}>{title}</h4>
                {children}
            </div>
        );
    }

    render() {
        const { etudiant } = this.state;

        return (
            <div className="admin-page" style={{ maxWidth: '900px', margin: '0 auto' }}>
                <h2>Mon Profil</h2>
                <p className="page-description">
                    Consultez vos informations personnelles.
                </p>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(220px, 1fr) 2fr',
                    gap: '24px',
                    alignItems: 'start'
                }}>

                    {/* Colonne gauche : carte d'identité */}
                    <div style={{
                        background: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '2rem 1.5rem',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            width: '96px',
                            height: '96px',
                            borderRadius: '50%',
                            background: '#2563eb',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '2rem',
                            fontWeight: 'bold',
                            margin: '0 auto 16px'
                        }}>
                            {etudiant.prenom.charAt(0)}{etudiant.nom.charAt(0)}
                        </div>
                        <h3 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '1.3rem' }}>
                            {etudiant.prenom} {etudiant.nom}
                        </h3>
                        <span style={{
                            display: 'inline-block',
                            background: '#e0f2fe',
                            color: '#0369a1',
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            fontFamily: 'monospace'
                        }}>
                            {etudiant.cne}
                        </span>
                    </div>

                    {/* Colonne droite : sections */}
                    <div>
                        {this.renderSection('Identité', (
                            <>
                                {this.renderRow('Nom', etudiant.nom)}
                                {this.renderRow('Prénom', etudiant.prenom)}
                                {this.renderRow('CNE', etudiant.cne, true)}
                            </>
                        ))}

                        {this.renderSection('Contact', (
                            <>
                                {this.renderRow('Adresse email', etudiant.email)}
                                {this.renderRow('Téléphone', etudiant.telephone)}
                            </>
                        ))}
                    </div>

                </div>
            </div>
        );
    }
}