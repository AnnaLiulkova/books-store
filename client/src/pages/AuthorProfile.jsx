import React, { useContext, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Title from '../components/Title';
import { ShopContext } from '../context/ShopContext';
import Item from '../components/Item';

const AuthorProfile = () => {
  const { authorName } = useParams();
  const { books } = useContext(ShopContext);

  const decodedName = decodeURIComponent(authorName);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!token) {
        toast.error("Будь ласка, увійдіть у свій акаунт, щоб оформити замовлення!");
        setShowUserLogin(true);
        return;
    }

    try {
        let orderItems = [];
        for (const items in cartItems) {
            if (cartItems[items] > 0) {
                const itemInfo = books.find(book => book._id === items);
                if (itemInfo) {
                    orderItems.push({
                        _id: itemInfo._id,
                        name: itemInfo.name,
                        price: itemInfo.offerPrice && itemInfo.offerPrice > 0 ? itemInfo.offerPrice : itemInfo.price,
                        quantity: cartItems[items]
                    });
                }
            }
        }

        if (orderItems.length === 0) {
            toast.error("Ваш кошик порожній");
            return;
        }

        let orderData = {
            address: formData,
            items: orderItems,
            amount: getCartAmount() + delivery_charges,
            paymentMethod: method
        };

        const response = await fetch(backendUrl + '/api/orders/place', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();

        if (data.success) {
            setCartItems({});
            navigate('/my-orders');
            toast.success("Замовлення успішно оформлено!");
        } else {
            toast.error(data.message);
        }

    } catch (error) {
        console.log(error);
        toast.error("Помилка під час оформлення замовлення");
    }
};

  const authorBooks = books.filter(book => {
    if (!book.author) return false;
    return book.author.split(',').map(a => a.trim()).includes(decodedName);
  });

  let biography = "Біографія автора зараз оновлюється. Тут будуть представлені цікаві факти про письменника, його шлях у літературі та найвідоміші досягнення.";

  const bookWithAuthor = books.find(b => b.authorsData && b.authorsData.some(a => a.name === decodedName));
  if (bookWithAuthor) {
    const authorObj = bookWithAuthor.authorsData.find(a => a.name === decodedName);
    if (authorObj && authorObj.biography) {
      biography = authorObj.biography;
    }
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [decodedName]);

  return (
    <div className='max-padd-container py-16 pt-20'>
      <p className='text-sm text-gray-400 mb-8'>
        <Link to={'/'} className="hover:text-secondary transition-colors">Головна</Link>
        {' / '}
        <Link to={'/authors'} className="hover:text-secondary transition-colors">Автори</Link>
        {' / '}
        <span className="text-gray-600 font-medium">{decodedName}</span>
      </p>

      <div className="bg-primary rounded-3xl p-8 mb-12 flex items-center gap-8 shadow-sm">
        <div className="w-32 h-32 rounded-full bg-white flex-shrink-0 flex items-center justify-center text-secondary text-5xl font-black shadow-sm">
          {decodedName.charAt(0)}
        </div>
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">{decodedName}</h1>
          <p className="text-gray-600 max-w-3xl leading-relaxed">
            {biography}
          </p>
        </div>
      </div>

      <Title title1={"Книги"} title2={"Автора"} titleStyles={"pb-8"} />
      
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'>
        {authorBooks.length > 0 ? (
          authorBooks.map((book) => (
            <Item key={book._id} book={book} />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-500">У цього автора ще немає доданих книг.</p>
        )}
      </div>
    </div>
  );
};

export default AuthorProfile;