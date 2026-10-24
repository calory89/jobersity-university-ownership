import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Accesibilidad: falla solo con problemas críticos; los "serious" se listan en el log
async function axe(page: import("@playwright/test").Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const critical = r.violations.filter((v) => v.impact === "critical");
  for (const v of r.violations) console.log(`axe ${v.impact}: ${v.id} (${v.nodes.length})`);
  expect(critical.map((v) => v.id)).toEqual([]);
}

test("portada: H1, caja de CV visible y buscador sin registro", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: /Sube tu CV o pega tu LinkedIn/ })).toBeVisible();
  await page.locator("#demo-q").fill("marketing");
  await page.locator("#demo-q").press("Enter");
  await expect(page.locator("#prueba a[href^='/oferta/'], #prueba p").first()).toBeVisible({ timeout: 20_000 });
  await axe(page);
});

test("cada chip de la portada enlaza a su landing", async ({ page }) => {
  await page.goto("/es");
  const hrefs = await page.locator("#prueba a[href^='/empleo/']").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs.length).toBeGreaterThan(4);
});

test("landing: lista, filtros y sin % inventado", async ({ page }) => {
  await page.goto("/empleo/marketing-en-madrid");
  await expect(page.locator("h1")).toContainText("Marketing");
  await expect(page.locator("a[href^='/oferta/']").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/^\d{2}%$/)).toHaveCount(0);
  await page.locator("button:not([disabled])", { hasText: /Solo remoto|Presencial/ }).first().click();
  await expect(page).toHaveURL(/modo=(remoto|presencial)/);
  await axe(page);
});

test("ficha de oferta: título y botón de aplicar", async ({ page }) => {
  await page.goto("/empleo/marketing-en-madrid");
  const first = page.locator("a[href^='/oferta/']").first();
  await first.waitFor({ timeout: 20_000 });
  await first.click();
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("link", { name: /Que mi agente aplique|Let my agent apply/ }).first()).toBeVisible();
  await axe(page);
});

test("guía y página de sueldos cargan", async ({ page }) => {
  await page.goto("/guias/como-hacer-un-cv");
  await expect(page.locator("h1")).toContainText("CV");
  await page.goto("/sueldos");
  await expect(page.locator("table")).toBeVisible();
});
