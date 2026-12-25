import { useEffect, useRef, useState } from "react";
import { api } from "./api";

/* Fetch a path when it changes and pass the result to onData. Answers for a
   path that is no longer wanted are ignored. */
const useLoad = (path, onData) => {
  const [state, setState] = useState({ loading: true, error: null });
  const onDataRef = useRef(onData);
  onDataRef.current = onData;

  useEffect(() => {
    let active = true;
    setState({ loading: true, error: null });
    api(path)
      .then((data) => {
        if (!active) return;
        onDataRef.current(data);
        setState({ loading: false, error: null });
      })
      .catch((err) => {
        if (active) setState({ loading: false, error: err.message });
      });
    return () => {
      active = false;
    };
  }, [path]);

  return state;
};

export default useLoad;
