import React, { useEffect, useState, useRef } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, DialogContentText } from '@mui/material';


const Payment = ({ eventId, promotion, promotionDays, onClose }) => {
    const axiosPrivate = useAxiosPrivate();
    const [billingOption, setBillingOption] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [open, setOpen] = useState(true);

    const handleBillingOptionChange = (e) => {
        setBillingOption(e.target.value);
        e.target.checked = true;
        console.log('Billing option:', e.target.value);
    };

    const handleCancel = () => {
        setOpen(false);
        onClose();
    };

    const handleSubmit = async () => {
        if (!billingOption) return;

        setIsSubmitting(true);

        try {
            console.log(promotion)
            const response = await axiosPrivate.post('/event/promotion', {
                eventId,
                timespan: promotionDays,
                PromotionId: promotion.id,
            });
            console.log('Promotion successful:', response.data);
            setOpen(false);
            onClose();
        } catch (error) {
            console.error('Error promoting event:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        setOpen(true);
    }, []);
    useEffect(() => {
        console.log('Promotion:', promotion);
    }, [billingOption]);

    return (
        <>
            <Dialog
                open={open}
                onClose={handleCancel}
                onClick={(e) => {e.preventDefault(); e.stopPropagation()}}
            >
                <DialogTitle>Payment</DialogTitle>
                <DialogContent>
                    <DialogContentText
                        style={{marginBottom: '1rem'}}
                    >
                            Promotion: {promotion.name}
                    </DialogContentText>
                    <DialogContentText
                        style={{marginBottom: '1rem'}}
                    >
                        Cost: ${promotion.cost * promotionDays}
                    </DialogContentText>
                    <DialogContentText
                        style={{marginBottom: '1rem'}}
                    >
                        Duration: {promotionDays} days
                    </DialogContentText>
                        <DialogContentText>
                            <input
                                type="radio"
                                value="Credit Card"
                                checked={billingOption === 'Credit Card'}
                                onChange={handleBillingOptionChange}
                            />
                            Credit Card
                        </DialogContentText>
                        <DialogContentText>
                            <input
                                type="radio"
                                value="PayPal"
                                checked={billingOption === 'PayPal'}
                                onChange={handleBillingOptionChange}
                            />
                            PayPal
                        </DialogContentText>
                        <DialogContentText>
                            <input
                                type="radio"
                                value="Bank Transfer"
                                checked={billingOption === 'Bank Transfer'}
                                onChange={handleBillingOptionChange}
                            />
                            Bank Transfer
                        </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancel} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!billingOption || isSubmitting}>Submit</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default Payment;