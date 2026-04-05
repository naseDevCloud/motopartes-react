import './cartPage.css'
import SummaryBox from './SummaryBox'
import StepShop from './StepShop'
import ItemCart from './ItemCart'
import useCartData from '../../hooks/useCartData'
import useVESPrice from '../../hooks/useVESPrice'

const CartPage = () => {

    const {cartItem, setCartItem, cartTotal, setCartTotal, loading} = useCartData();
    const {vesRate}=useVESPrice()

    console.log(cartItem)

    

  return (
    <section className='section-cart_shop'>
        
        <div className="content-cart_shop">

            


            <StepShop/>
            <div className='cart-box'>
                <div className="text_cart">
                    <h2 className="title-cart">Mi Carrito</h2>
                    
                    <span>Ver mas productos.</span>
                </div>
                
                <div className='content-box_cart'>

                    <table className='table-box_cart'>
                        <thead>
                            <tr className='description-row'>
                                <th>Productos Detallados</th>
                                <th>Cantidad</th>
                                <th><br /></th>
                                <th>Total</th>
                            </tr>
                        </thead>

                        <tbody>

                            {cartItem.map(item=>(
                                <ItemCart key={item.id} item={item}/>
                            ))}

                            
                        </tbody>
                        
                      

                        
                        
                        
                    </table>

                </div>
            </div>
            <SummaryBox cartTotal={cartTotal} bcv={vesRate}/>

        </div>
        

    </section>
  )
}

export default CartPage