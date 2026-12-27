// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { isForbiddenError } from "../../food/is-forbidden-error.js";

export const useDialogSubmit = (submit: () => Promise<void>, onSubmitted: () => void) => {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refused, setRefused] = useState(false);

  const send = async () => {
    setSaving(true);
    setFailed(false);
    setRefused(false);
    try {
      await submit();
      onSubmitted();
    } catch (error) {
      setRefused(isForbiddenError(error));
      setFailed(true);
      setSaving(false);
    }
  };

  return { saving, failed, refused, send };
};
