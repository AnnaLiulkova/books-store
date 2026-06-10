import React, { useEffect, useState } from 'react';
import Title from './Title';
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import Item from "./Item";
import axios from 'axios';

const PopularBooks = () => {
   const [popularBooks, setPopularBooks] = useState([]);
   const [loading, setLoading] = useState(true);
   
   useEffect(() => {
      const fetchPopularBooks = async () => {
         try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/books?sort=popular&limit=6');
            
            if (Array.isArray(response.data)) {
               setPopularBooks(response.data);
            } else if (response.data && Array.isArray(response.data.books)) {
               setPopularBooks(response.data.books);
            } else if (response.data && Array.isArray(response.data.data)) {
               setPopularBooks(response.data.data);
            } else {
               console.error("Бекенд повернув дані не в масиві:", response.data);
               setPopularBooks([]);
            }
         } catch (error) {
            console.error("Помилка завантаження популярних книг", error);
            setPopularBooks([]);
         } finally {
            setLoading(false);
         }
      };

      fetchPopularBooks();
   }, []);

  // Якщо дані ще вантажаться або масив порожній — нічого не рендеримо, щоб не ламати інтерфейс
  if (loading || !Array.isArray(popularBooks) || popularBooks.length === 0) {
     return null;
  }

  return ( 
   <section className='max-padd-container py-16'>
      <Title title1={"Популярні"} title2={"Книги"} titleStyles={"pb-10"} para={"Перегляньте наші бестселери, які обирають найчастіше..."}/>
      <Swiper 
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        breakpoints={{
          355: { slidesPerView: 2, spaceBetween: 20 },
          655: { slidesPerView: 3, spaceBetween: 30 },
          955: { slidesPerView: 4, spaceBetween: 30 },
          1255: { slidesPerView: 5, spaceBetween: 30 },
        }}
        modules={[Autoplay]}
        className="min-h-[350px]"
      >
        {popularBooks.map((book) => (
          <SwiperSlide key={book._id || book.id}>
              <Item book={book}/>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default PopularBooks;