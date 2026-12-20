import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Avatar } from "./ui/avatar";
import { Breadcrumb } from "./ui/breadcrumb";
import { CommandPalette } from "./ui/command-palette";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { DropdownMenu } from "./ui/dropdown-menu";
import { Drawer, DrawerTrigger, DrawerContent } from "./ui/drawer";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Combobox } from "./ui/combobox";
import { MorphSelect } from "./ui/morph-select";
import { SortableDataTable } from "./ui/sortable-data-table";
const rows = [
  { id: "POR-24", title: "Implement authentication" },
  { id: "POR-22", title: "Set up Supabase" },
  { id: "POR-21", title: "Design auth UI" },
];
function Test() {
  const [log, set] = useState("ready");
  return (
    <>
      <output>{log}</output>
      <Breadcrumb
        items={[
          { label: "PORL", onClick: () => set("home") },
          { label: "Frontend" },
          { label: "POR-24" },
        ]}
      />
      <DropdownMenu
        label="Space"
        items={[{ label: "Backend", onSelect: () => set("team") }]}
      />
      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">List</TabsTrigger>
          <TabsTrigger value="graph">Graph</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <SortableDataTable
            rows={rows}
            columns={[
              { key: "id", label: "ID", sortable: true },
              { key: "title", label: "Task" },
            ]}
            rowKey="id"
          />
        </TabsContent>
        <TabsContent value="graph">
          <Card>
            <CardContent>
              Implement authentication <Badge tone="warning">Blocked</Badge>
              <Avatar name="Max Lee" />
              <Button onClick={() => set("button")}>Inspect</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <Dialog>
        <DialogTrigger>Search</DialogTrigger>
        <DialogContent title="Tasks" description="Search tasks">
          <CommandPalette
            items={rows.map((r) => ({ id: r.id, label: r.title }))}
            onSelect={(r) => set(r.id)}
          />
        </DialogContent>
      </Dialog>
      <Drawer>
        <DrawerTrigger>Details</DrawerTrigger>
        <DrawerContent title="POR-24" description="Task details">
          Blocked by POR-22
        </DrawerContent>
      </Drawer>
      <Combobox
        label="Assignee"
        options={["Davyd", "Max"].map((value) => ({ value, label: value }))}
        onValueChange={set}
      />
      <MorphSelect
        label="Status"
        defaultValue="Todo"
        items={["Todo", "In Progress", "Canceled"].map((value) => ({
          value,
          label: value,
          disabled: value === "In Progress",
        }))}
        onValueChange={set}
      />
    </>
  );
}
createRoot(document.getElementById("root")).render(<Test />);
