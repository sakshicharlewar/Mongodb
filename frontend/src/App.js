import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  Search, 
  UserPlus, 
  Trash2, 
  Edit3, 
  Sun, 
  Moon, 
  Users, 
  Clock, 
  BarChart3,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

const API_URL = 'http://localhost:5000';

const Avatar = ({ name }) => {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', 
    '#D4A5A5', '#9B59B6', '#3498DB', '#E67E22', '#2ECC71'
  ];
  const bgColor = useMemo(() => colors[Math.floor(Math.random() * colors.length)], [name]);

  return (
    <div className="avatar" style={{ backgroundColor: bgColor }}>
      {initials}
    </div>
  );
};

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true' || false;
  });
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'alphabetical'

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [darkMode]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/get`);
      setUsers(response.data);
    } catch (err) {
      toast.error('Failed to connect to backend server');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warn('Please enter a name');
      return;
    }

    try {
      if (editingUser) {
        const response = await axios.put(`${API_URL}/update/${editingUser._id}`, { name });
        setUsers(users.map(user => 
          user._id === editingUser._id ? response.data : user
        ));
        toast.success('User updated successfully! ✅');
        setEditingUser(null);
      } else {
        const response = await axios.post(`${API_URL}/add`, { name });
        setUsers([response.data, ...users]);
        toast.success('User added successfully! 🎉');
      }
      setName('');
    } catch (err) {
      toast.error('Error processing request');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/delete/${id}`);
      setUsers(users.filter(user => user._id !== id));
      toast.info('User removed ❌');
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const filteredAndSortedUsers = useMemo(() => {
    let result = users.filter(user => 
      user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'alphabetical') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [users, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const total = users.length;
    const recent = users.filter(u => {
      const day = 24 * 60 * 60 * 1000;
      return (new Date() - new Date(u.createdAt)) < day;
    }).length;
    return { total, recent };
  }, [users]);

  return (
    <div className={`app-wrapper ${darkMode ? 'dark' : ''}`}>
      <ToastContainer position="top-right" autoClose={3000} theme={darkMode ? 'dark' : 'light'} />
      
      <div className="app-container">
        <header className="main-header">
          <div className="header-top">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="logo-section"
            >
              <h1>User Hub <span>PRO</span></h1>
            </motion.div>
            
            <button 
              className="theme-toggle" 
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Dashboard Analytics */}
        <section className="stats-grid">
          <motion.div whileHover={{ y: -5 }} className="stat-card glass">
            <div className="stat-icon users"><Users size={24} /></div>
            <div className="stat-info">
              <h3>Total Users</h3>
              <p>{stats.total}</p>
            </div>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="stat-card glass">
            <div className="stat-icon recent"><Clock size={24} /></div>
            <div className="stat-info">
              <h3>Recently Added</h3>
              <p>{stats.recent}</p>
            </div>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="stat-card glass">
            <div className="stat-icon status"><BarChart3 size={24} /></div>
            <div className="stat-info">
              <h3>Status</h3>
              <p>Active</p>
            </div>
          </motion.div>
        </section>

        <div className="content-grid">
          {/* Add Form Section */}
          <div className="form-section">
            <div className="glass card form-card">
              <div className="card-header">
                <UserPlus size={20} />
                <h2>Quick Add</h2>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="Enter full name..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary">
                    {editingUser ? 'Update' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* List Section */}
          <div className="list-section">
            <div className="glass card list-card">
              <div className="list-controls">
                <div className="search-box">
                  <Search size={18} />
                  <input 
                    type="text" 
                    placeholder="Search users..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select 
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="alphabetical">A - Z</option>
                </select>
              </div>

              <div className="scrollable-list">
                <AnimatePresence mode='popLayout'>
                  {loading ? (
                    <div className="loader-container">
                      <div className="spinner"></div>
                      <p>Fetching Users...</p>
                    </div>
                  ) : filteredAndSortedUsers.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="empty-state"
                    >
                      <AlertCircle size={48} />
                      <p>{searchQuery ? 'No matching users found' : 'Start by adding a user!'}</p>
                    </motion.div>
                  ) : (
                    <div className="user-list">
                      {filteredAndSortedUsers.map((user) => (
                        <motion.div
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          key={user._id}
                          className="user-item-new"
                        >
                          <div className="user-info">
                            <Avatar name={user.name} />
                            <div>
                              <span className="name">{user.name}</span>
                              <span className="date">{new Date(user.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="actions">
                            <button 
                              onClick={() => {
                                setEditingUser(user);
                                setName(user.name);
                              }}
                              className="action-btn edit"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDelete(user._id)}
                              className="action-btn delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="modal-overlay">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="modal-content glass"
            >
              <div className="modal-header">
                <h2>Edit Profile</h2>
                <button onClick={() => setEditingUser(null)}><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
                <div className="modal-actions">
                  <button type="button" onClick={() => setEditingUser(null)} className="btn btn-secondary">Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
