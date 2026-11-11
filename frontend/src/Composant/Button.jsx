import React, { Component } from 'react';
import '../App.css';


class Button extends Component {
    render() {
        const { text, onClick, type = 'submit' } = this.props;

        return (
            <button type={type} onClick={onClick} className="btn btn-primary">
                {text}
            </button>
        );
    }
}

export default Button; 