import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Cashierstyle.css';

const LoginAccess = ({ onLogin }) => {
    const [accessCode, setAccessCode] = useState('');
    const [error, setError] = useState('');
    const [clock, setClock] = useState('');
    const [date, setDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [countdown, setCountdown] = useState(7);

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setClock(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
            setDate(now.toLocaleDateString('en-GB').replace(/\//g, ' - '));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let timer;
        if (isLoading && countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        } else if (countdown === 0) {
            onLogin();
        }
        return () => clearInterval(timer);
    }, [isLoading, countdown, onLogin]);

    useEffect(() => {
        if (error) setError('');
    }, [accessCode]);

    const handleLogin = (e) => {
        e.preventDefault();
        const correctCode = "FAMADMIN2026";
        const alphanumericRegex = /^[a-zA-Z0-9]+$/;

        if (!accessCode || accessCode.trim() === "") {
            setError("Enter Access Code.");
            return;
        }

        if (accessCode.length > 0 && !alphanumericRegex.test(accessCode)) {
            setError("Access code cannot contain symbols.");
            return;
        }
        if (accessCode.length > 12) {
            setError("Incorrect Access code.");
            return;
        }
        if (accessCode.length < 12) {
            setError("Access code must be exactly 12 characters.");
            return;
        }
        if (accessCode !== correctCode) {
            setError("Incorrect Access code.");
            return;
        }

        setError("");
        setIsLoading(true);
    };

    return (
        <div style={{
            backgroundColor: 'var(--vintage-cream)',
            backgroundImage: "url('https://www.transparenttextures.com/patterns/wood-pattern.png')",
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: 0,
            padding: 0,
            overflow: 'hidden'
        }}>
            <div style={{
                display: 'flex',
                width: '950px',
                height: '600px',
                backgroundColor: 'var(--surface-white)',
                borderRadius: 'var(--radius)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
                border: 'var(--border-thick) solid var(--wood-dark)',
                overflow: 'hidden'
            }}>
                <div style={{
                    flex: 1,
                    backgroundColor: 'var(--wood-dark)',
                    color: 'white',
                    padding: '60px 40px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    textAlign: 'center'
                }}>
                    <h1 style={{ fontSize: '2.8rem', marginBottom: '20px', fontWeight: '900', lineHeight: '1.1' }}>
                        WELCOME BACK OUR CASHIER!
                    </h1>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', margin: '0 auto 25px' }}>
                        <div style={{ height: '2px', width: '20px', background: 'var(--wood-medium)', borderRadius: '2px' }}></div>
                        <div style={{ height: '4px', width: '140px', background: 'var(--wood-medium)', borderRadius: '2px' }}></div>
                        <div style={{ height: '2px', width: '20px', background: 'var(--wood-medium)', borderRadius: '2px' }}></div>
                    </div>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9, lineHeight: '1.6' }}>
                        YOUR DEDICATION KEEPS OUR OPERATIONS RUNNING SMOOTHLY. PLEASE ENTER YOUR ACCESS CODE TO BEGIN YOUR SHIFT.
                    </p>
                </div>

                <div style={{
                    flex: 1.2,
                    padding: '50px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    backgroundColor: 'white',
                    position: 'relative'
                }}>
                    <AnimatePresence mode="wait">
                        {isLoading ? (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}
                            >
                                <div className="spinner"></div>
                                <h2 style={{ color: 'var(--wood-dark)', marginTop: '20px', letterSpacing: '2px' }}>INITIALIZING SYSTEM...</h2>
                                <p style={{ color: 'var(--wood-medium)', fontWeight: 'bold' }}>Please wait while we prepare your workstation.</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="form-content"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                            >
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginBottom: '40px' }}>
                                        <svg width="65" height="65" viewBox="0 0 100 100" fill="none">
                                            <ellipse cx="50" cy="80" rx="42" ry="8" fill="none" stroke="var(--wood-dark)" strokeWidth="4" />
                                            <path d="M22 55 C 22 80, 78 80, 78 55 Z" fill="var(--wood-dark)" fillOpacity="0.1" stroke="var(--wood-dark)" strokeWidth="6" />
                                            <path d="M22 55 L 78 55" stroke="var(--wood-dark)" strokeWidth="4" />
                                            <path d="M42 40 C 38 30, 46 20, 42 10" stroke="var(--wood-dark)" strokeWidth="3" strokeLinecap="round" />
                                            <path d="M50 40 C 46 30, 54 20, 50 10" stroke="var(--wood-dark)" strokeWidth="3" strokeLinecap="round" />
                                            <path d="M58 40 C 54 30, 62 20, 58 10" stroke="var(--wood-dark)" strokeWidth="3" strokeLinecap="round" />
                                        </svg>
                                        <h2 style={{ color: 'var(--wood-dark)', letterSpacing: '2px', fontWeight: '900', fontSize: '2.4rem', margin: 0, lineHeight: '1' }}>
                                            FAMILYFOOD
                                        </h2>
                                    </div>

                                    <h3 style={{ color: 'var(--text-dark)', marginBottom: '30px', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                        Start your day by entering your access code
                                    </h3>

                                    <form onSubmit={handleLogin} style={{ maxWidth: '350px', margin: '0 auto' }}>
                                        <div style={{ marginBottom: '25px', textAlign: 'left' }}>
                                            <label style={{ fontWeight: 'bold', color: 'var(--wood-dark)', display: 'block', marginBottom: '10px' }}>
                                                ACCESS CODE:
                                            </label>

                                            <div style={{ position: 'relative' }}>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="Enter 12-char code"
                                                    value={accessCode}
                                                    onChange={(e) => setAccessCode(e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '18px 50px 18px 18px',
                                                        borderRadius: '10px',
                                                        border: '2px solid var(--wood-medium)',
                                                        fontSize: '1.3rem',
                                                        textAlign: 'center',
                                                        outline: 'none',
                                                        backgroundColor: '#fdfdfd',
                                                        letterSpacing: showPassword ? '2px' : '4px'
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    style={{
                                                        position: 'absolute',
                                                        right: '15px',
                                                        top: '50%',
                                                        transform: 'translateY(-50%)',
                                                        background: 'none',
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        color: 'var(--wood-medium)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        padding: '5px',
                                                        outline: 'none'
                                                    }}
                                                >
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M2 12s3 7 10 7 10-7 10-7" />
                                                        <motion.path
                                                            animate={{
                                                                d: showPassword
                                                                    ? "M2 12s3-7 10-7 10 7 10 7"
                                                                    : "M2 12s3 0 10 0 10 0 10 0"
                                                            }}
                                                            transition={{ duration: 0.25, ease: "easeInOut" }}
                                                        />
                                                        <motion.circle
                                                            cx="12" cy="12" r="3"
                                                            animate={{
                                                                scale: showPassword ? 1 : 0,
                                                                opacity: showPassword ? 1 : 0
                                                            }}
                                                        />
                                                        <AnimatePresence>
                                                            {!showPassword && (
                                                                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                                                    <line x1="4" y1="12" x2="3" y2="15" />
                                                                    <line x1="8" y1="12" x2="7" y2="16" />
                                                                    <line x1="12" y1="12" x2="12" y2="17" />
                                                                    <line x1="16" y1="12" x2="17" y2="16" />
                                                                    <line x1="20" y1="12" x2="21" y2="15" />
                                                                </motion.g>
                                                            )}
                                                        </AnimatePresence>
                                                    </svg>
                                                </button>
                                            </div>
                                            {error && <p style={{ color: '#d9534f', fontSize: '0.85rem', marginTop: '10px', textAlign: 'center', fontWeight: 'bold' }}>{error}</p>}
                                        </div>
                                        <button type="submit" className="login-submit-btn">ENTER SYSTEM</button>
                                    </form>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ borderTop: '2px solid #f0f0f0', paddingTop: '20px', marginTop: '20px' }}>
                        <p style={{ textAlign: 'center', marginBottom: '15px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                            KEEP THE MACHINE ON TO KEEP THE SYSTEM ON!
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--wood-dark)', fontWeight: 'bold' }}>
                            <span>DATE: {date}</span>
                            <span>TIME: {clock}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginAccess;