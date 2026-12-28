// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { useToast } from "../../toasts/use-toast.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { toRestoreFolderFailureTextId } from "./to-restore-folder-failure-text-id.js";
import type { ListFolderRestoreState, ListFolderRestoreStatus } from "./types.js";

export const useRestoreListFolder = (): ListFolderRestoreState => {
  const [status, setStatus] = useState<ListFolderRestoreStatus>("idle");
  const { showToast } = useToast();

  const restore = useCallback(
    async (folderId: string): Promise<void> => {
      setStatus("saving");
      try {
        await webListsClient.restoreListFolder(folderId);
        setStatus("idle");
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.folders.trash.restored" });
      } catch (error) {
        setStatus("failed");
        notifyListsChanged();
        showToast({ tone: "error", textId: toRestoreFolderFailureTextId(error) });
      }
    },
    [showToast],
  );

  return { status, restore };
};
