import type { ListFolder } from "../../../types.js";

export type DeleteListFolderDialogProps = {
  readonly folder: ListFolder;
  readonly onClose: () => void;
};
