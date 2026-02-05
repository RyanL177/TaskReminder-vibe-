#!/bin/bash

# 任务提醒应用部署脚本（含Nginx反向代理）

echo "=========================================="
echo "  任务提醒应用 - Nginx代理部署"
echo "=========================================="

# 1. 构建前端
echo "[1/4] 正在构建前端..."
npm run build

if [ ! -d "dist" ]; then
    echo "❌ 构建失败，dist目录不存在"
    exit 1
fi

echo "✅ 前端构建完成"

# 2. 确保数据目录存在
echo "[2/4] 检查数据目录..."
mkdir -p data

# 3. 停止旧容器
echo "[3/4] 停止旧容器..."
docker-compose down 2>/dev/null || true
docker stop task-reminder task-api 2>/dev/null || true
docker rm task-reminder task-api 2>/dev/null || true

# 4. 启动新服务
echo "[4/4] 启动服务..."
docker-compose up -d --build

echo ""
echo "=========================================="
echo "  ✅ 部署完成！"
echo "=========================================="
echo ""
echo "访问地址:"
echo "  - 前端页面: http://<服务器IP>/"
echo "  - API接口: http://<服务器IP>/api/"
echo ""
echo "查看日志:"
echo "  docker-compose logs -f"
echo ""
