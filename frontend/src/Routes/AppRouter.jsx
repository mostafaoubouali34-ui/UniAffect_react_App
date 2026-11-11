import React, { Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import AdminLayout from '../Layout/AdminLayout';
import StudentsLayout from '../Layout/StudentsLayout';

import Accueil from '../pages/Home/Accueil';
import Login from '../pages/Auth/Login' ;
import Register from '../pages/Auth/Register' ;


import GestionInscription from '../pages/Administrateur/GestionInscription';
import AffectationFiliere from '../pages/Administrateur/AffectationFiliere';

import FormulaireInscription from '../pages/students/FormulaireInscription';
import MesNotification from '../pages/students/MesNotification' ;

const InscriptionEtudiant = () => <div style={{padding: '20px'}}><h3>Formulaire d'inscription étudiant</h3></div>;
const SuiviDossier = () => <div style={{padding: '20px'}}><h3>Suivi de votre dossier</h3></div>;
const NotificationsEtudiant = () => <div style={{padding: '20px'}}><h3>Mes Notifications</h3></div>;

export default class AppRouter extends Component {
    render() {
        return (
            <Router>
                <Routes>
                    <Route path="/" element={<Accueil />} />

                    <Route path="/admin" element={<AdminLayout />}>
                        <Route path="inscription" element={<GestionInscription />} />
                        <Route path="affectation" element={<AffectationFiliere />} />
                    </Route>
                  
                    <Route path="/Login"  element={<Login />}/>
                    <Route path='/Register' element = {<Register />} />

                    
                    <Route path="/students" element={<StudentsLayout />}>
                        <Route path="inscription" element={<FormulaireInscription />} />
                        <Route path="suivi" element={<SuiviDossier />} />
                        <Route path="notifications" element={<MesNotification />} />
                    </Route>

                    

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        );
    }
}