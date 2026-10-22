import '../../styles/home/endPage.css'
import { TbTruckDelivery } from "react-icons/tb";
import { MdOutlineSecurity } from "react-icons/md";
import { IoMdSpeedometer } from "react-icons/io";

const EndPage = () => {
  const features = [
    {
      icon: <MdOutlineSecurity />,
      title: 'Compra 100% online',
      description: 'Cotiza y consulta productos sin salir de casa.',
    },
    {
      icon: <TbTruckDelivery />,
      title: 'Entregas nacionales',
      description: 'Envíos a toda la capital y el interior del país.',
    },
    {
      icon: <IoMdSpeedometer />,
      title: 'Repuestos originales',
      description: 'Calidad garantizada para el rendimiento de tu moto.',
    },
  ];

  return (
    <section className='endpage-home'>
      <div className="endpage-divider" aria-hidden="true" />
      <div className='container-details_info'>
        {features.map((f, i) => (
          <div key={i} className="details-info">
            <span className="details-icon">{f.icon}</span>
            <div className='text_detail-info'>
              <h5>{f.title}</h5>
              <p>{f.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default EndPage