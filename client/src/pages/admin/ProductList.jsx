import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../../context/ShopContext';
import { FaTrash, FaRegEdit, FaEyeSlash, FaEye, FaSearch, FaFilter, FaSortAmountDown, FaFire } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useNavigate } from 'react-router-dom';

const ProductList = () => {
  const { currency } = useContext(ShopContext);
  const [list, setList] = useState([]);
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortType, setSortType] = useState("default");

  const fetchList = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/books/admin-list');
      const data = await response.json();
      if (data.success) {
        setList(data.data);
      } else {
        toast.error("Помилка завантаження списку");
      }
    } catch (error) {
      console.error(error);
      toast.error("Помилка сервера");
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const removeBook = async (id, name) => {
    if (!window.confirm(`Ви дійсно хочете видалити книгу "${name}"?`)) return;

    try {
      const response = await fetch('http://localhost:5000/api/books/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Книгу успішно видалено");
        fetchList();
      } else if (data.isUsedInOrders) {
        const hideConfirm = window.confirm(
          `УВАГА! Книга "${name}" вже є у замовленнях клієнтів.\n\nЇї не можна видалити з бази, щоб не зламати історію. Хочете зробити її НЕАКТИВНОЮ (приховати з каталогу)?`
        );
        if (hideConfirm) {
          toggleActiveStatus(id, false);
        }
      } else {
        toast.error(data.message || "Помилка при видаленні");
      }
    } catch (error) {
      toast.error("Помилка сервера при видаленні");
    }
  };

  const toggleActiveStatus = async (id, newStatus) => {
    try {
      const response = await fetch('http://localhost:5000/api/books/toggle-active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_active: newStatus })
      });
      const data = await response.json();

      if (data.success) {
        toast.success(newStatus ? "Книгу повернуто в каталог" : "Книгу приховано з каталогу");
        fetchList();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Помилка сервера");
    }
  };

  const uniqueCategories = ["All", ...new Set(list.map(book => book.category))];

  let processedList = [...list];

  if (searchQuery.trim() !== "") {
    processedList = processedList.filter(book =>
      book.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
    );
  }

  if (categoryFilter !== "All") {
    processedList = processedList.filter(book => book.category === categoryFilter);
  }

  processedList.sort((a, b) => {
    const priceA = a.offerPrice > 0 ? a.offerPrice : a.price;
    const priceB = b.offerPrice > 0 ? b.offerPrice : b.price;

    switch (sortType) {
      case "price-asc": return priceA - priceB;
      case "price-desc": return priceB - priceA;
      case "stock-asc": return a.stockQuantity - b.stockQuantity;
      case "stock-desc": return b.stockQuantity - a.stockQuantity;
      default: return 0;
    }
  });

  return (
    <div className='px-2 sm:px-6 py-8 m-2 h-[97vh] bg-primary overflow-y-scroll lg:w-4/5 rounded-xl'>

      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-8 gap-4">
        <h3 className="h3 mb-0 text-slate-800 whitespace-nowrap">Всі книги</h3>

        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">

          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex-1 sm:flex-none">
            <FaSearch className="text-slate-400 ml-2" />
            <input
              type="text"
              placeholder="Пошук за назвою..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none text-sm text-slate-700 w-full sm:w-32 lg:w-48"
            />
          </div>

          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex-1 sm:flex-none">
            <FaFilter className="text-slate-400 ml-2" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent outline-none text-sm font-medium text-slate-700 cursor-pointer w-full"
            >
              {uniqueCategories.map((cat, idx) => (
                <option key={idx} value={cat}>{cat === "All" ? "Всі категорії" : cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex-1 sm:flex-none">
            <FaSortAmountDown className="text-slate-400 ml-2" />
            <select
              value={sortType}
              onChange={(e) => setSortType(e.target.value)}
              className="bg-transparent outline-none text-sm font-medium text-slate-700 cursor-pointer w-full"
            >
              <option value="default">За замовчуванням</option>
              <option value="price-asc">Ціна: від найменшої</option>
              <option value="price-desc">Ціна: від найвищої</option>
              <option value="stock-asc">Залишок: найменше</option>
              <option value="stock-desc">Залишок: найбільше</option>
            </select>
          </div>

        </div>
      </div>

      <div className='flex flex-col gap-2'>
        <div className='hidden sm:grid grid-cols-[1fr_3fr_1.5fr_1fr_1fr_1.5fr] items-center py-3 px-4 bg-white border border-slate-200 font-bold text-xs uppercase tracking-wider text-slate-500 rounded-lg shadow-sm mb-2'>
          <h5>Фото</h5>
          <h5>Назва</h5>
          <h5>Категорія</h5>
          <h5>Залишок</h5>
          <h5>Ціна</h5>
          <h5 className='text-center'>Дії</h5>
        </div>

        {processedList.map((book) => (
          <div key={book._id} className={`grid grid-cols-[1fr_3fr_1.5fr_1fr_1fr_1.5fr] max-sm:grid-cols-[1fr_3fr_1fr] items-center gap-2 p-3 bg-white rounded-lg border hover:shadow-md transition-all ${book.is_active === false ? 'border-red-200 opacity-75' : 'border-slate-100'}`}>

            <div className="relative">
              <img
                src={book.image?.[0] ? (book.image[0].startsWith('http') ? book.image[0] : `http://localhost:5000${book.image[0]}`) : '/assets/placeholder.png'}
                alt={book.name}
                className='w-12 h-16 object-cover rounded-md bg-gray-100 shadow-sm'
                onError={(e) => { e.target.src = '/assets/placeholder.png'; }}
              />
              {book.is_active === false && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">Сховано</span>
              )}
            </div>

            <div>
              <h5 className='text-sm font-semibold text-slate-800 line-clamp-2 pr-4 flex items-center gap-2'>
                {book.name}
                {book.popular && <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded font-bold whitespace-nowrap"><FaFire className="inline pb-0.5" /> Хіт</span>}
              </h5>
            </div>

            <p className='text-sm text-slate-500 max-sm:hidden'>{book.category || 'Не вказано'}</p>

            <p className={`text-sm font-bold max-sm:hidden ${book.stockQuantity > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {book.stockQuantity} шт.
            </p>

            <div className='flex flex-col'>
              <span className='text-sm font-bold text-secondary'>{book.offerPrice > 0 ? book.offerPrice : book.price} {currency}</span>
              {book.offerPrice > 0 && <span className='text-xs text-slate-400 line-through'>{book.price} {currency}</span>}
            </div>

            <div className='flex justify-center gap-1 sm:gap-2'>
              <button
                onClick={() => toggleActiveStatus(book._id, book.is_active === false ? true : false)}
                title={book.is_active === false ? "Показати в каталозі" : "Приховати з каталогу"}
                className={`p-2 rounded-full transition-all cursor-pointer ${book.is_active === false ? 'text-green-500 hover:bg-green-50' : 'text-orange-400 hover:bg-orange-50'}`}
              >
                {book.is_active === false ? <FaEye /> : <FaEyeSlash />}
              </button>

              <button
                onClick={() => navigate(`/admin/edit/${book._id}`)}
                title="Редагувати"
                className='p-2 text-blue-500 hover:bg-blue-50 rounded-full transition-all cursor-pointer'
              >
                <FaRegEdit />
              </button>

              <button
                onClick={() => removeBook(book._id, book.name)}
                title="Видалити"
                className='p-2 text-red-500 hover:bg-red-50 rounded-full transition-all cursor-pointer'
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}

        {processedList.length === 0 && <p className='text-center text-gray-500 mt-10'>Книг за вашим запитом не знайдено.</p>}
      </div>
    </div>
  );
}

export default ProductList;