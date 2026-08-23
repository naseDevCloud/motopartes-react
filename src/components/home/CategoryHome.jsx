import { useNavigate } from 'react-router-dom';
import { GiCartwheel } from "react-icons/gi";
import { MdElectricBolt } from "react-icons/md";
import { GiFullMotorcycleHelmet } from "react-icons/gi";
import { FaMotorcycle } from "react-icons/fa";
import '../../styles/home/categoryHome.css';

const CategoryHome = () => {
  const navigate = useNavigate();

  // Definición correcta de categorías con IDs numéricos (como en tu BD)
  const categories = [
    {
      id: 1,  // Este ID debe coincidir con el ID en tu base de datos
      name: 'Motor',
      icon: <FaMotorcycle />,
      nombre_bd: 'Motor' // Nombre exacto en la BD
    },
    {
      id: 6,
      name: 'Sistema Electrico',
      icon: <MdElectricBolt />,
      nombre_bd: 'Sistema Electrico'
    },
    {
      id: 8,
      name: 'Cauchos',
      icon: <GiCartwheel />,
      nombre_bd: 'Cauchos & Rines'
    },
    {
      id: 9,
      name: 'Vestimienta',
      icon: <GiFullMotorcycleHelmet />,
      nombre_bd: 'Vestimienta'
    }
  ];

  const handleCategoryClick = (categoryId, categoryName) => {
    // IMPORTANTE: Usamos el ID numérico, no el nombre
    const searchParams = new URLSearchParams();
    searchParams.set('categoria', categoryId.toString());
    searchParams.set('categoria_nombre', categoryName);
    
    // Redirigir a productos
    navigate(`/tienda/todos-los-productos/?${searchParams.toString()}`);
    
    // Pequeño delay para asegurar la navegación
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const handleViewAllCategories = () => {
    navigate('/tienda/todos-los-productos/');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className='category_home-submenu'>
      <div className="category-title">
        <h3>Categorías</h3>
        <h5 onClick={handleViewAllCategories} style={{ cursor: 'pointer' }}>
          <span className='text_rojo'>Ver todas las categorías</span>
        </h5>
      </div>
      
      <div className='carrete_category'>
        {categories.map((category) => (
          <div 
            key={category.id}
            className="item_category"
            onClick={() => handleCategoryClick(category.id, category.name)}
            style={{ cursor: 'pointer' }}
          >
            {category.icon}
            <br />
            {category.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryHome;