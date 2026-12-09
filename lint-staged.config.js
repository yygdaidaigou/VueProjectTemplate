export default {
  '*.{js,mjs,ts,vue}': ['eslint --fix --max-warnings 0 --no-warn-ignored', 'prettier --write'],
  '*.{json,jsonc,css,scss,less,html,md,yaml,yml}': 'prettier --write',
}
