import test from "node:test";
import assert from "node:assert/strict";
import {
  task, transitionError, canSeeTeam, canEditTeam, canManageTeam, seed, load, key,
} from "../../app/workspace/model.ts";

test("blocks advancing unfinished prerequisites and reopening active dependencies", () => {
  const first = task(100, "First", "Done");
  const second = task(101, "Second", "In Progress", 0, [100]);
  const third = task(102, "Third", "Todo", 0, [101]);
  const tasks = [first, second, third];
  assert.ok(transitionError({ ...third, status: "Done" }, tasks));
  assert.ok(transitionError({ ...first, status: "Todo" }, tasks));
  assert.equal(transitionError({ ...second, status: "Done" }, tasks), "");
});

test("private teams and management respect the demo role", () => {
  const space = { ...seed.spaces[0], owner: "Other" };
  const team = { ...space.teams[0], private: true, roles: {} };
  assert.equal(canSeeTeam(space, team), false);
  const viewer = { ...team, roles: { "Davyd Shcherba": "Viewer" } };
  assert.equal(canSeeTeam(space, viewer), true);
  assert.equal(canEditTeam(space, viewer), false);
  assert.equal(canManageTeam(space, viewer), false);
});

test("invalid stored snapshots fall back to sample data", () => {
  globalThis.localStorage = { getItem: (name) => name === key ? '{"spaces":[]}' : null };
  assert.equal(load(), seed);
  globalThis.localStorage = { getItem: () => JSON.stringify(seed) };
  assert.deepEqual(load(), seed);
  delete globalThis.localStorage;
});
