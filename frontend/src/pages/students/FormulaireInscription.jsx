import React, { Component } from 'react';
import '../../App.css';

class FormulaireInscription extends Component {
    state = {
       
        envoye: false ,
    };

    

    handleSubmit = (e) => {
        e.preventDefault();
        this.setState({ envoye: true });
    };

    render() {
        if (this.state.envoye) {
            return <div className="p-4 text-center"><h3>Dossier envoyé avec succès !</h3></div>;
        }

        return (
            <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">Inscription Universitaire</h2>

                <form onSubmit={this.handleSubmit} className="space-y-4">
                   
                    

                    
                    <div className="space-y-3 pt-3 border-t">
                        <div>
                            <label className="block text-sm font-semibold mb-1">PHOTO :</label>
                            <input type="file" name="photo" className="w-full text-sm" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-1">CIN :</label>
                            <input type="file" name="cin" className="w-full text-sm" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-1">BACALAUREAT :</label>
                            <input type="file" name="baccalaureat" className="w-full text-sm" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-1">RELEVER_NOTE BACALAUREAT :</label>
                            <input type="file" name="relever_note" className="w-full text-sm" />
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-green-600 text-white p-2 rounded mt-4">
                        Soumettre
                    </button>
                </form>
            </div>
        );
    }
}

export default FormulaireInscription;