import React, { Component } from 'react';
import '../../App.css';

class MesNotification extends Component {
    state = {
        notifications: [
            {
                id: 1,
                titre: "Statut Inscription",
                message: "Votre dossier a été bien reçu et est en cours de traitement par la scolarité.",
                date: "Aujourd'hui, 10:30",
                type: "info"
            },
            {
                id: 2,
                titre: "Affectation Filière",
                message: "Félicitations ! Vous avez été affecté(e) en Génie Informatique.",
                date: "Hier, 14:15",
                type: "success"
            }
        ]
    };

    render() {
        return (
            <div className="max-w-md">
                <h2>Mes Notifications</h2>

                <div className="space-y-3">
                    {this.state.notifications.map((note) => (
                        <div key={note.id} className={`notification-card ${note.type}`}>
                            <div className="notification-header">
                                <span className="notification-title">{note.titre}</span>
                                <span className="notification-date">{note.date}</span>
                            </div>
                            <p className="notification-message">{note.message}</p>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
}

export default MesNotification;