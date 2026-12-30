// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@domeck/contracts";
import type { SuggestionPickerProps } from "@domeck/ui";

export type ListItemSuggestionsProps = Pick<
  SuggestionPickerProps,
  "view" | "listboxId" | "labelId" | "activeIndex" | "placement" | "action" | "onPick"
> & {
  readonly listType: ListType;
};
