import type { ListFolder } from "../../../types.js";

export type RenameListFolderDialogProps = {
  readonly folder: ListFolder;
  readonly onClose: () => void;
};
