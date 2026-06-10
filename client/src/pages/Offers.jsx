import React, { useContext, useEffect, useState } from 'react';
import Title from '../components/Title';
import { ShopContext } from '../context/ShopContext';
import Item from '../components/Item';

const Offers = () => {
  const { books } = useContext(ShopContext);
  const [currPage, setCurrPage] = useState(1);
  const itemsPerPage = 10;

  const offerBooks = books.filter(book =>
    Number(book.offerPrice) > 0 && Number(book.offerPrice) < Number(book.price) && book.inStock
  );

  const totalPages = Math.ceil(offerBooks.length / itemsPerPage);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className='max-padd-container py-16 pt-20'>
      <div className="w-full bg-gradient-to-r from-violet-600 to-pink-700 rounded-3xl p-8 sm:p-12 mb-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between relative overflow-hidden border border-purple-500/30">
        <div className="relative z-10 max-w-xl">
          <span className="bg-yellow-400 text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider mb-5 inline-block shadow-sm">
            Спеціальний розіграш
          </span>
          <h2 className="text-4xl sm:text-6xl font-extrabold mb-5 drop-shadow-md text-white">
            Святкуємо 10 років! 🎉
          </h2>
          <p className="text-lg sm:text-xl mb-6 text-purple-50 drop-shadow-sm font-medium leading-relaxed">
            Святкуйте з нами! Шукайте книги зі знижками та беріть участь у розіграші подарункових сертифікатів.
          </p>

          <div className="text-sm flex flex-col gap-1.5 font-medium bg-white/70 backdrop-blur-md p-4 rounded-xl border border-white/50 w-fit shadow-sm relative z-20 text-slate-800">
            <p className="text-red-500">* Умови розіграшу шукайте на наших сторінках у соціальних мережах.</p>
            <p className="text-red-500">** Акція діє з 1 по 15 квітня 2026 року.</p>
          </div>
        </div>

        <div className="mt-8 md:mt-0 relative z-10 hidden md:flex lg:flex-1 justify-center md:justify-end">
          <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md shadow-2xl transform rotate-3 hover:rotate-0 transition-all duration-500 border border-white/30 cursor-pointer">
            <img
              src="/assets/cover-3.webp"
              alt="Акційний банер"
              className="w-96 h-72 lg:w-[450px] lg:h-[320px] object-cover rounded-xl shadow-inner"
            />
          </div>
        </div>

        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-48 h-48 bg-purple-900 opacity-40 rounded-full blur-2xl"></div>
      </div>

      <Title
        title1={"Акційні"}
        title2={"Пропозиції"}
        titleStyles={"pb-10"}
        para={"Поспішайте придбати улюблені книги за зниженими цінами, поки вони є в наявності!"}
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'>
        {offerBooks.length > 0 ? (
          offerBooks
            .slice((currPage - 1) * itemsPerPage, currPage * itemsPerPage)
            .map((book) => (
              <Item key={book._id} book={book} />
            ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <h4 className="h3 text-slate-400 mb-2">Акційних товарів немає</h4>
          </div>
        )}
      </div>
      <div className="flexCenter flex-wrap gap-2 sm:gap-4 mt-14 mb-10">
        <button
          disabled={currPage === 1}
          onClick={() => setCurrPage((prev) => prev - 1)}
          className={`${currPage === 1 && "opacity-50 cursor-not-allowed"} btn-dark py-1 px-3`}
        >
          Попередня
        </button>

        {Array.from({ length: totalPages }, (_, index) => (
          <button
            key={index + 1}
            onClick={() => setCurrPage(index + 1)}
            className={`${currPage === index + 1 && "bg-secondary text-white"} btn-light py-1 px-3`}
          >
            {index + 1}
          </button>
        ))}

        <button
          disabled={currPage === totalPages}
          onClick={() => setCurrPage((prev) => prev + 1)}
          className={`${currPage === totalPages && "opacity-50 cursor-not-allowed"} btn-white bg-tertiary py-1 px-3`}
        >
          Наступна
        </button>
      </div>
    </div>
  )
}

export default Offers;