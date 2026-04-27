import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Kitchen from './Kitchen';
import CustomerView from './CustomerView';
import Cashier from './Cashier';
import LoginAccess from './LoginAccess';

const pageVariants = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

const pageTransition = {
  duration: 0.4,
  ease: [0.25, 0.1, 0.25, 1.0]
};

const ProtectedLayout = ({ isAuthenticated, setIsAuthenticated, children }) => {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return (
    <div className="system-wrapper" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      width: '100vw',
      overflow: 'hidden'
    }}>
      <nav className="tab-navigation" style={navStyle}>
  <div style={{ display: 'flex', gap: '15px' }}>
    <Link 
      to="/cashier" 
      className={`nav-tab-item ${location.pathname === '/cashier' ? 'active' : ''}`}
      style={tabLinkStyle(location.pathname === '/cashier')}
    >
      CASHIER SYSTEM
    </Link>

    <Link 
      to="/kitchen" 
      className={`nav-tab-item ${location.pathname === '/kitchen' ? 'active' : ''}`}
      style={tabLinkStyle(location.pathname === '/kitchen')}
    >
      KITCHEN SYSTEM
    </Link>

    <Link 
      to="/customer" 
      className={`nav-tab-item ${location.pathname === '/customer' ? 'active' : ''}`}
      style={tabLinkStyle(location.pathname === '/customer')}
    >
      CUSTOMER VIEW
    </Link>
  </div>

  <button 
    onClick={() => setIsAuthenticated(false)} 
    className="logout-btn"
  >
    LOGOUT
  </button>
</nav>

      <main className="tab-content" style={{
        flex: 1,
        position: 'relative',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial="initial"
            animate="animate"
            exit="exit"
            variants={pageVariants}
            transition={pageTransition}
            style={{
              height: '100%',
              width: '100%'
            }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to="/cashier" replace />
              ) : (
                <motion.div
                  key="login"
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <LoginAccess onLogin={() => setIsAuthenticated(true)} />
                </motion.div>
              )
            }
          />

          <Route path="/cashier" element={
            <ProtectedLayout isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated}>
              <Cashier />
            </ProtectedLayout>
          } />

          <Route path="/kitchen" element={
            <ProtectedLayout isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated}>
              <Kitchen />
            </ProtectedLayout>
          } />

          <Route path="/customer" element={
            <ProtectedLayout isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated}>
              <CustomerView />
            </ProtectedLayout>
          } />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}

const navStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: '#3d2b1f', 
  padding: '10px 20px',
  borderBottom: 'none',
  zIndex: 10
};

const tabLinkStyle = (isActive) => ({
  display: 'inline-block',
  textAlign: 'center'
});

export default App;