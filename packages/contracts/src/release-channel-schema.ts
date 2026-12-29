// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { RELEASE_CHANNELS } from "./constants.js";

export const releaseChannelSchema = z.enum(RELEASE_CHANNELS);
