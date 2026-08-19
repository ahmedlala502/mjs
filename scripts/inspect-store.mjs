import fs from 'fs';
const raw = fs.readFileSync('.data/store.json', 'utf-8');
const data = JSON.parse(raw);
const reports = data.reports || [];
console.log('reports count:', reports.length);
for (const r of reports) {
  console.log({ id: r.id, slug: r.slug, name: r.name, status: r.status, version: r.latest_published_version_id });
}
const access = data.report_access || [];
console.log('---access---');
for (const a of access) console.log({ id: a.id, report_id: a.report_id, type: a.access_type, active: a.active, expires: a.expires_at });
const versions = data.report_versions || [];
console.log('---versions---');
for (const v of versions) console.log({ id: v.id, report_id: v.report_id, version: v.version_number, hasSnapshot: !!v.snapshot });