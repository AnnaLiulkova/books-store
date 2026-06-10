import React, { useContext } from 'react';
import { Toaster } from 'react-hot-toast';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home'
import Shop from './pages/Shop'
import CategoryShop from './pages/CategoryShop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Header from './components/Header'
import Footer from './components/Footer'
import AddressForm from './pages/AddressForm';
import Orders from './pages/Orders';
import Login from './pages/Login'
import { ShopContext } from './context/ShopContext';
import Sidebar from './components/admin/Sidebar';
import AdminLogin from './components/admin/AdminLogin';
import ProductList from './pages/admin/ProductList';
import AddProduct from './pages/admin/AddProduct';
import AdminOrders from './pages/admin/Orders';
import EditProduct from './pages/admin/EditProduct';
import Offers from './pages/Offers';
import Bestsellers from './pages/Bestsellers';
import Authors from './pages/Authors';
import AuthorProfile from './pages/AuthorProfile';
import AdminAuthors from './pages/admin/Authors';
import AdminUsers from './pages/admin/Users';

const App = () => {
  const { showUserLogin, isAdmin } = useContext(ShopContext);
  const isAdminPath = useLocation().pathname.includes('admin');

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">
        {showUserLogin && <Login />}
        {!isAdminPath && <Header />}
        <Toaster position='bottom-right' />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/shop' element={<Shop />} />
          <Route path='/shop/:category' element={<CategoryShop />} />
          <Route path='/shop/:category/:id' element={<ProductDetails />} />
          <Route path='/cart' element={<Cart />} />
          <Route path='/address-form' element={<AddressForm />} />
          <Route path='/my-orders' element={<Orders />} />
          <Route path='/offers' element={<Offers />} />
          <Route path='/bestsellers' element={<Bestsellers />} />
          <Route path='/authors' element={<Authors />} />
          <Route path='/authors/:authorName' element={<AuthorProfile />} />
          <Route path='/admin' element={isAdmin ? <Sidebar /> : <AdminLogin />}>
            <Route index element={isAdmin ? <AddProduct /> : null} />
            <Route path='list' element={<ProductList />} />
            <Route path='orders' element={<AdminOrders />} />
            <Route path='edit/:id' element={<EditProduct />} />
            <Route path='authors' element={<AdminAuthors />} />
            <Route path='users' element={<AdminUsers />} />
          </Route>
        </Routes>
        {!isAdminPath && <Footer />}
      </main>
    </div>
  );
};

export default App;