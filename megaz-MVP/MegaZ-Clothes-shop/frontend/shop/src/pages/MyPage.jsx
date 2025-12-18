import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import client from '../api/client';
import { Package, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

const MyPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const username = localStorage.getItem('username'); // Assuming stored on login

    useEffect(() => {
        fetchMyOrders();
    }, []);

    const fetchMyOrders = async () => {
        try {
            const response = await client.get('/orders/my');
            setOrders(response.data);
        } catch (error) {
            console.error('Failed to fetch orders', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Layout><div className="flex justify-center h-screen pt-20">Loading...</div></Layout>;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-black text-white p-3 rounded-full">
                        <Package size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
                        <p className="text-gray-500">Hello, {username || 'Customer'}</p>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 rounded-lg">
                        <Package className="mx-auto text-gray-300 mb-4" size={48} />
                        <h3 className="text-lg font-medium text-gray-900">No recent orders</h3>
                        <p className="text-gray-500">Start shopping properly now!</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Total Summary */}
                        <div className="bg-gray-50 p-6 rounded-lg flex justify-between items-center">
                            <h2 className="text-lg font-medium text-gray-900">Total Spent</h2>
                            <p className="text-2xl font-bold text-gray-900">
                                {orders
                                    .filter(o => o.status === 'ORDERED')
                                    .reduce((acc, order) => acc + (order.product?.price || 0) * order.quantity, 0)
                                    .toLocaleString()} KRW
                            </p>
                        </div>

                        <div className="space-y-4">
                            {orders.map(order => (
                                <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        {/* Order Header */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-sm font-mono text-gray-500">#{order.id}</span>
                                                <span className="text-gray-300">|</span>
                                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                                    <Clock size={14} />
                                                    {format(new Date(order.orderDate), 'yyyy-MM-dd HH:mm')}
                                                </div>
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-1">{order.product?.name || 'Unknown Product'}</h3>
                                            <div className="text-sm text-gray-600">
                                                Quantity: {order.quantity} · Total: {((order.product?.price || 0) * order.quantity).toLocaleString()} KRW
                                            </div>
                                        </div>

                                        {/* Status */}
                                        <div className="flex items-center gap-4">
                                            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium
                                                ${order.status === 'ORDERED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                <CheckCircle size={14} />
                                                {order.status}
                                            </div>
                                            {order.status === 'ORDERED' && (
                                                <button
                                                    onClick={async () => {
                                                        if (!window.confirm('Do you really want to cancel this order?')) return;
                                                        try {
                                                            await client.post(`/orders/${order.id}/cancel`);
                                                            alert('Order canceled.');
                                                            fetchMyOrders();
                                                        } catch (error) {
                                                            alert('Failed to cancel order.');
                                                        }
                                                    }}
                                                    className="text-sm text-red-600 underline hover:text-red-800"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                            {order.status === 'CANCELED' && (
                                                <button
                                                    onClick={async () => {
                                                        if (!window.confirm('Do you really want to delete this order history?')) return;
                                                        try {
                                                            await client.delete(`/orders/${order.id}`);
                                                            alert('Order deleted.');
                                                            fetchMyOrders();
                                                        } catch (error) {
                                                            alert('Failed to delete order.');
                                                        }
                                                    }}
                                                    className="text-sm text-gray-400 underline hover:text-gray-600"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default MyPage;
