import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Images,
  Tv,
  FileText,
  BriefcaseBusiness,
  User,
  RefreshCw,
  Globe,
  ArrowUpRight,
  Plus,
  CheckCircle2,
  FileEdit,
  LayoutDashboard,
} from "lucide-react";
import adminApi from "../api/adminApi";

const modules = [
  {
    title: "Gallery Images",
    endpoint: "/gallery",
    path: "/gallery",
    icon: Images,
    color: "bg-blue-100 text-blue-600",
    accent: "from-blue-500 to-cyan-500",
  },
  {
    title: "TV Serials",
    endpoint: "/serials",
    path: "/serials",
    icon: Tv,
    color: "bg-purple-100 text-purple-600",
    accent: "from-purple-500 to-violet-500",
  },
  {
    title: "Biodata Entries",
    endpoint: "/biodata",
    path: "/biodata",
    icon: FileText,
    color: "bg-green-100 text-green-600",
    accent: "from-green-500 to-emerald-500",
  },
  {
    title: "Experience Records",
    endpoint: "/experience",
    path: "/experience",
    icon: BriefcaseBusiness,
    color: "bg-orange-100 text-orange-600",
    accent: "from-orange-500 to-amber-500",
  },
];

const publicSiteUrl =
  import.meta.env.VITE_PUBLIC_SITE_URL || "http://localhost:5173";

function getItems(response) {
  const data = response.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.items)) return data.items;

  return [];
}

function SummaryCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex items-center gap-2">
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon size={17} />
        </div>
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">
          {title}
        </p>
      </div>

      <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {value}
      </h3>

      <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
        {description}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    gallery: 0,
    serials: 0,
    biodata: 0,
    experience: 0,
  });

  const [publication, setPublication] = useState({
    published: 0,
    drafts: 0,
  });

  const [recentItems, setRecentItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        adminApi.get("/gallery/admin"),
        adminApi.get("/serials/admin"),
        adminApi.get("/biodata/admin"),
        adminApi.get("/experience/admin"),
        adminApi.get("/profile"),
      ]);

      const gallery = getItems(results[0]);
      const serials = getItems(results[1]);
      const biodata = getItems(results[2]);
      const experience = getItems(results[3]);

      const allContent = [
        ...gallery.map((item) => ({ ...item, type: "Gallery" })),
        ...serials.map((item) => ({ ...item, type: "TV Serial" })),
        ...biodata.map((item) => ({ ...item, type: "Biodata" })),
        ...experience.map((item) => ({ ...item, type: "Experience" })),
      ];

      const published = allContent.filter(
        (item) => item.isPublished === true
      ).length;

      setStats({
        gallery: gallery.length,
        serials: serials.length,
        biodata: biodata.length,
        experience: experience.length,
      });

      setPublication({
        published,
        drafts: allContent.length - published,
      });

      setRecentItems(
        [...allContent]
          .sort(
            (a, b) =>
              new Date(b.updatedAt || b.createdAt || 0) -
              new Date(a.updatedAt || a.createdAt || 0)
          )
          .slice(0, 5)
      );

      const profileData = results[4].data;
      setProfile(
        profileData.data || profileData.profile || profileData
      );
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const totalContent = Object.values(stats).reduce(
    (sum, value) => sum + value,
    0
  );

  const quickActions = [
    { label: "Add Gallery Image", path: "/gallery", icon: Images },
    { label: "Add TV Serial", path: "/serials", icon: Tv },
    { label: "Add Biodata", path: "/biodata", icon: FileText },
    {
      label: "Add Experience",
      path: "/experience",
      icon: BriefcaseBusiness,
    },
  ];

  return (
    <div className="min-h-screen min-w-0 bg-[#f8f9ff] p-3 pb-5 sm:p-5 lg:p-8">

      {/* Dashboard Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-600 sm:text-sm">
            <LayoutDashboard size={16} />
            Admin Dashboard
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Welcome Back 👋
          </h1>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Manage Simanchala Padhi's portfolio from one place.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
          <a
            href={publicSiteUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-indigo-50 hover:text-indigo-600 sm:px-4 sm:text-sm"
          >
            <Globe size={16} />
            View Website
            <ArrowUpRight size={14} />
          </a>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-xs font-bold text-white shadow-md shadow-indigo-100 transition hover:bg-indigo-700 disabled:opacity-50 sm:px-4 sm:text-sm"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Profile Card */}
      <div className="mb-7 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm sm:mb-8">
        <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500" />

        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {profile?.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.name || "Profile"}
                className="h-14 w-14 shrink-0 rounded-2xl border-2 border-indigo-100 object-cover sm:h-16 sm:w-16"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 sm:h-16 sm:w-16">
                <User size={27} />
              </div>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-base font-extrabold text-slate-900 sm:text-xl">
                {profile?.name || "Simanchala Padhi"}
              </h2>

              <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm">
                {profile?.profession || "Actor"} · Portfolio Administrator
              </p>

              <p className="mt-1 truncate text-[11px] text-slate-400 sm:text-xs">
                {profile?.email || "Profile information"}
              </p>
            </div>
          </div>

          <Link
            to="/profile"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 sm:w-auto sm:text-sm"
          >
            Edit Profile
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {/* Portfolio Overview */}
      <div className="mb-4">
        <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
          Portfolio Overview
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Your content at a glance.
        </p>
      </div>

      {/* Content Statistics */}
      <div className="mb-7 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4 xl:grid-cols-4">
        {modules.map((item) => {
          const Icon = item.icon;
          const key = item.endpoint.replace("/", "");

          return (
            <Link
              to={item.path}
              key={item.title}
              className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
              />

              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-2.5 sm:p-3 ${item.color}`}>
                  <Icon size={20} className="sm:h-6 sm:w-6" />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-300 transition group-hover:text-indigo-600"
                />
              </div>

              <p className="mt-4 text-xs font-semibold text-slate-500 sm:mt-5 sm:text-sm">
                {item.title}
              </p>

              <h3 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {loading ? "..." : stats[key]}
              </h3>

              <p className="mt-2 text-[10px] font-semibold text-indigo-600 sm:text-xs">
                Manage content →
              </p>
            </Link>
          );
        })}
      </div>

      {/* Publication Summary */}
      <div className="mb-7 grid grid-cols-2 gap-3 sm:mb-8 sm:grid-cols-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1">
          <SummaryCard
            title="Total Content"
            value={loading ? "..." : totalContent}
            description="Across all sections"
            icon={LayoutDashboard}
            color="bg-indigo-50 text-indigo-600"
          />
        </div>

        <SummaryCard
          title="Published"
          value={loading ? "..." : publication.published}
          description="Visible content count"
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />

        <SummaryCard
          title="Drafts"
          value={loading ? "..." : publication.drafts}
          description="Unpublished content"
          icon={FileEdit}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Quick Actions */}
      <div className="mb-7 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:mb-8 sm:p-6">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Jump directly to a content management page.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.label}
                to={action.path}
                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 transition hover:border-indigo-200 hover:bg-indigo-50 sm:p-4"
              >
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="shrink-0 rounded-lg bg-white p-2 text-indigo-600 shadow-sm">
                    <Icon size={17} />
                  </div>

                  <span className="min-w-0 text-xs font-bold leading-4 text-slate-700 sm:text-sm">
                    {action.label}
                  </span>
                </div>

                <Plus
                  size={15}
                  className="shrink-0 text-slate-400"
                />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Content */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <h2 className="font-extrabold text-slate-900">
            Recent Content
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Latest updated portfolio records.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Loading recent content...
          </div>
        ) : recentItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No content available.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentItems.map((item, index) => (
              <div
                key={item._id || index}
                className="flex min-w-0 items-center justify-between gap-2 p-3 sm:gap-4 sm:p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                    {item.title || item.label || "Untitled"}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-400 sm:text-xs">
                    {item.type}
                    {item.year ? ` · ${item.year}` : ""}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold sm:px-3 sm:text-xs ${
                    item.isPublished
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {item.isPublished ? "Published" : "Draft"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
