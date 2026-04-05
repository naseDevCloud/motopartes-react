import { useState, useEffect } from "react";
import api from "../../endpoint/api";
const useCartData= ()=>{

  const cart_code = localStorage.getItem('cart_code');
  const [cartItem, setCartItem] = useState([]);
  const [cartTotal, setCartTotal] = useState(0.00)
  //let tax = 4;
  const [loading, setLoading]= useState(false);


  useEffect(()=>{
    setLoading(true)

    api.get(`tienda/get_cart?cart_code=${cart_code}`)
    .then(res=>{
      console.log(res.data)
      setLoading(false)
      setCartItem(res.data.items);
      setCartTotal(res.data.sum_total)
    })
    .catch(err=>{
      setLoading(false)
      console.log(err.message)
    })
  },[cart_code])

  return {cartItem, setCartItem, cartTotal, setCartTotal, loading}

};

export default useCartData;