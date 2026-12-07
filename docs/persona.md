# 人格交换格式 v1

JSON 示例仅演示字段。创建人格时换成当前样本的实际依据。

```json
{
  "schema": 1,
  "id": "field-notes",
  "revision": "1",
  "scope": "观察报告；单篇归纳，其他文体待验证",
  "rules": [
    {
      "when": "交代现场情况时",
      "write": "先写可见细节，再用一句话限定推断范围",
      "check": "判断前能否找到对应的观察？",
      "evidence": "原文 SHA256 与 at 位置，附观察和置信度"
    }
  ]
}
```

人格 ID 使用小写拉丁字母开头，可含数字与连字符，最多 63 位。revision 是字符串。相同规则与版本可重复生成同一份技能。修改规则时在新目录创建下一版。交换包仅需 persona.json，导入时会重建 SKILL.md。作品档案、原文和本次写作进度留在各自任务目录。

评论人格可用可选数组 `perspectives` 保存思想倾向。每条含以下五个非空字符串，导入后会在 SKILL.md 中排在表达习惯之前。旧人格继续使用原有字段。

| 字段 | 应记录的内容 |
| --- | --- |
| notice | 什么现象或矛盾会引起作者注意，可用作者会问的一个问题表达 |
| reasoning | 可借用的观点及原义，作者怎样用它来解释、检验或重看素材 |
| source | 思想来源、核实程度与可复查出处。出处未明时保留疑问 |
| evidence | 样本标识、原文位置和前后文关系。作者或用户明确给出的解释注明来源 |
| limit | 这条倾向适用于什么情形，什么材料会使这种解释失效，跨作品证据有多少 |
## 量化风格控制

```sh
node bin/novilict.mjs learn ./samples --name demo --contrast ./other-authors
node bin/novilict.mjs write --persona demo --type film --material ./notes.md --style-candidates 16 --style-strength 1
node bin/novilict.mjs style-eval demo film ./independent-human ./generated
```

按文体分组。同题材对照需要用户准备。每组至少五篇不同作品时，以稳定的文档哈希抽取约 10–20% 作验证。量化拟合和本轮人格编制使用其余文档。若要做跨时间验证，可自行把较晚的作品留在独立目录并使用 `style-eval`。重复学习时，旧人格可能已见过这些文本，独立评估需要从未用于该人格的作品。

风格向量采用虚词、开放类词占位的相邻搭配、正 PMI（按搭配频率缩放）、标点和句段统计。以作者均值和组内标准差为基准，按同文体对照增强有区分度的维度。句长分布用固定区间。距离使用加权标准化绝对差，依据验证距离的观测范围排序。对照不足时 AUC 返回 null，验证不足时距离以训练中心为参照。

有验证范围时每章默认生成 3 稿，可用 `--style-candidates` 提升到 16–32。每一稿经过独立的模型事实检查和可用的 12-token 重合检查。合格稿按风格距离偏离和重合率排序，审稿后再复查。调节 `--style-strength` 比较 0、0.5、1 等設定，并用同题、同文体、相近篇幅的独立样本复核。每章的分数保存在本地任务目录。

导出的 JSON 附带统计档案，语料指纹留在当前资料库的 `style-cache/`。迁移后缺少指纹时，重合分数为 null。对照作者 AUC 和真人／生成 AUC 衡量这套距离评分的区分能力。后者接近 0.5 仅说明这项评分难以区分该批样本。

当前 Codex 后端使用整稿候选与反馈控制。LoRA、StyleVector 激活注入、对比解码和 logit 约束需要能够访问模型参数、隐状态或 token 概率的后端。现有档案使用可解释的表层统计，词向量、词性标注、词义词典与概率内容掩码训练需要额外资源。方法来源见 [EMNLP 的概率内容掩码](https://aclanthology.org/2025.emnlp-main.1766/)、[StyleTunedLM](https://aclanthology.org/2024.inlg-main.34/) 和 [StyleVector](https://aclanthology.org/2025.acl-long.353/)。
写作体裁与训练档案的类别不同时，可显式指定 `--style-genre`。例如用影评档案写视频口播时，指定 `--type video --style-genre film`。
