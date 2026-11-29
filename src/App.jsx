import './App.css';
import { useState, useEffect } from 'react';
import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import ScrollToTop from './components/ui/ScrollToTop';
import MainLayout from './layouts/MainLayout';
import HomePage from './components/home/HomePage';
import AllProducts from './components/products/AllProducts';
import NotFound from './components/ui/NotFound';
import ProductPage from './components/product-detail/ProductPage';
import api from './services/api';
import CartPage from './components/cart/CartPage';
import Checkout from './components/checkout/Checkout';
import { CheckoutProvider } from './contexts/CheckoutContext';
import { AuthProvider } from './contexts/AuthContext';
import Resumen from './components/checkout/Resumen';
import AdminRoute from './components/admin/private-route/AdminRoute';
import ClientRoute from './components/auth/ClientRoute';
import LoginPage from './pages/admin/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ProfilePage from './pages/auth/ProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import StoreScheduleManager from './components/admin/StoreScheduleManager';
import CotizacionesPage from './pages/admin/CotizacionesPage';
import ProductosPage from './pages/admin/ProductosPage';
import ConfiguracionPage from './pages/admin/ConfiguracionPage';
import LpGarage from './pages/garage/LpGarage.jsx';
import PrivacyPolicy from './pages/public/PrivacyPolicy.jsx';
import CookieConsent from './components/ui/CookieConsent';
import HowToUse from './pages/public/HowToUse.jsx';
import FAQ from './pages/public/FAQ';


function App() {

  const [numCartItems, setNumCartItems] = useState(0);
  const cart_code = localStorage.getItem('cart_code');

    /*FUNCION DE ACTUALIZACION DE CONTADOR DE REACT*/
  const updateCartCount = ()=>{
      if(cart_code){
        api.get(`/get_cart_stat?cart_code=${cart_code}`)
        .then(res=>{
          console.log(res.data);
          setNumCartItems(res.data.num_of_items)
        })
        .catch(err=>{
          console.log(err.message);
        })
      }
    }
  
  useEffect(()=>{
    updateCartCount();
  },[cart_code])
  

  return (
    <>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <CheckoutProvider>
            <CookieConsent />
            <Routes>
              <Route path='/' element={<MainLayout numCartItems={numCartItems}/>}>
                <Route index element={<HomePage/>}/>
                <Route path="/admin/login" element={<LoginPage mode="admin" />} />
                {/* Autenticación de clientes */}
                <Route path="/login" element={<LoginPage mode="client" />} />
                <Route path="/registro" element={<RegisterPage />} />
                <Route path="/recuperar-password" element={<ForgotPasswordPage />} />
                <Route path="/mi-cuenta" element={
                  <ClientRoute>
                    <ProfilePage />
                  </ClientRoute>
                } />
                <Route path='/garage-probiker-VE/' element={<LpGarage/>}/>
              <Route path='tienda/'>
                  <Route path='todos-los-productos/' element={<AllProducts/>}/>
                  {/* O si tienes un layout especial */}
                  <Route path="/tienda/todos-los-productos/:filters?" element={<AllProducts />} />
                  <Route path='producto/:slug' element={<ProductPage setNumCartItems={setNumCartItems}/>}/>
              </Route>
                <Route path='carrito-compras/' element={<CartPage updateCartCount={updateCartCount}/>}></Route>
                <Route path='checkout-compras/' element={
                  <ClientRoute>
                    <Checkout/>
                  </ClientRoute>
                }></Route>
                <Route path="/checkout-compras/resumen" element={
                  <ClientRoute>
                    <Resumen setNumCartItems={setNumCartItems} />
                  </ClientRoute>
                } ></Route>

              <Route path='politicas-privacidad/' element={<PrivacyPolicy/>}/>
              <Route path='como-cotizar/' element={<HowToUse/>}/>
              <Route path="/preguntas-frecuentes" element={<FAQ />} />
              {/* Rutas protegidas del admin */}
              <Route path="/admin" element={<Navigate to="/admin/panel-admin-main/" replace />} />
              <Route path="/admin/panel-admin-main" element={
                  <AdminRoute>
                      <AdminDashboard />
                  </AdminRoute>
              } />
              <Route path="/admin/cotizaciones" element={
                  <AdminRoute>
                      <CotizacionesPage />
                  </AdminRoute>
              } />

              <Route path="/admin/horarios" element={
                <AdminRoute>
                    <StoreScheduleManager />
                </AdminRoute>
              } />

              <Route path="/admin/productos" element={
                  <AdminRoute>
                      <ProductosPage />
                  </AdminRoute>
              } />
              <Route path="/admin/configuracion" element={
                  <AdminRoute>
                      <ConfiguracionPage />
                  </AdminRoute>
              } />
              <Route path='*' element={<NotFound/>}></Route>

            </Route>
          </Routes>
          </CheckoutProvider>
        </BrowserRouter>
      </AuthProvider>
    </>
  )
}

export default App
