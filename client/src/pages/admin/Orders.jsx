import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../../context/ShopContext';
import { toast } from 'react-hot-toast';
import { FaFilter, FaSearch, FaSortAmountDown } from 'react-icons/fa';

const Orders = () => {
  const { currency } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchId, setSearchId] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const fetchAllOrders = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/order');
      const data = await response.json();
      if (data.success) {
        setOrders(data.data);
      } else {
        toast.error("Failed to fetch orders");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error connecting to server");
    }
  };

  const statusHandler = async (event, orderId) => {
    const newStatus = event.target.value;
    try {
      const response = await fetch('http://localhost:5000/api/order/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus })
      });
      const data = await response.json();
      if (data.success) {
        await fetchAllOrders();
        toast.success("Статус оновлено");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  let processedOrders = [...orders];

  if (searchId.trim() !== "") {
    processedOrders = processedOrders.filter(order => 
      order._id.startsWith(searchId.trim())
    );
  }

  if (statusFilter !== "All") {
    processedOrders = processedOrders.filter(order => order.status === statusFilter);
  }

  processedOrders.sort((a, b) => {
    if (sortOrder === "newest") {
      return Number(b._id) - Number(a._id);
    } else {
      return Number(a._id) - Number(b._id);
    }
  });

  if (orders.length === 0) {
    return (
      <div className="px-2 sm:px-6 py-12 m-2 h-[97vh] bg-primary overflow-y-scroll lg:w-4/5 rounded-xl flexCenter">
        <p className="text-gray-400 text-lg">Замовлень поки немає</p>
      </div>
    );
  }

  return (
    <div className="px-2 sm:px-6 py-8 m-2 h-[97vh] bg-primary overflow-y-scroll lg:w-4/5 rounded-xl">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <h3 className="h3 mb-0 text-slate-800">Замовлення</h3>
        
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          
          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex-1 sm:flex-none">
            <FaSearch className="text-slate-400 ml-2" />
            <input 
              type="text" 
              placeholder="Пошук за ID..." 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="bg-transparent outline-none text-sm text-slate-700 w-full sm:w-28"
            />
          </div>

          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex-1 sm:flex-none">
            <FaSortAmountDown className="text-slate-400 ml-2" />
            <select 
              value={sortOrder} 
              onChange={(e) => setSortOrder(e.target.value)}
              className="bg-transparent outline-none text-sm font-medium text-slate-700 cursor-pointer w-full"
            >
              <option value="newest">Спочатку нові</option>
              <option value="oldest">Спочатку старі</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex-1 sm:flex-none">
            <FaFilter className="text-slate-400 ml-2" />
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent outline-none text-sm font-medium text-slate-700 cursor-pointer w-full pr-2"
            >
              <option value="All">Всі статуси</option>
              <option value="Order Placed">Прийнято</option>
              <option value="Processing">В обробці</option>
              <option value="Packing">Пакування</option>
              <option value="Shipped">Відправлено</option>
              <option value="Out for delivery">В дорозі</option>
              <option value="Delivered">Доставлено</option>
            </select>
          </div>

        </div>
      </div>

      <div className='flex flex-col gap-6 pb-10'>
        {processedOrders.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">Замовлень за вашим запитом не знайдено.</p>
        ) : (
          processedOrders.map((order) => (
            <div key={order._id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">

              {/* Верхня частина картки: ID та Сума */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">ID Замовлення</p>
                  <p className="font-mono font-bold text-slate-800 text-lg">#{order._id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Загальна сума</p>
                  <p className="font-bold text-secondary text-lg">{order.amount} {currency}</p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Придбані товари</p>
                <div className="flex flex-col gap-2">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="text-sm font-medium text-slate-800 line-clamp-1 pr-4">
                        {item.book?.name || item.name}
                      </span>
                      <span className="text-sm text-slate-500 whitespace-nowrap font-medium">
                        {item.quantity} шт. × {item.book?.offerPrice || item.price} {currency}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[2fr_1.5fr_1fr] gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200 items-center">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Покупець</p>
                  <p className="text-sm text-slate-800 font-bold">
                    {order.customer?.firstName} {order.customer?.lastName}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">{order.customer?.phone}</p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Адреса доставки</p>
                  <p className="text-sm text-slate-800 font-medium">{order.address?.city || order.address?.address || 'Не вказано'}</p>
                </div>
                
                <div className="md:pl-8">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Оплата</p>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {order.isPaid ? 'Оплачено' : 'Очікується'}
                    </span>
                    <span className="text-[10px] text-slate-600 bg-white px-2.5 py-1 border border-slate-200 rounded-full font-bold uppercase">
                      {order.paymentMethod === 'cod' ? 'Готівка' : 'Картка'}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col justify-end">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Статус відправки</p>
                  <select
                    onChange={(e) => statusHandler(e, order._id)}
                    value={order.status}
                    className="p-2 bg-white border border-slate-300 rounded-md text-sm outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/30 cursor-pointer font-medium text-slate-700"
                  >
                    <option value="Order Placed">Прийнято</option>
                    <option value="Processing">В обробці</option>
                    <option value="Packing">Пакування</option>
                    <option value="Shipped">Відправлено</option>
                    <option value="Out for delivery">В дорозі</option>
                    <option value="Delivered">Доставлено</option>
                  </select>
                </div>

              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Orders;