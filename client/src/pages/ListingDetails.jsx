import { useState } from "react";
import "../styles/ListingDetails.scss";
import { useNavigate, useParams } from "react-router-dom";
import { facilities } from "../data";

import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { DateRange } from "react-date-range";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useLoad from "../useLoad";
import { api, photoUrl } from "../api";
import { useSelector } from "react-redux";

const ListingDetails = () => {
  const { listingId } = useParams();
  const [listing, setListing] = useState(null);

  const { loading, error } = useLoad(`/properties/${listingId}`, setListing);

  /* BOOKING CALENDAR */
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      key: "selection",
    },
  ]);

  const handleSelect = (ranges) => {
    // Update the selected date range when user makes a selection
    setDateRange([ranges.selection]);
  };

  const start = new Date(dateRange[0].startDate);
  const end = new Date(dateRange[0].endDate);
  const dayCount = Math.round((end - start) / (1000 * 60 * 60 * 24)); // Calculate the difference in day unit

  /* SUBMIT BOOKING */
  const customerId = useSelector((state) => state?.user?._id);

  const isOwner = !!customerId && customerId === listing?.creator?._id;
  const [bookingError, setBookingError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!customerId) {
      navigate("/login");
      return;
    }
    setBookingError("");

    try {
      await api("/bookings/create", {
        method: "POST",
        json: {
          customerId,
          listingId,
          hostId: listing.creator?._id,
          startDate: dateRange[0].startDate.toDateString(),
          endDate: dateRange[0].endDate.toDateString(),
          totalPrice: listing.price * dayCount,
        },
      });
      navigate(`/${customerId}/trips`);
    } catch (err) {
      setBookingError(err.message);
    }
  };

  /* Older listings keep all amenities in one comma separated string */
  const amenities = (listing?.amenities || [])
    .flatMap((item) => item.split(","))
    .map((item) => item.trim())
    .filter(Boolean);

  return loading ? (
    <Loader />
  ) : error || !listing ? (
    <ErrorMessage>{error || "Listing not found!"}</ErrorMessage>
  ) : (
    <>
      <div className="listing-details">
        <div className="title">
          <h1>{listing.title}</h1>
          <div></div>
        </div>

        <div className="photos">
          {listing.listingPhotoPaths?.map((item) => (
            <img
              key={item}
              src={photoUrl(item)}
              alt={listing.title}
            />
          ))}
        </div>

        <h2>
          {listing.type} in {listing.city}, {listing.province},{" "}
          {listing.country}
        </h2>
        <p>
          {listing.guestCount} guests - {listing.bedroomCount} bedroom(s) -{" "}
          {listing.bedCount} bed(s) - {listing.bathroomCount} bathroom(s)
        </p>
        <hr />

        <div className="profile">
          <img
            src={photoUrl(listing.creator?.profileImagePath)}
            alt="host"
          />
          <h3>
            Hosted by {listing.creator?.firstName} {listing.creator?.lastName}
          </h3>
        </div>
        <hr />

        <h3>Description</h3>
        <p>{listing.description}</p>
        <hr />

        <h3>{listing.highlight}</h3>
        <p>{listing.highlightDesc}</p>
        <hr />

        <div className="booking">
          <div>
            <h2>What this place offers?</h2>
            <div className="amenities">
              {amenities.map((item, index) => (
                <div className="facility" key={index}>
                  <div className="facility_icon">
                    {
                      facilities.find((facility) => facility.name === item)
                        ?.icon
                    }
                  </div>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2>How long do you want to stay?</h2>
            <div className="date-range-calendar">
              <DateRange
                ranges={dateRange}
                onChange={handleSelect}
                minDate={new Date()}
              />
              {dayCount > 1 ? (
                <h2>
                  ${listing.price} x {dayCount} nights
                </h2>
              ) : (
                <h2>
                  ${listing.price} x {dayCount} night
                </h2>
              )}

              <h2>Total price: ${listing.price * dayCount}</h2>
              <p>Start Date: {dateRange[0].startDate.toDateString()}</p>
              <p>End Date: {dateRange[0].endDate.toDateString()}</p>

              <ErrorMessage>
                {isOwner
                  ? "This is your own listing."
                  : dayCount < 1
                  ? "Choose at least one night."
                  : bookingError}
              </ErrorMessage>
              <button
                className="button"
                type="submit"
                onClick={handleSubmit}
                disabled={isOwner || dayCount < 1}
              >
                BOOKING
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ListingDetails;
