# ToolBox 开发者工具箱

Vue 3 + TypeScript + Vite 项目，使用 pnpm 管理依赖。当前保留最小应用入口和根路由 `/`，页面为空白，整体框架与界面方案待讨论确定。

## 本地运行

```sh
pnpm install
pnpm dev
```

开发服务器的访问地址以终端输出为准。

## 换行符约定

项目统一使用 LF（`\n`）换行，通过以下配置保持一致：

- `.gitattributes`：`* text=auto eol=lf`，让 Git 自动识别文本文件，并在检出到工作区时使用 LF；自动识别为二进制的文件不做文本换行转换。
- `.prettierrc.json`：`"endOfLine": "lf"`，让 Prettier 格式化时统一输出 LF。
- `.vscode/settings.json`：`"files.eol": "\n"`，指定编辑器的默认换行符。

这些都是项目级配置，不修改个人全局 Git 设置。即使全局开启了 `core.autocrlf`，本仓库匹配上述规则的文本文件仍按 `.gitattributes` 指定的 LF 处理。

可运行以下只读命令验证 Git 的换行规则及现有文件状态：

```sh
git check-attr text eol -- tsconfig.json tsconfig.node.json vite.config.ts
git ls-files --eol
```

第一条命令应显示 `text: auto` 和 `eol: lf`。第二条命令中，`i/lf` 表示暂存区使用 LF，`w/lf` 表示工作区使用 LF。新增或修改的换行配置应随项目一起提交，以便其他开发者使用相同规则。

## 常用命令

| 命令                | 作用                                       |
| ------------------- | ------------------------------------------ |
| `pnpm dev`          | 启动开发服务器                             |
| `pnpm typecheck`    | Vue 和 TypeScript 类型检查                 |
| `pnpm lint`         | ESLint 检查，警告视为失败                  |
| `pnpm lint:fix`     | 修复可自动处理的规则问题                   |
| `pnpm format`       | 使用 Prettier 格式化项目                   |
| `pnpm format:check` | 检查格式                                   |
| `pnpm build`        | 类型检查并生成 dist 构建产物               |
| `pnpm preview`      | 本地预览构建产物                           |
| `pnpm lint:staged`  | 对暂存文件执行提交前检查及格式化           |
| `pnpm prepare`      | 安装或恢复本地 Husky Git 钩子              |
| `pnpm commit`       | 交互式填写提交说明并执行 Git 提交          |
| `pnpm commitlint`   | 校验提交说明，支持标准输入或 `--edit` 文件 |

### 命令说明的存放位置

`package.json` 使用标准 JSON，不支持 `//` 或 `/* ... */` 注释。脚本说明集中记录在本 README 中，运行时通过 `pnpm 命令名` 调用 `package.json` 的 `scripts`。

例如，`pnpm lint` 对应执行 `eslint . --max-warnings 0`。项目依赖应先通过 `pnpm install` 安装。

### 类型检查：`pnpm typecheck`

实际执行：

```sh
vue-tsc -b
```

- `vue-tsc`：检查 TypeScript 代码以及 Vue 单文件组件中的脚本和模板。例如，将字符串赋给数字变量、传错函数参数类型、访问对象上不存在的属性，均可能被发现。
- `-b`：启用 TypeScript build 模式，按照 `tsconfig.json` 的工程引用关系处理应用代码、Vite 配置等相关工程，并利用增量缓存。

此命令不自动修复源代码，也不生成可部署的 `dist` 网页产物；运行时可能更新 `.tsbuildinfo` 检查缓存。它检查的是类型约束，业务计算是否正确还需要实际验证。

### 代码检查：`pnpm lint`

实际执行：

```sh
eslint . --max-warnings 0
```

- `eslint`：根据 `eslint.config.js` 中启用的 JavaScript、TypeScript 和 Vue 规则，检查代码规范及潜在问题，例如未使用的变量。
- `.`：从当前项目目录查找配置所覆盖的文件；不会检查被忽略的目录。当前排除了 `node_modules`、`dist` 和 `work`。
- `--max-warnings 0`：最多允许 0 个警告。存在任何错误或警告都会使检查失败；该参数不会改变问题原本的严重级别。

此命令只报告问题，不修改源代码。成功时退出码为 `0`，失败时为非零，便于自动化流程判断是否可以继续。

### 自动修复：`pnpm lint:fix`

实际执行：

```sh
eslint . --fix --max-warnings 0
```

在 `lint` 的基础上增加 `--fix`，直接修改支持自动修复的代码问题。例如，在相应规则启用时，将不会重新赋值的 `let` 改为 `const`。

自动修复无法处理所有问题。未定义的函数、需要判断开发意图的代码等，通常仍需手动修改。即使命令最终失败，也可能已经修复了一部分文件，建议检查文件差异。

### 格式化：`pnpm format`

实际执行：

```sh
prettier --write .
```

- `prettier`：统一代码排版，例如缩进、空格、引号、分号、换行和尾逗号。
- `--write`：将格式化结果直接写回文件。
- `.`：处理当前项目中受支持且未被忽略的文件。

格式规则由 `.prettierrc.json` 管理：

| 配置            | 当前值  | 含义                                          |
| --------------- | ------- | --------------------------------------------- |
| `semi`          | `false` | 通常省略语句末尾的分号                        |
| `singleQuote`   | `true`  | 在适用的位置优先使用单引号                    |
| `trailingComma` | `"all"` | 在语法允许的多行结构中添加尾逗号              |
| `printWidth`    | `100`   | 以约 100 个字符为换行参考，并非严格的长度上限 |
| `endOfLine`     | `"lf"`  | 格式化时统一使用 LF 换行符                    |

`.prettierignore` 排除了 `node_modules`、`dist`、`pnpm-lock.yaml` 和 `work`。格式化会修改源文件，但不能替代类型检查或业务逻辑验证。

### 格式检查：`pnpm format:check`

实际执行：

```sh
prettier --check .
```

`--check` 只验证文件是否符合 Prettier 配置，不写回文件。如果有文件需要格式化，会列出文件名并以非零退出码结束；全部符合时退出码为 `0`。

此命令适合提交前或自动化流程中使用。检查失败后，可运行 `pnpm format` 整理格式，再重新检查。

### 日常使用顺序

写完代码后，可依次运行以下命令；每一步如有剩余问题，先处理后再继续：

```sh
pnpm lint:fix
pnpm format
pnpm lint
pnpm typecheck
```

交付前，可以使用只读检查配合生产构建：

```sh
pnpm lint
pnpm format:check
pnpm build
```

`pnpm build` 实际执行 `vue-tsc -b && vite build`：先检查类型，通过后才打包到 `dist`。当前构建命令没有包含 ESLint 和格式检查，所以这两项需要单独运行。

`pnpm preview` 用于本地预览已经生成的构建产物，需要先运行 `pnpm build`；开发时使用 `pnpm dev`。

## Husky 与 lint-staged

项目使用 Husky 管理 Git 钩子，使用 lint-staged 对本次提交的暂存文件执行检查。

当前安装 Husky 9.x 和 lint-staged 16.x，后者支持 Node.js ≥20.17，可用于当前的 Node.js 22.14 环境。lint-staged 17.x 要求更高的 Node.js 版本，因此本项目暂用 16.x。

```text
git commit
  → .husky/pre-commit
  → pnpm lint:staged
  → ESLint 自动修复与检查 / Prettier 格式化
  → .husky/commit-msg 校验提交说明
  → 全部成功后完成提交
```

### 配置文件

- `package.json` 中的 `"prepare": "husky"`：正常安装开发依赖时初始化本地钩子；也可手动执行 `pnpm prepare`。
- `.husky/pre-commit`：提交前执行 `pnpm lint:staged`。
- `lint-staged.config.js`：声明文件匹配范围和检查命令。
- `.husky/_`：Husky 自动生成的运行文件，不提交，也不参与 Prettier 格式化。

```js
export default {
  '*.{js,mjs,ts,vue}': ['eslint --fix --max-warnings 0 --no-warn-ignored', 'prettier --write'],
  '*.{json,jsonc,css,scss,less,html,md,yaml,yml}': 'prettier --write',
}
```

JavaScript、MJS、TypeScript 和 Vue 文件先执行 ESLint，再执行 Prettier。同一组文件的命令按数组顺序执行；两组匹配范围不重叠，避免两个工具同时写入同一文件。`--no-warn-ignored` 防止 ESLint 对忽略文件的提示被 `--max-warnings 0` 当成检查失败。

JSON、样式、HTML、Markdown 和 YAML 文件只格式化，并继续遵守 `.prettierignore`。图片、锁文件和其他未匹配文件不运行这些任务。

lint-staged 会将成功任务产生的修改自动写回暂存区，无需在任务中再次调用 `git add`。无法自动修复的错误或剩余警告会阻止本次提交，需要修复后重新提交。默认会保护部分暂存文件中的未暂存改动，并在任务失败时尝试恢复原状态。

### 日常使用

```sh
git add <需要提交的文件路径>
git commit -m "chore: 调整项目配置"
```

也可以在提交前手动运行 `pnpm lint:staged`；它会修改匹配的暂存文件，不只是只读检查。没有符合条件的暂存文件时会跳过任务。

钩子不执行全项目类型检查或生产构建，交付前仍按需运行 `pnpm typecheck`、`pnpm lint` 和 `pnpm build`。克隆项目后需正常安装开发依赖，才能在本机启用 Husky；如果安装时跳过了生命周期脚本，可再运行 `pnpm prepare`。

参考：[Husky 官方文档](https://typicode.github.io/husky/get-started.html)、[lint-staged 官方文档](https://github.com/lint-staged/lint-staged)。

## Commitizen、cz-git 与 commitlint

Commitizen 提供交互式提交入口，cz-git 负责中文提问与提交说明生成，commitlint 校验最终提交说明。它们通过 Husky 与现有的代码检查配合使用。

为兼容当前 Node.js 22.14，项目保留 Commitizen 4.x，搭配 cz-git 和 commitlint 21.x，不需要全局安装这些工具。

### 配置文件与职责

| 文件或配置                                | 作用                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `package.json` → `scripts.commit`         | 执行 `cz`，启动 Commitizen 交互式提交                                |
| `package.json` → `config.commitizen.path` | 指定 `cz-git` 适配器，使用中文提问和提交类型说明                     |
| `package.json` → `scripts.commitlint`     | 提供 `pnpm commitlint` 校验命令                                      |
| `commitlint.config.js`                    | 使用约定式提交规则，并通过 `prompt` 配置 cz-git 中文交互             |
| `.husky/commit-msg`                       | 执行 `pnpm exec commitlint --edit "$1"`，校验 Git 传入的提交说明文件 |

`commitlint.config.js` 同时管理校验规则和中文交互配置，下面是主要字段示例，完整配置以该文件为准：

```js
export default {
  extends: ['@commitlint/config-conventional'], // 使用约定式提交规则
  prompt: {
    messages: {
      type: '请选择提交类型：',
      scope: '请选择影响范围（可跳过）：',
      subject: '请输入简短的提交描述：\n',
      confirmCommit: '是否确认使用以上内容提交？',
    },
    types: [
      { value: 'feat', name: 'feat:     ✨ 新增功能', emoji: '✨' },
      { value: 'fix', name: 'fix:      🐛 修复问题', emoji: '🐛' },
      // 其余类型见完整配置
    ],
    useEmoji: true,
    emojiAlign: 'center',
    useAI: false,
  },
}
```

`.husky/commit-msg` 的内容为：

```sh
pnpm exec commitlint --edit "$1"
```

`$1` 是 Git 传入的提交说明文件路径，双引号用于正确处理路径中的空格。这个钩子只校验最终提交说明，不会强制弹出 Commitizen；终端手写提交和编辑器提交也会经过相同校验。

### 交互式提交

先在编辑器中暂存需要提交的文件，或使用 `git add <文件路径>`，再运行：

```sh
pnpm commit
```

根据中文提示选择提交类型，填写可选的影响范围、简短描述，以及需要时的详细说明、破坏性变更和关联 Issue。范围支持自定义或跳过，描述可以填写中文。菜单显示“feat: ✨ 新增功能”等带图标的中文说明，生成的类型标识仍为 `feat`、`fix` 等英文值，方便 commitlint 校验。

中文提示、菜单名称与跳过选项集中在 `commitlint.config.js` 的 `prompt` 字段中维护。当前启用 emoji，保持 AI 功能关闭。

`types` 中，`value` 是实际提交类型，`name` 是菜单显示文字，`emoji` 是写入提交说明的图标。这里直接使用 Unicode emoji，避免在 Git 日志中显示为 `:sparkles:` 等短码。`useEmoji: true` 开启提交说明图标，`emojiAlign: 'center'` 将图标放在类型和范围后的冒号与描述之间。

| 类型       | 图标 |
| ---------- | ---- |
| `feat`     | ✨   |
| `fix`      | 🐛   |
| `docs`     | 📝   |
| `style`    | 🎨   |
| `refactor` | ♻️   |
| `perf`     | ⚡️   |
| `test`     | ✅   |
| `build`    | 📦   |
| `ci`       | 👷   |
| `chore`    | 🔧   |
| `revert`   | ⏪   |

例如，选择 `feat`，范围填写 `tools`，描述填写“新增密码生成器”，会生成：

```text
feat(tools): ✨ 新增密码生成器
```

`pnpm commit` 是实际提交命令，完成交互确认后会执行 Git 提交，并触发已有的 `pre-commit` 与新增的 `commit-msg` 检查。

### 手写提交说明

也可以继续手动提交：

```sh
git commit -m "fix: 修复转换结果为空的问题"
```

基本结构为 `<type>(可选范围): <描述>`，冒号后保留一个空格。常见类型如下，完整限制以所使用的 commitlint 规则集为准：

| 类型       | 用途                       |
| ---------- | -------------------------- |
| `feat`     | 新增功能                   |
| `fix`      | 修复问题                   |
| `docs`     | 修改文档                   |
| `style`    | 代码排版等不影响逻辑的修改 |
| `refactor` | 代码重构                   |
| `perf`     | 性能优化                   |
| `test`     | 测试相关修改               |
| `build`    | 构建系统或依赖相关修改     |
| `ci`       | 持续集成配置               |
| `chore`    | 其他维护工作               |
| `revert`   | 回退修改                   |

例如 `修改代码`、`feat:` 等缺少必要结构或描述的信息会被拦截。校验失败时修正提交说明后重试；如果是 `pre-commit` 的代码检查失败，则先修复代码并重新检查暂存内容。

### 单独验证提交说明

在 PowerShell 中可以通过标准输入检查一条信息，不创建提交：

```powershell
'feat: 新增密码生成器' | pnpm commitlint
```

也可以检查 UTF-8 编码的说明文件：

```sh
pnpm commitlint --edit <说明文件路径>
```

`commit-msg` 校验只针对本次新提交的说明，不会自动改写已有提交历史。执行 `pnpm install` 后，现有的 `prepare` 脚本会负责安装 Husky 运行文件。

参考：[Commitizen 官方文档](https://github.com/commitizen/cz-cli)、[cz-git 配置文档](https://cz-git.qbb.sh/zh/config/)、[commitlint 本地钩子配置](https://commitlint.js.org/guides/local-setup.html)。

## .vscode/settings.json

这是本项目的 VS Code 工作区设置，实际文件为 `.vscode/settings.json`。以下完整代码与实际配置一致，每行后的中文注释用于说明用途，使用支持注释的 `jsonc` 展示。实际配置文件目前保留为无注释 JSON。

使用前，在当前编辑器中安装并启用 Vue - Official（`Vue.volar`）、Prettier - Code formatter（`esbenp.prettier-vscode`）和 ESLint（`dbaeumer.vscode-eslint`），并运行 `pnpm install`。`.vscode/extensions.json` 已列出推荐扩展，但不会自动安装它们。

<!-- prettier-ignore -->
```json
{ // 项目级 VS Code 设置，仅作用于当前工作区
  "editor.defaultFormatter": "esbenp.prettier-vscode", // 默认使用 Prettier 格式化
  "editor.formatOnSave": true, // 保存文件时自动格式化
  "editor.formatOnSaveMode": "file", // 格式化整个文件，而不仅是修改过的行
  "editor.codeActionsOnSave": { // 保存文件时执行的代码操作
    "source.fixAll.eslint": "explicit" // 手动保存时执行 ESLint 可用的自动修复，不在自动保存时触发
  }, // 结束保存代码操作配置
  "editor.tabSize": 2, // 编辑器使用两空格缩进
  "editor.insertSpaces": true, // 按 Tab 时插入空格
  "editor.detectIndentation": false, // 不根据旧文件的缩进自动覆盖当前缩进设置
  "prettier.requireConfig": true, // 找到项目 Prettier 配置后才格式化，本项目已有 .prettierrc.json
  "eslint.run": "onType", // 编辑代码时实时显示 ESLint 诊断，不直接修改代码
  "eslint.format.enable": false, // 关闭 ESLint 格式化入口，格式化由 Prettier 负责
  "eslint.workingDirectories": ["./"], // 以当前工作区根目录作为 ESLint 工作目录，适用于当前单项目结构
  "eslint.validate": ["javascript", "javascriptreact", "typescript", "typescriptreact", "vue"], // 对 JavaScript、JSX、TypeScript、TSX 和 Vue 文件启用 ESLint 检查
  "files.encoding": "utf8", // 默认使用 UTF-8 编码
  "files.eol": "\n", // 默认使用 LF 换行；已有文件的换行格式可在状态栏查看和转换
  "files.insertFinalNewline": true, // 保存时确保非空文件末尾有换行
  "search.exclude": { // 全文搜索时默认排除以下内容，不删除文件或改变构建范围
    "**/node_modules": true, // 排除项目依赖目录
    "**/dist": true, // 排除生产构建产物
    "**/dist-ssr": true, // 排除服务端渲染构建产物
    "**/*.tsbuildinfo": true // 排除 TypeScript 增量检查缓存
  }, // 结束搜索排除配置
  "[vue]": { // Vue 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // Vue 文件明确使用 Prettier 格式化
  }, // 结束Vue配置
  "[typescript]": { // TypeScript 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // TypeScript 文件明确使用 Prettier 格式化
  }, // 结束TypeScript配置
  "[javascript]": { // JavaScript 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // JavaScript 文件明确使用 Prettier 格式化
  }, // 结束JavaScript配置
  "[typescriptreact]": { // TSX 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // TSX 文件明确使用 Prettier 格式化
  }, // 结束TSX配置
  "[javascriptreact]": { // JSX 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // JSX 文件明确使用 Prettier 格式化
  }, // 结束JSX配置
  "[css]": { // CSS 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // CSS 文件明确使用 Prettier 格式化
  }, // 结束CSS配置
  "[scss]": { // SCSS 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // SCSS 文件明确使用 Prettier 格式化
  }, // 结束SCSS配置
  "[less]": { // Less 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // Less 文件明确使用 Prettier 格式化
  }, // 结束Less配置
  "[html]": { // HTML 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // HTML 文件明确使用 Prettier 格式化
  }, // 结束HTML配置
  "[json]": { // JSON 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // JSON 文件明确使用 Prettier 格式化
  }, // 结束JSON配置
  "[jsonc]": { // JSONC 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // JSONC 文件明确使用 Prettier 格式化
  }, // 结束JSONC配置
  "[markdown]": { // Markdown 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // Markdown 文件明确使用 Prettier 格式化
  }, // 结束Markdown配置
  "[yaml]": { // YAML 文件的专属设置
    "editor.defaultFormatter": "esbenp.prettier-vscode" // YAML 文件明确使用 Prettier 格式化
  } // 结束YAML配置
} // 项目设置结束
```

### 配置与规则的分工

- `.vscode/settings.json`：控制编辑器的保存、检查、格式化和搜索行为，仅在当前工作区生效。
- `.prettierrc.json`：统一代码格式，包括单引号、分号、换行宽度等。编辑器扩展优先使用项目本地安装的 Prettier，读取此配置与 `.prettierignore`。
- `eslint.config.js`：定义代码检查规则。末尾的 `eslint-config-prettier` 关闭已知冲突的格式规则，保留代码质量检查。

Vue - Official 继续提供 Vue 补全、类型提示和跳转，Prettier 负责格式化。各语言的默认格式化工具分别设置，不合并成 `[vue][typescript]` 这样的键。SCSS、Less 和 JSX/TSX 的格式化设置只指定格式化工具，不会安装预处理器或引入 React。

### 使用与验证

- 编辑 Vue、TypeScript 或 JavaScript 文件时，ESLint 扩展会实时显示诊断。终端中的 `pnpm lint` 由命令行单独执行。
- 按 `Ctrl + S` 手动保存：触发 ESLint 可用的自动修复，并使用 Prettier 格式化文件；不能自动修复的问题仍需手动处理。
- 按 `Shift + Alt + F`：手动格式化当前文档（Windows 默认快捷键）。
- 右键选择“使用…格式化文档”（Format Document With...）：确认默认格式化工具是 Prettier。
- `pnpm format`：批量格式化项目支持且未被忽略的文件；`pnpm format:check`：只检查格式，不修改文件。

设置通常会在更新后自动生效。如未生效，检查当前打开的是否为项目根目录、扩展是否启用、文件是否在忽略列表中，以及用户级或语言级设置是否覆盖当前行为。在“输出”面板选择“Prettier”或“ESLint”查看原因；ESLint 服务异常时，再执行 `ESLint: Restart ESLint Server`。

参考：[ESLint 扩展配置](https://github.com/microsoft/vscode-eslint#settings-options)、[Prettier 扩展配置](https://github.com/prettier/prettier-vscode#default-formatter)。

## 技术栈

- Vue Router：已接入，仅配置根路由 `/`，按需加载空白页面。
- Pinia：已在应用入口注册，尚未定义业务状态。
- Ant Design Vue、VueUse、Ant Design Icons Vue、Iconify Vue、NProgress：依赖已安装，具体接入方式待整体框架确定。
- ESLint：Vue、TypeScript 和 JavaScript 的代码检查。
- Prettier：统一格式，使用 eslint-config-prettier 避免样式规则冲突。

## 目录

```text
src/
  router/
    index.ts       根路由配置
  views/
    HomeView.vue   根路由对应的空白页面
  App.vue          路由出口
  main.ts          Vue、Pinia 和 Router 初始化
```

## 当前范围

原有布局、工具卡片、搜索分类、收藏、扩展页面、工具占位页、404 页面、业务状态、样式和前期原型文件已清理。当前只有根路由 `/`，不包含业务界面或工具逻辑。

保留已安装的依赖、ESLint、Prettier、VS Code 工作区配置及相关命令说明。后续先确定目录职责、路由组织、状态管理和工具扩展方式，再实现界面与业务功能。

路由使用 HTML5 history 模式。后续增加子路由并部署时，需要配置静态服务器将不存在的文件路径回退到 `index.html`。
