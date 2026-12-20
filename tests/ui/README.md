# Component checks

Run from this directory with Node 24. The harness uses its own dependencies and Chromium. No Next.js server or Supabase account is required.

```sh
npm ci
npx playwright install chromium
npm test
```

The first run fetches 13 components and Arc motion tokens from the [registries](registry.json). The harness checks each response against its recorded SHA-256 before bundling it under `node_modules/.cache/porl-ui`. Review upstream changes before refreshing any digest.

## Results

All eight scenarios passed at 1024 × 900 and 375 × 900 in both light and dark mode. The narrow viewport used reduced motion. Chromium reported no uncaught exceptions or console errors.

| Components | Observed behavior |
| --- | --- |
| Breadcrumb | Choosing PORL invokes the home callback. |
| Dropdown Menu | The Space menu selects Backend. Target the button by role because the label also has a hidden measurement copy. |
| Sortable Data Table | Sorting by ID moves POR-21 ahead of POR-24. |
| Tabs, Card, Badge, Avatar, Button | Graph shows the POR-24 task with Blocked and ML initials. Inspect fires its callback. List restores the table. |
| Dialog, Command Palette | Typing Supabase and pressing Enter selects POR-22. Escape closes the dialog. |
| Drawer | Details exposes the blocking task POR-22. Escape closes the drawer. |
| Combobox | Typing Dav and using ArrowDown and Enter selects Davyd. |
| Morph Select | In Progress is marked disabled for the blocked task. Canceled can be selected. |

The fixture supplies the disabled flag. The server must still enforce task rules. These are interaction checks with a small CSS fixture. Check visual contrast and responsive layouts in PORL when integrating. Map Arc variables such as `--foreground`, `--surface` and `--space-1` to the app theme. Affect UI components include their own styles.

## Source notices

- [Arc UI](https://github.com/kuratlielia/uiarc) — [MIT notice](Arc-LICENSE.txt), copyright 2026 Elia Kuratli.
- Affect UI identifies [Avatar](https://www.affectui.com/components/avatar), [Breadcrumb](https://www.affectui.com/components/breadcrumb), [Badge](https://www.affectui.com/components/badge), [Button](https://www.affectui.com/components/button) and [Card](https://www.affectui.com/components/card) as MIT. The downloaded source includes Hugeicons Free (MIT, © Hugeicons, hugeicons.com) credits in Avatar and Breadcrumb. Preserve these comments. The registry files contain no separate Affect UI copyright line.

The harness keeps the original registry responses and source comments locally. No downloaded component source or compiled bundle is committed. Include upstream notices with any components later shipped in PORL.
