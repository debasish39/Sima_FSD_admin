
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  SearchX,
  Sparkles,
} from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f9ff] px-5 py-12">
      {/* Background decorations */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl" />

      <div className="relative w-full max-w-lg text-center">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-200">
            <Sparkles size={26} />
          </div>
        </div>

        {/* 404 */}
        <div className="relative mb-4">
          <h1 className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-[120px] font-black leading-none tracking-tighter text-transparent sm:text-[160px]">
            404
          </h1>
        </div>

        {/* Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-100 bg-white text-indigo-500 shadow-sm">
          <SearchX size={32} />
        </div>

        {/* Message */}
        <h2 className="mb-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Page not found
        </h2>

        <p className="mx-auto mb-8 max-w-sm text-sm leading-7 text-slate-500">
          Oops! The page you're looking for doesn't exist, may have been moved,
          or the URL might be incorrect.
        </p>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

          <button
            onClick={() => navigate("/", { replace: true })}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 active:scale-95"
          >
            <Home size={17} />
            Back to Dashboard
          </button>
        </div>

        {/* Footer */}
        <p className="mt-12 text-xs font-medium text-slate-400">
          SIMA ADMIN WORKSPACE
        </p>
      </div>
    </div>
  );
}
