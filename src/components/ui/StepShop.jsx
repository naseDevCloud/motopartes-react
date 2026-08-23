import '../../styles/ui/stepShop.css'
const StepShop = ({paso}) => {
  return (
    <div className='step_container'>
        
        <div className={paso == 1?"circle-step primary": "circle-step"}>1</div>
        <div className='separador-step'><hr /></div>
        
        <div className={paso == 2?"circle-step primary": "circle-step"}>2</div>
        <div className='separador-step'><hr /></div>
        <div className={paso == 3?"circle-step primary": "circle-step"}>3</div>
    </div>
  )
}

export default StepShop