import { PuffLoader } from "react-spinners";
import '../../styles/ui/spinner.css'

const Spinner = ({loading}) => {

    const override = {
  display: "block",
  margin: "0 auto",
  borderColor: "#a5a5a5",
    };
  return (

    <>
      <div className="container-spinner">

        <PuffLoader
        
        loading={loading}
        cssOverride={override}
        size={200}
        aria-label="Loading Spinner"
        data-testid="loader"
      />

      </div>
      
    </>
  )
}

export default Spinner