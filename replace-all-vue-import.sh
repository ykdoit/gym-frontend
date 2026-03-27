#!/bin/bash
cd /Users/yangkang/project/xh/frontend/src

# 列出所有使用 mock/api 的 Vue 文
VUE_FILES=$(grep -rl "from.*mock/api" src/views --include="*.vue")

# 替换
find . -name "*.vue" -type f | while IFS= read -r "$file" > /dev/null; do
  # 检查是否包含 mock/api
  if grep -q "../../mock/api" "$file"; then
    # 替换导入
    perl -pi -e "s/from.*mock/api'$from '../../api/index.js'$g" "$file" || echo "  -> $file"
  fi
done

echo "替换完成"
