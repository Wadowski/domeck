// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { useToast } from "../../toasts/use-toast.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import type { ListFolderDeleteState, ListFolderDeleteStatus } from "./types.js";

export const useDeleteListFolder = (): ListFolderDeleteState => {
  const [status, setStatus] = useState<ListFolderDeleteStatus>("idle");
  const { showToast } = useToast();

  const remove = useCallback(
    async (folderId: string): Promise<boolean> => {
      setStatus("saving");
      try {
        await webListsClient.deleteListFolder(folderId);
        setStatus("idle");
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.folders.deleted" });
        return true;
      } catch {
        setStatus("failed");
        showToast({ tone: "error", textId: "lists.folders.failed" });
        return false;
      }
    },
    [showToast],
  );

  return { status, remove };
};
