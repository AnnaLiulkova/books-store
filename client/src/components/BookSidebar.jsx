import { useState, useRef, useEffect } from 'react';

const BookSidebar = ({
  selectedLanguages, setSelectedLanguages, availableLanguages,
  selectedAuthors, setSelectedAuthors, availableAuthors,
  inStock, setInStock, outOfStock, setOutOfStock, onlyDiscount, setOnlyDiscount,
  priceMin, setPriceMin, priceMax, setPriceMax,
  availableMinPrice, availableMaxPrice, onReset,
}) => {
  const trackRef = useRef(null);
  const [tempMin, setTempMin] = useState(priceMin);
  const [tempMax, setTempMax] = useState(priceMax);
  const [authorSearch, setAuthorSearch] = useState('');
  const [showAllAuthors, setShowAllAuthors] = useState(false);

  useEffect(() => { setTempMin(priceMin); }, [priceMin]);
  useEffect(() => { setTempMax(priceMax); }, [priceMax]);

  const minAllowed = availableMinPrice || 0;
  const maxAllowed = availableMaxPrice || 9999;
  const range = maxAllowed - minAllowed || 1;

  const parsedMin = tempMin !== '' ? Number(tempMin) : minAllowed;
  const parsedMax = tempMax !== '' ? Number(tempMax) : maxAllowed;
  const safeMin = Math.max(minAllowed, Math.min(parsedMin, maxAllowed));
  const safeMax = Math.min(maxAllowed, Math.max(parsedMax, minAllowed));
  const isPriceError = parsedMin > parsedMax;

  const leftPct  = Math.max(0, Math.min(100, ((safeMin - minAllowed) / range) * 100));
  const rightPct = Math.max(0, Math.min(100, 100 - ((safeMax - minAllowed) / range) * 100));

  const handlePriceInput = (setter) => (e) => setter(e.target.value.replace(/[^0-9]/g, ''));

  const handleTrackClick = (e) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1));
    const val = Math.round(minAllowed + pct * range);
    if (Math.abs(safeMin - val) <= Math.abs(safeMax - val)) setTempMin(val.toString());
    else setTempMax(val.toString());
  };

  const handlePriceBlur = (type) => {
    if (type === 'min' && tempMin !== '' && Number(tempMin) < minAllowed) setTempMin(minAllowed.toString());
    if (type === 'max' && tempMax !== '' && Number(tempMax) > maxAllowed) setTempMax(maxAllowed.toString());
  };

  const applyPrice = () => { if (!isPriceError) { setPriceMin(tempMin); setPriceMax(tempMax); } };
  
  const toggleLanguage = (lang) => setSelectedLanguages(p => p.includes(lang) ? p.filter(l => l !== lang) : [...p, lang]);
  const toggleAuthor = (author) => setSelectedAuthors(p => p.includes(author) ? p.filter(a => a !== author) : [...p, author]);

  const filteredAuthors = (availableAuthors || []).filter(a => a.name.toLowerCase().includes(authorSearch.toLowerCase()));
  const visibleAuthors = showAllAuthors ? filteredAuthors : filteredAuthors.slice(0, 8);

  const activeCount = [
    selectedLanguages?.length > 0, selectedAuthors?.length > 0, inStock, outOfStock, onlyDiscount, priceMin !== '' || priceMax !== '',
  ].filter(Boolean).length;

  return (
    <aside className="w-full lg:w-[260px] flex-shrink-0">
      
      {activeCount > 0 && (
        <button onClick={onReset} className="text-[13px] font-bold text-red-500 hover:text-red-700 transition-colors mb-5 flex items-center gap-1">
          ✕ Очистити всі фільтри
        </button>
      )}

      <SectionBlock title="Ціна">
        <div className="flex items-center gap-2 mb-6">
          <PriceInput value={tempMin} onChange={handlePriceInput(setTempMin)} onBlur={() => handlePriceBlur('min')} placeholder={minAllowed} />
          <span className="text-gray-300">—</span>
          <PriceInput value={tempMax} onChange={handlePriceInput(setTempMax)} onBlur={() => handlePriceBlur('max')} placeholder={maxAllowed} />
          <button onClick={applyPrice} disabled={isPriceError} className={`h-[38px] px-4 rounded-xl text-sm font-bold transition-all ${isPriceError ? 'bg-gray-100 text-gray-400' : 'bg-secondary text-white hover:opacity-90'}`}>Ok</button>
        </div>
        <div ref={trackRef} onClick={handleTrackClick} className="relative w-full h-[6px] bg-gray-200 rounded-full mb-4 cursor-pointer">
          <div className={`absolute h-full rounded-full ${isPriceError ? 'bg-red-400' : 'bg-secondary'}`} style={{ left: `${leftPct}%`, right: `${rightPct}%` }} />
          <input type="range" min={minAllowed} max={maxAllowed} value={safeMin} onChange={e => setTempMin(Math.min(Number(e.target.value), safeMax - 1).toString())} className="absolute w-full top-1/2 -translate-y-1/2 appearance-none bg-transparent pointer-events-none z-10 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-secondary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-md" />
          <input type="range" min={minAllowed} max={maxAllowed} value={safeMax} onChange={e => setTempMax(Math.max(Number(e.target.value), safeMin + 1).toString())} className="absolute w-full top-1/2 -translate-y-1/2 appearance-none bg-transparent pointer-events-none z-20 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-secondary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-md" />
        </div>
        <p className="text-[13px] text-gray-500 font-medium">Діапазон: {safeMin} грн — {safeMax} грн</p>
      </SectionBlock>

      <SectionBlock title="Наявність">
        <CheckRow label="В наявності" checked={inStock} onChange={() => setInStock(v => !v)} />
        <CheckRow label="Немає в наявності" checked={outOfStock} onChange={() => setOutOfStock(v => !v)} />
        <CheckRow label="Зі знижкою" checked={onlyDiscount} onChange={() => setOnlyDiscount(v => !v)} />
      </SectionBlock>

      {availableAuthors.length > 0 && (
        <SectionBlock title="Автор">
          <input type="text" value={authorSearch} onChange={e => setAuthorSearch(e.target.value)} placeholder="Шукати автора..." className="w-full border border-gray-200 rounded-xl px-4 py-2 text-[14px] outline-none focus:border-secondary mb-4 bg-white placeholder-gray-400" />
          <div className="flex flex-col">
            {visibleAuthors.map(author => (
              <CheckRow key={author.name} label={author.name} count={author.count} checked={selectedAuthors?.includes(author.name)} onChange={() => toggleAuthor(author.name)} />
            ))}
          </div>
          {filteredAuthors.length > 8 && (
            <button onClick={() => setShowAllAuthors(v => !v)} className="text-[13px] font-bold text-secondary mt-3 hover:underline text-left">
              {showAllAuthors ? 'Сховати' : `Показати ще (${filteredAuthors.length - 8})`}
            </button>
          )}
        </SectionBlock>
      )}

      {availableLanguages.length > 0 && (
        <SectionBlock title="Мова">
          {availableLanguages.map(lang => (
            <CheckRow key={lang.name} label={lang.name} count={lang.count} checked={selectedLanguages.includes(lang.name)} onChange={() => toggleLanguage(lang.name)} />
          ))}
        </SectionBlock>
      )}

    </aside>
  );
};

const SectionBlock = ({ title, children }) => (
  <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 mb-6">
    <h3 className="text-[17px] font-extrabold text-gray-900 mb-5">{title}</h3>
    {children}
  </div>
);

const PriceInput = ({ value, onChange, onBlur, placeholder }) => (
  <div className="flex-1 border border-gray-200 rounded-xl px-3 py-2 flex items-center focus-within:border-secondary transition-colors">
    <input type="text" value={value} onChange={onChange} onBlur={onBlur} placeholder={String(placeholder)} className="w-full outline-none text-[14px] font-bold text-gray-800 bg-transparent text-center" />
  </div>
);

const CheckRow = ({ label, count, checked, onChange }) => (
  <div onClick={onChange} className="flex items-center gap-3 cursor-pointer group py-1.5 w-full select-none">
    <div className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${checked ? 'bg-secondary border-secondary' : 'border-gray-300 group-hover:border-secondary'}`}>
      {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </div>
    
    <div className="flex items-center justify-between flex-1 min-w-0">
      <span className={`text-[14px] truncate transition-colors ${checked ? 'text-gray-900 font-bold' : 'text-gray-700 group-hover:text-black'}`}>
        {label}
      </span>
      {count !== undefined && <span className="text-[12px] text-gray-400 ml-2 flex-shrink-0">({count})</span>}
    </div>
  </div>
);

export default BookSidebar;