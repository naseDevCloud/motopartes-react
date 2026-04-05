import { MdSecurity } from "react-icons/md";
import { TbTruckDelivery } from "react-icons/tb";
const SummaryBox = ({cartTotal, bcv}) => {

    const totalBcv = (cartTotal * bcv).toFixed(2)

    

  return (
    <div className='summary-box'>
        
        <div className='content-summary'>
            <h3>Resumen del pedido:</h3>

            
            <div className='row-info_summary'>
                <p>Subtotal:</p> <span>$ {cartTotal}</span>
            </div>
            
            <div className='row-info_summary'>
                <p>Tasa BCV:</p><span>Bs. {bcv}</span>
            </div>
            
            <div className='row-info_summary'>
                <p>Total:</p><span>Bs. {totalBcv}</span>
            </div>
            <button type="submit" className='button-check'>Chequear datos</button>

        </div>
        <hr />
        <div className="info-summary">

            <div className="container-info_user">
                <TbTruckDelivery /><p><span className="sangria litle">E</span>l precio del envío variará según la zona.</p>
            </div>
            <div className="container-info_user">
                <MdSecurity/><p><span className="sangria litle">T</span>oda información personal suministrada a la página se manejara de manera confidencial.</p>
            </div>

        </div>
    </div>
  )
}

export default SummaryBox