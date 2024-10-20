import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import './css/CreateEvent.css';

const EditEvent = ({ eventId }) => {
    const axiosPrivate = useAxiosPrivate();
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [topics, setTopics] = useState([]);
    const [errMsg, setErrMsg] = useState('');
    const [eventDates, setEventDates] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());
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
        categories: [],
        topics: [],
        image: []
    });
    const [imagePreviews, setImagePreviews] = useState([]);

    useEffect(() => {
        const fetchEventData = async () => {
            try {
                const response = await axiosPrivate.get(`/edit-event/${eventId}`);
                const eventData = response.data.event;
                setEventDetails({
                    name: eventData.name,
                    description: eventData.description,
                    status: eventData.status,
                    tags: eventData.tags,
                    website: eventData.website,
                    ticketCost: eventData.ticket_cost,
                    country: eventData.Country_id,
                    state: eventData.State_id,
                    city: eventData.City_id,
                    categories: eventData.categories.map(cat => cat.id),
                    topics: eventData.topics.map(top => top.id),
                    image: [] 
                });
                setEventDates(eventData.eventDates.map(date => new Date(date)));
                setImagePreviews(eventData.images.map(img => img.url));
            } catch (error) {
                console.error('Failed to fetch event data', error);
            }
        };

        fetchEventData();
    }, [eventId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({
            ...eventDetails,
            [name]: value,
        });
    };

    const handleCheckboxChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setEventDetails(prev => ({
                ...prev,
                [e.target.name]: [...prev[e.target.name], value]
            }));
        } else {
            setEventDetails(prev => ({
                ...prev,
                [e.target.name]: prev[e.target.name].filter(id => id !== value)
            }));
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const updatedImages = [...eventDetails.image, ...files];
        setEventDetails({
            ...eventDetails,
            image: updatedImages,
        });
        files.forEach((file) => {
            const fileReader = new FileReader();
            fileReader.onloadend = () => {
                setImagePreviews(prevPreviews => [...prevPreviews, fileReader.result]);
            };
            fileReader.readAsDataURL(file);
        });
    };

    const handleRemoveImage = (index) => {
        const updatedImages = eventDetails.image.filter((_, i) => i !== index);
        setEventDetails({ ...eventDetails, image: updatedImages });
        const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
        setImagePreviews(updatedPreviews);
    };

    const handleDateChange = (date) => {
        if (!date) return;
        setEventDates(prevDates => {
            const exists = prevDates.some(d => d.getTime() === date.getTime());
            if (exists) {
                return prevDates.filter(d => d.getTime() !== date.getTime());
            } else {
                return [...prevDates, date];
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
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
        formData.append('categories', JSON.stringify(eventDetails.categories));
        formData.append('topics', JSON.stringify(eventDetails.topics));
        eventDates.forEach((date) => formData.append('eventDates', date.toISOString()));
        eventDetails.image.forEach((img) => formData.append('images', img));

        try {
            await axiosPrivate.post(`/editevent/${eventId}`, formData);
            alert('Event updated successfully');
        } catch (error) {
            setErrMsg('Failed to update the event');
        }
    };

    return (
        <div className="create-event-container">
            <form className="create-event-form" onSubmit={handleSubmit}>
                <h1>Create Event</h1>
                <label htmlFor="name">Edit Event</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    value={eventDetails.name}
                    onChange={handleChange}
                    required
                />
                <fieldset>
                    <legend>Categories</legend>
                    <div className="checkbox-container">
                        {categories.map(category => (
                            <label key={category.id}>
                                <input
                                    type="checkbox"
                                    name="categories"
                                    value={category.id}
                                    onChange={handleCheckboxChange}
                                />
                                {category.name}
                            </label>
                        ))}
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Topics</legend>
                    <div className="checkbox-container">
                        {topics.map(topic => (
                            <label key={topic.id}>
                                <input
                                    type="checkbox"
                                    name="topics"
                                    value={topic.id}
                                    onChange={handleCheckboxChange}
                                />
                                {topic.name}
                            </label>
                        ))}
                    </div>
                </fieldset>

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
                <select
                    id="country"
                    name="country"
                    value={eventDetails.country}
                    onChange={(e) => setEventDetails({ ...eventDetails, country: e.target.value })}
                    required
                >
                    <option value="">Select Country</option>
                    {countries.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="state">State</label>
                <select
                    id="state"
                    name="state"
                    value={eventDetails.state}
                    onChange={(e) => setEventDetails({ ...eventDetails, state: e.target.value })}
                    required
                >
                    <option value="">Select State</option>
                    {states.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="city">City</label>
                <select
                    id="city"
                    name="city"
                    value={eventDetails.city}
                    onChange={(e) => setEventDetails({ ...eventDetails, city: e.target.value })}
                    required
                >
                    <option value="">Select City</option>
                    {cities.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="eventDates">Select Event Dates</label>
                <div className="datepicker-navigation">
                    <button type="button" onClick={() => handleMonthChange(-1)}>&lt; Previous</button>
                    <span>{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                    <button type="button" onClick={() => handleMonthChange(1)}>Next &gt;</button>
                </div>
                <DatePicker
                selected={null} 
                onChange={handleDateChange}  
                inline
                highlightDates={eventDates} 
                isClearable={false}  
                dateFormat="dd.MM.yyyy"
                showPopperArrow={false}
                monthsShown={1}
                minDate={new Date()} 
                openToDate={currentMonth} 
                onCalendarClose={() => setCurrentMonth(new Date())} />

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
            <button id={`remove-button-${index}`} type="button" onClick={() => handleRemoveImage(index)}>
                &times; {}
            </button>
        </div>
    ))}
</div>


                <button type="submit">Update Event</button>
            </form>
        </div>
    );
};

export default EditEvent;