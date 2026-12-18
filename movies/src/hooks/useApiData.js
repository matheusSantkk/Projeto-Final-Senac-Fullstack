import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../services/api";

/**
 * Carrega dados da API. `fetcher` recebe um AbortSignal e deve ser
 * memorizado com useCallback para não refazer a requisição a cada render.
 */
export function useApiData(fetcher, { enabled = true } = {}) {
  const [state, setState] = useState({
    data: null,
    error: "",
    isLoading: enabled,
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();

    async function load() {
      setState((prev) => ({ ...prev, isLoading: true, error: "" }));
      try {
        const data = await fetcher(controller.signal);
        if (!controller.signal.aborted) {
          setState({ data, error: "", isLoading: false });
        }
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) return;
        setState({
          data: null,
          error: getApiErrorMessage(error),
          isLoading: false,
        });
      }
    }

    load();
    return () => controller.abort();
  }, [fetcher, enabled, reloadToken]);

  const reload = useCallback(() => setReloadToken((prev) => prev + 1), []);

  return { ...state, reload };
}
