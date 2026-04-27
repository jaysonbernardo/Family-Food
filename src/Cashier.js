import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'kitchen_queue_orders';

const products = [
  { id: 'M1', name: 'Porkchop Meal', price: 110.0, cat: 'meals', placeholder: 'Porkchop Meal' },
  { id: 'M2', name: 'Chicken Adobo', price: 125.0, cat: 'meals', placeholder: 'Chicken Adobo' },
  { id: 'B1', name: 'Cheeseburger', price: 85.0, cat: 'burgers', placeholder: 'Burger' },
  { id: 'B2', name: 'Double Patty', price: 145.0, cat: 'burgers', placeholder: 'Double Patty' },
  { id: 'S1', name: 'French Fries', price: 55.0, cat: 'sides', placeholder: 'Fries' },
  { id: 'S2', name: 'Extra Rice', price: 20.0, cat: 'sides', placeholder: 'Rice' },
  { id: 'D1', name: 'Iced Tea', price: 40.0, cat: 'drinks', placeholder: 'Iced Tea' },
  { id: 'D2', name: 'Soda', price: 35.0, cat: 'drinks', placeholder: 'Soda' },
  { id: 'L1', name: 'Leche Flan', price: 60.0, cat: 'dessert', placeholder: 'Leche Flan' },
];

const categories = [
  { id: 'all', label: 'All' },
  { id: 'meals', label: 'Meals' },
  { id: 'burgers', label: 'Burgers' },
  { id: 'sides', label: 'Sides' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'dessert', label: 'Dessert' },
];

const addOrderToKitchenQueue = (newOrder) => {
  const existingOrders = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  const updatedOrders = [...existingOrders, newOrder];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));
  window.dispatchEvent(new Event('storage'));
};

const ModalPortal = ({ children }) => {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
};

const CartItem = ({ item, onQtyChange, onRemove }) => {
  const handleDragEnd = (_, info) => {
    if (info.offset.x < -150) {
      onRemove(item.id);
    }
  };

  return (
    <motion.div
      className="cart-item"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.25}
      onDragEnd={handleDragEnd}
      initial={{ x: 0, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -120, opacity: 0, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
    >
      <div className="qty-row">
        <div className="qty-controls">
          <button className="qty-btn minus" onClick={(e) => { e.stopPropagation(); onQtyChange(item.id, -1); }}>
            <Minus size={16} />
          </button>
          <span className="qty-number">{item.qty}</span>
          <button className="qty-btn plus" onClick={(e) => { e.stopPropagation(); onQtyChange(item.id, 1); }}>
            <Plus size={16} />
          </button>
        </div>
        <div className="item-details">
          <div className="item-name">{item.name}</div>
          <small>{item.id}</small>
        </div>
      </div>
      <div className="item-actions">
        <div className="item-total">₱{(item.price * item.qty).toFixed(2)}</div>
        <button className="icon-btn remove-btn" onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}>
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
};

const MenuSection = ({ category, setCategory, query, setQuery, onAdd }) => {
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === 'all' || product.cat === category;
      const matchesSearch =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.id.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  return (
    <section className="main-content">
      <div className="terminal-header">
        <h1>FamilyFOOD - MENU</h1>
        <input
          type="text"
          className="search-bar"
          placeholder="Search food name or code (e.g. M1)..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="category-nav">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`cat-btn ${category === cat.id ? 'active' : ''}`}
            onClick={() => {
              setCategory(cat.id);
              setQuery('');
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="menu-grid">
        {filteredProducts.length === 0 ? (
          <div className="empty-state">No items found matching your search.</div>
        ) : (
          filteredProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              className="product-card"
              onClick={() => onAdd(product.id)}
            >
              <div className="item-placeholder">[ {product.placeholder} ]</div>
              <div className="product-name">{product.name}</div>
              <small>{product.id}</small>
              <span className="price">₱{product.price.toFixed(2)}</span>
            </button>
          ))
        )}
      </div>
    </section>
  );
};

const Modals = ({ activeModal, message, orderId, onClose, onConfirm, discountEnabled }) => {
  if (!activeModal) return null;

  const modalContent = {
    notice: {
      title: 'NOTICE',
      body: <p>{message}</p>,
      actions: [
        { label: 'OKAY', action: () => onClose('notice') },
      ],
    },
    clear: {
      title: 'CONFIRMATION',
      body: <p>Are you sure you want to CLEAR ALL items from the tray?</p>,
      actions: [
        { label: 'NO, KEEP ITEMS', action: () => onClose('clear', false) },
        { label: 'YES, CLEAR ALL', action: () => onClose('clear', true) },
      ],
    },
    discount: {
      title: 'DISCOUNT',
      body: (
        <div className="modal-copy">
          <p>
            <strong>R.A. No. 9994 :</strong> If the group of diners is composed entirely of senior citizens,
            all of whom present valid senior citizens IDs, each shall be entitled to a 20% discount and
            exemption from Value Added Tax.
          </p>
          <p>
            <strong>R.A. No. 10754 :</strong> At least twenty percent (20%) discount and exemption from the
            value-added tax (VAT), if applicable, on the following sale of goods and services for the
            exclusive use and enjoyment or availment of the PWD.
          </p>
          <h3>ADD DISCOUNT THIS TIME FOR CUSTOMER?</h3>
        </div>
      ),
      actions: [
        { label: 'NO, SKIP IT', action: () => onClose('discount', false) },
        { label: 'YES, APPLY', action: () => onClose('discount', true) },
      ],
    },
    complete: {
      title: `SUBMIT ORDER ${orderId ? `#${orderId}` : '#----'}?`,
      body: (
        <div className="modal-copy">
          <p>This will send the order details directly to the <strong>Kitchen</strong> for preparation.</p>
          <p>The customer will be notified to wait until the kitchen staff has finished preparing the meal.</p>
          <p className="strong">PROCEED WITH THIS ORDER?</p>
        </div>
      ),
      actions: [
        { label: 'NO, GO BACK', action: () => onClose('complete', false) },
        { label: 'YES, SUBMIT', action: () => onClose('complete', true) },
      ],
    },
  }[activeModal];

  return (
    <ModalPortal>
      <motion.div
        className="modal-overlay"
        onClick={() => onClose(activeModal, false)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="modal-box"
          onClick={(event) => event.stopPropagation()}
          initial={{ y: -20, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -20, opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <h2 className="modal-title">{modalContent.title}</h2>
          <div className="modal-body">{modalContent.body}</div>
          <div className="modal-actions">
            {modalContent.actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={`modal-btn ${action.label.startsWith('YES') ? 'yes' : 'no'}`}
                onClick={() => action.action()}
              >
                {action.label}
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </ModalPortal>
  );
};

function App() {
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [clock, setClock] = useState('');
  const [date, setDate] = useState('');
  const [orderType, setOrderType] = useState('Dine In');
  const [discountEnabled, setDiscountEnabled] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [noticeMessage, setNoticeMessage] = useState('');
  const [pendingOrderId, setPendingOrderId] = useState(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      const dateString = now.toLocaleDateString([], {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      setClock(timeString);
      setDate(dateString);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAddItem = (productId) => {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === productId);
      if (existing) {
        return currentCart.map((item) =>
          item.id === productId ? { ...item, qty: item.qty + 1 } : item
        );
      }
      const product = products.find((product) => product.id === productId);
      return [...currentCart, { ...product, qty: 1 }];
    });
  };

  const handleQtyChange = (productId, adjustment) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + adjustment } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (productId) => {
    setCart((currentCart) => currentCart.filter((item) => item.id !== productId));
  };

  const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
  const vat = subtotal * 0.12;
  const grandTotal = discountEnabled ? (subtotal + vat) * 0.8 : subtotal + vat;

  const handleClearClick = () => {
    if (cart.length === 0) return;
    setActiveModal('clear');
  };

  const handleSubmit = () => {
    if (cart.length === 0) {
      setNoticeMessage('Please add items to the order first.');
      setActiveModal('notice');
      return;
    }
    setPendingOrderId(Math.floor(1000 + Math.random() * 9000));
    setActiveModal('complete');
  };

  const handleModalClose = (type, confirmed) => {
    if (type === 'clear') {
      setActiveModal(null);
      if (confirmed) {
        setCart([]);
        setDiscountEnabled(false);
        setNoticeMessage('The tray has been cleared successfully.');
        setActiveModal('notice');
      }
      return;
    }

    if (type === 'discount') {
      setActiveModal(null);
      if (!confirmed) {
        setDiscountEnabled(false);
      }
      return;
    }

    if (type === 'complete') {
      setActiveModal(null);
      if (confirmed) {
        const newOrder = {
          orderId: pendingOrderId,
          table: 'TBD',
          items: cart.map(item => ({
            name: `${item.qty}x ${item.name}`,
            qty: item.qty,
            price: item.price,
            checked: false,
          })),
          status: 'queue',
          type: orderType,
          date: date || new Date().toLocaleDateString([], { year: 'numeric', month: '2-digit', day: '2-digit' }),
          time: clock || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
          totalAmount: grandTotal,
          discount: discountEnabled,
        };

        try {
          addOrderToKitchenQueue(newOrder);
        } catch (error) {
          console.error('Failed to save kitchen queue order:', error);
        }

        setCart([]);
        setDiscountEnabled(false);
        setNoticeMessage(`Order #${pendingOrderId} has been queued. Please advise the customer to wait for preparation.`);
        setActiveModal('notice');
      }
      return;
    }

    if (type === 'notice') {
      setActiveModal(null);
      return;
    }
  };

  const handleDiscountToggle = (checked) => {
    setDiscountEnabled(checked);
    if (checked) {
      setActiveModal('discount');
    }
  };

  return (
    <div className="app-shell">
      <MenuSection
        category={category}
        setCategory={setCategory}
        query={query}
        setQuery={setQuery}
        onAdd={handleAddItem}
      />

      <aside className="order-sidebar">
        <div className="order-header">
          <div>
            <span className="order-title">CURRENT ORDER</span>
          </div>
          <div className="terminal-clock-group">
            <div className="terminal-date">{date || '--/--/----'}</div>
            <span id="terminal-clock">{clock || '--:--:-- --'}</span>
          </div>
        </div>

        <div className="cart-container">
          {cart.length === 0 ? (
            <div className="empty-cart">No items selected</div>
          ) : (
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onQtyChange={handleQtyChange}
                  onRemove={handleRemoveItem}
                />
              ))}
            </AnimatePresence>
          )}
        </div>

        <div className="order-footer">
          <div className="order-type-selection">
            <label className="type-option">
              <input
                type="radio"
                name="order-type"
                value="Dine In"
                checked={orderType === 'Dine In'}
                onChange={() => setOrderType('Dine In')}
              />
              DINE IN
            </label>
            <label className="type-option">
              <input
                type="radio"
                name="order-type"
                value="Take Out"
                checked={orderType === 'Take Out'}
                onChange={() => setOrderType('Take Out')}
              />
              TAKE OUT
            </label>
          </div>

          <div className="summary-line">
            <span>Subtotal</span>
            <span>₱{subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-line secondary">
            <span>VAT (12%)</span>
            <span>₱{vat.toFixed(2)}</span>
          </div>
          <div className="summary-line discount-check">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={discountEnabled}
                onChange={(event) => handleDiscountToggle(event.target.checked)}
              />
              Senior/PWD Discount
            </label>
          </div>
          <div className="summary-line grand-total">
            <span>TOTAL</span>
            <span>₱{grandTotal.toFixed(2)}</span>
          </div>

          <div className="button-row">
            <button className="checkout-btn clear-btn" onClick={handleClearClick}>
              CLEAR ALL
            </button>
            <button className="checkout-btn submit-btn" onClick={handleSubmit}>
              SUBMIT ORDER
            </button>
          </div>
        </div>
      </aside>

      <AnimatePresence>
        {activeModal && (
          <Modals
            activeModal={activeModal}
            message={noticeMessage}
            orderId={pendingOrderId}
            onClose={handleModalClose}
            onConfirm={handleModalClose}
            discountEnabled={discountEnabled}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
