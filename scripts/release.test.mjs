import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";
import {createRequire} from "node:module";
import {runInNewContext} from "node:vm";
import ts from "typescript";
import {prepare} from "./prepare-review.mjs";
const read = path => readFileSync(path, "utf8");
const seed = JSON.parse(read("seed/seed.json"));
function load(path, stubs = {}) {
  const local = createRequire(new URL("../" + path, import.meta.url));
  const exports = {};
  const js = ts.transpileModule(read(path), {compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop:true
  }}).outputText;
  new Function("exports","require",js)(exports, id => stubs[id] ?? local(id));
  return exports;
}

const { galleryGroups } = load("src/lib/editorial.ts");
test("old and migrated photo selections agree and every local image exists", () => {
  const before = galleryGroups(undefined, []);
  const after = galleryGroups(seed.content.pages.find(p=>p.slug==="gallery").data.gallery_items, []);
  assert.equal(before.flatMap(g=>g.photos).length,39);
  assert.deepEqual(after,before);
  for (const {photos} of before) for (const photo of photos) assert.ok(existsSync("public"+photo.src),photo.src);
  assert.deepEqual(galleryGroups([],[]),[]);
});
test("only opted-in public case studies add photos and links are local", () => {
  const item = {id:"test",data:{title:"Project",show_gallery:true,has_case_study:true,gallery:[{image:{id:"new"}}]}};
  const groups = galleryGroups([{href:"//example.org",path:"/img/a.jpg"}],[item]);
  assert.equal(groups[0].href,"/portfolio/");
  assert.equal(groups[1].photos[0].src,"/_emdash/api/media/file/new");
  assert.equal(groups[1].href,"/portfolio/test/");
  item.data.has_case_study = false;
  assert.deepEqual(galleryGroups([],[item]),[]);
});
test("services retain proof sections and editable overviews",()=>{
  const designs=JSON.parse(read("src/data/fallbacks/services.json"));
  for (const s of seed.content.services) {
    assert.match(designs[s.slug].proof,/proof-h/);
    assert.equal(s.data.scope_items.length,4);
    assert.ok(s.data.content.length);
  }
  assert.match(designs.windows.stats,/544/);
  assert.match(read("src/pages/services/[slug].astro"),/slug === "windows" && <SashStudy/);
});
test("all worker redirects match the asset rules and preserve query parameters",async()=>{
  const worker = load("src/worker.ts",{"@emdash-cms/cloudflare/worker":{createScheduledHandler:()=>null}}).default;
  const rules = read("public/_redirects").split(/\r?\n/).filter(x=>x.startsWith("/"));
  assert.ok(rules.some(line=>line.startsWith("/fullscreen-page ")));
  for (const line of rules) {
    const [path,dest] = line.split(/\s+/);
    const res = await worker.fetch(new Request("https://example.org"+path+"?source=wix"));
    assert.equal(res.status,301);
    assert.equal(res.headers.get("location"),"https://example.org"+dest+"?source=wix");
  }
});
test("only production domains may be indexed",()=>{
  const seo=load("src/lib/seo.ts");
  for(const host of ["www.hughanthony.co.uk","hughanthony.co.uk"])assert.equal(seo.getRobotsPolicy(host),"index, follow");
  assert.equal(seo.getRobotsPolicy("hugh-anthony.empty-union-f39d.workers.dev"),"noindex, nofollow");
  assert.doesNotMatch(read("public/_headers"),/noindex/);
});
test("no analytics before consent, on refusal or after withdrawal",()=>{
  const buttons=["allowed","declined"].map(answer=>({dataset:{answer},addEventListener(_,fn){this.click=fn},focus(){}}));
  const listeners={}, scripts=[], win={addEventListener(){}};
  const panel={querySelectorAll:()=>buttons};
  const document={cookie:"",documentElement:{dataset:{ga:"G-TEST1234"}},querySelector:()=>panel,querySelectorAll:()=>[],
    addEventListener:(key,fn)=>listeners[key]=fn,createElement:()=>({}),head:{append:s=>scripts.push(s)}};
  runInNewContext(read("public/analytics.js"),{window:win,document,location:new URL("https://www.hughanthony.co.uk/?ref=private"),localStorage:{getItem:()=>null,setItem(){}}});
  assert.equal(scripts.length,0);
  buttons[1].click();listeners["ha:enquiry-sent"]();assert.equal(scripts.length,0);
  buttons[0].click();assert.equal(scripts.length,1);
  assert.doesNotMatch(JSON.stringify(win.dataLayer),/private/);
  listeners["ha:enquiry-sent"]();
  assert.equal(win.dataLayer.at(-1)[1],"generate_lead");
  for(const [href,event] of [["tel:123","phone_click"],["mailto:a@b.com","email_click"],["/Hugh-Anthony-Capability-Statement.pdf","capability_download"]]){
    const a={getAttribute:()=>href,closest:()=>null};
    listeners.click({target:{closest:()=>a}});
    assert.equal(win.dataLayer.at(-1)[1],event);
  }
  const count=win.dataLayer.length;
  buttons[1].click();listeners["ha:enquiry-sent"]();assert.equal(win.dataLayer.length,count);
});
test("migration defaults to a plan, protects drafts and retains supplied CMS values",async()=>{
  const writes=[];
  const client={collection:async slug=>seed.collections.find(c=>c.slug===slug),
    async *listAll(c){yield* seed.content[c].filter(x=>!x.id.startsWith("record-"))},
    get:async(c,id)=>({...seed.content[c].find(r=>r.id===id),_rev:"a",draftRevisionId:id==="page-home"?"pending":null,
      data:{footer_intro:"Unchanged",gallery_items:[],content:[]}}),
    create:async(c,p)=>writes.push({c,...p}),
    update:async()=>assert.fail("An existing record must never be written")};
  const plan=await prepare(client);
  assert.equal(writes.length,0);
  assert.ok(plan.some(l=>l.startsWith("Review in editor ")));
  assert.ok(!plan.some(l=>l.includes(" • ") && /gallery_items|footer_intro|content/.test(l)));
  await prepare(client,true);
  assert.ok(writes.length);
  for(const w of writes){
    assert.equal(w.c,"projects");
    assert.equal(w.status,"draft");
    assert.ok(seed.content.projects.some(p=>p.id.startsWith("record-")&&p.slug===w.slug));
  }
});
test("the Arcade photo fallback preserves editor replacements and cleared lists",()=>{
  const {withProjectPhotos}=load("src/lib/project-photos.ts");
  const id="royal-opera-arcade";
  const data={has_case_study:true};
  assert.equal(withProjectPhotos({id,data}).data.gallery.length,2);
  assert.equal(data.gallery,undefined);
  const cleared={...data,gallery:[],featured_image:{id:"new"}};
  assert.deepEqual(withProjectPhotos({id,data:cleared}).data,cleared);
  assert.equal(withProjectPhotos({id:"another",data}).data.gallery,undefined);
});

test("North Wing detail is inserted only for the known eight-photo legacy record",()=>{
  const {withProjectPhotos}=load("src/lib/project-photos.ts");
  const id="st-bartholomews-hospital";
  const expected=seed.content.projects.find(p=>p.slug===id).data;
  const gallery=expected.gallery.filter((_,i)=>i!==6).map((p,i)=>({...p,image:{id:String(i),alt:p.alt}}));
  const data={has_case_study:true,gallery};
  const result=withProjectPhotos({id,data}).data;
  assert.deepEqual(result.gallery.map(p=>p.alt),expected.gallery.map(p=>p.alt));
  assert.equal(result.fallback_image_path,expected.fallback_image_path);
  assert.equal(result.gallery[7].image,gallery[6].image);
  assert.equal(gallery.length,8);
  for(const change of [{gallery:[]},{gallery:[...gallery].reverse()},{featured_image:{id:"edited"}},{fallback_image_path:""}]){
    const edited={id,data:{...data,...change}};
    assert.equal(withProjectPhotos(edited),edited);
  }
});
const tender={intent:"tender",company:"Example",message:"Scope"};
for (const [label,fields,status,files=[]] of [
  ["no binding",tender,503],["tender with attachment",tender,200,["drawing.pdf"]],
  ["visit by owner",{intent:"visit",message:"Visit"},200],
  ["PQQ",{intent:"pqq",company:"Example",pqq_docs:"Insurance"},200],
  ["missing company",{...tender,company:""},400],["missing visit details",{intent:"visit"},400],
  ["missing documents",{intent:"pqq",company:"Example"},400],
  ["too many files",tender,400,Array(6).fill("sheet.pdf")],
  ["unsupported file",tender,400,["plan.zzz"]],["dispatch failure",tender,502],
  ["honeypot",{...tender,website:"bot"},200]
]) test("enquiry • "+label,async()=>{
  let sent;
  const env = status===503 ? {} : {ENQUIRY_EMAIL:{send:async m=>{if(status===502)throw Error("expected failure");sent=m}}};
  const {POST}=load("src/pages/api/enquiry.ts",{"cloudflare:workers":{env},"cloudflare:email":{EmailMessage:class {
    constructor(from,to,raw){Object.assign(this,{from,to,raw})}
  }}});
  const fd=new FormData();
  for(const [k,v] of Object.entries({name:"Visitor",email:"visitor@example.org",...fields}))fd.append(k,v);
  for(const f of files)fd.append("attachments",new File(["drawing"],f));
  const res=await POST({request:new Request("https://example.org/api/enquiry",{method:"POST",body:fd})});
  const body=await res.json();
  assert.equal(res.status,status);
  assert.equal(body.accepted===true,!!sent);
  if(status===200&&!fields.website){
    assert.equal(sent.to,"info@hughanthony.co.uk");assert.match(sent.raw,/Reply-To: .*visitor@example.org/);
    if(files.length)assert.match(sent.raw,/drawing.pdf/);
  }else assert.equal(sent,undefined);
});

test("the public capability link uses only an approved local PDF and falls back safely",async()=>{
  for(const [file,expected] of [
    [undefined,false],
    [{mimeType:"application/pdf",meta:{storageKey:"report.2.pdf"}},true],
    [{mimeType:"application/pdf",src:"/_emdash/api/media/file/report.2.pdf"},true],
    [{mimeType:"application/pdf",url:"https://example.org/file.pdf"},false],
    [{mimeType:"application/pdf",meta:{storageKey:"../file.pdf"}},false],
    [{mimeType:"text/html",meta:{storageKey:"report.2.pdf"}},false],
  ]){
    const {GET}=load("src/pages/capability-statement.pdf.ts",{
      emdash:{getEmDashEntry:async()=>({entry:{data:{capability_pdf:file}}})}
    });
    const response=await GET();
    assert.equal(response.status,302);
    assert.equal(response.headers.get("Location"),expected?"/_emdash/api/media/file/report.2.pdf":"/Hugh-Anthony-Capability-Statement.pdf");
  }
});

test("all supplied service examples, statistics, credentials and legacy destinations survive",()=>{
  const examples=seed.content.services.flatMap(r=>r.data.examples);
  assert.equal(examples.length,16);
  for(const row of examples){
    assert.ok(row.alt && row.title && row.summary && existsSync("public"+row.path),row.path);
    assert.match(row.href,/^\/(portfolio|gallery)\//);
  }
  assert.equal(seed.content.services.find(r=>r.slug==="windows").data.results.length,4);
  const marks=seed.content.pages.find(r=>r.slug==="home").data.credential_marks;
  assert.deepEqual(marks,JSON.parse(read("src/data/fallbacks/credentials.json")));
  assert.equal(marks.length,6);
  for(const mark of marks)assert.ok(existsSync("public"+mark.path));
  for(const path of ["about-us","contact-us","portfolio","gallery","services","about-us/careers"]){
    const target=path==="about-us/careers"?"about-us":path;
    assert.ok(read("public/_redirects").includes("/"+path+" /"+target+"/ 301"));
  }
});

test("late migration conflicts stop every pending field and draft write",async()=>{
  for (const conflict of ["validation","duplicate","missing","identity","visibility","revisions"]) {
    const writes=[];
    const client={
      collection:async slug=>{
        const schema=structuredClone(seed.collections.find(c=>c.slug===slug));
        if(slug==="projects") schema.fields=schema.fields.filter(f=>f.slug!=="map_x");
        if(slug==="services"){
          if(conflict==="validation") schema.fields.find(f=>f.slug==="examples").validation.subFields.pop();
          if(conflict==="revisions") schema.supports=["drafts"];
        }
        return schema;
      },
      async *listAll(c){
        const records=seed.content[c].filter(x=>x.slug!=="privacy");
        if(c==="services" && conflict==="duplicate") yield records[0];
        yield* c==="services" && conflict==="missing"?records.slice(1):records;
      },
      get:async(c,id)=>({...seed.content[c].find(r=>r.id===id),_rev:"a",
        id:c==="services" && conflict==="identity"?"moved":id,
        draftRevisionId:c==="services" && conflict==="visibility"?undefined:null}),
      createField:async()=>writes.push("field"),create:async()=>writes.push("draft")
    };
    await assert.rejects(prepare(client,true),/validation|Multiple records|missing records|identity|Draft read|revision support/);
    assert.deepEqual(writes,[],conflict);
  }
});

test("warns when the portfolio has a bundled copy of an unpublished project",async()=>{
  const client={
    collection:async slug=>seed.collections.find(c=>c.slug===slug),
    async *listAll(c){yield* seed.content[c]},
    get:async(c,id)=>{
      const item=seed.content[c].find(r=>r.id===id);
      return {...item,_rev:"a",draftRevisionId:null,
        status:item.slug==="putney-residential-blocks"?"draft":"published"};
    }
  };
  const plan=await prepare(client,true);
  const warnings=plan.filter(line=>line.startsWith("Bundled register"));
  assert.equal(warnings.length,1);
  assert.match(warnings[0],/projects\/putney-residential-blocks/);
  assert.ok(plan.some(line=>line.startsWith("Skip pending") && line.includes("putney-residential-blocks")));
});
