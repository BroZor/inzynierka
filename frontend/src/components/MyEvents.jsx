import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./css/MyEvents.css";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import CreateReport from "./CreateReport";
import { Rating } from "@mui/material";
import PromoteEvent from "./PromoteEvent";

const MyEvents = () => {
  const BASE_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [events, setEvents] = useState([]);
  const [attending, setAttendance] = useState({});
  const [interested, setInterested] = useState({});
  const [view, setView] = useState("list");
  const [promoteEventId, setPromoteEventId] = useState(null);
  const [viewEvents, setViewEvents] = useState([]);
  const [viewMode, setViewMode] = useState("all");

  useEffect(() => {
    getEvents();
  }, []);
  useEffect(() => {
    console.log(events);
    console.log(attending);
    console.log(interested);
  }, [events]);

  const getEvents = async () => {
    try {
      const res = axiosPrivate.get("/myevents").then((res) => {
        console.log(res.data);
        setEvents(res.data.user_events);
        setViewEvents(res.data.user_events);
        setAttendance(res.data.attendance);
        setInterested(res.data.interested);
      });
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };
  const handleViewChange = (view) => {
    setView(view);
  };
  const handleDelete = async (id) => {
    try {
      await axiosPrivate.delete(`/events/${id}`);
      getEvents();
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };
  const update = async (_statusNew, _statusPrev, id, whatToUpdate) => {
    const date = events.find((e) => e.event_date?.Event_id === id).event_date
      .date;
    console.log("data tego gonwa: ", date);
    if (date != undefined) {
      const res = await axiosPrivate.patch("/event/update/" + whatToUpdate, {
        statusNew: _statusNew,
        statusPrev: _statusPrev,
        eventId: id,
        eventDate: date,
      });
      console.log("statusNew: ", _statusNew);
      console.log("statusPrev: ", _statusPrev);
      console.log("eventId: ", id);
      console.log("eventDate: ", date);
    } else alert("event nie posiada Daty!");
  };

  const handleInterested = async (eventId) => {
    console.log("eventID: ", eventId);
    const eventDate = events.find((e) => e.event_date?.Event_id === eventId)
      .event_date.date;
    console.log("eventDate: ", eventDate);
    if (
      interested.find(
        (e) =>
          e.event_date.date === eventDate && e.event_date.Event_id === eventId
      ) === undefined
    ) {
      update("Interested", "Not Interested", eventId, "interested");
      setInterested([
        ...interested,
        {
          event_date: { date: eventDate, Event_id: eventId },
          status: "Interested",
        },
      ]);
      return;
    }
    const statusPrev = interested.find(
      (e) => e.event_date.Event_id === eventId
    )?.status;
    const statusNew =
      statusPrev === "Interested" ? "Not Interested" : "Interested";
    const newInterested = interested.map((e) =>
      e.event_date.Event_id === eventId ? { ...e, status: statusNew } : e
    );
    setInterested(newInterested);
    update(statusNew, statusPrev, eventId, "interested");
  };

  const handleAttending = async (eventId) => {
    const eventDate = events.find((e) => e.event_date?.Event_id === eventId)
      .event_date.date;
    if (
      attending.find(
        (e) =>
          e.event_date.date === eventDate && e.event_date.Event_id === eventId
      ) === undefined
    ) {
      update("Attending", "Not Attending", eventId, "attending");
      setAttendance([
        ...attending,
        {
          event_date: { date: eventDate, Event_id: eventId },
          status: "Attending",
        },
      ]);
      return;
    }
    const statusPrev = attending.find(
      (e) => e.event_date.Event_id === eventId
    )?.status;
    const statusNew =
      statusPrev === "Attending" ? "Not Attending" : "Attending";
    const newAttending = attending.map((e) =>
      e.event_date.Event_id === eventId ? { ...e, status: statusNew } : e
    );
    setAttendance(newAttending);
    update(statusNew, statusPrev, eventId, "attending");
  };

  const handlePromotion = async (eventId) => {
    console.log("eventId", eventId);
    console.log("promoteeventId: ", promoteEventId);
    setPromoteEventId(eventId);
  };

  const handleClosePromotion = () => {
    setPromoteEventId(null);
    getEvents();
    setViewMode("all");
  };

  useEffect(() => {
    if (viewMode === "all") {
      setViewEvents(events);
    } else if (viewMode === "interested") {
      setViewEvents(
        events.filter(
          (event) =>
            event.event_date?.date !== undefined &&
            interested.find(
              (int) =>
                int.event_date.date === event.event_date?.date &&
                int.event_date.Event_id === event.event_date?.Event_id
            )?.status === "Interested"
        )
      );
    } else if (viewMode === "attending") {
      setViewEvents(
        events.filter(
          (event) =>
            event.event_date?.date !== undefined &&
            attending.find(
              (att) =>
                att.event_date.date === event.event_date?.date &&
                att.event_date.Event_id === event.event_date?.Event_id
            )?.status === "Attending"
        )
      );
    } else if (viewMode === "past") {
      setViewEvents(
        events.filter(
          (event) =>
            new Date(event.event_date?.date) < new Date() ||
            (event.event_date[0]?.date !== undefined &&
              event.event_date?.some((e) => new Date(e.date) < new Date()))
        )
      );
    } else if (viewMode === "upcoming") {
      setViewEvents(
        events.filter(
          (event) =>
            new Date(event.event_date?.date) > new Date() ||
            (event.event_date[0]?.date !== undefined &&
              event.event_date?.some((e) => new Date(e.date) > new Date()))
        )
      );
    } else if (viewMode === "organizing") {
      setViewEvents(events.filter((event) => event.id !== undefined));
    }
    console.log(viewEvents);
  }, [viewMode]);

  return (
    <div className="my-events">
      <div className="view-buttons">
        <button
          id="view-button-all"
          className={`view-button ${viewMode === "all" ? "active" : ""}`}
          onClick={() => setViewMode("all")}
        >
          All Events
        </button>
        <button
          id="view-button-attending"
          className={`view-button ${viewMode === "organizing" ? "active" : ""}`}
          onClick={() => setViewMode("organizing")}
        >
          Organizing
        </button>
        <button
          id="view-button-attending"
          className={`view-button ${viewMode === "past" ? "active" : ""}`}
          onClick={() => setViewMode("past")}
        >
          Past
        </button>
        <button
          id="view-button-attending"
          className={`view-button ${viewMode === "upcoming" ? "active" : ""}`}
          onClick={() => setViewMode("upcoming")}
        >
          Upcoming
        </button>
        <button
          id="view-button-attending"
          className={`view-button ${viewMode === "attending" ? "active" : ""}`}
          onClick={() => setViewMode("attending")}
        >
          Attending
        </button>
        <button
          id="view-button-interested"
          className={`view-button ${viewMode === "interested" ? "active" : ""}`}
          onClick={() => setViewMode("interested")}
        >
          Interested
        </button>
      </div>

      <div className="filtered-events">
        {viewEvents && viewEvents.length > 0 ? (
          viewEvents.map((event) =>
            event.event_date?.date !== undefined &&
            event.event_date?.event.status.toUpperCase() !== "HIDDEN" ? (
              <>
                <div
                  key={event.event_date.event.id}
                  className="event-item"
                  onClick={() =>
                    (window.location.href = `/event/${event.event_date.event.id}`)
                  }
                >
                  <CreateReport
                    eventId={event.event_date.event.id}
                    whatToReport="Event"
                  />
                  <Link to={`/event/${event.event_date.event.id}`}>
                    <img
                      src={
                        event.event_date.event.event_image &&
                        event.event_date.event.event_image[0]?.image_path
                          ? `${BASE_URL}` +
                            event.event_date.event.event_image[0]?.image_path
                          : "/event-default.png"
                      }
                      alt={event.event_date.event.name}
                      className="event-image"
                    />
                  </Link>
                  <h3 className="event-title">{event.event_date.event.name}</h3>
                  <p className="event-date">
                    {new Date(event.event_date?.date).toLocaleDateString()}
                  </p>
                  <p className="event-city">
                    City:{" "}
                    {event.event_date.event.city
                      ? event.event_date.event.city.name
                      : "Unknown"}
                  </p>
                  <p className="event-country">
                    Country: {event.event_date.event.country.name}
                  </p>
                  <p className="event-state">
                    State: {event.event_date.event.state.name}
                  </p>
                  <p className="event-cost">
                    Tickets Cost :{" "}
                    {event.event_date.event.ticket_cost <= 0
                      ? "Free"
                      : `${event.event_date.event.ticket_cost}`}
                  </p>
                  <div>
                    {event.event_date.event.tags
                      ?.split(",")
                      .map((tag, index) => (
                        <span key={index} className="event-tag">
                          {tag}
                        </span>
                      ))}
                  </div>
                  {event.event_date.event.status.toUpperCase() === "ACTIVE" ? (
                    <>
                      <div className="event-actions">
                        <button
                          className={`event-button ${
                            interested.find(
                              (e) =>
                                e.event_date.date === event.event_date?.date &&
                                e.event_date.Event_id ===
                                  event.event_date?.Event_id
                            )?.status === "Interested"
                              ? "active"
                              : ""
                          }`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleInterested(event.event_date?.Event_id);
                          }}
                        >
                          {interested.find(
                            (e) =>
                              e.event_date.date === event.event_date?.date &&
                              e.event_date.Event_id ===
                                event.event_date?.Event_id
                          )?.status === "Interested" ? (
                            <i className="fas fa-heart"></i>
                          ) : (
                            <i className="far fa-heart"></i>
                          )}
                        </button>

                        <button
                          className={`event-button ${
                            attending.find(
                              (e) =>
                                e.event_date.date === event.event_date?.date &&
                                e.event_date.Event_id ===
                                  event.event_date?.Event_id
                            )?.status === "Attending"
                              ? "active"
                              : ""
                          }`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAttending(event.event_date?.Event_id);
                          }}
                        >
                          {attending.find(
                            (e) =>
                              e.event_date.date === event.event_date?.date &&
                              e.event_date.Event_id ===
                                event.event_date?.Event_id
                          )?.status === "Attending" ? (
                            <i className="fas fa-user-check"></i>
                          ) : (
                            <i className="far fa-user"></i>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="event-status">
                        {event.event_date.event.status}
                      </p>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div
                key={event.id}
                className={`event-item ${
                  event.event_promotion &&
                  event.event_promotion.length > 0 &&
                  event.event_promotion[0]?.promotion
                    ? "promoted-event"
                    : ""
                }`}
                onClick={() => (window.location.href = `/event/${event.id}`)}
              >
                {event.event_promotion &&
                event.event_promotion.length > 0 &&
                event.event_promotion[0]?.promotion ? (
                  <div className="promotion-badge">
                    <i className="fas fa-star"></i> Promoted
                  </div>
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
                  </>
                )}

                <Link to={`/event/${event.id}`}>
                  <img
                    src={
                      event.event_image && event.event_image[0]?.image_path
                        ? `${BASE_URL}` + event.event_image[0]?.image_path
                        : "/event-default.png"
                    }
                    alt={event.name}
                    className="event-image"
                  />
                </Link>
                <h3 className="event-title">{event.name}</h3>
                <p className="event-date">
                  {event.event_date[0]?.date
                    ? new Date(event.event_date[0]?.date).toLocaleDateString()
                    : "No Date"}
                </p>
                <p className="event-city">
                  City: {event.city ? event.city.name : "Unknown"}
                </p>
                <p className="event-country">
                  Country: {event.country ? event.country.name : "Unknown"}
                </p>
                <p className="event-state">
                  State: {event.state ? event.state.name : "Unknown"}
                </p>
                <p className="event-cost">
                  Tickets Cost :{" "}
                  {event.ticket_cost <= 0 ? "Free" : `${event.ticket_cost}`}
                </p>
                <p className="event-status">{event.status}</p>
                <div>
                  {event.tags?.split(",").map((tag, index) => (
                    <span key={index} className="event-tag">
                      {tag}
                    </span>
                  ))}
                </div>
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
                {event.event_promotion &&
                event.event_promotion.length > 0 &&
                event.event_promotion[0]?.promotion ? (
                  <div className="promotion-container">
                    <p>Promotion: {event.event_promotion[0]?.promotion.name}</p>
                    <p>Cost: ${event.event_promotion[0]?.promotion.cost}</p>
                    <p>
                      Time End:{" "}
                      {new Date(
                        event.event_promotion[0]?.time_end
                      ).toLocaleDateString()}
                    </p>
                  </div>
                ) : (
                  <p>No promotion</p>
                )}
                {promoteEventId === event.id ? (
                  <PromoteEvent
                    eventId={event.id}
                    onClose={handleClosePromotion}
                  />
                ) : null}
              </div>
            )
          )
        ) : (
          <div className="no-events-container">
            <p>No Events found</p>
            <button
              className="create-event-button"
              onClick={() => navigate("/events")}
            >
              Create Event
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEvents;
