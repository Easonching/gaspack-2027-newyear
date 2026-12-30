# GASPACK ENERGY — 2027 元旦专属动态网页贺卡

适用于微信竖屏转发（兼顾桌面端浏览）的 **GASPACK ENERGY 2027 元旦双语黑金动态贺卡** 与 **本地批量专属发卡生成器**。

## 在线地址（GitHub Pages）

- **贺卡主页**：`https://easonching.github.io/gaspack-2027-newyear/`
- **发卡生成器（隐藏入口）**：`https://easonching.github.io/gaspack-2027-newyear/make.html`

## 功能亮点

1. **烫金封套拆封仪式**：封面直接点亮收件人专属称呼，点击鎏金封蜡徽章展开贺卡，并同步绽放 60fps Canvas 2027 鎏金烟花与深海能源光轨。
2. **中英双语同屏对照**：内置 3 套双语祝福模板（海工能源伙伴版 / 通用商务伙伴版 / 挚友亲切版），并支持为任意朋友附加专属寄语。
3. **2027 新年好运签彩蛋**：内置 10 支海洋与能源寓意双语吉签，增添互动记忆点。
4. **隐私安全零后端**：所有个性化称呼与寄语均在发卡器本地浏览器编码进链接参数（`?d=...`），同时兼容手写快捷参数（`?to=王总`），朋友名单绝不写入代码仓库。

## 绑定公司子域名（可选）

如需使用如 `newyear.gaspackenergy.com`：
1. 在域名 DNS 添加一条 `CNAME` 记录：`newyear` → `easonching.github.io`；
2. 在本仓库 **Settings → Pages → Custom domain** 填写 `newyear.gaspackenergy.com` 并勾选 **Enforce HTTPS**；
3. 在 `make.html` 高级设置中将基础网址改为 `https://newyear.gaspackenergy.com/` 即可。
