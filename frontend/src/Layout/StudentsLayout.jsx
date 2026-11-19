import React, { Component } from 'react';
import { Outlet } from 'react-router-dom';
import '../App.css'; 
import Navbar from '../Composant/Navbar';
import Footer from '../Composant/Footer';

class StudentsLayout extends Component {
    render() {
        return (
            <div className="student-layout-container">
                <Navbar isLoggedIn={true} role="students" />

                <main className="page-stu">
                    <Outlet />
                </main>

                <Footer />
            </div>
        );
    }
}

export default StudentsLayout;