import type { ListFolder } from "../../../types.js";

export type ListFolderActionsMenuProps = {
  readonly folder: ListFolder;
  readonly familyId: string | null;
  readonly ownerName: string;
  readonly canAddSubfolder: boolean;
};

export type ListFolderDialog = "newSubfolder" | "rename" | "delete";
