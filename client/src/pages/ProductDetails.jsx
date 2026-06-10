import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { Link, useParams } from 'react-router-dom'
import { TbShoppingBagPlus } from "react-icons/tb";
import RelatedBooks from '../components/RelatedBooks';

const ProductDetails = () => {
  const { books, currency, addToCart } = useContext(ShopContext)
  const { id } = useParams()

  const book = books.find((b) => b._id === id)
  const [image, setImage] = useState(null)

  useEffect(() => {
    if (book && book.image && book.image.length > 0) {
      setImage(book.image[0])
    }
    window.scrollTo(0, 0);
  }, [book])

  if (!book) {
    return <div className="pt-28 text-center h5">Завантаження...</div>
  }

  const hasOffer = Number(book.offerPrice) > 0 && Number(book.offerPrice) < Number(book.price);
  const currentPrice = hasOffer ? Number(book.offerPrice) : Number(book.price);

  const getImageUrl = (url) => {
    if (!url) return '/assets/placeholder.png';
    return url.startsWith('http') ? url : `http://localhost:5000${url}`;
  };

  return (
    <div className='max-padd-container py-16 pt-28'>

      <p className='text-sm text-gray-400 mb-6'>
        <Link to={'/'} className="hover:underline">Головна</Link>
        {' / '}
        <Link to={'/shop'} className="hover:underline">Каталог</Link>
        {' / '}
        <Link to={`/shop/${book.category?.name || book.category}`} className="hover:underline">
          {book.category?.name || book.category}
        </Link>
        {' / '}
        <span className="text-gray-600">{book.name}</span>
      </p>

      <div className='flex flex-col xl:flex-row gap-10 my-6'>

        <div className='flex gap-x-3 xl:w-[420px] flex-shrink-0 h-[450px]'>
          <div className='flex flex-col gap-2 overflow-y-auto pr-1 custom-scrollbar'>
            {book.image?.map((item, index) => (
              <img
                src={getImageUrl(item)}
                key={index}
                alt={`thumbnail-${index}`}
                onClick={() => setImage(item)}
                className={`rounded-lg cursor-pointer w-[72px] h-[96px] object-cover bg-white p-1 border-2 transition-all ${
                  image === item ? 'border-secondary' : 'border-gray-200 hover:border-gray-400'
                }`}
              />
            ))}
          </div>

          <div className='flex-1 rounded-2xl bg-white border border-gray-100 flex items-center justify-center p-4 shadow-sm overflow-hidden'>
            {image && (
              <img 
                src={getImageUrl(image)}
                alt={book.name} 
                className='max-w-full max-h-full object-contain' 
              />
            )}
          </div>
        </div>

        <div className='px-8 py-8 w-full flex flex-col gap-5 bg-primary rounded-3xl shadow-sm'>

          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight mb-2">
              {book.name}
            </h2>
            <div className='text-lg font-medium text-gray-500 flex flex-wrap gap-1'>
              {Array.isArray(book.authorsData) 
                ? book.authorsData.map((author, index, array) => (
                    <React.Fragment key={index}>
                      <Link to={`/authors/${encodeURIComponent(author.name)}`} className="hover:text-secondary transition-colors underline underline-offset-4 decoration-gray-300 hover:decoration-secondary">
                        {author.name}
                      </Link>
                      {index < array.length - 1 && <span>, </span>}
                    </React.Fragment>
                  ))
                : book.author?.split(',').map((authorItem, index, array) => {
                    const cleanName = authorItem.trim();
                    return (
                      <React.Fragment key={index}>
                        <Link to={`/authors/${encodeURIComponent(cleanName)}`} className="hover:text-secondary transition-colors underline underline-offset-4 decoration-gray-300 hover:decoration-secondary">
                          {cleanName}
                        </Link>
                        {index < array.length - 1 && <span>, </span>}
                      </React.Fragment>
                    )
                  })
              }
            </div>
          </div>

          <div className='flex items-end gap-4'>
            <span className='text-5xl font-black text-secondary'>
              {Math.round(currentPrice)} <span className="text-2xl">{currency}</span>
            </span>
            {hasOffer && (
              <span className='text-2xl text-gray-400 line-through mb-1.5'>
                {Math.round(book.price)} {currency}
              </span>
            )}
          </div>

          <div className="bg-white/60 p-5 rounded-xl border border-gray-100/50 mt-2 shadow-sm">
            <h4 className="text-lg font-bold text-gray-900 mb-2">Опис:</h4>
            <p className='text-gray-700 text-base leading-relaxed whitespace-pre-line'>
              {book.description}
            </p>
          </div>

          <div className="bg-white/60 p-5 rounded-xl border border-gray-100/50 shadow-sm text-sm text-gray-700 flex flex-col gap-2.5">
            {book.publicationYear && <p><b className="text-gray-900 font-semibold">Рік видання:</b> {book.publicationYear}</p>}
            {book.pages && <p><b className="text-gray-900 font-semibold">Сторінок:</b> {book.pages}</p>}
            {book.isbn && <p><b className="text-gray-900 font-semibold">ISBN:</b> {book.isbn}</p>}
            {book.language && <p><b className="text-gray-900 font-semibold">Мова:</b> {book.language}</p>}
            <p>
              <b className="text-gray-900 font-semibold">Наявність:</b>{' '}
              <span className={book.inStock || book.stockQuantity > 0 ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
                {book.inStock || book.stockQuantity > 0 ? 'В наявності' : 'Немає на складі'}
              </span>
            </p>
          </div>

          <div className='flex items-center gap-x-4 mt-2'>
            <button
              onClick={() => addToCart(book._id)}
              disabled={!(book.inStock || book.stockQuantity > 0)}
              className={`sm:w-1/2 flexCenter gap-x-3 capitalize rounded-full py-4 text-lg transition-all font-bold ${
                (book.inStock || book.stockQuantity > 0) ? 'bg-gray-900 text-white hover:bg-secondary hover:shadow-lg' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {(book.inStock || book.stockQuantity > 0) ? 'Додати в кошик' : 'Немає в наявності'} <TbShoppingBagPlus className='text-2xl' />
            </button>
          </div>

        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <RelatedBooks
          book={book}
          id={id}
          type="author"
          title1="Більше книг"
          title2="Автора"
        />

        <RelatedBooks
          book={book}
          id={id}
          type="category"
          title1="Схожі"
          title2="Книги"
        />
      </div>

    </div>
  )
}

export default ProductDetails