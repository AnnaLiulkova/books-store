import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchUsers = () => {
        fetch('http://localhost:5000/api/user/all')
            .then(res => res.json())
            .then(data => {
                if(data.success) setUsers(data.data);
            })
            .catch(err => console.error("Помилка завантаження:", err));
    };

    useEffect(() => {
        fetchUsers();
    }, []);


    const filteredUsers = users.filter(u => {
        const search = searchTerm.toLowerCase();
        const fullName = `${u.first_name} ${u.last_name}`.toLowerCase();
        const ordersStr = u.orders ? u.orders.join(', ') : "";
        
        return fullName.includes(search) || 
               (u.email && u.email.toLowerCase().includes(search)) || 
               (u.phone && u.phone.includes(search)) ||
               ordersStr.includes(search);
    });

    return (
        <div className='px-2 sm:px-6 py-8 m-2 h-[97vh] bg-primary overflow-y-scroll lg:w-4/5 rounded-xl'>
            
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h3 className="h3 text-slate-800">Користувачі системи</h3>
                
                <div className="relative w-full md:w-80 shadow-sm">
                    <input 
                        type="text" 
                        placeholder="Пошук (ім'я, email, тел, №)..." 
                        className="bg-white border border-slate-200 p-2 pl-10 rounded-lg w-full outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FaSearch className="absolute left-3 top-3.5 text-slate-400" />
                </div>
            </div>

            <div className='flex flex-col gap-2 mt-6'>
                <div className='hidden sm:grid grid-cols-[1.5fr_2fr_2.5fr_1.5fr] items-center py-3 px-4 bg-white border border-slate-200 font-bold text-xs uppercase tracking-wider text-slate-500 rounded-lg shadow-sm mb-2'>
                    <h5>Користувач</h5>
                    <h5>Контакти</h5>
                    <h5>Адреси доставки</h5>
                    <h5 className='text-center'>Номери замовлень</h5>
                </div>

                {filteredUsers.length > 0 ? filteredUsers.map((u) => {
                    const uniqueAddresses = [];
                    if (u.addresses && u.addresses.length > 0) {
                        const seen = new Set();
                        u.addresses.forEach(a => {
                            if (a && a.address && !seen.has(a.address)) {
                                seen.add(a.address);
                                uniqueAddresses.push(a);
                            }
                        });
                    }

                    return (
                        <div key={u.id} className='grid grid-cols-1 sm:grid-cols-[1.5fr_2fr_2.5fr_1.5fr] gap-4 p-4 bg-white rounded-lg border border-slate-100 hover:shadow-md transition-all items-center'>
                            
                            <div>
                                <h5 className='text-sm font-semibold text-slate-800'>{u.first_name} {u.last_name}</h5>
                            </div>

                            <div>
                                <div className='text-sm text-slate-700'>{u.email}</div>
                                <div className='text-xs text-slate-500 mt-0.5'>{u.phone}</div>
                            </div>

                            <div className='text-sm'>
                                {uniqueAddresses.length > 0 ? (
                                    <div className="flex flex-col gap-1">
                                        {uniqueAddresses.map((a, idx) => (
                                            <div key={idx} className="text-slate-600 line-clamp-2" title={a.address}>
                                                • {a.address} 
                                                {a.is_default && <span className="text-green-500 font-bold text-[10px] uppercase ml-1.5 bg-green-50 px-1 rounded">Осн</span>}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-slate-400 text-xs italic">Немає збережених адрес</span>
                                )}
                            </div>

                            <div className='flex justify-center sm:justify-center flex-wrap gap-1'>
                                {u.orders && u.orders.length > 0 && u.orders[0] !== null ? (
                                    u.orders.map(orderId => (
                                        <span key={orderId} className="bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded border border-slate-200 font-medium">
                                            #{orderId}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-slate-400 text-xs italic">Немає замовлень</span>
                                )}
                            </div>
                        </div>
                    );
                }) : (
                    <div className='text-center text-slate-500 py-10 bg-white rounded-lg border border-slate-100'>
                        {searchTerm ? "За вашим запитом нічого не знайдено." : "Користувачів поки немає."}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUsers;