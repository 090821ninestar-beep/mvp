import React from 'react';

const ProductCard = ({ product, onClick }) => {
    const isSoldOut = product.stock <= 0;

    return (
        <div
            className="group relative cursor-pointer"
            onClick={() => onClick(product)}
        >
            <div className="aspect-[3/4] w-full overflow-hidden bg-gray-100 rounded-sm mb-4 relative">
                <img
                    src={product.imageUrl || `https://placehold.co/600x800/EEE/31343C?text=${encodeURIComponent(product.name)}`}
                    alt={product.name}
                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />

                {/* Status Badges */}
                <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                    {isSoldOut ? (
                        <div className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-widest">
                            SOLD OUT
                        </div>
                    ) : (
                        <div className="bg-white/90 backdrop-blur text-black text-xs font-bold px-2 py-1 uppercase tracking-widest border border-black/10">
                            ON SALE
                        </div>
                    )}
                </div>

                {isSoldOut && (
                    <div className="absolute inset-0 bg-white/40 group-hover:bg-white/20 transition-colors" />
                )}
            </div>

            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-1">{product.name}</h3>
                    <p className="mt-1 text-sm font-bold text-gray-900">{product.price.toLocaleString()} KRW</p>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
