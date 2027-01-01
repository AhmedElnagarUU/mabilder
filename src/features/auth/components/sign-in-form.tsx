"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { authClient } from "../auth-client";
import { authErrorKey, type AuthErrorKey } from "../errors";
import { openSignedIn } from "../open-signed-in";
import { FormError } from "./form-error";

export function SignInForm({ nextPath }: { nextPath: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setErrorKey(null);

    try {
      const { error } = await authClient.signIn.email({ email, password });

      if (error) {
        setErrorKey(authErrorKey(error));
        setBusy(false);
        return;
      }

      openSignedIn(nextPath, locale);
    } catch {
      setErrorKey("default");
      setBusy(false);
    }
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
      <Field
        label={t("fields.password")}
        type="password"
        value={password}
        onChange={setPassword}
        required
      />

      <Link href="/forgot-password" className="inline-block text-xs text-muted underline decoration-line underline-offset-4 hover:text-ink">
        {t("signIn.forgot")}
      </Link>

      <FormError errorKey={errorKey} />

      <button
        type="submit"
        disabled={busy}
        className={buttonClass("primary", "md", "w-full")}
      >
        {busy ? t("signIn.busy") : t("signIn.submit")}
      </button>
    </form>
  );
}
