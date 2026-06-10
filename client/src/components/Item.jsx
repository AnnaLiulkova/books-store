import React, { useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TbShoppingBagPlus } from "react-icons/tb";
import { HiOutlineBookOpen } from "react-icons/hi2";
import { ShopContext } from '../context/ShopContext';

const Item = ({ book }) => {
    const navigate = useNavigate();
    const { currency, addToCart } = useContext(ShopContext);
    const isAvailable = (book.inStock === true) || (book.stock_quantity > 0) || (book.stockQuantity > 0);
    if (!book) return null;

    const handleAddToCart = (e) => {
        e.stopPropagation();
        e.preventDefault();
        addToCart(book._id || book.id);
    };

    const handleNavigate = () => {
        const safeCategory = encodeURIComponent(book.category || 'all');
        const safeId = book._id || book.id;
        navigate(`/shop/${safeCategory}/${safeId}`);
        window.scrollTo(0, 0);
    };

    const hasOffer = Number(book.offerPrice) > 0 && Number(book.offerPrice) < Number(book.price);
    const currentPrice = hasOffer ? Number(book.offerPrice) : Number(book.price);

    const authorString = book.author || "Невідомий автор";
    const authorArray = authorString.split(',');

    return (
        <div
            onClick={handleNavigate}
            className="flex flex-col h-full sm:bg-primary rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group"
        >
            <div className='overflow-hidden rounded-xl relative aspect-[3/4] bg-gray-200 mb-4 flex items-center justify-center'>
                <img
                    src={
                        book.image && book.image.length > 0
                            ? (book.image[0].startsWith('http') ? book.image[0] : `http://localhost:5000${book.image[0]}`)
                            : '/assets/placeholder.png'
                    }
                    alt={book.name}
                    className='w-full h-full object-cover group-hover:scale-105 transition-all duration-300'
                />
                {book.popular && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                        Хіт продажу
                    </span>
                )}
            </div>

            <div className='flex flex-col flex-grow'>
                <h4 className='text-base font-bold text-gray-900 line-clamp-1' title={book.name}>
                    {book.name}
                </h4>

                <div className="flex flex-wrap gap-1 text-xs text-gray-500 mt-0.5 min-h-[16px]">
                    {authorArray.map((authorItem, index) => {
                        const cleanName = authorItem.trim();
                        return (
                            <span key={index} className="flex items-center">
                                <Link
                                    to={`/authors/${encodeURIComponent(cleanName)}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="hover:text-secondary hover:underline transition-colors"
                                >
                                    {cleanName}
                                </Link>
                                {index < authorArray.length - 1 && <span className="mr-1">,</span>}
                            </span>
                        );
                    })}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium mb-4">
                    <span className={isAvailable ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
                        {isAvailable ? 'В наявності' : 'Немає на складі'}
                    </span>
                </div>

                <div className='mt-auto flex justify-between items-end'>
                    <div className='flex flex-col'>
                        {hasOffer && (
                            <span className='text-xs text-gray-400 line-through mb-0.5'>
                                {Math.round(book.price)} {currency}
                            </span>
                        )}
                        <span className='text-2xl font-black text-secondary leading-none'>
                            {Math.round(currentPrice)} <span className="text-sm font-bold">{currency}</span>
                        </span>
                    </div>

                    <button
                        onClick={handleAddToCart}
                        disabled={!isAvailable}
                        className={`p-3 rounded-full transition-colors ${isAvailable
                                ? 'bg-secondary text-white hover:bg-[#5a1b73]'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        <TbShoppingBagPlus className='text-xl' />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Item;