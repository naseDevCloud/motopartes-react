import { MdSecurity } from "react-icons/md";
import { TbTruckDelivery } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import { useStoreSchedule } from '../../hooks/useStoreSchedule';

const SummaryBox = ({ cartTotal, bcv }) => {
    const totalUsd = (cartTotal).toFixed(2);
    const totalBcv = (cartTotal * bcv).toFixed(2);
    const navigate = useNavigate();
    const { isOpen, currentStatus, loading } = useStoreSchedule();

<<<<<<< Updated upstream
    if (loading) {
        return( <div className='summary-box'>
                <div className="content-summary">Cargando...</div>
            </div>);
    }
=======
    // Verificar si la tienda está abierta según horario de Venezuela
    useEffect(() => {
        

        // Verificar inmediatamente
        checkStoreHours();

        // Actualizar cada minuto
        const interval = setInterval(checkStoreHours, 60000);

        return () => clearInterval(interval);
    }, []);


    // Formatear la hora actual de Venezuela
    const formattedTime = currentTime.toLocaleTimeString('es-VE', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Caracas'
    });

    const checkStoreHours = () => {
            // Obtener la hora actual de Venezuela (UTC-4)
            const now = new Date();
            const venezuelaTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Caracas" }));
            
            const day = venezuelaTime.getDay(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
            const hours = venezuelaTime.getHours();
            const minutes = venezuelaTime.getMinutes();
            const currentTimeInMinutes = hours * 60 + minutes;

            // Definir horarios de atención
            const weekdayOpen = 8 * 60; // 8:00 AM en minutos
            const weekdayClose = 18 * 60; // 6:00 PM en minutos
            const saturdayOpen = 8 * 60; // 8:00 AM en minutos
            const saturdayClose = 15 * 60; // 2:00 PM en minutos

            let storeOpen = false;

            if (day >= 0 && day <= 5) { // Lunes a Viernes
                storeOpen = currentTimeInMinutes >= weekdayOpen && currentTimeInMinutes < weekdayClose;
            } else if (day === 6) { // Sábado
                storeOpen = currentTimeInMinutes >= saturdayOpen && currentTimeInMinutes < saturdayClose;
            }
            // Domingo (day === 0) permanece cerrado

            setIsOpen(storeOpen);
            setCurrentTime(venezuelaTime);
        };

    
>>>>>>> Stashed changes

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