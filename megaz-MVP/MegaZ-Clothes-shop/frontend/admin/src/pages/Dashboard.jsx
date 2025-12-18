import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { Search, LogOut, Package, ShoppingBag, Trash2, Plus } from 'lucide-react';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'
    const [searchUsername, setSearchUsername] = useState('');
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    // New Product Form State
    const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', imageUrl: '/images/top.png' });
    const [showAddForm, setShowAddForm] = useState(false);

    const navigate = useNavigate();
    const region = localStorage.getItem('adminRegion');

    useEffect(() => {
        if (activeTab === 'products') {
            fetchProducts();
        } else if (activeTab === 'orders') {
            fetchAllOrders();
        }
    }, [activeTab]);

    const fetchAllOrders = async () => {
        setLoading(true);
        try {
            const response = await client.get('/orders/admin/all');
            setOrders(response.data);
        } catch (error) {
            alert('주문 목록 조회 실패');
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const response = await client.get('/products');
            setProducts(response.data);
        } catch (error) {
            alert('상품 목록 조회 실패');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        // If empty, reload all
        if (!searchUsername.trim()) {
            fetchAllOrders();
            return;
        }

        setLoading(true);
        try {
            const response = await client.get(`/orders/admin/search?username=${searchUsername}`);
            setOrders(response.data);
        } catch (error) {
            alert('조회 실패: 고객명을 확인해주세요.');
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminRegion');
        navigate('/');
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm('주문을 취소하시겠습니까?')) return;
        try {
            await client.post(`/orders/${orderId}/cancel`);
            alert('취소되었습니다.');
            // Refresh
            if (searchUsername) {
                const response = await client.get(`/orders/admin/search?username=${searchUsername}`);
                setOrders(response.data);
            } else {
                fetchAllOrders();
            }
        } catch (error) {
            alert('취소 실패: ' + (error.response?.data || error.message));
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('상품을 정말 삭제하시겠습니까?')) return;
        try {
            await client.delete(`/products/${productId}`);
            alert('삭제되었습니다.');
            fetchProducts();
        } catch (error) {
            alert('삭제 실패: ' + (error.response?.data || error.message));
        }
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        try {
            await client.post('/products', newProduct);
            alert('등록되었습니다.');
            setShowAddForm(false);
            setNewProduct({ name: '', price: '', stock: '', imageUrl: '/images/top.png' });
            fetchProducts();
        } catch (error) {
            alert('등록 실패: ' + (error.response?.data || error.message));
        }
    };

    // Edit Product State
    const [editingProduct, setEditingProduct] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);

    const handleEditProduct = (product) => {
        setEditingProduct({ ...product });
        setShowEditForm(true);
    };

    const handleUpdateProduct = async (e) => {
        e.preventDefault();
        try {
            await client.put(`/products/${editingProduct.id}`, editingProduct);
            alert('수정되었습니다.');
            setShowEditForm(false);
            setEditingProduct(null);
            fetchProducts();
        } catch (error) {
            alert('수정 실패: ' + (error.response?.data || error.message));
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <h1 className="text-xl font-bold text-gray-900">MegaZ Admin</h1>
                        <span className="px-2 py-1 bg-gray-200 text-xs rounded-full font-mono">{region} Region</span>
                    </div>
                    <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 flex items-center gap-2 text-sm">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="flex border-b border-gray-200 mb-6">
                    <button
                        className={`py-2 px-4 font-medium text-sm flex items-center gap-2 ${activeTab === 'orders' ? 'border-b-2 border-black text-black' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        <ShoppingBag size={18} /> Order Management
                    </button>
                    <button
                        className={`py-2 px-4 font-medium text-sm flex items-center gap-2 ${activeTab === 'products' ? 'border-b-2 border-black text-black' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('products')}
                    >
                        <Package size={18} /> Product Management
                    </button>
                </div>

                {activeTab === 'orders' ? (
                    <>
                        {/* Search */}
                        <div className="bg-white p-6 rounded-lg shadow mb-8">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">Customer Order Search</h2>
                            <form onSubmit={handleSearch} className="flex gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Enter Username"
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                                        value={searchUsername}
                                        onChange={e => setSearchUsername(e.target.value)}
                                    />
                                </div>
                                <button type="submit" className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 transition-colors">
                                    Search
                                </button>
                            </form>
                        </div>

                        {/* Results */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="font-medium">Order List</h3>
                                <div className="text-sm">
                                    <span className="text-gray-500 mr-2">Total Revenue:</span>
                                    <span className="font-bold text-gray-900">
                                        {orders
                                            .filter(o => o.status === 'ORDERED')
                                            .reduce((acc, order) => acc + (order.product?.price || 0) * order.quantity, 0)
                                            .toLocaleString()} KRW
                                    </span>
                                </div>
                            </div>
                            {loading ? (
                                <div className="p-8 text-center text-gray-500">Loading...</div>
                            ) : orders.length > 0 ? (
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Username</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {orders.map(order => (
                                            <tr key={order.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900">#{order.id}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-bold">{order.user?.username || 'Unknown'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900">{order.product?.name || 'Unknown'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900">{order.quantity}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{order.orderDate}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                            ${order.status === 'ORDERED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    {order.status === 'ORDERED' && (
                                                        <button
                                                            onClick={() => handleCancelOrder(order.id)}
                                                            className="text-red-600 hover:text-red-900 font-medium"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                    {order.status === 'CANCELED' && (
                                                        <button
                                                            onClick={async () => {
                                                                if (!window.confirm('Do you really want to delete this order?')) return;
                                                                try {
                                                                    await client.delete(`/orders/${order.id}`);
                                                                    alert('Order deleted.');
                                                                    // Refresh
                                                                    if (searchUsername) {
                                                                        const response = await client.get(`/orders/admin/search?username=${searchUsername}`);
                                                                        setOrders(response.data);
                                                                    } else {
                                                                        fetchAllOrders();
                                                                    }
                                                                } catch (error) {
                                                                    alert('Failed to delete order.');
                                                                }
                                                            }}
                                                            className="text-gray-400 hover:text-gray-600 font-medium"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="p-8 text-center text-gray-500">No orders found (Search by Username or see entire list)</div>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        {/* Product Management */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="font-medium">Product List</h3>
                                <button
                                    onClick={() => setShowAddForm(!showAddForm)}
                                    className="bg-black text-white px-4 py-2 rounded-md text-sm flex items-center gap-2 hover:bg-gray-800"
                                >
                                    <Plus size={16} /> Add Product
                                </button>
                            </div>

                            {showAddForm && (
                                <div className="p-6 bg-gray-50 border-b border-gray-200">
                                    <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                            <input
                                                type="text" required
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                value={newProduct.name}
                                                onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                            <input
                                                type="number" required
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                value={newProduct.price}
                                                onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                                            <input
                                                type="number" required
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                value={newProduct.stock}
                                                onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <button type="submit" className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                                                Save
                                            </button>
                                        </div>
                                        <div className="md:col-span-5">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                                            <select
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                value={newProduct.imageUrl}
                                                onChange={e => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                                            >
                                                <option value="/images/top.png">Tops</option>
                                                <option value="/images/outer.png">Outerwear</option>
                                                <option value="/images/pants.png">Pants</option>
                                                <option value="/images/shoes.png">Shoes</option>
                                                <option value="/images/sample/tshirt.png">Sample T-Shirt</option>
                                                <option value="/images/sample/jacket.png">Sample Jacket</option>
                                                <option value="/images/sample/jeans.png">Sample Jeans</option>
                                                <option value="/images/sample/shoes.png">Sample Shoes</option>
                                            </select>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* Edit Modal / Form Overlay */}
                            {showEditForm && editingProduct && (
                                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                                    <div className="bg-white p-6 rounded-lg w-full max-w-lg">
                                        <h3 className="text-lg font-bold mb-4">Edit Product</h3>
                                        <form onSubmit={handleUpdateProduct} className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                                <input
                                                    type="text" required
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                    value={editingProduct.name}
                                                    onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                                    <input
                                                        type="number" required
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                        value={editingProduct.price}
                                                        onChange={e => setEditingProduct({ ...editingProduct, price: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                                                    <input
                                                        type="number" required
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                        value={editingProduct.stock}
                                                        onChange={e => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                                                <select
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                    value={editingProduct.imageUrl}
                                                    onChange={e => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                                                >
                                                    <option value="/images/top.png">Tops</option>
                                                    <option value="/images/outer.png">Outerwear</option>
                                                    <option value="/images/pants.png">Pants</option>
                                                    <option value="/images/shoes.png">Shoes</option>
                                                    <option value="/images/sample/tshirt.png">Sample T-Shirt</option>
                                                    <option value="/images/sample/jacket.png">Sample Jacket</option>
                                                    <option value="/images/sample/jeans.png">Sample Jeans</option>
                                                    <option value="/images/sample/shoes.png">Sample Shoes</option>
                                                </select>
                                            </div>
                                            <div className="flex gap-2 justify-end mt-4">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowEditForm(false)}
                                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800"
                                                >
                                                    Update
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}

                            {loading ? (
                                <div className="p-8 text-center text-gray-500">Loading...</div>
                            ) : (
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Image</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                            <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {products.map(product => (
                                            <tr key={product.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <img src={product.imageUrl} alt={product.name} className="h-10 w-10 object-cover rounded" />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-medium">{product.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900">₩{product.price.toLocaleString()}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                                                    <span className={`px-2 py-1 rounded-full text-xs ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {product.stock} ea
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <button onClick={() => handleEditProduct(product)} className="text-blue-600 hover:text-blue-900 mr-2 font-medium">
                                                        Edit
                                                    </button>
                                                    <button onClick={() => handleDeleteProduct(product.id)} className="text-red-500 hover:text-red-700 p-1">
                                                        <Trash2 size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
