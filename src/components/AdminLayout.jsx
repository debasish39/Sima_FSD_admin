import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-[#f8f9ff]">
      <Sidebar />

      <main className="mx-auto min-w-0 max-w-7xl px-4 pb-32 pt-24 sm:px-6 sm:pb-36 sm:pt-28 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
