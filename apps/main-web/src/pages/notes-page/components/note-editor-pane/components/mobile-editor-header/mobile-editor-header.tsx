// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RouteMotionLink } from "../../../../../../route-transitions/route-motion-link/route-motion-link.js";
import { ModeToggle } from "../mode-toggle/mode-toggle.js";
import {
  mobileEditorActionsRowStyle,
  mobileEditorActionsStyle,
  mobileEditorBackStyle,
  mobileEditorHeaderStyle,
  mobileEditorTopRowStyle,
} from "./styles.js";
import type { MobileEditorHeaderProps } from "./types.js";

const hasContent = (node: ReactNode): boolean => node !== undefined && node !== null;

export const MobileEditorHeader = ({
  backTo,
  backLabel,
  mode,
  onModeChange,
  trailing,
  status,
}: MobileEditorHeaderProps) => {
  const { t } = useTranslation();
  const folderName =
    backLabel === null
      ? null
      : backLabel.kind === "smartView"
        ? t(backLabel.textId)
        : backLabel.name;

  return (
    <header style={mobileEditorHeaderStyle} data-testid="mobile-editor-header">
      <div style={mobileEditorTopRowStyle}>
        <RouteMotionLink
          motion="slide-back"
          to={backTo}
          className="og-focusable"
          aria-label={
            folderName === null ? undefined : t("notes.editor.back", { folder: folderName })
          }
          style={mobileEditorBackStyle}
          data-testid="mobile-editor-back"
        >
          <MaterialIcon name="chevron_left" size="24px" color="currentColor" />
          {backLabel === null ? (
            <Text variant="action" textId="notes.mobile.backToFolders" />
          ) : backLabel.kind === "smartView" ? (
            <Text variant="action" textId={backLabel.textId} />
          ) : (
            <Text variant="action" value={backLabel.name} />
          )}
        </RouteMotionLink>
        {mode === undefined || onModeChange === undefined ? null : (
          <ModeToggle mode={mode} onChange={onModeChange} size="touch" />
        )}
      </div>
      {hasContent(trailing) || hasContent(status) ? (
        <div style={mobileEditorActionsRowStyle} data-testid="mobile-editor-actions-row">
          <div>{status}</div>
          <div style={mobileEditorActionsStyle}>{trailing}</div>
        </div>
      ) : null}
    </header>
  );
};
