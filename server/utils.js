const mongoose = require("mongoose");
const Listing = require("./models/Listing");

/* The only user fields that other people may see */
const PUBLIC_USER = "firstName lastName profileImagePath";

/* Wish lists hold listing ids. Older accounts hold full listing copies, and
   sometimes null, so accept both. */
const wishListIds = (wishList) =>
  wishList
    .map((item) => String(item?._id || item))
    .filter((id) => mongoose.isValidObjectId(id));

/* Load the current listings for a wish list, in the order they were added */
const loadWishList = async (wishList) => {
  const ids = wishListIds(wishList);
  const listings = await Listing.find({ _id: { $in: ids } }).populate(
    "creator",
    PUBLIC_USER
  );
  return ids
    .map((id) => listings.find((listing) => listing.id === id))
    .filter(Boolean);
};

module.exports = { PUBLIC_USER, wishListIds, loadWishList };
