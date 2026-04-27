import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './CustomerView.css';

// Unified Storage Key to match Kitchen and Cashier
const STORAGE_KEY = 'kitchen_queue_orders';

// --- NEW CUSTOM ILLUSTRATION (Hot Bowl on Serving Tray) ---
const CustomerServedGraphic = () => (
    <svg viewBox="0 0 100 80" className="served-graphic-svg">
        {/* Serving Tray Base */}
        <ellipse 
            cx="50" 
            cy="65" 
            rx="45" 
            ry="10" 
            fill="#e7d9c1" 
            stroke="#b18f68" 
            strokeWidth="1.5" 
        />
        <ellipse 
            cx="50" 
            cy="62" 
            rx="40" 
            ry="8" 
            fill="#fffdf6" 
            stroke="#b18f68" 
            strokeWidth="1" 
        />

        {/* The Bowl */}
        <path 
            className="graphic-bowl"
            d="M25,45 L75,45 Q70,70 50,70 Q30,70 25,45" 
            fill="#f2e8d7" 
            stroke="#b18f68" 
            strokeWidth="2" 
        />
        
        {/* Rim of the bowl */}
        <ellipse 
            cx="50" 
            cy="45" 
            rx="25" 
            ry="5" 
            fill="#faf3e7" 
            stroke="#b18f68" 
            strokeWidth="1.5" 
        />

        {/* The Steam lines (will be animated in CSS) */}
        <path 
            className="graphic-steam steam-line-1"
            d="M42,35 Q45,30 42,25 Q45,20 42,15" 
            stroke="#b18f68" 
            strokeWidth="1.5" 
            fill="none" 
            strokeDasharray="4 2"
        />
        <path 
            className="graphic-steam steam-line-2"
            d="M50,32 Q53,27 50,22 Q53,17 50,12" 
            stroke="#b18f68" 
            strokeWidth="1.5" 
            fill="none" 
            strokeDasharray="4 2"
        />
        <path 
            className="graphic-steam steam-line-3"
            d="M58,35 Q61,30 58,25 Q61,20 58,15" 
            stroke="#b18f68" 
            strokeWidth="1.5" 
            fill="none" 
            strokeDasharray="4 2"
        />
    </svg>
);

const CustomerView = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const updateOrders = () => {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                try {
                    setOrders(JSON.parse(data));
                } catch (e) {
                    console.error("Error parsing orders", e);
                }
            }
        };

        updateOrders();
        window.addEventListener('storage', updateOrders);
        const interval = setInterval(updateOrders, 1000); // Polling fallback

        return () => {
            window.removeEventListener('storage', updateOrders);
            clearInterval(interval);
        };
    }, []);

    // Filter logic: Ready items stay in Preparing/Ready column, 'serve' items move to Now Serving
    const preparing = orders.filter(o =>
        o.status === 'pending' || o.status === 'preparing' || o.status === 'ready'
    );
    const serving = orders.filter(o => o.status === 'serve');

    const renderOrderItem = (o, isServingColumn) => {
        // Map order type to D or T indicator
        const orderTypeStr = (o.type || o.orderType || "").toUpperCase();
        const typeLabel = orderTypeStr.includes("TAKE") ? "T" : "D";

        // Check for priority status
        const isPriority = o.isPriority === true || o.discount === true;

        return (
            <motion.li
                key={o.orderId}
                initial={isServingColumn ? { scale: 0.5, opacity: 0 } : { opacity: 0 }}
                animate={isServingColumn ? { scale: 1.2, opacity: 1 } : { opacity: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className={`order-number-item ${isServingColumn ? 'serving-item highlight-serving' : 'preparing-item'} ${isPriority ? 'priority-order' : ''}`}
            >
                <span className="order-id-text">{o.orderId}</span>

                <div className="indicator-stack">
                    {isPriority && <span className="order-type-indicator priority-badge">P</span>}
                    <span className="order-type-indicator">{typeLabel}</span>
                </div>
            </motion.li>
        );
    };

    return (
        <div className="customer-view-container">
            <header className="customer-header-row">
                <div className="status-label preparing-label">Now Preparing...</div>
                <div className="status-label serving-label">Now Serving...</div>
            </header>

            <main className="customer-main-content">
                <section className="column-section preparing-column">
                    <ul className="order-number-list">
                        <AnimatePresence>
                            {preparing.map(o => renderOrderItem(o, false))}
                        </AnimatePresence>
                    </ul>
                </section>

                <section className="column-section serving-column">
                    <div className="serving-content-wrapper">
                        <ul className="order-number-list">
                            <AnimatePresence>
                                {serving.map(o => renderOrderItem(o, true))}
                            </AnimatePresence>
                        </ul>

                        <div className="served-graphic-area">
                            <CustomerServedGraphic />
                            <p className="coming-to-you-text">coming to you</p>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="customer-footer">
                THANK YOU FOR DINING WITH US!
            </footer>
        </div>
    );
};

export default CustomerView;