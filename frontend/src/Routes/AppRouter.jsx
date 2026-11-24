import React, { Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import AdminLayout from '../Layout/AdminLayout';
import StudentsLayout from '../Layout/StudentsLayout';

import Accueil from '../pages/Home/Accueil';
import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';

import GestionInscription from '../pages/Administrateur/GestionInscription';
import AffectationFiliere from '../pages/Administrateur/AffectationFiliere';
import AjouterFiliere from '../pages/Administrateur/AjouterFiliere';

import FormulaireInscription from '../pages/students/FormulaireInscription';
import MesNotification from '../pages/students/MesNotification';
import Formationdisponible from '../pages/students/Formationdisponible';

import ProfilEtudiant  from '../pages/students/ProfilEtudiant' ; 

export default class AppRouter extends Component {
    render() {
        return (
            <Router>
                <Routes>
                    <Route path="/" element={<Accueil />} />



                    <Route path="/admin" element={<AdminLayout />}>
                        <Route path="inscriptions" element={<GestionInscription />} />
                        <Route path="affectations" element={<AffectationFiliere />} />
                        <Route path="ajouterfiliere" element={<AjouterFiliere />} />
                    </Route>
                
                    <Route path="/Login" element={<Login />} />
                    <Route path="/Register" element={<Register />} />
                    
                    <Route path="/students" element={<StudentsLayout />}>
                        <Route path="inscription" element={<FormulaireInscription />} />
                        <Route path="suivi" element={<Formationdisponible />} />
                        <Route path="notifications" element={<MesNotification />} />
                        <Route path="profil" element={<ProfilEtudiant />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        );
    }
}