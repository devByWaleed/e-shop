import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    RxDashboard
} from 'react-icons/rx';
import {
    FiShoppingBag,
    FiPackage,
    FiFolderPlus,
    FiMail,
} from 'react-icons/fi';
import { MdOutlineLocalOffer, MdOutlinePercent, MdEventNote } from 'react-icons/md';
import { VscNewFile } from 'react-icons/vsc';
import { AiOutlineRotateLeft } from 'react-icons/ai';


const DashboardSidebar = ({ active, setActive }) => {
    const navigate = useNavigate();


    // Cleaned up icons to perfectly match your SellerProfile routing map (IDs 1-11)
    const menuItems = [
        { id: 1, label: "Dashboard", icon: <RxDashboard size={20} /> },
        { id: 2, label: "All Orders", icon: <FiShoppingBag size={20} /> },
        { id: 3, label: "All Products", icon: <FiPackage size={20} /> },
        { id: 4, label: "Create Product", icon: <FiFolderPlus size={20} /> },
        { id: 5, label: "All Events", icon: <MdEventNote size={20} /> },
        { id: 6, label: "Create Event", icon: <VscNewFile size={20} /> },
        { id: 7, label: "Shop Inbox", icon: <FiMail size={20} /> },
        { id: 8, label: "Discount Codes", icon: <MdOutlinePercent size={20} /> },
        { id: 9, label: "Refunds", icon: <AiOutlineRotateLeft size={20} /> }
    ];

    const handleNavigation = (item) => {
        setActive(item.id);
        if (item.path) {
            navigate(item.path);
        }
    };

    return (
        /* Mobile: flex-row, horizontal scrolling slider
           Desktop (md): flex-col static sidebar stack.
           min-w-0 + max-w-full stop the row from stretching the page sideways. */
        <nav
            aria-label="Seller menu"
            className="w-full min-w-0 max-w-full bg-white shadow-sm rounded-xl p-2 sm:p-3 md:p-4 md:pt-8 flex flex-row md:flex-col gap-1 sm:gap-2 overflow-x-auto md:overflow-x-visible no-scrollbar border border-gray-100"
        >
            {menuItems.map((item) => {
                const isSelected = active === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => handleNavigation(item)}
                        aria-current={isSelected ? "page" : undefined}
                        className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 md:w-full transition-all duration-200 cursor-pointer ${isSelected
                            ? "bg-secondary/10 text-secondary md:bg-gray-50"
                            : "text-gray-500 hover:text-gray-900 hover:bg-gray-50/50"
                            }`}
                    >
                        <span className={isSelected ? "text-secondary" : "text-gray-400"}>
                            {item.icon}
                        </span>
                        <span>{item.label}</span>
                    </button>
                );
            })}
        </nav>
    );
};

export default DashboardSidebar;