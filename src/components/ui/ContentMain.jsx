
import '../../styles/ui/contentMain.css'

const ContentMain = ({children}) => {
  return (
    <div className="main-content_index">
        <div className='content-primary' >
            {children}
        </div>

    </div>
  )
}

export default ContentMain