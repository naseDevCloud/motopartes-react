import { MdSecurity } from "react-icons/md";
import { TbTruckDelivery } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import { useStoreSchedule } from '../../hooks/useStoreSchedule';
import Spinner from "../ui/Spinner";

const SummaryBox = ({
    cartTotal,
    bcv,
    isOpen,
    currentStatus,
    onProceed,
    checkoutBlocked = false,
    blockedMessage = '',
}) => {
    const totalUsd = (cartTotal).toFixed(2);
    const totalBcv = (cartTotal * bcv).toFixed(2);
    const navigate = useNavigate();
    const { loading } = useStoreSchedule();

    // Si el padre no pasa handler, se mantiene el comportamiento anterior
    const handleProceed = onProceed || (() => navigate('/checkout-compras'));

    // El checkout se bloquea por tienda cerrada o por rol administrativo.
    const isCheckoutDisabled = !isOpen || checkoutBlocked;


    if (loading) {
        return( <div className='summary-box'>
                <Spinner loading={loading} />
            </div>);
    }

    return (
        <div className='summary-box'>
            <div className='content-summary'>
                <h3>Resumen del pedido:</h3>

                <div className='row-info_summary'>
                    <p>Subtotal:</p> <span>$ {totalUsd}</span>
                </div>

                <div className='row-info_summary'>
                    <p>Tasa BCV:</p><span>Bs. {bcv}</span>
                </div>

                <div className='row-info_summary'>
                    <p>Total:</p><span>Bs. {totalBcv}</span>
                </div>

                {/* Estado de la tienda */}
                <div className={`store-status ${isOpen ? 'open' : 'closed'}`}>
                    <p className="store-message">
                        {isOpen 
                            ? <strong>Tienda abierta - Cierra a las {currentStatus?.closing_time}</strong>
                            : currentStatus?.reason === 'En horario de descanso'
                                ? <strong>Estamos en break - Volvemos a las {currentStatus.next_opening.time}</strong>
                                : currentStatus?.next_opening?.is_today
                                    ? <strong>Abrimos hoy a las {currentStatus.next_opening.time}</strong>
                                    : currentStatus?.next_opening
                                        ? <strong>Próxima apertura: {currentStatus.next_opening.day_name} a las {currentStatus.next_opening.time}</strong>
                                        : <strong>Tienda cerrada</strong>
                        }
                    </p>
                </div>

                <button 
                    type="submit" 
                    className={`button-check ${isCheckoutDisabled ? 'disabled' : ''}`}
                    onClick={() => !isCheckoutDisabled && handleProceed()}
                    disabled={isCheckoutDisabled}
                    title={
                        checkoutBlocked
                            ? blockedMessage
                            : !isOpen
                                ? "La tienda está cerrada en este momento"
                                : "Proceder al checkout"
                    }
                >
                    {checkoutBlocked
                        ? 'Checkout no disponible (Admin)'
                        : isOpen
                            ? 'Chequear datos'
                            : 'Tienda Cerrada'}
                </button>

                {checkoutBlocked && blockedMessage && (
                    <p className="summary-blocked-message" role="note">
                        {blockedMessage}
                    </p>
                )}
            </div>
            <hr />
            <div className="info-summary">
                <div className="container-info_user">
                    <TbTruckDelivery />
                        <p><span className="sangria litle">E</span>l precio del delivery variará según la zona de entrega.</p>
                </div>
                <div className="container-info_user">
                    <MdSecurity />
                    <p><span className="sangria litle">T</span>oda información personal suministrada a la página se manejara de manera confidencial.</p>
                </div>
            </div>
        </div>
    );
};

export default SummaryBox;