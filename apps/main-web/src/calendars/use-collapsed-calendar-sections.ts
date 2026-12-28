// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { readCollapsedSections } from "./read-collapsed-sections.js";
import { writeCollapsedSections } from "./write-collapsed-sections.js";

export const useCollapsedCalendarSections = () => {
  const [collapsed, setCollapsed] = useState(readCollapsedSections);

  const toggleSection = (key: string) => {
    const next = new Set(collapsed);
    if (!next.delete(key)) {
      next.add(key);
    }
    writeCollapsedSections(next);
    setCollapsed(next);
  };

  return { collapsed, toggleSection };
};
