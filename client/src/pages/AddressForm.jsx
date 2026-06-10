import React, { useContext, useEffect, useState } from 'react';
import Title from '../components/Title';
import { ShopContext } from '../context/ShopContext';
import { toast } from "react-hot-toast";

const AddressForm = () => {
  const { 
    navigate, 
    backendUrl, 
    token, 
    cartItems, 
    books, 
    getCartAmount, 
    delivery_charges, 
    setCartItems, 
    setShowUserLogin,
    user 
  } = useContext(ShopContext);
  
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "", address: ""
  });

  const [method, setMethod] = useState('cod');

  const cartSubtotal = getCartAmount();
  const currentShippingFee = cartSubtotal > 0 ? delivery_charges : 0;
  const totalAmount = cartSubtotal > 0 ? (cartSubtotal + delivery_charges) : 0;

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || user.firstName || "",
        lastName: user.last_name || user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.delivery_address || user.address || ""
      });
    }
  }, [user]);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData(data => ({ ...data, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    if (!token) {
        toast.error("Будь ласка, авторизуйтесь перед оформленням замовлення!");
        setShowUserLogin(true); 
        return;
    }

    try {
        let orderItems = [];
        for (const items in cartItems) {
            if (cartItems[items] > 0) {
                const itemInfo = books.find(book => String(book.id || book._id) === String(items));
                if (itemInfo) {
                    orderItems.push({
                        id: itemInfo.id,
                        name: itemInfo.name,
                        quantity: cartItems[items],
                        price: Number(itemInfo.offer_price || itemInfo.price)
                    });
                }
            }
        }

        if (orderItems.length === 0) {
            toast.error("Ваш кошик порожній");
            return;
        }

        let orderData = {
            address: formData,
            items: orderItems,
            amount: totalAmount,
            paymentMethod: method === 'cod' ? 'Cash on Delivery' : 'Card'
        };

        const response = await fetch(backendUrl + '/api/orders/place', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'token': token 
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();

        if (data.success) {
            setCartItems({});
            navigate('/my-orders');
            toast.success("Замовлення успішно створено!");
        } else {
            toast.error(data.message);
        }

    } catch (error) {
        console.log(error);
        toast.error("Помилка надсилання замовлення");
    }
  };

  return (
    <div className='max-padd-container pt-28 pb-10'>
        <form onSubmit={onSubmitHandler} className='flex flex-col sm:flex-row justify-between gap-12'>
            
            <div className='flex flex-col gap-4 w-full sm:max-w-120'>
                <Title title1={'ІНФОРМАЦІЯ'} title2={'ПРО ДОСТАВКУ'} titleStyles={'text-left text-2xl font-medium mb-6'} />
                
                <div className='flex gap-3'>
                    <input required onChange={onChangeHandler} name='firstName' value={formData.firstName} className='border border-gray-300 rounded py-2 px-4 w-full bg-white text-black' type="text" placeholder='Ім’я' />
                    <input required onChange={onChangeHandler} name='lastName' value={formData.lastName} className='border border-gray-300 rounded py-2 px-4 w-full bg-white text-black' type="text" placeholder='Прізвище' />
                </div>
                
                <input required onChange={onChangeHandler} name='email' value={formData.email} className='border border-gray-300 rounded py-2 px-4 w-full bg-white text-black' type="email" placeholder='Email' />
                <input required onChange={onChangeHandler} name='phone' value={formData.phone} className='border border-gray-300 rounded py-2 px-4 w-full bg-white text-black' type="text" placeholder='Телефон' />
                <input required onChange={onChangeHandler} name='address' value={formData.address} className='border border-gray-300 rounded py-2 px-4 w-full bg-white text-black' type="text" placeholder='Адреса (наприклад: м. Черкаси, б-р Шевченка 200, кв. 22)' />
            </div>

            <div className='flex flex-col gap-8 w-full sm:max-w-100'>
                <div className='mt-8'>
                    <div className='max-w-94.75 w-full bg-primary p-5 py-10 rounded-xl'>
                       <h3 className='bold-22 mb-4'>Разом до сплати</h3>
                       <div className='flex justify-between py-2'>
                           <p>Сума товарів</p>
                           <p>{cartSubtotal}.00 грн</p>
                       </div>
                       <div className='flex justify-between py-2'>
                           <p>Доставка</p>
                           <p>{currentShippingFee}.00 грн</p>
                       </div>
                       <div className='flex justify-between py-2 font-bold text-lg border-t mt-2 pt-2'>
                           <p>Загальна сума</p>
                           <p>{totalAmount}.00 грн</p>
                       </div>
                    </div>
                </div>

                <div className='mt-4'>
                    <Title title1={'СПОСІБ'} title2={'ОПЛАТИ'} titleStyles={'text-left text-2xl font-medium mb-6'} />
                    <div className='flex gap-3 flex-col lg:flex-row'>
                        <div onClick={() => setMethod('stripe')} className='flex items-center gap-3 border p-3 rounded-lg bg-white cursor-pointer w-full'>
                            <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-500' : ''}`}></p>
                            <p className='text-gray-700 text-sm font-medium mx-2'>КАРТКА (Stripe)</p>
                        </div>
                        <div onClick={() => setMethod('cod')} className='flex items-center gap-3 border p-3 rounded-lg bg-white cursor-pointer w-full'>
                            <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-500' : ''}`}></p>
                            <p className='text-gray-700 text-sm font-medium mx-2'>ПРИ ОТРИМАННІ</p>
                        </div>
                    </div>

                    <div className='w-full text-end mt-8'>
                        <button type='submit' className='bg-black text-white px-16 py-3 text-sm rounded-lg font-bold cursor-pointer transition-all hover:bg-gray-800'>ОФОРМИТИ ЗАМОВЛЕННЯ</button>
                    </div>
                </div>
            </div>
        </form>
    </div>
  );
};

export default AddressForm;