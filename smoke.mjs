import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", (err) => console.error(err));
  await page.goto("http://127.0.0.1:5173/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const display = () => page.locator(".lcd strong").innerText();
  await page.waitForSelector(".lcd");
  for (const width of [1440, 900, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    console.log(
      width,
      await page.evaluate(() => [
        document.body.scrollWidth,
        document.querySelector(".photo img").naturalWidth,
      ]),
    );
    await page.screenshot({
      path: path.join(os.tmpdir(), "de-screen" + width + ".jpg"),
    });
  }
  await click("Увеличить");
  assert.ok(
    await page
      .locator(".photoScroll")
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  );
  await click("150%");
  if (await page.getByText("Скрыть маркеры", { exact: true }).count())
    await click("Скрыть маркеры");
  await click("U1");
  assert.equal(await page.locator(".point.black").count(), 1);
  await click("U2");
  await click("U2");
  assert.equal(await page.locator(".point.red").count(), 0);
  assert.equal(await page.locator(".point.black").count(), 1);
  await click("U2");
  await click("REL");
  const r = await display();
  assert.ok(/\d/.test(r));
  await page.reload();
  assert.equal(await display(), r);
  await click("Снять щупы");
  await click("U2");
  if (await page.getByText("Скрыть маркеры", { exact: true }).count())
    await click("Скрыть маркеры");
  await click("U1");
  assert.equal(await page.locator(".point.black").count(), 1);
  assert.equal(await display(), r);
  await click("Посмотреть шильдик двигателя");
  await page.keyboard.press("Escape");
  await click("Металлосвязь щита");
  const proto = page.locator(".protocolRows");
  assert.equal(await proto.locator("tbody tr").count(), 6);
  await click("Добавить строку");
  await click("Удалить строку · 7");
  await proto.getByText("Измерить").first().click();
  await page.getByLabel("Показание · 1").fill(await display());
  await page.getByLabel("Норма · 1").fill("0,5");
  await page.getByLabel("Вывод · 1").selectOption("Соответствует");
  await click("Проверить");
  assert.equal(await proto.locator("tr.good").count(), 1);
  await click("Отсутствие КЗ и вывод");
  await proto.getByText("Измерить").first().click();
  assert.equal(await display(), "OL");
  await page.getByLabel("Показание · 1").fill("∞");
  await page.getByLabel("Вывод · 1").selectOption("Нет соединения");
  await click("Проверить");
  assert.equal(await proto.locator("tr.good").count(), 1);
  await click("Изоляция");
  await click("Двигатель");
  await click("Подбор оборудования");
  const variant = page.getByLabel("Вариант", { exact: true });
  assert.equal(await variant.locator("option").count(), 11);
  await clickSummary("Проверить суммы токов");
  async function clickSummary(label) {
    await page.getByText(label, { exact: true }).click();
  }
  await page.getByLabel("Итого Iраб").fill("23,1");
  await page.getByLabel("Итого Iпуск").fill("150,9");
  await click("Проверить расчёты");
  assert.equal(await page.locator("tr.good").count(), 1);
  for (let i = 10; i >= 1; i--) {
    await variant.selectOption("practice-" + i);
    assert.equal(await page.locator(".scheme img").count(), 0);
    assert.equal(
      await page.locator(".motorData tbody td").count(),
      i > 5 ? 9 : 6,
    );
  }
  await clickSummary("Проверить рабочие токи");
  await page.getByLabel("M1 Iраб").fill("7,60");

  await click("Проверить расчёты");
  console.log(
    await page.locator("section:visible tbody tr").first().innerText(),
  );
  assert.equal(await page.locator("tr.good").count(), 1);
  console.log(
    "equipment width",
    await page.evaluate(() => document.body.scrollWidth),
  );
  await variant.selectOption("photo");
  const model = page.getByLabel("QF1 Тип, марка", { exact: true });

  assert.equal(await page.locator("datalist").count(), 0);
  assert.equal(await page.getByText("Показать ответы").count(), 0);
  await click("Удалить KM1");
  await click("Добавить строку");
  await click("Добавить строку");
  await click("Удалить KM3");
  await click("Подобрать автоматически");
  await click("Заполнить пустые строки");
  assert.match(await model.inputValue(), /D32/);
  await click("Очистить");
  await model.fill("MVA20-3-040-D");
  await click("Проверить");
  assert.ok(await page.getByText(/Подходит с запасом/).count());
  assert.equal(await page.getByText(/D32/).count(), 0);
  page.once("dialog", (d) => d.accept());
  await click("Завершить попытку");
  await page.reload();
  assert.equal(await model.inputValue(), "MVA20-3-040-D");
  assert.equal(await model.isEditable(), false);
  await click("Показать ответы");
  await page.locator("dialog").getByText(/D32/).first().waitFor();
  await page.keyboard.press("Escape");
  page.once("dialog", (d) => d.accept());
  await click("Повторить подбор");
  assert.equal(await model.inputValue(), "");
  assert.equal(await model.isEditable(), true);
} finally {
  await browser.close();
}
