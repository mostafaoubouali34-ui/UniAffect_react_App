import React, { Component } from 'react';
import { Outlet } from 'react-router-dom';
import '../App.css';
import Navbar from  '../Composant/Navbar';
import Footer from '../Composant/Footer';

class AdminLayout extends Component {
    render() {
        return (
            <div className="admin-layout-container">
                <Navbar isLoggedIn={true} role="admin" />

                <main className="page-content">
                    <Outlet />
                </main>

                <Footer />
            </div>
        );
    }
}

export default AdminLayout;