
import { useState, useContext } from 'react';
import { AuthToken } from './AuthToken';
import { API_URL, errorMessage } from './api';

function AddStore({ onStoreAdded }) {

    const { authToken } = useContext(AuthToken);


    const [formData, setFormData] = useState({
        name: '',
        location: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/stores`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`,
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const result = await response.json();
                setMessage('Store Added!');
                console.log('Success:', result);
                // Handle successful login (e.g., redirect, store token, etc.)
                if (onStoreAdded) {
                    onStoreAdded();
                }

            } else {
                setMessage(errorMessage(response, 'Add Store'));
            }
        } catch (error) {
            setMessage('Network error. Please try again.');
            console.error('Error:', error);
        } finally {
            setIsSubmitting(false);
        }


    }

    return (
        <>
            <h3>Add a Store</h3>

            <form>
                <label htmlFor="name">Name: </label>
                <input type="text" name="name" onChange={handleInputChange}></input><br />
                <label htmlFor="location">Location: </label>
                <input type="text" name="location" onChange={handleInputChange}></input><br />
                <br />
                <button type="submit" onClick={handleSubmit}>Add Store</button><br />
            </form>
            {message && <p>{message}</p>}
        </>
    );

}

export default AddStore;