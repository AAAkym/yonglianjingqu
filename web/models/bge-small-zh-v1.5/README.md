# 本机中文向量检索

此目录仅供服务端的 `guide/encode.py` 读取。Web 静态服务器没有此目录的下载入口。

原始语义模型为 [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5)，项目见 [FlagEmbedding](https://github.com/FlagOpen/FlagEmbedding)。本地使用 [Xenova 的 ONNX 量化导出](https://huggingface.co/Xenova/bge-small-zh-v1.5/tree/75c43b069aac4d136ba6bc1122f995fedcfd2781)，版本 `75c43b069aac4d136ba6bc1122f995fedcfd2781`，附 [许可证](./LICENSE)。

| 本机文件 | 来源或用途 | SHA-256 |
|---|---|---|
| model_quantized.onnx | onnx/model_quantized.onnx | `15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc` |
| vocab.txt | 同一版本词表 | `45bbac6b341c319adc98a532532882e91a9cefc0329aa57bac9ae761c27b291c` |
| places.npz | 本项目的公开点位、同义词和游园说明 | 随讲解内容和版本变更，启动时比对内容摘要和矩阵尺寸 |

在 web 目录执行 `python -m pip install -r requirements-guide.txt` 后可用 `npm run build:index` 重建索引。若 Python 不在 PATH 中，可设置 `YONGLIAN_PYTHON` 为解释器的完整路径。编码器使用本机 CPU，按词表分词，归一化 CLS 向量后计算点积。每份公开资料同时保留说明和短名称两种表示。访客提问只在内存中处理，只有显式重建索引才会写入公开资料的向量。

未配置 Python 或模型文件未通过校验时，应用会改用关键词检索并在结果上标明实际方式。若要将降级视为验收失败，可在 PowerShell 设置 `$env:GUIDE_REQUIRE_BGE='1'` 后运行 `npm run test:guide`。
