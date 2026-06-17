"use server";

import { redirect } from "next/navigation";

import { getSiteUrl } from "@/lib/env";
import { sanitizeNextPath } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function normalizeValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function buildRedirect(pathname: string, params: Record<string, string | null | undefined>) {
  const url = new URL(pathname, getSiteUrl());

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      url.searchParams.set(key, value);
    }
  }

  const search = url.searchParams.toString();
  return search ? `${url.pathname}?${search}` : url.pathname;
}

export async function loginAction(formData: FormData) {
  const email = normalizeValue(formData.get("email"));
  const password = normalizeValue(formData.get("password"));
  const next = sanitizeNextPath(normalizeValue(formData.get("next")), "/admin-panel");

  if (!email || !password) {
    redirect(
      buildRedirect("/login", {
        next,
        error: "E-posta ve sifre zorunludur.",
      }),
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect(
      buildRedirect("/login", {
        next,
        error: error.message,
      }),
    );
  }

  redirect(next);
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = normalizeValue(formData.get("email"));

  if (!email) {
    redirect(
      buildRedirect("/reset-password", {
        error: "Sifre sifirlama icin e-posta girin.",
      }),
    );
  }

  const supabase = await createSupabaseServerClient();
  const redirectTo = `${getSiteUrl()}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    redirect(
      buildRedirect("/reset-password", {
        error: error.message,
      }),
    );
  }

  redirect(
    buildRedirect("/reset-password", {
      message: "Sifre sifirlama baglantisi e-posta adresinize gonderildi.",
    }),
  );
}

export async function updatePasswordAction(formData: FormData) {
  const password = normalizeValue(formData.get("password"));
  const passwordConfirm = normalizeValue(formData.get("password_confirm"));

  if (!password || password.length < 8) {
    redirect(
      buildRedirect("/reset-password", {
        error: "Yeni sifre en az 8 karakter olmalidir.",
      }),
    );
  }

  if (password !== passwordConfirm) {
    redirect(
      buildRedirect("/reset-password", {
        error: "Sifre alanlari birbiriyle uyusmuyor.",
      }),
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      buildRedirect("/login", {
        error: "Sifreyi guncellemek icin baglantiyi yeniden acin.",
      }),
    );
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    redirect(
      buildRedirect("/reset-password", {
        error: error.message,
      }),
    );
  }

  redirect(
    buildRedirect("/admin-panel", {
      message: "Sifreniz guncellendi.",
    }),
  );
}
