"""内置场景模板：帮助用户从高频垂直场景一键起步，快速进入需求访谈或方案推导。"""

from __future__ import annotations

from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class ProductTemplate:
    id: str
    name: str
    category: str
    tagline: str
    tags: tuple[str, ...]
    idea: str

    def to_dict(self) -> dict:
        data = asdict(self)
        data["tags"] = list(self.tags)
        return data


TEMPLATES: tuple[ProductTemplate, ...] = (
    ProductTemplate(
        id="support-triage",
        name="智能客服与工单分流",
        category="客户服务",
        tagline="自动答疑、查订单与库存，遇到退款/投诉先请人工确认",
        tags=("高频接待", "权限分级", "人工兜底"),
        idea=(
            "做一个面向中小电商店铺的客服与工单 Agent：顾客发来售前售后咨询时，先检索商品与政策知识库并查询订单物流；"
            "常见咨询直接回复，涉及改地址、补发、退款或客诉升级时必须先整理摘要交由店长确认后再执行，禁止承诺未授权的赔偿。"
        ),
    ),
    ProductTemplate(
        id="code-review-guardian",
        name="研发 PR 代码评审助手",
        category="软件研发",
        tagline="按团队规范自动扫描 PR 风险、生成修改建议并沉淀评审规则",
        tags=("只读审计", "规范沉淀", "工程提效"),
        idea=(
            "做一个接入团队 Git 仓库的 PR 评审 Agent：每次提交 Pull Request 时，自动读取变更 diff 和相关上下文，"
            "按安全漏洞、边界条件、性能隐患和团队代码规范给出分级评审意见与可执行修复建议；只发表评论，禁止自动合并或改写主分支。"
        ),
    ),
    ProductTemplate(
        id="research-analyst",
        name="论文与资料深度研究助手",
        category="知识研究",
        tagline="批量读文献、对比多份报告并输出带引用的结构化综述",
        tags=("长文档", "溯源引用", "子任务并行"),
        idea=(
            "做一个面向产品与研究团队的资料综述 Agent：用户丢进多份 PDF 论文、竞品报告或网页链接，它按主题拆解检索、"
            "对比核心观点与数据差异，输出带原文出处引用的结构化研究简报；每条结论必须可回溯，禁止编造论文或数据。"
        ),
    ),
    ProductTemplate(
        id="store-concierge",
        name="门店预约与会员运营助理",
        category="本地商业",
        tagline="接听微信咨询、查今日档期/商品，预约确认后自动同步提醒",
        tags=("微信场景", "记忆偏好", "轻量落地"),
        idea=(
            "帮社区烘焙店回复顾客微信的 AI 接待员：能查询当天新鲜出炉的面包清单和剩余库存、回答过敏原与保存方式、"
            "记录熟客口味偏好并接收预留单；大额定制蛋糕或修改营业价格前必须先发消息给店主确认。"
        ),
    ),
    ProductTemplate(
        id="daily-briefing",
        name="个人效率与每日简报管家",
        category="个人提效",
        tagline="每天定时汇总邮件、日程与待办，起草回复草稿等你一键拍板",
        tags=("定时触发", "草稿审批", "跨工具"),
        idea=(
            "做一个每天早上 8:30 自动运行的个人工作管家 Agent：汇总未读重要邮件、今日会议日程与未完成任务，"
            "按紧急程度排序输出一页晨间简报，并为需要回复的邮件生成草稿；任何外发邮件和修改他人日程的操作都必须先经我确认。"
        ),
    ),
    ProductTemplate(
        id="ops-anomaly-watch",
        name="业务指标巡检与告警 Agent",
        category="数据运营",
        tagline="定时巡检核心业务报表，发现异常波动自动下钻定位原因",
        tags=("异常归因", "定时巡检", "只读查询"),
        idea=(
            "做一个业务数据巡检 Agent：每小时检查转化率、支付成功率与客诉量等核心指标，一旦跌破阈值就自动按渠道、"
            "地区和版本维度下钻排查，结合最近发布记录生成根因分析并推送值班群；只允许只读查询数据库，严禁执行写库或回滚命令。"
        ),
    ),
)


def list_templates() -> list[dict]:
    return [t.to_dict() for t in TEMPLATES]
