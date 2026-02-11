/**
 * Login Page - Authentication UI
 */
import { useState } from 'react';
import { signInWithGoogle, signInWithEmail, signUp } from '../lib/supabase';
import toast, { Toaster } from 'react-hot-toast';
import './LoginPage.css';

interface LoginPageProps {
    onSkipAuth?: () => void; // For demo mode without auth
}

const LoginPage = ({ onSkipAuth }: LoginPageProps) => {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        const { error } = await signInWithGoogle();
        if (error) {
            toast.error(error.message);
        }
        setIsLoading(false);
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (mode === 'login') {
            const { error } = await signInWithEmail(email, password);
            if (error) {
                toast.error(error.message);
            }
        } else {
            if (!name.trim()) {
                toast.error('Please enter your name');
                setIsLoading(false);
                return;
            }
            const { error } = await signUp(email, password, name);
            if (error) {
                toast.error(error.message);
            } else {
                toast.success('Check your email to confirm your account!');
            }
        }
        setIsLoading(false);
    };

    return (
        <div className="login-page">
            <Toaster position="top-center" />

            {/* Background */}
            <div className="login-bg">
                <div className="login-particles">
                    {[...Array(20)].map((_, i) => (
                        <div
                            key={i}
                            className="login-particle"
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 5}s`,
                                animationDuration: `${4 + Math.random() * 4}s`,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="login-content">
                {/* Logo */}
                <div className="login-logo">
                    <h1 className="logo-text">LISA</h1>
                    <p className="logo-tagline">Speak to Evolve</p>
                </div>

                {/* Login Card */}
                <div className="login-card glass-card">
                    <h2 className="login-title">
                        {mode === 'login' ? 'Welcome Back' : 'Create Account'}
                    </h2>

                    {/* Google Button */}
                    <button
                        className="google-btn"
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                    >
                        <svg viewBox="0 0 24 24" className="google-icon">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Continue with Google
                    </button>

                    <div className="divider">
                        <span>or</span>
                    </div>

                    {/* Email Form */}
                    <form onSubmit={handleEmailSubmit} className="login-form">
                        {mode === 'signup' && (
                            <input
                                type="text"
                                placeholder="Adventure Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="login-input"
                                required
                            />
                        )}
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="login-input"
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="login-input"
                            required
                            minLength={6}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary submit-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Loading...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>

                    {/* Toggle Mode */}
                    <p className="toggle-mode">
                        {mode === 'login' ? (
                            <>
                                Don't have an account?{' '}
                                <button onClick={() => setMode('signup')}>Sign Up</button>
                            </>
                        ) : (
                            <>
                                Already have an account?{' '}
                                <button onClick={() => setMode('login')}>Sign In</button>
                            </>
                        )}
                    </p>
                </div>

                {/* Demo Mode */}
                {onSkipAuth && (
                    <button className="skip-auth-btn" onClick={onSkipAuth}>
                        Try Demo Mode →
                    </button>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
