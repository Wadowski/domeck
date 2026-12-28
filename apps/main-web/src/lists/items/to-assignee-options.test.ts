// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toAssigneeOptions } from "./to-assignee-options.js";
import type { ListAssigneePerson } from "./types.js";

const person = (userId: string, displayName: string | null): ListAssigneePerson => ({
  userId,
  displayName,
});

const caller = { value: "anna", label: "Anna" };

describe("toAssigneeOptions", () => {
  it("offers the caller first, then the people in the audience", () => {
    expect(toAssigneeOptions(caller, [person("ben", "Ben"), person("cara", "Cara")], [])).toEqual([
      { value: "anna", label: "Anna" },
      { value: "ben", label: "Ben" },
      { value: "cara", label: "Cara" },
    ]);
  });

  it("offers the caller alone when nobody else is known", () => {
    expect(toAssigneeOptions(caller, [], [])).toEqual([{ value: "anna", label: "Anna" }]);
  });

  it("lists each person once, even when the caller is also in the audience", () => {
    const options = toAssigneeOptions(
      caller,
      [person("anna", "Anna"), person("cara", "Cara")],
      [person("cara", "Cara")],
    );

    expect(options.map((option) => option.value)).toEqual(["anna", "cara"]);
  });

  it("adds an assignee that is not in the audience, labelled with its name", () => {
    expect(toAssigneeOptions(null, [], [person("dan", "Dan")])).toEqual([
      { value: "dan", label: "Dan" },
    ]);
  });

  it("leaves out a person who has no name to show", () => {
    expect(toAssigneeOptions(null, [person("ben", null)], [])).toEqual([]);
  });
});
