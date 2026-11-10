import React, { Component } from 'react';
import '../App.css';

class Input extends Component {
    render() {
        const { label, type = 'text', name, value, onChange, placeholder } = this.props;

        return (
            <div className="input-group">
                {label && <label className="input-label">{label}</label>}
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="input-field"
                />
            </div>
        );
    }
}

export default Input;