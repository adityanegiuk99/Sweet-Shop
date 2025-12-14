import { useState, useEffect } from 'react';
import api from '../api';
import SweetCard from '../components/SweetCard';
import { useAuth } from '../context/AuthContext';
import { Search, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

// Simple Modal for Add/Edit could be implemented or inline form. 
// For simplicity, I'll use a simple prompt logic or basic conditional rendering form.
// Actually, creating a separate component for Modal is better.

const Dashboard = () => {
    const [sweets, setSweets] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);

    // For Admin actions
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSweet, setEditingSweet] = useState(null);

    // Form state
    const [formData, setFormData] = useState({ name: '', category: '', price: '', quantity: '' });

    useEffect(() => {
        fetchSweets();
    }, [searchTerm]);

    const fetchSweets = async () => {
        try {
            const endpoint = searchTerm ? `/sweets/search?q=${searchTerm}` : '/sweets';
            const res = await api.get(endpoint);
            setSweets(res.data);
        } catch (error) {
            toast.error('Failed to load sweets');
        } finally {
            setLoading(false);
        }
    };

    const handlePurchase = async (id, quantity) => {
        try {
            await api.post(`/sweets/${id}/purchase`, { quantity });
            toast.success('Purchase successful!');
            fetchSweets();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Purchase failed');
        }
    };

    // Admin Actions
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await api.delete(`/sweets/${id}`);
            toast.success('Sweet deleted');
            fetchSweets();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    const handleEdit = (sweet) => {
        setEditingSweet(sweet);
        setFormData({
            name: sweet.name,
            category: sweet.category,
            price: sweet.price,
            quantity: sweet.quantity
        });
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingSweet(null);
        setFormData({ name: '', category: '', price: '', quantity: '' });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price),
                quantity: parseInt(formData.quantity)
            };

            if (editingSweet) {
                await api.put(`/sweets/${editingSweet.id}`, payload);
                toast.success('Sweet updated');
            } else {
                await api.post('/sweets', payload);
                toast.success('Sweet created');
            }
            setIsModalOpen(false);
            fetchSweets();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search size={20} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search sweets..."
                        className="input"
                        style={{ paddingLeft: '2.5rem' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {user?.role === 'ADMIN' && (
                    <button className="btn btn-primary" onClick={handleCreate}>
                        <Plus size={20} style={{ marginRight: '0.5rem' }} /> Add Sweet
                    </button>
                )}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                    {sweets.map(sweet => (
                        <SweetCard
                            key={sweet.id}
                            sweet={sweet}
                            onPurchase={handlePurchase}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                    {sweets.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No sweets found. {user?.role === 'ADMIN' && 'Add some!'}
                        </div>
                    )}
                </div>
            )}

            {/* Basic Modal Implementation */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }} onClick={() => setIsModalOpen(false)}>
                    <div className="card" style={{ width: '400px', maxWidth: '90vw' }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ marginTop: 0 }}>{editingSweet ? 'Edit Sweet' : 'Add New Sweet'}</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input type="text" placeholder="Name" className="input" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            <input type="text" placeholder="Category" className="input" required value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <input type="number" placeholder="Price" step="0.01" className="input" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                                <input type="number" placeholder="Quantity" className="input" required value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, border: '1px solid var(--border)' }} onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
