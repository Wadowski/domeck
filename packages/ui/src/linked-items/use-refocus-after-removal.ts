// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import type { LinkedItem } from "./types.js";

export const useRefocusAfterRemoval = (items: readonly LinkedItem[]) => {
  const addRef = useRef<HTMLDivElement>(null);
  const removedId = useRef<string | null>(null);

  useEffect(() => {
    const id = removedId.current;
    if (id === null || items.some((item) => item.id === id)) {
      return;
    }
    removedId.current = null;
    if (document.activeElement === null || document.activeElement === document.body) {
      addRef.current?.querySelector("button")?.focus();
    }
  }, [items]);

  const markRemoved = (id: string) => {
    removedId.current = id;
  };

  const forgetRemoval = () => {
    removedId.current = null;
  };

  return { addRef, markRemoved, forgetRemoval };
};
