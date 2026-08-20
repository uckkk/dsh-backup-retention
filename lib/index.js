import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "备份容量规划";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "backup_retention",
    description: "备份容量规划：按参数精确计算，返回详细结果。",
    parameters: {"daily_gb":{"type":"number","required":true,"description":"每日备份大小（GB）"},"daily_retention":{"type":"number","description":"日备份保留份数，默认7"},"weekly_retention":{"type":"number","description":"周备份保留份数，默认4"},"monthly_retention":{"type":"number","description":"月备份保留份数，默认6"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const daily = Number(a.daily_gb), dailyRet = Number(a.daily_retention || 7), weeklyRet = Number(a.weekly_retention || 4), monthlyRet = Number(a.monthly_retention || 6);
  const total = daily * dailyRet + daily * 7 * weeklyRet + daily * 30 * monthlyRet;
  return { output: { daily_gb: daily, retention_daily: dailyRet, retention_weekly: weeklyRet, retention_monthly: monthlyRet, total_storage_gb: r2(total), note: "备份策略：每日全量保留7天+每周保留4周+每月保留6个月。总容量=日备份×保留份数（周=7天份、月=30天份）。" } };
})(args),
  }));
}

export { apply, inject, name };
