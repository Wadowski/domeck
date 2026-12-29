// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../../../async-resource/types.js";
import { useDebouncedValue } from "../../../files/use-debounced-value.js";
import { LINK_PICKER_SEARCH_DEBOUNCE_MS } from "../../constants.js";
import type { LinkSearchHit, LinkSearchState } from "./types.js";

export const useLinkSearch = (
  searchText: string,
  load: (query: string, signal: AbortSignal) => Promise<readonly LinkSearchHit[]>,
): LinkSearchState => {
  const query = useDebouncedValue(searchText.trim(), LINK_PICKER_SEARCH_DEBOUNCE_MS);
  const [hits, setHits] = useState<readonly LinkSearchHit[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const latest = useRef(new AbortController());

  const retry = useCallback(async () => {
    latest.current.abort();
    const request = new AbortController();
    latest.current = request;
    setStatus("loading");
    try {
      const loaded = await load(query, request.signal);
      if (!request.signal.aborted) {
        setHits(loaded);
        setStatus("ready");
      }
    } catch {
      if (!request.signal.aborted) {
        setStatus("failed");
      }
    }
  }, [query, load]);

  useEffect(() => {
    void retry();
    return () => latest.current.abort();
  }, [retry]);

  return { hits, status, retry };
};
