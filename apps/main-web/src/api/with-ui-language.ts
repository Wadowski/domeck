// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import i18next from "i18next";

export const withUiLanguage = (init: RequestInit | undefined): RequestInit => {
  const headers = new Headers(init?.headers);
  headers.set("accept-language", i18next.language);
  return { ...init, headers };
};
