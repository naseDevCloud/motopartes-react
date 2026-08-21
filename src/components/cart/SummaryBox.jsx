import { MdSecurity } from "react-icons/md";
import { TbTruckDelivery } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import { useStoreSchedule } from '../../hooks/useStoreSchedule';

const SummaryBox = ({ cartTotal, bcv }) => {
    const totalUsd = (cartTotal).toFixed(2);
    const totalBcv = (cartTotal * bcv).toFixed(2);
    const navigate = useNavigate();
    const { isOpen, currentStatus, loading } = useStoreSchedule();


    if (loading) {
        return( <div className='summary-box'>
                <div className="content-summary">Cargando...</div>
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
                            ? `✅ Tienda abierta - Cierra a las ${currentStatus?.closing_time || ''}`
                            : `⏰ ${currentStatus?.reason || 'Tienda cerrada'}`
                        }
                    </p>
                    {!isOpen && currentStatus?.next_opening && (
                        <p className="next-opening">
                            Próxima apertura: {currentStatus.next_opening.day_name}
                        </p>
                    )}
                </div>

                <button 
                    type="submit" 
                    className={`button-check ${!isOpen ? 'disabled' : ''}`}
                    onClick={() => isOpen && navigate('/checkout-compras')}
                    disabled={!isOpen}
                    title={!isOpen ? "La tienda está cerrada en este momento" : "Proceder al checkout"}
                >
                    {isOpen ? 'Chequear datos' : 'Tienda Cerrada'}
                </button>
            </div>
            <hr />
            <div className="info-summary">
                <div className="container-info_user">
                    <TbTruckDelivery />
                    <p><span className="sangria litle">E</span>l precio del envío variará según la zona.</p>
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