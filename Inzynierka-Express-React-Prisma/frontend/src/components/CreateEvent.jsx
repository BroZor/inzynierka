import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import './css/CreateEvent.css';

const CreateEvent = () => {
    const navigate = useNavigate(); // Initialize useNavigate

    const [eventDetails, setEventDetails] = useState({
        name: '',
        description: '',
        tags: '',
        website: '',
        ticketCost: '',
        country: '',
        state: '',
        city: '',
    });

    const [imagePreviews, setImagePreviews] = useState([]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({
            ...eventDetails,
            [name]: value,
        });
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setEventDetails({
            ...eventDetails,
            image: files,
        });

        const previews = files.map(file => {
            const fileReader = new FileReader();
            fileReader.onloadend = () => {
                setImagePreviews(prevPreviews => [...prevPreviews, fileReader.result]);
            };
            fileReader.readAsDataURL(file);
            return file;
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Event Details:', eventDetails);

        const formData = new FormData();
        formData.append('name', eventDetails.name);
        formData.append('description', eventDetails.description);
        formData.append('tags', eventDetails.tags);
        formData.append('website', eventDetails.website);
        formData.append('ticketCost', eventDetails.ticketCost);
        formData.append('country', eventDetails.country);
        formData.append('state', eventDetails.state);
        formData.append('city', eventDetails.city);

        if (eventDetails.image) {
            eventDetails.image.forEach(file => {
                formData.append('images', file);
            });
        }

        // Send formData to server
        // fetch('/api/events', {
        //     method: 'POST',
        //     body: formData,
        // })
        // .then(response => response.json())
        // .then(data => console.log('Success:', data))
        // .catch(error => console.error('Error:', error));
    };

    const handleCancel = () => {
        // Redirect to the EventList
        navigate('/events'); // Use the path to your EventList component
    };

    return (
        <div className="create-event-container">
            <form className="create-event-form" onSubmit={handleSubmit}>
                <h1>Create Event</h1>
                <label htmlFor="name">Event Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    value={eventDetails.name}
                    onChange={handleChange}
                    required
                />
                
                <label htmlFor="description">Event Description</label>
                <textarea
                    id="description"
                    name="description"
                    value={eventDetails.description}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="tags">Tags</label>
                <input
                    type="text"
                    id="tags"
                    name="tags"
                    value={eventDetails.tags}
                    onChange={handleChange}
                />

                <label htmlFor="website">Website</label>
                <input
                    type="url"
                    id="website"
                    name="website"
                    value={eventDetails.website}
                    onChange={handleChange}
                />

                <label htmlFor="ticketCost">Ticket Cost</label>
                <input
                    type="text"
                    id="ticketCost"
                    name="ticketCost"
                    value={eventDetails.ticketCost}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="country">Country</label>
                <input
                    type="text"
                    id="country"
                    name="country"
                    value={eventDetails.country}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="state">State</label>
                <input
                    type="text"
                    id="state"
                    name="state"
                    value={eventDetails.state}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="city">City</label>
                <input
                    type="text"
                    id="city"
                    name="city"
                    value={eventDetails.city}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="images">Images</label>
                <input
                    type="file"
                    id="images"
                    name="images"
                    multiple
                    onChange={handleFileChange}
                />

                <div className="image-previews">
                    {imagePreviews.map((preview, index) => (
                        <div className="image-preview" key={index}>
                            <img src={preview} alt={`Preview ${index + 1}`} />
                        </div>
                    ))}
                </div>

                <div className="form-buttons">
                    <button type="submit">Save Event</button>
                    <button type="button" onClick={handleCancel}>Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default CreateEvent;
