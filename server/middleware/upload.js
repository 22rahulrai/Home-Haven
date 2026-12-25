const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const UPLOADS_DIR = path.join(__dirname, "../public/uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

/* The extension comes from this list, never from the client's file name.
   SVG is left out on purpose: it can contain scripts. */
const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) =>
    cb(null, crypto.randomUUID() + EXTENSIONS[file.mimetype]),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) return cb(null, true);
    const err = new Error("Only JPG, PNG, WebP, GIF or AVIF images are allowed.");
    err.status = 400;
    cb(err);
  },
});

/* Path saved in the database, the same on every OS */
const publicPath = (file) => `public/uploads/${file.filename}`;

module.exports = { upload, publicPath };
