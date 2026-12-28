// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { useToast } from "../../toasts/use-toast.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import type { ListMoveStatus } from "./types.js";

export const useMoveList = () => {
  const [status, setStatus] = useState<ListMoveStatus>("idle");
  const { showToast } = useToast();

  const move = useCallback(
    async (
      listId: string,
      folderId: string | null,
      ownerFamilyId: string | null,
    ): Promise<boolean> => {
      setStatus("saving");
      try {
        await webListsClient.moveListToFolder(listId, folderId, ownerFamilyId ?? undefined);
        setStatus("idle");
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.folders.move.moved" });
        return true;
      } catch {
        setStatus("failed");
        showToast({ tone: "error", textId: "lists.folders.move.failed" });
        return false;
      }
    },
    [showToast],
  );

  return { status, move };
};
