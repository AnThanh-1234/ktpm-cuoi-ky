// Chạy lần lượt các kịch bản nhanh: node e2e/run.mjs [tên...]   (mặc định: auth admin-users catalog)
// token-refresh chạy riêng vì cần BE đặt Jwt__AccessMinutes=1 và chờ ~70s: npm run e2e:refresh
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const names = process.argv.slice(2)
const suites = names.length ? names : ['auth', 'admin-users', 'catalog']
let failed = 0

for (const name of suites) {
  const file = fileURLToPath(new URL(`./${name}.mjs`, import.meta.url))
  const r = spawnSync(process.execPath, [file], { stdio: 'inherit' })
  if (r.status !== 0) failed++
}

console.log(failed ? `\n${failed}/${suites.length} kịch bản THẤT BẠI` : `\nTất cả ${suites.length} kịch bản đạt`)
process.exit(failed ? 1 : 0)
