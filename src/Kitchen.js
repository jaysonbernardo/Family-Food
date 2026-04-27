import React, { useState, useEffect } from 'react';
import KitchenView from './KitchenView';
import './Kitchen.css';

const STORAGE_KEY = 'kitchen_queue_orders';

const Kitchen = () => {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved || saved === "undefined") return [];
      return JSON.parse(saved);
    } catch (err) {
      console.error("Failed to parse local storage:", err);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY && e.newValue && e.newValue !== "undefined") {
        try {
          const updatedOrders = JSON.parse(e.newValue);
          setOrders(updatedOrders);
        } catch (err) {
          console.error("Error parsing storage update:", err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <div className="kitchen-wrapper">
      <header className="view-title">
        <h1>FamilyFOOD - KITCHEN</h1>
      </header>
      <KitchenView orders={orders} setOrders={setOrders} />
    </div>
  );
};

export default Kitchen;