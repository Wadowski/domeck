// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MealGroupHeading } from "../meal-group-heading/meal-group-heading.js";
import { mealGroupSectionStyle } from "./styles.js";
import type { MealGroupSectionProps } from "./types.js";

export const MealGroupSection = ({ headingId, group, children }: MealGroupSectionProps) => (
  <section aria-labelledby={headingId} style={mealGroupSectionStyle}>
    <MealGroupHeading id={headingId} group={group} />
    {children}
  </section>
);
