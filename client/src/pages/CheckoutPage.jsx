import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Banknote, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { clearCart, clearRaceCheckout } from '../store/cartSlice';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { LottieBadge } from '../components/media/LottieBadge';
import { formatPKR } from '../utils/formatPKR';
import { formatCNICInput, formatPKPhoneInput, validateCNIC, validatePKPhone } from '../utils/validators';

const emptyRunner = (category = '10 Km', pricePKR = 2000) => ({
  category,
  pricePKR,
  runnerName: '',
  fatherName: '',
  email: '',
  phonePK: '',
  whatsappOptIn: { announcements: true, raceUpdates: true },
  city: 'Attock',
  nationality: 'Pakistani',
  cnic: '',
  age: 22,
  gender: 'Male',
  emergencyContact: '',
  buyShirt: false,
  shirtSize: 'M',
});

export function CheckoutPage({ cartView = false }) {
  const { items, checkoutEventSlug, checkoutTickets, accessCode, discountPercent } = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState(cartView ? 1 : 2);
  const [event, setEvent] = useState(null);
  const [runners, setRunners] = useState(() =>
    checkoutTickets.length > 0
      ? checkoutTickets.map((t) => emptyRunner(t.category, t.pricePKR))
      : [emptyRunner()]
  );
  const [errors, setErrors] = useState({});
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);
  const [scrolledBottom, setScrolledBottom] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Payment Gateway State
  const [paymentMode, setPaymentMode] = useState('cod'); // 'cod' | 'online'
  const [onlineTab, setOnlineTab] = useState('stripe'); // 'stripe' | 'easypaisa'
  const [processingPay, setProcessingPay] = useState(false);
  const [cardForm, setCardForm] = useState({ holder: '', number: '', expiry: '', cvc: '' });
  const [easypaisaForm, setEasypaisaForm] = useState({ mobileNumber: '', cnicLast4: '' });

  const [shopCustomer, setShopCustomer] = useState({
    customerName: user?.name || '',
    email: user?.email || '',
    phonePK: '',
    address: 'Attock Stadium Pickup',
  });

  useEffect(() => {
    const targetSlug = checkoutEventSlug || 'attock-marathon-2027';
    api.get(`/events/${targetSlug}`).then((r) => setEvent(r.data.event)).catch(() => {});
  }, [checkoutEventSlug]);

  const updateRunner = (idx, field, val) => {
    setRunners((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const handleBlur = (idx, field, value) => {
    let msg = '';
    if (field === 'phonePK' && !validatePKPhone(value)) msg = 'Must be 11 digits starting with 03 (03YYXXXXXXX)';
    if (field === 'cnic' && !validateCNIC(value)) msg = 'Format must be XXXXX-XXXXXXX-X';
    setErrors((e) => ({ ...e, [`${idx}_${field}`]: msg }));
  };

  const handleResetForm = (e) => {
    e.preventDefault();
    setRunners((prev) => prev.map((r) => emptyRunner(r.category, r.pricePKR)));
    setErrors({});
    dispatch(pushToast({ type: 'info', message: 'Runner form reset.' }));
  };

  const handleDisclaimerScroll = (e) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 12) {
      setScrolledBottom(true);
    }
  };

  const isShopCheckout = cartView && items.length > 0;
  const raceSubtotal = runners.reduce((s, r) => s + Number(r.pricePKR) + (r.buyShirt ? 1500 : 0), 0);
  const raceDiscount = Math.round((raceSubtotal * discountPercent) / 100);
  const shippingCost = deliveryMethod === 'shipping' ? 350 : 0;
  const raceTotal = Math.max(0, raceSubtotal - raceDiscount + shippingCost);
  const shopTotal = items.reduce((s, i) => s + Number(i.pricePKR) * i.qty, 0);
  const activeTotal = isShopCheckout ? shopTotal : raceTotal;

  const processPaymentAndOrder = async () => {
    if (!isShopCheckout && !user) {
      dispatch(pushToast({ type: 'warning', message: 'Please login first to receive your Digital BIB.' }));
      navigate('/login');
      return;
    }

    setProcessingPay(true);
    try {
      let paymentMethod = 'cod';
      let paymentStatus = 'pending_cod';
      let transactionRef = '';

      if (paymentMode === 'online') {
        if (onlineTab === 'stripe') {
          if (!cardForm.holder.trim() || cardForm.number.replace(/\s/g, '').length < 12) {
            dispatch(pushToast({ type: 'error', message: 'Please enter valid cardholder name and card number.' }));
            setProcessingPay(false);
            return;
          }
          const intentRes = await api.post('/payments/create-intent', {
            amountPKR: activeTotal,
            description: isShopCheckout ? 'ARC Merch Order' : `ARC Race Registration (${event?.title || 'Event'})`,
          });
          const confirmRes = await api.post('/payments/stripe/confirm', {
            paymentIntentId: intentRes.data.paymentIntentId,
            cardNumber: cardForm.number,
          });
          paymentMethod = confirmRes.data.paymentMethod;
          paymentStatus = confirmRes.data.paymentStatus;
          transactionRef = confirmRes.data.transactionRef;
        } else {
          const initRes = await api.post('/payments/easypaisa/initiate', {
            mobileNumber: easypaisaForm.mobileNumber,
            cnicLast4: easypaisaForm.cnicLast4,
            amountPKR: activeTotal,
          });
          const verifyRes = await api.post('/payments/easypaisa/verify', {
            transactionRef: initRes.data.transactionRef,
          });
          paymentMethod = 'easypaisa';
          paymentStatus = verifyRes.data.paymentStatus;
          transactionRef = verifyRes.data.transactionRef;
        }
      }

      if (isShopCheckout) {
        const { data } = await api.post('/orders/shop', {
          ...shopCustomer,
          paymentMethod,
          paymentStatus,
          transactionRef,
          items: items.map((i) => ({
            productId: i.id,
            name: i.name,
            size: i.size,
            color: i.color,
            engraving: i.engraving,
            qty: i.qty,
            pricePKR: i.pricePKR,
          })),
        });
        dispatch(clearCart());
        setCompletedOrder({ shopOrder: data.order });
        setStep(4);
        dispatch(pushToast({ type: 'info', message: 'Order confirmed!' }));
      } else {
        const { data } = await api.post('/orders', {
          eventId: event._id,
          tickets: runners,
          deliveryMethod,
          deliveryAddress,
          accessCode,
          disclaimerAccepted,
          paymentMethod,
          paymentStatus,
          transactionRef,
        });
        setCompletedOrder(data.order);
        dispatch(clearRaceCheckout());
        setStep(4);
        dispatch(pushToast({ type: 'info', message: 'Registration confirmed! Digital BIB issued.' }));
      }
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Checkout failed' }));
    } finally {
      setProcessingPay(false);
    }
  };

  const receiptOrder = completedOrder?.shopOrder || completedOrder;

  return (
    <div className="arc-container arc-section">
      {/* Stepper */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {['1. Cart', '2. Your details', '3. Payment', '4. Done'].map((label, idx) => {
          const num = idx + 1;
          return (
            <Badge key={label} tone={step === num ? 'orange' : step > num ? 'green' : 'gray'}>
              {label}
            </Badge>
          );
        })}
      </div>

      {/* Step 1: Shop Cart Review */}
      {step === 1 && (
        <Card style={{ padding: '1.5rem' }}>
          <h2>Shopping Cart ({items.length} items)</h2>
          {items.length === 0 ? (
            <div style={{ padding: '1.5rem 0' }}>
              <p style={{ color: 'var(--text-muted)' }}>No merch items in cart. Register for a race or browse ARC Shop.</p>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <Button onClick={() => navigate('/shop')}>Go to Shop</Button>
                <Button variant="outline" onClick={() => setStep(2)}>Race Registration</Button>
              </div>
            </div>
          ) : (
            <div>
              {items.map((i) => (
                <div key={i.key} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--arc-border)' }}>
                  <div>
                    <strong>{i.name}</strong> × {i.qty}
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{i.size} {i.color}</div>
                  </div>
                  <strong>{formatPKR(i.pricePKR * i.qty)}</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', fontWeight: 800, fontSize: '1.15rem' }}>
                <span>Total</span>
                <span>{formatPKR(shopTotal)}</span>
              </div>
              <Button style={{ marginTop: '1.25rem' }} onClick={() => setStep(2)}>
                Proceed to Details
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Step 2: Runner Details or Shop Customer Details */}
      {step === 2 && isShopCheckout && (
        <Card style={{ padding: '1.5rem', maxWidth: '640px' }}>
          <h2>Delivery Details (Merch Order)</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep(3);
            }}
            style={{ display: 'grid', gap: '0.9rem', marginTop: '1rem' }}
          >
            <input className="arc-input" required placeholder="Full Name" value={shopCustomer.customerName} onChange={(e) => setShopCustomer({ ...shopCustomer, customerName: e.target.value })} />
            <input className="arc-input" type="email" required placeholder="Email" value={shopCustomer.email} onChange={(e) => setShopCustomer({ ...shopCustomer, email: e.target.value })} />
            <input className="arc-input" required placeholder="PK Mobile (03YYXXXXXXX)" value={shopCustomer.phonePK} onChange={(e) => setShopCustomer({ ...shopCustomer, phonePK: formatPKPhoneInput(e.target.value) })} />
            <input className="arc-input" required placeholder="Delivery Address" value={shopCustomer.address} onChange={(e) => setShopCustomer({ ...shopCustomer, address: e.target.value })} />
            <Button type="submit">Continue to Payment ({formatPKR(shopTotal)})</Button>
          </form>
        </Card>
      )}

      {step === 2 && !isShopCheckout && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setStep(3);
          }}
          onReset={handleResetForm}
        >
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {runners.map((r, idx) => (
              <Card key={idx} style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3>Runner #{idx + 1} ({r.category})</h3>
                  <Badge>{formatPKR(r.pricePKR)}</Badge>
                </div>

                <div className="arc-grid-2" style={{ gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Full Name *</label>
                    <input className="arc-input" required value={r.runnerName} onChange={(e) => updateRunner(idx, 'runnerName', e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Father Name *</label>
                    <input className="arc-input" required value={r.fatherName} onChange={(e) => updateRunner(idx, 'fatherName', e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Email *</label>
                    <input className="arc-input" type="email" required value={r.email} onChange={(e) => updateRunner(idx, 'email', e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>PK Cell (03YYXXXXXXX) *</label>
                    <input
                      className="arc-input"
                      required
                      placeholder="03001234567"
                      value={r.phonePK}
                      onChange={(e) => updateRunner(idx, 'phonePK', formatPKPhoneInput(e.target.value))}
                      onBlur={(e) => handleBlur(idx, 'phonePK', e.target.value)}
                    />
                    {errors[`${idx}_phonePK`] && <small style={{ color: 'var(--status-danger)' }}>{errors[`${idx}_phonePK`]}</small>}
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>CNIC (XXXXX-XXXXXXX-X) *</label>
                    <input
                      className="arc-input"
                      required
                      placeholder="37101-1234567-1"
                      value={r.cnic}
                      onChange={(e) => updateRunner(idx, 'cnic', formatCNICInput(e.target.value))}
                      onBlur={(e) => handleBlur(idx, 'cnic', e.target.value)}
                    />
                    {errors[`${idx}_cnic`] && <small style={{ color: 'var(--status-danger)' }}>{errors[`${idx}_cnic`]}</small>}
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Emergency Contact *</label>
                    <input
                      className="arc-input"
                      required
                      placeholder="03007654321"
                      value={r.emergencyContact}
                      onChange={(e) => updateRunner(idx, 'emergencyContact', formatPKPhoneInput(e.target.value))}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>City</label>
                    <input className="arc-input" value={r.city} onChange={(e) => updateRunner(idx, 'city', e.target.value)} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Age</label>
                      <input className="arc-input" type="number" min={10} max={95} value={r.age} onChange={(e) => updateRunner(idx, 'age', Number(e.target.value))} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Gender</label>
                      <select className="arc-select" value={r.gender} onChange={(e) => updateRunner(idx, 'gender', e.target.value)}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.86rem' }}>
                    <input
                      type="checkbox"
                      checked={r.whatsappOptIn.announcements}
                      onChange={(e) =>
                        updateRunner(idx, 'whatsappOptIn', { ...r.whatsappOptIn, announcements: e.target.checked })
                      }
                    />
                    WhatsApp Club Announcements
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.86rem' }}>
                    <input
                      type="checkbox"
                      checked={r.whatsappOptIn.raceUpdates}
                      onChange={(e) =>
                        updateRunner(idx, 'whatsappOptIn', { ...r.whatsappOptIn, raceUpdates: e.target.checked })
                      }
                    />
                    WhatsApp Race-Day Updates
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.86rem', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={r.buyShirt}
                      onChange={(e) => updateRunner(idx, 'buyShirt', e.target.checked)}
                    />
                    Want to buy official race shirt? (+PKR 1,500)
                  </label>
                  {r.buyShirt && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <select
                        className="arc-select"
                        style={{ width: 'auto' }}
                        value={r.shirtSize}
                        onChange={(e) => updateRunner(idx, 'shirtSize', e.target.value)}
                      >
                        {['XS', 'S', 'M', 'L', 'XL'].map((sz) => (
                          <option key={sz} value={sz}>{sz}</option>
                        ))}
                      </select>
                      <Button type="button" variant="outline" size="sm" onClick={() => setSizeChartOpen(true)}>
                        Size Chart
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}

            <Card style={{ padding: '1.25rem' }}>
              <h3>Delivery / BIB Collection Method</h3>
              <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <input type="radio" checked={deliveryMethod === 'pickup'} onChange={() => setDeliveryMethod('pickup')} />
                  Pick up at event day / Attock Stadium (PKR 0)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <input type="radio" checked={deliveryMethod === 'shipping'} onChange={() => setDeliveryMethod('shipping')} />
                  Standard Shipping (PKR 350)
                </label>
              </div>
              {deliveryMethod === 'shipping' && (
                <input
                  className="arc-input"
                  style={{ marginTop: '0.75rem' }}
                  placeholder="Enter delivery street address in Attock / Kamra / Hazro..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              )}
            </Card>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <Button type="reset" variant="outline">Reset Form</Button>
              <Button type="submit">Continue to Payment ({formatPKR(raceTotal)})</Button>
            </div>
          </div>
        </form>
      )}

      {/* Step 3: Organized Payment Gateway (COD + Stripe Card / Easypaisa) */}
      {step === 3 && (
        <Card style={{ padding: '1.75rem', maxWidth: '700px' }}>
          <h2>3. Payment Method &amp; Confirmation</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Total Payable: <strong style={{ color: 'var(--accent-primary)', fontSize: '1.25rem' }}>{formatPKR(activeTotal)}</strong>
          </p>

          {/* Top-level selectable payment methods */}
          <div className="arc-grid-2" style={{ gap: '0.85rem', marginBottom: '1.25rem' }}>
            <button
              type="button"
              onClick={() => setPaymentMode('cod')}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                border: paymentMode === 'cod' ? '2px solid var(--accent-primary)' : '1px solid var(--arc-border)',
                background: paymentMode === 'cod' ? 'rgba(232,93,4,0.06)' : 'var(--bg-surface)',
                textAlign: 'left',
                cursor: 'pointer',
                color: 'var(--text-primary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <Banknote size={18} color="var(--accent-primary)" /> Cash on Delivery / Pay at Event Day
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Pay cash at BIB pickup or upon courier delivery.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMode('online')}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                border: paymentMode === 'online' ? '2px solid var(--accent-primary)' : '1px solid var(--arc-border)',
                background: paymentMode === 'online' ? 'rgba(232,93,4,0.06)' : 'var(--bg-surface)',
                textAlign: 'left',
                cursor: 'pointer',
                color: 'var(--text-primary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <ShieldCheck size={18} color="var(--accent-primary)" /> Online Payment (Card / Easypaisa)
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Instant confirmation via Stripe Card or Easypaisa Mobile.
              </div>
            </button>
          </div>

          {/* Online Payment Sub-Tabs */}
          {paymentMode === 'online' && (
            <div style={{ border: '1px solid var(--arc-border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.25rem', background: 'var(--bg-surface)' }}>
              <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <Button type="button" size="sm" variant={onlineTab === 'stripe' ? 'dark' : 'outline'} onClick={() => setOnlineTab('stripe')}>
                  <CreditCard size={15} /> Debit / Credit Card (Stripe)
                </Button>
                <Button type="button" size="sm" variant={onlineTab === 'easypaisa' ? 'dark' : 'outline'} onClick={() => setOnlineTab('easypaisa')}>
                  <Smartphone size={15} /> Easypaisa Mobile Account
                </Button>
              </div>

              {onlineTab === 'stripe' ? (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <input
                    className="arc-input"
                    placeholder="Cardholder Name"
                    value={cardForm.holder}
                    onChange={(e) => setCardForm({ ...cardForm, holder: e.target.value })}
                  />
                  <input
                    className="arc-input"
                    placeholder="Card Number (16 digits)"
                    maxLength={19}
                    value={cardForm.number}
                    onChange={(e) => setCardForm({ ...cardForm, number: e.target.value })}
                  />
                  <div className="arc-grid-2" style={{ gap: '0.75rem' }}>
                    <input
                      className="arc-input"
                      placeholder="MM / YY"
                      maxLength={7}
                      value={cardForm.expiry}
                      onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })}
                    />
                    <input
                      className="arc-input"
                      placeholder="CVC"
                      maxLength={4}
                      value={cardForm.cvc}
                      onChange={(e) => setCardForm({ ...cardForm, cvc: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <input
                    className="arc-input"
                    placeholder="Easypaisa Mobile Number (03XXXXXXXXX)"
                    maxLength={11}
                    value={easypaisaForm.mobileNumber}
                    onChange={(e) => setEasypaisaForm({ ...easypaisaForm, mobileNumber: formatPKPhoneInput(e.target.value) })}
                  />
                  <input
                    className="arc-input"
                    placeholder="CNIC Last 4 Digits (e.g. 4567)"
                    maxLength={4}
                    value={easypaisaForm.cnicLast4}
                    onChange={(e) => setEasypaisaForm({ ...easypaisaForm, cnicLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  />
                </div>
              )}
            </div>
          )}

          {!isShopCheckout && (
            <div style={{ margin: '1rem 0' }}>
              <Button
                type="button"
                variant={disclaimerAccepted ? 'outline' : 'dark'}
                onClick={() => setDisclaimerOpen(true)}
              >
                {disclaimerAccepted ? '✓ Waiver Accepted' : 'Read & Accept Race Waiver'}
              </Button>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
            <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
            <Button
              disabled={processingPay || (!isShopCheckout && !disclaimerAccepted)}
              onClick={processPaymentAndOrder}
            >
              {processingPay
                ? 'Processing...'
                : paymentMode === 'cod'
                ? 'Place Order (Pay on Delivery / Event Day)'
                : `Pay ${formatPKR(activeTotal)} & Confirm`}
            </Button>
          </div>
        </Card>
      )}

      {/* Step 4: Done + Payment Receipt + Digital BIB */}
      {step === 4 && completedOrder && (
        <Card style={{ padding: '2rem', textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
          <LottieBadge path="/lottie/finish-confetti.json" size={110} />
          <h2 style={{ marginTop: '0.5rem' }}>You’re on the start line!</h2>
          {completedOrder.shopOrder ? (
            <p style={{ color: 'var(--text-muted)' }}>
              Merch Order #{completedOrder.shopOrder._id.slice(-6).toUpperCase()} confirmed for{' '}
              {formatPKR(completedOrder.shopOrder.totalPKR)}.
            </p>
          ) : (
            <div style={{ marginTop: '1rem' }}>
              {completedOrder.tickets.map((t, i) => (
                <div
                  key={i}
                  style={{
                    background: 'var(--bg-dark-bar)',
                    color: '#fff',
                    padding: '1.25rem',
                    borderRadius: '12px',
                    marginBottom: '0.85rem',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 800 }}>
                    {completedOrder.verificationStatus === 'verified'
                      ? 'OFFICIAL DIGITAL BIB'
                      : 'DIGITAL BIB • PENDING VERIFICATION'}
                  </div>
                  <div style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '0.06em' }}>{t.bibNumber}</div>
                  <div>{t.runnerName} • {t.category}</div>
                </div>
              ))}
              {completedOrder.rewardCode40Pct && (
                <Badge tone="yellow">40% Photo Reward Code: {completedOrder.rewardCode40Pct}</Badge>
              )}
            </div>
          )}

          {receiptOrder && (
            <div
              style={{
                marginTop: '1.25rem',
                padding: '1rem',
                background: 'var(--bg-surface)',
                borderRadius: '10px',
                border: '1px solid var(--arc-border)',
                textAlign: 'left',
                fontSize: '0.86rem',
                display: 'grid',
                gap: '0.35rem',
              }}
            >
              <div><strong>Payment Method:</strong> {String(receiptOrder.paymentMethod || 'cod').toUpperCase()}</div>
              <div>
                <strong>Payment Status:</strong>{' '}
                <Badge tone={receiptOrder.paymentStatus === 'paid' ? 'green' : 'yellow'}>
                  {receiptOrder.paymentStatus === 'paid' ? 'PAID' : 'PENDING COD'}
                </Badge>
              </div>
              {receiptOrder.transactionRef && (
                <div><strong>Transaction Ref:</strong> <code>{receiptOrder.transactionRef}</code></div>
              )}
            </div>
          )}

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Button onClick={() => navigate('/profile')}>View in Profile</Button>
            <Button variant="outline" onClick={() => navigate('/')}>Back Home</Button>
          </div>
        </Card>
      )}

      {/* Scroll-to-Agree Disclaimer Modal */}
      <Modal isOpen={disclaimerOpen} onClose={() => setDisclaimerOpen(false)} title="Attock Run Club — Participant Waiver">
        <div
          onScroll={handleDisclaimerScroll}
          style={{
            maxHeight: '240px',
            overflowY: 'auto',
            border: '1px solid var(--arc-border)',
            borderRadius: '8px',
            padding: '1rem',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            marginBottom: '1rem',
          }}
        >
          <p><strong>1. Assumption of Risk:</strong> I understand that participating in road races, bridge climbs, or trail runs organized by Attock Run Club involves physical exertion and potential hazards.</p>
          <p><strong>2. Medical Fitness:</strong> I certify that I am medically fit to complete my chosen distance (5 Km, 10 Km, 21.1 Km, or 42.2 Km).</p>
          <p><strong>3. Timing &amp; BIB Rules:</strong> Timing chips are non-transferable. Altering or swapping BIBs results in disqualification.</p>
          <p><strong>4. Media &amp; Photos:</strong> Event photographers capture race-day shots for the ARC Photos portal with 40% Photo Buyer Rewards.</p>
          <p><strong>5. Safety &amp; Marshall Instructions:</strong> I agree to follow Attock Traffic Police, Kamra marshals, and medical sweep instructions at all times.</p>
          <p><em>Scroll to the bottom to enable agreement.</em></p>
        </div>
        <Button
          style={{ width: '100%' }}
          disabled={!scrolledBottom}
          onClick={() => {
            setDisclaimerAccepted(true);
            setDisclaimerOpen(false);
          }}
        >
          {scrolledBottom ? 'I Agree to the Race Waiver' : 'Scroll to Bottom to Enable'}
        </Button>
      </Modal>

      {/* Size Chart Modal */}
      <Modal isOpen={sizeChartOpen} onClose={() => setSizeChartOpen(false)} title="ARC Official Race Shirt Size Chart">
        <table className="arc-table">
          <thead>
            <tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr>
          </thead>
          <tbody>
            <tr><td>XS</td><td>36</td><td>26</td></tr>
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
