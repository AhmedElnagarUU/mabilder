"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClass } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { authClient } from "../auth-client";
import { authErrorKey, type AuthErrorKey } from "../errors";
import { FormError } from "./form-error";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("busy");
    setErrorKey(null);

    try {
      const { error } = await authClient.requestPasswordReset({ email, redirectTo: `/${locale}/reset-password` });
      setErrorKey(error ? authErrorKey(error) : null);
      setState(error ? "idle" : "sent");
    } catch {
      setErrorKey("default");
      setState("idle");
    }
  }

  // The same words whether or not the account exists.
  if (state === "sent") {
    return (
      <p role="status" className="text-sm leading-6 text-soft">
        {t("forgot.sent")}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field
        label={t("fields.email")}
        type="email"
        value={email}
        onChange={setEmail}
        placeholder={t("placeholders.email")}
        required
      />
      <FormError errorKey={errorKey} />
      <button type="submit" disabled={state === "busy"} className={buttonClass("primary", "md", "w-full")}>
        {state === "busy" ? t("forgot.busy") : t("forgot.submit")}
      </button>
    </form>
  );
}
