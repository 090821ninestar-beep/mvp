import React from 'react';
import { X, ShoppingBag } from 'lucide-react';

const ProductDetailModal = ({ product, isOpen, onClose, onBuy }) => {
    if (!isOpen || !product) return null;

    const isSoldOut = product.stock <= 0;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            {/* Background backdrop */}
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div
                    className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
                    aria-hidden="true"
                    onClick={onClose}
                ></div>

                {/* Modal panel */}
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    <div className="absolute top-0 right-0 pt-4 pr-4">
                        <button
                            type="button"
                            className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
                            onClick={onClose}
                        >
                            <span className="sr-only">Close</span>
                            <X size={24} />
                        </button>
                    </div>

                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="sm:flex sm:items-start">
                            <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Image */}
                                    <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-100">
                                        <img
                                            src={product.imageUrl || `https://placehold.co/600x800/EEE/31343C?text=${encodeURIComponent(product.name)}`}
                                            alt={product.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    {/* Info */}
                                    <div className="flex flex-col h-full">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h3>
                                                {isSoldOut ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        SOLD OUT
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        ON SALE
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-xl font-bold text-gray-900 mb-6">
                                                {product.price.toLocaleString()} KRW
                                            </p>

                                            <div className="prose prose-sm text-gray-500 mb-6">
                                                <h4 className="text-sm font-medium text-gray-900 mb-2">Description</h4>
                                                <p>{product.description || "No detailed description available for this product."}</p>
                                            </div>

                                            <div className="border-t border-gray-100 pt-4">
                                            </div>
                                        </div>

                                        <div className="mt-auto pt-6">
                                            <button
                                                type="button"
                                                disabled={isSoldOut}
                                                onClick={() => {
                                                    onBuy(product.id);
                                                    onClose();
                                                }}
                                                className={`w-full inline-flex justify-center items-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black
                                                    ${isSoldOut ? 'bg-gray-300 cursor-not-allowed' : 'bg-black hover:bg-gray-800'}`}
                                            >
                                                <ShoppingBag className="mr-2" size={20} />
                                                {isSoldOut ? 'Sold Out' : 'Buy Now'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;
