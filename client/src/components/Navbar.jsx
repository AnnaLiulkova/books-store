import React from 'react';
import { NavLink } from 'react-router-dom';
import { TbHome, TbFlame, TbUsers } from "react-icons/tb";
import { IoLibraryOutline, IoPricetagOutline } from "react-icons/io5";

const Navbar = ({ containerStyles, setMenuOpened }) => {
  const navItems = [
    { to: "/", label: "Головна", icon: <TbHome /> },
    { to: "/shop", label: "Каталог", icon: <IoLibraryOutline /> },
    { to: "/authors", label: "Автори", icon: <TbUsers /> },
    { to: "/bestsellers", label: "Хіти продажу", icon: <TbFlame /> }, 
    { to: "/offers", label: "Акції", icon: <IoPricetagOutline /> },
  ];

  return (
    <nav className={containerStyles}> 
      {navItems.map(({ to, label, icon }) => (
        <div key={label}>
          <NavLink 
            onClick={() => setMenuOpened(false)} 
            to={to} 
            className={({ isActive }) => 
              `${isActive ? "bg-white ring-1 ring-slate-900/10 text-secondary font-bold" : "text-gray-600 hover:text-secondary"} 
               flex items-center justify-center gap-x-2 px-4 py-2 rounded-full transition-all`
            }
          >
            <span className='text-xl'>{icon}</span>
            <span className='text-[15px] font-medium whitespace-nowrap'>{label}</span>
          </NavLink>
        </div>
      ))}
    </nav>
  );
};

export default Navbar;