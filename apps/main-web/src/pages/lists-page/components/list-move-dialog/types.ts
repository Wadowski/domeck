// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListMoveDialogProps = {
  readonly listId: string;
  readonly title: string;
  readonly ownerFamilyId: string | null;
  readonly familyName: string | null;
  readonly folderId: string | null;
  readonly narrow: boolean;
  readonly onClose: () => void;
};
