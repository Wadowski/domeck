// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const activeSettingsPath = (pathname: string, paths: readonly string[]): string =>
  paths.find((path) => pathname === path || pathname.startsWith(`${path}/`)) ?? "/settings/profile";
