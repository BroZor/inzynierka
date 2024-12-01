import React, { useEffect, useState } from 'react';
import './css/EventList.css';
import { Link, useNavigate } from 'react-router-dom'; // Importujemy useNavigate
import axios from '../api/axios';
import Rating from '@mui/material/Rating';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import CreateReport from './CreateReport';
import '@fortawesome/fontawesome-free/css/all.min.css';

const EventList = () => {
  const BASE_URL = import.meta.env.VITE_API_URL;
  const axiosPrivate = useAxiosPrivate();
  const [interested, setInterested] = useState([]);
  const [attending, setAttending] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [viewMode, setViewMode] = useState('all');
  const navigate = useNavigate(); // Deklarujemy nawigację
  const [events, setEvents] = useState([]);
  const [viewEvents, setViewEvents] = useState([]);
  const [uniqueCities, setUniqueCities] = useState([]);
  const [uniqueStates, setUniqueStates] = useState([]);
  const [uniqueCountries, setUniqueCountries] = useState([]);
  const [did, setDid] = useState(0);
  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState([]);

  const getEvents = async (_data) => {
    //console.log(_data)
    try {
      console.log(_data)
      const res = await axiosPrivate.get("/events/filter", {
        params: _data
      })
      setEvents(res.data)
      setViewEvents(res.data)
      console.log(res.data)
    }
    catch (error) {
      console.log(error)
    }
  };



  const setUniques = () => {
    let yup = [...new Map(events.map(event => [event.city?.name, event.city?.state?.name]).map(item => [item[0], item])).values()];
    let yup2 = [...new Map(events.map(event => [event.state?.name, event.state?.country?.name]).map(item => [item[0], item])).values()];
    setUniqueCountries(events.map(event => event.country?.name).filter((val, ind, self) => self.indexOf(val) === ind));
    setUniqueStates(yup2);
    setUniqueCities(yup);
  }

  const getAttendance = async (date) => {
    try {
      const res = await axiosPrivate.get("/event/attendance", {
        params: { date: date }
      }
      )
      setAttending(res.data)
    }
    catch (err) {
      console.log(err)
    }
  }

  const getInterested = async (date) => {
    try {
      const res = await axiosPrivate.get("/event/interested", {
        params: { date: date }
      })
      setInterested(res.data)
    }
    catch (error) {
      console.log(error)
    }
  }

  const getCategories = async () => {
    try {
      const res = await axiosPrivate.get("/categories")
      setCategories(res.data)
    }
    catch (error) {
      console.log(error)
    }
  }

  const getTopics = async () => {
    try {
      const res = await axiosPrivate.get("/topics")
      setTopics(res.data)
    }
    catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    getEvents([{ search: "" }])
    getCategories();
    getTopics();
  }, [])
  useEffect(() => {
    if (!did && events.length > 0) {
      setUniques();
      setDid(1)
    }
  }, [events]);
  useEffect(() => {
    getAttendance(new Date());
    getInterested(new Date());
  }, []);
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const update = async (_statusNew, _statusPrev, id, whatToUpdate) => {
    const date = events.find((e) => e.id === id).event_date[0]?.date;

    if (date != undefined) {
      const res = await axiosPrivate.patch("/event/update/" + whatToUpdate, {
        statusNew: _statusNew,
        statusPrev: _statusPrev,
        eventId: id,
        eventDate: date
      });
    }
    else alert("event nie posiada Daty!")
  };

  const handleInterested = async (eventId) => {
    const eventDate = events.find((e) => e.id === eventId).event_date[0]?.date;
    if (interested.find((e) => e.event_date.date === eventDate && e.event_date.Event_id === eventId) === undefined) {
      update("Interested", "Not Interested", eventId, "interested");
      setInterested([...interested, { event_date: { date: eventDate, Event_id: eventId }, status: "Interested" }]);
      return;
    }
    const statusPrev = interested.find((e) => e.event_date.Event_id === eventId)?.status;
    const statusNew = statusPrev === "Interested" ? "Not Interested" : "Interested";
    const newInterested = interested.map((e) => e.event_date.Event_id === eventId ? { ...e, status: statusNew } : e);
    setInterested(newInterested);
    update(statusNew, statusPrev, eventId, "interested");
  };

  const handleAttending = async (eventId) => {
    const eventDate = events.find((e) => e.id === eventId).event_date[0]?.date;
    if (attending.find((e) => e.event_date.date === eventDate && e.event_date.Event_id === eventId) === undefined) {
      update("Attending", "Not Attending", eventId, "attending");
      setAttending([...attending, { event_date: { date: eventDate, Event_id: eventId }, status: "Attending" }]);
      return;
    }
    const statusPrev = attending.find((e) => e.event_date.Event_id === eventId)?.status;
    const statusNew = statusPrev === "Attending" ? "Not Attending" : "Attending";
    const newAttending = attending.map((e) => e.event_date.Event_id === eventId ? { ...e, status: statusNew } : e);
    setAttending(newAttending);
    update(statusNew, statusPrev, eventId, "attending");
  };

  const handleFilterClick = async () => {
    let tags = []
    let searchbar = ''
    if (search) {
      searchbar = search.slice(0, search.indexOf("#") !== -1 ? search.indexOf("#") : search.length)
      tags = search.slice(searchbar.length + 1, search.length).replace(" ", "").split("#").toString()
    }
    //console.log(searchbar)
    //console.log(tags)
    await getEvents([{
      search: searchbar,
      tags: tags,
      country: selectedCountry,
      state: selectedState,
      city: selectedCity,
      categoryId: selectedCategory,
      topicId: selectedTopic,
      startDate: startDate,
      endDate: endDate,
      free: isFree
    }])
  }


  const handleChangeCountry = (e) => {
    const newCountry = e.target.value;
    setSelectedCountry(newCountry);

    if (newCountry) {
      const validStates = uniqueStates.filter((state) => state[1] === newCountry);
      if (validStates.length > 0) {
        const newState = validStates[0][0];
        setSelectedState(newState);

        const validCities = uniqueCities.filter((city) => city[1] === newState);
        if (validCities.length > 0) {
          setSelectedCity(validCities[0][0]);
        } else {
          setSelectedCity('');
        }
      } else {
        setSelectedState('');
        setSelectedCity('');
      }
    } else {
      setSelectedState('');
      setSelectedCity('');
    }
  };

  const handleChangeState = (e) => {
    const newState = e.target.value;
    setSelectedState(newState);

    if (newState) {
      const validCities = uniqueCities.filter((city) => city[1] === newState);
      if (validCities.length > 0) {
        setSelectedCity(validCities[0][0]);

        const validCountries = uniqueStates.filter((state) => state[0] === newState);
        if (validCountries.length > 0) {
          setSelectedCountry(validCountries[0][1]);
        } else {
          setSelectedCountry('');
        }
      } else {
        setSelectedCity('');
      }
    } else {
      setSelectedCity('');
      setSelectedCountry('');
    }
  };

  const handleChangeCity = (e) => {
    const newCity = e.target.value;
    if (newCity) {
      setSelectedCity(newCity);
      const validStates = uniqueCities.filter((city) => city[0] === newCity);
      if (validStates.length > 0) {
        const newState = validStates[0][1];
        setSelectedState(newState);

        const validCountries = uniqueStates.filter((state) => state[0] === newState);
        if (validCountries.length > 0) {
          setSelectedCountry(validCountries[0][1]);
        } else {
          setSelectedCountry('');
        }
      } else {
        setSelectedState('');
        setSelectedCountry('');
      }
    }
    else {
      setSelectedCity('');
      setSelectedCountry('');
      setSelectedState('');
    }
  };

  const handleCategoryChange = (e) => {
    if (e.target.checked && !selectedCategory.includes(e.target.value)) {
      setSelectedCategory([...selectedCategory, e.target.value])
    } else if (!e.target.checked && selectedCategory.includes(e.target.value)) {
      setSelectedCategory(selectedCategory.filter((val) => val !== e.target.value))
    }
  }
  const handleTopicChange = (e) => {
    if (e.target.checked && !selectedTopic.includes(e.target.value)) {
      setSelectedTopic([...selectedTopic, e.target.value])
    } else if (!e.target.checked && selectedTopic.includes(e.target.value)) {
      setSelectedTopic(selectedTopic.filter((val) => val !== e.target.value))
    }
  }

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
  }

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  }

  useEffect(() => {
    if (viewMode === 'interested') {
      setViewEvents(events.filter((event) => interested.find((e) => e.event_date.date === event.event_date[0].date && e.event_date.Event_id === event.id)?.status === "Interested"));
    } else if (viewMode === 'attending') {
      setViewEvents(events.filter((event) => attending.find((e) => e.event_date.date === event.event_date[0].date && e.event_date.Event_id === event.id)?.status === "Attending"));
    } else {
      setViewEvents(events);
    }
  }, [viewMode]);

  return (
    <div className="event-list" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="filter-container" style={{ width: '100%', maxWidth: '90%' }}>

        {/* Search input */}
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search events by name..."
          id="search-input"
          style={{ width: '90%', padding: '10px', marginBottom: '10px', fontSize: '16px' }}
        />





        <div className="filter-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap' }}>

          <select
            id="select-country"
            value={selectedCountry}
            onChange={handleChangeCountry}
            className="filter-select"
            style={{ padding: '10px', width: '22%', fontSize: '16px' }}
          >
            <option value="">Select Country</option>
            {uniqueCountries.map((country, index) => (
              <option key={index} value={country}>{country}</option>
            ))}
          </select>

          <select
            id="select-state"
            value={selectedState}
            onChange={handleChangeState}
            className="filter-select"
            style={{ padding: '10px', width: '22%', fontSize: '16px', marginLeft: '3px' }}
          >
            <option value="">Select State/Region</option>
            {selectedCountry === ""
              ? uniqueStates.map((state, index) => (
                <option key={index} value={state[0]}>{state[0]}</option>
              ))
              : uniqueStates
                .filter(state => state[1] === selectedCountry)
                .map((state, index) => (
                  <option key={index} value={state[0]}>{state[0]}</option>
                ))
            }
          </select>

          <select
            id="select-city"
            value={selectedCity}
            onChange={handleChangeCity}
            className="filter-select"
            style={{ padding: '10px', width: '22%', fontSize: '16px' }}
          >
            <option value="">Select City</option>
            {selectedState === ""
              ? uniqueCities.map((city, index) => (
                <option key={index} value={city[0]}>{city[0]}</option>
              ))
              : uniqueCities
                .filter(city => city[1] === selectedState)
                .map((city, index) => (
                  <option key={index} value={city[0]}>{city[0]}</option>
                ))
            }
          </select>

          <div className="date-range-container" style={{ display: 'flex', alignItems: 'center', width: '22%' }}>
            <span>From </span>
            <input
              type="date"
              value={startDate}
              onChange={handleStartDateChange}
              id="start-date"
              className="filter-date"
              style={{
                margin: '0 10px',
                padding: '15px',
                fontSize: '16px',
                width: '80%',  // Zwiększono szerokość
              }}
            />
            <span> to </span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={handleEndDateChange}
              id="end-date"
              className="filter-date"
              style={{
                margin: '0 10px',
                padding: '15px',
                fontSize: '16px',
                width: '80%',  // Zwiększono szerokość
              }}
            />
          </div>
        </div>

        <div className="filter-wrapper" style={{ width: '100%', display: 'flex', flexDirection: 'column', marginBottom: '20px' }}>
          <fieldset className="filter-box" style={{ marginBottom: '20px', padding: '10px 20px' }}>
            <legend>Categories</legend>
            <div className="checkbox-container" style={{ fontSize: '16px', padding: '0 10px' }}>
              {categories.map((category, index) => (
                <label key={index} htmlFor={category.id} style={{ display: 'block' }}>
                  <input
                    onChange={handleCategoryChange}
                    type="checkbox"
                    id={`category-${category.id}`}
                    name={category.name}
                    value={category.id}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="filter-box" style={{ marginBottom: '20px', padding: '10px 20px' }}>
            <legend>Topics</legend>
            <div className="checkbox-container" style={{ fontSize: '16px', padding: '0 10px' }}>
              {topics.map((topic, index) => (
                <label key={index} htmlFor={topic.id} style={{ display: 'block' }}>
                  <input
                    onChange={handleTopicChange}
                    type="checkbox"
                    id={`topic-${topic.id}`}
                    name={topic.name}
                    value={topic.id}
                  />
                  {topic.name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="checkbox-free" style={{ textAlign: 'center', marginBottom: '20px' }}>
          <label style={{ fontSize: '16px' }}>
            <input
              type="checkbox"
              id="checkboxFree"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
            />
            Free events only
          </label>
        </div>

        <input
          type='button'
          id="filterButton"
          onClick={handleFilterClick}
          value='Filter'
          style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer', marginBottom: '20px' }}
        />

        <div className="view-buttons" style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
          <button
            id="view-button-all"
            className={`view-button ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
            style={{ padding: '10px 20px', fontSize: '16px' }}
          >
            All Events
          </button>
          <button
            id="view-button-interested"
            className={`view-button ${viewMode === 'interested' ? 'active' : ''}`}
            onClick={() => setViewMode('interested')}
            style={{ padding: '10px 20px', fontSize: '16px' }}
          >
            Interested
          </button>
          <button
            id="view-button-attending"
            className={`view-button ${viewMode === 'attending' ? 'active' : ''}`}
            onClick={() => setViewMode('attending')}
            style={{ padding: '10px 20px', fontSize: '16px' }}
          >
            Attending
          </button>
        </div>



      </div>
      {/* <div className="filtered-events">
        {viewEvents.map((event) => (



          <div key={event.id} className="event-item" onClick={() => window.location.href = `/event/${event.id}`}>
            <CreateReport eventId={event.id} whatToReport="Event" />
            <Link to={`/event/${event.id}`}>
              <img
                src={event.event_image && event.event_image[0]?.image_path
                  ? `${BASE_URL}` + event.event_image[0]?.image_path
                  : '/event-default.png'}
                alt={event.name}
                className="event-image"
              />
            </Link> */}
      <div className="filtered-events">
        {viewEvents.map((event) => (
          <div
            key={event.id}
            className={`event-item ${event.event_promotion?.[0]?.promotion ? 'promoted-event' : ''}`}
            onClick={() => window.location.href = `/event/${event.id}`}
          >

            {event.event_promotion?.[0]?.promotion && (
              <div className="promotion-badge">
                <i className="fas fa-star"></i> Promoted
              </div>
            )}

            <CreateReport eventId={event.id} whatToReport="Event" />


            <Link to={`/event/${event.id}`}>
              <img
                src={
                  event.event_image?.[0]?.image_path
                    ? `${BASE_URL}${event.event_image[0]?.image_path}`
                    : '/event-default.png'
                }
                alt={event.name}
                className="event-image"
              />
            </Link>


            <h3 className="event-title">{event.name}</h3>
            <Rating
              name='half-rating-read'
              value={event.averageRating}
              precision={0.5}
              readOnly
            />
            {event.tags !== "" && (
              <div>
                {event.tags?.split(',').map((tag, index) => (
                  <span key={index} className="event-tag">{tag}</span>
                ))}
              </div>
            )}
            {event.status.toUpperCase() === "CANCELLED" ? (
              <p className="event-status">Cancelled</p>
            ) : (
              <>
                <p className="event-date">{new Date(event.event_date[0]?.date).toLocaleDateString()}</p>
                <p className="event-city">City: {event.city.name}</p>
                <p className="event-country">Country: {event.country.name}</p>
                <p className="event-state">State: {event.state.name}</p>
                <p className="event-cost">
                  Tickets Cost : {event.ticket_cost <= 0 ? 'Free' : `${event.ticket_cost}`}
                </p>
                <div className='event-actions'>

                  <div style={{
                    display: 'flex',
                    gap: '15px',
                    alignItems: 'center'
                  }}>
                    <button
                      className={`event-button ${interested.find((e) => e.event_date.date === event.event_date[0].date && e.event_date.Event_id === event.id)?.status === "Interested" ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleInterested(event.id); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '10px 20px',
                        backgroundColor: '#f0f0f0',
                        border: '1px solid #ddd',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {interested.find((e) => e.event_date.date === event.event_date[0].date && e.event_date.Event_id === event.id)?.status === "Interested" ?
                        <>
                          <i className="fas fa-heart" style={{ fontSize: '20px', marginRight: '8px' }}></i>
                          <span style={{ fontSize: '14px' }}>Interested</span>
                        </> :
                        <>
                          <i className="far fa-heart" style={{ fontSize: '20px', marginRight: '8px' }}></i>
                          <span style={{ fontSize: '14px' }}>Not Interested</span>
                        </>
                      }
                    </button>

                    <button
                      className={`event-button ${attending.find((e) => e.event_date.date === event.event_date[0].date && e.event_date.Event_id === event.id)?.status === "Attending" ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAttending(event.id); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '10px 20px',
                        backgroundColor: '#f0f0f0',
                        border: '1px solid #ddd',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {attending.find((e) => e.event_date.date === event.event_date[0].date && e.event_date.Event_id === event.id)?.status === "Attending" ?
                        <>
                          <i className="fas fa-user-check" style={{ fontSize: '20px', marginRight: '8px' }}></i>
                          <span style={{ fontSize: '14px' }}>Attending</span>
                        </> :
                        <>
                          <i className="far fa-user" style={{ fontSize: '20px', marginRight: '8px' }}></i>
                          <span style={{ fontSize: '14px' }}>Not Attending</span>
                        </>
                      }
                    </button>
                  </div>

                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventList;
