import { useState, useRef, useEffect } from 'react';

const sortOptions = [
  { id: 'popular',    label: 'За популярністю' },
  { id: 'price-asc',  label: 'За зростанням ціни' },
  { id: 'price-desc', label: 'За спаданням ціни' },
  { id: 'newest',     label: 'Від нових до старих' },
  { id: 'oldest',     label: 'Від старих до нових' },
];

const BookFilterBar = ({ 
  sort, setSort, totalCount, onReset,
  priceMin, priceMax, setPriceMin, setPriceMax,
  selectedLanguages, setSelectedLanguages,
  selectedAuthors, setSelectedAuthors,
  inStock, setInStock, outOfStock, setOutOfStock, onlyDiscount, setOnlyDiscount
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const closeDropdown = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', closeDropdown);
    return () => document.removeEventListener('mousedown', closeDropdown);
  }, []);

  const activeSortLabel = sortOptions.find(o => o.id === sort)?.label || 'За замовчуванням';

  const activeChips = [
    { condition: priceMin || priceMax, label: `Ціна: ${priceMin || '0'} - ${priceMax || '...'} грн`, remove: () => { setPriceMin(''); setPriceMax(''); } },
    { condition: inStock, label: 'В наявності', remove: () => setInStock(false) },
    { condition: outOfStock, label: 'Немає в наявності', remove: () => setOutOfStock(false) },
    { condition: onlyDiscount, label: 'Зі знижкою', remove: () => setOnlyDiscount(false) },
    ...selectedAuthors.map(author => ({ condition: true, label: author, remove: () => setSelectedAuthors(p => p.filter(a => a !== author)) })),
    ...selectedLanguages.map(lang => ({ condition: true, label: lang, remove: () => setSelectedLanguages(p => p.filter(l => l !== lang)) }))
  ].filter(chip => chip.condition);

  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
        <p className="text-[15px] text-gray-600">
          Знайдено книг: <span className="font-bold text-gray-900">{totalCount}</span>
        </p>

        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center gap-2">
            <span className="text-[14px] text-gray-500 hidden md:block">Сортування:</span>
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center justify-between min-w-[210px] border border-gray-200 rounded-xl px-4 py-2 text-[14px] font-bold text-gray-800 bg-white hover:border-secondary transition-colors shadow-sm"
            >
              {activeSortLabel}
              <svg className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 9l-7 7-7-7" /></svg>
            </button>
          </div>

          {open && (
            <div className="absolute right-0 top-[calc(100%+6px)] bg-white border border-gray-100 rounded-2xl shadow-xl py-1 min-w-[210px] z-50 overflow-hidden">
              {sortOptions.map(opt => (
                <div
                  key={opt.id}
                  onClick={() => { setSort(opt.id); setOpen(false); }}
                  className={`flex items-center justify-between px-4 py-2.5 cursor-pointer text-[14px] hover:bg-gray-50 ${sort === opt.id ? 'text-secondary font-bold' : 'text-gray-600'}`}
                >
                  {opt.label}
                  {sort === opt.id && <svg className="w-4 h-4 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M5 13l4 4L19 7" /></svg>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-2">
          <button onClick={onReset} className="text-[13px] font-bold text-red-500 hover:text-red-700 transition-colors mr-2">
            Очистити все ×
          </button>
          
          {activeChips.map((chip, index) => (
            <div key={index} className="flex items-center gap-1.5 bg-secondary text-white px-3 py-1 rounded-full text-[13px] font-medium shadow-sm">
              <span>{chip.label}</span>
              <button onClick={chip.remove} className="hover:text-red-200 font-bold transition-colors">
                 <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="3"><path d="M2 2l8 8M2 10l8-8" /></svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookFilterBar;