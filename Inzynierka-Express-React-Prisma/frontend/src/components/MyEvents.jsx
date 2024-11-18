import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import './css/MyEvents.css';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import CreateReport from './CreateReport';
import { Rating } from '@mui/material';
import PromoteEvent from './PromoteEvent';

const MyEvents = () => {
  const navigate = useNavigate(); 
  const axiosPrivate = useAxiosPrivate();
  const [events, setEvents] = useState([]);
  const [savedEvents, setSavedEvents] = useState({});
  const [attending, setAttendance] = useState({});
  const [interested, setInterested] = useState({});
  const [filter, setFilter] = useState('all');
  const [editMode, setEditMode] = useState(null);
  const [formData, setFormData] = useState({ title: '', date: '', city: '', cost: '', tags: [] });
  const [view, setView] = useState('list'); 
  const [promoteEventId, setPromoteEventId] = useState(null);
  useEffect(() => {
    getEvents();
  }, []);
  useEffect(() => {
    console.log(events);
  }, [events]);

  const getEvents = async () => {
    try {
      const res = axiosPrivate.get('http://localhost:3000/myevents').then((res) => {
        console.log(res.data);
        setEvents(res.data.user_events);
        setAttendance(res.data.attendance);
        setInterested(res.data.interested);
      });
      
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  }
  const handleViewChange = (view) => {
    setView(view);
  }
  const handleEdit = (event) => {
    setEditMode(event.id);
    setFormData({
      title: event.title,
      date: event.date,
      city: event.city,
      cost: event.cost,
      tags: event.tags,
    });
  }
  const handleDelete = async (id) => {
    try {
      await axiosPrivate.delete(`/events/${id}`);
      getEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  }
  const update = async (_statusNew,_statusPrev,id,whatToUpdate) =>{
    const date = events.find((e)=>e.id === id).event_date[0]?.date;
    console.log("data tego gonwa: ", date)
    if(date != undefined){
      const res = await axiosPrivate.patch("/event/update/"+whatToUpdate,{
        statusNew: _statusNew,
        statusPrev: _statusPrev,
        eventId: id,
        eventDate: date
      });
      //console.log(res)
    }
    else alert("event nie posiada Daty!")
  };

  const handleInterested = async (eventId) => {
    const eventDate = events.find((e)=>e.id === eventId).event_date[0]?.date;
    console.log("interested1: ",interested)
    if(interested.find((e)=>e.event_date.date === eventDate && e.event_date.Event_id === eventId) === undefined){
      update("Interested","Not Interested",eventId,"interested");
      setInterested([...interested,{event_date: {date: eventDate, Event_id: eventId}, status: "Interested"}]);
      return;
    }
    console.log("interested2: ",interested)
    const statusPrev = interested.find((e)=>e.event_date.Event_id=== eventId)?.status;
    const statusNew = statusPrev === "Interested" ? "Not Interested" : "Interested";
    const newInterested = interested.map((e)=>e.event_date.Event_id === eventId ? {...e,status: statusNew} : e);
    setInterested(newInterested);
    update(statusNew,statusPrev,eventId,"interested");
  };

  const handleAttending = async (eventId) => {
    const eventDate = events.find((e)=>e.id === eventId).event_date[0]?.date;
    if(attending.find((e)=>e.event_date.date === eventDate && e.event_date.Event_id === eventId) === undefined){
      update("Attending","Not Attending",eventId,"attending");
      setAttendance([...attending,{event_date: {date: eventDate, Event_id: eventId}, status: "Attending"}]);
      return;
    }
    const statusPrev = attending.find((e)=>e.event_date.Event_id === eventId)?.status;
    const statusNew = statusPrev === "Attending" ? "Not Attending" : "Attending";
    const newAttending = attending.map((e)=>e.event_date.Event_id === eventId ? {...e,status: statusNew} : e);
    setAttendance(newAttending);
    update(statusNew,statusPrev,eventId,"attending");
  };

  const handlePromotion = async (eventId) => {
    setPromoteEventId(eventId);
  };

  const handleClosePromotion = () => {
    setPromoteEventId(null);
  };
  

  return (
    <div className="my-events">
      <h1>My Events</h1>
      <div className="filter-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search events..."
          onChange={(e) => {
            const searchValue = e.target.value.toLowerCase();
            const filtered = events.filter(event => 
              event.title.toLowerCase().includes(searchValue)
            );
            setEvents(filtered);
          }}
        />
      </div>

      <div className="view-buttons">
        <button 
          className={`view-button ${view === 'grid' ? 'active' : ''}`} 
          onClick={() => handleViewChange('grid')}
        >
          Grid View
        </button>
        <button 
          className={`view-button ${view === 'list' ? 'active' : ''}`} 
          onClick={() => handleViewChange('list')}
        >
          List View
        </button>
      </div>
      <div className="filtered-events">
        {events && events.length > 0 ? (
          events.map((event) => (
            event.event_date?.date !== undefined && event.event_date?.event.status.toUpperCase() !== "HIDDEN" ? (
             <>
             <div key={event.event_date.event.id} className="event-item" onClick={() => window.location.href = `/event/${event.event_date.event.id}`}>
              <CreateReport eventId={event.event_date.event.id} whatToReport="Event"/>
              <Link to={`/event/${event.event_date.event.id}`}>
                <img 
                  src={event.event_date.event.event_image && event.event_date.event.event_image[0]?.image_path 
                    ? "http://localhost:3000" + event.event_date.event.event_image[0]?.image_path 
                    : '/event-default.png'} 
                  alt={event.event_date.event.name} 
                  className="event-image" 
                />
              </Link>
              <h3 className="event-title">{event.event_date.event.name}</h3>
              <p className="event-date">{new Date(event.event_date?.date).toLocaleDateString()}</p>
                <p className="event-city">City: {event.event_date.event.city.name}</p>
                <p className="event-country">Country: {event.event_date.event.country.name}</p>
                <p className="event-state">State: {event.event_date.event.state.name}</p>
                <p className="event-cost">
                  Tickets Cost : {event.event_date.event.ticket_cost <= 0 ? 'Free' : `${event.event_date.event.ticket_cost}`}
                </p>
              <div>
                {event.event_date.event.tags?.split(',').map((tag, index) => (
                  <span key={index} className="event-tag">{tag}</span>
                ))}
              </div>
            </div>
             </>
            ) : 
            <div key={event.id} className="event-item" onClick={() => window.location.href = `/edit-event/${event.id}`}>
              <button onClick={(e)=>{ e.preventDefault(); e.stopPropagation(); handlePromotion(event.id);}}>Promote Event</button>
              <Link to={`/event/${event.id}`}>
                <img 
                  src={event.event_image && event.event_image[0]?.image_path 
                    ? "http://localhost:3000" + event.event_image[0]?.image_path 
                    : '/event-default.png'} 
                  alt={event.name} 
                  className="event-image" 
                />
              </Link>
              <h3 className="event-title">{event.name}</h3>
              <p className="event-date">{event.event_date[0]?.date ?
              new Date(event.event_date[0]?.date).toLocaleDateString() : 'No Date'}</p>
                <p className="event-city">City: {event.city.name}</p>
                <p className="event-country">Country: {event.country.name}</p>
                <p className="event-state">State: {event.state.name}</p>
                <p className="event-cost">
                  Tickets Cost : {event.ticket_cost <= 0 ? 'Free' : `${event.ticket_cost}`}
                </p>
                <p className='event-status'>{event.status}</p>
              <div>
                {event.tags?.split(',').map((tag, index) => (
                  <span key={index} className="event-tag">{tag}</span>
                ))}
              </div>
              {event.event_promotion[0]?.promotion ? (
                <div>
                  <p>Promotion: {event.event_promotion[0]?.promotion.name}</p>
                  <p>Cost: ${event.event_promotion[0]?.promotion.cost}</p>
                  <p>Time End: {new Date(event.event_promotion[0]?.time_end).toLocaleDateString()}</p>
                </div>
              ) : (
                <p>No promotion</p>
              )}
              {promoteEventId === event.id ? <PromoteEvent eventId={event.id} onClose={handleClosePromotion}/> : null}
            </div>
          ))
        ) : (
          <>
            <p>No Events found</p>
          </>
        )}
      </div>
    </div>
  );
};

export default MyEvents;