import React, { useContext, useEffect, useState } from 'react';
import Title from '../components/Title';
import { ShopContext } from '../context/ShopContext';
import Item from '../components/Item';

const Bestsellers = () => {
    const { books } = useContext(ShopContext);
    const [currPage, setCurrPage] = useState(1);
    const itemsPerPage = 10;
    const popularBooks = books.filter(book => book.popular === true);
    const totalPages = Math.ceil(popularBooks.length / itemsPerPage);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currPage]);

    return (
        <div className='max-padd-container py-16 pt-20'>
            <Title
                title1={"Хіти"}
                title2={"Продажу"}
                titleStyles={"pb-10"}
                para={"Найпопулярніші книги нашого магазину, які обирають тисячі читачів."}
            />

            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'>
                {popularBooks.length > 0 ? (
                    popularBooks
                        .slice((currPage - 1) * itemsPerPage, currPage * itemsPerPage)
                        .map((book) => (
                            <Item key={book._id} book={book} />
                        ))
                ) : (
                    <div className="col-span-full flex flex-col items-center justify-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <h4 className="h3 text-slate-400 mb-2">Хіти продажу ще не визначені</h4>
                    </div>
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
                        onClick={() => setCurrPage((prev) => prev + 1)}
                        className={`${currPage === totalPages && "opacity-50 cursor-not-allowed"} btn-white bg-tertiary py-1 px-3`}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default Bestsellers;