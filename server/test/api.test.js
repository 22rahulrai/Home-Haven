const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server-core");

process.env.JWT_SECRET = "test-secret";
const app = require("../app");
const User = require("../models/User");
const Listing = require("../models/Listing");
const Booking = require("../models/Booking");

const uploadsDir = path.join(__dirname, "../public/uploads");
let mongo, server, base, filesBefore;
let host, guest, listing;

const call = async (method, url, { token, json, form } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(json && { "Content-Type": "application/json" }),
    },
    body: json ? JSON.stringify(json) : form,
  });
  const text = await res.text();
  let body = text;
  try {
    body = JSON.parse(text);
  } catch {}
  return { status: res.status, body, text };
};

const image = (type = "image/png") => new Blob(["fake"], { type });

const register = (email, file = image(), name = "same-name.png") => {
  const form = new FormData();
  const fields = { firstName: "A", lastName: "B", email, password: "pw123456" };
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  if (file) form.append("profileImage", file, name);
  return call("POST", "/auth/register", { form });
};

const login = async (email) =>
  (await call("POST", "/auth/login", { json: { email, password: "pw123456" } }))
    .body;

const listingForm = (overrides = {}, photos = 1) => {
  const form = new FormData();
  const fields = {
    creator: host.user._id,
    category: "Castles",
    type: "Room(s)",
    streetAddress: "1 St",
    aptSuite: "",
    city: "C",
    province: "P",
    country: "X",
    guestCount: 1,
    bedroomCount: 1,
    bedCount: 1,
    bathroomCount: 1,
    amenities: "Wifi,TV",
    title: "Old (castle",
    description: "d",
    highlight: "h",
    highlightDesc: "hd",
    price: 100,
    ...overrides,
  };
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  for (let i = 0; i < photos; i++)
    form.append("listingPhotos", image(), "same-name.png");
  return form;
};

const day = (offset) => new Date(Date.now() + offset * 864e5).toDateString();
const book = (from, to, token = guest.token, extra = {}) =>
  call("POST", "/bookings/create", {
    token,
    json: {
      customerId: guest.user._id,
      hostId: host.user._id,
      listingId: listing._id,
      startDate: day(from),
      endDate: day(to),
      totalPrice: 1,
      ...extra,
    },
  });

before(async () => {
  filesBefore = new Set(fs.readdirSync(uploadsDir));
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
  await register("host@x.io");
  await register("guest@x.io");
  host = await login("host@x.io");
  guest = await login("guest@x.io");
  listing = await Listing.create({
    creator: host.user._id,
    category: "Castles",
    type: "Room(s)",
    streetAddress: "1 St",
    aptSuite: "1",
    city: "C",
    province: "P",
    country: "X",
    guestCount: 1,
    bedroomCount: 1,
    bedCount: 1,
    bathroomCount: 1,
    amenities: ["Wifi,TV"],
    listingPhotoPaths: ["public/uploads/a.png"],
    title: "Old (castle",
    description: "d",
    highlight: "h",
    highlightDesc: "hd",
    price: 100,
  });
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
  // Remove only the files this run uploaded
  fs.readdirSync(uploadsDir)
    .filter((f) => !filesBefore.has(f))
    .forEach((f) => fs.unlinkSync(path.join(uploadsDir, f)));
});

test("password hashes and emails never leak", async () => {
  assert.equal(host.user.password, undefined);
  const reg = await register("third@x.io");
  assert.equal(reg.status, 200);
  assert.ok(!reg.text.includes("$2b$"));
  for (const url of [
    "/properties",
    "/properties/search/all",
    `/properties/${listing._id}`,
    `/users/${host.user._id}/properties`,
  ]) {
    const { text } = await call("GET", url);
    assert.ok(!text.includes("$2b$"), `hash in ${url}`);
    assert.ok(!text.includes("host@x.io"), `email in ${url}`);
  }
});

test("login rejects bad input without a 500", async () => {
  const wrong = { email: "host@x.io", password: "nope" };
  assert.equal((await call("POST", "/auth/login", { json: wrong })).status, 400);
  const missing = { email: "host@x.io" };
  assert.equal(
    (await call("POST", "/auth/login", { json: missing })).status,
    400
  );
  const inject = { email: { $gt: "" }, password: "pw123456" };
  assert.equal(
    (await call("POST", "/auth/login", { json: inject })).status,
    400
  );
});

test("uploads: unique names, images only", async () => {
  assert.notEqual(host.user.profileImagePath, guest.user.profileImagePath);
  assert.match(host.user.profileImagePath, /^public\/uploads\/[^/\\]+$/);
  const img = await call(
    "GET",
    host.user.profileImagePath.replace("public", "")
  );
  assert.equal(img.status, 200);
  const html = await register("evil@x.io", image("text/html"), "evil.html");
  assert.equal(html.status, 400);
  const spoof = await register("evil2@x.io", image("image/png"), "evil.html");
  if (spoof.status === 200)
    assert.doesNotMatch(spoof.body.user.profileImagePath, /html$/);
});

test("creating a listing needs login and uses the token's user", async () => {
  const anon = await call("POST", "/properties/create", {
    form: listingForm(),
  });
  assert.equal(anon.status, 401);
  const ok = await call("POST", "/properties/create", {
    token: guest.token,
    form: listingForm({ category: "Caves" }), // creator claims to be host
  });
  assert.equal(ok.status, 200, ok.text);
  assert.equal(ok.body.creator, guest.user._id);
  assert.deepEqual(ok.body.amenities, ["Wifi", "TV"]);
  const bad = [listingForm({}, 0), listingForm({ price: -5 })];
  for (const form of bad)
    assert.equal(
      (await call("POST", "/properties/create", { token: host.token, form }))
        .status,
      400
    );
});

test("missing listing is 404, search survives regex characters", async () => {
  const id = new mongoose.Types.ObjectId();
  assert.equal((await call("GET", `/properties/${id}`)).status, 404);
  const found = await call("GET", "/properties/search/(castle");
  assert.equal(found.status, 200);
  assert.ok(found.body.some((l) => l._id === String(listing._id)));
});

test("bookings are authenticated, validated and priced by the server", async () => {
  assert.equal((await book(5, 7, null)).status, 401);
  assert.equal((await book(5, 5)).status, 400);
  assert.equal((await book(7, 5)).status, 400);
  assert.equal((await book(-5, -3)).status, 400);
  assert.equal((await book(5, 7, host.token)).status, 400); // own listing
  const ok = await book(5, 7);
  assert.equal(ok.status, 200, ok.text);
  assert.equal(ok.body.totalPrice, 200);
  assert.equal(ok.body.customerId, guest.user._id);
  assert.equal((await book(6, 8)).status, 409); // overlaps
  assert.equal((await book(7, 8)).status, 200); // back to back is fine
});

test("trips and reservations are private", async () => {
  const url = `/users/${guest.user._id}/trips`;
  assert.equal((await call("GET", url)).status, 401);
  assert.equal((await call("GET", url, { token: host.token })).status, 403);
  const mine = await call("GET", url, { token: guest.token });
  assert.equal(mine.body.length, 2);
  assert.ok(!mine.text.includes("$2b$"));
  const res = `/users/${host.user._id}/reservations`;
  assert.equal((await call("GET", res)).status, 401);
  assert.equal(
    (await call("GET", res, { token: host.token })).body.length,
    2
  );
});

test("wishlist toggles, is private, and copes with old and bad data", async () => {
  const url = `/users/${guest.user._id}/${listing._id}`;
  assert.equal((await call("PATCH", url)).status, 401);
  assert.equal((await call("PATCH", url, { token: host.token })).status, 403);
  const gone = `/users/${guest.user._id}/${new mongoose.Types.ObjectId()}`;
  assert.equal((await call("PATCH", gone, { token: guest.token })).status, 404);

  // Old format: a full listing snapshot (with creator hash) plus a null entry
  const snapshot = {
    _id: listing._id,
    title: "stale",
    creator: { password: "$2b$old" },
  };
  await User.updateOne(
    { _id: guest.user._id },
    { wishList: [null, snapshot] }
  );
  const again = await login("guest@x.io");
  assert.ok(!JSON.stringify(again).includes("$2b$"));
  assert.equal(again.user.wishList.length, 1);
  assert.equal(again.user.wishList[0].title, "Old (castle");

  const removed = await call("PATCH", url, { token: guest.token });
  assert.equal(removed.status, 200);
  assert.deepEqual(removed.body.wishList, []);
  const added = await call("PATCH", url, { token: guest.token });
  assert.equal(added.body.wishList[0]._id, String(listing._id));
  assert.equal(added.body.wishList[0].creator._id, host.user._id);
});
