// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId } from "react";
import { Button } from "../button/button.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { disclosureSectionStyle, disclosureTitleStyle } from "./styles.js";
import type { DisclosureSectionProps } from "./types.js";

export const DisclosureSection = ({
  title,
  expanded,
  onToggle,
  testId,
  children,
}: DisclosureSectionProps) => {
  const contentId = useId();

  return (
    <div className="og-disclosure-section" style={disclosureSectionStyle} data-testid={testId}>
      <Button
        variant="ghost"
        size="small"
        align="start"
        fullWidth
        aria-expanded={expanded}
        aria-controls={expanded ? contentId : undefined}
        data-testid={`${testId}-toggle`}
        onClick={onToggle}
      >
        <span className="og-disclosure-chevron">
          <MaterialIcon name="expand_more" size="1.25rem" color="currentColor" />
        </span>
        <Text variant="label" value={title} style={disclosureTitleStyle} />
      </Button>
      {expanded && <div id={contentId}>{children}</div>}
    </div>
  );
};
