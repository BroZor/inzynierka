import React, { useState } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import './css/CreateReport.css'

const CreateReport = ({eventId, whatToReport}) => {
    const [showForm, setShowForm] = useState(false);
    const [description, setDescription] = useState('');
    const axiosPrivate = useAxiosPrivate();
    const handleShowForm = () => {
        setShowForm(true);
    };

    const handleCancel = () => {
        setShowForm(false);
        setDescription('');
    };

    const handleSend = async () => {
        console.log(whatToReport)
        console.log(eventId)
        if(whatToReport === 'Event'){
            try {
                console.log("hello")
                const res = await axiosPrivate.post('http://localhost:3000/report/event', { description, eventId: eventId }).
                then((res) => {
                    if(res.status === 201){
                        alert("Your report is waiting to be reviewed by the administrator");
                    }
                    setShowForm(false);
                    setDescription('');
                });
            } catch (error) {
                console.error('Error during report creation:', error);
            }
        } else if(whatToReport === 'Opinion'){
            try {
                const res = await axiosPrivate.post('http://localhost:3000/report/opinion', { description, opinionId: eventId }).
                then((res) => {
                    if(res.status === 201){
                        alert("Your report is waiting to be reviewed by the administrator");
                    }
                    setShowForm(false);
                    setDescription('');
                });
            } catch (error) {
                console.error('Error during report creation:', error);
            }
        }
    };

    return (
        <div className="create-report-wrapper">
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleShowForm(e); }} className="create-report-button">
            Create Report
          </button>
          {showForm && (
            <div>
              <textarea
                className="create-report-description" 
                value={description}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter report description"
              />
              <div className="create-report-buttons">
                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCancel(e); }} className="create-report-cancel">
                  Cancel
                </button>
                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSend(e); }} className="create-report-send">
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      );
};

export default CreateReport;