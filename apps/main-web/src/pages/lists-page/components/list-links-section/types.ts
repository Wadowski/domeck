// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListLinks } from "../../../../lists/types.js";

export type ListLinksSectionProps = {
  readonly listId: string;
  readonly links: ListLinks;
  readonly compact: boolean;
  readonly canEdit: boolean;
};
