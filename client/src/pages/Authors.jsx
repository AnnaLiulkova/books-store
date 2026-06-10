import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Title from '../components/Title';
import { ShopContext } from '../context/ShopContext';

const Authors = () => {
  const { books } = useContext(ShopContext);
  
  const [currPage, setCurrPage] = useState(1);
  const itemsPerPage = 10; 

  const uniqueAuthors = [...new Set(books.flatMap(book => {
    if (!book.author) return [];
    if (typeof book.author === 'string') {
      return book.author.split(',').map(a => a.trim()).filter(a => a);
    }
    return [book.author];
  }))].sort();

  const totalPages = Math.ceil(uniqueAuthors.length / itemsPerPage);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currPage]);

  return (
    <div className='max-padd-container py-16 pt-28'>
      <Title 
        title1={"Наші"} 
        title2={"Автори"} 
        titleStyles={"pb-10"} 
        para={"Відкрийте для себе нових талановитих авторів та знайдіть їхні найкращі твори."} 
      />
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        {uniqueAuthors.length > 0 ? (
          uniqueAuthors
            .slice((currPage - 1) * itemsPerPage, currPage * itemsPerPage)
            .map((author, index) => {
              
              const authorBookCount = books.filter(b => {
                if (!b.author) return false;
                if (typeof b.author === 'string') {
                  return b.author.split(',').map(a => a.trim()).includes(author);
                }
                return false;
              }).length;

              return (
                <Link 
                  key={index} 
                  to={`/authors/${encodeURIComponent(author)}`}
                  className="bg-white border border-gray-100 p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-secondary transition-all flex flex-col items-center text-center group"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary flex items-center justify-center text-secondary text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 group-hover:bg-secondary group-hover:text-white transition-colors">
                    {author.charAt(0)}
                  </div>
                  
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-2">{author}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
                    Книг у каталозі: {authorBookCount}
                  </p>
                </Link>
              );
          })
        ) : (
          <p className="col-span-full text-center text-gray-500">Авторів не знайдено.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flexCenter flex-wrap gap-2 sm:gap-4 mt-14 mb-10">
            <button 
               disabled={currPage === 1} 
               onClick={() => setCurrPage((prev) => prev - 1)} 
               className={`${currPage === 1 && "opacity-50 cursor-not-allowed"} btn-dark py-1 px-3`}
            >
                Previous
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
              onClick={() => setCurrPage((prev) => prev - 1)} 
              className={`${currPage === totalPages && "opacity-50 cursor-not-allowed"} btn-white bg-tertiary py-1 px-3`}
            >
                Next
            </button>
        </div>
      )}
    </div>
  );
};

export default Authors;