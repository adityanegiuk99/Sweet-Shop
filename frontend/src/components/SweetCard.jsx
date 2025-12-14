import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Edit, Trash2, Plus } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const SweetCard = ({ sweet, onPurchase, onEdit, onDelete }) => {
    const { user } = useAuth();
    const [qty, setQty] = useState(1);

    const handlePurchase = () => {
        onPurchase(sweet.id, qty);
    };

    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{sweet.name}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {sweet.category}
                    </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--primary)' }}>
                        ${sweet.price}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: sweet.quantity > 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {sweet.quantity > 0 ? `${sweet.quantity} in stock` : 'Out of Stock'}
                    </div>
                </div>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {user?.role === 'ADMIN' ? (
                    <>
                        <button className="btn" style={{ flex: 1, border: '1px solid var(--border)' }} onClick={() => onEdit(sweet)}>
                            <Edit size={16} style={{ marginRight: '0.5rem' }} /> Edit
                        </button>
                        <button className="btn btn-danger" onClick={() => onDelete(sweet.id)}>
                            <Trash2 size={16} />
                        </button>
                    </>
                ) : (
                    <>
                        <input
                            type="number"
                            min="1"
                            max={sweet.quantity}
                            value={qty}
                            onChange={(e) => setQty(parseInt(e.target.value))}
                            style={{ width: '60px', padding: '0.25rem 0.5rem' }}
                            disabled={sweet.quantity === 0}
                            className="input"
                        />
                        <button
                            className="btn btn-primary"
                            style={{ flex: 1 }}
                            onClick={handlePurchase}
                            disabled={sweet.quantity === 0}
                        >
                            <ShoppingCart size={16} style={{ marginRight: '0.5rem' }} />
                            Purchase
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default SweetCard;
