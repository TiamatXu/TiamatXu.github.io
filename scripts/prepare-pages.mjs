import { existsSync, readdirSync, renameSync, rmdirSync } from 'node:fs';

// Pages 没有 Next.js 重写规则。中文 HTML 和客户端导航数据共用无前缀的公开路径。
const moves = [
  ['zh.html', 'index.html'],
  ['zh.txt', 'index.txt'],
  ...readdirSync('out/zh').map(name => [`zh/${name}`, name]),
];
for (const [from, to] of moves) {
  if (existsSync(`out/${to}`)) throw new Error(`导出路径冲突：${to}`);
  renameSync(`out/${from}`, `out/${to}`);
}
rmdirSync('out/zh');
