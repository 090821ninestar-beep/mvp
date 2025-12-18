import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

const AdminLogin = () => {
    const [formData, setFormData] = useState({ username: '', password: '', region: 'KR' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await client.post('/auth/admin/login', formData);
            localStorage.setItem('adminToken', response.data.accessToken);
            // Store region to know which context we are in
            localStorage.setItem('adminRegion', formData.region);
            navigate('/dashboard');
        } catch (error) {
            alert('관리자 로그인 실패');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-900 px-4">
            <div className="w-full max-w-sm bg-white p-8 rounded-lg shadow-xl">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">MegaZ Admin</h1>
                    <p className="text-sm text-gray-500">Administrator Access</p>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                    {/* Region selector removed */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                            value={formData.username}
                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none"
                    >
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
