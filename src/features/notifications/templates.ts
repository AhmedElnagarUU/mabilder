import { escapeHtml } from "../../shared/html";
import type {
  NotificationLocale,
  NotificationParams,
  NotificationType,
} from "./types";

type Copy = {
  subject: string;
  body: string;
  path: string;
};

type Template<T extends NotificationType> = Record<
  NotificationLocale,
  (params: NotificationParams[T]) => Copy
>;

type Templates = { [T in NotificationType]: Template<T> };

export type RenderedEmail = {
  subject: string;
  text: string;
  html: string;
};

const planNames = {
  en: { trial: "Free trial", pro: "Pro", expired: "Expired" },
  ar: { trial: "التجربة المجانية", pro: "الخطة الاحترافية", expired: "منتهية" },
};

const openLabels: Record<NotificationLocale, string> = {
  en: "Open",
  ar: "افتح",
};

const shopPath = "/shop";
const billingPath = "/billing";

const templates: Templates = {
  welcome: {
    en: ({ name }) => ({
      subject: "Welcome to BOCHKE",
      body: `Hi ${name}, your account is ready. Create your store and start taking orders.`,
      path: "/shop",
    }),
    ar: ({ name }) => ({
      subject: "أهلًا بك في BOCHKE",
      body: `مرحبًا ${name}، حسابك جاهز. أنشئ متجرك وابدأ في استقبال الطلبات.`,
      path: "/shop",
    }),
  },
  trial_ending: {
    en: ({ daysLeft }) => ({
      subject: "Your free trial is ending soon",
      body: `You have ${daysLeft} day(s) left in your free trial. Subscribe to keep adding products and changing your store.`,
      path: billingPath,
    }),
    ar: ({ daysLeft }) => ({
      subject: "تجربتك المجانية توشك على الانتهاء",
      body: `تبقّى ${daysLeft} يوم(أيام) على انتهاء تجربتك المجانية. اشترك لتواصل إضافة المنتجات وتعديل متجرك.`,
      path: billingPath,
    }),
  },
  trial_ended: {
    en: () => ({
      subject: "Your free trial has ended",
      body: "Your free trial is over. Subscribe to keep adding products and changing your store.",
      path: billingPath,
    }),
    ar: () => ({
      subject: "انتهت تجربتك المجانية",
      body: "انتهت تجربتك المجانية. اشترك لتواصل إضافة المنتجات وتعديل متجرك.",
      path: billingPath,
    }),
  },
  payment_received: {
    en: ({ userName, amount, currency }) => ({
      subject: "New payment to review",
      body: `${userName} sent a payment of ${amount} ${currency} for review.`,
      path: "/admin/payments",
    }),
    ar: ({ userName, amount, currency }) => ({
      subject: "دفعة جديدة للمراجعة",
      body: `أرسل ${userName} دفعة بقيمة ${amount} ${currency} للمراجعة.`,
      path: "/admin/payments",
    }),
  },
  payment_approved: {
    en: ({ paidUntil }) => ({
      subject: "Your payment was approved",
      body: `Thank you. Your Pro plan is active until ${paidUntil}.`,
      path: billingPath,
    }),
    ar: ({ paidUntil }) => ({
      subject: "تمت الموافقة على دفعتك",
      body: `شكرًا لك. خطتك الاحترافية فعّالة حتى ${paidUntil}.`,
      path: billingPath,
    }),
  },
  payment_rejected: {
    en: ({ note }) => ({
      subject: "Your payment was rejected",
      body: `We could not confirm your payment.${note ? ` Note: ${note}` : ""} Please check the details and send it again.`,
      path: billingPath,
    }),
    ar: ({ note }) => ({
      subject: "تم رفض دفعتك",
      body: `لم نتمكن من تأكيد دفعتك.${note ? ` ملاحظة: ${note}` : ""} يرجى مراجعة البيانات وإرسالها مرة أخرى.`,
      path: billingPath,
    }),
  },
  plan_changed: {
    en: ({ plan }) => ({
      subject: "Your plan was changed",
      body: `Your plan is now: ${planNames.en[plan]}.`,
      path: billingPath,
    }),
    ar: ({ plan }) => ({
      subject: "تم تغيير خطتك",
      body: `خطتك الآن: ${planNames.ar[plan]}.`,
      path: billingPath,
    }),
  },
  feedback_received: {
    en: ({ userName }) => ({
      subject: "New feedback received",
      body: `${userName} sent feedback.`,
      path: "/admin/feedback",
    }),
    ar: ({ userName }) => ({
      subject: "ملاحظات جديدة",
      body: `أرسل ${userName} ملاحظات.`,
      path: "/admin/feedback",
    }),
  },
  feedback_replied: {
    en: ({ reply }) => ({
      subject: "We replied to your feedback",
      body: reply,
      path: shopPath,
    }),
    ar: ({ reply }) => ({
      subject: "ردّنا على ملاحظاتك",
      body: reply,
      path: shopPath,
    }),
  },
  order_received: {
    en: ({ number, customerName, total }) => ({
      subject: `New order #${number}`,
      body: `${customerName} placed an order for ${total}. Open your orders to confirm it.`,
      path: "/shop/orders",
    }),
    ar: ({ number, customerName, total }) => ({
      subject: `طلب جديد رقم ${number}`,
      body: `طلب ${customerName} منتجات بقيمة ${total}. افتح الطلبات لتأكيده.`,
      path: "/shop/orders",
    }),
  },
  store_closed: {
    en: ({ reason }) => ({
      subject: "Your store was closed",
      body: `BOCHKE closed your store, so customers cannot open it. Nothing was deleted.\nReason: ${reason}`,
      path: shopPath,
    }),
    ar: ({ reason }) => ({
      subject: "تم إغلاق متجرك",
      body: `أغلقت BOCHKE متجرك، ولا يمكن للعملاء فتحه الآن. لم يُحذف أي شيء.\nالسبب: ${reason}`,
      path: shopPath,
    }),
  },
  store_opened: {
    en: () => ({
      subject: "Your store is no longer closed",
      body: "BOCHKE removed the block on your store. Open your dashboard to check it.",
      path: shopPath,
    }),
    ar: () => ({
      subject: "تم رفع الإغلاق عن متجرك",
      body: "رفعت BOCHKE الإغلاق عن متجرك. افتح لوحة التحكم لمراجعته.",
      path: shopPath,
    }),
  },
  admin_message: {
    en: ({ text }) => ({ subject: "A message from BOCHKE", body: text, path: shopPath }),
    ar: ({ text }) => ({ subject: "رسالة من BOCHKE", body: text, path: shopPath }),
  },
};

const resetCopy: Record<NotificationLocale, { subject: string; body: string; action: string }> = {
  en: {
    subject: "Choose a new password",
    body: "Someone asked for a new password for your BOCHKE account. The link works for one hour. If it was not you, ignore this email.",
    action: "Choose a new password",
  },
  ar: {
    subject: "اختر كلمة مرور جديدة",
    body: "طلب أحدهم كلمة مرور جديدة لحسابك في BOCHKE. يعمل الرابط لمدة ساعة واحدة. إن لم تكن أنت، فتجاهل هذه الرسالة.",
    action: "اختر كلمة مرور جديدة",
  },
};

export function appUrl(locale: NotificationLocale, path: string): string {
  const base = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  return `${base.replace(/\/+$/, "")}/${locale}${path}`;
}

function renderHtml(locale: NotificationLocale, copy: Pick<Copy, "subject" | "body">, url: string, action: string): string {
  const dir = locale === "ar" ? "rtl" : "ltr";

  return [
    `<div dir="${dir}" lang="${locale}">`,
    `<h2>${escapeHtml(copy.subject)}</h2>`,
    `<p style="white-space:pre-line">${escapeHtml(copy.body)}</p>`,
    `<p><a href="${escapeHtml(url)}">${escapeHtml(action)}</a></p>`,
    `</div>`,
  ].join("");
}

export function renderEmail<T extends NotificationType>(
  type: T,
  locale: NotificationLocale,
  params: NotificationParams[T],
): RenderedEmail {
  const template = templates[type] as Template<T>;
  const copy = template[locale](params);
  const url = appUrl(locale, copy.path);

  return {
    subject: copy.subject,
    text: `${copy.body}\n\n${openLabels[locale]}: ${url}`,
    html: renderHtml(locale, copy, url, openLabels[locale]),
  };
}

// Sent at once and never saved: the link in it opens the account.
export function renderResetEmail(locale: NotificationLocale, url: string): RenderedEmail {
  const copy = resetCopy[locale];

  return {
    subject: copy.subject,
    text: `${copy.body}\n\n${copy.action}: ${url}`,
    html: renderHtml(locale, copy, url, copy.action),
  };
}
