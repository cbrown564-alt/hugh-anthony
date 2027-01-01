// Run with a local, seeded server or explicitly select the review Worker. Never send a form.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const seed = JSON.parse(readFileSync("seed/seed.json","utf8"));
const baseURL = process.env.REVIEW_URL || "http://127.0.0.1:4321";
assert.ok(["http://127.0.0.1:4321","https://hugh-anthony.empty-union-f39d.workers.dev"].includes(baseURL));
const browser = await chromium.launch({executablePath:process.env.CHROME});
const routes = ["/", ...seed.content.pages.filter(p=>p.slug!=="home").map(p=>"/"+p.slug+"/"),
  ...seed.content.services.map(s=>"/services/"+s.slug+"/"),
  ...seed.content.projects.filter(p=>p.data.has_case_study).map(p=>"/portfolio/"+p.slug+"/")];
const failures=[];
try {
 for (const width of [1440,390]) {
  const page=await browser.newPage({baseURL,viewport:{width,height:900},reducedMotion:width===390?"reduce":"no-preference"});
  page.setDefaultTimeout(7000);
  page.on("pageerror",e=>failures.push([width,page.url(),e.message]));
  await page.route("**/*",route=>new URL(route.request().url()).origin===baseURL?route.continue():route.abort());
  for (const path of routes) {
   try {
    const response=await page.goto(path,{waitUntil:"domcontentloaded",timeout:45000});
    assert.equal(response.status(),200);
    await page.evaluate(async()=>{
      const imgs=[...document.images]; imgs.forEach(i=>i.loading="eager");
      await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));
    });
    const info=await page.evaluate(()=>({
      title:document.title,h1:document.querySelectorAll("h1").length,
      description:document.querySelector("meta[name=description]")?.content,
      robots:document.querySelector("meta[name=robots]")?.content,
      canonical:document.querySelector("link[rel=canonical]")?.href,
      skipLink:document.querySelector("a.skip-link")?.getAttribute("href"),
      jsonLd:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>{
        const parsed=JSON.parse(s.textContent||"");
        return parsed["@type"]||null;
      }),
      overflow:document.documentElement.scrollWidth-innerWidth,
      broken:[...document.images].filter(i=>!i.naturalWidth && !i.matches(".lb-stage img:not([src])")).map(i=>i.currentSrc||i.src),
      missingAlt:document.querySelectorAll("img:not([alt])").length
    }));
    console.log(width,path,JSON.stringify(info));
    assert.equal(info.h1,1);assert.ok(info.title && info.description);
    assert.match(info.robots,/noindex/);assert.equal(info.canonical,baseURL+path);
    assert.equal(info.skipLink,"#top");
    assert.ok(info.jsonLd.length>=1 && info.jsonLd.every(Boolean));
    if(path.startsWith("/services/") && path!=="/services/") {
      assert.ok(info.jsonLd.includes("Service"), "Service JSON-LD missing on "+path);
      assert.ok(info.jsonLd.includes("BreadcrumbList"), "BreadcrumbList JSON-LD missing on "+path);
    }
    if(path.startsWith("/portfolio/") && path!=="/portfolio/") {
      assert.ok(info.jsonLd.includes("BreadcrumbList"), "BreadcrumbList JSON-LD missing on "+path);
    }
    assert.ok(info.overflow<=1);assert.deepEqual(info.broken,[]);assert.equal(info.missingAlt,0);
    if(process.env.AXE_PATH){
      await page.addScriptTag({path:process.env.AXE_PATH});
      const results=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]));
      console.log("axe",width,path,JSON.stringify(results));
      if(results.length) failures.push([width,path,results.map(r=>r[0])]);
    }
    for(const filter of await page.locator("[data-filter-group] button").all()){
      await filter.click();
      assert.equal(await filter.getAttribute("aria-pressed"),"true");
      assert.ok(await page.locator("[data-filter-item]:visible").count());
    }
    if(path==="/"){
      for(const view of ["index","0","wide"]){
        const b=page.locator('.atlas-tools button[data-view="'+view+'"]');
        await b.click();assert.equal(await b.getAttribute("aria-pressed"),"true");
      }
    }
    if(path==="/" && width===390){
      const menu=page.locator("#menu-btn");await menu.click();assert.equal(await menu.getAttribute("aria-expanded"),"true");
      await menu.click();assert.equal(await menu.getAttribute("aria-expanded"),"false");
    }
    if(path==="/gallery/"){
      await page.locator('[data-layout="grid"]').first().click();
      const trigger=page.locator(".gal-trigger:visible").first();
      await trigger.focus();await page.keyboard.press("Enter");
      await page.locator("[data-lb-close]").waitFor();
      await page.locator(".lb-stage img").evaluate(i=>i.decode());
      const first=await page.locator(".lb-stage img").getAttribute("src");
      await page.keyboard.press("ArrowRight");
      assert.notEqual(await page.locator(".lb-stage img").getAttribute("src"),first);
      await page.keyboard.press("Escape");
      await page.locator("[data-lb-close]").waitFor({state:"hidden"});
    }
    if(path==="/contact-us/"){
      for(const tab of ["visit","pqq","tender"]){
        const target=page.locator("#tab-"+tab);await target.click();assert.equal(await target.getAttribute("aria-selected"),"true");
      }
    }
   } catch(e){failures.push([width,path,e.message]);}
  }
  await page.close();
 }
} finally {await browser.close();}
console.log("Checks",routes.length*2,"failures",JSON.stringify(failures));
assert.equal(failures.length,0);
