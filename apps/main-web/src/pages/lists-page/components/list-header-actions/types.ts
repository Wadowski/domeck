// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListHeaderActionsProps = {
  readonly listId: string;
  readonly title: string;
  readonly folderId: string | null;
  readonly ownerFamilyId: string | null;
  readonly ownerName: string | null;
};
