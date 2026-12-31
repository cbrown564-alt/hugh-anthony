// Destructive acceptance test for a disposable local EmDash fixture only.
import {chromium} from "playwright-core";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

assert.equal(process.env.DISPOSABLE_EDITOR, "yes", "Requires disposable Editor fixture");
const baseURL = "http://127.0.0.1:4321";
const slug = "no-1-palace-street";
const original = JSON.parse(readFileSync("seed/seed.json")).content.projects.find(p => p.slug === slug).data.summary;
const replacement = original + " Local editor acceptance.";
const browser = await chromium.launch({executablePath:process.env.CHROME});
try {
  const editor = await browser.newPage({baseURL});
  const visitor = await browser.newPage({baseURL});
  const session = await editor.request.get("/_emdash/api/setup/dev-bypass?content=0",{maxRedirects:0});
  assert.equal((await session.json()).data.user.role,40,"Expected Editor");
  const button = name => editor.getByRole("button",{name,exact:true}).last();
  const text = value => editor.getByText(value,{exact:true}).first();
  async function checkVisitor(value) {
    await visitor.goto("/portfolio/"+slug+"/",{waitUntil:"domcontentloaded"});
    assert.equal(await visitor.locator(".lede").first().innerText(),value);
    await visitor.goto("/portfolio/",{waitUntil:"domcontentloaded"});
    await visitor.getByText(value,{exact:true}).first().waitFor({timeout:5000});
    console.log("Visitor detail and card",value===original?"original":"edited");
  }
  async function preview(value) {
    const popup = editor.waitForEvent("popup");
    await button("Preview draft").click();
    const page = await popup;
    assert.equal(await page.locator(".lede").first().innerText(),value);
    await page.close();
    console.log("Private preview verified");
  }
  async function confirmAction(name) {
    await button(name).click();
    await editor.getByRole("dialog").getByRole("button",{name,exact:true}).click();
  }
  async function publish(value) {
    const response = editor.waitForResponse(r=>new URL(r.url()).pathname.endsWith("/publish") && r.request().method()==="POST");
    await confirmAction("Publish changes");
    assert.ok((await response).ok());
    await checkVisitor(value);
  }
  await checkVisitor(original);
  await editor.goto("/_emdash/admin",{waitUntil:"domcontentloaded"});
  const welcome = editor.getByRole("dialog").filter({hasText:"Welcome to EmDash"});
  await editor.addLocatorHandler(welcome,async()=>{
    assert.match(await welcome.innerText(),/Your Role\s+Editor/);
    await editor.keyboard.press("Escape");
  },{times:1});
  await text("Projects").click();
  await editor.getByPlaceholder("Search projects...").fill("Palace");
  await editor.locator("a").filter({hasText:"Palace Street"}).first().click();
  const summary=editor.locator("#field-summary");
  assert.equal(await summary.inputValue(),original);
  assert.equal(await button("Publish changes").count(),0,"Unexpected draft");
  await summary.fill(replacement);
  await text("Saved").waitFor();
  await preview(replacement);
  await checkVisitor(original);
  await publish(replacement);
  await text("Revisions").click();
  await editor.locator("[data-revision-row]").nth(1).click();
  await confirmAction("Restore");
  await preview(original);
  await checkVisitor(replacement);
  await publish(original);
} finally {
  await browser.close();
}
