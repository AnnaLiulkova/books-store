import React from 'react'
import Hero from '../components/Hero'
import Categories from '../components/Categories'
import NewArrivals from '../components/NewArrivals'
import PopularBooks from '../components/PopularBooks'

const Home = () => {
  return (
    <>
      <Hero />
      <Categories />
      <PopularBooks />
      <NewArrivals />
    </>
  )
}

export default Home