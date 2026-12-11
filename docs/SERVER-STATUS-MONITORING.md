# 服务器状态监测方案（SERVER-STATUS-MONITORING）

## 现状
没有授权的状态 API、品牌官方状态接口或监测数据源。因此网站**没有实时监控功能**，也不做未经授权的服务器探测。/status/ 页面顶部有显著说明。

## 数据结构（`src/data/status.ts`）
brandId、statusSource、checkedAt、totalMonitored、onlineCount、offlineCount、unknownCount、coverageComplete、testMethod、status（由 evaluate 计算）、expiresAt、evidenceReference，另有 checkedAtNote、coverageNote、timeoutNodes 三个说明字段。

## 判定逻辑 `evaluate(record, now)`
1. 无记录 → 待核实
2. now > expiresAt → 已核实（资料核实，同时给出“检测记录结论”，不代表在线）
3. total > 0 且 online = total 且 unknown = 0：coverageComplete 为真 → 全部在线；否则 → 已测节点在线
4. online = 0 → 服务异常；其余 → 部分异常
- 有效期 72 小时（`site.statusTtlHours`）；日期区间记录按区间最晚日期起算
- 无随机数、无定时变绿、无默认 100%；now 取构建时刻，记录过期后任意一次重新构建即自动降级
- 当前所有记录 coverageComplete = false，因此不可能出现“全部在线”

## 接入真实数据源时（人工待办）
1. 取得品牌方授权的状态接口或站长自有的合法监测数据
2. 在构建前由脚本写入 statusRecords（保持同一结构），或改为定时构建
3. 监测范围经品牌方确认覆盖完整清单后，才可将 coverageComplete 设为 true
4. 状态更新不触发 IndexNow（indexnow.mjs 的哈希已排除生成时间）
