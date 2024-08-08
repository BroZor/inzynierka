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

    const [imagePreviews, setImagePreviews] = useState([]); // Stan dla wielu miniatur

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

        // Generowanie miniatur dla wybranych plików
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

        // Użycie FormData do przesyłania danych formularza
        const formData = new FormData();
        formData.append('name', eventDetails.name);
        formData.append('description', eventDetails.description);
        formData.append('status', eventDetails.status);
        formData.append('tags', eventDetails.tags);
        formData.append('website', eventDetails.website);
        formData.append('ticketCost', eventDetails.ticketCost);
        formData.append('country', eventDetails.country);
        formData.append('state', eventDetails.state);
        formData.append('city', eventDetails.city);

        // Dodawanie wielu plików do FormData
        if (eventDetails.image) {
            eventDetails.image.forEach(file => {
                formData.append('images', file);
            });
        }

        // Wysłanie formData do serwera
        // fetch('/api/events', {
        //     method: 'POST',
        //     body: formData,
        // })
        // .then(response => response.json())
        // .then(data => console.log('Success:', data))
        // .catch(error => console.error('Error:', error));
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

                <button type="submit">Save Event</button>
            </form>
        </div>
    );
};

export default CreateEvent;
