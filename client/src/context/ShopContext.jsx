import React, { createContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from "react-hot-toast";

export const ShopContext = createContext()

const ShopContextProvider = ({ children }) => {
    const navigate = useNavigate()
    const [books, setBooks] = useState([])
    const [categories, setCategories] = useState([])
    const [token, setToken] = useState(localStorage.getItem('token') || "")
    const [user, setUser] = useState(null)
    const [cartItems, setCartItems] = useState({})
    const currency = "UAH ";
    const delivery_charges = 100
    const [isAdmin, setIsAdmin] = useState(false)
    const [showUserLogin, setShowUserLogin] = useState(false);
    const backendUrl = "http://localhost:5000";

    const [searchQuery, setSearchQuery] = useState("")
    const [priceMin, setPriceMin] = useState("")
    const [priceMax, setPriceMax] = useState("")
    const [selectedLanguages, setSelectedLanguages] = useState([])
    const [selectedAuthors, setSelectedAuthors] = useState([])
    const [onlyDiscount, setOnlyDiscount] = useState(false)
    const [inStock, setInStock] = useState(false)
    const [outOfStock, setOutOfStock] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [sort, setSort] = useState("popular")

    const fetchCategories = async () => {
        try {
            const response = await fetch(backendUrl + '/api/categories');
            const data = await response.json();
            if (data.success) setCategories(data.data);
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchUserProfile = async () => {
            if (!token) {
                setUser(null);
                return;
            }
            try {
                const response = await fetch(backendUrl + '/api/user/me', {
                    method: 'GET',
                    headers: { 'token': token }
                });
                const data = await response.json();

                if (data.success && data.user) {
                    setUser(data.user);
                } else {
                    localStorage.removeItem('token');
                    setToken("");
                    setUser(null);
                }
            } catch (error) {
                console.error("Помилка завантаження профілю користувача:", error);
            }
        };

        fetchUserProfile();
    }, [token, backendUrl]);
    useEffect(() => {
        const fetchFilteredBooks = async () => {
            try {
                let url = `${backendUrl}/api/books?search=${encodeURIComponent(searchQuery)}&priceMin=${priceMin}&priceMax=${priceMax}&sort=${sort}`;

                if (selectedLanguages.length > 0) url += `&languages=${selectedLanguages.join(',')}`;
                if (selectedAuthors.length > 0) url += `&authors=${selectedAuthors.join(',')}`;
                if (onlyDiscount) url += `&discount=true`;
                if (inStock) url += `&inStock=true`;
                if (outOfStock) url += `&outOfStock=true`;

                const response = await fetch(url);
                const data = await response.json();

                if (data.success) {
                    setBooks(data.books || data.data || []);
                    setTotalCount(data.totalCount || (data.books || data.data || []).length);
                }
            } catch (error) {
                console.error("Помилка фільтрації/пошуку книг:", error);
                toast.error("Помилка оновлення каталогу");
            }
        };

        const delayDebounceFn = setTimeout(() => {
            fetchFilteredBooks();
        }, 400);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, priceMin, priceMax, selectedLanguages, selectedAuthors, onlyDiscount, inStock, outOfStock, sort]);

    const resetFilters = () => {
        setSearchQuery("");
        setPriceMin("");
        setPriceMax("");
        setSelectedLanguages([]);
        setSelectedAuthors([]);
        setOnlyDiscount(false);
        setInStock(false);
        setOutOfStock(false);
        setSort("popular");
    };

    const loginUser = async (email, password) => {
        try {
            const response = await fetch(backendUrl + '/api/user/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (data.success) {
                setToken(data.token);
                localStorage.setItem('token', data.token);
                setUser(data.user);
                setShowUserLogin(false);
                toast.success("Login Successful");
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    const registerUser = async (firstName, lastName, phone, email, password) => {
        try {
            const response = await fetch(backendUrl + '/api/user/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    phone,
                    email,
                    password
                })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Помилка реєстрації");
            }

            if (data.success) {
                setToken(data.token);
                localStorage.setItem('token', data.token);
                setUser(data.user);
                setShowUserLogin(false);
                toast.success("Реєстрація успішна");
            } else {
                throw new Error(data.message || "Помилка реєстрації");
            }
        } catch (error) {
            throw error;
        }
    }

    const logout = () => {
        setToken("");
        localStorage.removeItem('token');
        setUser(null);
        setCartItems({});
        navigate("/");
        toast.success("Logged out");
    }

    const addToCart = (itemId, quantity = 1) => {
        const bookToAdd = books.find((book) => book._id === itemId);
        const currentQuantityInCart = cartItems[itemId] || 0;
        const newTotalQuantity = currentQuantityInCart + quantity;
        if (newTotalQuantity > bookToAdd.stockQuantity) {
            alert(`Вибачте, на складі залишилось лише ${bookToAdd.stockQuantity} примірників цієї книги.`);
            return;
        }

        setCartItems((prev) => ({
            ...prev,
            [itemId]: newTotalQuantity
        }));
    };

    const getCartCount = () => {
        let totalCount = 0;
        for (const items in cartItems) {
            if (cartItems[items] > 0) {
                totalCount += cartItems[items];
            }
        }
        return totalCount;
    }

    const updateQuantity = (itemId, quantity) => {
        let cartData = structuredClone(cartItems);
        cartData[itemId] = quantity;
        setCartItems(cartData);
    }

    const getCartAmount = () => {
        let totalAmount = 0;
        for (const itemId in cartItems) {
            if (cartItems[itemId] > 0) {
                let itemInfo = books.find((book) => book._id === itemId);
                if (itemInfo) {
                    let price = (itemInfo.offerPrice && itemInfo.offerPrice > 0) ? itemInfo.offerPrice : itemInfo.price;
                    totalAmount += price * cartItems[itemId];
                }
            }
        }
        return totalAmount;
    };

    const value = {
        books, categories, navigate, currency, delivery_charges,
        cartItems, setCartItems, addToCart, getCartCount, updateQuantity, getCartAmount,
        searchQuery, setSearchQuery,
        priceMin, setPriceMin, priceMax, setPriceMax,
        selectedLanguages, setSelectedLanguages, selectedAuthors, setSelectedAuthors,
        onlyDiscount, setOnlyDiscount, inStock, setInStock, outOfStock, setOutOfStock,
        totalCount, setTotalCount, sort, setSort, resetFilters,
        token, setToken, user, loginUser, registerUser, logout,
        showUserLogin, setShowUserLogin, isAdmin, setIsAdmin, backendUrl
    }

    return (
        <ShopContext.Provider value={value}>
            {children}
        </ShopContext.Provider>
    )
}

export default ShopContextProvider;