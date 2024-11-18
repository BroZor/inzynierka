import React, { useEffect, useState, useRef } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';

const Payment = ({ eventId, promotion, promotionDays, onClose }) => {
    const axiosPrivate = useAxiosPrivate();
    const [billingOption, setBillingOption] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dialogRef = useRef(null);

    const handleBillingOptionChange = (e) => {
        setBillingOption(e.target.value);
    };

    const handleCancel = () => {
        dialogRef.current.close();
        onClose();
    };

    const handleSubmit = async () => {
        if (!billingOption) return;

        setIsSubmitting(true);

        try {
            const response = await axiosPrivate.post('/event/promotion', {
                eventId,
                timespan: promotionDays,
                billingOption
            });
            console.log('Promotion successful:', response.data);
            dialogRef.current.close();
            onClose();
        } catch (error) {
            console.error('Error promoting event:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (dialogRef.current) {
            dialogRef.current.showModal();
        }
    }, []);

    return (
        <div>
         <dialog ref={dialogRef}>
            <h2>Payment</h2>
            <p>Promotion: {promotion.name}</p>
            <p>Cost: ${promotion.cost}</p>
            <p>Duration: {promotionDays} days</p>

            <div>
                <label>
                    <input
                        type="radio"
                        value="Credit Card"
                        checked={billingOption === 'Credit Card'}
                        onChange={(e)=>{e.preventDefault; e.stopPropagation(); handleBillingOptionChange()}}
                    />
                    Credit Card
                </label>
                <label>
                    <input
                        type="radio"
                        value="PayPal"
                        checked={billingOption === 'PayPal'}
                        onChange={(e)=>{e.preventDefault; e.stopPropagation(); handleBillingOptionChange()}}
                    />
                    PayPal
                </label>
                <label>
                    <input
                        type="radio"
                        value="Bank Transfer"
                        checked={billingOption === 'Bank Transfer'}
                        onChange={(e)=>{e.preventDefault; e.stopPropagation(); handleBillingOptionChange()}}
                    />
                    Bank Transfer
                </label>
            </div>

            <button onClick={(e)=>{e.preventDefault();e.stopPropagation();handleCancel()}} disabled={isSubmitting}>Cancel</button>
            <button onClick={(e)=>{e.preventDefault();e.stopPropagation();handleSubmit()}} disabled={!billingOption || isSubmitting}>Submit</button>
            </dialog>
        </div>
    );
};

export default Payment;