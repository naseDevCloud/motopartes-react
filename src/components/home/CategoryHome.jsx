import { useNavigate } from 'react-router-dom';
import { GiCartwheel, GiFullMotorcycleHelmet } from "react-icons/gi";
import { MdElectricBolt } from "react-icons/md";
import { FaMotorcycle } from "react-icons/fa";
import '../../styles/home/categoryHome.css';

const CategoryHome = () => {
  const navigate = useNavigate();

  const categories = [
    { id: 1, name: 'Motor', icon: <FaMotorcycle />, nombre_bd: 'Motor' },
    { id: 6, name: 'Sistema Eléctrico', icon: <MdElectricBolt />, nombre_bd: 'Sistema Electrico' },
    { id: 8, name: 'Cauchos', icon: <GiCartwheel />, nombre_bd: 'Cauchos & Rines' },
    { id: 9, name: 'Vestimenta', icon: <GiFullMotorcycleHelmet />, nombre_bd: 'Vestimienta' },
  ];

  const handleCategoryClick = (categoryId, categoryName) => {
    const searchParams = new URLSearchParams();
    searchParams.set('categoria', categoryId.toString());
    searchParams.set('categoria_nombre', categoryName);
    navigate(`/tienda/todos-los-productos/?${searchParams.toString()}`);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
  };

  const handleViewAllCategories = () => {
    navigate('/tienda/todos-los-productos/');
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
  };

  return (
    <section className="category_home-submenu">
      <header className="category-title">
        <div>
          <span className="category-eyebrow">Explora</span>
          <h3>Categorías</h3>
        </div>
        <button onClick={handleViewAllCategories} className="category-link">
          Ver todas las categorías <span aria-hidden="true">→</span>
        </button>
      </header>

      <div className="carrete_category">
        {categories.map((category) => (
          <button
            key={category.id}
            className="item_category"
            onClick={() => handleCategoryClick(category.id, category.name)}
            type="button"
          >
            <span className="item_icon">{category.icon}</span>
            <span className="item_name">{category.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CategoryHome;