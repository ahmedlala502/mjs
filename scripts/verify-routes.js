const routes = [
  '/',
  '/report/mgs-q3-2026',
  '/report/mgs-q3-2026/performance',
  '/report/mgs-q3-2026/brands',
  '/report/mgs-q3-2026/brands/brand_zuma',
  '/report/mgs-q3-2026/campaigns',
  '/report/mgs-q3-2026/campaigns/zuma-visit-highest-platform-ksa-aug-2025',
  '/report/mgs-q3-2026/influencers',
  '/report/mgs-q3-2026/content',
  '/report/mgs-q3-2026/compare',
  '/report/mgs-q3-2026/insights',
  '/report/mgs-q3-2026/presentation'
];

async function check() {
  console.log('=== ROUTE VERIFICATION SUITE ===\n');
  let allPass = true;
  for (const r of routes) {
    try {
      const res = await fetch('http://localhost:3000' + r);
      const text = await res.text();
      const pass = res.status === 200 && text.length > 500;
      console.log(`${pass ? '✓ PASS' : '✗ FAIL'} [${res.status}] ${r.padEnd(70)} (${text.length.toLocaleString()} bytes)`);
      if (!pass) allPass = false;
    } catch (err) {
      console.error(`✗ FAIL [ERR] ${r} ->`, err.message);
      allPass = false;
    }
  }
  console.log('\n================================');
  console.log(allPass ? 'ALL ROUTES ACCESSIBLE AND HEALTHY (100% PASS)' : 'SOME ROUTES ENCOUNTERED ERRORS');
}

check();
