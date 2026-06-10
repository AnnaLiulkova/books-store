import React, { useContext } from 'react'
import { ShopContext } from '../../context/ShopContext'
import { FaSquarePlus, FaUsers, FaTags, FaPenNib } from "react-icons/fa6"
import { FaListAlt } from "react-icons/fa"
import { MdFactCheck } from "react-icons/md"
import { BiLogOut } from "react-icons/bi"
import { Link, NavLink, Outlet } from 'react-router-dom'

const Sidebar = () => {
  const { navigate, setIsAdmin } = useContext(ShopContext);

const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
    navigate('/');
};

  const navItems = [
    {path: "/admin", label: "Add Book", icon: <FaSquarePlus />},
    {path: "/admin/list", label: "Books List", icon: <FaListAlt />},
    {path: "/admin/orders", label: "Orders", icon: <MdFactCheck />},
    {path: "/admin/authors", label: "Authors", icon: <FaPenNib />},    
    {path: "/admin/users", label: "Users", icon: <FaUsers />},  
  ]

  return (
    <div className='mx-auto max-w-360 flex flex-col sm:flex-row'>
      {/* SIDEBAR */}
      <div className='max-sm:flexCenter max-sm:pb-3 bg-primary pb-3 m-2 sm:min-w-[20%] sm:min-h-[97vh] rounded-xl'>
        <div className='flex flex-col gap-y-6 max-sm:items-center sm:flex-col pt-4 sm:pt-14'>
          {/* LOGO */}
          <Link to={'/admin'} className='bold-20 md:bold-24 uppercase font-paci lg:pl-[15%]'>
            BookS<span className=' text-secondary bold-28'>.</span>
          </Link>
          <div className='flex sm:flex-col sm:gap-x-5 gap-y-2 sm:pt-10'>
            {navItems.map((link)=>(
              <NavLink 
                key={link.label} 
                to={link.path} 
                end={link.path === "/admin"} 
                className={({ isActive }) =>
                  isActive
                  ? "flexStart gap-x-2 p-4 lg:pl-12 medium-15 cursor-pointer h-12 text-secondary bg-white max-sm:border-b-4 sm:border-r-4 border-secondary"
                  : "flexStart gap-x-2 lg:pl-12 p-4 medium-15 cursor-pointer h-12 rounded-xl text-gray-600 hover:bg-gray-100"
                } 
              >
                 {link.icon}
                 <div className="hidden sm:flex">{link.label}</div>
              </NavLink>
            ))}
            
            <div className="max-sm:ml-5 sm:mt-24">
              <button onClick={handleLogout} className="flexStart gap-x-2 lg:pl-12 p-5 medium-15 cursor-pointer h-10 rounded-xl text-red-500 hover:bg-red-50 w-full transition-all">
                <BiLogOut className="text-lg"/>
                <div className="hidden sm:flex">Logout</div>
              </button>
            </div>
          </div>
        </div>
      </div>
      <Outlet/>
    </div>
  )
}

export default Sidebar