"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { authClient } from "../auth-client";
import { authErrorKey, type AuthErrorKey } from "../errors";
import { FormError } from "./form-error";

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("auth");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("busy");
    setErrorKey(null);

    try {
      const { error } = await authClient.resetPassword({ newPassword: password, token });
      setErrorKey(error ? authErrorKey(error) : null);
      setState(error ? "idle" : "done");
    } catch {
      setErrorKey("default");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="space-y-4">
        <p role="status" className="text-sm leading-6 text-soft">
          {t("reset.done")}
        </p>
        <Link href="/sign-in" className={buttonClass("primary", "md", "w-full")}>
          {t("signIn.submit")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field
        label={t("fields.newPassword")}
        type="password"
        value={password}
        onChange={setPassword}
        placeholder={t("placeholders.newPassword")}
        required
      />
      <FormError errorKey={errorKey} />
      <button type="submit" disabled={state === "busy"} className={buttonClass("primary", "md", "w-full")}>
        {state === "busy" ? t("reset.busy") : t("reset.submit")}
      </button>
    </form>
  );
}
