import React, { useContext, useState, useEffect } from 'react';
import Title from '../components/Title';
import Item from '../components/Item';
import BookFilterBar from '../components/BookFilterBar';
import BookSidebar from '../components/BookSidebar';
import { ShopContext } from '../context/ShopContext';

const Shop = () => {
  const { categories, searchQuery, backendUrl } = useContext(ShopContext);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [sort, setSort]                           = useState('popular');
  const [selectedCategory, setSelectedCategory]   = useState('all');
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedAuthors, setSelectedAuthors]     = useState([]);
  const [inStock, setInStock]                     = useState(false);
  const [outOfStock, setOutOfStock]               = useState(false);
  const [onlyDiscount, setOnlyDiscount]           = useState(false);
  const [priceMin, setPriceMin]                   = useState('');
  const [priceMax, setPriceMax]                   = useState('');
  const [currPage, setCurrPage]                   = useState(1);
  const itemsPerPage = 10;

  const { books: allBooksCache } = useContext(ShopContext);

  const availableMinPrice = allBooksCache.length ? Math.floor(Math.min(...allBooksCache.map(b => Number(b.offerPrice || b.price) || 0))) : 0;
  const availableMaxPrice = allBooksCache.length ? Math.ceil(Math.max(...allBooksCache.map(b => Number(b.offerPrice || b.price) || 0))) : 9999;
  
  const availableLanguages = [...new Set(allBooksCache.map(b => b.language).filter(Boolean))].map(lang => ({
     name: lang, 
     count: allBooksCache.filter(b => b.language === lang).length 
  }));

  const availableAuthors = (() => {
    const map = {};
    allBooksCache.forEach(b => {
      if (b.author) b.author.split(',').forEach(a => {
        const name = a.trim();
        if (name) map[name] = (map[name] || 0) + 1;
      });
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
  })();

  useEffect(() => {
    const fetchFilteredBooks = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (selectedCategory !== 'all') params.append('category', selectedCategory);
        if (selectedLanguages.length > 0) params.append('languages', selectedLanguages.join(','));
        if (selectedAuthors.length > 0) params.append('authors', selectedAuthors.join(','));
        if (inStock) params.append('inStock', 'true');
        if (outOfStock) params.append('outOfStock', 'true');
        if (onlyDiscount) params.append('onlyDiscount', 'true');
        if (priceMin) params.append('priceMin', priceMin);
        if (priceMax) params.append('priceMax', priceMax);
        if (sort) params.append('sort', sort);

        const response = await fetch(`${backendUrl}/api/books?${params.toString()}`);
        const data = await response.json();
        
        if (data.success) {
          setFilteredBooks(data.data);
          setCurrPage(1);
        }
      } catch (error) {
        console.error("Помилка фільтрації:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFilteredBooks();
  }, [
    searchQuery, selectedCategory, selectedLanguages, selectedAuthors, 
    inStock, outOfStock, onlyDiscount, priceMin, priceMax, sort, backendUrl
  ]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [currPage]);

  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);

  const handleReset = () => {
    setSort('popular'); setSelectedCategory('all'); setSelectedLanguages([]);
    setSelectedAuthors([]); setInStock(false); setOutOfStock(false); setOnlyDiscount(false);
    setPriceMin(''); setPriceMax('');
  };

  return (
    <div className='max-padd-container py-16 pt-28 bg-white min-h-screen'>
      <Title title1={"Всі"} title2={"Книги"} titleStyles={"pb-6"} />
      <div className="flex flex-wrap gap-3 mb-10">
        <button onClick={() => setSelectedCategory('all')} className={`px-5 py-2.5 rounded-2xl text-[14px] font-bold transition-all shadow-sm border ${selectedCategory === 'all' ? 'bg-secondary text-white border-secondary' : 'bg-white text-gray-700 border-gray-200 hover:border-secondary hover:text-secondary'}`}>
          Всі категорії
        </button>
        {categories.map((cat) => (
          <button key={cat._id} onClick={() => setSelectedCategory(cat.name)} className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[14px] font-bold transition-all shadow-sm border ${selectedCategory === cat.name ? 'bg-secondary text-white border-secondary' : 'bg-white text-gray-700 border-gray-200 hover:border-secondary hover:text-secondary'}`}>
            {cat.image && <img src={cat.image} alt={cat.name} className="w-5 h-5 object-contain" />}
            {cat.name}
          </button>
        ))}
      </div>

      <div className='flex flex-col lg:flex-row gap-8 items-start'>
        
        <BookSidebar
          selectedLanguages={selectedLanguages} setSelectedLanguages={setSelectedLanguages} availableLanguages={availableLanguages}
          selectedAuthors={selectedAuthors} setSelectedAuthors={setSelectedAuthors} availableAuthors={availableAuthors}
          inStock={inStock} setInStock={setInStock}
          outOfStock={outOfStock} setOutOfStock={setOutOfStock}
          onlyDiscount={onlyDiscount} setOnlyDiscount={setOnlyDiscount}
          priceMin={priceMin} setPriceMin={setPriceMin}
          priceMax={priceMax} setPriceMax={setPriceMax}
          availableMinPrice={availableMinPrice} availableMaxPrice={availableMaxPrice}
          onReset={handleReset}
        />

        <div className='flex-1 min-w-0'>
          <BookFilterBar 
            sort={sort} setSort={setSort} totalCount={filteredBooks.length}
            selectedLanguages={selectedLanguages} setSelectedLanguages={setSelectedLanguages}
            selectedAuthors={selectedAuthors} setSelectedAuthors={setSelectedAuthors}
            inStock={inStock} setInStock={setInStock} outOfStock={outOfStock} setOutOfStock={setOutOfStock}
            onlyDiscount={onlyDiscount} setOnlyDiscount={setOnlyDiscount}
            priceMin={priceMin} priceMax={priceMax} setPriceMin={setPriceMin} setPriceMax={setPriceMax}
            onReset={handleReset}
          />

          {isLoading ? (
             <div className="py-20 text-center text-gray-400 font-medium text-lg">Завантаження...</div>
          ) : (
            <>
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6'>
                {filteredBooks.length > 0 ? (
                  filteredBooks.slice((currPage - 1) * itemsPerPage, currPage * itemsPerPage).map((book) => <Item key={book._id} book={book} />)
                ) : (
                  <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-gray-300">
                    <p className="text-gray-500 font-bold text-lg mb-2">За вашим запитом нічого не знайдено</p>
                    <button onClick={handleReset} className="text-sm text-secondary hover:underline">Скинути всі фільтри</button>
                  </div>
                )}
              </div>
              
              {totalPages > 1 && (
                <div className="flexCenter flex-wrap gap-2 sm:gap-4 mt-14 mb-10">
                  <button disabled={currPage === 1} onClick={() => setCurrPage((prev) => prev - 1)} className={`${currPage === 1 && "opacity-50 cursor-not-allowed"} btn-dark py-1 px-3`}>Previous</button>
                  {Array.from({ length: totalPages }, (_, index) => (
                    <button key={index + 1} onClick={() => setCurrPage(index + 1)} className={`${currPage === index + 1 && "bg-secondary text-white"} btn-light py-1 px-3`}>{index + 1}</button>
                  ))}
                  <button disabled={currPage === totalPages} onClick={() => setCurrPage((prev) => prev + 1)} className={`${currPage === totalPages && "opacity-50 cursor-not-allowed"} btn-white bg-tertiary py-1 px-3`}>Next</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;