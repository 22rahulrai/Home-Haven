import "../styles/List.scss";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useLoad from "../useLoad";
import { useDispatch, useSelector } from "react-redux";
import { setReservationList } from "../redux/state";
import ListingCard from "../components/ListingCard";

const ReservationList = () => {
  const userId = useSelector((state) => state.user?._id);
  const reservationList = useSelector((state) => state.user?.reservationList);

  const dispatch = useDispatch();

  const { loading, error } = useLoad(`/users/${userId}/reservations`, (data) =>
    dispatch(setReservationList(data))
  );

  return loading ? (
    <Loader />
  ) : error ? (
    <ErrorMessage>{error}</ErrorMessage>
  ) : (
    <>
      <h1 className="title-list">Your Reservation List</h1>
      <div className="list">
        {reservationList?.filter((item) => item.listingId).map(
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

export default ReservationList;
