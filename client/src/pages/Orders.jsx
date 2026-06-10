import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';

const Orders = () => {
  const { currency, backendUrl, token } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const loadOrderData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await fetch(backendUrl + '/api/order/userorders', {
        method: 'GET',
        headers: { 
          'token': token, 
          'Content-Type': 'application/json' 
        }
      });
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders.reverse());
      }
    } catch (error) {
      console.error("Помилка завантаження замовлень:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    loadOrderData(); 
  }, [token]);

  return (
    <div className='max-padd-container py-16 pt-28 min-h-[60vh]'>
      <Title title1={"My"} title2={"Orders"} titleStyles={"pb-10"} />

      {!token ? (
        <div className='text-center text-gray-500 mt-10'>
          Please <span className='font-bold text-secondary'>Log In</span> to view your orders.
        </div>
      ) : loading ? (
        <div className='text-center text-gray-500'>Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className='text-center text-gray-500'>No orders found. Please place an order first.</div>
      ) : (
        <div className='flex flex-col gap-4'>
          {orders.map((order) => (
            <div key={order.id} className='bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden'>
              
              <div 
                className='p-5 flex items-center justify-between cursor-pointer bg-slate-50 border-b border-slate-100'
                onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
              >
                <div className='flex gap-6 md:gap-12'>
                  <div>
                    <p className='text-xs text-slate-500 uppercase font-semibold tracking-wide'>Order ID</p>
                    <p className='font-mono font-bold text-slate-800'>#{order.id}</p>
                  </div>
                  <div>
                    <p className='text-xs text-slate-500 uppercase font-semibold tracking-wide'>Date</p>
                    <p className='font-medium text-slate-800'>{new Date(order.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className='text-xs text-slate-500 uppercase font-semibold tracking-wide'>Total</p>
                    <p className='font-bold text-purple-600'>{order.amount} {currency}</p>
                  </div>
                </div>

                <div className='flex items-center gap-4'>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {order.status}
                  </div>
                  <span className='text-slate-400 font-bold'>
                    {expandedOrderId === order.id ? "▲" : "▼"}
                  </span>
                </div>
              </div>

              {expandedOrderId === order.id && (
                <div className='p-5 bg-white animate-fadeIn'>
                  <div className='flex flex-col gap-3'>
                    {order.items?.map((item, index) => (
                      <div key={index} className='flex justify-between items-center border-b border-slate-50 last:border-0 py-2'>
                        <div className='flex items-center gap-3'>
                          <span className='text-sm text-slate-700 font-medium'>{item.name}</span>
                          <span className='text-xs text-slate-400'>x {item.quantity}</span>
                        </div>
                        <span className='font-semibold text-slate-900'>{item.price * item.quantity} {currency}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className='mt-6 pt-6 border-t border-slate-300 flex justify-between items-center'>
                    <span className='font-bold text-lg text-slate-700 uppercase tracking-wider'>
                      {order.payment_method}
                    </span>
                    <span className='font-extrabold text-xl text-slate-900'>
                      Total: {order.amount} {currency}
                    </span>
                  </div>
                </div>
              )}
              
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;