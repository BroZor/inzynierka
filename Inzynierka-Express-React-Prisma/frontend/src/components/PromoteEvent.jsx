import React, { useState, useEffect, useRef } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import Payment from './Payment';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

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
            >
                <DialogTitle>Promote Event</DialogTitle>
                <DialogContent>
                    <h2>Promote Event</h2>
                    {promotions.map((promotion) => (
                        <button key={promotion.id} onClick={(e) => { e.preventDefault(); e.stopPropagation(); handlePromotionClick(promotion); }}>
                            {promotion.name} - ${promotion.cost}
                        </button>
                    ))}
                </DialogContent>
                <DialogActions>
                    <Button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleClose(); }}>Cancel</Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={openDuration}
                onClose={handleCancel}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            >   
                <DialogTitle>Confirm Promotion</DialogTitle>
                <DialogContent>
                    <p>{selectedPromotion?.description}</p>
                    <label>
                        Promotion Duration (days):
                        <input type="number" value={promotionDays} onChange={(e) => setPromotionDays(e.target.value)} min="1" />
                    </label>
                </DialogContent>
                <DialogActions>
                    <Button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCancel(); }}>Cancel</Button>
                    <Button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSubmit(); }}>Proceed to Payment</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default PromoteEvent;