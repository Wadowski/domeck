// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { LinkPickerNoteCaptionTextId } from "../link-picker-note-list/components/link-picker-note-row/types.js";

export type LinkPickerRowProps = {
  readonly id: string;
  readonly title: string;
  readonly captionTextId?: LinkPickerNoteCaptionTextId;
  readonly icon: ReactNode;
  readonly linked: boolean;
  readonly disabled: boolean;
  readonly onChoose: () => void;
};
