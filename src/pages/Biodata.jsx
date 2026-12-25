
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, X, Save, UserRound, RefreshCw,
  Calendar, MapPin, Ruler, Heart, Briefcase, GraduationCap,
  Phone, Mail, Globe, Clock, Hash, Check, Eye, EyeOff,
} from "lucide-react";
import toast from "react-hot-toast";
import adminApi from "../api/adminApi";

const initialForm = {
  label: "",
  value: "",
  icon: "UserRound",
  order: 0,
  isPublished: true,
};

const iconOptions = [
  { name: "UserRound", icon: UserRound },
  { name: "Calendar", icon: Calendar },
  { name: "MapPin", icon: MapPin },
  { name: "Ruler", icon: Ruler },
  { name: "Heart", icon: Heart },
  { name: "Briefcase", icon: Briefcase },
  { name: "GraduationCap", icon: GraduationCap },
  { name: "Phone", icon: Phone },
  { name: "Mail", icon: Mail },
  { name: "Globe", icon: Globe },
  { name: "Clock", icon: Clock },
];

const fieldClass =
  "w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-3.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

export default function Biodata() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchBiodata = async () => {
    try {
      setLoading(true);
      const response = await adminApi.get("/biodata/admin");
      setItems(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load biodata");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBiodata();
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving) closeModal();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isModalOpen, saving]);

  const updateField = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "order"
            ? Number(value)
            : value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      label: item.label || "",
      value: item.value || "",
      icon: item.icon || "UserRound",
      order: item.order ?? 0,
      isPublished: item.isPublished ?? true,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.label.trim() || !form.value.trim()) {
      toast.error("Please enter both label and value");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await adminApi.put(`/biodata/${editingId}`, form);
        toast.success("Biodata updated successfully");
      } else {
        await adminApi.post("/biodata", form);
        toast.success("Biodata added successfully");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchBiodata();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save biodata");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this biodata?")) return;

    try {
      await adminApi.delete(`/biodata/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success("Biodata deleted successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete biodata");
    }
  };

  const SelectedIcon =
    iconOptions.find((item) => item.name === form.icon)?.icon || UserRound;

  const publishedCount = items.filter((item) => item.isPublished).length;
  const draftCount = items.length - publishedCount;

  return (
    <div className="min-w-0 space-y-5 sm:space-y-7">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-indigo-600" />
            Portfolio Content
          </div>

          <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            Biodata Management
          </h1>

          <p className="mt-1 text-xs leading-relaxed text-gray-500 sm:text-sm">
            Manage personal information displayed on your portfolio.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Biodata
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <SummaryCard
          label="Total Details"
          value={items.length}
          color="text-gray-900"
        />

        <SummaryCard
          label="Published"
          value={publishedCount}
          color="text-emerald-600"
        />

        <SummaryCard
          label="Drafts"
          value={draftCount}
          color="text-amber-600"
        />
      </div>

      {/* Biodata List */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* List Header */}
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-3 py-4 sm:px-5 sm:py-5">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
              Personal Details
            </h2>
            <p className="mt-1 text-[11px] text-gray-400 sm:text-xs">
              {items.length} information fields
            </p>
          </div>

          <button
            onClick={fetchBiodata}
            disabled={loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:bg-gray-50 hover:text-indigo-600 disabled:opacity-50"
            title="Refresh"
            aria-label="Refresh biodata"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="space-y-3 p-3 sm:p-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-14 text-center sm:py-16">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
              <UserRound size={30} />
            </div>

            <h3 className="font-semibold text-gray-800">No biodata yet</h3>
            <p className="mt-1 text-sm text-gray-400">
              Add your first personal detail.
            </p>

            <button
              onClick={openAddModal}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Add Detail
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-gray-100 md:hidden">
              {items.map((item) => {
                const ItemIcon =
                  iconOptions.find((icon) => icon.name === item.icon)?.icon ||
                  UserRound;

                return (
                  <div key={item._id} className="p-3 sm:p-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <ItemIcon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="break-words text-sm font-semibold text-gray-800">
                            {item.label}
                          </h3>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              item.isPublished
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {item.isPublished ? "Published" : "Draft"}
                          </span>
                        </div>

                        <p className="mt-1 break-words text-sm leading-relaxed text-gray-600">
                          {item.value}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className="text-[11px] text-gray-400">
                            Display order: {item.order ?? 0}
                          </span>

                          <div className="flex shrink-0 gap-2">
                            <button
                              onClick={() => openEditModal(item)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                              aria-label="Edit biodata"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              onClick={() => handleDelete(item._id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              aria-label="Delete biodata"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-gray-50/80">
                  <tr className="text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-4 font-semibold">Information</th>
                    <th className="px-5 py-4 font-semibold">Value</th>
                    <th className="px-5 py-4 font-semibold">Order</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => {
                    const ItemIcon =
                      iconOptions.find((icon) => icon.name === item.icon)?.icon ||
                      UserRound;

                    return (
                      <tr
                        key={item._id}
                        className="border-t border-gray-100 transition hover:bg-gray-50/70"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <ItemIcon size={19} />
                            </div>
                            <span className="font-semibold text-gray-800">
                              {item.label}
                            </span>
                          </div>
                        </td>

                        <td className="max-w-xs break-words px-5 py-4 text-sm text-gray-600">
                          {item.value}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {item.order ?? 0}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              item.isPublished
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {item.isPublished ? "Published" : "Draft"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(item)}
                              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                              aria-label="Edit biodata"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(item._id)}
                              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              aria-label="Delete biodata"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[94dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-white/50 bg-white shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl">

            {/* Modal Header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 px-5 py-5 text-white sm:px-7 sm:py-7">
              <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-white/10" />

              <div className="relative flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200 sm:text-xs">
                    Portfolio Editor
                  </p>

                  <h2 className="mt-1 text-xl font-bold sm:mt-2 sm:text-2xl">
                    {editingId ? "Edit Biodata" : "Add New Biodata"}
                  </h2>

                  <p className="mt-1 text-xs text-indigo-100 sm:text-sm">
                    Manage your personal information.
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  disabled={saving}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-50"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Scrollable Form */}
            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-4 sm:space-y-6 sm:p-7"
            >
              {/* Label */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Field Label <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Hash
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    name="label"
                    value={form.label}
                    onChange={updateField}
                    required
                    placeholder="e.g. Date of Birth"
                    className={`${fieldClass} pl-11`}
                  />
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Enter the name of the information field.
                </p>
              </div>

              {/* Value */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Field Value <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <input
                    type={/date|dob|birth/i.test(form.label) ? "date" : "text"}
                    name="value"
                    value={form.value}
                    onChange={updateField}
                    required
                    placeholder={
                      /date|dob|birth/i.test(form.label)
                        ? undefined
                        : "Enter the corresponding information"
                    }
                    className={`${fieldClass} ${
                      /date|dob|birth/i.test(form.label) ? "cursor-pointer" : ""
                    }`}
                    onClick={(e) => {
                      if (/date|dob|birth/i.test(form.label)) {
                        e.currentTarget.showPicker?.();
                      }
                    }}
                  />

                  {!/date|dob|birth/i.test(form.label) && (
                    <Check
                      size={18}
                      className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                        form.value.trim() ? "text-emerald-500" : "text-gray-300"
                      }`}
                    />
                  )}
                </div>
              </div>

              {/* Icon Selector */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-gray-700">
                  Choose an Icon
                </label>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {iconOptions.map(({ name, icon: Icon }) => (
                    <button
                      type="button"
                      key={name}
                      onClick={() => setForm((prev) => ({ ...prev, icon: name }))}
                      className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-xl border p-2 transition ${
                        form.icon === name
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/10"
                          : "border-gray-200 bg-gray-50 text-gray-500 hover:border-indigo-200 hover:bg-indigo-50/50"
                      }`}
                      title={name}
                    >
                      <Icon size={21} />
                      <span className="text-[10px] font-medium">{name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Display Order */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Display Order
                </label>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Hash size={18} className="text-gray-400" />

                    <input
                      type="number"
                      name="order"
                      min="0"
                      value={form.order}
                      onChange={updateField}
                      className="w-full bg-transparent py-3.5 text-sm font-medium text-gray-800 outline-none"
                    />
                  </div>

                  <span className="text-[11px] text-gray-400 sm:text-xs">
                    Lower number appears first
                  </span>
                </div>
              </div>

              {/* Publish Toggle */}
              <div
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition sm:p-4 ${
                  form.isPublished
                    ? "border-emerald-100 bg-emerald-50/60"
                    : "border-amber-100 bg-amber-50/60"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`shrink-0 rounded-xl p-2.5 ${
                      form.isPublished
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {form.isPublished ? <Eye size={19} /> : <EyeOff size={19} />}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800">
                      {form.isPublished ? "Published" : "Saved as Draft"}
                    </p>

                    <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500 sm:text-xs">
                      {form.isPublished
                        ? "Visible on your public website"
                        : "Hidden from public visitors"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isPublished}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      isPublished: !prev.isPublished,
                    }))
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    form.isPublished ? "bg-emerald-500" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      form.isPublished ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {/* Footer */}
              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end sm:gap-3 sm:pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="min-h-11 rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Biodata"
                      : "Save Biodata"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:rounded-2xl sm:p-5">
      <p className="truncate text-[10px] font-medium text-gray-500 sm:text-sm">
        {label}
      </p>
      <h3 className={`mt-1.5 text-xl font-bold sm:mt-2 sm:text-3xl ${color}`}>
        {value}
      </h3>
    </div>
  );
}
