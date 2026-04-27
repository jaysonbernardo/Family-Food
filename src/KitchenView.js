import React, { useState } from 'react';
import { Trash2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SERVED_STATUS } from './SharedQueueConfig';
import './Kitchen.css';

const KitchenView = ({ orders, setOrders }) => {
  const statusList = ['queue', 'pending', 'preparing', 'ready', 'serve'];
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState('');
  const [showValidationModal, setShowValidationModal] = useState(false);

  const toggleItemCheck = (orderId, itemName) => {
    setOrders(prev => prev.map(order => {
      if (order.orderId === orderId) {
        const updatedItems = order.items.map(item =>
          item.name === itemName ? { ...item, checked: !item.checked } : item
        );
        return { ...order, items: updatedItems };
      }
      return order;
    }));
  };

  const onDragStart = (e, id) => {
    e.dataTransfer.setData("orderId", id);
  };

  const onDragOver = (e) => e.preventDefault();

  const onDrop = (e, targetStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("orderId");
    const order = orders.find(o => String(o.orderId) === String(id));

    if (!order) return;

    const currentIndex = statusList.indexOf(order.status);
    const targetIndex = statusList.indexOf(targetStatus);

    if (targetIndex === currentIndex + 1) {
  if (order.status === 'pending' && targetStatus === 'preparing') {
    const allChecked = order.items.every(item => item.checked);
    if (!allChecked) {
      setShowValidationModal(true);
      return;
    }
  }
      setOrders(prev => prev.map(o =>
        String(o.orderId) === String(id) ? { ...o, status: targetStatus } : o
      ));
    }
  };

  const handleServe = (id) => {
    setOrders(prev => prev.map(o =>
      String(o.orderId) === String(id) ? { ...o, status: 'serve' } : o
    ));
  };

  const confirmDelete = (orderId) => {
    setOrderToDelete(orderId);
  };

  const executeDelete = () => {
    setOrders(prev => prev.filter(o => o.orderId !== orderToDelete));
    setOrderToDelete(null);
  };

  const handleCompleteOrder = (orderId) => {
    alert(`Order #${orderId} is now ready for the customer! \n\nSending notification to Customer View System...`);
    setOrders(prev => prev.filter(o => o.orderId !== orderId));
  };

  const [orderToComplete, setOrderToComplete] = useState(null);

  const executeComplete = () => {
    if (orderToComplete) {
      setCompletedOrderId(orderToComplete);
      setOrders((prev) =>
        prev.map((order) => {
          if (order.orderId === orderToComplete) {
            return {
              ...order,
              status: 'completed',
              completedAt: new Date().toISOString(),
            };
          }
          return order;
        })
      );

      setOrderToComplete(null);
      setShowSuccessModal(true);
    }
  };

  return (
    <div className="kitchen-wrapper">
      <div id="dashboard">
        {statusList.map((status) => (
          <div
            key={status}
            className="status-column"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, status)}
          >
            <div className="status-header">{status.toUpperCase()}</div>
            <div className="card-container">
              {orders.filter(o => o.status === status).map(o => {
                const allChecked = o.items.every(item => item.checked);
                const isLocked = status === 'pending' && !allChecked;

                return (
                  <div
                    key={o.orderId}
                    className={`order-card ${isLocked ? 'is-locked' : 'is-ready'} ${status === 'serve' ? 'served-ticket' : ''}`}
                    draggable={!isLocked && status !== 'serve'}
                    onDragStart={(e) => onDragStart(e, o.orderId)}
                  >
                    {o.discount && <div className="priority-banner">PRIORITY</div>}

                    <div className="card-top" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>

                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <strong style={{ fontSize: '1.1rem' }}>
                          #{o.type.includes('Take') ? `T-${o.orderId}` : `D-${o.orderId}`}
                        </strong>

                        {status === 'serve' ? (
                          <button
                            className="delete-btn complete-btn"
                            onClick={() => setOrderToComplete(o.orderId)}
                          >
                            <Check size={18} />
                          </button>
                        ) : (
                          <button className="delete-btn" onClick={() => setOrderToDelete(o.orderId)}>
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>

                      <span className={`type-tag ${o.type.toLowerCase().replace(/\s+/g, '-')}`}>
                        {o.type.toUpperCase()}
                      </span>
                    </div>

                    <div className="order-meta">
                      <span>{o.date || 'DATE N/A'}</span>
                      <span>{o.time || 'TIME N/A'}</span>
                    </div>

                    {status !== 'serve' && (
                      <div className="order-total-row">
                        <span>Order Total</span>
                        <strong>₱{((o.totalAmount != null ? o.totalAmount : o.items.reduce((sum, item) => sum + (item.price ?? 0) * (item.qty ?? 1), 0))).toFixed(2)}</strong>
                      </div>
                    )}

                    {status === 'pending' ? (
                      <div className="checklist">
                        {o.items.map((item, idx) => (
                          <label key={idx} className="check-item">
                            <input
                              type="checkbox"
                              checked={!!item.checked}
                              onChange={() => toggleItemCheck(o.orderId, item.name)}
                            />
                            <span className={item.checked ? 'strikethrough' : ''}>{item.name}</span>
                          </label>
                        ))}
                      </div>
                    ) : status === 'serve' ? (
                      <div className="now-serving-box">
                        <h2 className="order-number-display">#ORD-{o.orderId}</h2>
                        <p className="pickup-text">PICKUP AT COUNTER</p>
                      </div>
                    ) : (
                      <ul className="items-static">
                        {o.items.map((item, i) => (
                          <li
                            key={i}
                            className={item.checked ? 'item-done' : ''}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                          >
                            <span>{item.name}</span>
                            {item.checked && (
                              <Check size={14} className="item-check-indicator" style={{ color: '#2ecc71' }} />
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {status === 'ready' && (
                      <button className="serve-btn" onClick={() => handleServe(o.orderId)}>
                        SERVE ORDER
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {orderToDelete && (
          <div className="modal-overlay" key="delete-modal">
            <motion.div
              className="modal-box"
              initial={{ y: -20, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.96 }}
            >
              <h2 className="modal-title">CANCEL ORDER</h2>
              <div className="modal-body">
                <p style={{ textAlign: 'center' }}>
                  Are you sure you want to remove <strong>Order #{orderToDelete}</strong> from the kitchen queue?
                  This action cannot be undone.
                </p>
              </div>
              <div className="modal-actions">
                <button className="modal-btn no" onClick={() => setOrderToDelete(null)}>NO, KEEP IT</button>
                <button className="modal-btn yes" onClick={executeDelete}>YES, CANCEL</button>
              </div>
            </motion.div>
          </div>
        )}

        {orderToComplete && (
          <div className="modal-overlay" key="complete-modal">
            <motion.div
              className="modal-box complete-modal"
              initial={{ y: -20, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <h2 className="modal-title success-title">READY TO SERVE?</h2>
              <div className="modal-body">
                <p style={{ textAlign: 'center' }}>
                  Is <strong>Order #{orderToComplete}</strong> finished? <br />
                  This will notify the customer in the <strong>Customer View</strong>.
                </p>
              </div>
              <div className="modal-actions">
                <button className="modal-btn no" onClick={() => setOrderToComplete(null)}>
                  NO, NOT YET
                </button>
                <button className="modal-btn yes-complete" onClick={executeComplete}>
                  YES, DONE!
                </button>
              </div>
            </motion.div>
          </div>
        )}

{showValidationModal && (
  <div className="modal-overlay" key="validation-modal">
    <motion.div
      className="modal-box validation-modal"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
    >
      <h2 className="modal-title alert-title">ATTENTION</h2>
      <div className="modal-body">
        <p style={{ textAlign: 'center' }}>
          Please check <strong>all items</strong> in the list before moving this order to <strong>Preparing</strong>.
        </p>
      </div>
      <div className="modal-actions">
        <button 
          className="modal-btn yes-complete" 
          onClick={() => setShowValidationModal(false)}
        >
          OK, GOT IT
        </button>
      </div>
    </motion.div>
  </div>
)}

        {showSuccessModal && (
          <div className="modal-overlay" key="success-modal">
            <motion.div
              className="modal-box success-notice-box"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <h2 className="modal-title success-title">NOTICE</h2>
              <div className="modal-body">
                <p style={{ textAlign: 'center' }}>
                  Order <strong>#{completedOrderId}</strong> has been cleared. <br />
                  Please advise the customer to wait for their order.
                </p>
              </div>
              <div className="modal-actions">
                <button
                  className="modal-btn yes-complete"
                  onClick={() => setShowSuccessModal(false)}
                >
                  CONTINUE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default KitchenView;