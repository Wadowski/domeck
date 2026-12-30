// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@domeck/contracts";

export type ListItemAddFieldProps = {
  readonly listId: string;
  readonly listType: ListType;
  readonly onAdd: (text: string) => Promise<boolean>;
};
