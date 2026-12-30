import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { coordinationResults } from "../../lib/supabase/coordination-contracts.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(url, "https://oxhibajzfxhhxgupwzpn.supabase.co");
const dir = process.env.DEMO_CREDENTIAL_DIR || join(process.env.LOCALAPPDATA, "ShrutiLekhok-demo");
const headers = { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" };
let checks = 0;

async function client(role) {
  const h = { ...headers };
  if (role) {
    const file = readFileSync(join(dir, role + ".env"), "utf8");
    const email = file.match(/TEST_USER_EMAIL=(.+)/)[1].trim();
    const password = file.match(/TEST_USER_PASSWORD=(.+)/)[1].trim();
    const res = await fetch(url + "/auth/v1/token?grant_type=password", {
      method: "POST", headers, body: JSON.stringify({ email, password }),
    });
    assert.equal(res.status, 200, role + " login");
    const auth = await res.json();
    h.Authorization = "Bearer " + auth.access_token;
    const profiles = await (await fetch(url + "/rest/v1/profiles?select=id,role", { headers: h })).json();
    assert.deepEqual(profiles, [{id:auth.user.id, role:role === "admin" ? "ADMIN" : role.startsWith("student") ? "STUDENT" : "SCRIBE"}]);
  }
  return async (name, args = {}, deny = false) => {
    const r = await fetch(url + "/rest/v1/rpc/" + name, { headers:h, method:"POST", body:JSON.stringify(args) });
    const data = r.status === 204 ? null : await r.json();
    assert.ok(deny ? [401,403].includes(r.status) : r.ok,
      [role,name,r.status,data?.code,data?.message].join(" "));
    checks++;
    return !deny && coordinationResults[name] ? coordinationResults[name].parse(data) : data;
  };
}

const [student, other, writer, backup, admin, anon] = await Promise.all(
  ["student","student2","scribe","backup","admin",null].map(client));
const {id:plan} = (await student("get_my_exam_plans")).find(p=>p.exam_name==="Synthetic SSC coordination");
const {id:second} = (await other("get_my_exam_plans")).find(p=>p.exam_name==="Synthetic HSC discovery");
const nominations = await student("get_plan_nominations",{plan});
const {association_id:nomination,conversation_id:thread} = nominations.find(n=>n.slot==="PRIMARY");
assert.equal((await student("get_timeline",{plan})).length,8);
assert.equal((await student("get_my_next_steps",{plan})).pending.length,8);
assert.equal((await student("get_my_plan_summary",{plan})).progress.reported_ready,false);
assert.equal((await other("get_match_availability_summary",{plan:second,requested_slot:"PRIMARY"})).matches,2);
assert.equal((await writer("my_impact"))[0].students_helped,2);
assert.equal((await writer("get_messages",{thread}))[0].mine,false);
assert.ok((await student("get_my_conversations")).some(c=>c.thread===thread));
assert.equal((await admin("get_audit_log")).length>0,true);
assert.ok(Array.isArray(await admin("get_reports")));
assert.ok(Array.isArray(await student("get_my_reports")));
assert.deepEqual(await student("get_decision_history",{nomination}),[]);
assert.deepEqual(await student("search_policy",{query_text:"SSC",locale_code:"en"}),[]);
assert.ok((await writer("get_official_link")).url.endsWith(".pdf"));
for (const [candidate,qualification,result] of [["SSC","CLASS_8","WITHIN"],["HSC","HSC","EXCEEDS"],["PRIMARY","TEACHER","UNKNOWN"]]) {
  assert.equal((await writer("check_academic_limit",{candidate,qualification})).result,result);
}
const bands = await anon("district_bands");
assert.equal(bands.length,64);
assert.ok(bands.every(b=>b.source_mode==="SYNTHETIC" && (!b.suppressed || [b.gap_band,b.supply_band,b.demand_band].every(x=>x===null))));
for (const [caller,name,args] of [
  [anon,"get_timeline",{plan}],[other,"get_timeline",{plan}],[other,"get_my_plan_summary",{plan}],
  [backup,"get_messages",{thread}],[admin,"get_messages",{thread}],[student,"get_reports",{}],
  [writer,"get_audit_log",{}],[writer,"report_milestone",{plan,outcome:"MET"}],
  [other,"set_thread_block",{thread,blocked:true}],
]) await caller(name,args,true);
console.log("PASS",checks,"RPC calls, five authenticated profiles and anonymous access");
