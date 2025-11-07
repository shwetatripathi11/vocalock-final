/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Edit.css';

const Edit = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        email: '',
        phone: '',
        profilePicture: null,
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const userEmail = localStorage.getItem('email');

    useEffect(() => {
        if (!userEmail) {
            navigate('/login');
            return;
        }

        const fetchUserData = async () => {
            try {
                const response = await fetch('http://localhost:5001/api/auth/getemployee', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email: userEmail })
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch user data');
                }

                const data = await response.json();
                
                setFormData({
                    firstname: data.firstname || '',
                    lastname: data.lastname || '',
                    email: data.email || userEmail,
                    phone: data.phone || '',
                    profilePicture: null
                });

                if (data.image && data.image !== '/uploads/default-avatar.png') {
                    setImagePreview(`http://localhost:5001${data.image}`);
                }

                setError('');
            } catch (error) {
                console.error('Error fetching user data:', error);
                setError('Failed to load user data.');
            }
        };

        fetchUserData();
    }, [navigate, userEmail]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, profilePicture: file });
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('firstname', formData.firstname);
            formDataToSend.append('lastname', formData.lastname);
            formDataToSend.append('email', formData.email);
            formDataToSend.append('phone', formData.phone);
            
            if (formData.profilePicture) {
                formDataToSend.append('image', formData.profilePicture);
            }

            const response = await fetch('http://localhost:5001/api/auth/updateemployee', {
                method: 'POST',
                body: formDataToSend,
            });

            if (!response.ok) {
                throw new Error('Failed to update profile');
            }

            const data = await response.json();
            
            if (data.success) {
                localStorage.setItem('user', JSON.stringify(data.user));
                
                alert('✅ Profile updated successfully!');
                setError('');
                navigate('/userdashboard');
            } else {
                throw new Error(data.message || 'Update failed');
            }

        } catch (error) {
            console.error('Error updating profile:', error);
            setError('Failed to update profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const HandleBackbtn = (e) => {
        e.preventDefault();
        navigate('/userdashboard');
    };

    return (
        <div className="Editing-Information">
            <h1>Edit Your Information</h1>
            {error && <p className="error">{error}</p>}
            
            {imagePreview && (
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <img 
                        src={imagePreview} 
                        alt="Profile Preview" 
                        style={{ 
                            width: '150px', 
                            height: '150px', 
                            borderRadius: '50%', 
                            objectFit: 'cover',
                            border: '3px solid #007bff'
                        }} 
                    />
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                        {formData.profilePicture ? 'New Image Preview' : 'Current Profile Picture'}
                    </p>
                </div>
            )}
            
            <form onSubmit={handleSubmit} className="form-container">
                <label>First Name</label>
                <input
                    type="text"
                    name="firstname"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    required
                />

                <label>Last Name</label>
                <input
                    type="text"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    required
                    readOnly
                    className='readOnly'
                />

                <label>Phone</label>
                <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                />

                <label>Profile Picture</label>
                <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Updating...' : 'Update'}
                </button>
                <button type="button" onClick={HandleBackbtn} disabled={loading}>
                    Back
                </button>
            </form>
        </div>
    );
};

export default Edit;
