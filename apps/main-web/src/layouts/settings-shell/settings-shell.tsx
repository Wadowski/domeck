// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet, useOutletContext } from "react-router-dom";
import { useIsCompact } from "../../media/use-is-compact.js";
import { SettingsNav } from "./components/settings-nav/settings-nav.js";
import {
  settingsShellContentStyle,
  settingsShellStackedStyle,
  settingsShellStyle,
} from "./styles.js";

export const SettingsShell = () => {
  const context = useOutletContext();
  const isCompact = useIsCompact();

  return (
    <div style={settingsShellStyle}>
      {!isCompact && <SettingsNav />}
      <div style={isCompact ? settingsShellStackedStyle : settingsShellContentStyle}>
        <Outlet context={context} />
      </div>
    </div>
  );
};
