import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import './css/CreateEvent.css';
import { useNavigate } from 'react-router-dom';

const CreateEvent = () => {
    const axiosPrivate = useAxiosPrivate();
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [topics, setTopics] = useState([]);
    const [errMsg, setErrMsg] = useState('');
    const [errors, setErrors] = useState({});
    const [eventDates, setEventDates] = useState([]);
    const navigate = useNavigate();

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

    // Funkcja do obsługi zmian w polach tekstowych
    const handleChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({
            ...eventDetails,
            [name]: value,
        });
        setErrors({
            ...errors,
            [name]: '',  // Resetuj błąd dla tego pola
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

        if (eventDates.length === 0) {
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

    // Funkcja do obsługi zmian w checkboxach (Kategorie/Tematy)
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

    const [currentMonth, setCurrentMonth] = useState(new Date());

    const handleMonthChange = (increment) => {
        const newDate = new Date(currentMonth);
        newDate.setMonth(currentMonth.getMonth() + increment);
        setCurrentMonth(newDate);
    };


    // Funkcja do dodawania obrazów
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
    
        // Dodaj nowe pliki do istniejących
        const updatedImages = [...eventDetails.image, ...files];
        setEventDetails({
            ...eventDetails,
            image: updatedImages,
        });
    
        // Generuj podgląd nowych plików
        files.forEach((file) => {
            const fileReader = new FileReader();
            fileReader.onloadend = () => {
                setImagePreviews(prevPreviews => [...prevPreviews, fileReader.result]);
            };
            fileReader.readAsDataURL(file);
        });
    };
    
    const handleRemoveImage = (index) => {
    // Usuń obraz z listy plików
    const updatedImages = eventDetails.image.filter((_, i) => i !== index);
    setEventDetails({ ...eventDetails, image: updatedImages });

    // Usuń podgląd obrazu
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

    useEffect(() => {
        const getCountries = async () => {
            try {
                const res = await axios.get('http://localhost:3000/countries');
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
                    const res = await axios.get('http://localhost:3000/states', {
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
                    const res = await axios.get('http://localhost:3000/cities', {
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
                const res = await axiosPrivate.get('/topics');
                setTopics(res.data.sort((a, b) => a.name.localeCompare(b.name)));
            } catch (error) {
                console.error("Couldn't get topics: ", error);
                setErrMsg('Could not load topics.');
            }
        };
        getTopics();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formErrors = validateForm();
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            return;
        }
        setErrors({}); 
        console.log('Event Details:', eventDetails);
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
        eventDetails.categories.forEach(id => {
            formData.append('categories', id);
        });
    
        eventDetails.topics.forEach(id => {
            formData.append('topics', id);
        });
        eventDates.forEach(date => {
            formData.append('eventDates', date.toISOString());
        });

        if (eventDetails.image.length > 0) {
            eventDetails.image.forEach(file => {
                formData.append('images', file);
            });
        }
        console.log("=== FormData przed wysłaniem ===");
        for (const [key, value] of formData.entries()) {
            console.log(`${key}:`, value);
        }
        console.log("=== Koniec FormData ===");
        try {
            const response = await axiosPrivate.post('/addevent', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            console.log('Success:', response.data);
            alert('Event created successfully!');
            navigate('/my-events');
        } catch (error) {
            console.error('Error:', error);
            alert(`Error: ${error.response ? error.response.data.message : error.message}`);
        }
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
                highlightDates={eventDates} 
                isClearable={false}  
                dateFormat="dd.MM.yyyy"
                showPopperArrow={false}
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
            <img src={preview} alt={`Preview ${index + 1}`} />
            <button id={`remove-button-${index}`} type="button" onClick={() => handleRemoveImage(index)}>
                &times; {}
            </button>
        </div>
    ))}
</div>


                <button type="submit">Save Event</button>
            </form>
        </div>
    );
};

export default CreateEvent;
