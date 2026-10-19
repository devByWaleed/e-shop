import EventProduct from '../components/EventCard';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getAllEvents } from '../redux/actions/eventAction';

const Events = () => {
    const { eventLoading, allEvents, eventError } = useSelector((state) => state.event);

    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getAllEvents())
    }, [dispatch])

    const hasEvents = Array.isArray(allEvents) && allEvents.length > 0;

    return (
        <div className="py-10 bg-gray-50">
            <h1 className="text-center text-3xl font-bold mb-8">Current Flash Events</h1>

            {eventLoading && !hasEvents ? (
                <p className="text-center text-gray-500">Loading events...</p>
                // ) : eventError && !hasEvents ? (
                //     <p className="text-center text-red-500">
                //         Could not load events. Please try again later.
                //     </p>
            ) : !hasEvents ? (
                <div className="text-center py-16">
                    <p className="text-xl font-semibold text-gray-700">No live events right now</p>
                    <p className="text-gray-500 mt-2">
                        There are no flash events running at the moment. Please check back soon!
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-8">
                    {allEvents.map((product) => (
                        <EventProduct key={product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Events;