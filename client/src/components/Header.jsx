import React, { useContext, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { FaBars, FaBarsStaggered } from "react-icons/fa6";
import { FaSearch } from "react-icons/fa";
import { RiUserLine } from "react-icons/ri";
import { ShopContext } from '../context/ShopContext';

const Header = () => {
  const {
    navigate,
    user,
    logout,
    searchQuery,
    setSearchQuery,
    getCartCount,
    setShowUserLogin
  } = useContext(ShopContext);

  const [menuOpened, setMenuOpened] = React.useState(false);

  const isShopPage = useLocation().pathname.startsWith('/shop');

  const toggleMenu = () => {
    setMenuOpened(prev => !prev);
  };

  useEffect(() => {
    if (searchQuery.length > 0 && !isShopPage) {
      navigate('/shop');
    }
  }, [searchQuery, isShopPage, navigate]);

  return (
    <header className="fixed top-0 left-0 right-0 w-full bg-white z-[100] shadow-sm">
      <div className="max-padd-container flex items-center justify-between py-3 gap-6">
        
        {/* LOGO */}
        <div className="flex-shrink-0">
          <Link to="/" className="bold-22 xl:bold-28 flex items-center gap-2">
            <img
              src="/assets/logo.png"
              alt="logo"
              className="hidden sm:block h-10"
            />
            <span>BookS</span>
          </Link>
        </div>

        {/* NAVBAR */}
        <div className="hidden lg:flex flex-1 justify-center mx-4">
          <Navbar
            setMenuOpened={setMenuOpened}
            containerStyles="flex gap-x-4 xl:gap-x-6 medium-15 ring-1 ring-slate-900/15 rounded-full px-3 py-1 bg-primary"
          />
        </div>

        {/* MOBILE MENU */}
        <div className="lg:hidden text-xl cursor-pointer">
          {menuOpened ? (
            <FaBarsStaggered onClick={toggleMenu} />
          ) : (
            <FaBars onClick={toggleMenu} />
          )}

          {menuOpened && (
            <Navbar
              setMenuOpened={setMenuOpened}
              containerStyles="flex flex-col gap-y-6 fixed top-16 right-6 bg-white rounded-xl shadow-lg p-5 w-56 z-50"
            />
          )}
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center gap-x-4 xl:gap-x-6 flex-shrink-0">

          {/* SEARCH */}
          <div className="hidden xl:flex items-center bg-white rounded-full ring-1 ring-slate-300 overflow-hidden w-72">
            <input
              type="text"
              placeholder="Пошук..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  searchQuery.trim() !== '' &&
                  !isShopPage
                ) {
                  navigate('/shop');
                }
              }}
              className="w-full px-4 py-2 outline-none text-sm"
            />

            <button
              onClick={() => {
                if (searchQuery.trim() !== '') {
                  navigate('/shop');
                }
              }}
              className="px-4"
            >
              <FaSearch />
            </button>
          </div>

          {/* CART */}
          <Link to="/cart" className="relative">
            <div className="font-semibold text-lg">
              Кошик
            </div>

            {getCartCount() > 0 && (
              <span className="absolute -top-3 -right-3 w-5 h-5 rounded-full bg-secondary text-white text-xs flex items-center justify-center font-semibold">
                {getCartCount()}
              </span>
            )}
          </Link>

          {/* USER */}
          <div className="group relative">
            {user ? (
              <div className="cursor-pointer">
                <img
                  src="/assets/user.png"
                  alt="user"
                  width={46}
                  height={46}
                  className="rounded-full"
                />
              </div>
            ) : (
              <button
                onClick={() => setShowUserLogin(true)}
                className="btn-light flex items-center gap-2"
              >
                Вхід
                <RiUserLine className="text-xl" />
              </button>
            )}

            {user && (
              <ul className="hidden group-hover:flex flex-col absolute top-11 right-0 bg-white shadow-lg rounded-lg w-40 overflow-hidden z-50">
                <li
                  onClick={() => navigate('/my-orders')}
                  className="px-4 py-3 hover:bg-slate-100 cursor-pointer"
                >
                  Замовлення
                </li>

                <li
                  onClick={logout}
                  className="px-4 py-3 hover:bg-slate-100 text-red-500 cursor-pointer"
                >
                  Вийти
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;