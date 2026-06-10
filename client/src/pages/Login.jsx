import React, { useContext, useState, useEffect } from 'react';
import { ShopContext } from '../context/ShopContext';

const Login = () => {
  const { setShowUserLogin, loginUser, registerUser, user, showUserLogin } = useContext(ShopContext);
  const [currentState, setCurrentState] = useState("Вхід");
  
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: ""
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (user) {
        setShowUserLogin(false);
    }
  }, [user, setShowUserLogin]);

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
    }
    setServerError("");
  }

  const validateForm = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        newErrors.email = "Введіть коректний email";
    }

    if (currentState === "Реєстрація") {
        const passwordRegex = /^(?=.*[a-zA-Zа-яА-ЯіІїЇєЄґҐ])(?=.*\d).{6,}$/;
        if (!passwordRegex.test(data.password)) {
            newErrors.password = "Пароль має містити мінімум 6 символів (обов'язково літери та цифри)";
        }

        const nameRegex = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ']{2,30}$/;
        if (!nameRegex.test(data.firstName)) {
            newErrors.firstName = "Ім'я повинно містити лише літери (мінімум 2)";
        }
        if (!nameRegex.test(data.lastName)) {
            newErrors.lastName = "Прізвище повинно містити лише літери (мінімум 2)";
        }

        const phoneRegex = /^(?:\+38)?(0\d{9})$/;
        if (!phoneRegex.test(data.phone)) {
            newErrors.phone = "Введіть коректний номер (напр. 0971234567)";
        }
    } else {
        if (!data.password || data.password.trim() === "") {
            newErrors.password = "Введіть пароль";
        }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }
  
  const onLogin = async (event) => {
    event.preventDefault();
    setServerError("");
    
    if (!validateForm()) return;

    try {
        if (currentState === "Вхід") {
            await loginUser(data.email, data.password);
        } else {
            await registerUser(data.firstName, data.lastName, data.phone, data.email, data.password);
        }
    } catch (error) {
        const errorMsg = error.response?.data?.message || error.message;
        
        if (error.response?.status === 409 || errorMsg.toLowerCase().includes('exist')) {
            setServerError("Користувач з таким email вже існує.");
        } else if (error.response?.status === 401 || error.response?.status === 404) {
            setServerError("Невірний email або пароль.");
        } else {
            setServerError("Сталася помилка на сервері. Спробуйте пізніше.");
        }
    }
  }

  if (!showUserLogin) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm'>
      <div onClick={(e) => e.stopPropagation()} className='bg-white p-8 rounded-xl shadow-2xl w-[90%] sm:w-[400px] relative'>
        
        <div className='flex justify-between items-center mb-6'>
            <h2 className='text-2xl font-bold text-gray-800'>{currentState}</h2>
            <button onClick={() => setShowUserLogin(false)} className='text-gray-400 hover:text-gray-600 text-2xl'>&times;</button>
        </div>
        
        {serverError && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm text-center">
                {serverError}
            </div>
        )}
        
        <form onSubmit={onLogin} autoComplete="off" className='flex flex-col gap-4'>
            {currentState === "Реєстрація" && (
                <>
                    <div className='space-y-1'>
                        <input name='firstName' onChange={onChangeHandler} value={data.firstName} type="text" placeholder="Ім'я" autoComplete="off" className={`w-full border ${errors.firstName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 outline-none`} />
                        {errors.firstName && <p className='text-xs text-red-500'>{errors.firstName}</p>}
                    </div>

                    <div className='space-y-1'>
                        <input name='lastName' onChange={onChangeHandler} value={data.lastName} type="text" placeholder='Прізвище' autoComplete="off" className={`w-full border ${errors.lastName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 outline-none`} />
                        {errors.lastName && <p className='text-xs text-red-500'>{errors.lastName}</p>}
                    </div>

                    <div className='space-y-1'>
                        <input name='phone' onChange={onChangeHandler} value={data.phone} type="tel" placeholder='Телефон (097...)' autoComplete="off" className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 outline-none`} />
                        {errors.phone && <p className='text-xs text-red-500'>{errors.phone}</p>}
                    </div>
                </>
            )}
            
            <div className='space-y-1'>
                <input 
                    name='email' 
                    onChange={onChangeHandler} 
                    value={data.email} 
                    type="email" 
                    placeholder='Email (name@example.com)' 
                    autoComplete="none" 
                    className={`w-full border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 outline-none`} 
                />
                {errors.email && <p className='text-xs text-red-500'>{errors.email}</p>}
            </div>

            <div className='space-y-1'>
                <input 
                    name='password' 
                    onChange={onChangeHandler} 
                    value={data.password} 
                    type="password" 
                    placeholder='Пароль' 
                    autoComplete="new-password" 
                    className={`w-full border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 outline-none`} 
                />
                {errors.password && <p className='text-xs text-red-500'>{errors.password}</p>}
            </div>

            <button type='submit' className='bg-secondary text-white font-semibold py-2.5 rounded-lg mt-2 hover:opacity-90'>
                {currentState === "Реєстрація" ? "Створити акаунт" : "Увійти"}
            </button>

            <div className='text-center text-sm text-gray-600 mt-2'>
                {currentState === "Вхід"
                    ? <p>Немає акаунту? <span onClick={() => {setCurrentState("Реєстрація"); setErrors({}); setServerError("");}} className='text-secondary cursor-pointer font-bold hover:underline'>Зареєструватися</span></p>
                    : <p>Вже є акаунт? <span onClick={() => {setCurrentState("Вхід"); setErrors({}); setServerError("");}} className='text-secondary cursor-pointer font-bold hover:underline'>Увійти</span></p>
                }
            </div>
        </form>
      </div>
    </div>
  )
}

export default Login;