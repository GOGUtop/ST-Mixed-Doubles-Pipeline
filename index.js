import { SlashCommandParser } from '../../../slash-commands/SlashCommandParser.js';
import { SlashCommand } from '../../../slash-commands/SlashCommand.js';
import { SlashCommandArgument } from '../../../slash-commands/SlashCommandArgument.js';

export async function initExtension() {
    const pipelineCommand = SlashCommand.fromProps({
        name: 'autopipe',
        helpString: '启动混合双打自动写作流水线 (模型1起草 -> 模型2重构 -> 模型3润色)。',
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({
                description: '写作主题或提示词 (Prompt)',
                typeList: ['string'],
                isRequired: true
            })
        ],
        callback: async (args, value) => {
            if (!value) return "❌ [DevOps 警告]：缺少输入！请提供初始写作提示词，例如: /autopipe 写一个赛博朋克故事";

            // DevOps Pipeline 监控日志 - 启动反馈
            toastr.success("🚀 [CI/CD] 启动多级协作写作流水线...");

            try {
                // 构建自动化宏 (STScript Pipeline)
                // 巧妙利用酒馆的 {{pipe}} 管道符特性，将上一步的输出直接灌入下一步的输入
                const macro = `
/echo 🛠️ [流水线阶段 1/3] 【主笔】正在起草初稿... |
/sys 任务：请作为【主笔】，根据以下要求写一份详尽的初稿。要求直接输出正文，不要废话。要求主题：${value} |
/gen raw=true |
/setvar key=draft_text {{pipe}} |
/echo 🧪 [流水线阶段 2/3] 【审核专家】正在进行重构和深度修改... |
/sys 任务：请作为【审核专家】，请找出以下草稿的逻辑不足或干瘪之处，并进行深度重构和扩写。直接输出修改后的正文：\n\n{{getvar::draft_text}} |
/gen raw=true |
/setvar key=review_text {{pipe}} |
/echo ✨ [流水线阶段 3/3] 【主编】正在进行最终润色... |
/sys 任务：请作为【主编】，对修改稿进行最终润色，确保文辞优美，情感充沛，符合顶尖作家的水准。直接输出最终完美版本：\n\n{{getvar::review_text}} |
/gen raw=true |
/send {{pipe}} |
/echo ✅ [系统通知] 混合双打流水线执行完毕！结果已自动发送。
`;
                // 压缩掉换行符以确保酒馆解析器安全执行
                const safeMacro = macro.replace(/\n/g, ' ').trim();
                
                // 异步执行自动化工作流
                await SlashCommandParser.parse(safeMacro, '');
                
            } catch (error) {
                console.error("[DevOps 错误日志]", error);
                toastr.error("❌ 流水线执行中断，请检查控制台日志。");
            }

            return "";
        }
    });

    // 注册命令到酒馆系统
    SlashCommandParser.addCommandObject(pipelineCommand);
}
