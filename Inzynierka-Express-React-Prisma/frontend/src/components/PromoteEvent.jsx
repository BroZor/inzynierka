import React, { useState, useEffect, useRef } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import Payment from './Payment';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import './css/PromoteEvent.css'

const PromoteEvent = ({ eventId, onClose }) => {
    const axiosPrivate = useAxiosPrivate();
    const [promotions, setPromotions] = useState([]);
    const [selectedPromotion, setSelectedPromotion] = useState(null);
    const [promotionDays, setPromotionDays] = useState(1);
    const [open, setOpen] = useState(true);
    const [openDuration, setOpenDuration] = useState(false);
    const [showPayment, setShowPayment] = useState(false);

    useEffect(() => {
        const fetchPromotions = async () => {
            try {
                const response = await axiosPrivate.get('/promotions');
                setPromotions(response.data);
            } catch (error) {
                console.error('Error fetching promotions', error);
            }
        };

        fetchPromotions();
    }, [axiosPrivate]);

    useEffect(() => {
        setOpen(true);
    }, []);

    const handlePromotionClick = (promotion) => {
        setSelectedPromotion(promotion);
        setOpenDuration(true);
    };

    const handleSubmit = () => {
        console.log('submitting promotion');
        setShowPayment(true);
    };

    const handleClose = () => {
        setOpen(false);
        setShowPayment(false);
        onClose();
    }

    const handleCancel = () => {
        setOpenDuration(false);
    }

    if (showPayment) {
        return <Payment eventId={eventId} promotion={selectedPromotion} promotionDays={promotionDays} onClose={onClose} />;
    }

    return (
        <>
            <Dialog
                open={open}
                onClose={handleClose}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                className="promote-dialog"
            >
                <DialogTitle className="promote-dialog-title">Promote Event</DialogTitle>
                <DialogContent className="promote-dialog-content">
                    <h2>Choose Promotion</h2>
                    {promotions.map((promotion) => (
                        <button
                            key={promotion.id}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handlePromotionClick(promotion); }}
                            className="promotion-button"
                        >
                            {promotion.name} - ${promotion.cost}
                        </button>
                    ))}
                </DialogContent>
                <DialogActions className="promote-dialog-actions">
                    <Button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleClose(); }} className="cancel-button">Cancel</Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={openDuration}
                onClose={handleCancel}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                className="promote-duration-dialog"
            >   
                <DialogTitle className="promote-dialog-title">Confirm Promotion</DialogTitle>
                <DialogContent className="promote-dialog-content">
                    <p>{selectedPromotion?.description}</p>
                    <label>
                        Promotion Duration (days):
                        <input
                            type="number"
                            value={promotionDays}
                            onChange={(e) => setPromotionDays(e.target.value)}
                            min="1"
                            className="duration-input"
                        />
                    </label>
                </DialogContent>
                <DialogActions className="promote-dialog-actions">
                    <Button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCancel(); }} className="cancel-button">Cancel</Button>
                    <Button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSubmit(); }} className="proceed-button">Proceed to Payment</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default PromoteEvent;