import type { Metadata } from "next";
import Image from "next/image";
import {
  CalendarClock,
  CircleCheck,
  Compass,
  Download,
  Globe,
  HardDriveDownload,
  Lock,
  Plus,
  QrCode,
  Share,
  ShieldCheck,
  Smartphone,
  SquarePlus,
  Store,
} from "lucide-react";
import { ChromeInstall } from "@/components/brand/ChromeInstall";
import { APK_DOWNLOAD_PATH, APK_FILE_NAME } from "@/content/android";
import { holding } from "@/content/holding";
import { apkInfo } from "@/lib/apk";
import { formatDateFa } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "نصب اپلیکیشن",
  description: `نصب اپلیکیشن ${holding.nameFa} روی اندروید (فایل نصبی یا Chrome) و آیفون (Safari).`,
  alternates: { canonical: "/install" },
};

const sizeFa = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${sizeFa.format(mb)} مگابایت` : `${sizeFa.format(bytes / 1024)} کیلوبایت`;
}

export default async function InstallPage() {
  const apk = await apkInfo();

  return (
    <>
      <section className="grain relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(55% 60% at 100% 0%, color-mix(in oklab, var(--color-brand-red) 45%, transparent), transparent 70%), radial-gradient(32% 38% at 0% 40%, color-mix(in oklab, var(--color-menu-peach) 12%, transparent), transparent 70%)",
          }}
        />
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 lg:px-8 lg:pb-10 lg:pt-16">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1 text-xs font-semibold text-fg-muted">
                <Smartphone className="size-3.5" aria-hidden />
                اندروید و آیفون
              </p>
              <h1 className="display text-balance text-4xl sm:text-5xl lg:text-6xl">
                نصب اپلیکیشن <span className="text-[#ff7a7a] light:text-brand-red">میلیونر</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-8 text-fg-muted sm:text-lg">
                همه‌ی محصولات {holding.nameFa} در یک اپ؛ با یک لمس از صفحه‌ی اصلی گوشی، بدون نوار مرورگر.
              </p>
            </div>
            {/* The launcher icon as it appears on the home screen (same mark and background as the Android icon). */}
            <div className="hidden justify-center lg:col-span-4 lg:flex" aria-hidden>
              <div className="flex flex-col items-center gap-3">
                <span className="relative flex size-40 items-center justify-center rounded-[28%] border border-white/10 bg-[#18181d] shadow-[0_40px_90px_-30px_var(--color-brand-red)] light:border-transparent">
                  <span className="absolute inset-0 rounded-[28%] bg-[radial-gradient(70%_60%_at_50%_0%,rgba(255,255,255,0.10),transparent_70%)]" />
                  <Image src={holding.logo.mark} alt="" width={76} height={90} className="relative h-[90px] w-auto" />
                </span>
                <span className="text-sm font-bold text-fg-muted">میلیونر</span>
              </div>
            </div>
          </div>

          {/* Already inside the installed app: say so first instead of pushing the install steps. */}
          <div className="mt-8 hidden items-start gap-3 rounded-2xl border border-line bg-surface p-4 app:flex" role="status">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-[#6fdc9a] light:text-[#137a43]" aria-hidden />
            <div>
              <p className="text-sm font-bold">اپ روی همین گوشی نصب است.</p>
              <p className="mt-1 text-xs leading-6 text-fg-muted">
                برای نصب روی گوشی دیگر، از راهنمای زیر استفاده کنید یا نشانی این صفحه را بفرستید.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8" aria-label="روش‌های نصب">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* ---------- Android ---------- */}
          <article
            className="grain relative isolate overflow-hidden rounded-tile border border-[color-mix(in_oklab,var(--color-brand-red)_40%,transparent)] bg-surface p-5 sm:p-7 lg:col-span-7 lg:row-span-2 lg:flex lg:flex-col"
            aria-labelledby="android-title"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(80% 60% at 100% 0%, color-mix(in oklab, var(--color-brand-red) calc(var(--tile-glow) * 70%), transparent), transparent 70%)",
              }}
            />
            <header className="relative z-10 flex items-center gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 light:border-line light:bg-bg/70">
                <Smartphone className="size-6" aria-hidden />
              </span>
              <div>
                <h2 id="android-title" className="display text-2xl sm:text-3xl">
                  اندروید
                </h2>
                <p className="text-sm text-fg-muted">فایل نصبی رسمی یا نصب از مرورگر</p>
              </div>
            </header>

            <div className="relative z-10 mt-7">
              {apk ? (
                <>
                  <a
                    href={APK_DOWNLOAD_PATH}
                    download={APK_FILE_NAME}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-[#c42a2a] to-brand-red-deep px-6 py-4 text-base font-bold text-white shadow-[0_14px_34px_-12px_var(--color-brand-red)] transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
                  >
                    <Download className="size-5" aria-hidden />
                    دانلود مستقیم فایل نصبی (APK)
                  </a>
                  <dl className="mt-4 flex flex-wrap gap-2 text-xs">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/40 px-3 py-1.5">
                      <HardDriveDownload className="size-3.5 text-fg-faint" aria-hidden />
                      <dt className="text-fg-muted">حجم:</dt>
                      <dd className="font-semibold">{formatSize(apk.size)}</dd>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/40 px-3 py-1.5">
                      <CalendarClock className="size-3.5 text-fg-faint" aria-hidden />
                      <dt className="text-fg-muted">به‌روزرسانی:</dt>
                      <dd className="font-semibold">{formatDateFa(apk.mtime)}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <span
                  role="link"
                  aria-disabled="true"
                  title="به‌زودی"
                  tabIndex={0}
                  className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full border border-dashed border-line bg-bg/40 px-6 py-4 text-base font-bold text-fg-muted sm:w-auto"
                >
                  <Lock className="size-4" aria-hidden />
                  دانلود مستقیم فایل نصبی (APK)
                  <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold">به‌زودی</span>
                </span>
              )}

              <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-line bg-bg/30 p-3.5 text-xs leading-6 text-fg-muted light:bg-bg/60">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-fg" aria-hidden />
                <span>
                  اگر گوشی هنگام باز کردن فایل اجازه‌ی نصب نداد، در پیامی که نمایش می‌دهد «تنظیمات» را بزنید، گزینه‌ی
                  «اجازه از این منبع» را برای مرورگر یا برنامه‌ی مدیریت فایل روشن کنید و به صفحه‌ی نصب برگردید.
                </span>
              </p>
            </div>

            <div className="relative z-10 my-7 flex items-center gap-3 text-xs text-fg-faint" aria-hidden>
              <span className="h-px flex-1 bg-line" />
              یا
              <span className="h-px flex-1 bg-line" />
            </div>

            <div className="relative z-10">
              <ChromeInstall />
            </div>

            {/* Store listings are not published yet: visible, locked, no links. Pinned to the card's foot on desktop. */}
            <div className="relative z-10 pt-7 lg:mt-auto">
              <p
                aria-disabled="true"
                title="به‌زودی"
                tabIndex={0}
                className="flex items-center gap-3 rounded-2xl border border-dashed border-line px-4 py-3.5 text-sm text-fg-muted"
              >
                <Store className="size-4 shrink-0" aria-hidden />
                <span className="flex-1">به‌زودی در کافه‌بازار و مایکت</span>
                <Lock className="size-3.5 shrink-0" aria-hidden />
              </p>
            </div>
          </article>

          {/* ---------- QR (desktop) ---------- */}
          <aside
            className="grain relative isolate hidden overflow-hidden rounded-tile border border-line bg-surface p-6 sm:flex sm:items-center sm:gap-6 lg:col-span-5"
            aria-labelledby="qr-title"
          >
            <div className="shrink-0 rounded-2xl bg-white p-3 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.8)]">
              <Image
                src="/install-qr.svg"
                alt="کد QR نشانی app.softmiliac.com/install"
                width={168}
                height={168}
                className="size-36 [image-rendering:pixelated] lg:size-40"
                unoptimized
              />
            </div>
            <div>
              <h2 id="qr-title" className="flex items-center gap-2 text-lg font-bold">
                <QrCode className="size-5 text-fg-muted" aria-hidden />
                با گوشی اسکن کنید
              </h2>
              <p className="mt-2 text-sm leading-7 text-fg-muted">
                دوربین گوشی را روی کد بگیرید تا همین صفحه روی گوشی باز شود و از آنجا نصب کنید.
              </p>
              <p className="ltr-nums mt-3 text-xs font-semibold text-fg-faint">{holding.appDomain}/install</p>
            </div>
          </aside>

          {/* ---------- iPhone ---------- */}
          <article
            className="grain relative isolate overflow-hidden rounded-tile border border-[color-mix(in_oklab,var(--color-menu-peach)_30%,transparent)] bg-surface p-5 sm:p-7 lg:col-span-5"
            aria-labelledby="ios-title"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(80% 60% at 0% 0%, color-mix(in oklab, var(--color-menu-peach) calc(var(--tile-glow) * 30%), transparent), transparent 70%)",
              }}
            />
            <header className="relative z-10 flex items-center gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 light:border-line light:bg-bg/70">
                <Compass className="size-6" aria-hidden />
              </span>
              <div>
                <h2 id="ios-title" className="display text-2xl sm:text-3xl">
                  آیفون و آیپد
                </h2>
                <p className="text-sm text-fg-muted">نصب از مرورگر Safari</p>
              </div>
            </header>
            <ol className="relative z-10 mt-6 space-y-3 text-sm leading-7 text-fg-muted">
              <IosStep n="۱" icon={Globe}>
                این صفحه را در <b className="text-fg">Safari</b> باز کنید.
              </IosStep>
              <IosStep n="۲" icon={Share}>
                دکمه‌ی اشتراک‌گذاری <Share className="inline size-4 align-[-3px] text-fg" aria-label="Share" /> را بزنید.
              </IosStep>
              <IosStep n="۳" icon={SquarePlus}>
                گزینه‌ی{" "}
                <span dir="ltr" className="font-semibold text-fg">
                  Add to Home Screen
                </span>{" "}
                یا «افزودن به صفحه اصلی» را انتخاب کنید.
              </IosStep>
              <IosStep n="۴" icon={Plus}>
                در بالای صفحه{" "}
                <span dir="ltr" className="font-semibold text-fg">
                  Add
                </span>{" "}
                («افزودن») را بزنید.
              </IosStep>
            </ol>
          </article>
        </div>
      </section>
    </>
  );
}

function IosStep({ n, icon: Icon, children }: { n: string; icon: typeof Share; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl border border-line bg-bg/30 p-3 light:bg-bg/60">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-fg text-xs font-bold text-bg">{n}</span>
      <span className="flex-1 pt-0.5">{children}</span>
      <Icon className="mt-1 size-4 shrink-0 text-fg-faint" aria-hidden />
    </li>
  );
}
