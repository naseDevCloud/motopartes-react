import './endPage.css'
import { TbTruckDelivery } from "react-icons/tb";
import { MdOutlineSecurity } from "react-icons/md";
import { IoMdSpeedometer } from "react-icons/io";

const EndPage = () => {
  return (
    <div className='endpage-home'>
        <hr />
        <div className='container-details_info'>
            <div className="details-info">
                <MdOutlineSecurity/>
               
                <div className='text_detail-info'>
                    
                    <h5>Cotización y consulta de productos 100% online.</h5>
                    <p>Lorem ipsumeatae autem quos dolores placeat unde reiciendis inventore.</p> 
                </div>
                
            </div>
            <div className="details-info">
                 <TbTruckDelivery/>
                <div className='text_detail-info'>
                    <h5>Entregas Nacionales y en la Capital.</h5>
                    <p>Lorem ipsumeatae autem quos dolores placeat unde reiciendis inventore.</p> 
                </div>
            </div>
            <div className="details-info">
                <IoMdSpeedometer/>
                <div className='text_detail-info'>
                    <h5>Venta de repuestos originales.</h5>
                    <p>Lorem ipsumeatae autem quos dolores placeat unde reiciendis inventore.</p> 
                </div>
                   
            </div>   
        </div>
    </div>
  )
}

export default EndPage