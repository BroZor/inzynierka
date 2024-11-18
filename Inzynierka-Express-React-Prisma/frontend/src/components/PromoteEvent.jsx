import React, { useState, useEffect, useRef } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import Payment from './Payment';

const PromoteEvent = ({ eventId, onClose }) => {
    const axiosPrivate = useAxiosPrivate();
    const [promotions, setPromotions] = useState([]);
    const [selectedPromotion, setSelectedPromotion] = useState(null);
    const [promotionDays, setPromotionDays] = useState(1);
    const [showPayment, setShowPayment] = useState(false);
    const dialogRef = useRef(null);
    const dialogPromotion = useRef(null);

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
        if (dialogPromotion.current) {
            dialogPromotion.current.showModal();
        }
    }, []);

    const handlePromotionClick = (promotion) => {
        setSelectedPromotion(promotion);
        dialogPromotion.current.close();
        setShowPayment(false);
        dialogRef.current.showModal();
    };

    const handleCancel = () => {
        dialogRef.current.close();
        dialogPromotion.current.close();
        setShowPayment(false);
        onClose();
    };

    const handleSubmit = () => {
        console.log('submitting promotion');
        setShowPayment(true);
    };

    if (showPayment) {
        return <Payment eventId={eventId} promotion={selectedPromotion} promotionDays={promotionDays} onClose={onClose} />;
    }

    return (
        <div>
            <dialog ref={dialogPromotion}>
                <h2>Promote Event</h2>
                {promotions.map((promotion) => (
                    <button key={promotion.id} onClick={(e) =>  {e.preventDefault(); e.stopPropagation();handlePromotionClick(promotion)}}>
                        {promotion.name} - ${promotion.cost}
                    </button>
                ))}
                <button onClick={(e)=>{e.preventDefault(); e.stopPropagation(); handleCancel()}}>Cancel</button>
            </dialog>
            <dialog ref={dialogRef}>
                {selectedPromotion && (
                    <div>
                        <p>{selectedPromotion.description}</p>
                        <label>
                            Promotion Duration (days):
                            <input
                                type="number"
                                value={promotionDays}
                                onChange={(e) => setPromotionDays(e.target.value)}
                                min="1"
                            />
                        </label>
                    </div>
                )}
                <button onClick={(e)=>{e.preventDefault(); e.stopPropagation(); handleCancel()}}>Cancel</button>
                <button onClick={(e)=>{e.preventDefault(); e.stopPropagation(); handleSubmit()}}>Proceed to Payment</button>
            </dialog>
        </div>
    );
};

export default PromoteEvent;