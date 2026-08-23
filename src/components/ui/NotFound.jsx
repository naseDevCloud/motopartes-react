import { Link } from "react-router-dom"
import '../../styles/ui/notfound.css'

const NotFound = () => {
  return (
    <div className="content-notfound">
        <div className="bg-message_notfound">
            <h2 className="title-notfound">NotFound 404</h2>
            <p className="text-notfound">La pagina que busca no existe.</p>
            <button type="submit" className="boton-notfound"><Link to='/'>Volver al Inicio</Link></button>
        </div>
    </div>
  )
}

export default NotFound