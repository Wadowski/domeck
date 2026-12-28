// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import type { CreateFolderStatus, FilesErrorTextId } from "../../files/types.js";
import { useToast } from "../../toasts/use-toast.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { toFolderFailureTextId } from "./to-folder-failure-text-id.js";
import type { ListFolderCreateState } from "./types.js";

export const useCreateListFolder = (
  familyId: string | null,
  parentId: string | null,
): ListFolderCreateState => {
  const [status, setStatus] = useState<CreateFolderStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<FilesErrorTextId | null>(null);
  const { showToast } = useToast();

  const create = useCallback(
    async (name: string): Promise<boolean> => {
      setStatus("submitting");
      setErrorTextId(null);
      try {
        await webListsClient.createListFolder(
          { scope: familyId === null ? "personal" : "family", parentId, name },
          familyId ?? undefined,
        );
        setStatus("idle");
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.folders.created" });
        return true;
      } catch (error) {
        setErrorTextId(toFolderFailureTextId(error));
        setStatus("failed");
        return false;
      }
    },
    [familyId, parentId, showToast],
  );

  return { status, errorTextId, create };
};
