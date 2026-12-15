import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';
import { addToCart, closeDrawer, removeFromCart, updateCartQty } from '../../store/cartSlice';
import { pushToast } from '../../store/uiSlice';
import { formatPKR } from '../../utils/formatPKR';
import { MEDIA_CATALOG } from '../../assets/images/mediaCatalog';

export function ShoppingBagDrawer() {
  const { items, isDrawerOpen } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [dragOver, setDragOver] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + Number(i.pricePKR) * i.qty, 0);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const item = JSON.parse(raw);
      dispatch(addToCart(item));
      dispatch(pushToast({ type: 'info', message: `Dropped "${item.name}" into your bag!` }));
    } catch {}
  };

  return (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={() => dispatch(closeDrawer())}
      title={`Shopping Bag (${items.reduce((s, i) => s + i.qty, 0)})`}
      footer={
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem', fontWeight: 700 }}>
            <span>Subtotal</span>
            <span>{formatPKR(subtotal)}</span>
          </div>
          <Button
            style={{ width: '100%' }}
            disabled={items.length === 0}
            onClick={() => {
              dispatch(closeDrawer());
              navigate('/cart');
            }}
          >
            Proceed To Checkout <ArrowRight size={16} />
          </Button>
        </div>
      }
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragOver ? 'var(--accent-primary)' : 'var(--arc-border)'}`,
          borderRadius: 'var(--arc-radius-sm)',
          padding: '0.7rem',
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          marginBottom: '1rem',
          background: dragOver ? 'rgba(232,93,4,0.06)' : 'var(--bg-surface)',
        }}
      >
        Drag & drop customized ARC gear here to add to bag
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
          <p>Your shopping bag is empty.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              dispatch(closeDrawer());
              navigate('/shop');
            }}
          >
            Browse ARC Shop
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {items.map((item) => (
            <div
              key={item.key}
              style={{
                display: 'flex',
                gap: '0.75rem',
                paddingBottom: '0.9rem',
                borderBottom: '1px solid var(--arc-border)',
              }}
            >
              <img
                src={item.imageUrl || MEDIA_CATALOG.fallbacks.merch}
                alt={item.name}
                style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {[item.size, item.color, item.engraving ? `Engrave: "${item.engraving}"` : null]
                    .filter(Boolean)
                    .join(' • ')}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.45rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <button
                      type="button"
                      onClick={() => dispatch(updateCartQty({ key: item.key, qty: item.qty - 1 }))}
                      style={{ width: 24, height: 24, borderRadius: '6px', border: '1px solid var(--arc-border)', background: 'none', cursor: 'pointer' }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => dispatch(updateCartQty({ key: item.key, qty: item.qty + 1 }))}
                      style={{ width: 24, height: 24, borderRadius: '6px', border: '1px solid var(--arc-border)', background: 'none', cursor: 'pointer' }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                      {formatPKR(item.pricePKR * item.qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(item.key))}
                      aria-label="Remove item"
                      style={{ background: 'none', border: 'none', color: 'var(--status-danger)', cursor: 'pointer' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}
