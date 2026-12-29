// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { useIsCompact } from "../../media/use-is-compact.js";
import { signOut } from "../../session/sign-out.js";
import { useSession } from "../../session/use-session.js";
import { SettingsProfilePage } from "../settings-profile-page/settings-profile-page.js";
import { SettingsSection } from "./components/settings-section/settings-section.js";
import { SettingsVersionRow } from "./components/settings-version-row/settings-version-row.js";
import { ADMIN_SETTINGS_SECTION, SETTINGS_SECTIONS } from "./constants.js";
import { settingsPageStyle } from "./styles.js";

export const SettingsPage = () => {
  const session = useSession();
  const isCompact = useIsCompact();
  if (session.status !== "signedIn") {
    return null;
  }
  if (!isCompact) {
    return (
      <div data-testid="settings-home">
        <SettingsProfilePage />
        <SettingsVersionRow />
      </div>
    );
  }

  return (
    <PageColumn>
      <div style={settingsPageStyle}>
        <Text variant="heading" textId="settings.heading" />
        {SETTINGS_SECTIONS.map((section) => (
          <SettingsSection key={section.labelTextId} section={section} />
        ))}
        {session.user.instanceRole === "admin" && (
          <SettingsSection section={ADMIN_SETTINGS_SECTION} />
        )}
        <Button variant="secondary" onClick={() => void signOut()}>
          <Text variant="action" textId="settings.signOut" />
        </Button>
        <SettingsVersionRow />
      </div>
    </PageColumn>
  );
};
