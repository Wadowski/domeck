// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { useListsChanged } from "../use-lists-changed.js";
import type { ListFolder, ListFoldersState } from "../types.js";

export const useTrashedListFolders = (): ListFoldersState => {
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [folders, setFolders] = useState<readonly ListFolder[]>([]);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const page = await webListsClient.listListFolders({ trashed: true });
      if (latestRequest.current === request) {
        setFolders(page.items);
        setStatus("ready");
      }
    } catch {
      if (latestRequest.current === request) {
        setStatus("failed");
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useListsChanged(() => {
    void refresh();
  });

  return useMemo(() => ({ status, folders, refresh }), [status, folders, refresh]);
};
