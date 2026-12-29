// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useLocation } from "react-router-dom";
import {
  ADMIN_SETTINGS_SECTION,
  SETTINGS_SECTIONS,
} from "../../../../pages/settings-page/constants.js";
import { RouteMotionLink } from "../../../../route-transitions/route-motion-link/route-motion-link.js";
import { signOut } from "../../../../session/sign-out.js";
import { useSession } from "../../../../session/use-session.js";
import {
  settingsNavFooterStyle,
  settingsNavHeadingStyle,
  settingsNavLinkStyle,
  settingsNavStyle,
} from "../../styles.js";
import { activeSettingsPath } from "./active-settings-path.js";

export const SettingsNav = () => {
  const session = useSession();
  const { pathname } = useLocation();
  if (session.status !== "signedIn") {
    return null;
  }
  const sections =
    session.user.instanceRole === "admin"
      ? [...SETTINGS_SECTIONS, ADMIN_SETTINGS_SECTION]
      : SETTINGS_SECTIONS;
  const links = sections.flatMap((section) => section.links);
  const activePath = activeSettingsPath(
    pathname,
    links.map((link) => link.path),
  );

  return (
    <nav style={settingsNavStyle} data-testid="settings-nav">
      <div style={settingsNavHeadingStyle}>
        <Text variant="heading" textId="settings.heading" />
      </div>
      {links.map((link) => (
        <RouteMotionLink
          key={link.path}
          motion="fade"
          to={link.path}
          aria-current={link.path === activePath ? "page" : undefined}
          style={settingsNavLinkStyle(link.path === activePath)}
        >
          <Text variant="body" textId={link.labelTextId} />
        </RouteMotionLink>
      ))}
      <div style={settingsNavFooterStyle}>
        <Button variant="secondary" onClick={() => void signOut()}>
          <Text variant="action" textId="settings.signOut" />
        </Button>
      </div>
    </nav>
  );
};
