import type { ListFolderDialogTarget } from "../../types.js";

export type NewListFolderDialogProps = {
  readonly target: ListFolderDialogTarget;
  readonly onClose: () => void;
};
