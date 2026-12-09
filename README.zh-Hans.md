# Ticonsky 作品集

[Español](README.md) · [English](README.en.md) · **简体中文**

波哥大的软件开发者与数据科学家 Josué Urrego López（Ticonsky）的个人作品集。访问[在线作品集](https://www.ticonsky.dev/?lang=zh-Hans)，可通过 Friendly 项目目录或模拟终端浏览。前端使用原生 HTML、CSS 和 JavaScript。

## 本地运行

安装 Python 3 后，从仓库根目录启动开发服务器：

```sh
python3 scripts/dev-server.py
```

打开 [localhost:5173](http://127.0.0.1:5173/)。也可使用 `npm run dev` 启动同一个服务器。通过 HTTP 地址打开，以便浏览器加载 JavaScript 模块。

## 浏览作品集

- 在 **Friendly** 模式下，可按项目、描述或技术搜索。点击卡片可查看案例详情、截图，以及对应的 GitHub 仓库和 README。
- 在 **CLI** 模式下，可使用 `ls`、`tree`、`cd`、`pwd`、`help`、`clear`、`run` 和 `game`。试试 `cd ~/ticonsky/portafolio/pulso`，再输入 `run` 打开详情。Tab 接受建议，↑ / ↓ 浏览命令历史。
- 顶栏提供西班牙语、英语和简体中文选项。浏览器会记住所选语言，带有 `?lang=en` 或 `?lang=zh-Hans` 的链接可直接打开对应语言。查询参数放在路由之前，例如 `/?lang=zh-Hans#mode=friendly&project=pulso`。

## 结构与维护

- `src/projects/github-projects.js` 列出公开仓库，`src/projects/project-cases.js` 定义 Friendly 和 CLI 共用的项目详情。
- `src/profile/profile.js` 保存个人资料与证书，`src/projects/projects.js` 解析虚拟终端路径。
- `src/i18n/i18n.js` 确定语言并提供翻译函数。`src/i18n/translations.js` 保存西班牙语原文对应的英语和简体中文翻译。
- 字体随站点保存在 `assets/fonts/`。字体与配色的许可说明见[许可证目录](licenses/)。[验证指南](docs/VALIDATION.md)介绍交互与响应式检查。

## 验证更改

安装 Node.js 后，从仓库根目录运行以下检查：

```sh
npm run check
npm test
```
