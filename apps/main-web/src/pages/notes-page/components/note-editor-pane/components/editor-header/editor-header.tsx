// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EditorBreadcrumb } from "../editor-breadcrumb/editor-breadcrumb.js";
import { ModeToggle } from "../mode-toggle/mode-toggle.js";
import { SaveIndicator } from "../save-indicator/save-indicator.js";
import {
  editorHeaderActionsRowStyle,
  editorHeaderActionsStyle,
  editorHeaderStyle,
  editorHeaderTopRowStyle,
} from "./styles.js";
import type { EditorHeaderProps } from "./types.js";

export const EditorHeader = ({
  breadcrumb,
  mode,
  onModeChange,
  saveStatus,
  onRetrySave,
  trailing,
}: EditorHeaderProps) => (
  <div style={editorHeaderStyle} data-testid="editor-header">
    <div style={editorHeaderTopRowStyle}>
      <EditorBreadcrumb label={breadcrumb} />
      {saveStatus === null ? null : <SaveIndicator status={saveStatus} onRetry={onRetrySave} />}
    </div>
    <div style={editorHeaderActionsRowStyle}>
      <ModeToggle mode={mode} onChange={onModeChange} />
      <div style={editorHeaderActionsStyle}>{trailing}</div>
    </div>
  </div>
);
