// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const DRIVE_SWITCHER_COLUMN = "15rem";

const toColumns = (narrow: boolean, detailsOpen: boolean, drivesShown: boolean): string => {
  if (narrow) {
    return "minmax(0, 1fr)";
  }
  const columns = [
    drivesShown ? DRIVE_SWITCHER_COLUMN : null,
    "minmax(0, 1fr)",
    detailsOpen ? tokens.size.detailsPanel : null,
  ];
  return columns.filter((column) => column !== null).join(" ");
};

export const filesLayoutStyle = (
  narrow: boolean,
  detailsOpen: boolean,
  drivesShown: boolean,
): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: toColumns(narrow, detailsOpen, drivesShown),
  alignItems: "start",
  gap: tokens.space[5],
  minWidth: 0,
});

export const filesLayoutContentStyle: CSSProperties = {
  minWidth: 0,
};

export const filesLayoutAsideStyle: CSSProperties = {
  position: "sticky",
  top: `calc(3.5rem + ${tokens.space[4]})`,
  alignSelf: "start",
  minWidth: 0,
};
