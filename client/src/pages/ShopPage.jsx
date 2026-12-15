import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Search, ShoppingBag, GripVertical } from 'lucide-react';
import api from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { addToCart, openDrawer } from '../store/cartSlice';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatPKR } from '../utils/formatPKR';

export function ShopPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState('best');
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 280);

  // Detail & Lab 03 Configurator state
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('ARC Orange');
  const [engraving, setEngraving] = useState('');
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const previewRef = useRef(null);

  useEffect(() => {
    if (slug) {
      api.get(`/shop/${slug}`).then((r) => {
        const p = r.data.product;
        setProduct(p);
        setSize(p.sizes?.[0] || 'M');
        setColor(p.colors?.[0] || 'ARC Orange');
      }).catch(() => setProduct(null));
    } else {
      api
        .get(`/shop?sort=${sort}&q=${encodeURIComponent(debouncedQ)}`)
        .then((r) => setProducts(r.data.products || []))
        .catch(() => {});
    }
  }, [slug, sort, debouncedQ]);

  const handleMouseMove = (e) => {
    if (!previewRef.current) return;
    const rect = previewRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, active: true });
  };

  const handleDragStart = (e) => {
    if (!product) return;
    const payload = {
      id: product._id,
      name: product.name,
      pricePKR: product.pricePKR,
      size,
      color,
      engraving,
      imageUrl: product.imageUrl,
    };
    e.dataTransfer.setData('application/json', JSON.stringify(payload));
    dispatch(openDrawer());
  };

  const handleProtectedCopy = (e) => {
    e.preventDefault();
    dispatch(pushToast({ type: 'warning', message: 'Official ARC merch description is copy-protected.' }));
  };

  if (slug) {
    if (!product) return <div className="arc-container arc-section">Loading product...</div>;
    return (
      <div className="arc-container arc-section">
        <Button variant="outline" size="sm" onClick={() => navigate('/shop')} style={{ marginBottom: '1.25rem' }}>
          ← Back to Shop
        </Button>
        <div className="arc-grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
          {/* Lab 03 Interactive Configurator Preview (mousemove spotlight + draggable) */}
          <div
            ref={previewRef}
            draggable
            onDragStart={handleDragStart}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-card)',
              overflow: 'hidden',
              border: '1px solid var(--arc-border)',
              cursor: 'grab',
            }}
          >
            <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '420px', objectFit: 'cover' }} />
            {spotlight.active && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background: `radial-gradient(circle 140px at ${spotlight.x}% ${spotlight.y}%, rgba(255,255,255,0.28), transparent 70%)`,
                }}
              />
            )}
            {engraving && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '3.2rem',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(17,24,39,0.84)',
                  color: '#FACC15',
                  padding: '0.35rem 0.9rem',
                  borderRadius: '999px',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  fontSize: '0.85rem',
                }}
              >
                {engraving.toUpperCase()}
              </div>
            )}
            <div
              style={{
                background: 'var(--bg-dark-bar)',
                color: '#fff',
                padding: '0.6rem 1rem',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <GripVertical size={15} /> Drag this customized card into the Shopping Bag drawer!
            </div>
          </div>

          <Card style={{ padding: '1.75rem' }}>
            <Badge>{product.category}</Badge>
            <h1 style={{ marginTop: '0.5rem' }}>{product.name}</h1>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--accent-primary)', margin: '0.5rem 0 1rem' }}>
              {formatPKR(product.pricePKR)}
            </div>

            <p
              onCopy={handleProtectedCopy}
              onCut={handleProtectedCopy}
              style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', userSelect: 'none' }}
            >
              {product.description}
            </p>

            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Size</label>
                  <button
                    type="button"
                    onClick={() => setSizeChartOpen(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Size Chart
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {(product.sizes || ['M']).map((s) => (
                    <Button key={s} size="sm" variant={size === s ? 'dark' : 'outline'} onClick={() => setSize(s)}>
                      {s}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Colorway</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {(product.colors || ['ARC Orange']).map((c) => (
                    <Button key={c} size="sm" variant={color === c ? 'primary' : 'outline'} onClick={() => setColor(c)}>
                      {c}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  <label>Custom Jersey / Gear Engraving (Optional)</label>
                  <span style={{ color: 'var(--text-muted)' }}>{engraving.length}/16</span>
                </div>
                <input
                  className="arc-input"
                  maxLength={16}
                  placeholder="e.g. SOHAIL 2027"
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                />
              </div>
            </div>

            <Button
              style={{ width: '100%' }}
              onClick={() =>
                dispatch(
                  addToCart({
                    id: product._id,
                    name: product.name,
                    pricePKR: product.pricePKR,
                    size,
                    color,
                    engraving,
                    imageUrl: product.imageUrl,
                  })
                )
              }
            >
              <ShoppingBag size={17} /> Add to Bag — {formatPKR(product.pricePKR)}
            </Button>
          </Card>
        </div>

        <Modal isOpen={sizeChartOpen} onClose={() => setSizeChartOpen(false)} title="ARC Merch Size Guide">
          <table className="arc-table">
            <thead>
              <tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr>
            </thead>
            <tbody>
              <tr><td>S</td><td>38</td><td>27</td></tr>
              <tr><td>M</td><td>40</td><td>28</td></tr>
              <tr><td>L</td><td>42</td><td>29</td></tr>
              <tr><td>XL</td><td>44</td><td>30</td></tr>
            </tbody>
          </table>
        </Modal>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">OFFICIAL GEAR</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem', marginBottom: '1.5rem' }}>Attock Run Club Shop</h1>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--arc-border)', borderRadius: '8px', padding: '0 0.75rem', minWidth: '280px' }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            className="arc-input"
            style={{ border: 'none', outline: 'none' }}
            placeholder="Search singlets, caps, belts..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <select className="arc-select" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="best">Best Match</option>
          <option value="newest">Newest</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="price_asc">Price: Low to High</option>
        </select>
      </div>

      {products.length === 0 ? (
        <Card style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No item in the list.
        </Card>
      ) : (
        <div className="arc-grid-3">
          {products.map((p) => (
            <Card key={p._id} hoverable>
              <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '220px', objectFit: 'cover' }} />
              <div style={{ padding: '1.2rem' }}>
                <Badge tone="gray">{p.category}</Badge>
                <h3 style={{ marginTop: '0.45rem' }}>{p.name}</h3>
                <div style={{ fontWeight: 800, color: 'var(--accent-primary)', margin: '0.4rem 0 0.9rem' }}>
                  {formatPKR(p.pricePKR)}
                </div>
                <Button style={{ width: '100%' }} onClick={() => navigate(`/product/${p.slug}`)}>
                  Customize &amp; Buy
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
