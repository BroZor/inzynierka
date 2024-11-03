import React, { useEffect, useState } from 'react';
import './css/EventList.css';
import { Link, useNavigate } from 'react-router-dom'; // Importujemy useNavigate
import axios from '../api/axios';
import useAxiosPrivate from '../hooks/useAxiosPrivate';

const EventList = () => {
  const axiosPrivate = useAxiosPrivate(); 
  const [interested, setInterested] = useState({});
  const [attending, setAttending] = useState({});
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
  const [uniqueCities,setUniqueCities] = useState([]);
  const [uniqueStates,setUniqueStates] = useState([]);
  const [uniqueCountries,setUniqueCountries] = useState([]);
  const [did, setDid] = useState(0);
  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState([]);

  const getEvents = async (_data) =>{
    //console.log(_data)
    try{
      console.log(_data)
      const res = await axios.get("http://localhost:3000/events/filter",{
        params: _data
      })
      setEvents(res.data)
      console.log(res.data)
    }
    catch(error){
      console.log(error)
    }
  };

  const setUniques = () =>{
    let yup = [...new Map(events.map(event => [event.city?.name,event.city?.state?.name]).map(item => [item[0],item])).values()];
    let yup2 = [...new Map(events.map(event => [event.state?.name,event.state?.country?.name]).map(item => [item[0],item])).values()];
    setUniqueCountries(events.map(event => event.country?.name).filter((val,ind,self)=> self.indexOf(val) === ind));
    setUniqueStates(yup2);
    setUniqueCities(yup);
  }

  const getAttendance = async () => {
    try{
      const res = await axiosPrivate.get("http://localhost:3000/event/attendance")
      console.log(res.data)
      setAttending(res.data)
    }
    catch(err){
      console.log(err)
    }
  }

  const getInterested = async () =>{
    try{
      const res = await axiosPrivate.get("http://localhost:3000/event/interested")
      console.log(res.data)
      setInterested(res.data)
    }
    catch(error){
      console.log(error)
    }
  }

  const getCategories = async () =>{
    try{
      const res = await axios.get("http://localhost:3000/categories")
      setCategories(res.data)
    }
    catch(error){
      console.log(error)
    }
  }

  const getTopics = async () =>{
    try{
      const res = await axios.get("http://localhost:3000/topics")
      setTopics(res.data)
    }
    catch(error){
      console.log(error)
    }
  }

  useEffect(()=>{
    getEvents([{search: ""}])
    getCategories();
    getTopics();
  },[])
  useEffect(() => {
    if (!did && events.length > 0) { // Check if events array is not empty
      setUniques();
      setDid(1)
    }
  }, [events]);
  useEffect(()=>{
    getAttendance();
    getInterested();
  },[]);

  //let yup = events.map(event => event.country?.name)//.filter((val,ind,self)=> self.indexOf(val) === ind)
  //console.log(yup)
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

 

  const update = async (_statusNew,_statusPrev,id,whatToUpdate) =>{
    const date = events.find((e)=>e.id === id).event_date[0]?.date;
    console.log("data tego gonwa: ", date)
    if(date != undefined){
      const res = await axiosPrivate.patch("http://localhost:3000/event/update/"+whatToUpdate,{
        statusNew: _statusNew,
        statusPrev: _statusPrev,
        eventId: id,
        eventDate: date
      });
      //console.log(res)
    }
    else alert("event nie posiada Daty!")
  };

  const handleInterested = (id) => {
    console.log(interested)
    setInterested(prevState => {
      const newInterested = { ...prevState, [id]: !prevState[id] };
      //if (newInterested[id]) {
        //setAttending(prevState => ({ ...prevState, [id]: false }));
        // Removed the navigation to "MyEvents"
        // navigate('/my-events'); // Przekierowanie do "MyEvents" po zaznaczeniu "Interested"
      //}
      const interestedNew = newInterested[id] == true ? "interested": "notinterested";
      const interestedPrev = newInterested[id] == true ? "notinterested" : "interested";
      update(interestedNew,interestedPrev,id,"interested");
      return newInterested;
    });
  };

  const handleAttending = (id) => {
    setAttending(prevState => {
      const newAttending = { ...prevState, [id]: !prevState[id] };
      /*if (newAttending[id]) {
        setInterested(prevState => ({ ...prevState, [id]: false }));
      }*/
      const attendanceNew = newAttending[id] == true ? "attending": "notattending";
      const attendancePrev = newAttending[id] == true ? "notattending" : "attending";
      update(attendanceNew,attendancePrev,id,"attending");
      return newAttending;
    });
  };

  const handleFilterClick = async () => {
    let tags = []
    let searchbar = ''
    if(search){
      searchbar = search.slice(0,search.indexOf("#") !== -1 ? search.indexOf("#"):search.length)
      tags = search.slice(searchbar.length+1, search.length).replace(" ","").split("#").toString()
    }
    //console.log(searchbar)
    //console.log(tags)
    await getEvents([{search:searchbar,
      tags:tags,
      country:selectedCountry,
      state:selectedState,
      city:selectedCity,
      categoryId:selectedCategory,
      topicId:selectedTopic,
      startDate:startDate,
      endDate:endDate,
      free:isFree
    }])
  }


  //To wszystko github copilot...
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
    if (newCity){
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
    else{
      setSelectedCity('');
      setSelectedCountry('');
      setSelectedState('');
    }
  };

  const handleCategoryChange = (e) => {
    if(e.target.checked && !selectedCategory.includes(e.target.value)) {
      setSelectedCategory([...selectedCategory,e.target.value])
    } else if(!e.target.checked && selectedCategory.includes(e.target.value)){
      setSelectedCategory(selectedCategory.filter((val)=> val !== e.target.value))
    }
  }
  const handleTopicChange = (e) => {
    if(e.target.checked && !selectedTopic.includes(e.target.value)) {
      setSelectedTopic([...selectedTopic,e.target.value])
    } else if(!e.target.checked && selectedTopic.includes(e.target.value)){
      setSelectedTopic(selectedTopic.filter((val)=> val !== e.target.value))
    }
  }

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
  }

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  }
  
  return (
    <div className="event-list">
      <div className="filter-container">
        {/* Search input */}
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search events by name..."
          className="search-input"
        />
        
        <div className="filter-row">
  
        <select value={selectedCountry} onChange={handleChangeCountry} className="filter-select">
          <option value="">Select Country</option>
          {uniqueCountries.map((country, index) => (
            <option key={index} value={country}>{country}</option>
          ))}
        </select>
  
        <select value={selectedState} onChange={handleChangeState} className="filter-select">
          <option value="">Select State/Region</option>
          {selectedCountry === ""
            ? uniqueStates.map((state, index) => (
                <option key={index} value={state[0]}>{state[0]}</option>
              ))
            : uniqueStates.filter(state => state[1] === selectedCountry).map((state, index) => (
                <option key={index} value={state[0]}>{state[0]}</option>
              ))}
        </select>
  
        <select value={selectedCity} onChange={handleChangeCity} className="filter-select">
          <option value="">Select City</option>
          {selectedState === ""
            ? uniqueCities.map((city, index) => (
                <option key={index} value={city[0]}>{city[0]}</option>
              ))
            : uniqueCities.filter(city => city[1] === selectedState).map((city, index) => (
                <option key={index} value={city[0]}>{city[0]}</option>
              ))}
        </select>
        <input 
            type="date" 
            value={startDate} 
            onChange={handleStartDateChange} 
            className="filter-date" 
            placeholder="Start Date"
          />
          <input 
            type="date" 
            value={endDate} 
            onChange={handleEndDateChange} 
            className="filter-date" 
            placeholder="End Date"
          />
        </div>

        <div className="filter-categories">
          <label>Categories:</label>
          {categories.map((category, index) => (
            <div key={index}>
              <input onChange={handleCategoryChange} type="checkbox" id={category.id} name={category.name} value={category.id} />
              <label htmlFor={category.id}>{category.name}</label>
            </div>
          ))}
          <label>Topics:</label>
          {topics.map((topic, index) => (
            <div key={index}>
              <input onChange={handleTopicChange} type="checkbox" id={topic.id} name={topic.name} value={topic.id} />
              <label htmlFor={topic.id}>{topic.name}</label>
            </div>
          ))}
        </div>
        <input
          type='button'
          onClick={handleFilterClick}
          value='Filter'
        />
  
        <div className="view-buttons">
          <button 
            className={`view-button ${viewMode === 'all' ? 'active' : ''}`} 
            onClick={() => setViewMode('all')}
          >
            All Events
          </button>
          <button 
            className={`view-button ${viewMode === 'interested' ? 'active' : ''}`} 
            onClick={() => setViewMode('interested')}
          >
            Interested
          </button>
          <button 
            className={`view-button ${viewMode === 'attending' ? 'active' : ''}`} 
            onClick={() => setViewMode('attending')}
          >
            Attending
          </button>
        </div>

        <div className="checkbox-free">
          <label>
            <input 
              type="checkbox" 
              checked={isFree} 
              onChange={(e) => setIsFree(e.target.checked)} 
            />
            Free events only
          </label>
        </div>

        {/* Display selected filters */}
        <div className="active-filters">
          <h4>Active Filters:</h4>
          {selectedCountry && <span>Country: <strong>{selectedCountry}</strong></span>}
          {selectedState && <span>State: <strong>{selectedState}</strong></span>}
          {selectedCity && <span>City: <strong>{selectedCity}</strong></span>}
          {startDate && <span>Start Date: <strong>{startDate}</strong></span>}
          {endDate && <span>End Date: <strong>{endDate}</strong></span>}
          {selectedCategory.length > 0 && <span>Categories: <strong>{selectedCategory.map((cat) => categories.find((category) => category.id == cat).name).join(', ')}</strong></span>}
          {selectedTopic.length > 0 && <span>Topics: <strong>{selectedTopic.map((top) => topics.find((topic) => topic.id == top).name).join(', ')}</strong></span>}
          {isFree && <span>Filter: <strong>Free events only</strong></span>}
        </div>
      </div>
  
      <div className="filtered-events">
        {events.map((event) => (
          <div key={event.id} className="event-item" onClick={() => window.location.href = `/event/${event.id}`}>
            <Link to={`/event/${event.id}`}>
              <img src={"http://localhost:3000"+event.event_image[0]?.image_path} alt={event.name} className="event-image" />
            </Link>
            <h3 className="event-title">{event.name}</h3>
            <div>
              {event.tags?.split(',').map((tag, index) => (
                <span key={index} className="event-tag">{tag}</span>
              ))}
            </div>
            <p className="event-date">{new Date(event.event_date[0]?.date).toLocaleDateString()}</p>
            <p className="event-city">City: {event.city.name}</p>
            <p className="event-country">Country: {event.country.name}</p>
            <p className="event-state">State: {event.state.name}</p>
            <p className="event-cost">Ticket Cost: {event.ticket_cost}</p>
  
            <div className='event-actions'>
              <button
                className={`event-button ${interested[event.id] ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleInterested(event.id); }}>
                {interested[event.id] ? 'Not Interested' : 'Interested'}
              </button>
  
              <button
                className={`event-button ${attending[event.id] ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAttending(event.id); }}>
                {attending[event.id] ? 'Not Attending' : 'Attending'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventList;
