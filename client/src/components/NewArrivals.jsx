import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import Item from "./Item";

const NewArrivals = () => {

  const [newArrivals, setNewArrivals] = useState([]);
  const { books } = useContext(ShopContext);

  useEffect(() => {
    if (books && books.length > 0) {
      const shuffled = [...books].sort(() => 0.5 - Math.random());
      setNewArrivals(shuffled.slice(0, 6));
    }
  }, [books]);

  return (
    <section className='max-padd-container py-16'>
      <Title 
        title1={"Також"} 
        title2={"Читають"} 
        titleStyles={"pb-10"} 
        para={"Ознайомтеся з нашими найсвіжішими книжковими новинками: свіжі ідеї, захопливі сюжети та яскраві авторські голоси."}
      />
      
      <Swiper 
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        breakpoints={{
          355: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
          655: {
            slidesPerView: 3,
            spaceBetween: 30,
          },
          955: {
            slidesPerView: 4,
            spaceBetween: 30,
          },
          1255: {
            slidesPerView: 5,
            spaceBetween: 30,
          },
        }}
        modules={[Autoplay]}
        className="min-h-[350px]"
      >
        {newArrivals.map((book) => (
          <SwiperSlide key={book._id || book.id}>
             <Item book={book} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default NewArrivals;