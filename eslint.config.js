import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import prettier from 'eslint-config-prettier' // 是一份 ESLint 配置，专门关闭与 Prettier 重复或冲突的规则，把格式统一交给 Prettier，即使eslint 配置了双引号，prettier 也会把双引号改成单引号，prettier 的优先级高于 eslint 配置单引号，最后还是会以单引号为准

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'work/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.{js,mjs,ts,vue}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] } },
  },
  {
    rules: {
      quotes: ['error', 'double'], // 先开启双引号校验
    },
  },
  prettier, // 这个必须要放在你自定义的规则之后，不然 eslint 配置的规则会覆盖 prettier 的规则，导致 prettier 的规则失效
)
