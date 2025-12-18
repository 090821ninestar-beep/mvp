import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, LogOut } from 'lucide-react';

const Layout = ({ children }) => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="text-2xl font-bold tracking-tighter hover:opacity-80 transition-opacity">
                        MegaZ
                    </Link>

                    <nav className="flex items-center gap-6">
                        <Link to="/" className="text-sm font-medium hover:text-gray-500 transition-colors">SHOP</Link>

                        <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-200">
                            {token ? (
                                <div className="flex items-center gap-4">
                                    <Link to="/mypage" className="text-sm font-medium hover:text-gray-500 transition-colors">MY PAGE</Link>
                                    <button onClick={handleLogout} className="text-gray-600 hover:text-black transition-colors">
                                        <LogOut size={20} />
                                    </button>
                                </div>
                            ) : (
                                <Link to="/login" className="text-gray-600 hover:text-black transition-colors">
                                    <User size={20} />
                                </Link>
                            )}
                            <div className="relative cursor-pointer">
                                <ShoppingBag size={20} />
                                <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">0</span>
                            </div>
                        </div>
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-musinsa-gray mt-20 py-12">
                <div className="max-w-7xl mx-auto px-4 text-center text-xs text-gray-500">
                    <p>&copy; 2024 MegaZ Store. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
