import { store } from "./redux/store";
import { setLogout } from "./redux/state";

/* Set REACT_APP_API_URL to use another server, see .env.example */
export const API_URL = (
  process.env.REACT_APP_API_URL || "https://home-haven-wu19.onrender.com"
).replace(/\/+$/, "");

/* Call the server. Returns the JSON body, or throws an Error with a message
   that can be shown to the user. */
export const api = async (path, { json, ...options } = {}) => {
  const { token } = store.getState();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(API_URL + path, {
      ...options,
      headers,
      body: json ? JSON.stringify(json) : options.body,
    });
  } catch {
    throw new Error("Can't reach the server. Please try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    /* The session expired */
    if (response.status === 401 && token) store.dispatch(setLogout());
    throw new Error(data?.message || "Something went wrong. Please try again.");
  }
  return data;
};

/* URL of an uploaded photo. Paths look like "public/uploads/name.png", and
   older ones saved on Windows use backslashes. */
export const photoUrl = (path) => {
  if (!path) return undefined;
  const parts = path.replace(/\\/g, "/").replace(/^\/?public\//, "").split("/");
  return `${API_URL}/${parts.map(encodeURIComponent).join("/")}`;
};
