// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useRef, useState } from "react";
import type { NewNoteFolderDialog, NewNoteFolderDialogState, NoteOwner } from "./types.js";

export const useNewNoteFolderDialog = (): NewNoteFolderDialogState => {
  const [dialog, setDialog] = useState<NewNoteFolderDialog | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const rememberTrigger = useCallback(() => {
    const active = document.activeElement;
    triggerRef.current = active instanceof HTMLElement ? active : null;
  }, []);

  const open = useCallback(() => {
    rememberTrigger();
    setDialog({ sectionOwner: null });
  }, [rememberTrigger]);

  const openIn = useCallback(
    (owner: NoteOwner) => {
      rememberTrigger();
      setDialog({ sectionOwner: owner });
    },
    [rememberTrigger],
  );

  const close = useCallback(() => {
    setDialog(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }, []);

  return { dialog, open, openIn, close };
};
