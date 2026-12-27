// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

export type LinkedItemType = "calendar-event" | "file" | "list" | "note";

export type LinkedItemTone = "event" | "folder" | "file" | "note" | "list";

export type LinkedItemTypeTextId =
  | "entityLinks.type.calendar-event"
  | "entityLinks.type.file"
  | "entityLinks.type.folder"
  | "entityLinks.type.list"
  | "entityLinks.type.note";

export type LinkedItemsMode = "view" | "edit";

export type LinkedItemsStatus = "loading" | "failed" | "ready";

export type LinkedItem = {
  readonly id: string;
  readonly entityType: LinkedItemType;
  readonly isFolder?: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly onActivate?: () => void;
  readonly onRemove?: () => void;
};

export type LinkedItemsHeading = {
  readonly id: string;
  readonly textId: ParseKeys;
  readonly focusable?: boolean;
};

export type LinkedItemsProps = {
  readonly status: LinkedItemsStatus;
  readonly items: readonly LinkedItem[];
  readonly mode: LinkedItemsMode;
  readonly testIdPrefix: string;
  readonly heading?: LinkedItemsHeading;
  readonly emptyTextId: ParseKeys;
  readonly failedTextId: ParseKeys;
  readonly retryTextId: ParseKeys;
  readonly onRetry: () => void;
  readonly addAction?: ReactNode;
};
