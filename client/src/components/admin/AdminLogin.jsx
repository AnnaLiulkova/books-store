import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../../context/ShopContext";
import axios from "axios";

const AdminLogin = () => {
  const { isAdmin, setIsAdmin, navigate } = useContext(ShopContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [errorMessage, setErrorMessage] = useState("");

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    try {
      const response = await axios.post("http://localhost:5000/api/user/admin-login", {
        email,
        password
      });

      if (response.data.success) {
        localStorage.setItem("adminToken", response.data.token); 
        setIsAdmin(true); 
      } else {
        setErrorMessage(response.data.message);
      }
    } catch (error) {
      console.error("Помилка входу:", error);
      setErrorMessage("Помилка з'єднання з сервером.");
    }
  };

  useEffect(() => {
    if (isAdmin) {
      navigate("/admin");
    }
  }, [isAdmin]);

  return !isAdmin && (
    <div className='fixed top-0 bottom-0 left-0 right-0 z-40 flex items-center text-sm text-gray-600'>
      <form onSubmit={onSubmitHandler} className='flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-88 rounded-lg shadow-xl border border-gray-200 bg-white'>
        <h3 className='bold-28 mx-auto mb-3'>
          <span className='text-secondary capitalize'>Admin </span>
          <span className='capitalize'> Login</span>
        </h3>

        {errorMessage && (
          <div className="w-full text-red-500 text-center font-medium bg-red-100 p-2 rounded">
            {errorMessage}
          </div>
        )}

        <div className='w-full'>
          <p className='medium-14'>Email</p>
          <input 
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder='Type here...'
            className='border border-gray-200 rounded w-full p-2 mt-1 outline-black/80'
            required
          />
        </div>

        <div className='w-full'>
          <p className='medium-14'>Password</p>
          <input 
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder='Type here...'
            className='border border-gray-200 rounded w-full p-2 mt-1 outline-black/80'
            required
          />
        </div>
        <button type="submit" className='btn-secondary w-full rounded py-2.5! mt-3 bg-black text-white hover:bg-gray-800 transition'>
          Login
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;