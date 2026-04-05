import './itemCart.css'
import { MdDelete } from "react-icons/md";
import { TbReload } from "react-icons/tb";
import { BASE_URL } from '../../../endpoint/api';
const ItemCart = ({item}) => {
  return (
    <tr className='row-item'>
        <td className='cell-flex'>
            <div className="container-img_item">
                <img src={`${BASE_URL}${item.producto.image_producto}`} alt="" />
            </div>
            <div className='container-info_item'>
                <h5>{item.producto.nombre_producto}</h5>
                <span>{item.producto.precio_formateado}</span>
            </div>
        </td>
        <td className='cell-quantity'><input type="number" min={1} className='input-value' value={item.cantidad}/></td>  
        <td className='cell-action'>
            <button className='option-action update'><TbReload/> </button>
            <button className='option-action delete'><MdDelete/></button>
        </td>
        <td className='cell-total'>${item.total}</td>
        
    </tr>
  )
}

export default ItemCart