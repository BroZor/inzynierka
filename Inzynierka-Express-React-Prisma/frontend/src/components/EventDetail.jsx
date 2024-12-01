import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./css/EventDetail.css";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import Rating from "@mui/material/Rating";
import CreateReport from "./CreateReport";
import "@fortawesome/fontawesome-free/css/all.min.css";
import PromoteEvent from "./PromoteEvent";

const EventDetail = () => {
  const BASE_URL = import.meta.env.VITE_API_URL;
  const { id } = useParams();
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [interested, setInterested] = useState([]);
  const [attending, setAttending] = useState([]);
  const [event, setEvent] = useState(null);
  const [opinions, setOpinions] = useState([]);
  const [userOpinion, setUserOpinion] = useState(null);
  const [rating, setRating] = useState(5);
  const [promoteEventId, setPromoteEventId] = useState(null);

  const update = async (_statusNew, _statusPrev, id, whatToUpdate, date) => {
    if (date != undefined) {
      const res = await axiosPrivate.patch("/event/update/" + whatToUpdate, {
        statusNew: _statusNew,
        statusPrev: _statusPrev,
        eventId: id,
        eventDate: date,
      });
      console.log(res);
    } else alert("Event has no available dates!");
  };

  const handleInterested = async (eventId, eventDate) => {
    if (
      interested.find((e) => e.event_date.date === eventDate.date) === undefined
    ) {
      update(
        "Interested",
        "Not Interested",
        eventId,
        "interested",
        eventDate.date
      );
      setInterested([
        ...interested,
        { event_date: { date: eventDate.date }, status: "Interested" },
      ]);
      if (!event.attendanceForDate) {
        event.attendanceForDate = [];
      }
      const attendance = event.attendanceForDate.find(
        (e) => e.event_dates_id === eventDate.id && e.status === "Interested"
      );
      if (attendance) {
        attendance._count += 1;
      } else {
        event.attendanceForDate.push({
          event_dates_id: eventDate.id,
          status: "Interested",
          _count: 1,
        });
      }
      return;
    }
    const statusPrev = interested.find(
      (e) => e.event_date.date === eventDate.date
    )?.status;
    const statusNew =
      statusPrev === "Interested" ? "Not Interested" : "Interested";
    const newInterested = interested.map((e) =>
      e.event_date.date === eventDate.date ? { ...e, status: statusNew } : e
    );
    setInterested(newInterested);
    const attendanceNew = event.attendanceForDate.find(
      (e) => e.event_dates_id === eventDate.id && e.status === statusNew
    );
    const attendancePrev = event.attendanceForDate.find(
      (e) => e.event_dates_id === eventDate.id && e.status === statusPrev
    );
    if (attendanceNew) attendanceNew._count += 1;
    if (attendancePrev) attendancePrev._count -= 1;
    update(statusNew, statusPrev, eventId, "interested", eventDate.date);
  };

  const handleAttending = async (eventId, eventDate) => {
    if (
      attending.find((e) => e.event_date.date === eventDate.date) === undefined
    ) {
      update(
        "Attending",
        "Not Attending",
        eventId,
        "attending",
        eventDate.date
      );
      setAttending([
        ...attending,
        { event_date: { date: eventDate.date }, status: "Attending" },
      ]);
      if (!event.attendanceForDate) {
        event.attendanceForDate = [];
      }
      const attendance = event.attendanceForDate.find(
        (e) => e.event_dates_id === eventDate.id && e.status === "Attending"
      );
      if (attendance) {
        attendance._count += 1;
      } else {
        event.attendanceForDate.push({
          event_dates_id: eventDate.id,
          status: "Attending",
          _count: 1,
        });
      }
      return;
    }
    const statusPrev = attending.find(
      (e) => e.event_date.date === eventDate.date
    )?.status;
    const statusNew =
      statusPrev === "Attending" ? "Not Attending" : "Attending";
    const newAttending = attending.map((e) =>
      e.event_date.date === eventDate.date ? { ...e, status: statusNew } : e
    );
    setAttending(newAttending);
    const attendanceNew = event.attendanceForDate.find(
      (e) => e.event_dates_id === eventDate.id && e.status === statusNew
    );
    const attendancePrev = event.attendanceForDate.find(
      (e) => e.event_dates_id === eventDate.id && e.status === statusPrev
    );
    if (attendanceNew) attendanceNew._count += 1;
    if (attendancePrev) attendancePrev._count -= 1;
    update(statusNew, statusPrev, eventId, "attending", eventDate.date);
  };

  const getAttendance = async () => {
    try {
      const res = await axiosPrivate.get("/event/attendanceForEvent", {
        params: {
          eventId: id,
          eventDate: event.event_date.map((item) => item.date),
        },
      });
      setAttending(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const getInterested = async () => {
    try {
      const res = await axiosPrivate.get("/event/interestedForEvent", {
        params: {
          eventId: id,
          eventDate: event.event_date.map((item) => item.date),
        },
      });
      setInterested(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const getOpinions = async () => {
    try {
      const res = await axiosPrivate.get("/event/opinionsForEvent", {
        params: { eventId: id },
      });
      setOpinions(res.data.opinions);
      setUserOpinion(res.data.userOpinion);
    } catch (error) {
      console.log(error);
    }
  };

  const getEvent = async () => {
    try {
      const res = await axiosPrivate.get(`/getevent/${id}`);
      setEvent(res.data.event);
      console.log(res.data);
    } catch (error) {
      console.error("Couldn't get event: ", error);
    }
  };
  const handleDeleteComment = async () => {
    try {
      console.log("id", userOpinion.id);
      await axiosPrivate.delete("/event/deleteOpinion", {
        data: { opinionId: userOpinion.id },
      });
      getOpinions();
    } catch (error) {
      console.error("Couldn't delete comment: ", error);
    }
  };

  useEffect(() => {
    getEvent();
  }, [id]);
  useEffect(() => {
    getAttendance();
    getInterested();
    getOpinions();
  }, [event]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    const content = e.target.querySelector("textarea").value;
    e.target.querySelector("textarea").value = "";
    try {
      await axiosPrivate.post("/event/addOpinion", {
        eventId: id,
        rating: rating,
        description: content,
      });
      getOpinions();
    } catch (error) {
      console.error("Couldn't add comment: ", error);
    }
  };
  const handleClosePromotion = () => {
    getEvent();
    setPromoteEventId(null);
  };
  const handlePromotion = (eventId) => {
    setPromoteEventId(eventId);
  };

  if (!event) {
    return <div>Loading...</div>;
  }

  return (
    <div className="event-detail">
      <div className="event-detail-wrapper">
        <div className="event-detail-left">
          {event.isOwner === true ? (
            event.event_promotion[0]?.time_end !== undefined ? (
              new Date(event.event_promotion[0]?.time_end) < new Date() ? (
                <>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handlePromotion(event.id);
                    }}
                    className="promote-button"
                  >
                    Promote Event
                  </button>
                  {promoteEventId === event.id ? (
                    <PromoteEvent
                      eventId={event.id}
                      onClose={handleClosePromotion}
                    />
                  ) : null}
                  <button
                    className="edit-button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.location.href = `/edit-event/${event.id}`;
                    }}
                  >
                    Edit
                  </button>
                </>
              ) : (
                <>
                  <p>
                    Promotion Ends:{" "}
                    {new Date(
                      event.event_promotion[0].time_end
                    ).toLocaleDateString()}
                  </p>
                  <button
                    className="edit-button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.location.href = `/edit-event/${event.id}`;
                    }}
                  >
                    Edit
                  </button>
                </>
              )
            ) : (
              <>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handlePromotion(event.id);
                  }}
                  className="promote-button"
                >
                  Promote Event
                </button>
                {promoteEventId === event.id ? (
                  <PromoteEvent
                    eventId={event.id}
                    onClose={handleClosePromotion}
                  />
                ) : null}
                <button
                  className="edit-button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/edit-event/${event.id}`;
                  }}
                >
                  Edit
                </button>
              </>
            )
          ) : (
            <CreateReport eventId={event.id} whatToReport="Event" />
          )}
          <img
            src={
              event.event_image && event.event_image[0]?.image_path
                ? `${BASE_URL}${event.event_image[0]?.image_path}`
                : "/event-default.png"
            }
            alt={event.name}
            className="event-detail-image"
          />

          <div className="event-thumbnails">
            {event.event_image &&
              event.event_image.length > 0 &&
              event.event_image.map((image, index) => (
                <img
                  key={index}
                  src={`${BASE_URL}${image.image_path}`}
                  alt={`Thumbnail ${index + 1}`}
                  className="event-thumbnail"
                />
              ))}
          </div>
          <h2 className="event-detail-title">{event.name}</h2>
          <p className="event-detail-date">
            Date: {new Date(event.event_date[0]?.date).toLocaleDateString()}
          </p>
          <p className="event-detail-city">City: {event.city?.name}</p>
          <p className="event-detail-description">{event.description}</p>
        </div>
        {event.status.toUpperCase() !== "ACTIVE" ? (
          <div className="event-detail-right">
            <p className="event-detail-status">
              Status:{" "}
              <span className={`event-status ${event.status.toLowerCase()}`}>
                {event.status}
              </span>
            </p>
          </div>
        ) : (
          <>
            <div className="event-detail-right">
              {/* <p className="event-detail-status">Status: <span className={`event-status ${event.status.toLowerCase()}`}>{event.status}</span></p> */}
              <p className="event-detail-tags">Tags: {event.tags}</p>
              {event.website && (
                <p className="event-detail-website">
                  Website:{" "}
                  <a
                    href={event.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {event.website}
                  </a>
                </p>
              )}{" "}
              <p className="event-detail-ticket-cost">
                Ticket Cost:{" "}
                {event.ticket_cost <= 0 ? "Free" : `${event.ticket_cost}`}
              </p>
              <p className="event-detail-country">
                Country: {event.country?.name}
              </p>
              <p className="event-detail-state">State: {event.state?.name}</p>
              <p className="event-detail-organizer">
                Organizer: {event.user?.name}
              </p>
              <p className="event-detail-category">
                Categories:
                {event.event_category.map((item, index) => (
                  <span key={index} className="event-detail-singlecategory">
                    {" "}
                    {item.category.name}
                  </span>
                ))}
              </p>
              <p className="event-detail-category">
                Topics:
                {event.event_topic.map((item, index) => (
                  <span key={index} className="event-detail-topic">
                    {" "}
                    {item.topic.name}
                  </span>
                ))}
              </p>
              <p className="event-detail-attendees">
                Attendees:{" "}
                {event.attendanceForDate
                  .filter((e) => e.status === "Attending")
                  .reduce((sum, e) => sum + e._count, 0)}
              </p>
              <p className="event-detail-attendees">
                Interested:{" "}
                {event.attendanceForDate
                  .filter((e) => e.status === "Interested")
                  .reduce((sum, e) => sum + e._count, 0)}
              </p>
              {/* Wyświetlanie gwiazdek */}
              <div className="event-detail-rating">
                <p>
                  <Rating
                    name="half-rating-read"
                    value={event.averageRating}
                    precision={0.5}
                    readOnly
                  />
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="event-detail-dates">
        {/* <h3>Event Dates:</h3> */}
        {event.event_date.map((eventDate) => (
          <div key={eventDate.id} className="event-date-item">
            <p className="event-date">
              {new Date(eventDate.date).toLocaleDateString()}
            </p>
            <p className="event-date-attending">
              Attending:{" "}
              {event.attendanceForDate.find(
                (e) =>
                  e.event_dates_id === eventDate.id && e.status === "Attending"
              )?._count || "0"}
            </p>
            <p className="event-date-interested">
              Interested:{" "}
              {event.attendanceForDate.find(
                (e) =>
                  e.event_dates_id === eventDate.id && e.status === "Interested"
              )?._count || "0"}
            </p>

            <div
              style={{
                display: "flex",
                gap: "15px",
                alignItems: "center",
              }}
            >
              <button
                className={`event-button ${
                  interested.find((e) => e.event_date.date === eventDate.date)
                    ?.status === "Interested"
                    ? "active"
                    : ""
                }`}
                onClick={() => handleInterested(event.id, eventDate)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 20px",
                  backgroundColor: "#f0f0f0",
                  border: "1px solid #ddd",
                  borderRadius: "5px",
                  cursor: "pointer",
                  textAlign: "center",
                }}
              >
                {interested.find((e) => e.event_date.date === eventDate.date)
                  ?.status === "Interested" ? (
                  <>
                    <i
                      className="fas fa-heart"
                      style={{ fontSize: "20px", marginRight: "8px" }}
                    ></i>
                    <span style={{ fontSize: "14px" }}>Interested</span>
                  </>
                ) : (
                  <>
                    <i
                      className="far fa-heart"
                      style={{ fontSize: "20px", marginRight: "8px" }}
                    ></i>
                    <span style={{ fontSize: "14px" }}>Not Interested</span>
                  </>
                )}
              </button>

              <button
                className={`event-button ${
                  attending.find((e) => e.event_date.date === eventDate.date)
                    ?.status === "Attending"
                    ? "active"
                    : ""
                }`}
                onClick={() => handleAttending(event.id, eventDate)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 20px",
                  backgroundColor: "#f0f0f0",
                  border: "1px solid #ddd",
                  borderRadius: "5px",
                  cursor: "pointer",
                  textAlign: "center",
                }}
              >
                {attending.find((e) => e.event_date.date === eventDate.date)
                  ?.status === "Attending" ? (
                  <>
                    <i
                      className="fas fa-user-check"
                      style={{ fontSize: "20px", marginRight: "8px" }}
                    ></i>
                    <span style={{ fontSize: "14px" }}>Attending</span>
                  </>
                ) : (
                  <>
                    <i
                      className="far fa-user"
                      style={{ fontSize: "20px", marginRight: "8px" }}
                    ></i>
                    <span style={{ fontSize: "14px" }}>Not Attending</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
      <button className="back-button" onClick={() => navigate("/events")}>
        Back to Events List
      </button>
      {attending.find((e) => e.status === "Attending")?.status ===
      "Attending" ? (
        <div className="event-detail-addComment">
          <h3>Reviews:</h3>
          <form
            className="event-detail-comment-form"
            onSubmit={handleAddComment}
          >
            <label className="event-detail-comment-label" htmlFor="rating">
              Rating:
            </label>
            <Rating
              name="half-rating"
              value={rating}
              precision={0.5}
              color="white"
              onChange={(newValue) => setRating(newValue)}
            />
            <textarea
              className="event-detail-comment-input"
              placeholder="Write your comment here..."
            />
            <button className="event-detail-comment-button" type="submit">
              Add Comment
            </button>
          </form>
        </div>
      ) : (
        <p>Attend in event to write a review!</p>
      )}
      {userOpinion && (
        <div className="event-detail-comments-wrapper">
          <div className="event-detail-comment">
            <h3>Your Review:</h3>

            <Rating
              name="half-rating-read"
              value={userOpinion.rating}
              precision={0.5}
              readOnly
            />
            {userOpinion.description !== "" && (
              <p className="event-detail-comment-content">
                {userOpinion.description}
              </p>
            )}
            <button
              id="event-detail-delete-comment"
              onClick={handleDeleteComment}
            >
              Delete
            </button>
          </div>
        </div>
      )}
      <div className="event-detail-comments">
        <div className="event-detail-comments-wrapper">
          {opinions.map((opinion) => (
            <div key={opinion.id} className="event-detail-comment">
              <CreateReport eventId={opinion.id} whatToReport="Opinion" />

              <div className="event-detail-comment-header">
                <img
                  src={opinion.user.picture || "/profile-picture-2.png"}
                  alt={`${opinion.user.name}'s profile`}
                  className="event-detail-comment-picture"
                />
                <div className="event-detail-comment-info">
                  <p className="event-detail-comment-author">
                    {opinion.user.name}
                  </p>
                  <p className="event-detail-comment-date">
                    {new Date(opinion.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <Rating
                name="half-rating-read"
                value={opinion.rating}
                precision={0.5}
                readOnly
              />
              {opinion.description !== "" && (
                <p className="event-detail-comment-content">
                  {opinion.description}
                </p>
              )}
              <hr />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
