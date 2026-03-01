import './containerProducts.css';
import ItemProduct from './ItemProduct';
import { IoMdOptions } from "react-icons/io";
import { useEffect,useState } from 'react';


const ContainerProducts = ({products}) => {



  return (
    <>
      <div className="container-filter_product">
        <div className="filter-product_pc">
          
        </div>
        <div className="filter-product_mobile">
          <input type="checkbox" name="filter-check" id="filter-check" className='filter-check'/>
          <label htmlFor="filter-check" className='label-check_filter'><IoMdOptions/> Filtrar Productos</label>
          <div className='content-filter_category'>

          </div>
        </div>
      </div>
      <div className="container-all_product">

        {products && products.map(product=>(
          <ItemProduct key={product.id} product={product}/>
        ))}

          
          
          

      </div>
    </>
  )
}

export default ContainerProducts