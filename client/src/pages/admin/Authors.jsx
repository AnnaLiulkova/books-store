import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FaTrash, FaEdit, FaSearch } from 'react-icons/fa';

const Authors = () => {
  const [authors, setAuthors] = useState([]);
  const [newAuthor, setNewAuthor] = useState({ first_name: '', last_name: '', biography: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');

  const fetchAuthors = async () => {
    const res = await axios.get('http://localhost:5000/api/authors/all');
    if(res.data.success) setAuthors(res.data.data);
  };

  useEffect(() => { fetchAuthors(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (isEditing) {
            const res = await axios.post('http://localhost:5000/api/authors/edit', { ...newAuthor, id: editId });
            if (res.data.success) {
                toast.success("Дані оновлено!");
                setIsEditing(false);
                setEditId(null);
            } else {
                toast.error(res.data.message);
            }
        } else {
            const res = await axios.post('http://localhost:5000/api/authors/add', newAuthor);
            if (res.data.success) toast.success("Автор доданий!");
            else toast.error(res.data.message);
        }
        setNewAuthor({ first_name: '', last_name: '', biography: '' });
        fetchAuthors();
    } catch (error) {
        toast.error("Сталася помилка сервера");
    }
  };

  const handleEditClick = (author) => {
      setNewAuthor({ first_name: author.first_name, last_name: author.last_name, biography: author.biography || '' });
      setIsEditing(true);
      setEditId(author.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
      if(window.confirm("Ви впевнені, що хочете видалити цього автора?")) {
          const res = await axios.post('http://localhost:5000/api/authors/delete', { id });
          if(res.data.success) {
              toast.success("Автор видалений");
              fetchAuthors();
          } else {
              toast.error(res.data.message);
          }
      }
  };

  const filteredAuthors = authors.filter(author => {
      const fullName = `${author.first_name} ${author.last_name}`.toLowerCase();
      return fullName.includes(searchQuery.toLowerCase().trim());
  });

  return (
    <div className="px-6 py-8 w-full bg-primary rounded-xl overflow-y-scroll h-[97vh] m-2">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h3 className="h3 mb-0 text-slate-800">Автори</h3>
        
        <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex items-center gap-3 w-full sm:w-80">
            <FaSearch className="text-slate-400 ml-2" />
            <input 
                type="text"
                placeholder="Пошук (ім'я, прізвище)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full outline-none text-sm text-slate-700 bg-transparent"
            />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg mb-8 shadow-sm border border-slate-200">
        <h4 className="font-bold mb-4 text-slate-800">{isEditing ? "Редагувати автора" : "Додати нового автора"}</h4>
        <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="border border-slate-300 p-2 rounded outline-none focus:border-secondary text-sm" placeholder="Ім'я" required value={newAuthor.first_name} onChange={e => setNewAuthor({...newAuthor, first_name: e.target.value})} />
            <input className="border border-slate-300 p-2 rounded outline-none focus:border-secondary text-sm" placeholder="Прізвище" required value={newAuthor.last_name} onChange={e => setNewAuthor({...newAuthor, last_name: e.target.value})} />
            <textarea className="border border-slate-300 p-2 rounded col-span-2 outline-none focus:border-secondary resize-none text-sm" rows="3" placeholder="Біографія" value={newAuthor.biography} onChange={e => setNewAuthor({...newAuthor, biography: e.target.value})} />
            </div>
            <div className="flex gap-4 mt-4">
                <button type="submit" className="bg-secondary hover:bg-black text-white px-6 py-2 rounded transition-colors font-medium text-sm">
                    {isEditing ? "Зберегти зміни" : "Додати"}
                </button>
                {isEditing && (
                    <button type="button" onClick={() => { setIsEditing(false); setNewAuthor({ first_name: '', last_name: '', biography: '' }); }} className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-2 rounded transition-colors font-medium text-sm">
                        Скасувати
                    </button>
                )}
            </div>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-10">
        {filteredAuthors.length > 0 ? (
            filteredAuthors.map(a => (
            <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-start shadow-sm hover:shadow-md transition-shadow">
                <div>
                <p className="font-bold text-slate-800 text-lg">{a.first_name} {a.last_name}</p>
                <p className="text-sm text-slate-500 line-clamp-2 mt-1 pr-2">{a.biography || "Немає біографії"}</p>
                </div>
                <div className="flex gap-2 ml-2 flex-shrink-0">
                <button onClick={() => handleEditClick(a)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors"><FaEdit size={16} /></button>
                <button onClick={() => handleDelete(a.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"><FaTrash size={16} /></button>
                </div>
            </div>
            ))
        ) : (
            <p className="text-slate-500 col-span-full">Авторів за вашим запитом не знайдено.</p>
        )}
      </div>
    </div>
  );
};

export default Authors;