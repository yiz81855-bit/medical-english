import type { Subject } from '../core/types'

export interface Reading {
  id: string
  subject: Subject
  title: string
  titleZh: string
  intro: string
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
    intro: '从病史、查体和影像描述中识别急性卒中的线索。',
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
    intro: '阅读呼吸系统病史，定位胸部 X 线片描述的异常。',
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
    intro: '结合症状、脉搏和心电图描述学习心律失常用语。',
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
]

export const articles: Reading[] = [{
  id: 'measures', subject: 'literature', title: 'Incidence and prevalence in practice', titleZh: '读懂发病与患病指标',
  termIds: ['incidence', 'prevalence'],
  intro: '通过一个假想队列区分年度新发病例与时点已有病例。',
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
  intro: '从一个虚构的随机试验段落识别效应估计、置信区间和局限性。',
  paragraphs: [
    { label: 'Mini article', en: 'In a hypothetical randomized controlled trial, 200 participants were randomly assigned to an intervention or usual care. The estimated risk ratio for the primary outcome was 0.84 (95% confidence interval, 0.65 to 1.08). The interval included 1, so the result was not statistically significant at the conventional two-sided 5% level. Adverse events were recorded in both groups. The short follow-up limited conclusions about long-term outcomes.', zh: '在一项虚构的随机对照试验中，200 名受试者被随机分配接受干预或常规照护。主要结局的估计风险比为 0.84（95% 置信区间 0.65 至 1.08）。区间包含 1，因此在通常的双侧 5% 水平上未达到统计学显著。两组均记录了不良事件。随访较短限制了对长期结局的判断。' },
  ],
  question: 'Which feature limits interpretation of long-term outcomes?', options: ['Short follow-up', 'Having two study groups', 'Reporting a confidence interval'], correct: 0,
  explanation: '原文将随访时间短列为局限。统计学结果也提示估计存在不确定性。',
  expressions: [['were randomly assigned to', '被随机分配至'], ['the interval included 1', '区间包含 1'], ['limited conclusions about', '限制了对……的判断']],
  source: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15',
}]
