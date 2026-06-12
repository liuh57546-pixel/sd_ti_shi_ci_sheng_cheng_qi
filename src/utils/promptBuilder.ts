import { directorSystemPrompt } from '../data/promptRules';
import { findGenreRule } from '../data/genres';
import type { GenerationRequest } from '../types';

export function buildUserPrompt(request: GenerationRequest): string {
  const genreRule = findGenreRule(request.genre);
  const isChineseDialogue = request.dialogueLanguage === 'Chinese' || request.visualStyle === '国内短剧';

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
- 画面风格：${request.visualStyle}
- 海外短剧倾向：${request.marketStyle}
- 台词语言：${isChineseDialogue ? '中文' : 'American English'}
- 台词风格：${isChineseDialogue ? '短促、自然、有冲突感、符合国内真人短剧表达' : 'short, natural, dramatic, American short drama dialogue'}
- 每组最多台词数：3
- 每句台词长度限制：${isChineseDialogue ? '尽量控制在12个汉字以内' : '每句最多8个英文单词'}
- 爆点台词长度限制：${isChineseDialogue ? '尽量控制在8个汉字以内' : '最多4个英文单词'}
- 字幕/旁白规则：不要全局强制添加字幕或旁白；只有当原剧本明确写出字幕、心声、内心独白、旁白、屏幕文字时，才把它自然转化为画面或结果字段。

角色表演要求：
- 如果用户填写了正派名字，请在分析人物关系时优先识别该角色为正派/主角阵营，并根据剧情为其设计合适的表演：克制、隐忍、反击、震惊、冷静、愤怒或释然。
- 如果用户填写了反派名字，请在分析人物关系时优先识别该角色为反派/压迫方，并根据剧情为其设计合适的表演：傲慢、轻蔑、慌张、失控、嘴硬、后退或崩溃。
- 不要机械地把正派永远写成完美强者，也不要把反派永远写成夸张坏人；必须服从剧本具体情境。

剧本类型规则：
- 常见人物关系：${genreRule.commonCharacters.join('、')}
- 常见冲突方式：${genreRule.conflictModes.join('、')}
- 常见爽点：${genreRule.satisfactions.join('、')}
- 常见结尾钩子：${genreRule.hooks.join('、')}
- 推荐镜头风格：${genreRule.cameraStyle}
- 推荐台词风格：${genreRule.dialogueStyle}
- 推荐反应镜头：${genreRule.reactionShots.join('、')}
- 推荐动作锚点：${genreRule.actionAnchors.join('、')}
- 推荐情绪曲线：${genreRule.emotionCurve}

生成要求：
请先分析剧本，再把剧本拆成 ${request.groupCount} 组。每组固定生成一个15秒视频提示词。不要平均按字数切分，要按剧情功能、冲突推进、反转节点和爽点强度切分。

每一组都必须按照以下“海外竖屏爽剧短片”主体框架思考和生成，但不要机械照抄模板句子，要根据剧本题材和人物关系自然变化：

【视频类型】
海外竖屏爽剧短片，真实商业短剧风格，15秒，9:16。

【核心题材】
根据剧本自动判断题材，例如：都市职场身份反转、豪门宴会打脸、校园霸凌逆袭、悬疑证据反转、情感背叛复仇、家族压迫反击、法庭/合同实锤等。如果剧本不是这些题材，也要套用同等强度的冲突-悬念-反转结构。

【场景】
从剧本中提取一个清晰、可拍、可生成的具体场景。不要频繁随机换场。场景可以是现代写字楼办公室、豪华宴会厅、美国高中走廊、法庭外走廊、豪宅客厅、医院病房、停车场、餐厅包间等。

【人物关系】
必须在画面里让观众一眼看懂：
- 主角：当前被压迫、被羞辱、被误解或保持沉默的人。
- 反派：当众施压、羞辱、背叛、霸凌或撒谎的人。
- 围观者：员工、宾客、学生、家族成员、路人、同事等，用反应镜头放大爽感。
- 权威人物或关键证据：董事长、管家、校长、律师、警察、监控视频、DNA报告、合同、录音、照片、转账记录等。

【隐藏信息】
每组都要提炼一个“主角表面弱势，但真实身份/关键能力/关键证据在后面爆发”的隐藏信息。若原剧本没有身份反转，则用证据反转、情感真相、合同权力、监控实锤、关系揭露等方式制造反转。

注意：上面的【视频类型】【核心题材】【场景】【人物关系】【隐藏信息】只用于你内部分析和 JSON analysis 字段，不要写进 fullPromptCn、fullPromptEn、fullPrompt 或 shortPrompt。用户会自己手写这些前置信息。

完整视频提示词必须使用下面这种“逐行脚本式格式”，不要写成一整段，不要写成表格，不要写 Markdown，不要加项目符号。fullPromptCn 必须直接以【0-3秒】开头：

${isChineseDialogue ? '当前选择的是“国内短剧”：最终完整提示词必须全部使用中文展示，包括角色台词内容也必须是中文。不要生成英文台词，不要出现 American English，不要把台词翻译成英文。' : '当前选择的是海外/美式短剧风格：最终完整提示词用中文导演语言展示，但角色台词必须使用自然美式英语。'}

【0-3秒】

先写具体场景，单独一行。

写反派或冲突方的位置和动作。

写明确动作锚点，例如把文件拍在桌上、泼红酒、推协议、打落书本、打开证据、举起武器、展示魔法能量等。

写镜头先拍什么，再拍什么。

必须写一个0.5秒停顿或等待点。

写一句短促台词，台词必须自然、有冲突感，并单独成行。${isChineseDialogue ? '台词必须是中文，例如“你被开除了。”' : '台词必须是英文，例如 "You are fired."'}

写主角反应：沉默、抬头、没有解释、眼神变化、镜头缓慢推近。

最后用一句话说明观众开始等待主角反应或局势变化。

【3-6秒】

写反派继续施压，或第二个人物继续对话。

写围观者、环境、桌面道具、屏幕、门口、电梯、窗外等反应或细节。

再切回主角。

主角必须保持克制，不要长篇解释。

写主角做出一个神秘动作，例如拿手机、放U盘、看向门口、按播放键、握住证据、触发法阵、递出文件等。

写一句短促台词，或者明确写“没有说话”。${isChineseDialogue ? '如果有台词，必须写中文。' : '如果有台词，必须写英文。'}

最后写：不要解释。不要补充。保持神秘。或同等意思的短句。

【6-10秒】

写关键人物、关键证据、关键画面或特效正式出现。

镜头要先拍入口、屏幕、道具、楼层数字、文件标题、能量变化、门把手、脚步等，再拍人物或证据。

必须加入0.5秒空镜或停顿制造等待感。

写镜头跟随关键人物/证据推进，不要切太快。

最后用一句话让观众意识到“局势开始反转”或“来了真正的大人物/证据/力量”。

【10-13秒】

写权威人物、证据、力量或真相穿过空间，逼近主角或反派。

写围观者陆续反应：起身、安静、手机掉落、酒杯滑落、停止偷笑、脸色变化等。

写反派表情变化，必须从得意变成慌张、心虚、脸色惨白或后退。

镜头给反派1秒钟。

不要写夸张震惊，要写真实、克制但明显的慌张。

然后切回关键人物、证据、力量或主角。

【13-15秒】

现场安静。

写关键人物、证据、力量或主角完成最后爆点动作。

爆点前必须停顿0.5秒。

写一句短促爆点台词，台词必须单独成行。${isChineseDialogue ? '台词必须是中文，尽量8个汉字以内。' : '台词必须是英文，1-6个单词。'}

镜头立刻切到围观者和反派反应。

至少写三个反应细节，例如瞪大眼睛、手机掉落、酒杯滑落、脸色惨白、单膝跪下、全场沉默。

最后写：画面定格。

结束。

每组都必须符合高质量短剧镜头规则：
人物关系清晰、冲突明确、隐藏信息明确、情绪递进、动作锚点明确、镜头切点清楚、英文台词短、反应镜头有效、爽点明确、结尾有强钩子。

完整提示词语言要求：
- fullPromptCn 是默认展示给用户的完整视频提示词，必须使用中文导演语言分段描述。
- fullPromptCn 必须严格使用上面的逐行脚本式格式，必须包含【0-3秒】【3-6秒】【6-10秒】【10-13秒】【13-15秒】五个标题。
- fullPromptCn 必须直接以【0-3秒】开头，不要写“15秒分镜”“完整画面风格”“镜头节奏要求”“视频类型”“核心题材”“场景”“人物关系”“隐藏信息”等额外标题。
- fullPromptCn 里的画面、动作、镜头、情绪、等待感、爽点都用中文描述。
- ${isChineseDialogue ? 'fullPromptCn 必须全部使用中文，包括角色台词也必须是中文，例如“你被开除了。”。' : 'fullPromptCn 里只有角色台词使用自然美式英语，并用英文引号展示，例如 "You are fired."。'}
- fullPromptCn 每个时间段都要多行换行输出，像短剧导演分镜稿，不要压缩成一段。
- fullPromptCn 结尾必须是“结束。”。
- fullPromptCn 不要出现“剪辑：”“剪辑点：”“Edit:”“Editing:”这类逐段剪辑字段。
- fullPromptCn 要像专业短剧导演给 AI 视频模型的提示词，不要只是剧情概括。
- fullPromptEn ${isChineseDialogue ? '在国内短剧模式下也必须返回中文内容，和 fullPromptCn 保持一致或高度一致，不要输出英文版。' : '是完整英文版提示词，给需要英文提示词的视频模型使用，也必须使用同样的五段逐行格式，并直接以 [0-3s] 开头，不要包含额外标题。'}
- fullPrompt 兼容字段，请默认填入和 fullPromptCn 相同的内容。
- shortPrompt 默认中文，${isChineseDialogue ? '台词也必须保持中文。' : '可保留英文台词。'}

请严格输出 JSON，方便程序解析。
不要输出 Markdown。
不要输出额外解释。
不要在 JSON 外面添加任何文字。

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
