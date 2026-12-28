import { RenameFolderDialog } from "../../../../forms/rename-folder-dialog/rename-folder-dialog.js";
import { useRenameListFolder } from "../../use-rename-list-folder.js";
import type { RenameListFolderDialogProps } from "./types.js";

export const RenameListFolderDialog = ({ folder, onClose }: RenameListFolderDialogProps) => {
  const { status, errorTextId, rename } = useRenameListFolder();

  return (
    <RenameFolderDialog
      folderName={folder.name}
      status={status}
      errorTextId={errorTextId}
      rename={(name) => rename(folder.id, name)}
      onClose={onClose}
    />
  );
};
