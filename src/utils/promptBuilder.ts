import { directorSystemPrompt } from '../data/promptRules';
import { findGenreRule } from '../data/genres';
import type { GenerationRequest } from '../types';

function dialogueLanguageName(request: GenerationRequest): '中文' | 'American English' {
  return request.dialogueLanguage === 'Chinese' || request.visualStyle === '国内短剧' ? '中文' : 'American English';
}

export function buildUserPrompt(request: GenerationRequest): string {
  const genreRule = findGenreRule(request.genre);
  const dialogueLanguage = dialogueLanguageName(request);
  const isChineseDialogue = dialogueLanguage === '中文';

  return `用户剧本：
${request.script}

用户选择：
- 正派名字：${request.protagonistName || '未指定，请根据剧本判断'}
- 反派名字：${request.antagonistName || '未指定，请根据剧本判断'}
- 剧本类型：${request.genre}
- 生成组数：${request.groupCount}
- 单组时长：15 seconds
- 目标视频模型：${request.videoModel}
- 视频比例：${request.aspectRatio}
- 输出风格：${request.visualStyle}
- 市场风格：${request.marketStyle}
- 台词语言：${dialogueLanguage}
- 台词强度：${request.dialogueStyle}

绝对优先级：
1. 和原剧本保持完全一致是第一目标。镜头节奏、爽点、停顿、特写、视觉冲击和表演设计都只能排在第二位。
2. 原剧本已经写出的台词必须逐字复制原文台词。不要翻译、润色、压缩、扩写、合并、拆分或改变标点。
3. 可以较大幅度强化“画面表现”，但只能是为了让原剧本更有视觉冲击：例如更猛烈的动作落点、更抓人的开场特写、更危险的环境压迫、更强的光影反差、更清楚的特效捕捉、更近的反应镜头、更重的音效、更悬的结尾定格。
4. 不得改变剧情意思、人物关系、事件顺序、因果关系、情绪走向、关键动作、关键信息、结局和原剧本已有反转。
5. 不要为了套用爽剧模板而新增原剧本没有的人物、身份、证据、权威人物、道具、特效、场景、反转或台词。
6. 如果原剧本需要长一点的信息句，必须保留自然长度，不要强行改成很多很短的口号。
7. 如果某个 15 秒组内容放不下原剧本台词，应减少镜头描述或调整分组，不得删减台词。
8. 字幕、心声、旁白、屏幕文字只在原剧本明确出现时生成。
9. 除非原剧本明确写出方向，否则不要写“从左侧入镜、从右侧入镜、从左到右、从右到左、向左走、向右走、画面左侧、画面右侧”等方向性提示词。人物走位只写“走近、后退、转身、逼近、穿过人群、退到边缘、冲上前、停住”等不绑定左右方向的动作。
10. 生成 ${request.groupCount} 组时，必须把用户输入的原剧本按顺序完整分配到 ${request.groupCount} 个原文范围里。每组只整理自己对应的原文范围，不得提前消耗后面剧情，也不得在后面原文用完后自行续写。
11. 为了让开头更有视觉冲击，允许在同一组原文范围内重排镜头顺序：可以先拍该组中段或结尾的强冲突结果作为【0-3秒】钩子，再在后续镜头交代原因。不得跨组提前后面剧情，不得改变台词原文、剧情结果和人物立场。

短视频留人规则：
1. 每一组 15 秒提示词的【0-3秒】必须先抓眼球，而且画面要大。优先从该组原剧本里选择最有视觉冲击的动作、危险状态、强表情、关键道具、强压迫关系、特效爆发、坠落、撞击、撕裂、破碎、逼近或悬念画面作为开头。
2. 【0-3秒】禁止先用普通环境铺垫开场。时间标题和场景行之后，第一、二个画面必须直接是冲突动作、压迫构图、危险动作、震惊反应、魔法爆发、身体阻拦、情绪崩塌或强钩子画面。
3. 环境、美感、夕阳、长廊、宫殿、魔法灯、花草、天空等画面可以写，但必须跟在冲突画面后面，用来强化情绪，不要放在开头当普通介绍。
4. 如果该组最强冲突出现在中段或后段，可以把它提前到【0-3秒】做开场钩子，例如先拍茶水泼到手背、侍卫抓住手臂、凯尔拦路、剑柄被按住、贝拉扑进怀里、乌斯怒斥，再回到冲突发生前的直接铺垫。
5. 冲突前置只允许在同一组 sourceSummary 对应原文范围内进行，不允许偷用后一组剧情，不允许提前整场结局。
6. 每一组 15 秒提示词的【13-15秒】必须让观众想继续看。结尾可以是动作即将落下、真相只露一半、人物震惊定格、危险没有解除、主角状态悬而未决、反派反应失控、关键特效继续扩散、下一句台词即将出口、画面突然安静。
7. 开头和结尾的视觉冲击只能来自原剧本已有信息，或不改变剧情意思的画面强化，不能凭空制造新剧情。
8. 如果一段原剧本本身很安静，也要用镜头把情绪拍大：极近特写、眼神停顿、手指颤动、呼吸声、压低的环境音、缓慢推近、对方反应、空间压迫、未说出口的情绪。
9. 如果一段原剧本有特效，必须让特效在开头或结尾形成强记忆点：能量亮起、裂纹扩散、风压掀动、光影反射、身体变化、环境受影响、空气震动、碎片悬浮，但不要改变特效本身的剧情含义。
10. 镜头语言必须明确服务情绪：恐惧用贴脸特写、失衡镜头、急促呼吸和高处压迫；愤怒用快速推进、手部动作和撞击声；神秘用停顿、低频音和局部特写；爽点用反应镜头、突然安静和爆点定格。

连续分组衔接规则：
1. 多组连续生成时，上一组【13-15秒】的最后画面，必须自然接到下一组【0-3秒】的第一画面。
2. 衔接时保持同一场景、同一人物状态、同一道具状态、同一伤势或特效状态、同一情绪压力，除非原剧本明确换场。
3. 不要让人物突然恢复、突然换位置、突然换情绪、突然换场景、突然消失关键道具或特效。
4. 每组 sourceSummary 要说明该组对应原剧本哪一段，storyFunction 要说明这一组如何承接上一组并推动下一组。
5. 如果上一组结尾是悬念，下一组开头必须先回应这个悬念，再继续推进剧情。

人物表演要求：
- 如果填写了正派名字，请优先识别该角色，但其表演必须服从剧本：可以克制、愤怒、脆弱、慌张、释然、反击或沉默，不要机械写成完美强者。
- 如果填写了反派名字，请优先识别该角色，但其表演必须服从剧本：可以傲慢、狡猾、伪善、心虚、失控或冷静，不要机械写成夸张坏人。
- 人物的每一次表情变化都要来自剧本里的信息变化。

题材参考规则：
- 常见人物关系：${genreRule.commonCharacters.join('、')}
- 常见冲突方式：${genreRule.conflictModes.join('、')}
- 常见爽点：${genreRule.satisfactions.join('、')}
- 常见结尾钩子：${genreRule.hooks.join('、')}
- 推荐镜头风格：${genreRule.cameraStyle}
- 推荐台词风格：${genreRule.dialogueStyle}
- 推荐反应镜头：${genreRule.reactionShots.join('、')}
- 推荐动作锚点：${genreRule.actionAnchors.join('、')}
- 推荐情绪曲线：${genreRule.emotionCurve}

注意：上面的题材规则只是参考。若它和原剧本冲突，必须服从原剧本。

拆分要求：
请先分析剧本，再把剧本拆成 ${request.groupCount} 组。每组固定生成一个 15 秒视频提示词。
拆分不是“创作 ${request.groupCount} 段新剧情”，而是“把用户提供的原剧本整理成 ${request.groupCount} 段视频提示词”。
必须先给原剧本做原文范围分配：第1组覆盖原剧本开头的一段，第2组承接第1组后面的原文，第3组继续承接，直到第${request.groupCount}组覆盖原剧本最后一段。
每组剧情容量要尽量均衡：不要第1组、第2组塞入大量剧情和台词，也不要让最后几组只剩重复镜头或自行续写。
不要机械平均按字数切分，要在“剧情容量大致均衡”的前提下，按原剧本里的事件完整度、对话回合、情绪转折、动作节点和信息揭露来切分。
每组 sourceSummary 必须明确说明该组对应原剧本的哪一段剧情，并写清“从哪一句/哪个动作开始，到哪一句/哪个动作结束”。
每组 fullPromptCn 只能使用该组 sourceSummary 对应原文范围内的剧情、动作和台词。不能借用后一组的剧情来填前一组，也不能借用前一组已经写完的剧情反复充数。
如果某组原文内容较少，可以用镜头、停顿、反应、环境音、表情、特效细节来扩展同一段剧情的画面表现，但不得新增新的事件、结果、人物行动或台词。
如果原剧本内容明显不足以自然撑满 ${request.groupCount} 组，也必须保持忠实：可以让每组更细致地表现原剧本已有动作和情绪，不要续写原剧本之后的新剧情。
如果连续两组属于同一场戏，下一组必须延续上一组最后一帧，不能重新开场。

完整提示词格式：
fullPromptCn 必须直接以【0-3秒】开头，使用逐行脚本式格式，不要写成表格，不要写成一整段，不要添加“视频类型、核心题材、场景、人物关系、隐藏信息、负面提示词”等前置信息。
每组完整提示词都必须包含：
【0-3秒】
【3-6秒】
【6-10秒】
【10-13秒】
【13-15秒】
结束。

逐行格式必须模仿下面这种短剧分镜稿写法：
- 时间标题单独一行，例如【0-3秒】。
- 场景单独一行，例如“办公室。”、“豪宅客厅。”、“学校走廊。”。
- 每一个动作、镜头、停顿、人物反应都单独成行，行与行之间保留空行。
- 台词必须先写说话人或说话动作，再换行写原文台词。
- 为了保证 JSON 不报错，fullPromptCn 和 fullPromptEn 的 JSON 字符串内部不要直接写英文双引号字符。台词包装先使用中文角引号「」，例如「你被开除了。」；程序展示时会自动转成英文双引号格式。
- 中文角引号里的台词内容必须逐字复制原剧本台词，不要翻译，不要改标点。
- 不要把一个时间段写成一整段长句。禁止输出类似“0-3秒：天台，莉娅跌倒，贝拉逼近……”这种段落式格式。
- 不要使用项目符号、编号、表格、冒号字段或“镜头：/剪辑：/情绪：”这类字段名。
- 可以写“没有说话。”、“停顿0.5秒。”、“镜头缓慢推近男主脸部。”这类短句。
- 不要写“从左侧入镜、从右侧入镜、画面左侧、画面右侧、从左到右、从右到左”等左右方向词，除非用户原剧本明确要求。
- 每个时间段之间至少空一行。
- 最后一行必须是“结束。”。

fullPromptCn 的目标输出样式示例：
【0-3秒】

办公室。

女主管站在男主工位前。

将辞退通知重重拍在桌上。

文件散开。

镜头先拍文件落桌。

0.5秒后切到男主。

女主管冷笑：

"你被开除了。"

停顿0.5秒。

男主抬头看她。

没有说话。

镜头缓慢推近男主脸部。

观众开始等待他的反应。

注意：上面只是格式示例，不是剧情模板。生成时必须替换成用户原剧本里的真实剧情、真实人物、真实台词。

每个时间段应该写：
- 具体场景或画面位置。
- 原剧本中此刻正在发生的动作或对话。
- 镜头先拍什么，再切什么，是否推进、停顿、跟拍或给反应。
- 情绪变化、等待感、视觉冲击或悬念钩子。画面要比普通剧情复述更大、更近、更有压迫感。
- 台词：如果原剧本此处有台词，必须逐字复制原文台词；如果原剧本此处没有台词，才可以根据剧情补一句必要且自然的${isChineseDialogue ? '中文' : '台词'}。

镜头设计要求：
1. 【0-3秒】优先抓住该组原文范围内最强的视觉钩子，不要强行写成普通顺序开场。开头必须让人立刻看到危险、冲突、失控、特效、强动作、强表情、人物被压迫、被阻拦、被指责、被烫伤、被抓住或即将爆发的瞬间。
2. 【0-3秒】可以使用同组内的冲突前置法：先拍该组内最炸的冲突结果，再用【3-6秒】或【6-10秒】交代这个冲突如何发生。这样可以改动镜头顺序，但不能改动剧情含义。
3. 【0-3秒】场景行之后不要先写普通环境描述。不要用“夕阳照进长廊、魔法灯亮起、宫殿很恢弘、茶桌很精致”作为开头主体；这些美术信息要放在冲突动作之后，作为气氛补强。
4. 【3-6秒】承接原剧本的下一步对话或动作，可以用停顿、特写和反应镜头制造等待。
5. 【6-10秒】推进关键动作、证据、特效、关系变化或情绪转折；没有关键人物登场就不要硬写登场。
6. 【10-13秒】放大人物反应和局势变化，但反应必须符合原剧情。
7. 【13-15秒】必须形成小爆点、小钩子、情绪落点或原剧本的结尾动作，并且为下一组留下可衔接的最后画面。结尾画面要有定格价值，让观众想看下一组。
8. 如果原剧本有特效，必须写清特效来源、颜色/形态、出现时机、镜头如何捕捉，以及它对人物或环境造成的结果。
9. 如果原剧本没有特效，不要添加特效。

台词处理要求：
- 原剧本已经写出的台词必须一模一样复制到 fullPromptCn、timeline.dialogue 和 englishDialogueLines.line。
- 不要把台词处理得更短，不要为了英文短句牺牲原文，不要为了节奏删掉任何一句台词。
- 不要在 JSON 字符串里直接输出未转义的英文双引号。需要包住台词时，使用「」包住台词原文。
- 不要翻译台词。海外短剧模式也不能把中文台词自动翻译成英文；只有原剧本台词本身是英文时才显示英文。
- 不要改写、润色、压缩、扩写、合并、拆分或改变标点。
- 如果某个 15 秒组内容放不下原剧本台词，应减少镜头描述或调整分组，不得删减台词。
- englishDialogueLines 字段只是台词列表字段；无论国内还是海外模式，line 内容都必须和原剧本台词逐字一致。

完整提示词语言要求：
- fullPromptCn 是默认展示给用户的完整视频提示词，必须使用中文导演语言分段描述。
- ${isChineseDialogue ? 'fullPromptCn 必须全部使用中文；角色台词必须逐字复制原剧本台词。fullPromptEn 也返回中文，和 fullPromptCn 保持一致或高度一致。' : 'fullPromptCn 使用中文导演语言；角色台词必须逐字复制原剧本台词，不要翻译成英文。fullPromptEn 可以翻译画面和镜头描述，但角色台词仍必须保留原文。'}
- fullPrompt 和 fullPromptCn 保持一致。
- shortPrompt 默认中文，忠实概括该组内容。
- 不要输出负面提示词；negativePrompt 字段如需返回请留空字符串。
- fullPromptCn 结尾必须是“结束。”。

请严格输出 JSON，方便程序解析。不要输出 Markdown，不要输出额外解释，不要在 JSON 外面添加任何文字。
重要 JSON 语法要求：
- timeline 必须是对象数组，每一项都必须以 { 开头、以 } 结束。禁止写成 "timeline": [ "time": "0-3s", ... ]。
- englishDialogueLines 也必须是对象数组，每一项都必须以 { 开头、以 } 结束。
- 每个数组元素之间必须有英文逗号，每个对象字段之间必须有英文逗号。
JSON 结构：
{
  "analysis": {
    "title": "",
    "episode": "",
    "mainCharacters": [],
    "protagonist": "",
    "antagonist": "",
    "authorityFigure": "",
    "bystanders": "",
    "mainConflict": "",
    "hiddenInfo": "",
    "emotionCurve": "",
    "recommendedSplit": "",
    "visualizableMoments": [],
    "dialogueCompressionNotes": []
  },
  "groups": [
    {
      "groupNumber": 1,
      "duration": "15 seconds",
      "sourceSummary": "",
      "storyFunction": "",
      "emotionGoal": "",
      "timeline": [
        { "time": "0-3s", "shotSize": "", "visual": "", "action": "", "dialogue": "", "dialogueWordCount": 0, "camera": "", "editPoint": "", "emotionFunction": "", "sound": "" },
        { "time": "3-6s", "shotSize": "", "visual": "", "action": "", "dialogue": "", "dialogueWordCount": 0, "camera": "", "editPoint": "", "emotionFunction": "", "sound": "" },
        { "time": "6-10s", "shotSize": "", "visual": "", "action": "", "dialogue": "", "dialogueWordCount": 0, "camera": "", "editPoint": "", "emotionFunction": "", "sound": "" },
        { "time": "10-13s", "shotSize": "", "visual": "", "action": "", "dialogue": "", "dialogueWordCount": 0, "camera": "", "editPoint": "", "emotionFunction": "", "sound": "" },
        { "time": "13-15s", "shotSize": "", "visual": "", "action": "", "dialogue": "", "dialogueWordCount": 0, "camera": "", "editPoint": "", "emotionFunction": "", "sound": "" }
      ],
      "englishDialogueLines": [
        { "line": "", "speaker": "", "wordCount": 0, "risk": "" }
      ],
      "fullPrompt": "",
      "fullPromptCn": "",
      "fullPromptEn": "",
      "shortPrompt": "",
      "negativePrompt": "",
      "subtitleLines": [],
      "editingTips": [],
      "soundTips": [],
      "dialogueRiskTips": [],
      "qualityScore": {
        "conflict": 0,
        "clarity": 0,
        "emotion": 0,
        "camera": 0,
        "dialogue": 0,
        "suspenseOrSatisfaction": 0,
        "aiFeasibility": 0,
        "hook": 0,
        "total": 0
      }
    }
  ]
}`;
}

export function buildMessages(request: GenerationRequest) {
  return [
    { role: 'system', content: directorSystemPrompt },
    { role: 'user', content: buildUserPrompt(request) },
  ];
}
