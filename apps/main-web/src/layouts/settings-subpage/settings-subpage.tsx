// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { RouteMotionLink } from "../../route-transitions/route-motion-link/route-motion-link.js";
import { useIsCompact } from "../../media/use-is-compact.js";
import { PageColumn } from "../page-column/page-column.js";
import {
  settingsBackLinkStyle,
  settingsSubpageContentStyle,
  settingsSubpageHeadingStyle,
  settingsSubpageStyle,
} from "./styles.js";
import type { SettingsSubpageProps } from "./types.js";

export const SettingsSubpage = ({
  titleTextId,
  descriptionTextId,
  children,
}: SettingsSubpageProps) => {
  const isCompact = useIsCompact();

  return (
    <PageColumn>
      <div style={settingsSubpageStyle}>
        {isCompact && (
          <RouteMotionLink motion="fade" to="/settings" style={settingsBackLinkStyle}>
            <MaterialIcon name="arrow_back" size="18px" color="currentColor" />
            <Text variant="action" textId="settings.back" />
          </RouteMotionLink>
        )}
        <div style={settingsSubpageHeadingStyle}>
          <Text variant="heading" textId={titleTextId} />
          {descriptionTextId !== undefined && <Text variant="status" textId={descriptionTextId} />}
        </div>
        <div style={settingsSubpageContentStyle}>{children}</div>
      </div>
    </PageColumn>
  );
};
