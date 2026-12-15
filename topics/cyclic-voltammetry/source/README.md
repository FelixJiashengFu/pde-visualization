# 循环伏安与可逆氧化还原 · 源码

- [model.cjs](model.cjs) 定义参数、预设与计算方法。浏览器和 Node 调用同一份工厂函数。
- [lesson.cjs](lesson.cjs) 提供推导、边界条件、练习、局限和参考资料键。
- [verify.cjs](verify.cjs) 给出专题专有的物理与数值检验。共享校验另测默认参数、所有预设、参数端点与非有限值。
- [共享实验界面](../../../site/chemistry/) 和 [目录元数据](../../../site/catalog.json) 由构建器内联。勿直接编辑生成的专题页和上级 README。

在仓库根目录执行以下命令。

```bash
node topics/cyclic-voltammetry/source/verify.cjs
npm run build
npm run verify
```

安装开发依赖与 Chromium 后可用 `npm run capture` 重拍预览，`npm run test:browser` 检验交互与单文件离线运行。详见[构建与数据格式](../../../site/README.md)。
