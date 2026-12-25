const router = require("express").Router();

const Booking = require("../models/Booking");
const User = require("../models/User");
const Listing = require("../models/Listing");
const { verifyToken, requireSelf } = require("../middleware/auth");
const { PUBLIC_USER, wishListIds, loadWishList } = require("../utils");

/* Bookings with their people and listing filled in */
const findBookings = (filter) =>
  Booking.find(filter)
    .populate("customerId hostId", PUBLIC_USER)
    .populate("listingId");

/* GET TRIP LIST */
router.get("/:userId/trips", verifyToken, requireSelf, async (req, res) => {
  try {
    const { userId } = req.params;
    const trips = await findBookings({ customerId: userId });
    res.status(202).json(trips);
  } catch (err) {
    console.log(err);
    res
      .status(404)
      .json({ message: "Can not find trips!", error: err.message });
  }
});

/* ADD LISTING TO WISHLIST */
router.patch("/:userId/:listingId", verifyToken, requireSelf, async (req, res) => {
  try {
    const { userId, listingId } = req.params;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    const ids = wishListIds(user.wishList);
    const isSaved = ids.includes(listingId);

    if (!isSaved && !(await Listing.exists({ _id: listingId }))) {
      return res.status(404).json({ message: "Listing not found!" });
    }

    user.wishList = isSaved
      ? ids.filter((id) => id !== listingId)
      : [...ids, listingId];
    await user.save();

    res.status(200).json({
      message: isSaved
        ? "Listing is removed from wish list"
        : "Listing is added to wish list",
      wishList: await loadWishList(user.wishList),
    });
  } catch (err) {
    console.log(err);
    res.status(404).json({ error: err.message });
  }
});

/* GET PROPERTY LIST */
router.get("/:userId/properties", async (req, res) => {
  try {
    const { userId } = req.params;
    const properties = await Listing.find({ creator: userId }).populate(
      "creator",
      PUBLIC_USER
    );
    res.status(202).json(properties);
  } catch (err) {
    console.log(err);
    res
      .status(404)
      .json({ message: "Can not find properties!", error: err.message });
  }
});

/* GET RESERVATION LIST */
router.get("/:userId/reservations", verifyToken, requireSelf, async (req, res) => {
  try {
    const { userId } = req.params;
    const reservations = await findBookings({ hostId: userId });
    res.status(202).json(reservations);
  } catch (err) {
    console.log(err);
    res
      .status(404)
      .json({ message: "Can not find reservations!", error: err.message });
  }
});

module.exports = router;
