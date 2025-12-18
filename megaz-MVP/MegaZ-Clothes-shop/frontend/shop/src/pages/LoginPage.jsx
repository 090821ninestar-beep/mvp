import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';

const LoginPage = () => {
    const [formData, setFormData] = useState({ username: '', password: '', region: 'KR' }); // Default region login
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Login API needs region as well? Specification said Region is for DB routing.
            // Usually user selects region on signup, login just looks up.
            // But multi-DB design description says: "Login: email/ID lookup ... or user selects region".
            // Let's assume user selects region for simplicity as per design doc.
            const response = await client.post('/auth/login', formData);
            localStorage.setItem('token', response.data.accessToken);
            navigate('/');
        } catch (error) {
            alert('로그인 실패: 정보를 확인해주세요.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4">
            <div className="w-full max-w-sm space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tighter">MegaZ</h1>
                    <p className="mt-2 text-gray-500">로그인</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* Region selector removed */}
                        <div>
                            <label className="sr-only">Username</label>
                            <input
                                type="text"
                                required
                                className="w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-black transition-colors"
                                placeholder="아이디"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="sr-only">Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-black transition-colors"
                                placeholder="비밀번호"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold text-white bg-black hover:bg-gray-800 focus:outline-none transition-colors"
                    >
                        로그인
                    </button>

                    <div className="text-center text-sm">
                        <Link to="/signup" className="font-medium text-gray-600 hover:text-black">
                            회원가입
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
