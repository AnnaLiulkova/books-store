import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from "../components/Title";
import { FaMinus, FaPlus } from "react-icons/fa6";
import { toast } from "react-hot-toast";

const Cart = () => {
  const { navigate, books, currency, cartItems, updateQuantity, getCartAmount, delivery_charges, setCartItems, token, backendUrl } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", address: "", phone: ""
  });

  const [method, setMethod] = useState('При отриманні');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [showAddressInput, setShowAddressInput] = useState(true);

  useEffect(() => {
    if (token) {
      fetch(backendUrl + '/api/user/addresses', { headers: { token } })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.addresses.length > 0) {
            const uniqueAddresses = data.addresses.filter((addr, index, self) =>
              self.findIndex(a => a.delivery_address.trim().toLowerCase() === addr.delivery_address.trim().toLowerCase()) === index
            );

            setSavedAddresses(uniqueAddresses);
            setShowAddressInput(false);
            if (uniqueAddresses.length > 0) {
              setFormData(prev => ({ ...prev, address: uniqueAddresses[0].delivery_address }));
            }
          }
        })
        .catch(err => console.error("Помилка завантаження адрес:", err));

      fetch(backendUrl + '/api/user/me', { headers: { token } })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.user) {
            setFormData(prev => ({
              ...prev,
              firstName: data.user.firstName || prev.firstName,
              lastName: data.user.lastName || prev.lastName,
              email: data.user.email || prev.email,
              phone: data.user.phone || prev.phone
            }));
          }
        })
        .catch(err => console.error("Помилка завантаження профілю:", err));
    }
  }, [token, backendUrl]);

  const onChangeHandler = (e) => {
    setFormData(data => ({ ...data, [e.target.name]: e.target.value }));
  };

  const handleAddressSelect = (e) => {
    const selectedValue = e.target.value;
    if (selectedValue === 'new') {
      setShowAddressInput(true);
      setFormData(prev => ({ ...prev, address: "" }));
    } else {
      setShowAddressInput(false);
      setFormData(prev => ({ ...prev, address: selectedValue }));
    }
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!token) {
      toast.error("Будь ласка, увійдіть у систему для оформлення замовлення");
      return;
    }

    try {
      let orderItems = [];
      for (const itemId in cartItems) {
        if (cartItems[itemId] > 0) {
          const itemInfo = structuredClone(books.find(book => book._id === itemId));
          if (itemInfo) {
            itemInfo.quantity = cartItems[itemId];
            orderItems.push(itemInfo);
          }
        }
      }

      let orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + delivery_charges,
        paymentMethod: method
      };

      const response = await fetch(backendUrl + '/api/user/orders/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'token': token },
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (data.success) {
        setCartItems({});
        toast.success("Замовлення успішно оформлено!");
        navigate('/');
      } else {
        toast.error(data.message || "Помилка при створенні замовлення");
      }
    } catch (error) {
      console.error(error);
      toast.error("Сталася помилка при оформленні замовлення");
    }
  };

  if (!books || !cartItems) return null;

  const cartTotalAmount = getCartAmount();

  if (cartTotalAmount === 0) {
    return (
      <div className="max-padd-container py-16 pt-28 min-h-[60vh] flex flex-col items-center justify-center">
        <Title title1={"Ваш"} title2={"Кошик"} titleStyles={"pb-5"} />
        <p className="text-xl text-slate-500 mt-6">Ваш кошик наразі порожній.</p>
        <button onClick={() => navigate('/')} className="mt-8 bg-slate-900 text-white px-8 py-3 rounded-lg font-medium hover:bg-black transition-all">
          Повернутися до покупок
        </button>
      </div>
    );
  }

  return (
    <div className="max-padd-container py-16 pt-28">
      <Title title1={"Ваш"} title2={"Кошик"} titleStyles={"pb-8"} />
      <form onSubmit={onSubmitHandler} className="flex flex-col xl:flex-row gap-12">

        <div className="flex-2 flex flex-col w-full">

          <div className="flex flex-col mb-10">
            <div className="grid grid-cols-[3fr_1fr_1fr] text-base font-bold bg-primary text-slate-700 p-4 rounded-lg items-center mb-4">
              <h5 className="text-left">Товар</h5>
              <h5 className="text-center">Сума</h5>
              <h5 className="text-center">Дія</h5>
            </div>

            {books.map((book) => {
              const quantity = cartItems[book._id];
              const price = book.offerPrice > 0 ? book.offerPrice : book.price;

              if (quantity > 0) {
                return (
                  <div key={book._id} className="grid grid-cols-[3fr_1fr_1fr] items-center bg-white border-b border-slate-100 p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <img
                        src={
                          book.image && book.image.length > 0
                            ? (book.image[0].startsWith('http') ? book.image[0] : `http://localhost:5000${book.image[0]}`)
                            : '/assets/placeholder.png'
                        }
                        alt={book.name}
                        className="w-16 h-20 rounded object-cover shadow-sm"
                        onError={(e) => { e.target.src = '/assets/placeholder.png'; }}
                      />
                      <div className="flex flex-col gap-2">
                        <h5 className="font-semibold text-lg text-slate-800 line-clamp-2">{book.name}</h5>

                        {/* Контейнер для лічильника та повідомлення */}
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex items-center ring-1 ring-slate-200 rounded-full overflow-hidden w-fit bg-white">

                            {/* Кнопка МІНУС */}
                            <button
                              type="button"
                              onClick={() => updateQuantity(book._id, quantity - 1)}
                              className="p-2 hover:bg-slate-100 text-slate-600 transition-all"
                            >
                              <FaMinus className='text-xs' />
                            </button>

                            <p className="px-3 font-bold text-sm">{quantity}</p>

                            <button
                              type="button"
                              onClick={() => {
                                if (quantity < book.stockQuantity) {
                                  updateQuantity(book._id, quantity + 1);
                                } else {
                                  toast.error(`Вибачте, на складі залишилось лише ${book.stockQuantity} примірників.`);
                                }
                              }}
                              disabled={quantity >= book.stockQuantity}
                              className={`p-2 transition-all ${quantity >= book.stockQuantity ? 'opacity-30 bg-slate-100 cursor-not-allowed' : 'hover:bg-slate-100 text-slate-600'}`}
                            >
                              <FaPlus className='text-xs' />
                            </button>
                          </div>

                          {quantity >= book.stockQuantity && (
                            <span className="text-red-500 text-xs font-medium">
                              Максимум на складі: {book.stockQuantity} шт.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-center font-bold text-lg text-slate-900">{price * quantity} {currency}</div>
                    <div className="text-center">
                      <button type="button" onClick={() => updateQuantity(book._id, 0)} className="text-red-500 font-medium hover:text-red-700 transition-all">Видалити</button>
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>

          <div className="bg-primary p-8 rounded-xl border border-slate-100 shadow-sm">
            <h3 className='text-xl font-bold mb-6 text-slate-800'>Інформація про доставку</h3>
            <div className='grid grid-cols-2 gap-5'>
              <input required onChange={onChangeHandler} name='firstName' value={formData.firstName} className='border border-slate-300 p-3 rounded-lg bg-white w-full focus:ring-2 focus:ring-purple-200 outline-none' placeholder='Ім’я' />
              <input required onChange={onChangeHandler} name='lastName' value={formData.lastName} className='border border-slate-300 p-3 rounded-lg bg-white w-full focus:ring-2 focus:ring-purple-200 outline-none' placeholder='Прізвище' />
              <input required onChange={onChangeHandler} name='email' value={formData.email} className='border border-slate-300 p-3 rounded-lg bg-white col-span-2 w-full focus:ring-2 focus:ring-purple-200 outline-none' placeholder='Email' type="email" />
              <input required onChange={onChangeHandler} name='phone' value={formData.phone} className='border border-slate-300 p-3 rounded-lg bg-white col-span-2 w-full focus:ring-2 focus:ring-purple-200 outline-none' placeholder='Телефон (наприклад: +380991234567)' type="tel" />

              <div className="col-span-2 flex flex-col gap-3">
                {savedAddresses.length > 0 && (
                  <select
                    className='border border-slate-300 p-3 rounded-lg bg-white w-full focus:ring-2 focus:ring-purple-200 outline-none cursor-pointer'
                    onChange={handleAddressSelect}
                  >
                    {savedAddresses.map(addr => (
                      <option key={addr.id} value={addr.delivery_address}>
                        {addr.delivery_address}
                      </option>
                    ))}
                    <option value="new">+ Ввести іншу адресу доставки</option>
                  </select>
                )}

                {showAddressInput && (
                  <input
                    required
                    onChange={onChangeHandler}
                    name='address'
                    value={formData.address}
                    className='border border-slate-300 p-3 rounded-lg bg-white w-full focus:ring-2 focus:ring-purple-200 outline-none animate-fadeIn'
                    placeholder='Адреса доставки (наприклад: м. Черкаси, б-р Шевченка 200, кв. 22)'
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className='flex-1'>
          <div className='bg-primary p-8 rounded-xl sticky top-28 border border-slate-100 shadow-sm'>
            <h3 className='text-2xl font-bold mb-6 text-slate-800'>Разом до сплати</h3>

            <div className='flex justify-between py-3 border-b border-slate-200 text-slate-700'>
              <p>Сума товарів</p>
              <p className='font-medium'>{cartTotalAmount} {currency}</p>
            </div>

            <div className='flex justify-between py-3 text-slate-700'>
              <p>Доставка</p>
              <p className='font-medium'>{delivery_charges} {currency}</p>
            </div>

            <div className='flex justify-between py-5 font-extrabold text-2xl mt-2 border-t border-slate-300 text-slate-900'>
              <p>Всього</p>
              <p className='text-purple-700'>{cartTotalAmount + delivery_charges} {currency}</p>
            </div>

            <div className='mt-8'>
              <h4 className='font-bold mb-4 text-slate-800'>Спосіб оплати:</h4>
              <div className='flex flex-col gap-3'>
                <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-lg border transition-all ${method === 'Карта' ? 'bg-white border-purple-500 shadow-md' : 'bg-white/60 border-slate-300 hover:bg-white'}`}>
                  <input type="radio" name="payment" onChange={() => setMethod('Карта')} checked={method === 'Карта'} className="w-4 h-4 accent-purple-600" />
                  <span className="font-semibold text-slate-700">Оплатити карткою онлайн</span>
                </label>
                <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-lg border transition-all ${method === 'При отриманні' ? 'bg-white border-purple-500 shadow-md' : 'bg-white/60 border-slate-300 hover:bg-white'}`}>
                  <input type="radio" name="payment" onChange={() => setMethod('При отриманні')} checked={method === 'При отриманні'} className="w-4 h-4 accent-purple-600" />
                  <span className="font-semibold text-slate-700">Оплата при отриманні</span>
                </label>
              </div>
            </div>

            <button type='submit' className='w-full bg-slate-900 hover:bg-black text-white py-4 mt-8 rounded-lg font-bold text-lg transition-colors cursor-pointer shadow-md'>
              Оформити замовлення
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}

export default Cart;