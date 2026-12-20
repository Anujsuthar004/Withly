import { expect, test } from "@playwright/test";
const id = "8af9710e-0cb1-419a-85ce-a90dc5fcdf20";

test("join keeps the session and does not automatically submit", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", r => { if (r.method() === "POST") posts.push(r.url()); });
  await page.goto("/?mode=signup&next=" + encodeURIComponent("/requests/" + id) + "#join");
  await expect(page.getByLabel("Display name")).toBeVisible();
  await page.getByRole("button",{name:"Sign In",exact:true}).click();
  await expect(page.getByLabel("Display name")).toHaveCount(0);
  expect(posts).toEqual([]);
  await page.goto("/explore/requests/00000000-0000-4000-8000-000000000000");
  await expect(page.getByRole("link",{name:"Find another session"})).toBeVisible();
  await expect(page.locator('meta[name="robots"]').last()).toHaveAttribute("content",/noindex/);
});

for (const width of [320,375,390,430,768,1280,1440]) {
  test("growth routes fit " + width, async ({page}, info) => {
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error" && /hydration/i.test(m.text())) errors.push(m.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("link",{name:"Register interest",exact:true}).click();
    await expect(page.getByLabel("Display name")).toBeVisible();
    await expect(page).toHaveURL(/next=%2Finterest#join$/);
    for (const route of ["signup","/interest","/requests/new","/explore/requests/"+id]) {
      if (route !== "signup") await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth),route).toBeLessThanOrEqual(width+1);
      if (width === 390 || width === 1440)
        await page.screenshot({path:info.outputPath((route.split("/")[1] || "signup")+".png"),fullPage:true,animations:"disabled"});
    }
    expect(errors).toEqual([]);
  });
}
