import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import './css/EventDetail.css';
import axios from '../api/axios';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interested, setInterested] = useState(false);
  const [attending, setAttending] = useState(false);
  const [event, setEvent] = useState(null);
  const [attendance, setAttendance] = useState(null);
  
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

  useEffect(()=>{
    getAttendance();
    getInterested();
  },[]);


  const getEvent = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/event/${id}`);
      setEvent(res.data.event);
      setAttendance(res.data.attendance);
      console.log("Event: ", res.data.event);
      console.log("Attendance: ", res.data.attendance);
    } catch (error) {
      console.error("Couldn't get event: ", error);
    }
  };

  useEffect(() => {
    console.log("Fetching event with id:", id);
    getEvent();
  }, [id]);
  

  //ocenki gwiazdeczki
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating); // Pełne gwiazdki
    const starsArray = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        starsArray.push(<span key={i} className="star filled">★</span>); // pelna gwiazdka
      } else {
        starsArray.push(<span key={i} className="star">☆</span>); // psta gwiazdka
      }
    }
    return starsArray;
  };

  if(!event) {
    return <div>Loading...</div>
  }

  return (
    <div className="event-detail">
      <div className="event-detail-wrapper">
        <div className="event-detail-left">
          <img src={"http://localhost:3000" + event.event_image[0]?.image_path} alt={event.name} className="event-detail-image" />
          <h2 className="event-detail-title">{event.name}</h2>
          <p className="event-detail-date">Date: {new Date(event.event_date[0]?.date).toLocaleDateString()}</p>
          <p className="event-detail-city">City: {event.city?.name}</p>
          <p className="event-detail-description">{event.description}</p>
        </div>
        <div className="event-detail-right">
          <p className="event-detail-status">Status: <span className={`event-status ${event.status.toLowerCase()}`}>{event.status}</span></p>
          <p className="event-detail-tags">Tags: {event.tags}</p>
          <p className="event-detail-website">Website: <a href={event.website ? event.website : ""} target="_blank" rel="noopener noreferrer">{event.website}</a></p>
          <p className="event-detail-ticket-cost">Ticket Cost: {event.ticket_cost}</p>
          <p className="event-detail-country">Country: {event.country?.name}</p>
          <p className="event-detail-state">State: {event.state?.name}</p>
          <p className="event-detail-organizer">Organizer: {event.user?.name}</p>
          <p className='event-detail-category'>Categories:
            {event.event_category.map((item, index) => (
              <span key={index} className="event-detail-singlecategory"> {item.category.name}</span>
            ))}
          </p>
          <p className='event-detail-category'>Topics:
            {event.event_topic.map((item, index) => (
              <span key={index} className="event-detail-topic"> {item.topic.name}</span>
            ))}</p>
          <p className="event-detail-attendees">Attendees: {attendance?.attending}</p>
          <p className="event-detail-attendees">Interested: {attendance?.interested}</p>

          {/* Wyświetlanie gwiazdek */}
          <div className="event-detail-rating">
            <p>Price Rating: {renderStars(event.costRating)}</p>
          </div>
        </div>
      </div>
      <div className='event-detail-dates'>
        <h3>Event Dates:</h3>
        {event.event_date.map((item, index) => (
          <p key={index} className="event-detail-date">{new Date(item.date).toLocaleDateString()}
          <button
                className={`event-button ${interested[event.id] ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleInterested(event.id, item.date); }}>
                {interested[event.id] ? 'Not Interested' : 'Interested'}
              </button>
  
              <button
                className={`event-button ${attending[event.id] ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAttending(event.id, item.date); }}>
                {attending[event.id] ? 'Not Attending' : 'Attending'}
              </button>
          </p>
        ))}
      </div>
      <button className="back-button" onClick={() => navigate('/events')}>
        Back to Events List
      </button>
    </div>
  );
};

export default EventDetail;