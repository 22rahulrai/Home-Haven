import "../styles/List.scss";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useLoad from "../useLoad";
import { useDispatch, useSelector } from "react-redux";
import { setTripList } from "../redux/state";
import ListingCard from "../components/ListingCard";

const TripList = () => {
  const userId = useSelector((state) => state.user?._id);
  const tripList = useSelector((state) => state.user?.tripList);

  const dispatch = useDispatch();

  const { loading, error } = useLoad(`/users/${userId}/trips`, (data) =>
    dispatch(setTripList(data))
  );

  return loading ? (
    <Loader />
  ) : error ? (
    <ErrorMessage>{error}</ErrorMessage>
  ) : (
    <>
      <h1 className="title-list">Your Trip List</h1>
      <div className="list">
        {tripList?.filter((trip) => trip.listingId).map(
          ({
            _id,
            listingId,
            hostId,
            startDate,
            endDate,
            totalPrice,
            booking = true,
          }) => (
            <ListingCard
              key={_id}
              listingId={listingId._id}
              creator={hostId}
              listingPhotoPaths={listingId.listingPhotoPaths}
              city={listingId.city}
              province={listingId.province}
              country={listingId.country}
              category={listingId.category}
              startDate={startDate}
              endDate={endDate}
              totalPrice={totalPrice}
              booking={booking}
            />
          )
        )}
      </div>
    </>
  );
};

export default TripList;
