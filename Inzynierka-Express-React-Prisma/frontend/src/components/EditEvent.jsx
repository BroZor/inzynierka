import React, { useState, useEffect } from 'react';
import axios from '../api/axios';

import DatePicker from 'react-datepicker';
import { useParams } from 'react-router-dom';
import "react-datepicker/dist/react-datepicker.css";
import './css/CreateEvent.css';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { useNavigate } from 'react-router-dom';
const EditEvent = () => {
    const { eventId } = useParams();
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [topics, setTopics] = useState([]);
    const [errMsg, setErrMsg] = useState('');
    const [errors, setErrors] = useState({});

    const [currentMonth, setCurrentMonth] = useState(new Date());

    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelConfirmation, setCancelConfirmation] = useState('');

    const [imagesToDelete, setImagesToDelete] = useState([]);

    const axiosPrivate = useAxiosPrivate();
    const navigate = useNavigate();

    const [existingEventDates, setExistingEventDates] = useState([]); 
    const [newEventDates, setNewEventDates] = useState([]); 
    const [datesToDelete, setDatesToDelete] = useState([]); 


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
    const fetchEventData = async () => {
        console.log("Fetching event data for eventId:", eventId); 
        try {
            const response = await axiosPrivate.get(`editevent/${eventId}`);
            const eventData = response.data;
    
            console.log('Fetched event data:', eventData); 
    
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
                categories: eventData.event_category ? eventData.event_category.map(cat => cat.Category_id) : [],
                topics: eventData.event_topic ? eventData.event_topic.map(top => top.Topic_id) : [],
                image: eventData.event_image ? eventData.event_image.map(img => img.id) : [],
            });

            setExistingEventDates(
                eventData.event_date.map(date => ({
                    id: date.id,
                    date: toLocalDate(new Date(date.date))
                }))
            );
            setImagePreviews(
                eventData.event_image ? eventData.event_image.map(img => `http://localhost:3000${img.image_path}`) : []
            );
        } catch (error) {
            console.error('Failed to fetch event data', error);
            
            // Sprawdź, czy jest to błąd 404
            if (error.response && error.response.status === 404) {
              navigate('/events'); // Przekierowanie na /events
            } else {
              setErrMsg('Failed to fetch event data');
            }
          }
    };
    
    useEffect(() => {
        fetchEventData();
    }, [eventId]);
    
      
    const handleChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({
            ...eventDetails,
            [name]: value,
        });
        setErrors({
            ...errors,
            [name]: '',  
        });
    };
    const handleBlur = (e) => {
        const { name, value } = e.target;
        const formErrors = validateField(name, value);
        setErrors({
            ...errors,
            ...formErrors,
        });
    };
    const validateForm = () => {
        let formErrors = {};   
        if (!eventDetails.name || eventDetails.name.length < 5) {
            formErrors.name = "Event name must be at least 5 characters long.";
        }
        if (eventDetails.name.length > 80) {
            formErrors.name = "Event name must be less than 80 characters long.";
        }

        if (!eventDetails.description || eventDetails.description.length < 20) {
            formErrors.description = "Description must be at least 20 characters long.";
        }
        if (eventDetails.description.length > 4000) {
            formErrors.description = "Description must be less than 4000 characters long.";
        }
        if (!eventDetails.ticketCost || isNaN(eventDetails.ticketCost) || eventDetails.ticketCost < 0) {
            formErrors.ticketCost = "Ticket cost must equal 0 (for free event) or more for ticketed event";
        }

        if (eventDetails.website) {
            const urlPattern = /^https?:\/\/[^\s$.?#].[^\s]*$/;
            if (!urlPattern.test(eventDetails.website.trim())) {
              formErrors.website = "Please provide a valid URL.";
            }
          }
        if (!eventDetails.country) {
            formErrors.country = "Please select a country.";
        }

        if (!eventDetails.state) {
            formErrors.state = "Please select a state.";
        }

        if (!eventDetails.city) {
            formErrors.city = "Please select a city.";
        }

        if (newEventDates.length === 0) {
            formErrors.eventDates = "Please select at least one event date.";
        }
        const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (eventDetails.image.length > 0) {
            eventDetails.image.forEach(file => {
                if (!validImageTypes.includes(file.type)) {
                    formErrors.image = "Only JPG, JPEG, and PNG files are allowed.";
                }
                if (file.size > 5 * 1024 * 1024) { // Limit do 5MB
                    formErrors.image = "Each image must be less than 5MB.";
                }
            });
        }
        return formErrors;
    };
    const handleCheckboxChange = (e) => {
        const { name, value, checked } = e.target;
        
        setEventDetails(prevDetails => {
            const updatedList = checked
                ? [...prevDetails[name], parseInt(value)] // Dodaj wartość, jeśli zaznaczona
                : prevDetails[name].filter(id => id !== parseInt(value)); // Usuń, jeśli odznaczona
    
            return { ...prevDetails, [name]: updatedList };
        });
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files); // Zamiana FileList na tablicę
        const updatedImages = [...eventDetails.image, ...files];
        setEventDetails({
            ...eventDetails,
            image: updatedImages, // Dodajemy nowe pliki do eventDetails
        });
    
        // Obsługa podglądu obrazka
        files.forEach((file) => {
            const fileReader = new FileReader();
            fileReader.onloadend = () => {
                console.log("FileReader result: ", fileReader.result); // Zobacz wynik odczytu
                setImagePreviews(prevPreviews => [...prevPreviews, fileReader.result]); // Dodajemy URL Base64 do podglądu
            };
            fileReader.readAsDataURL(file); // Odczytujemy obrazek jako URL Base64
        });
    };

    const handleMonthChange = (increment) => {
        const newDate = new Date(currentMonth);
        newDate.setMonth(currentMonth.getMonth() + increment);
        setCurrentMonth(newDate);
    };
    const handleRemoveImage = (index) => {
        const updatedImages = eventDetails.image.filter((_, i) => i !== index);
        const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    
        // Sprawdzenie, czy usuwane zdjęcie jest identyfikatorem (czyli zdjęcie pobrane z serwera)
        const deletedImageId = eventDetails.image[index];
        console.log("Usuwam zdjęcie o ID:", deletedImageId);
    
        if (deletedImageId) {
            setImagesToDelete((prev) => {
                const updatedToDelete = [...prev, deletedImageId];
                console.log("Aktualizuję imagesToDelete:", updatedToDelete);
                return updatedToDelete;
            });
        }
    
        setEventDetails({ ...eventDetails, image: updatedImages });
        setImagePreviews(updatedPreviews);
    };

    const toLocalDate = (date) => {
        const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
        return new Date(localDate.getFullYear(), localDate.getMonth(), localDate.getDate());
    };

    const handleDateChange = (selectedDate) => {
        if (!selectedDate) return;
    
        // Sprawdź, czy data istnieje w `existingEventDates`
        const existingDate = existingEventDates.find(d => d.date.getTime() === selectedDate.getTime());
    
        if (existingDate) {
            // Data pochodzi z `existingEventDates`
            if (datesToDelete.includes(existingDate.id)) {
                // Jeśli `id` daty jest już w `datesToDelete`, usuń je stamtąd
                setDatesToDelete(prev => prev.filter(id => id !== existingDate.id));
            } else {
                // Jeśli `id` daty nie ma w `datesToDelete`, dodaj je tam
                setDatesToDelete(prev => [...prev, existingDate.id]);
            }
        } else {
            // Sprawdź, czy data jest w `newEventDates`
            const isNewDate = newEventDates.some(d => d.getTime() === selectedDate.getTime());
    
            if (isNewDate) {
                // Usuń datę z `newEventDates`, jeśli już istnieje
                setNewEventDates(prev => prev.filter(d => d.getTime() !== selectedDate.getTime()));
            } else {
                // Dodaj nową datę do `newEventDates`
                setNewEventDates(prev => [...prev, selectedDate]);
            }
        }
    };
    
    
    

    useEffect(() => {
        const getCountries = async () => {
            try {
                const res = await axios.get('/countries');
                setCountries(res.data);
            } catch (error) {
                console.error("Couldn't get countries: ", error);
                setErrMsg('Could not load countries.');
            }
        };
        getCountries();
    }, []);

    useEffect(() => {
        if (eventDetails.country) {
            const getStates = async () => {
                try {
                    const res = await axios.get('/states', {
                        params: { country: eventDetails.country }
                    });
                    setStates(res.data);
                } catch (error) {
                    console.error("Couldn't get states: ", error);
                    setErrMsg('Could not load states.');
                }
            };
            getStates();
        }
    }, [eventDetails.country]);

    useEffect(() => {
        if (eventDetails.state) {
            const getCities = async () => {
                try {
                    const res = await axios.get('/cities', {
                        params: { state: eventDetails.state }
                    });
                    setCities(res.data);
                } catch (error) {
                    console.error("Couldn't get cities: ", error);
                    setErrMsg('Could not load cities.');
                }
            };
            getCities();
        }
    }, [eventDetails.state]);

    useEffect(() => {
        const getCategories = async () => {
            try {
                const res = await axios.get('/categories');
                setCategories(res.data.sort((a, b) => a.name.localeCompare(b.name)));
            } catch (error) {
                console.error("Couldn't get categories: ", error);
                setErrMsg('Could not load categories.');
            }
        };
        getCategories();
    }, []);

    useEffect(() => {
        const getTopics = async () => {
            try {
                const res = await axios.get('/topics');
                setTopics(res.data.sort((a, b) => a.name.localeCompare(b.name)));
            } catch (error) {
                console.error("Couldn't get topics: ", error);
                setErrMsg('Could not load topics.');
            }
        };
        getTopics();
    }, []);

    const handleCancelEvent = async () => {
        if (cancelConfirmation.toLowerCase() !== 'cancel') {
            alert('You must type "cancel" to confirm.');
            return;
        }
    
        try {
            const response = await axiosPrivate.post(`/editevent/${eventId}/cancel`);
            console.log('Event cancelled successfully:', response.data);
    
            setEventDetails(prevDetails => ({
                ...prevDetails,
                status: 'Cancelled'
            }));
    
            alert('Event has been cancelled successfully.');
            setIsCancelling(false);
            setCancelConfirmation('');
            navigate('/my-events');
        } catch (error) {
            console.error('Error cancelling event:', error);
            alert(`Error: ${error.response ? error.response.data.message : error.message}`);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formErrors = validateForm();
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            return;
        }
        setErrors({}); 
        console.log('Event Details:', eventDetails);
    
        // Tworzenie formData do wysyłania danych
        const formData = new FormData();
        formData.append('eventName', eventDetails.name);
        formData.append('description', eventDetails.description);
        formData.append('status', eventDetails.status);
        formData.append('tags', eventDetails.tags);
        formData.append('website', eventDetails.website);
        formData.append('ticket_cost', eventDetails.ticketCost);
        formData.append('Country_id', eventDetails.country);
        formData.append('State_id', eventDetails.state);
        formData.append('City_id', eventDetails.city);
    

        // Dodanie kategorii i tematów
        eventDetails.categories.forEach(id => {
            formData.append('categories', id);
        });
        
    
        eventDetails.topics.forEach(id => {
            formData.append('topics', id);
        });
    
            
        newEventDates.forEach(date => {
            formData.append('eventDates', date.toISOString());
        });

            // Wysyłanie dat do usunięcia (tylko `id`)
            if (datesToDelete.length > 0) {
                formData.append('datesToDelete', datesToDelete.join(','));
                console.log("Dodano datesToDelete do FormData:", datesToDelete);
            }
    
        // Dodanie zdjęć (jeśli są nowe)
        if (eventDetails.image.length > 0) {
            eventDetails.image.forEach(file => {
                formData.append('images', file);
            });
        }
    
        if (Array.isArray(imagesToDelete) && imagesToDelete.length > 0) {
            formData.append('imagesToDelete', imagesToDelete.join(','));
            console.log("Dodano imagesToDelete do FormData:", imagesToDelete.join(','));
        }
        // Usuwanie zdjęć z serwera
        console.log("=== FormData przed wysłaniem ===");
        for (const [key, value] of formData.entries()) {
            console.log(`${key}:`, value);
        }
        console.log("=== Koniec FormData ===");

        try {
           
            const response = await axiosPrivate.post(`/editevent/${eventId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
    
            console.log('Success:', response.data);
            alert('Event updated successfully!');
            navigate('/my-events');
        } catch (error) {
            console.error('Error:', error);
            alert(`Error: ${error.response ? error.response.data.message : error.message}`);
        }
    };
    

    return (
        <div className="create-event-container">
            <form className="create-event-form" onSubmit={handleSubmit}>
                <h1>Edit Event</h1> 
                <label htmlFor="name">Event Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    value={eventDetails.name}
                    onChange={handleChange}
                    onBlur={handleBlur} 
                />
                {errors.name && <p className="error-message">{errors.name}</p>}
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
                    checked={eventDetails.categories.includes(category.id)} 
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
                    checked={eventDetails.topics.includes(topic.id)} 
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
                    onBlur={handleBlur} 
                />
                {errors.description && <p className="error-message">{errors.description}</p>}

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
                    type="txt"
                    id="website"
                    name="website"
                    value={eventDetails.website}
                    onChange={handleChange}
                    onBlur={handleBlur} 
                />
                {errors.website && <p className="error-message">{errors.website}</p>}

                <label htmlFor="ticketCost">Ticket Cost</label>
                <input
                    type="text"
                    id="ticketCost"
                    name="ticketCost"
                    value={eventDetails.ticketCost}
                    onChange={handleChange}
                    onBlur={handleBlur} 
                />
                {errors.ticketCost && <p className="error-message">{errors.ticketCost}</p>}

                <label htmlFor="country">Country</label>
                <select
                    id="country"
                    name="country"
                    value={eventDetails.country}
                    onChange={(e) => setEventDetails({ ...eventDetails, country: e.target.value })}
                    
                >
                    <option value="">Select Country</option>
                    {countries.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                {errors.country && <p className="error-message">{errors.country}</p>}

                <label htmlFor="state">State</label>
                <select
                    id="state"
                    name="state"
                    value={eventDetails.state}
                    onChange={(e) => setEventDetails({ ...eventDetails, state: e.target.value })}
                    
                >
                    <option value="">Select State</option>
                    {states.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                {errors.state && <p className="error-message">{errors.state}</p>}

                <label htmlFor="city">City</label>
                <select
                    id="city"
                    name="city"
                    value={eventDetails.city}
                    onChange={(e) => setEventDetails({ ...eventDetails, city: e.target.value })}
                    
                >
                    <option value="">Select City</option>
                    {cities.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                {errors.city && <p className="error-message">{errors.city}</p>}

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
                    highlightDates={[
                        ...existingEventDates
                            .filter(event => !datesToDelete.includes(event.id))
                            .map(event => new Date(event.date)),
                        ...newEventDates.map(date => new Date(date))
                    ]}
                    dateFormat="dd.MM.yyyy"
                    showPopperArrow={false}
                    isClearable={false}
                    monthsShown={1}
                    minDate={new Date()}
                    openToDate={currentMonth}
                    onCalendarClose={() => setCurrentMonth(new Date())}
                />




            {errors.eventDates && <p className="error-message">{errors.eventDates}</p>}

                <label htmlFor="images">Images</label>
                <input
                    type="file"
                    id="images"
                    name="images"
                    multiple
                    onChange={handleFileChange}
                />
                {errors.image && <p className="error-message">{errors.image}</p>}

<div className="image-previews">
    {imagePreviews.map((preview, index) => (
        <div className="image-preview" key={index}>
            <img 
                src={preview} 
                alt={`Preview ${index + 1}`} 
                width="100" 
                height="100" 
            />
            <button
                id={`remove-button-${index}`}
                type="button"
                onClick={() => handleRemoveImage(index)} // Usuwanie zdjęcia po kliknięciu
            >
                &times; {/* Ikona usuwania */}
            </button>
        </div>
        
    ))}
</div>

<div className="cancel-event-section">
    {/* Przycisk anulowania */}
    {!isCancelling ? (
        <button 
            type="button"
            id="cancel-button"
            onClick={() => setIsCancelling(true)}
            disabled={eventDetails.status === 'Cancelled'}
        >
            {eventDetails.status === 'Cancelled' ? 'Event Cancelled' : 'Cancel Event'}
        </button>
    ) : (
        <div className="confirmation-container">
            <h3>Confirm Event Cancellation</h3>
            <label>
                <strong>Type "cancel" to confirm:</strong>
                <input
                    type="text"
                    id="cancelConfirmation"
                    value={cancelConfirmation}
                    onChange={(e) => setCancelConfirmation(e.target.value)}
                    className="cancel-input"
                    placeholder="Type 'cancel' here"
                />
            </label>
            <div className="profile-action-buttons">
                            <button id="cancel-button"
                                type="button" 
                                onClick={handleCancelEvent} 
                                disabled={cancelConfirmation.toLowerCase() !== 'cancel'}
                            >
                                Confirm
                            </button>
                            <button 
                                type="button" 
                                id="go-back-button"
                                onClick={() => {
                                    setIsCancelling(false);
                                    setCancelConfirmation('');
                                }}
                            >
                                Go back
                            </button>
            </div>
        </div>
    )}
</div>
                <button type="submit" onClick={handleSubmit}>Update Event</button>
            </form>
        </div>
    );
};

export default EditEvent;