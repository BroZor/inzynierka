// src/components/CreateEvent.jsx
import React, { useState } from 'react';
import './css/CreateEvent.css';

const CreateEvent = () => {
    const [eventDetails, setEventDetails] = useState({
        name: '',
        description: '',
        status: '',
        tags: '',
        website: '',
        ticketCost: '',
        country: '',
        state: '',
        city: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({
            ...eventDetails,
            [name]: value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Logic to handle form submission
        console.log('Event Details:', eventDetails);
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

                <label htmlFor="status">Status</label>
                <input
                    type="text"
                    id="status"
                    name="status"
                    value={eventDetails.status}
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

                <button type="submit">Save Event</button>
            </form>
        </div>
    );
};

export default CreateEvent;
