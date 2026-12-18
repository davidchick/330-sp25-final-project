import { useState, useContext } from 'react';
import { AuthToken } from './AuthToken';
import { API_URL, errorMessage } from './api';

function AddItem({ onItemAdded }) {

    const { authToken } = useContext(AuthToken);


    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: ''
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
            const response = await fetch(`${API_URL}/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`,
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const result = await response.json();
                setMessage('Item Added!');
                console.log('Success:', result);
                // Handle successful login (e.g., redirect, store token, etc.)
                if (onItemAdded) {
                    onItemAdded();
                }

            } else {
                setMessage(errorMessage(response, 'Add Item'));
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
            <h3>Add an Item</h3>


            <form>
                    <label htmlFor="name">Name: </label>
                    <input type="text" name="name" onChange={handleInputChange} disabled={!Boolean(authToken)}></input><br />
                    <label htmlFor="location">Description: </label>
                    <input type="text" name="description" onChange={handleInputChange} disabled={!Boolean(authToken)}></input><br />
                    <label htmlFor="category">Category: </label>
                    <input type="text" name="category" onChange={handleInputChange} disabled={!Boolean(authToken)}></input><br />
                    <br />
                    <button type="submit" onClick={handleSubmit} disabled={!Boolean(authToken)}>Add Item</button><br />
            </form>
            {message && <p>{message}</p>}


        </>
    );

}

export default AddItem;