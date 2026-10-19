import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FiSearch, FiUser, FiArrowLeft, FiPackage } from 'react-icons/fi';
import { IoMdEye } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import { getEventsAction } from '../../redux/actions/adminAction';

// Short month ("Jun 25, 2026") keeps the date on one line
const formatDate = (isoString) => {
    const date = new Date(isoString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
};

// Helper to safely truncate MongoDB ObjectIds for display UI
const truncateId = (id) => id && id.length > 10 ? `${id.substring(0, 10)}...` : id;

// "Home Appliances" -> "home-appliances" (safe when the category is missing)
const toSlug = (category) => String(category || '').trim().toLowerCase().replace(/\s+/g, '-');

const TH = 'px-3 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap';
const TD = 'px-3 py-3 text-sm text-gray-600 whitespace-nowrap';

// Picture, or a neutral icon when there is none (an empty <img src> shows a broken image)
const Thumb = ({ src, alt }) =>
    src ? (
        <img className="w-8 h-8 shrink-0 rounded-full object-cover bg-primary/10" src={src} alt={alt} />
    ) : (
        <div className="w-8 h-8 shrink-0 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <FiPackage size={14} />
        </div>
    );

const AdminEvents = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { allEvents, dataLoading } = useSelector((state) => state.admin);

    const [searchTerm, setSearchTerm] = useState('');

    const filteredEvents = allEvents.filter((event) =>
        String(event.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const openEvent = (event) => navigate(`/events/${toSlug(event.category)}/${event._id}`);
    const openShop = (event) => event.shop?._id && navigate(`/shop/${event.shop._id}`);

    useEffect(() => {
        dispatch(getEventsAction());
    }, [dispatch]);

    return (
        // min-w-0 + w-full lets this page shrink inside a flex/grid parent
        <div className="relative w-full min-w-0 p-3 sm:p-4">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">All Events</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Total Events: <span className="font-semibold text-gray-700">{allEvents.length}</span>
                    </p>
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 mt-2 px-4 py-2.5 cursor-pointer bg-primary hover:bg-primary-dull text-white font-medium rounded-lg transition-all duration-200 shadow-md hover:shadow-lg active:scale-95"
                    >
                        <FiArrowLeft size={18} />
                        <span>Go Back</span>
                    </button>
                </div>

                {/* Search Bar */}
                <div className="relative w-full lg:w-72">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-full"
                    />
                </div>
            </div>

            {/* Loading State */}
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
                                    <th className={TH}>Event ID</th>
                                    <th className={TH}>Name</th>
                                    <th className={TH}>Seller</th>
                                    <th className={TH}>Price</th>
                                    <th className={TH}>Stock</th>
                                    <th className={TH}>Sold out</th>
                                    <th className={TH}>Status</th>
                                    <th className={TH}>Preview</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredEvents.map((event) => (
                                    <tr key={event._id} className="hover:bg-gray-50 transition-colors">
                                        <td title={event._id} className={`${TD} font-mono`}>
                                            {truncateId(event._id)}
                                        </td>
                                        <td className="px-3 py-3">
                                            <div className="flex items-center gap-2 max-w-56">
                                                <Thumb src={event.images?.[0]} alt="Event Pic" />
                                                <span title={event.name} className="text-sm font-medium text-gray-800 truncate">
                                                    {event.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-3 py-3">
                                            <button
                                                type="button"
                                                onClick={() => openShop(event)}
                                                title={event.shop?.name}
                                                className="flex items-center gap-2 max-w-45 cursor-pointer text-left hover:text-primary"
                                            >
                                                <Thumb src={event.shop?.avatar} alt="Seller Pic" />
                                                <span className="text-sm text-gray-600 truncate">{event.shop?.name || 'N/A'}</span>
                                            </button>
                                        </td>
                                        <td className={TD}>${event.discountPrice}</td>
                                        <td className={TD}>{event.stock}</td>
                                        <td className={TD}>{event.soldOut}</td>
                                        <td className={`${TD} uppercase`}>{event.status}</td>
                                        <td className="px-3 py-3 text-sm text-gray-600">
                                            <button
                                                type="button"
                                                title="Preview event"
                                                aria-label="Preview event"
                                                onClick={() => openEvent(event)}
                                                className="hover:text-primary cursor-pointer"
                                            >
                                                <IoMdEye size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Card View - phones, tablets and small laptops */}
                    <div className="xl:hidden grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-4">
                        {filteredEvents.map((event) => (
                            <div key={event._id} className="min-w-0 bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <Thumb src={event.images?.[0]} alt="Event Pic" />
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-gray-800 truncate">{event.name}</h3>
                                            <p title={event._id} className="text-xs text-gray-500 font-mono truncate">
                                                {truncateId(event._id)}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        title="Preview event"
                                        aria-label="Preview event"
                                        onClick={() => openEvent(event)}
                                        className="shrink-0 text-gray-500 hover:text-primary cursor-pointer"
                                    >
                                        <IoMdEye size={20} />
                                    </button>
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-3">
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500">Seller</p>
                                        <button
                                            type="button"
                                            onClick={() => openShop(event)}
                                            className="block max-w-full text-sm text-gray-700 truncate cursor-pointer hover:text-primary"
                                        >
                                            {event.shop?.name || 'N/A'}
                                        </button>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500">Price</p>
                                        <p className="text-sm text-gray-700">${event.discountPrice}</p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500">Stock / Sold out</p>
                                        <p className="text-sm text-gray-700">{event.stock} / {event.soldOut}</p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500">Status</p>
                                        <p className="text-sm text-gray-700 uppercase">{event.status || 'N/A'}</p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500">Created</p>
                                        <p className="text-sm text-gray-700">{formatDate(event.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Empty State */}
                    {filteredEvents.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                            <FiUser className="mx-auto text-gray-300 text-5xl mb-4" />
                            <p className="text-gray-500">No event found</p>
                            <p className="text-sm text-gray-400 mt-1">Try adjusting your search</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminEvents;