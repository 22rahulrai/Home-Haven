const router = require("express").Router();

const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const { verifyToken } = require("../middleware/auth");

const DAY = 24 * 60 * 60 * 1000;

/* CREATE BOOKING */
router.post("/create", verifyToken, async (req, res) => {
  try {
    const { listingId, startDate, endDate } = req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const nights = Math.round((end - start) / DAY);
    if (!(nights >= 1)) {
      return res.status(400).json({ message: "Book at least one night." });
    }
    /* One day of slack, as the guest may be in a time zone behind the server */
    if (start < new Date().setHours(0, 0, 0, 0) - DAY) {
      return res.status(400).json({ message: "Dates are in the past." });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found!" });
    }
    if (String(listing.creator) === req.userId) {
      return res
        .status(400)
        .json({ message: "You can't book your own listing." });
    }

    /* Dates are stored as text, so compare them here and not in the query */
    const bookings = await Booking.find({ listingId: listing._id });
    const taken = bookings.some(
      (b) => start < new Date(b.endDate) && end > new Date(b.startDate)
    );
    if (taken) {
      return res
        .status(409)
        .json({ message: "These dates are already booked." });
    }

    /* Customer, host and price come from the server, never from the request */
    const newBooking = await Booking.create({
      customerId: req.userId,
      hostId: listing.creator,
      listingId: listing._id,
      startDate,
      endDate,
      totalPrice: listing.price * nights,
    });
    res.status(200).json(newBooking);
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .json({ message: "Fail to create a new Booking!", error: err.message });
  }
});

module.exports = router;
