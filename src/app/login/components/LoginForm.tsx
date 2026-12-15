"use client";

import { useActionState, useState } from "react";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { loginAction } from "../actions/auth.actions";

import type { LoginActionState } from "../types/auth.types";

const initialState: LoginActionState = {
  success: false,
  message: null,
};

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">

      {/* Error Message */}
      {state.message && !state.success && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <span>{state.message}</span>
        </div>
      )}

      {/* Identifier */}
      <div className="space-y-2">
        <label
          htmlFor="identifier"
          className="block text-sm font-semibold text-gray-700"
        >
          Email or username
        </label>

        <div className="group relative">
          <Mail
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C7091C]"
          />

          <input
            id="identifier"
            name="identifier"
            type="text"
            placeholder="Enter your email or username"
            autoComplete="username"
            required
            readOnly={isPending}
            className="h-[52px] w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-12 pr-4 text-sm text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-gray-300 focus:border-[#C7091C] focus:bg-white focus:ring-4 focus:ring-red-50"
          />
        </div>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-gray-700"
        >
          Password
        </label>

        <div className="group relative">
          <LockKeyhole
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#C7091C]"
          />

          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            readOnly={isPending}
            className="h-[52px] w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-12 pr-12 text-sm text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-gray-300 focus:border-[#C7091C] focus:bg-white focus:ring-4 focus:ring-red-50"
          />

          <button
            type="button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded text-gray-400 outline-none transition-colors hover:text-[#C7091C] focus-visible:ring-2 focus-visible:ring-red-200"
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isPending}
        className="group flex h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-[#C7091C] text-sm font-semibold text-white shadow-lg shadow-red-600/20 outline-none transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A80717] hover:shadow-xl focus-visible:ring-4 focus-visible:ring-red-200 active:translate-y-0 disabled:cursor-not-allowed disabled:transform-none disabled:opacity-70 motion-reduce:transform-none"
      >
        {isPending ? (
          <>
            <LoaderCircle
              size={19}
              className="animate-spin"
            />

            Signing in...
          </>
        ) : (
          <>
            Sign in

            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </>
        )}
      </button>
    </form>
  );
}