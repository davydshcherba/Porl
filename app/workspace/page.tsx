"use client";
import dynamic from "next/dynamic";
import Loading from "../loading";
import "@xyflow/react/dist/style.css";
import "./workspace.css";

// * The demo workspace reads its initial snapshot from this browser.
const Dashboard = dynamic(() => import("./dashboard"), {
  ssr: false,
  loading: Loading,
});
export default function Workspace() {
  return <Dashboard />;
}
