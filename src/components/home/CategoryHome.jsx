import { GiCartwheel } from "react-icons/gi";
import { MdElectricBolt } from "react-icons/md";
import { GiFullMotorcycleHelmet } from "react-icons/gi";
import { FaMotorcycle } from "react-icons/fa";
import './categoryHome.css'
const CategoryHome = () => {
  return (
    <div className='category_home-submenu'>
        <div className="category-title">
          <h3>Categorías</h3>
          <h5><span className='text_rojo'>Ver todas las categorías</span></h5>
        </div>
        
        <div className='carrete_category'>
            <div className="item_category">
              <FaMotorcycle/>
              <br />
              Motor
            </div>
            <div className="item_category">
              <MdElectricBolt />
              <br />
              Sistema Electrico
            </div>
            <div className="item_category">
              <GiCartwheel />
              <br />
              Cauchos
            </div>
            <div className="item_category">
              <GiFullMotorcycleHelmet />
              <br />
              Vestimienta
            </div>
        </div>

    </div>
  )
}

export default CategoryHome