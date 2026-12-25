const router = require("express").Router();

const Listing = require("../models/Listing");
const { verifyToken } = require("../middleware/auth");
const { upload, publicPath } = require("../middleware/upload");
const { PUBLIC_USER } = require("../utils");

/* CREATE LISTING */
router.post("/create", verifyToken, upload.array("listingPhotos"), async (req, res) => {
  try {
    /* Take the information from the form */
    const {
      category,
      type,
      streetAddress,
      aptSuite,
      city,
      province,
      country,
      guestCount,
      bedroomCount,
      bedCount,
      bathroomCount,
      amenities,
      title,
      description,
      highlight,
      highlightDesc,
      price,
    } = req.body;

    const listingPhotos = req.files;

    if (!listingPhotos?.length) {
      return res.status(400).json({ message: "Add at least one photo." });
    }

    const listingPhotoPaths = listingPhotos.map(publicPath);

    const newListing = new Listing({
      creator: req.userId,
      category,
      type,
      streetAddress,
      aptSuite,
      city,
      province,
      country,
      guestCount,
      bedroomCount,
      bedCount,
      bathroomCount,
      /* Sent as one comma separated string */
      amenities: String(amenities || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      listingPhotoPaths,
      title,
      description,
      highlight,
      highlightDesc,
      price,
    });

    await newListing.save();

    res.status(200).json(newListing);
  } catch (err) {
    res
      .status(err.name === "ValidationError" ? 400 : 500)
      .json({ message: "Fail to create Listing", error: err.message });
    console.log(err);
  }
});

/* GET lISTINGS BY CATEGORY */
router.get("/", async (req, res) => {
  const qCategory = req.query.category;

  try {
    let listings;
    if (qCategory) {
      // populate replaces the creator id with that user's public info
      listings = await Listing.find({ category: qCategory }).populate(
        "creator",
        PUBLIC_USER
      );
    } else {
      listings = await Listing.find().populate("creator", PUBLIC_USER);
    }

    res.status(200).json(listings);
  } catch (err) {
    res
      .status(404)
      .json({ message: "Fail to fetch listings", error: err.message });
    console.log(err);
  }
});

/* GET LISTINGS BY SEARCH */
router.get("/search/:search", async (req, res) => {
  const { search } = req.params;

  try {
    let listings = [];
    /* Match the text literally, so characters like "(" don't break the regex */
    const pattern = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    if (search === "all") {
      listings = await Listing.find().populate("creator", PUBLIC_USER);
    } else {
      listings = await Listing.find({
        $or: [
          { category: { $regex: pattern, $options: "i" } },
          { title: { $regex: pattern, $options: "i" } },
        ],
      }).populate("creator", PUBLIC_USER);
    }

    res.status(200).json(listings);
  } catch (err) {
    res
      .status(404)
      .json({ message: "Fail to fetch listings", error: err.message });
    console.log(err);
  }
});

/* LISTING DETAILS */
router.get("/:listingId", async (req, res) => {
  try {
    const { listingId } = req.params;
    const listing = await Listing.findById(listingId).populate("creator", PUBLIC_USER);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found!" });
    }
    res.status(202).json(listing);
  } catch (err) {
    res
      .status(404)
      .json({ message: "Listing can not found!", error: err.message });
  }
});

module.exports = router;
