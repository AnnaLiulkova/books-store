import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import Item from "./Item";

const RelatedBooks = ({ book, id, type = "category", title1, title2 }) => {
  const [relatedBooks, setRelatedBooks] = useState([]);
  const { books } = useContext(ShopContext);

  useEffect(() => {
    if (books.length > 0 && book) {
      let booksCopy = books.slice();
      
      if (type === "category") {
        booksCopy = booksCopy.filter((item) => item.category === book.category && id !== item._id);
      } else if (type === "author") {
        const currentAuthors = book.author ? book.author.split(',').map(a => a.trim()) : [];
        booksCopy = booksCopy.filter((item) => {
          if (id === item._id || !item.author) return false;
          const itemAuthors = item.author.split(',').map(a => a.trim());
          return itemAuthors.some(a => currentAuthors.includes(a)); 
        });
      }

      setRelatedBooks(booksCopy.slice(0, 6));
    }
  }, [books, id, book, type]); 

  if (relatedBooks.length === 0) return null;

  return (
    <section className='py-8'>
      <Title title1={title1} title2={title2} para="" titleStyles={"pb-8"}/>
      
      <Swiper 
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        breakpoints={{
          355: { slidesPerView: 2, spaceBetween: 20 },
          655: { slidesPerView: 3, spaceBetween: 30 },
          955: { slidesPerView: 4, spaceBetween: 30 },
          1255: { slidesPerView: 5, spaceBetween: 30 },
        }}
        modules={[Autoplay]}
        className="min-h-83.25"
      >
        {relatedBooks.map((bookItem) => (
          <SwiperSlide key={bookItem._id}>
            <Item book={bookItem} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  )
}

export default RelatedBooks;