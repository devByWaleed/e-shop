import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';

// Same paths the sidebar navigates to. The first match wins, "/admin-profile" alone is the dashboard.
const PATH_TO_ACTIVE_ID = [
    ['/admin-profile/orders', 2],
    ['/admin-profile/products', 3],
    ['/admin-profile/users', 4],
    ['/admin-profile/events', 5],
    ['/admin-profile/sellers', 6],
    ['/admin-profile/inbox', 7],
];

const AdminProfile = () => {
    const location = useLocation();

    // The highlighted menu item comes straight from the URL, so there is no state to get out of sync
    const active =
        PATH_TO_ACTIVE_ID.find(([path]) => location.pathname.startsWith(path))?.[1] ?? 1;

    return (
        <div className="min-h-screen bg-gray-50/40 py-6 sm:py-8 px-3 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 md:gap-6">

                {/* Left Sidebar Menu Component */}
                <div className="w-full min-w-0 md:w-64 lg:w-72 shrink-0">
                    {/* The sidebar navigates by itself, the URL decides which item is active */}
                    <AdminSidebar active={active} setActive={() => { }} />
                </div>

                {/* Right Content Column - Renders child routes via Outlet.
                    min-w-0 is the important part: a flex item cannot shrink below its content
                    by default, so a wide table would push the whole page wider than the screen. */}
                <div className="flex-1 min-w-0 bg-white p-3 sm:p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
                    <Outlet />
                </div>

            </div>
        </div>
    );
};

export default AdminProfile;