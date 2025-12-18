import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';

const SignupPage = () => {
    const [formData, setFormData] = useState({ username: '', password: '', region: 'KR' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await client.post('/auth/signup', formData);
            alert('가입 완료! 로그인해주세요.');
            navigate('/login');
        } catch (error) {
            alert('가입 실패: ' + (error.response?.data || error.message));
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4">
            <div className="w-full max-w-sm space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tighter">MegaZ</h1>
                    <p className="mt-2 text-gray-500">회원가입</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* Region selector removed for unified DB */}

                        <div>
                            <input
                                type="text"
                                required
                                className="w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-black"
                                placeholder="아이디"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>
                        <div>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-black"
                                placeholder="비밀번호"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold text-white bg-black hover:bg-gray-800 transition-colors"
                    >
                        가입하기
                    </button>

                    <div className="text-center text-sm">
                        <Link to="/login" className="font-medium text-gray-600 hover:text-black">
                            이미 계정이 있으신가요? 로그인
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignupPage;
