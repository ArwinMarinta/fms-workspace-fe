import type { Metadata } from "next";

import {
  Layers3,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";

import LoginForm from "./components/LoginForm";

export const metadata: Metadata = {
  title: "Login | FMS Workspace",
  description: "Sign in to your FMS Workspace account.",
};

export default function LoginPage() {
  return (
    <main className="min-h-dvh bg-white">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[45%_55%]">

        {/* Left Panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#B5091B] p-12 text-white lg:flex xl:p-16">

          {/* Background Decoration */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border-[70px] border-white/[0.04]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-64 -left-64 h-[700px] w-[700px] rounded-full border-[100px] border-white/[0.04]"
          />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#C7091C] shadow-lg">
              <Layers3 size={26} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                FMS Workspace
              </h1>

              <p className="text-sm text-red-100">
                Internal Operations
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="relative z-10 max-w-lg">
            <LayoutDashboard
              size={44}
              strokeWidth={1.5}
              className="mb-8 text-red-100"
            />

            <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              One workspace for FMS operations.
            </h2>

            <p className="mt-6 max-w-md text-base leading-relaxed text-red-100">
              Release monitoring, infrastructure,
              technical documentation, and operational
              resources in one integrated workspace.
            </p>

            <div className="my-8 h-px bg-white/20" />

            <div className="flex items-center gap-3 text-sm text-red-100">
              <ShieldCheck size={20} />

              <span>Authorized personnel only</span>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 text-xs text-red-200">
            FMS Workspace · Internal System
          </div>
        </section>

        {/* Right Panel */}
        <section className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-12 sm:px-12">

          <div className="w-full max-w-[420px]">

            {/* Mobile Brand */}
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C7091C] text-white shadow-sm">
                <Layers3 size={24} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  FMS Workspace
                </h2>

                <p className="text-xs text-gray-500">
                  Internal Operations
                </p>
              </div>
            </div>

            {/* Login Heading */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Welcome back
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Sign in to access your workspace.
              </p>
            </div>

            {/* Login Form */}
            <LoginForm />

            {/* Security Information */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={16} />

              <span>Secure workspace access</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-16 text-center text-xs text-gray-400 lg:absolute lg:bottom-8">
            &copy; {new Date().getFullYear()} FMS Workspace.
            All rights reserved.
          </div>
        </section>
      </div>
    </main>
  );
}