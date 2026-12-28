// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import type { CreateFolderStatus, FilesErrorTextId } from "../../files/types.js";
import { useToast } from "../../toasts/use-toast.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { toFolderFailureTextId } from "./to-folder-failure-text-id.js";
import type { ListFolderRenameState } from "./types.js";

export const useRenameListFolder = (): ListFolderRenameState => {
  const [status, setStatus] = useState<CreateFolderStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<FilesErrorTextId | null>(null);
  const { showToast } = useToast();

  const rename = useCallback(
    async (folderId: string, name: string): Promise<boolean> => {
      setStatus("submitting");
      setErrorTextId(null);
      try {
        await webListsClient.renameListFolder(folderId, name);
        setStatus("idle");
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.folders.renamed" });
        return true;
      } catch (error) {
        setErrorTextId(toFolderFailureTextId(error));
        setStatus("failed");
        return false;
      }
    },
    [showToast],
  );

  return { status, errorTextId, rename };
};
