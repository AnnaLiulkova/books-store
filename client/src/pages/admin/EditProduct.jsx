import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FaCloudUploadAlt, FaTrash } from "react-icons/fa"; // Прибрано FaStar
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [dbCategories, setDbCategories] = useState([]);
    const [dbLanguages, setDbLanguages] = useState([]);
    const [dbAuthors, setDbAuthors] = useState([]);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [offerPrice, setOfferPrice] = useState("");
    const [stock, setStock] = useState("");
    const [category, setCategory] = useState("");
    const [language, setLanguage] = useState("");
    const [popular, setPopular] = useState(false);
    const [isbn, setIsbn] = useState("");
    const [pages, setPages] = useState("");
    const [publicationYear, setPublicationYear] = useState("");
    
    const [selectedAuthors, setSelectedAuthors] = useState([]);
    const [images, setImages] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const metaRes = await axios.get('http://localhost:5000/api/metadata');
                if (metaRes.data.success) {
                    setDbCategories(metaRes.data.categories);
                    setDbLanguages(metaRes.data.languages);
                    setDbAuthors(metaRes.data.authors);
                }

                const bookRes = await axios.post('http://localhost:5000/api/books/single', { id });
                if (bookRes.data.success) {
                    const book = bookRes.data.data;
                    setName(book.name || "");
                    setDescription(book.description || "");
                    setPrice(book.price || "");
                    setOfferPrice(book.offerPrice || "");
                    setStock(book.stockQuantity || 0);
                    setIsbn(book.isbn || "");
                    setPages(book.pages || "");
                    setPublicationYear(book.publicationYear || "");
                    setPopular(book.popular || false);

                    const catMatch = metaRes.data.categories.find(c => c.name === book.category?.name);
                    if (catMatch) setCategory(catMatch.id);

                    const langMatch = metaRes.data.languages.find(l => l.name === book.language);
                    if (langMatch) setLanguage(langMatch.id);

                    if (book.authorsData) {
                        const authorIds = book.authorsData.map(a => {
                            const found = metaRes.data.authors.find(dbA => `${dbA.first_name} ${dbA.last_name}` === a.name);
                            return found ? found.id : null;
                        }).filter(id => id !== null);
                        setSelectedAuthors(authorIds);
                    }

                    setImages(book.image || []);
                } else {
                    toast.error("Книгу не знайдено");
                    navigate('/admin/list');
                }
            } catch (error) {
                console.error(error);
                toast.error("Помилка завантаження даних");
            }
        };
        fetchData();
    }, [id, navigate]);

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (images.length + files.length > 6) {
            toast.error("Максимум 6 зображень!");
            return;
        }
        setImages([...images, ...files]);
    };

    const removeImage = (indexToRemove) => {
        setImages(images.filter((_, index) => index !== indexToRemove));
    };

    const makeMainImage = (index) => {
        if (index === 0) return;
        const newImages = [...images];
        const temp = newImages[0];
        newImages[0] = newImages[index];
        newImages[index] = temp;
        setImages(newImages);
    };

    const handleAuthorToggle = (authorId) => {
        if (selectedAuthors.includes(authorId)) {
            setSelectedAuthors(selectedAuthors.filter(id => id !== authorId));
        } else {
            setSelectedAuthors([...selectedAuthors, authorId]);
        }
    };

    const onSubmitHandler = async (event) => {
        event.preventDefault();

        if (selectedAuthors.length === 0) {
            toast.error("Оберіть хоча б одного автора!");
            return;
        }

        try {
            const formData = new FormData();
            formData.append("id", id);
            formData.append("name", name);
            formData.append("description", description);
            formData.append("price", price);
            formData.append("offerPrice", offerPrice);
            formData.append("stock_quantity", stock);
            formData.append("category_id", category);
            formData.append("language_id", language);
            formData.append("popular", popular);
            formData.append("isbn", isbn);
            formData.append("pages", pages);
            formData.append("publicationYear", publicationYear);
            formData.append("authors", JSON.stringify(selectedAuthors));

            const existingUrls = [];
            images.forEach((img, index) => {
                if (typeof img === 'string') {
                    existingUrls.push({ url: img, position: index });
                } else {
                    formData.append("newImages", img);
                }
            });
            formData.append("existingImages", JSON.stringify(existingUrls));

            const response = await axios.post('http://localhost:5000/api/books/edit', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                toast.success("Книгу успішно оновлено!");
                navigate('/admin/list');
            } else {
                toast.error(response.data.message);
            }

        } catch (error) {
            console.error(error);
            toast.error("Помилка оновлення книги");
        }
    };

    return (
        <div className="px-2 sm:px-6 py-8 m-2 h-[97vh] bg-primary overflow-y-scroll lg:w-4/5 rounded-xl">
            
            <div className="flex justify-between items-center mb-6">
                <h3 className="h3 text-slate-800 mb-0">Редагувати книгу</h3>
            </div>

            <form onSubmit={onSubmitHandler} className="flex flex-col gap-6 max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="text-sm font-bold text-slate-700 mb-1 block">Назва книги *</label>
                        <input onChange={(e) => setName(e.target.value)} value={name} type="text" className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-md w-full outline-none focus:border-secondary" required />
                    </div>

                    <div className="col-span-2">
                        <label className="text-sm font-bold text-slate-700 mb-1 block">Опис *</label>
                        <textarea rows={4} onChange={(e) => setDescription(e.target.value)} value={description} className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-md w-full outline-none resize-none focus:border-secondary" required />
                    </div>

                    <div>
                        <label className="text-sm font-bold text-slate-700 mb-1 block">Категорія *</label>
                        <select onChange={(e) => setCategory(e.target.value)} value={category} className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md outline-none cursor-pointer focus:border-secondary" required>
                            <option value="" disabled>Оберіть категорію</option>
                            {dbCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-bold text-slate-700 mb-1 block">Мова видання *</label>
                        <select onChange={(e) => setLanguage(e.target.value)} value={language} className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md outline-none cursor-pointer focus:border-secondary" required>
                            <option value="" disabled>Оберіть мову</option>
                            {dbLanguages.map(lang => <option key={lang.id} value={lang.id}>{lang.name}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="text-sm font-bold text-slate-700 mb-2 block">Автори (можна обрати декілька) *</label>
                    <div className="h-32 overflow-y-scroll bg-slate-50 border border-slate-300 rounded-md p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {dbAuthors.map(author => (
                            <label key={author.id} className="flex items-center gap-2 cursor-pointer hover:bg-slate-100 p-1 rounded">
                                <input 
                                    type="checkbox" 
                                    className="accent-secondary w-4 h-4"
                                    checked={selectedAuthors.includes(author.id)}
                                    onChange={() => handleAuthorToggle(author.id)}
                                />
                                <span className="text-sm">{author.first_name} {author.last_name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <div>
                        <label className="text-xs font-bold text-slate-700 mb-1 block">Звичайна ціна *</label>
                        <input onChange={(e) => setPrice(e.target.value)} value={price} type="number" min="0" step="0.01" className="w-full px-3 py-2 border border-slate-300 rounded-md outline-none focus:border-secondary text-sm" required />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-700 mb-1 block">Акційна ціна</label>
                        <input onChange={(e) => setOfferPrice(e.target.value)} value={offerPrice} type="number" min="0" step="0.01" placeholder="Необов'язково" className="w-full px-3 py-2 border border-slate-300 rounded-md outline-none focus:border-secondary text-sm" />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-700 mb-1 block">Залишок (шт.) *</label>
                        <input onChange={(e) => setStock(e.target.value)} value={stock} type="number" min="0" className="w-full px-3 py-2 border border-slate-300 rounded-md outline-none focus:border-secondary text-sm" required />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-700 mb-1 block">ISBN *</label>
                        <input onChange={(e) => setIsbn(e.target.value)} value={isbn} type="text" className="w-full px-3 py-2 border border-slate-300 rounded-md outline-none focus:border-secondary text-sm" required />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-700 mb-1 block">Рік видання *</label>
                        <input onChange={(e) => setPublicationYear(e.target.value)} value={publicationYear} type="number" min="1900" max="2030" className="w-full px-3 py-2 border border-slate-300 rounded-md outline-none focus:border-secondary text-sm" required />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-700 mb-1 block">Сторінок *</label>
                        <input onChange={(e) => setPages(e.target.value)} value={pages} type="number" min="1" className="w-full px-3 py-2 border border-slate-300 rounded-md outline-none focus:border-secondary text-sm" required />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-bold text-slate-700">Галерея зображень (Макс. 6)</label>
                        <span className="text-xs text-slate-500">{images.length} / 6 завантажено</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg min-h-[160px]">
                        
                        {images.length < 6 && (
                            <label className="flex flex-col items-center justify-center w-28 h-36 bg-white border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-secondary transition-colors">
                                <FaCloudUploadAlt className="text-3xl text-slate-400 mb-2" />
                                <span className="text-xs text-slate-500 font-medium px-2 text-center">Додати фото</span>
                                <input type="file" multiple accept="image/*" hidden onChange={handleImageUpload} />
                            </label>
                        )}

                        {images.map((img, index) => {
                            const isUrl = typeof img === 'string';
                            const src = isUrl ? (img.startsWith('http') ? img : `http://localhost:5000${img}`) : URL.createObjectURL(img);
                            
                            return (
                                <div key={index} className={`relative w-28 h-36 rounded-lg overflow-hidden group border-2 ${index === 0 ? 'border-green-500 shadow-md' : 'border-slate-200'}`}>
                                    <img src={src} alt={`book-${index}`} className="w-full h-full object-cover" />
                                    
                                    {index === 0 && (
                                        <div className="absolute top-0 left-0 right-0 bg-green-500 text-white text-[10px] font-bold text-center py-1">
                                            ГОЛОВНА
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2">
                                        {index !== 0 && (
                                            <button type="button" onClick={() => makeMainImage(index)} className="bg-white text-slate-800 text-[10px] font-bold px-2 py-1 rounded hover:bg-green-100">
                                                Зробити головною
                                            </button>
                                        )}
                                        <button type="button" onClick={() => removeImage(index)} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600">
                                            <FaTrash size={12} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 p-3 border border-slate-200 rounded-lg w-fit">
                    <input onChange={() => setPopular((prev) => !prev)} checked={popular} type="checkbox" id="popular" className="w-4 h-4 cursor-pointer accent-secondary" />
                    <label htmlFor="popular" className="cursor-pointer select-none font-bold text-slate-700 flex items-center gap-1">
                        Зробити Хітом Продажу
                    </label>
                </div>

                <button type="submit" className="bg-secondary mt-2 py-4 rounded-lg w-full hover:bg-black transition-all font-bold text-white shadow-md text-lg">
                    Зберегти зміни
                </button>
            </form>
        </div>
    );
};

export default EditProduct;