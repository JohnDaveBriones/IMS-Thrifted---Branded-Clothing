import { LoginForm } from "./login-form";
import { Decorations } from "./decorations";

export default async function LoginPage() {
  return (
    <div className="relative min-h-screen">
      <Decorations />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <img
              src="/brand.png"
              alt="Thrifted & Branded Surplus Clothing"
              className="h-48 w-auto object-contain"
              loading="eager"
              decoding="sync"
            />
            <p className="mt-2 text-[13px] font-semibold uppercase tracking-[0.22em] text-muted">
              Inventory Management System
            </p>
          </div>

          <div className="card p-6 shadow-[0_24px_60px_-32px_rgba(80,50,20,0.5)] sm:p-8">
            <div className="mb-6 text-center">
              <h1 className="font-display text-[26px] leading-tight text-ink sm:text-[30px]">
                Welcome back
              </h1>
              <p className="mt-1.5 text-[13px] text-muted">
                Sign in to access your workspace
              </p>
            </div>
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-[11.5px] text-muted">
            Thrifted &amp; Branded Surplus Clothing · 2026
          </p>
        </div>
      </div>
    </div>
  );
}