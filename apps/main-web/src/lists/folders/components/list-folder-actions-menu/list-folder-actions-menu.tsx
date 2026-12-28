// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu } from "@offgrid/ui";
import type { MenuAction } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DeleteListFolderDialog } from "../delete-list-folder-dialog/delete-list-folder-dialog.js";
import { NewListFolderDialog } from "../new-list-folder-dialog/new-list-folder-dialog.js";
import { RenameListFolderDialog } from "../rename-list-folder-dialog/rename-list-folder-dialog.js";
import type { ListFolderActionsMenuProps, ListFolderDialog } from "./types.js";

export const ListFolderActionsMenu = ({
  folder,
  familyId,
  ownerName,
  canAddSubfolder,
}: ListFolderActionsMenuProps) => {
  const { t } = useTranslation();
  const [dialog, setDialog] = useState<ListFolderDialog | null>(null);
  const close = () => setDialog(null);
  const items: MenuAction[] = [
    ...(canAddSubfolder
      ? [
          {
            id: "new-subfolder",
            textId: "lists.folders.menu.newSubfolder" as const,
            icon: "create_new_folder",
            tone: "default" as const,
            testId: "folder-action-new-subfolder",
            onSelect: () => setDialog("newSubfolder"),
          },
        ]
      : []),
    {
      id: "rename",
      textId: "lists.folders.menu.rename",
      icon: "edit",
      tone: "default",
      testId: "folder-action-rename",
      onSelect: () => setDialog("rename"),
    },
    {
      id: "delete",
      textId: "lists.folders.menu.delete",
      icon: "delete",
      tone: "danger",
      testId: "folder-action-delete",
      onSelect: () => setDialog("delete"),
    },
  ];

  return (
    <>
      <Menu
        label={t("lists.folders.menu.label")}
        items={items}
        triggerTestId={`folder-actions-${folder.id}`}
        menuTestId={`folder-actions-menu-${folder.id}`}
      />
      {dialog === "newSubfolder" ? (
        <NewListFolderDialog
          target={{
            familyId,
            ownerName,
            parent: { id: folder.id, name: folder.name },
          }}
          onClose={close}
        />
      ) : null}
      {dialog === "rename" ? <RenameListFolderDialog folder={folder} onClose={close} /> : null}
      {dialog === "delete" ? <DeleteListFolderDialog folder={folder} onClose={close} /> : null}
    </>
  );
};
