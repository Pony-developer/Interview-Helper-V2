import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NestPlayground } from "@/components/nest/NestPlayground";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { toLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { publicPageMetadata } from "@/lib/seo";

type Cheat = { code: string; en: string; uk: string };

const CHEATS: Record<"structure" | "http" | "pipeline" | "di" | "testing", Cheat[]> = {
  structure: [
    { code: "@Module({ imports, controllers, providers, exports })", en: "a module and what it shares", uk: "модуль і те, чим він ділиться" },
    { code: "@Controller('cats')", en: "a group of routes under /cats", uk: "група маршрутів під /cats" },
    { code: "@Injectable()", en: "a provider Nest can inject", uk: "провайдер, який Nest може впровадити" },
    { code: "@Global() / static forRoot(options)", en: "global and dynamic modules", uk: "глобальні та динамічні модулі" },
    { code: "await NestFactory.create(AppModule)", en: "bootstrap the application", uk: "запустити застосунок" },
  ],
  http: [
    { code: "@Get(':id') @Post() @Patch() @Delete()", en: "route handlers", uk: "обробники маршрутів" },
    { code: "@Param('id') @Query('q') @Body() @Headers()", en: "read the request", uk: "прочитати запит" },
    { code: "@HttpCode(204) @Header('Cache-Control', 'none')", en: "status and headers", uk: "статус і заголовки" },
    { code: "throw new NotFoundException('…')", en: "an HTTP error response", uk: "відповідь із HTTP-помилкою" },
    { code: "app.setGlobalPrefix('api')", en: "prefix every route", uk: "префікс для всіх маршрутів" },
  ],
  pipeline: [
    { code: "consumer.apply(Mw).forRoutes('*')", en: "middleware", uk: "middleware" },
    { code: "@UseGuards(AuthGuard) / APP_GUARD", en: "allow or deny a request", uk: "дозволити або заборонити запит" },
    { code: "@UseInterceptors(…) + next.handle().pipe(map(…))", en: "wrap the handler", uk: "обгорнути обробник" },
    { code: "new ValidationPipe({ whitelist: true, transform: true })", en: "validate DTOs with class-validator", uk: "перевіряти DTO за допомогою class-validator" },
    { code: "@Catch(HttpException) + @UseFilters(…)", en: "shape error responses", uk: "формувати відповіді з помилками" },
  ],
  di: [
    { code: "constructor(private readonly cats: CatsService)", en: "constructor injection", uk: "впровадження через конструктор" },
    { code: "{ provide: TOKEN, useValue | useClass | useFactory }", en: "custom providers", uk: "власні провайдери" },
    { code: "@Inject(TOKEN)", en: "inject by a string or symbol token", uk: "впровадити за рядковим чи символьним токеном" },
    { code: "@Injectable({ scope: Scope.REQUEST })", en: "a new instance per request", uk: "новий екземпляр на кожен запит" },
    { code: "onModuleInit() / onApplicationShutdown()", en: "lifecycle hooks", uk: "хуки життєвого циклу" },
  ],
  testing: [
    { code: "Test.createTestingModule({ … }).compile()", en: "a module for tests", uk: "модуль для тестів" },
    { code: ".overrideProvider(Repo).useValue(fake)", en: "replace a dependency", uk: "підмінити залежність" },
    { code: "moduleRef.get(CatsService)", en: "take an instance", uk: "отримати екземпляр" },
    { code: "request(app.getHttpServer()).get('/cats')", en: "an e2e request with supertest", uk: "e2e-запит через supertest" },
  ],
};

export async function generateMetadata({ params }: PageProps<"/[locale]/nest-playground">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "nestPlayground" });
  return {
    title: t("title"),
    ...publicPageMetadata({ path: "/nest-playground", locale, title: t("title"), description: t("metaDescription") }),
  };
}

export default async function NestPlaygroundPage({ params }: PageProps<"/[locale]/nest-playground">) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "nestPlayground" });

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="on-light focus:outline-none">
        <PageHero title={t("title")} intro={t("intro")} />
        <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-8">
          <NestPlayground />

          <section aria-labelledby="cheatsheet">
            <h2 id="cheatsheet" className="font-display text-2xl font-bold text-forest-700">
              {t("cheatsheet")}
            </h2>
            <div className="gold-rule mt-3 w-20" />
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(CHEATS) as (keyof typeof CHEATS)[]).map((group) => (
                <div key={group} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-paper-3">
                  <h3 className="font-semibold text-forest-700">{t(`cheats.${group}`)}</h3>
                  <dl className="mt-3 space-y-2.5">
                    {CHEATS[group].map((c) => (
                      <div key={c.code}>
                        <dt>
                          <code className="font-mono text-[0.8rem] text-forest-800 [overflow-wrap:anywhere]">{c.code}</code>
                        </dt>
                        <dd className="text-sm text-ink-muted">{locale === "uk" ? c.uk : c.en}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-3xl text-sm text-ink-soft">{t("simulatorNote")}</p>
          </section>

          <Link
            href="/courses/nestjs"
            className="group inline-flex items-center gap-3 rounded-full bg-forest-700 px-7 py-3 font-semibold text-white shadow-lift transition hover:bg-forest-600"
          >
            {t("cta")}
            <ArrowRight aria-hidden className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
