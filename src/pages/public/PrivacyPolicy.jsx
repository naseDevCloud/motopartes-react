import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/pages/privacyPolicy.css';

const PrivacyPolicy = () => {




  return (
    <section className="section-policy">
      <div className="container-policy">
        <header className="policy-header">
          <h1>Políticas de Privacidad, Cookies y Términos de Uso</h1>
          <p className="policy-update">Última actualización: 31 de agosto de 2026</p>
        </header>

        {/* ===== ÍNDICE ===== */}
        <nav className="policy-index">
          <h3>Contenido</h3>
          <ul>
            <li><a href="#privacidad">1. Política de Privacidad</a></li>
            <li><a href="#cookies">2. Política de Cookies</a></li>
            <li><a href="#terminos">3. Términos y Condiciones</a></li>
            <li><a href="#propiedad">4. Propiedad Intelectual</a></li>
            <li><a href="#datos">5. Protección de Datos</a></li>
            <li><a href="#contacto">6. Contacto</a></li>
          </ul>
        </nav>

        {/* ===== 1. POLÍTICA DE PRIVACIDAD ===== */}
        <section id="privacidad" className="policy-section">
          <h2>1. Política de Privacidad</h2>
          
          <h3>1.1 Introducción</h3>
          <p>
            En <strong>Motopartes Probiker VE</strong>, respetamos su privacidad y nos comprometemos a proteger 
            los datos personales que usted nos proporciona. Esta política explica cómo recopilamos, utilizamos, 
            almacenamos y protegemos su información personal cuando utiliza nuestra plataforma.
          </p>

          <h3>1.2 Información que Recopilamos</h3>
          <p>Al utilizar nuestros servicios, podemos recopilar la siguiente información:</p>
          <ul>
            <li><strong>Datos de identificación:</strong> Nombre completo, cédula de identidad o RIF.</li>
            <li><strong>Datos de contacto:</strong> Número de teléfono y dirección de correo electrónico (si aplica).</li>
            <li><strong>Datos de transacción:</strong> Productos cotizados, montos, métodos de pago y envío seleccionados.</li>
            <li><strong>Datos técnicos:</strong> Dirección IP, tipo de navegador, dispositivo utilizado, páginas visitadas.</li>
          </ul>

          <h3>1.3 Uso de la Información</h3>
          <p>La información recopilada se utiliza exclusivamente para:</p>
          <ul>
            <li>Procesar cotizaciones y pedidos solicitados.</li>
            <li>Enviar confirmaciones de cotización vía WhatsApp.</li>
            <li>Mejorar la experiencia de usuario en nuestra plataforma.</li>
            <li>Proporcionar soporte técnico y atención al cliente.</li>
            <li>Cumplir con obligaciones legales aplicables.</li>
          </ul>

          <h3>1.4 No Compartimos su Información</h3>
          <p>
            <strong>Motopartes Probiker VE</strong> no vende, alquila ni comparte su información personal 
            con terceros, excepto en los siguientes casos:
          </p>
          <ul>
            <li>Cuando sea requerido por ley o por orden judicial.</li>
            <li>Para prevenir fraudes o proteger la seguridad de la plataforma.</li>
            <li>Con proveedores de servicios que nos ayudan a operar (ej: servicios de mensajería WhatsApp).</li>
          </ul>
        </section>

        {/* ===== 2. POLÍTICA DE COOKIES ===== */}
        <section id="cookies" className="policy-section">
          <h2>2. Política de Cookies</h2>
          
          <h3>2.1 ¿Qué son las Cookies?</h3>
          <p>
            Las cookies son pequeños archivos de texto que se almacenan en su dispositivo cuando visita 
            un sitio web. Estas permiten que el sitio recuerde sus preferencias y mejore su experiencia de navegación.
          </p>

          <h3>2.2 Tipos de Cookies que Utilizamos</h3>
          <ul>
            <li>
              <strong>Cookies Esenciales:</strong> Necesarias para el funcionamiento básico del sitio, 
              como mantener su carrito de compras activo.
            </li>
            <li>
              <strong>Cookies de Preferencias:</strong> Recuerdan sus elecciones, como el tema oscuro/claro.
            </li>
            <li>
              <strong>Cookies de Análisis:</strong> Nos ayudan a entender cómo los usuarios interactúan 
              con la plataforma para mejorarla.
            </li>
          </ul>

          <h3>2.3 Gestión de Cookies</h3>
          <p>
            Usted puede controlar y administrar las cookies desde la configuración de su navegador. 
            Sin embargo, deshabilitar las cookies esenciales puede afectar el funcionamiento de la plataforma.
          </p>
        </section>

        {/* ===== 3. TÉRMINOS Y CONDICIONES ===== */}
        <section id="terminos" className="policy-section">
          <h2>3. Términos y Condiciones</h2>
          
          <h3>3.1 Aceptación de los Términos</h3>
          <p>
            Al acceder y utilizar <strong>Motopartes Probiker VE</strong>, usted acepta quedar vinculado 
            por estos Términos y Condiciones. Si no está de acuerdo con alguna parte, le recomendamos 
            no utilizar nuestra plataforma.
          </p>

          <h3>3.2 Uso del Servicio</h3>
          <p>
            Nuestra plataforma es un sistema de cotización de repuestos para motocicletas. 
            Las cotizaciones generadas a través de nuestra plataforma son propuestas de compra 
            y no constituyen una venta confirmada hasta que la tienda lo valide.
          </p>

          <h3>3.3 Responsabilidad del Usuario</h3>
          <ul>
            <li>Proporcionar información veraz y actualizada al momento de cotizar.</li>
            <li>No utilizar la plataforma para fines fraudulentos o ilegales.</li>
            <li>No intentar acceder a áreas restringidas de la plataforma.</li>
            <li>Mantener la confidencialidad de sus datos de acceso (si aplica).</li>
          </ul>

          <h3>3.4 Limitación de Responsabilidad</h3>
          <p>
            <strong>Motopartes Probiker VE</strong> no será responsable por daños directos, indirectos, 
            incidentales o consecuentes que resulten del uso o la imposibilidad de uso de la plataforma. 
            Los precios y disponibilidad de productos están sujetos a cambio sin previo aviso.
          </p>
        </section>

        {/* ===== 4. PROPIEDAD INTELECTUAL ===== */}
        <section id="propiedad" className="policy-section">
          <h2>4. Propiedad Intelectual y Derechos de Autor</h2>
          
          <h3>4.1 Contenido de la Plataforma</h3>
          <p>
            Todo el contenido de esta plataforma, incluyendo textos, imágenes, logotipos, gráficos, 
            diseño y código fuente, está protegido por las leyes de propiedad intelectual y derechos 
            de autor de la República Bolivariana de Venezuela y tratados internacionales.
          </p>

          <h3>4.2 Licencia de Uso Limitada</h3>
          <p>
            Se otorga una licencia limitada, no exclusiva y revocable para acceder y utilizar la plataforma 
            con fines personales y de consulta. No está permitido:
          </p>
          <ul>
            <li>Copiar, reproducir o distribuir el contenido sin autorización.</li>
            <li>Modificar o crear obras derivadas del código fuente.</li>
            <li>Utilizar los logotipos o marcas sin permiso expreso.</li>
          </ul>

          <h3>4.3 Desarrollo y Tecnología</h3>
          <p>
            Esta aplicación fue desarrollada con tecnologías de código abierto y propietarias. 
            El código fuente es propiedad de <strong>NaseDevCloud</strong> y está protegido 
            por derechos de autor. Se prohíbe la reproducción, modificación o redistribución 
            sin autorización escrita.
          </p>
        </section>

        {/* ===== 5. PROTECCIÓN DE DATOS ===== */}
        <section id="datos" className="policy-section">
          <h2>5. Protección de Datos</h2>
          
          <h3>5.1 Seguridad de la Información</h3>
          <p>
            Implementamos medidas de seguridad técnicas y organizativas para proteger sus datos 
            personales contra acceso no autorizado, alteración, divulgación o destrucción.
          </p>

          <h3>5.2 Retención de Datos</h3>
          <p>
            Los datos de cotizaciones se conservan únicamente durante el tiempo necesario para 
            procesar la solicitud y cumplir con obligaciones legales.
          </p>

          <h3>5.3 Sus Derechos</h3>
          <p>Usted tiene derecho a:</p>
          <ul>
            <li>Acceder a sus datos personales.</li>
            <li>Solicitar la corrección de datos inexactos.</li>
            <li>Solicitar la eliminación de sus datos.</li>
            <li>Retirar el consentimiento en cualquier momento.</li>
          </ul>
        </section>

        {/* ===== 6. CONTACTO ===== */}
        <section id="contacto" className="policy-section">
          <h2>6. Contacto</h2>
          <p>
            Si tiene preguntas sobre estas políticas, puede contactarnos a través de:
          </p>
          <ul>
            <li><strong>WhatsApp:</strong> +58 412-553-6602</li>
            <li><strong>Correo:</strong> soporte@motopartesprobiker.com</li>
            <li><strong>Dirección:</strong> Venezuela</li>
          </ul>
        </section>

        <footer className="policy-footer">
          <p>© 2026 Motopartes Probiker VE - Todos los derechos reservados.</p>
          <Link to="/" className="btn-volver">Volver al Inicio</Link>
        </footer>
      </div>

      
    </section>
  );
};

export default PrivacyPolicy;