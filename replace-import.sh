#!/bin/bash

# 批量替换所有 .vue 文件中的 mock/api 引用为 api/index.js
find /Users/yangkang/project/xh/frontend/src/views -name "*.vue" | while read -r file; do
    # 检查是否包含 mock/api
    if grep -q "from.*mock/api" "$file" 2>/dev/null; then
        # 替换引用
        sed -i '' "from.*mock/api''"from '../../api/index.js'' "$file"

        # 备份原文件
        cp "$file" "${file}.bak"
        echo "已修改: $file"
    fi
done

echo "批量替换完成"
