import type { Subject } from '../core/types'

export interface Reading {
  id: string
  subject: Subject
  title: string
  titleZh: string
  paragraphs: { label: string; en: string; zh: string }[]
  question: string
  options: string[]
  correct: number
  explanation: string
  expressions: [string, string][]
  source: string
  termIds?: string[]
}

export const cases: Reading[] = [
  {
    id: 'stroke', subject: 'neuro', title: 'Sudden difficulty speaking', titleZh: '突发言语困难',
    termIds: ['aphasia', 'hemiparesis', 'computed-tomography', 'ischemia', 'stroke'],
    paragraphs: [
      { label: 'History', en: 'A 68-year-old man was speaking with his daughter when he suddenly began using the wrong words. He also dropped a cup from his right hand.', zh: '一名 68 岁男性与女儿交谈时突然用词错误，随后右手中的杯子也掉落。' },
      { label: 'Examination', en: 'He was alert but showed aphasia and right-sided hemiparesis. He was unable to name several common objects.', zh: '患者清醒，存在失语和右侧轻瘫，无法说出几个常见物品的名称。' },
      { label: 'Investigations', en: 'Initial noncontrast computed tomography showed no intracranial hemorrhage. Subsequent brain imaging demonstrated acute ischemia in the left middle cerebral artery territory.', zh: '初始头颅非增强 CT 未见颅内出血。后续脑影像显示左侧大脑中动脉供血区急性缺血。' },
      { label: 'Diagnosis', en: 'The findings were consistent with an acute ischemic stroke.', zh: '检查结果符合急性缺血性卒中。' },
    ],
    question: 'Which finding points to a disturbance of language?',
    options: ['Difficulty naming common objects', 'Weakness of the right hand', 'A normal level of alertness'], correct: 0,
    explanation: '无法命名熟悉物品是本例语言功能受损的线索。右侧无力描述的是运动功能。',
    expressions: [['was unable to name', '无法说出……的名称'], ['was consistent with', '与……相符'], ['in the territory of', '在……供血区']],
    source: 'https://www.merckmanuals.com/professional/neurologic-disorders/stroke/ischemic-stroke',
  },
  {
    id: 'pneumonia', subject: 'respiratory', title: 'Fever and productive cough', titleZh: '发热与咳痰',
    termIds: ['cough', 'pleural-effusion', 'pneumonia'],
    paragraphs: [
      { label: 'History', en: 'A 52-year-old woman reported four days of fever and cough with yellow sputum. She felt short of breath while walking upstairs.', zh: '一名 52 岁女性发热、咳嗽并咳黄色痰四天，上楼时感到气促。' },
      { label: 'Examination', en: 'Her temperature was 38.5°C. Crackles were heard over the right lower lung field.', zh: '患者体温为 38.5°C，右下肺野听诊可闻及爆裂音。' },
      { label: 'Investigations', en: 'A chest radiograph showed a new right lower lobe airspace opacity. A small pleural effusion was also present on the right.', zh: '胸部 X 线片显示右肺下叶新发肺泡性阴影，同时可见少量右侧胸腔积液。' },
      { label: 'Diagnosis', en: 'The history and imaging supported a diagnosis of community-acquired pneumonia.', zh: '病史和影像结果支持社区获得性肺炎的诊断。' },
    ],
    question: 'Where was the new airspace opacity?',
    options: ['Left upper lobe', 'Right lower lobe', 'Left lower lobe'], correct: 1,
    explanation: '影像描述中的 right lower lobe 指右肺下叶。',
    expressions: [['was heard over', '在……区域听诊可闻及'], ['was also present', '同时存在'], ['supported a diagnosis of', '支持……的诊断']],
    source: 'https://www.merckmanuals.com/professional/pulmonary-disorders/pneumonia/community-acquired-pneumonia',
  },
  {
    id: 'rhythm', subject: 'cardio', title: 'A rapid, irregular pulse', titleZh: '心率增快、脉搏不齐',
    termIds: ['palpitations', 'pulse', 'electrocardiogram', 'arrhythmia', 'atrial-fibrillation'],
    paragraphs: [
      { label: 'History', en: 'A 72-year-old woman presented with intermittent palpitations and fatigue. Her symptoms had started the previous evening.', zh: '一名 72 岁女性因间歇性心悸和乏力就诊，症状始于前一晚。' },
      { label: 'Examination', en: 'Her pulse was irregular, with a rate of approximately 125 beats per minute. She remained alert throughout the examination.', zh: '患者脉搏不齐，心率约每分钟 125 次。整个查体过程中意识清楚。' },
      { label: 'Investigations', en: 'The electrocardiogram showed irregularly spaced ventricular complexes and no discrete P waves.', zh: '心电图显示心室波群间距不规则，未见清晰独立的 P 波。' },
      { label: 'Diagnosis', en: 'The arrhythmia was identified as atrial fibrillation with a rapid ventricular response.', zh: '该心律失常判定为心房颤动伴快速心室率。' },
    ],
    question: 'Which investigation established the rhythm diagnosis?',
    options: ['Chest radiograph', 'Blood pressure measurement', 'Electrocardiogram'], correct: 2,
    explanation: '心电图上的心室波群间距和 P 波特征提供了识别心律的依据。',
    expressions: [['presented with', '因……就诊'], ['approximately … beats per minute', '约每分钟……次'], ['was identified as', '被判定为……']],
    source: 'https://www.merckmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/atrial-fibrillation',
  },
  {
    "id": "appendix",
    "subject": "surgery",
    "title": "Pain that changed location",
    "titleZh": "转移性腹痛",
    "termIds": [
      "appendicitis",
      "nausea",
      "vomiting"
    ],
    "paragraphs": [
      {
        "label": "History",
        "en": "A 19-year-old student reported pain around the navel. Over the next eight hours, the pain shifted to the right lower quadrant and was accompanied by nausea.",
        "zh": "19 岁学生起初脐周疼痛，随后 8 小时内疼痛转移到右下腹，伴恶心。"
      },
      {
        "label": "Examination",
        "en": "Her temperature was 38.1 °C. There was localized tenderness in the right lower quadrant.",
        "zh": "体温 38.1 ℃，右下腹局限性压痛。"
      },
      {
        "label": "Investigations",
        "en": "Ultrasound showed an enlarged, noncompressible appendix with surrounding inflammation.",
        "zh": "超声显示阑尾增粗，探头加压时不能压瘪，周围有炎症改变。"
      },
      {
        "label": "Diagnosis",
        "en": "The clinical and ultrasound findings supported a diagnosis of acute appendicitis.",
        "zh": "临床表现和超声结果支持急性阑尾炎的诊断。"
      }
    ],
    "question": "Which phrase describes a change in location?",
    "options": [
      "Was accompanied by nausea",
      "Shifted to the right lower quadrant",
      "Was tender on examination"
    ],
    "correct": 1,
    "explanation": "shifted to 表示疼痛位置发生变化，accompanied by 引出伴随症状。",
    "expressions": [
      [
        "around the navel",
        "脐周"
      ],
      [
        "localized tenderness",
        "局限性压痛"
      ],
      [
        "noncompressible",
        "加压不能压瘪"
      ]
    ],
    "source": "https://www.niddk.nih.gov/health-information/digestive-diseases/appendicitis/symptoms-causes"
  },
  {
    "id": "stone",
    "subject": "renal",
    "title": "Pain in waves",
    "titleZh": "阵发性腰痛",
    "termIds": [
      "ureter",
      "nausea"
    ],
    "paragraphs": [
      {
        "label": "History",
        "en": "A 42-year-old man presented with severe left flank pain radiating to the groin. The pain came in waves and was associated with nausea.",
        "zh": "42 岁男性因左侧腰部剧痛就诊，疼痛向腹股沟放射，呈阵发性，伴恶心。"
      },
      {
        "label": "Examination",
        "en": "He was restless and afebrile. His abdomen was soft.",
        "zh": "患者辗转不安，无发热，腹部柔软。"
      },
      {
        "label": "Investigations",
        "en": "Urinalysis showed red blood cells. Noncontrast CT revealed a 4 mm stone in the distal left ureter.",
        "zh": "尿检发现红细胞。CT 平扫显示左侧输尿管下段有一枚 4 毫米结石。"
      },
      {
        "label": "Diagnosis",
        "en": "The team attributed the renal colic to a left ureteral stone.",
        "zh": "医生判断肾绞痛由左侧输尿管结石引起。"
      }
    ],
    "question": "Where did the pain radiate?",
    "options": [
      "To the groin",
      "To the left shoulder",
      "To the upper back"
    ],
    "correct": 0,
    "explanation": "flank 指疼痛起始的腰侧部，radiating to 后接放射部位。",
    "expressions": [
      [
        "came in waves",
        "阵发性发作"
      ],
      [
        "afebrile",
        "无发热"
      ],
      [
        "attributed A to B",
        "将 A 归因于 B"
      ]
    ],
    "source": "https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones/symptoms-causes"
  },
  {
    "id": "ketones",
    "subject": "pediatrics",
    "title": "Thirst and rapid breathing",
    "titleZh": "多饮与呼吸增快",
    "termIds": [
      "vomiting",
      "ketoacidosis",
      "diabetes-mellitus"
    ],
    "paragraphs": [
      {
        "label": "History",
        "en": "A 13-year-old boy with type 1 diabetes mellitus had been unusually thirsty for two days. He developed vomiting that morning.",
        "zh": "13 岁男孩患有 1 型糖尿病，两天来异常口渴，当天早晨开始呕吐。"
      },
      {
        "label": "Examination",
        "en": "His mouth was dry, and his breathing was deep and rapid.",
        "zh": "口腔干燥，呼吸深快。"
      },
      {
        "label": "Investigations",
        "en": "Blood glucose was 356 mg/dL, blood ketones were markedly elevated, and venous pH was 7.21.",
        "zh": "血糖为 356 mg/dL，血酮明显升高，静脉血 pH 为 7.21。"
      },
      {
        "label": "Diagnosis",
        "en": "The combination of hyperglycemia, ketosis and metabolic acidosis indicated diabetic ketoacidosis.",
        "zh": "高血糖、酮症及代谢性酸中毒共同提示糖尿病酮症酸中毒。"
      }
    ],
    "question": "Which finding documents acidemia?",
    "options": [
      "Dry mouth",
      "Elevated blood glucose",
      "A venous pH of 7.21"
    ],
    "correct": 2,
    "explanation": "题目问血液酸碱状态，直接依据是静脉血 pH 值。",
    "expressions": [
      [
        "had been unusually thirsty",
        "过去一段时间持续异常口渴"
      ],
      [
        "markedly elevated",
        "明显升高"
      ],
      [
        "the combination of",
        "将多项发现合起来判断"
      ]
    ],
    "source": "https://www.cdc.gov/diabetes/about/diabetic-ketoacidosis.html"
  },
  {
    "id": "iron",
    "subject": "hematology",
    "title": "Fatigue on exertion",
    "titleZh": "活动后乏力",
    "termIds": [
      "iron-deficiency-anemia"
    ],
    "paragraphs": [
      {
        "label": "History",
        "en": "A 32-year-old woman reported worsening fatigue over three months. She became short of breath when climbing stairs and described heavy menstrual bleeding.",
        "zh": "32 岁女性近 3 个月乏力逐渐加重，上楼时气短，自述月经过多。"
      },
      {
        "label": "Examination",
        "en": "Her conjunctivae were pale. Her resting pulse was 102 beats per minute.",
        "zh": "睑结膜苍白，静息脉率为每分钟 102 次。"
      },
      {
        "label": "Investigations",
        "en": "Hemoglobin was 92 g/L, mean corpuscular volume was 71 fL, and serum ferritin was 6 µg/L.",
        "zh": "血红蛋白 92 g/L，平均红细胞体积 71 fL，血清铁蛋白 6 µg/L。"
      },
      {
        "label": "Diagnosis",
        "en": "The findings supported iron deficiency anemia. Chronic blood loss was considered a possible cause.",
        "zh": "检查结果支持缺铁性贫血，慢性失血是可能的病因。"
      }
    ],
    "question": "How certain were the authors about the cause?",
    "options": [
      "They ruled out blood loss.",
      "They considered blood loss possible.",
      "They confirmed the source of bleeding."
    ],
    "correct": 1,
    "explanation": "possible 限定病因判断的确定程度。作者尚未确认失血来源。",
    "expressions": [
      [
        "on exertion",
        "活动时"
      ],
      [
        "short of breath",
        "气短"
      ],
      [
        "was considered a possible cause",
        "被认为是可能的病因"
      ]
    ],
    "source": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
  }
]

export const articles: Reading[] = [{
  id: 'measures', subject: 'literature', title: 'Incidence and prevalence in practice', titleZh: '读懂发病与患病指标',
  termIds: ['incidence', 'prevalence'],
  paragraphs: [
    { label: 'Mini article', en: 'A report examined a hypothetical population of 10,000 residents. At the beginning of the year, 400 residents were living with the condition. Among the other 9,600 residents, 120 developed the condition during the year. Assuming complete follow-up and an initially disease-free group of 9,600, the one-year cumulative incidence was 120 divided by 9,600. The point prevalence at the start of the year was 400 divided by 10,000.', zh: '一份报告考察了一个包含 10,000 名居民的假想人群。年初有 400 人已患病，其余 9,600 人中有 120 人在当年新发疾病。若随访完整，且年初无病人群为 9,600 人，一年累积发病比例为 120 除以 9,600。年初时点患病率为 400 除以 10,000。' },
  ],
  question: 'What was the denominator for one-year cumulative incidence?', options: ['10,000', '9,600', '400'], correct: 1,
  explanation: '一年累积发病比例的分母是开始时未患病、处于风险中的 9,600 人。示例不涉及以人时为分母的发病密度。',
  expressions: [['at the beginning of the year', '在年初'], ['developed the condition', '发生该病'], ['assuming complete follow-up', '假定随访完整']],
  source: 'https://stacks.cdc.gov/view/cdc/6914',
}, {
  id: 'interpreting', subject: 'literature', title: 'Reading a trial result', titleZh: '读懂试验结果与不确定性',
  termIds: [],
  paragraphs: [
    { label: 'Mini article', en: 'In a hypothetical randomized controlled trial, 200 participants were randomly assigned to an intervention or usual care. The estimated risk ratio for the primary outcome was 0.84 (95% confidence interval, 0.65 to 1.08). The interval included 1, so the result was not statistically significant at the conventional two-sided 5% level. Adverse events were recorded in both groups. The short follow-up limited conclusions about long-term outcomes.', zh: '在一项虚构的随机对照试验中，200 名受试者被随机分配接受干预或常规照护。主要结局的估计风险比为 0.84（95% 置信区间 0.65 至 1.08）。区间包含 1，因此在通常的双侧 5% 水平上未达到统计学显著。两组均记录了不良事件。随访较短限制了对长期结局的判断。' },
  ],
  question: 'Which feature limits interpretation of long-term outcomes?', options: ['Short follow-up', 'Having two study groups', 'Reporting a confidence interval'], correct: 0,
  explanation: '原文将随访时间短列为局限。统计学结果也提示估计存在不确定性。',
  expressions: [['were randomly assigned to', '被随机分配至'], ['the interval included 1', '区间包含 1'], ['limited conclusions about', '限制了对……的判断']],
  source: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15',
},
  {
    "id": "absolute",
    "subject": "literature",
    "title": "Relative and absolute effects",
    "titleZh": "相对风险与绝对风险",
    "paragraphs": [
      {
        "label": "Methods",
        "en": "In a simulated randomized trial, 500 participants per group received either a new intervention or usual care. The primary outcome was readmission within 30 days.",
        "zh": "一项模拟随机试验每组各 500 人，分别接受新干预或常规照护。主要结局为 30 天内再入院。"
      },
      {
        "label": "Results",
        "en": "Readmission occurred in 40 participants in the intervention group and 50 in the control group. The risk fell from 10% to 8%.",
        "zh": "干预组 40 人、对照组 50 人再次入院。风险从 10% 降至 8%。"
      },
      {
        "label": "Interpretation",
        "en": "This represents a relative reduction of 20% and an absolute reduction of two percentage points.",
        "zh": "这相当于相对风险降低 20%，绝对风险降低 2 个百分点。"
      }
    ],
    "question": "What was the absolute risk reduction?",
    "options": [
      "2 percentage points",
      "20 percentage points",
      "8 percentage points"
    ],
    "correct": 0,
    "explanation": "两组风险相减得到 2 个百分点。再除以对照组风险 10%，才得到相对降幅 20%。",
    "expressions": [
      [
        "per group",
        "每组，修饰样本量"
      ],
      [
        "fell from A to B",
        "从 A 降至 B"
      ],
      [
        "percentage points",
        "百分点，用于两个百分数相减"
      ]
    ],
    "source": "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15"
  },
  {
    "id": "cohort",
    "subject": "literature",
    "title": "A potential risk factor",
    "titleZh": "危险因素与混杂",
    "paragraphs": [
      {
        "label": "Methods",
        "en": "In a simulated cohort study, researchers examined whether short sleep duration was associated with hypertension. Participants reported their usual sleep duration at baseline.",
        "zh": "一项模拟队列研究考察睡眠时间短与高血压的关联。受试者在基线时报告平时的睡眠时长。"
      },
      {
        "label": "Results",
        "en": "The risk ratio for incident hypertension was 1.40 before adjustment and 1.12 after adjustment for age and body mass index.",
        "zh": "新发高血压的风险比在调整前为 1.40，调整年龄和体质指数后为 1.12。"
      },
      {
        "label": "Discussion",
        "en": "The association weakened after adjustment. Residual confounding could not be ruled out.",
        "zh": "调整后关联减弱。研究仍无法排除残余混杂。"
      }
    ],
    "question": "Which statement best summarizes the result?",
    "options": [
      "Adjustment strengthened the association.",
      "Short sleep was proven to cause hypertension.",
      "The adjusted estimate was closer to 1."
    ],
    "correct": 2,
    "explanation": "风险比从 1.40 变为 1.12，更接近无关联值 1。作者没有作出因果判断。",
    "expressions": [
      [
        "was associated with",
        "与……相关"
      ],
      [
        "after adjustment for",
        "在调整……因素后"
      ],
      [
        "could not be ruled out",
        "无法排除，保留不确定性"
      ]
    ],
    "source": "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-25"
  },
  {
    "id": "safety",
    "subject": "literature",
    "title": "Reporting adverse events",
    "titleZh": "不良事件与因果判断",
    "termIds": [
      "nausea"
    ],
    "paragraphs": [
      {
        "label": "Methods",
        "en": "In a mock trial, investigators recorded all adverse events reported during four weeks of follow-up, regardless of the suspected cause.",
        "zh": "一项模拟试验记录了 4 周随访期间报告的所有不良事件，无论推测的原因是什么。"
      },
      {
        "label": "Results",
        "en": "Nausea was reported by 12 of 100 participants receiving the study drug and by 7 of 100 receiving placebo.",
        "zh": "试验药物组 100 人中有 12 人报告恶心，安慰剂组 100 人中有 7 人报告恶心。"
      },
      {
        "label": "Limitations",
        "en": "The investigators did not assess whether individual events were related to treatment. The short observation period also limited detection of delayed effects.",
        "zh": "研究者未评估单个事件与治疗的因果关系。观察期较短也限制了迟发效应的检出。"
      }
    ],
    "question": "What did the investigators document?",
    "options": [
      "Seven confirmed drug reactions",
      "Reports of nausea in both groups",
      "The absence of delayed effects"
    ],
    "correct": 1,
    "explanation": "reported 表示观察到的报告。文中没有认定每次恶心都由药物引起。",
    "expressions": [
      [
        "regardless of",
        "无论……如何"
      ],
      [
        "was reported by",
        "由……报告，注意被动语态"
      ],
      [
        "related to treatment",
        "与治疗有关"
      ]
    ],
    "source": "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-19"
  },
  {
    "id": "outcome",
    "subject": "literature",
    "title": "Prognosis after discharge",
    "titleZh": "预后与随访缺失",
    "termIds": [
      "prognosis",
      "stroke"
    ],
    "paragraphs": [
      {
        "label": "Objective",
        "en": "A simulated study examined the six-month prognosis of 200 patients discharged after a stroke.",
        "zh": "一项模拟研究观察 200 名卒中患者出院后 6 个月的预后。"
      },
      {
        "label": "Results",
        "en": "At six months, outcome data were available for 160 patients, of whom 120 were living independently.",
        "zh": "6 个月时有 160 名患者具备结局数据，其中 120 人能够独立生活。"
      },
      {
        "label": "Limitations",
        "en": "Patients lost to follow-up had more severe symptoms at discharge. The observed proportion may therefore overestimate the proportion living independently in the original cohort.",
        "zh": "失访患者出院时症状更重。因此，观察到的独立生活比例可能高估了原队列的实际比例。"
      }
    ],
    "question": "Who does “of whom” refer to?",
    "options": [
      "The 160 patients with outcome data",
      "The 40 patients lost to follow-up",
      "All 200 patients enrolled"
    ],
    "correct": 0,
    "explanation": "of whom 回指前面的 160 人。120/160 为 75%，失访者结局未知。",
    "expressions": [
      [
        "were available for",
        "可获得……的数据"
      ],
      [
        "of whom",
        "其中，回指前面的人群"
      ],
      [
        "lost to follow-up",
        "失访，作后置定语"
      ]
    ],
    "source": "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-25"
  }
]
