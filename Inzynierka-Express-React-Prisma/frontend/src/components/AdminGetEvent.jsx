import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './css/EventDetail.css';
import axios from '../api/axios';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import Rating from '@mui/material/Rating';

import '@fortawesome/fontawesome-free/css/all.min.css';

const AdminEventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [event, setEvent] = useState(null);
  const [opinions, setOpinions] = useState([]);
  const [userOpinion, setUserOpinion] = useState(null);
  const [rating, setRating] = useState(5);

  const getEvent = async () => {
    try {
      const res = await axiosPrivate.get(`/getevent/${id}`);
      setEvent(res.data.event);
    } catch (error) {
      console.error("Couldn't get event: ", error);
    }
  };

  const getOpinions = async () => {
    try {
      const res = await axiosPrivate.get("/event/opinionsForEvent", {
        params: { eventId: id }
      });
      setOpinions(res.data.opinions);
      setUserOpinion(res.data.userOpinion);
    } catch (error) {
      console.error("Couldn't get opinions: ", error);
    }
  };

  useEffect(() => {
    getEvent();
    getOpinions();
  }, [id]);

  if (!event) {
    return <div>Loading...</div>;
  }

  return (
    <div className="event-detail">
      <div className="event-detail-wrapper">
        <div className="event-detail-left">
         
         
          <img
            src={event.event_image && event.event_image[0]?.image_path
              ? "http://localhost:3000" + event.event_image[0]?.image_path
              : '/event-default.png'}
            alt={event.name}
            className="event-detail-image"
          />
          <h2 className="event-detail-title">{event.name}</h2>
          <p className="event-detail-date">Date: {new Date(event.event_date[0]?.date).toLocaleDateString()}</p>
          <p className="event-detail-city">City: {event.city?.name}</p>
          <p className="event-detail-description">{event.description}</p>
        </div>
        <div className="event-detail-right">
          <p className="event-detail-tags">Tags: {event.tags}</p>
          {event.website && (
            <p className="event-detail-website">
              Website: <a href={event.website} target="_blank" rel="noopener noreferrer">{event.website}</a>
            </p>
          )}
          <p className="event-detail-ticket-cost">
            Ticket Cost: {event.ticket_cost <= 0 ? 'Free' : `${event.ticket_cost}`}
          </p>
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
            ))}
          </p>
          <div className="event-detail-rating">
            <p><Rating
              name='half-rating-read'
              value={event.averageRating}
              precision={0.5}
              readOnly
            /></p>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="event-detail-comments">
        <div className="event-detail-comments-wrapper">
          {opinions.map((opinion) => (
            <div key={opinion.id} className='event-detail-comment'>
             
              <div className="event-detail-comment-header">
                <img
                  src={opinion.user.picture || '/profile-picture-2.png'}
                  alt={`${opinion.user.name}'s profile`}
                  className="event-detail-comment-picture"
                />
                <div className="event-detail-comment-info">
                  <p className='event-detail-comment-author'>{opinion.user.name}</p>
                  <p className='event-detail-comment-date'>{new Date(opinion.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <Rating
                name='half-rating-read'
                value={opinion.rating}
                precision={0.5}
                readOnly
              />
              {opinion.description !== '' &&
                <p className='event-detail-comment-content'>{opinion.description}</p>
              }
              <hr />
            </div>
          ))}
        </div>
      </div>

      {/* Display Admin's Review */}
      {userOpinion && (
        <div className='event-detail-user-comment'>
          <h3>Your Review:</h3>
          <Rating
            name='half-rating-read'
            value={userOpinion.rating}
            precision={0.5}
            readOnly
          />
          {userOpinion.description !== '' &&
            <p className='event-detail-comment-content'>{userOpinion.description}</p>
          }
        </div>
      )}
    </div>
  );
};

export default AdminEventDetail;
