import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FiSearch, FiUser, FiArrowLeft, FiPackage } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { getOrdersAction } from '../../redux/actions/adminAction';

// One place for the status colours (the table and the cards share it)
const STATUS_STYLES = {
    delivered: 'bg-green-100 text-green-700',
    processing: 'bg-blue-100 text-blue-700',
    'processing refund': 'bg-yellow-100 text-yellow-700',
    'refund success': 'bg-purple-100 text-purple-700',
    cancelled: 'bg-red-100 text-red-700',
    canceled: 'bg-red-100 text-red-700',
};

const getStatusStyle = (status) =>
    STATUS_STYLES[String(status || '').trim().toLowerCase()] || 'bg-gray-100 text-gray-700';

// Short month ("Jun 25, 2026") keeps the date on one line in the table
const formatDate = (isoString) => {
    const date = new Date(isoString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
};

const truncateId = (id) => id && id.length > 10 ? `${id.substring(0, 10)}...` : id;

const TH = 'px-3 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap';
const TD = 'px-3 py-3 text-sm text-gray-600 whitespace-nowrap';

const StatusPill = ({ status }) => (
    <span className={`inline-block whitespace-nowrap px-2 py-1 rounded-full text-xs font-semibold ${getStatusStyle(status)}`}>
        {status || 'Unknown'}
    </span>
);

// Shows the product picture, or a neutral icon when there is none
// (an <img> with an empty src would show a broken-image icon)
const ProductThumb = ({ product }) =>
    product.images?.[0] ? (
        <img
            className="w-8 h-8 shrink-0 rounded-full object-cover bg-primary/10"
            src={product.images[0]}
            alt="Product Pic"
        />
    ) : (
        <div className="w-8 h-8 shrink-0 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <FiPackage size={14} />
        </div>
    );

// First product of the order, the total item count and how many more products follow
const summarize = (order) => {
    const cart = Array.isArray(order.cart) ? order.cart : [];
    return {
        product: cart[0]?.product || {},
        quantity: cart.reduce((total, item) => total + (Number(item?.quantity) || 0), 0),
        more: Math.max(cart.length - 1, 0),
    };
};

const AdminOrders = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { allOrders, dataLoading } = useSelector((state) => state.admin);

    const [searchTerm, setSearchTerm] = useState('');

    const filteredOrders = allOrders.filter((order) =>
        String(order.status || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        dispatch(getOrdersAction());
    }, [dispatch]);

    return (
        // min-w-0 + w-full lets this page shrink inside a flex/grid parent
        // instead of pushing the whole page wider than the screen
        <div className="relative w-full min-w-0 p-3 sm:p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">All Orders</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Total Orders: <span className="font-semibold text-gray-700">{allOrders.length}</span>
                    </p>
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 mt-2 px-4 py-2.5 cursor-pointer bg-primary hover:bg-primary-dull text-white font-medium rounded-lg transition-all duration-200 shadow-md hover:shadow-lg active:scale-95"
                    >
                        <FiArrowLeft size={18} />
                        <span>Go Back</span>
                    </button>
                </div>

                <div className="relative w-full lg:w-72">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search orders by status..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-full"
                    />
                </div>
            </div>

            {dataLoading && (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            )}

            {!dataLoading && (
                <>
                    {/* Table - Wide screens only (the admin sidebar takes space, so cards are used below xl) */}
                    <div className="hidden xl:block overflow-x-auto bg-white rounded-lg border border-gray-200">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className={TH}>Order ID</th>
                                    <th className={TH}>Product Name</th>
                                    <th className={TH}>User</th>
                                    <th className={TH}>Total Price</th>
                                    <th className={TH}>Quantity</th>
                                    <th className={TH}>Status</th>
                                    <th className={TH}>Order Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredOrders.map((order) => {
                                    const { product, quantity, more } = summarize(order);

                                    return (
                                        <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                            <td title={order._id} className={`${TD} font-mono`}>
                                                {truncateId(order._id)}
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex items-center gap-2 max-w-56">
                                                    <ProductThumb product={product} />
                                                    <span title={product.name} className="text-sm font-medium text-gray-800 truncate">
                                                        {product.name || 'N/A'}
                                                    </span>
                                                    {more > 0 && (
                                                        <span className="shrink-0 text-xs text-gray-400">+{more} more</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td title={order.user} className={`${TD} font-mono`}>
                                                {truncateId(order.user)}
                                            </td>
                                            <td className={TD}>${order.totalPrice}</td>
                                            <td className={TD}>{quantity}</td>
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                <StatusPill status={order.status} />
                                            </td>
                                            <td className={TD}>{formatDate(order.createdAt)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Card View - phones, tablets and small laptops (1 column, 2 from sm) */}
                    <div className="xl:hidden grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-4">
                        {filteredOrders.map((order) => {
                            const { product, quantity, more } = summarize(order);

                            return (
                                <div key={order._id} className="min-w-0 bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <ProductThumb product={product} />
                                            <div className="min-w-0">
                                                <h3 className="font-semibold text-gray-800 truncate">
                                                    {product.name || 'N/A'}
                                                    {more > 0 && (
                                                        <span className="ml-1 text-xs font-normal text-gray-400">+{more} more</span>
                                                    )}
                                                </h3>
                                                <p title={order._id} className="text-xs text-gray-500 font-mono truncate">
                                                    {truncateId(order._id)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="shrink-0">
                                            <StatusPill status={order.status} />
                                        </div>
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-3">
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Total Price</p>
                                            <p className="text-sm text-gray-700">${order.totalPrice}</p>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Quantity</p>
                                            <p className="text-sm text-gray-700">{quantity}</p>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Order Date</p>
                                            <p className="text-sm text-gray-700">{formatDate(order.createdAt)}</p>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">User</p>
                                            <p title={order.user} className="text-sm text-gray-700 font-mono truncate">
                                                {truncateId(order.user)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {filteredOrders.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                            <FiUser className="mx-auto text-gray-300 text-5xl mb-4" />
                            <p className="text-gray-500">No order found</p>
                            <p className="text-sm text-gray-400 mt-1">Try adjusting your search</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminOrders;