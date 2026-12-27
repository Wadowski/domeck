// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import type { SectionNewFolderButtonProps } from "./types.js";

export const SectionNewFolderButton = ({ name, testId, onClick }: SectionNewFolderButtonProps) => {
  const { t } = useTranslation();
  const label = t("notes.folder.newIn", { name });

  return (
    <Button
      variant="ghost"
      size="icon-small"
      onClick={() => onClick()}
      aria-label={label}
      title={label}
      data-testid={testId}
    >
      <MaterialIcon name="create_new_folder" size="18px" color={cssVar("color-accent")} />
    </Button>
  );
};
