import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";

export function useData(path) {
  const [value, setValue] = useState(null),
    [error, setError] = useState("");
  const load = useCallback(async () => {
    setError("");
    try {
      setValue(await api(path));
    } catch (e) {
      setError(e.message);
    }
  }, [path]);
  useEffect(() => {
    if (path) load();
  }, [load, path]);
  return [value, error, load];
}
