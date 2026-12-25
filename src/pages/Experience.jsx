
import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Tv,
  Theater,
  Clapperboard,
  Briefcase,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import adminApi from "../api/adminApi";

const initialForm = {
  section: "television",
  title: "",
  channel: "",
  role: "",
  year: "",
  description: "",
  order: 0,
  isPublished: true,
};

const sections = [
  { value: "television", label: "Television", icon: Tv },
  { value: "theatre", label: "Theatre", icon: Theater },
  { value: "film", label: "Film", icon: Clapperboard },
];

export default function Experience() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchExperience = async () => {
    try {
      setLoading(true);
      const res = await adminApi.get("/experience/admin");
      setExperiences(res.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load experience"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperience();
  }, []);

  useEffect(() => {
    if (!modalOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving) {
        setModalOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [modalOpen, saving]);

  const updateField = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "order"
            ? value === ""
              ? 0
              : Number(value)
            : value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      section: item.section || "television",
      title: item.title || "",
      channel: item.channel || "",
      role: item.role || "",
      year: item.year || "",
      description: item.description || "",
      order: item.order ?? 0,
      isPublished: item.isPublished ?? true,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId) {
        await adminApi.put(`/experience/${editingId}`, form);
        toast.success("Experience updated successfully");
      } else {
        await adminApi.post("/experience", form);
        toast.success("Experience added successfully");
      }

      setModalOpen(false);
      setForm({ ...initialForm });
      setEditingId(null);
      await fetchExperience();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this experience?"
      )
    ) {
      return;
    }

    try {
      await adminApi.delete(`/experience/${id}`);
      toast.success("Experience deleted successfully");
      fetchExperience();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete experience"
      );
    }
  };

  const total = experiences.length;
  const published = experiences.filter(
    (item) => item.isPublished
  ).length;
  const drafts = total - published;

  const fieldClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const selectedSection = (value) =>
    sections.find((section) => section.value === value);

  const summaryCards = [
    {
      label: "Total Experience",
      value: total,
      icon: Briefcase,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Published",
      value: published,
      icon: Tv,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Drafts",
      value: drafts,
      icon: Pencil,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-5 md:p-7">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Manage Experience
          </h1>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Manage television, theatre and film experience.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Experience
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:rounded-2xl sm:p-5"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[10px] leading-tight text-gray-500 sm:text-sm">
                    {card.label}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900 sm:mt-2 sm:text-3xl">
                    {card.value}
                  </h2>
                </div>

                <div
                  className={`w-fit rounded-lg p-2 sm:rounded-xl sm:p-3 ${card.color}`}
                >
                  <Icon size={18} className="sm:h-[22px] sm:w-[22px]" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Experience Records */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
          <h2 className="font-semibold text-gray-900">
            Experience Records
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            All experience records and their publication status.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle
              className="animate-spin text-blue-600"
              size={30}
            />
          </div>
        ) : experiences.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <Briefcase
              className="mx-auto mb-3 text-gray-300"
              size={40}
            />
            <p className="font-medium text-gray-700">
              No experience found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Add your first experience record.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 p-3 sm:hidden">
              {experiences.map((item) => {
                const section = selectedSection(item.section);
                const Icon = section?.icon || Briefcase;

                return (
                  <div
                    key={item._id}
                    className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-bold text-gray-900">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.channel || "No channel / production"}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          item.isPublished
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium capitalize text-blue-700">
                        <Icon size={13} />
                        {item.section}
                      </span>

                      {item.year && (
                        <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-600">
                          {item.year}
                        </span>
                      )}
                    </div>

                    {item.role && (
                      <p className="mt-3 text-xs text-gray-600">
                        <span className="font-semibold text-gray-800">
                          Role:
                        </span>{" "}
                        {item.role}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-500">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 pt-3">
                      <button
                        onClick={() => openEditModal(item)}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item._id)}
                        className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Experience</th>
                    <th className="px-5 py-4">Section</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Year</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {experiences.map((item) => {
                    const section = selectedSection(item.section);
                    const Icon = section?.icon || Briefcase;

                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-gray-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.channel || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium capitalize text-blue-700">
                            <Icon size={14} />
                            {item.section}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.role || "—"}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.year || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              item.isPublished
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {item.isPublished ? "Published" : "Draft"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(item)}
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(item._id)}
                              className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                              title="Delete"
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
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[90vh] sm:max-w-2xl sm:rounded-2xl">
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-4 text-white sm:px-6 sm:py-5">
              <div>
                <h2 className="text-base font-bold sm:text-lg">
                  {editingId ? "Edit Experience" : "Add Experience"}
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  Enter the experience details below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 transition hover:bg-white/20 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6"
            >
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Section *
                  </label>
                  <select
                    name="section"
                    value={form.section}
                    onChange={updateField}
                    className={fieldClass}
                    required
                  >
                    {sections.map((section) => (
                      <option
                        key={section.value}
                        value={section.value}
                      >
                        {section.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Title *
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    className={fieldClass}
                    placeholder="Enter show or project name"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Channel / Production
                  </label>
                  <input
                    name="channel"
                    value={form.channel}
                    onChange={updateField}
                    className={fieldClass}
                    placeholder="Enter channel or production"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Role
                  </label>
                  <input
                    name="role"
                    value={form.role}
                    onChange={updateField}
                    className={fieldClass}
                    placeholder="Enter role"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Year / Year Range
                  </label>
                  <input
                    name="year"
                    value={form.year}
                    onChange={updateField}
                    className={fieldClass}
                    placeholder="e.g. 2024–2025"
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Enter a year or range, such as 2024–2025.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    name="order"
                    value={form.order}
                    onChange={updateField}
                    className={fieldClass}
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  rows={4}
                  className={fieldClass}
                  placeholder="Write a short description..."
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Publish Experience
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Published records are visible on the public website.
                  </p>
                </div>

                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={updateField}
                  className="h-5 w-5 shrink-0 accent-blue-600"
                />
              </label>

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
                >
                  {saving && (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  )}
                  {editingId ? "Update Experience" : "Save Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
