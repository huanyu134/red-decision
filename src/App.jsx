import { useState } from 'react'
import './index.css'
import { fetchPlaceData } from './ragService'

const LABEL_COLORS = [
  { bg: 'bg-[#ff2442]', text: 'text-white' },
  { bg: 'bg-gray-700', text: 'text-white' },
  { bg: 'bg-violet-500', text: 'text-white' },
  { bg: 'bg-emerald-500', text: 'text-white' },
  { bg: 'bg-amber-500', text: 'text-white' },
  { bg: 'bg-sky-500', text: 'text-white' },
]
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

// 决策目标快捷标签，按领域分组
const GOAL_PRESETS = [
  { label: '🏢 职场',   goals: ['哪个工作氛围更好', '哪个发展空间更大', '哪个薪资福利更高', '哪个晋升通道更清晰'] },
  { label: '🍽️ 餐饮',  goals: ['哪个更好吃', '哪个性价比更高', '哪个更适合约会', '哪个出片效果更好'] },
  { label: '📱 数码',   goals: ['哪个拍照更强', '哪个续航更持久', '哪个性价比更高', '哪个生态更完善'] },
  { label: '🏨 出行',   goals: ['哪个住宿体验更好', '哪个景色更美', '哪个更值得打卡', '哪个适合亲子'] },
  { label: '💄 美妆',   goals: ['哪个效果更显著', '哪个成分更安全', '哪个更适合敏感肌', '哪个性价比更高'] },
  { label: '🎮 游戏',   goals: ['哪个更耐玩', '哪个氪金压力更小', '哪个剧情更好', '哪个画面更精美'] },
]

const DEFAULTS = [
  "瑞幸咖啡", "星巴克", "汉庭酒店",
  "原神", "iPhone 16 Pro", "SK-II 神仙水",
]

const CATEGORY_PRESETS = [
  { label: '🍜 餐饮', items: [
    '海底捞', '外婆家（西湖店）', '麦当劳', '肯德基', '喜茶', '瑞幸咖啡',
    '星巴克', '必胜客', '太二酸菜鱼', '西贝莜面村', '奈雪的茶', '蜜雪冰城',
  ]},
  { label: '🏨 住宿', items: [
    '汉庭酒店', '如家酒店', '亚朵酒店', '希尔顿酒店', '万豪酒店',
    '喜来登酒店', '维也纳酒店', '格林豪泰', '民宿', '青旅',
  ]},
  { label: '🎮 游戏', items: [
    '原神', '王者荣耀', '黑神话：悟空', 'Minecraft', '英雄联盟',
    '崩坏：星穹铁道', '明日方舟', '第五人格', '和平精英', '光遇',
  ]},
  { label: '📱 数码', items: [
    'iPhone 16 Pro', '小米15 Pro', 'MacBook Pro', 'AirPods Pro 2', 'iPad Pro',
    '华为Mate 70 Pro', 'OPPO Find X8', '三星Galaxy S25', '索尼WH-1000XM5', '戴尔XPS 15',
  ]},
  { label: '💄 美妆', items: [
    'SK-II 神仙水', '兰蔻小黑瓶', '雅诗兰黛小棕瓶', '完美日记小细跟口红', '花西子气垫',
    '修丽可CE精华', '赫莲娜黑绷带', '娇兰帝皇蜂姿面霜', '珀莱雅双抗精华', '薇诺娜舒缓特护霜',
  ]},
  { label: '✈️ 出行', items: [
    '西湖', '故宫', '三亚', '张家界', '迪士尼乐园（上海）',
    '黄山', '九寨沟', '桂林', '厦门鼓浪屿', '成都宽窄巷子',
  ]},
  { label: '🏢 职场', items: [
    '字节跳动', '腾讯', '阿里巴巴', '小红书', '美团',
    '华为', '百度', '京东', '滴滴', '快手',
  ]},
]

const MOCK_DB = {
  "外婆家（西湖店）": {
    score: 4.8, reviews: "3.2万条评价", category: "杭帮菜", price: "¥98/人",
    valueScore: "较高", highlightLabel: "必点菜品",
    highlights: ["东坡肉", "龙井虾仁", "西湖醋鱼"],
    redFlags: ["周末排队2小时+", "晚餐高峰期服务慢", "停车不方便"],
    targetAudience: "家庭聚餐、来杭游客首选",
    extraDims: { "口味": "偏清淡鲜甜，正宗杭帮风格" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "二楼靠窗位置光线绝佳，适合拍菜品",
    tags: ["网红必打卡", "本地人推荐", "适合聚餐"],
    summary: "姐妹们！杭州老字号绝绝子，东坡肉软糯入味，性价比超高，来杭必吃！",
  },
  "海底捞": {
    score: 4.8, reviews: "89万条评价", category: "火锅", price: "¥130/人",
    valueScore: "一般", highlightLabel: "必点菜品",
    highlights: ["招牌虾滑", "番茄鸳鸯锅底", "捞派毛肚"],
    redFlags: ["价格偏高", "服务有时过度热情", "高峰期排队1-2小时"],
    targetAudience: "聚会聚餐、生日庆祝、朋友局",
    extraDims: { "口味": "锅底选择丰富，可定制辣度" },
    photoScore: "⭐⭐⭐⭐", photoTips: "等位区零食拍照出片率高，打卡必备",
    tags: ["服务天花板", "聚餐首选", "生日必去"],
    summary: "服务真的绝！从等位到结账全程宠粉，虾滑和毛肚是灵魂，就是价格不太友好钱包。",
  },
  "瑞幸咖啡": {
    score: 4.5, reviews: "42万条评价", category: "咖啡", price: "¥15/杯",
    valueScore: "极高", highlightLabel: "必点单品",
    highlights: ["生椰拿铁", "厚乳拿铁", "酱香拿铁"],
    redFlags: ["部分门店出餐慢", "口味稳定性参差", "限定款经常售罄"],
    targetAudience: "学生党、打工人、咖啡日常需求者",
    extraDims: { "口味": "甜度适中，奶咖为主，适合轻咖啡党" },
    photoScore: "⭐⭐⭐⭐", photoTips: "鹿角杯造型出片率高，联名款杯子更抢手",
    tags: ["性价比王者", "打工人必备", "联名狂魔"],
    summary: "打工人的救星！9.9券一杯生椰拿铁，香甜顺滑绝绝子，联名款每次都能冲上热搜！",
  },
  "星巴克": {
    score: 4.6, reviews: "35万条评价", category: "咖啡", price: "¥38/杯",
    valueScore: "偏低", highlightLabel: "必点单品",
    highlights: ["馥芮白", "冰美式", "南瓜拿铁（季节限定）"],
    redFlags: ["价格偏高", "甜度偏高需主动要求减糖", "部分门店座位紧张"],
    targetAudience: "商务会面、需要安静工作环境的人群",
    extraDims: { "口味": "浓缩咖啡底，焦糖风格为主，可高度定制" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "绿色logo杯随手拍都有格调，季节限定杯更是打卡神器",
    tags: ["第三空间", "商务首选", "打卡圣地"],
    summary: "氛围感拉满的第三空间！馥芮白是真爱，环境安静适合办公，就是价格有点小贵，偶尔犒劳自己。",
  },
  "喜茶": {
    score: 4.6, reviews: "28万条评价", category: "新式茶饮", price: "¥28/杯",
    valueScore: "一般", highlightLabel: "必点单品",
    highlights: ["多肉葡萄", "芝芝莓莓", "波波冰"],
    redFlags: ["等待时间较长", "部分产品含糖量高", "价格略高于同类"],
    targetAudience: "年轻女性、追求品质茶饮的消费者",
    extraDims: { "口味": "茶底清爽，水果新鲜，甜度可调" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "杯身设计精美，多肉葡萄颗粒感强，拍照出片率极高",
    tags: ["网红茶饮", "颜值担当", "水果控必喝"],
    summary: "多肉葡萄真的会让人上瘾！新鲜水果粒满满，茶底清爽不腻，颜值和口味都在线，值得回购！",
  },
  "汉庭酒店": {
    score: 4.3, reviews: "12万条评价", category: "经济型酒店", price: "¥199/晚",
    valueScore: "极高", highlightLabel: "核心设施",
    highlights: ["床品洁净舒适", "全国连锁标准统一", "24小时前台服务"],
    redFlags: ["隔音较差", "早餐品质一般", "停车需额外收费"],
    targetAudience: "出差商务人士、预算有限旅行者",
    extraDims: { "位置交通": "多位于商业区或交通枢纽附近，出行便利" },
    photoScore: "⭐⭐⭐", photoTips: "大堂灯光较暗，不适合打卡拍照",
    tags: ["出行必备", "性价比之王", "干净整洁"],
    summary: "出差党的首选！汉庭胜在稳定，全国各地品质统一，价格实惠，睡眠质量还不错。",
  },
  "亚朵酒店": {
    score: 4.7, reviews: "6.8万条评价", category: "中端酒店", price: "¥450/晚",
    valueScore: "较高", highlightLabel: "核心设施",
    highlights: ["人文书吧氛围绝佳", "床品舒适度业界顶尖", "竹盐洗护用品高级"],
    redFlags: ["价格高于普通连锁", "部分城市门店较少", "停车位有限"],
    targetAudience: "追求品质的商旅人士、文艺青年",
    extraDims: { "位置交通": "通常位于城市核心区，交通便利" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "书吧区域文艺感十足，落地窗+书架是出片神位",
    tags: ["文艺酒店", "床品天花板", "商旅首选"],
    summary: "住过就回不去普通酒店了！书吧氛围感绝了，床品软糯到舍不得起床，竹盐洗护用品香到想带走。",
  },
  "原神": {
    score: 4.7, reviews: "50万条评价", category: "手机/主机游戏", price: "免费（内购）",
    valueScore: "较高", highlightLabel: "核心玩法",
    highlights: ["开放世界自由探索", "剧情叙事精良", "角色养成深度丰富"],
    redFlags: ["肝度较高", "抽卡氪金压力大", "更新等待时间长"],
    targetAudience: "二次元爱好者、剧情党、开放世界玩家",
    extraDims: { "氪金程度": "中等，月卡党可持续游玩，大R体验更佳" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "二次元唯美画风，璃月港夜景、稻妻神社场景极具视觉冲击力",
    tags: ["二次元", "开放世界", "剧情党必玩"],
    summary: "姐妹们原神真的绝！世界观宏大，每个角色都有丰富故事线，就是抽卡有点肝，量力而行！",
  },
  "王者荣耀": {
    score: 4.5, reviews: "120万条评价", category: "手机MOBA游戏", price: "免费（内购）",
    valueScore: "较高", highlightLabel: "核心玩法",
    highlights: ["上手门槛低操作流畅", "社交属性强适合组队", "英雄池丰富版本迭代快"],
    redFlags: ["队友质量参差不齐", "皮肤氪金诱导明显", "部分版本平衡性差"],
    targetAudience: "休闲玩家、学生党、社交型游戏爱好者",
    extraDims: { "氪金程度": "外观付费为主，不氪金不影响游戏体验" },
    photoScore: "⭐⭐⭐⭐", photoTips: "传说级皮肤特效华丽，录屏截图出片率高",
    tags: ["国民手游", "社交神器", "下饭游戏"],
    summary: "国民手游当之无愧！和朋友开黑超快乐，英雄选择多，新手也能快速上手，皮肤真的太好看了！",
  },
  "黑神话：悟空": {
    score: 4.9, reviews: "18万条评价", category: "主机/PC动作游戏", price: "¥268",
    valueScore: "极高", highlightLabel: "核心玩法",
    highlights: ["国产3A画质震撼", "西游题材还原度极高", "BOSS战设计精彩刺激"],
    redFlags: ["对配置要求较高", "难度曲线较陡", "存档点设计有争议"],
    targetAudience: "动作游戏玩家、国产游戏支持者、西游文化爱好者",
    extraDims: { "氪金程度": "买断制，无内购，一次付费畅玩" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "场景美术达到电影级，每个地图都是壁纸级截图",
    tags: ["国产之光", "3A大作", "必玩神作"],
    summary: "国产游戏的骄傲！画面真的震惊到我，每个场景都想截图，BOSS战肾上腺素飙升，值回票价！",
  },
  "iPhone 16 Pro": {
    score: 4.8, reviews: "8.6万条评价", category: "智能手机", price: "¥7999起",
    valueScore: "偏低", highlightLabel: "核心功能",
    highlights: ["A18 Pro 芯片性能炸裂", "钛金属机身质感绝佳", "相机系统业界顶尖"],
    redFlags: ["入门价格偏高", "充电速度不及安卓旗舰", "配件生态成本高"],
    targetAudience: "苹果生态用户、摄影爱好者、高端用户",
    extraDims: { "续航": "实际使用一天半，重度用户勉强一天" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "主摄4800万像素+5倍潜望长焦，ProRAW 后期空间极大，夜景表现业界顶尖",
    tags: ["果粉必入", "拍照神器", "高端旗舰"],
    summary: "年度最强 iPhone！A18 Pro 跑分炸裂，相机进步肉眼可见，钛金属手感绝了，就是价格劝退一部分人。",
  },
  "小米15 Pro": {
    score: 4.7, reviews: "4.2万条评价", category: "智能手机", price: "¥5299起",
    valueScore: "较高", highlightLabel: "核心功能",
    highlights: ["骁龙8 Elite旗舰芯片", "90W超快充续航无忧", "徕卡影像系统专业级"],
    redFlags: ["MIUI广告较多需手动关闭", "机身较重较厚", "部分软件生态不及iOS"],
    targetAudience: "安卓旗舰党、摄影爱好者、性价比追求者",
    extraDims: { "续航": "5000mAh+90W快充，一天半续航轻松" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "徕卡人文模式人像锐利，夜景算法业界前列",
    tags: ["安卓旗舰", "快充神器", "性价比之选"],
    summary: "安卓旗舰真香机！骁龙8 Elite跑分炸裂，徕卡镜头拍照超出预期，90W快充解决续航焦虑，强推！",
  },
  "AirPods Pro 2": {
    score: 4.7, reviews: "15万条评价", category: "无线耳机", price: "¥1899",
    valueScore: "一般", highlightLabel: "核心功能",
    highlights: ["主动降噪业界顶尖", "通透模式自然真实", "与苹果设备无缝切换"],
    redFlags: ["非苹果设备体验打折", "耳塞式佩戴久了会酸", "充电盒易刮花"],
    targetAudience: "苹果生态用户、通勤党、降噪需求强烈者",
    extraDims: { "续航": "耳机6小时+充电盒30小时，满足日常" },
    photoScore: "⭐⭐⭐⭐", photoTips: "白色充电盒简约高级，搭配iPhone拍照出片率极高",
    tags: ["降噪天花板", "苹果生态", "通勤必备"],
    summary: "降噪真的绝！地铁里开启降噪瞬间进入自己的世界，通透模式像没戴耳机，苹果用户闭眼入！",
  },
  "SK-II 神仙水": {
    score: 4.7, reviews: "23万条评价", category: "护肤精华", price: "¥1080/160ml",
    valueScore: "偏低", highlightLabel: "核心成分",
    highlights: ["Pitera 精华成分独家专利", "提亮肤色效果显著", "质地清爽好吸收"],
    redFlags: ["价格偏高性价比存疑", "部分人初用有闷痘期", "需持续使用才见效"],
    targetAudience: "注重抗老提亮的成熟肌肤用户",
    extraDims: { "成分安全": "无酒精无香精，敏感肌慎用（含发酵成分）" },
    photoScore: "⭐⭐⭐⭐", photoTips: "持续使用4周后肤色明显提亮，毛孔细腻，素颜玻璃肌效果显著",
    tags: ["抗老神器", "贵妇护肤", "回购率超高"],
    summary: "用过才知道为什么大家一直回购！Pitera 精华真的会让皮肤发光，素颜也有玻璃肌效果，就是钱包有点疼。",
  },
  "兰蔻小黑瓶": {
    score: 4.6, reviews: "19万条评价", category: "护肤精华", price: "¥880/30ml",
    valueScore: "偏低", highlightLabel: "核心成分",
    highlights: ["益生菌发酵精华修护屏障", "质地轻薄吸收快", "抗老提拉效果明显"],
    redFlags: ["30ml容量偏小不够用", "部分人反馈效果不稳定", "价格偏高"],
    targetAudience: "25岁以上注重抗老修护的女性",
    extraDims: { "成分安全": "含少量酒精，极敏感肌建议先测试" },
    photoScore: "⭐⭐⭐⭐", photoTips: "坚持使用3周后皮肤紧致感提升，法令纹淡化明显",
    tags: ["修护精华", "抗老必备", "换季必入"],
    summary: "换季皮肤敏感救星！益生菌成分修护屏障效果真实，质地轻薄不油腻，配合面霜使用效果更佳！",
  },
  "完美日记小细跟口红": {
    score: 4.4, reviews: "31万条评价", category: "彩妆口红", price: "¥69",
    valueScore: "极高", highlightLabel: "核心功能",
    highlights: ["显色度高遮盖力强", "质地滋润不干唇", "色号丰富适合多肤色"],
    redFlags: ["持色时间一般约4小时", "部分色号偏色需试色", "包装略显廉价"],
    targetAudience: "学生党、彩妆入门者、追求性价比的用户",
    extraDims: { "成分安全": "通过欧盟安全认证，孕期慎用（含颜料）" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "涂上后肤色提亮明显，拍照出片率极高，显白色号是绝绝子",
    tags: ["国货之光", "学生党必入", "性价比口红"],
    summary: "国货口红天花板！69块钱的质感真的超出预期，显色持久，色号选对了真的超显白，强推给学生党！",
  },
  "西湖": {
    score: 4.9, reviews: "68万条评价", category: "自然景区", price: "免费",
    valueScore: "极高", highlightLabel: "必玩项目",
    highlights: ["断桥残雪冬季绝美", "苏堤春晓骑行推荐", "雷峰夕照夕阳打卡"],
    redFlags: ["节假日人山人海", "周边停车费用高", "商业化程度较高"],
    targetAudience: "亲子家庭、情侣出行、文化历史爱好者",
    extraDims: { "最佳季节": "春季赏花、夏季荷花、秋季桂花、冬季断桥雪景各有特色" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "清晨薄雾时分拍摄，断桥倒影构图绝美，避开人流出片更佳",
    tags: ["免费景区", "人间仙境", "来杭必打卡"],
    summary: "西湖真的是人间仙境！四季各有美景，断桥日出看一次就忘不了，而且完全免费，杭州必打卡！",
  },
  "迪士尼乐园（上海）": {
    score: 4.8, reviews: "45万条评价", category: "主题乐园", price: "¥475起/人",
    valueScore: "一般", highlightLabel: "必玩项目",
    highlights: ["创极速光轮刺激感拉满", "宝藏湾加勒比海盗沉浸感强", "夜间烟火秀震撼"],
    redFlags: ["节假日排队3-5小时", "园内餐饮价格偏高", "建议购买尊享卡减少等待"],
    targetAudience: "亲子家庭、迪士尼粉丝、情侣约会",
    extraDims: { "最佳季节": "工作日人少体验最佳，避开五一国庆长假" },
    photoScore: "⭐⭐⭐⭐⭐", photoTips: "奇幻童话城堡日落时分拍摄光线绝美，米奇气球是必备道具",
    tags: ["梦幻乐园", "亲子首选", "一生必去"],
    summary: "圆梦之旅！创极速光轮刺激到尖叫，夜间烟火秀美哭了，就是人多需要做好攻略，强烈建议工作日去！",
  },
}

const PHOTO_SCORE_MAP = {
  "⭐⭐⭐⭐⭐": { label: "S级", color: "text-amber-500" },
  "⭐⭐⭐⭐":   { label: "A级", color: "text-orange-400" },
  "⭐⭐⭐":     { label: "B级", color: "text-gray-400" },
}

const VALUE_COLOR = {
  '极高': 'text-emerald-600 bg-emerald-50',
  '较高': 'text-sky-600 bg-sky-50',
  '一般': 'text-gray-500 bg-gray-100',
  '偏低': 'text-orange-500 bg-orange-50',
}

const VISUAL_DIM = {
  '餐饮': { label: '出片', icon: '📸' },
  '住宿': { label: '出片', icon: '📸' },
  '出行': { label: '出片', icon: '📸' },
  '数码': { label: '拍照', icon: '📷' },
  '游戏': { label: '画面', icon: '🎮' },
  '美妆': { label: '显效', icon: '✨' },
  '时尚': { label: '颜值', icon: '💎' },
  '知识': { label: '颜值', icon: '💎' },
  '其他': { label: '颜值', icon: '💎' },
}

// 移到组件外，避免每次渲染重建
function superCategory(cat = '') {
  if (!cat) return '其他'
  if (/餐|菜|火锅|烧烤|咖啡|奶茶|茶饮|小吃|甜品|面|饭|料理|寿司|披萨|汉堡/.test(cat)) return '餐饮'
  if (/酒店|民宿|客栈|旅馆|度假/.test(cat)) return '住宿'
  if (/景区|景点|公园|博物馆|古镇|海岛|山|乐园/.test(cat)) return '出行'
  if (/游戏|手游|主机|电竞|MOBA|RPG|FPS|ACT|AVG/.test(cat)) return '游戏'
  if (/智能手机|手机$|电脑|耳机|相机|数码|家电|智能设备|平板|笔记本|iPad|Mac|键盘|显示器|路由|充电|摄像|音箱|投影|打印|存储|硬盘|内存|芯片|处理器/.test(cat)) return '数码'
  if (/护肤|彩妆|香水|美妆|面膜|精华|防晒|口红/.test(cat)) return '美妆'
  if (/服装|鞋|包|配饰|穿搭/.test(cat)) return '时尚'
  if (/书|课程|教育|学习/.test(cat)) return '知识'
  return '其他'
}

// 从名称猜测 category，让 superCategory 能正确归类
function guessCategoryFromName(name) {
  if (/MacBook|iPad|iPhone|AirPods|Mac\s|iMac/.test(name)) return '苹果数码'
  if (/小米|华为|OPPO|vivo|三星|一加|荣耀|Pixel/.test(name)) return '安卓手机'
  if (/Switch|PS5|Xbox|Steam Deck/.test(name)) return '主机游戏'
  if (/耳机|音箱|投影|显示器|键盘|鼠标|路由/.test(name)) return '数码配件'
  if (/酒店|民宿|客栈/.test(name)) return '酒店住宿'
  if (/咖啡|奶茶|茶饮|餐厅|火锅|烧烤|麦当劳|肯德基|必胜客|汉堡王|星巴克|瑞幸|喜茶|奈雪|蜜雪|海底捞|外婆家|小南国|西贝|外卖|快餐|寿司|拉面|烤肉/.test(name)) return '餐饮'
  if (/景区|景点|公园|博物馆|乐园/.test(name)) return '旅游景点'
  if (/游戏|手游/.test(name)) return '手机游戏'
  if (/精华|面霜|口红|粉底|气垫|防晒/.test(name)) return '美妆护肤'
  return '综合品类'
}

// 根据目标关键词和已有字段估算 goalScore（1-5）
function estimateGoalScore(data, goal) {
  if (!goal) return data
  const g = goal
  let score = 3 // 默认中等

  // 性价比相关目标
  if (/性价比|便宜|省钱|划算/.test(g)) {
    const map = { '极高': 5, '较高': 4, '一般': 3, '偏低': 1 }
    score = map[data.valueScore] ?? 3
  }
  // 口味/好吃相关
  else if (/好吃|口味|味道|美食/.test(g)) {
    score = Math.round((data.score - 4) * 5 + 3) // score 越高越好
  }
  // 出片/颜值相关
  else if (/出片|拍照|颜值|好看|打卡/.test(g)) {
    const map = { '⭐⭐⭐⭐⭐': 5, '⭐⭐⭐⭐': 4, '⭐⭐⭐': 2 }
    score = map[data.photoScore] ?? 3
  }
  // 适合约会/氛围相关
  else if (/约会|氛围|情侣|浪漫/.test(g)) {
    score = data.targetAudience?.includes('情侣') ? 5
      : data.targetAudience?.includes('商务') ? 2 : 3
  }
  // 工作/职场相关
  else if (/工作|氛围|发展|晋升|薪资|福利/.test(g)) {
    score = Math.round(data.score * 1.0) // 直接用综合评分映射
  }
  // 续航/电池
  else if (/续航|电池/.test(g)) {
    const val = data.extraDims?.续航 || ''
    score = /长|持久|强|优秀|两天/.test(val) ? 5 : /一天半/.test(val) ? 4 : /一天/.test(val) ? 3 : 3
  }

  score = Math.max(1, Math.min(5, score))
  return {
    ...data,
    goalScore: score,
    goalMatch: data.goalMatch || null,
  }
}

function getMockData(name) {
  if (MOCK_DB[name]) return MOCK_DB[name]
  const category = guessCategoryFromName(name)
  return {
    score: 4.5,
    reviews: "1.2万条评价",
    category, price: "¥—",
    valueScore: "较高", highlightLabel: "核心亮点",
    highlights: ["核心亮点一", "用户最爱功能", "口碑好评项"],
    redFlags: ["高峰期需等待", "建议提前了解", "个人体验因人而异"],
    targetAudience: "大众用户均适合",
    extraDims: {},
    photoScore: "⭐⭐⭐⭐", photoTips: "选择光线充足的角度，效果更佳",
    tags: ["口碑好评", "值得一试", "回头率高"],
    summary: `${name}在小红书上口碑不错，用户反馈整体正面，值得亲身体验一下！`,
  }
}

// ── 模拟用户行为数据 ──────────────────────────────────────────
const MOCK_USER = {
  name: "小红",
  avatar: "🐰",
  favorites: [
    { name: "iPhone 16 Pro",  category: "智能手机", addedAt: "3天前" },
    { name: "小米15 Pro",     category: "智能手机", addedAt: "3天前" },
    { name: "AirPods Pro 2",  category: "无线耳机", addedAt: "1周前" },
    { name: "SK-II 神仙水",   category: "护肤精华", addedAt: "2周前" },
    { name: "兰蔻小黑瓶",     category: "护肤精华", addedAt: "2周前" },
    { name: "西湖",           category: "自然景区", addedAt: "1个月前" },
  ],
  cart: [
    { name: "iPhone 16 Pro", price: "¥7999",   category: "智能手机" },
    { name: "小米15 Pro",    price: "¥5299",   category: "智能手机" },
    { name: "亚朵酒店",      price: "¥450/晚", category: "中端酒店" },
    { name: "汉庭酒店",      price: "¥199/晚", category: "经济型酒店" },
  ],
  history: [
    { name: "原神",         category: "手机游戏",   viewedAt: "今天" },
    { name: "王者荣耀",     category: "手机MOBA",   viewedAt: "今天" },
    { name: "黑神话：悟空", category: "主机游戏",   viewedAt: "昨天" },
    { name: "喜茶",         category: "新式茶饮",   viewedAt: "2天前" },
    { name: "瑞幸咖啡",     category: "咖啡",       viewedAt: "2天前" },
    { name: "星巴克",       category: "咖啡",       viewedAt: "3天前" },
  ],
}

const URGENCY_CONFIG = {
  high:   { color: 'bg-red-500',    label: '购物车',   dot: '🔴' },
  medium: { color: 'bg-amber-400',  label: '收藏夹',   dot: '🟡' },
  low:    { color: 'bg-gray-300',   label: '浏览记录', dot: '🟢' },
}

function detectDecisionGroups(user) {
  // 合并三个来源，优先级：购物车 > 收藏 > 浏览
  const allItems = [
    ...user.cart.map(i => ({ ...i, source: 'cart', urgency: 'high' })),
    ...user.favorites.map(i => ({ ...i, source: 'favorites', urgency: 'medium' })),
    ...user.history.map(i => ({ ...i, source: 'history', urgency: 'low' })),
  ]

  // 按 superCategory 分组，去重
  const groups = {}
  for (const item of allItems) {
    const sc = superCategory(item.category)
    if (!groups[sc]) groups[sc] = { items: [], urgency: item.urgency, source: item.source }
    // 去重：同名只保留优先级最高的
    if (!groups[sc].items.find(x => x.name === item.name)) {
      groups[sc].items.push(item)
    }
    // 更新组的最高优先级
    const rank = { high: 2, medium: 1, low: 0 }
    if (rank[item.urgency] > rank[groups[sc].urgency]) {
      groups[sc].urgency = item.urgency
      groups[sc].source = item.source
    }
  }

  // 只保留 ≥2 个条目的组，生成决策意图
  const INTENT_MAP = {
    '数码': '数码产品选哪款？',
    '住宿': '住哪里更合适？',
    '美妆': '护肤品怎么选？',
    '游戏': '玩哪款游戏？',
    '餐饮': '吃喝去哪儿？',
    '出行': '去哪里玩？',
    '时尚': '穿搭怎么选？',
    '其他': '该选哪个？',
  }

  return Object.entries(groups)
    .filter(([, g]) => g.items.length >= 2)
    .map(([sc, g]) => ({
      intent: INTENT_MAP[sc] || `${sc}怎么选？`,
      superCat: sc,
      items: g.items.map(i => i.name),
      urgency: g.urgency,
      source: URGENCY_CONFIG[g.urgency]?.label || '浏览记录',
    }))
    .sort((a, b) => {
      const rank = { high: 2, medium: 1, low: 0 }
      return rank[b.urgency] - rank[a.urgency]
    })
}

function ShimmerCard() {
  return (
    <div className="bg-white rounded-2xl p-4 space-y-2.5">
      <div className="shimmer h-4 w-1/3" />
      <div className="shimmer h-3.5 w-full" />
      <div className="shimmer h-3.5 w-4/5" />
      <div className="shimmer h-3.5 w-3/5" />
    </div>
  )
}

function Spinner({ className = "w-4 h-4" }) {
  return (
    <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

function TableRow({ label, icon, items, renderCell }) {
  return (
    <div className="flex border-b border-gray-100 last:border-0">
      <div className="sticky left-0 z-10 bg-white flex items-center gap-1.5 px-3 py-3.5 min-w-[96px] w-[96px] border-r border-gray-100 flex-shrink-0">
        <span className="text-xs leading-none">{icon}</span>
        <span className="text-xs text-gray-400 font-medium leading-tight">{label}</span>
      </div>
      {items.map((item, i) => (
        <div key={i} className="flex-shrink-0 w-[152px] px-3 py-3.5 border-r border-gray-100 last:border-0">
          {renderCell(item, i)}
        </div>
      ))}
    </div>
  )
}

const DECISION_GROUPS = detectDecisionGroups(MOCK_USER)

export default function App() {
  const [mode, setMode] = useState('smart')
  const [dataTab, setDataTab] = useState('cart')
  const [inputs, setInputs] = useState(["", ""])
  const [focusedIdx, setFocusedIdx] = useState(0)
  const [expandedCat, setExpandedCat] = useState(null)
  const [goal, setGoal] = useState("")
  const [expandedGoalCat, setExpandedGoalCat] = useState(null)
  const [manualStep, setManualStep] = useState(1) // 1=选对比项 2=选目标
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState("")
  const [result, setResult] = useState(null)
  const [marked, setMarked] = useState(false)
  const [showBubble, setShowBubble] = useState(false)

  const addInput = () => {
    if (inputs.length < 6) setInputs(prev => [...prev, ""])
  }
  const removeInput = () => {
    if (inputs.length > 2) setInputs(prev => prev.slice(0, -1))
  }
  const updateInput = (i, val) => {
    setInputs(prev => { const next = [...prev]; next[i] = val; return next })
  }
  const handleReset = () => {
    setResult(null)
    setMarked(false)
    setShowBubble(false)
    setManualStep(1)
    setGoal("")
    setExpandedGoalCat(null)
  }
  const switchMode = (m) => {
    setMode(m)
    setLoading(false)
    setResult(null)
    setMarked(false)
    setShowBubble(false)
    setManualStep(1)
    setGoal("")
    setExpandedGoalCat(null)
  }
  const handleCompare = async (overrideNames) => {
    const names = Array.isArray(overrideNames)
      ? overrideNames
      : inputs.map((v, i) => v.trim() || DEFAULTS[i] || `选项${i + 1}`)
    setLoading(true)
    setResult(null)
    setMarked(false)
    setShowBubble(false)

    const currentGoal = goal.trim()
    const load = async (name) => {
      try { return await fetchPlaceData(name, currentGoal) }
      catch { return estimateGoalScore(getMockData(name), currentGoal) }
    }

    const items = []
    for (const name of names) {
      setLoadingMsg(`正在检索「${name}」的笔记...`)
      items.push({ name, data: await load(name) })
    }
    setLoadingMsg(currentGoal ? `正在围绕「${currentGoal}」生成分析...` : "AI 正在生成对比分析...")
    await new Promise(r => setTimeout(r, 300))
    setLoading(false)
    setResult({ items, goal: currentGoal })
    setTimeout(() => setShowBubble(true), 800)
  }

  const handleSmartCompare = (group) => {
    const items = group.items.slice(0, 6)
    setInputs(items)
    handleCompare(items)
  }

  const resultItems = result?.items ?? []
  const resultGoal  = result?.goal ?? ""

  // 综合排名：始终按 score
  const ranked = resultItems.length
    ? [...resultItems].sort((a, b) => b.data.score - a.data.score)
    : []

  // 目标匹配排名：有目标时，用 goalScore 排（可能来自 API 或 fallback 估算）
  const goalRanked = resultGoal && resultItems.length > 0
    ? [...resultItems].sort((a, b) => (b.data.goalScore ?? 3) - (a.data.goalScore ?? 3))
    : []

  const isCrossCat = resultItems.length
    ? new Set(resultItems.map(item => superCategory(item.data.category))).size > 1
    : false

  const allExtraDimKeys = resultItems.length
    ? [...new Set(resultItems.flatMap(item => Object.keys(item.data.extraDims || {})))]
    : []

  const highlightRowLabel = resultItems.length
    ? (isCrossCat ? '亮点' : (resultItems[0]?.data.highlightLabel || '亮点'))
    : '亮点'

  const visualRowLabel = resultItems.length
    ? (isCrossCat ? '视觉' : (VISUAL_DIM[superCategory(resultItems[0]?.data.category)]?.label || '出片'))
    : '出片'
  const visualRowIcon = resultItems.length
    ? (isCrossCat ? '🖼️' : (VISUAL_DIM[superCategory(resultItems[0]?.data.category)]?.icon || '📸'))
    : '📸'

  return (
    <div className="min-h-screen bg-[#f2f2f7]">
      <header className="bg-white/90 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 pt-3 pb-0">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[#ff2442] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <div>
                <h1 className="text-sm font-bold text-gray-900 leading-snug tracking-tight">RED-Decision</h1>
                <p className="text-xs text-gray-400 leading-snug">基于你的收藏与浏览，AI 帮你做决策</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {result?.items && !loading && (
                <button onClick={handleReset} className="text-xs text-gray-400 hover:text-[#ff2442] transition-colors px-2.5 py-1.5 rounded-lg hover:bg-red-50 font-medium">
                  重新对比
                </button>
              )}
              <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-xs text-gray-500 font-medium">AI 就绪</span>
              </div>
            </div>
          </div>
          {/* Tab 切换 */}
          <div className="flex gap-1 border-t border-gray-100">
            {[
              { key: 'smart',  label: '⭐ 智能分析' },
              { key: 'manual', label: '✏️ 手动对比' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => switchMode(tab.key)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                  mode === tab.key
                    ? 'border-[#ff2442] text-[#ff2442]'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* ── 智能模式 ── */}
        {mode === 'smart' && !result?.items && !loading && (
          <div className="space-y-3 fade-in-up">
            {/* 用户数据面板 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{MOCK_USER.avatar}</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{MOCK_USER.name} 的数据</p>
                    <p className="text-xs text-gray-400">
                      购物车 {MOCK_USER.cart.length} · 收藏 {MOCK_USER.favorites.length} · 浏览 {MOCK_USER.history.length}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">模拟数据</span>
              </div>
              {/* 数据 tab */}
              <div className="flex border-t border-b border-gray-100">
                {[
                  { key: 'cart',      label: '🛒 购物车',   count: MOCK_USER.cart.length },
                  { key: 'favorites', label: '❤️ 收藏夹',   count: MOCK_USER.favorites.length },
                  { key: 'history',   label: '👀 浏览',     count: MOCK_USER.history.length },
                ].map(t => (
                  <button
                    key={t.key}
                    onClick={() => setDataTab(t.key)}
                    className={`flex-1 py-2.5 text-xs font-medium transition-all ${
                      dataTab === t.key
                        ? 'text-[#ff2442] bg-red-50'
                        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {t.label}
                    <span className={`ml-1 text-xs ${dataTab === t.key ? 'text-[#ff2442]' : 'text-gray-300'}`}>{t.count}</span>
                  </button>
                ))}
              </div>
              {/* 数据列表 */}
              <div className="divide-y divide-gray-100">
                {(dataTab === 'cart' ? MOCK_USER.cart :
                  dataTab === 'favorites' ? MOCK_USER.favorites : MOCK_USER.history
                ).map((item, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs text-gray-300 w-4 flex-shrink-0">{i + 1}</span>
                      <span className="text-sm text-gray-800 truncate">{item.name}</span>
                      <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded flex-shrink-0">{item.category}</span>
                    </div>
                    <span className="text-xs font-medium text-gray-500 flex-shrink-0 ml-2">
                      {'price' in item ? item.price : item.addedAt || item.viewedAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI 决策推荐组 */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                <div className="w-5 h-5 bg-[#ff2442] rounded-md flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-[9px] font-bold">AI</span>
                </div>
                <p className="text-sm font-semibold text-gray-800">
                  识别到 <span className="text-[#ff2442]">{DECISION_GROUPS.length}</span> 组待决策
                </p>
                <span className="ml-auto text-xs text-gray-400">基于行为数据</span>
              </div>
              <div className="divide-y divide-gray-100">
                {DECISION_GROUPS.map((group, i) => {
                  const cfg = URGENCY_CONFIG[group.urgency]
                  return (
                    <div key={i} className="px-4 py-3 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="text-xs">{cfg.dot}</span>
                          <span className="text-sm font-semibold text-gray-800">{group.intent}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium text-white ${cfg.color}`}>
                            {cfg.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {group.items.map((name, j) => (
                            <span key={j} className="flex items-center gap-1 text-xs bg-gray-50 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
                              <span className={`w-3 h-3 ${LABEL_COLORS[j % LABEL_COLORS.length].bg} rounded-full inline-flex items-center justify-center flex-shrink-0`}>
                                <span className={`${LABEL_COLORS[j % LABEL_COLORS.length].text} text-[7px] font-bold`}>{LABELS[j]}</span>
                              </span>
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={() => handleSmartCompare(group)}
                        className="flex-shrink-0 px-3 py-2 bg-[#ff2442] text-white text-xs font-semibold rounded-xl hover:bg-[#e01e3a] active:scale-95 transition-all"
                      >
                        对比
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── 手动模式 ── */}
        {mode === 'manual' && !result?.items && (
        <div className="bg-white rounded-2xl shadow-sm fade-in-up overflow-hidden">

          {/* Step 指示器 */}
          <div className="px-4 pt-3 pb-2 flex items-center gap-3">
            {[{ n: 1, label: '选对比项' }, { n: 2, label: '锚定目标' }].map(s => (
              <div key={s.n} className="flex items-center gap-1.5">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  manualStep === s.n ? 'bg-[#ff2442] text-white' : manualStep > s.n ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                }`}>
                  {manualStep > s.n ? '✓' : s.n}
                </div>
                <span className={`text-xs font-medium ${manualStep === s.n ? 'text-gray-800' : 'text-gray-400'}`}>{s.label}</span>
                {s.n < 2 && <span className="text-gray-200 mx-1">→</span>}
              </div>
            ))}
          </div>

          {/* Step 1：选对比项 */}
          {manualStep === 1 && (
            <>
              <div className="px-4 pb-2 space-y-2">
                {inputs.map((val, i) => (
                  <div key={i} className="relative">
                    <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${LABEL_COLORS[i].bg} rounded-full flex items-center justify-center flex-shrink-0 ${focusedIdx === i ? 'ring-2 ring-offset-1 ring-[#ff2442]/30' : ''}`}>
                      <span className={`${LABEL_COLORS[i].text} text-xs font-bold`}>{LABELS[i]}</span>
                    </div>
                    <input
                      type="text"
                      value={val}
                      onChange={e => updateInput(i, e.target.value)}
                      onFocus={() => setFocusedIdx(i)}
                      placeholder={DEFAULTS[i] || `选项${i + 1}`}
                      className="w-full pl-10 pr-3 py-2.5 bg-gray-50 rounded-xl text-sm text-gray-800 placeholder-gray-300 outline-none focus:ring-2 focus:ring-[#ff2442]/20 focus:bg-white transition-all"
                    />
                  </div>
                ))}
              </div>

              {/* 品类快捷标签 */}
              <div className="px-4 pb-3">
                <div className="flex gap-1.5 flex-wrap">
                  {CATEGORY_PRESETS.map((cat) => (
                    <button
                      key={cat.label}
                      onClick={() => setExpandedCat(expandedCat === cat.label ? null : cat.label)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                        expandedCat === cat.label
                          ? 'bg-[#ff2442] text-white border-[#ff2442]'
                          : 'bg-white text-gray-500 border-gray-200 hover:border-[#ff2442] hover:text-[#ff2442]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                {expandedCat && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-xl fade-in-up">
                    <p className="text-xs text-gray-400 mb-2">
                      填入 <span className={`font-semibold px-1.5 py-0.5 rounded-md ${LABEL_COLORS[focusedIdx].bg} ${LABEL_COLORS[focusedIdx].text}`}>{LABELS[focusedIdx]}</span>
                    </p>
                    <div className="flex gap-1.5 flex-wrap">
                      {CATEGORY_PRESETS.find(c => c.label === expandedCat)?.items.map(item => (
                        <button
                          key={item}
                          onClick={() => { updateInput(focusedIdx, item); setExpandedCat(null) }}
                          className="text-xs px-2.5 py-1 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-[#ff2442] hover:text-white hover:border-[#ff2442] transition-all"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="px-4 pb-4 space-y-2">
                <div className="flex gap-2">
                  {inputs.length > 2 && (
                    <button onClick={removeInput} className="flex-1 py-2 rounded-xl text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all">
                      − 减少
                    </button>
                  )}
                  {inputs.length < 6 && (
                    <button onClick={addInput} className="flex-1 py-2 rounded-xl text-xs font-medium text-[#ff2442] bg-red-50 hover:bg-red-100 active:scale-95 transition-all">
                      + 添加对比项
                    </button>
                  )}
                </div>
                <button
                  onClick={() => { setExpandedCat(null); setManualStep(2) }}
                  className="w-full py-3 bg-[#ff2442] text-white font-semibold rounded-xl text-sm active:scale-95 transition-all hover:bg-[#e01e3a]"
                >
                  下一步：锚定决策目标 →
                </button>
              </div>
            </>
          )}

          {/* Step 2：锚定决策目标 */}
          {manualStep === 2 && (
            <div className="px-4 pb-4 fade-in-up">
              {/* 已选对比项预览 */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {inputs.map((v, i) => {
                  const name = v.trim() || DEFAULTS[i] || `选项${i+1}`
                  return (
                    <span key={i} className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">
                      <span className={`w-3.5 h-3.5 ${LABEL_COLORS[i].bg} rounded-full inline-flex items-center justify-center flex-shrink-0`}>
                        <span className={`${LABEL_COLORS[i].text} text-[8px] font-bold`}>{LABELS[i]}</span>
                      </span>
                      {name}
                    </span>
                  )
                })}
                <button onClick={() => setManualStep(1)} className="text-xs text-gray-400 hover:text-[#ff2442] px-1">修改</button>
              </div>

              <p className="text-sm font-semibold text-gray-800 mb-1">🎯 你最想比较什么？</p>
              <p className="text-xs text-gray-400 mb-3">设定目标后 AI 会重点围绕它给出结论，也可跳过</p>

              <input
                type="text"
                value={goal}
                onChange={e => setGoal(e.target.value)}
                placeholder="例：哪个工作氛围更好、哪个性价比更高…"
                className="w-full px-3 py-2.5 bg-gray-50 rounded-xl text-sm text-gray-800 placeholder-gray-300 outline-none focus:ring-2 focus:ring-[#ff2442]/20 focus:bg-white transition-all mb-3"
              />

              {/* 快捷目标领域 */}
              <div className="flex gap-1.5 flex-wrap mb-2">
                {GOAL_PRESETS.map(cat => (
                  <button
                    key={cat.label}
                    onClick={() => setExpandedGoalCat(expandedGoalCat === cat.label ? null : cat.label)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                      expandedGoalCat === cat.label
                        ? 'bg-[#ff2442] text-white border-[#ff2442]'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-[#ff2442] hover:text-[#ff2442]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {expandedGoalCat && (
                <div className="flex gap-1.5 flex-wrap mb-3 fade-in-up">
                  {GOAL_PRESETS.find(c => c.label === expandedGoalCat)?.goals.map(g => (
                    <button
                      key={g}
                      onClick={() => { setGoal(g); setExpandedGoalCat(null) }}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                        goal === g
                          ? 'bg-[#ff2442] text-white border-[#ff2442]'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-[#ff2442] hover:text-white hover:border-[#ff2442]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => { setGoal(""); handleCompare() }}
                  className="flex-1 py-3 rounded-xl text-sm font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all"
                >
                  跳过，直接对比
                </button>
                <button
                  onClick={() => handleCompare()}
                  disabled={loading}
                  className="flex-1 py-3 bg-[#ff2442] text-white font-semibold rounded-xl text-sm active:scale-95 transition-all disabled:opacity-50 hover:bg-[#e01e3a]"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2"><Spinner />{loadingMsg}</span>
                  ) : goal ? '开始对比 →' : '开始对比 →'}
                </button>
              </div>
            </div>
          )}
        </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-3 fade-in-up">
            <div className="bg-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
              <Spinner className="w-3.5 h-3.5 text-[#ff2442] flex-shrink-0" />
              <p className="text-sm text-gray-500">{loadingMsg}</p>
            </div>
            <ShimmerCard />
            <ShimmerCard />
          </div>
        )}

        {/* Comparison Result */}
        {result?.items && !loading && (
          <div className="space-y-4 fade-in-up">

            {/* 决策目标 tag */}
            {resultGoal && (
              <div className="flex items-center gap-2 px-1">
                <span className="text-sm">🎯</span>
                <span className="text-sm text-gray-500">决策目标：</span>
                <span className="text-sm font-semibold text-[#ff2442] bg-red-50 px-2.5 py-1 rounded-lg">{resultGoal}</span>
              </div>
            )}

            {/* 跨类提示 */}
            {isCrossCat && (
              <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 flex items-start gap-3">
                <span className="text-base flex-shrink-0 mt-0.5">🤔</span>
                <div>
                  <p className="text-sm font-semibold text-amber-700">跨类目对比，仅供参考</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {resultItems.map((item, i) => (
                      <span key={i} className="flex items-center gap-1 text-xs bg-white border border-amber-200 text-amber-600 px-2 py-1 rounded-lg">
                        <span className={`w-3.5 h-3.5 ${LABEL_COLORS[i].bg} rounded-full inline-flex items-center justify-center flex-shrink-0`}>
                          <span className={`${LABEL_COLORS[i].text} text-[8px] font-bold`}>{LABELS[i]}</span>
                        </span>
                        {item.name} · {superCategory(item.data.category)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 对比表 */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden pop-in">
              <div className="overflow-x-auto">
                {/* 表头 */}
                <div className="flex border-b border-gray-200 bg-gray-50">
                  <div className="sticky left-0 z-20 bg-gray-50 flex items-center px-3 py-3 min-w-[96px] w-[96px] border-r border-gray-200 flex-shrink-0">
                    <span className="text-xs text-gray-400 font-medium">维度</span>
                  </div>
                  {resultItems.map((item, i) => (
                    <div key={i} className="flex-shrink-0 w-[152px] px-3 py-2.5 border-r border-gray-100 last:border-0">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-4 h-4 ${LABEL_COLORS[i].bg} rounded-full flex items-center justify-center flex-shrink-0`}>
                          <span className={`${LABEL_COLORS[i].text} text-[9px] font-bold`}>{LABELS[i]}</span>
                        </div>
                        <span className="text-xs font-semibold text-gray-800 truncate">{item.name}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 ml-5 truncate">{item.data.category}</p>
                    </div>
                  ))}
                </div>

                {/* 评分 */}
                <TableRow label="评分" icon="⭐" items={resultItems} renderCell={(item) => (
                  <div>
                    <span className="text-[#ff2442] font-bold text-base">{item.data.score}</span>
                    <div className="flex mt-0.5">
                      {[1,2,3,4,5].map(s => (
                        <svg key={s} className={`w-2.5 h-2.5 ${s <= Math.round(item.data.score) ? 'text-[#ff2442]' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-gray-400">{item.data.reviews}</span>
                  </div>
                )} />

                {/* 价格 */}
                <TableRow label="价格" icon="💰" items={resultItems} renderCell={(item) => (
                  <span className="text-sm font-semibold text-gray-800">{item.data.price}</span>
                )} />

                {/* 性价比 */}
                <TableRow label="性价比" icon="📊" items={resultItems} renderCell={(item) => {
                  const vs = item.data.valueScore || '一般'
                  return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${VALUE_COLOR[vs] || VALUE_COLOR['一般']}`}>{vs}</span>
                }} />

                {/* 亮点 — 标题跨类时用"亮点"，单元格内跨类时显示该项自己的 highlightLabel */}
                <TableRow label={highlightRowLabel} icon="🔥" items={resultItems} renderCell={(item) => (
                  <div className="space-y-1">
                    {isCrossCat && (
                      <p className="text-[10px] text-gray-400 mb-1">{item.data.highlightLabel}</p>
                    )}
                    {(item.data.highlights || []).map((h, j) => (
                      <div key={j} className="flex items-start gap-1">
                        <span className="text-[#ff2442] text-[10px] mt-0.5 flex-shrink-0">✓</span>
                        <span className="text-xs text-gray-700 leading-snug">{h}</span>
                      </div>
                    ))}
                  </div>
                )} />

                {/* 品类专属额外维度 — 收集所有项的 key，跨类时各项可能 key 不同 */}
                {allExtraDimKeys.map(dimKey => (
                  <TableRow key={dimKey} label={dimKey} icon="📌" items={resultItems} renderCell={(item) => (
                    <span className="text-xs text-gray-500 leading-snug">
                      {item.data.extraDims?.[dimKey] || (
                        // 跨类时该项没有这个 key，显示该项自己的 extraDims 第一条
                        Object.values(item.data.extraDims || {})[0] || '—'
                      )}
                    </span>
                  )} />
                ))}

                {/* 避坑 */}
                <TableRow label="避坑" icon="⚠️" items={resultItems} renderCell={(item) => (
                  <div className="space-y-1">
                    {item.data.redFlags.map((f, j) => (
                      <div key={j} className="flex items-start gap-1">
                        <span className="text-orange-400 text-[10px] mt-0.5 flex-shrink-0">•</span>
                        <span className="text-xs text-gray-500 leading-snug">{f}</span>
                      </div>
                    ))}
                  </div>
                )} />

                {/* 适合人群 */}
                <TableRow label="适合" icon="👥" items={resultItems} renderCell={(item) => (
                  <span className="text-xs text-gray-500 leading-snug">{item.data.targetAudience || '—'}</span>
                )} />

                {/* 视觉维度 — 跨类时单元格内显示各自维度名 */}
                <TableRow label={visualRowLabel} icon={visualRowIcon} items={resultItems} renderCell={(item) => {
                  const dim = VISUAL_DIM[superCategory(item.data.category)] || VISUAL_DIM['其他']
                  const ps = PHOTO_SCORE_MAP[item.data.photoScore] || PHOTO_SCORE_MAP["⭐⭐⭐"]
                  return (
                    <div>
                      <div className="flex items-center gap-1">
                        {isCrossCat && <span className="text-[10px]">{dim.icon}</span>}
                        <span className={`text-sm font-bold ${ps.color}`}>{ps.label}</span>
                        {isCrossCat && <span className="text-[10px] text-gray-400">{dim.label}</span>}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 leading-snug">{item.data.photoTips}</p>
                    </div>
                  )
                }} />

                {/* 目标匹配行 — 仅当有决策目标时显示 */}
                {resultGoal && (
                  <TableRow label="目标匹配" icon="🎯" items={resultItems} renderCell={(item) => (
                    <div>
                      {item.data.goalMatch ? (
                        <p className="text-xs text-gray-700 leading-snug">{item.data.goalMatch}</p>
                      ) : (
                        <p className="text-xs text-gray-400 leading-snug">参考 AI 总结</p>
                      )}
                    </div>
                  )} />
                )}

                {/* 标签 */}
                <TableRow label="标签" icon="🏷️" items={resultItems} renderCell={(item) => (
                  <div className="flex flex-wrap gap-1">
                    {item.data.tags.map((t, j) => (
                      <span key={j} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">{t}</span>
                    ))}
                  </div>
                )} />
              </div>
            </div>

            {/* AI 建议 */}
            {showBubble && (
              <div className="space-y-3 bubble-in">

                {/* 目标匹配排名 — 有目标时显示，替代综合排名 */}
                {goalRanked.length > 0 && (
                  <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                      <div className="w-5 h-5 bg-[#ff2442] rounded-md flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-[9px] font-bold">AI</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">目标匹配排名</p>
                        <p className="text-xs text-gray-400 mt-0.5">按「{resultGoal}」匹配度排序</p>
                      </div>
                    </div>
                    <div className="px-4 py-3 space-y-2.5">
                      {goalRanked.map((item, i) => {
                        const medals = ['🥇', '🥈', '🥉']
                        const origIdx = resultItems.findIndex(r => r.name === item.name)
                        const raw = item.data.goalMatch
                        const sentence = raw
                          ? (raw.includes('由于') ? raw : `由于${raw}，${item.name} 在此目标上${i === 0 ? '可能更符合你的要求' : '也值得参考'}`)
                          : `${item.name} 在此目标上${i === 0 ? '可能更符合你的要求' : '可作为备选参考'}`
                        return (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-base w-6 text-center flex-shrink-0 mt-0.5">{medals[i] || `${i+1}.`}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <div className={`w-4 h-4 ${LABEL_COLORS[origIdx].bg} rounded-full flex items-center justify-center flex-shrink-0`}>
                                  <span className={`${LABEL_COLORS[origIdx].text} text-[9px] font-bold`}>{LABELS[origIdx]}</span>
                                </div>
                                <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                                <span className="ml-auto text-xs font-bold text-[#ff2442] flex-shrink-0">{item.data.goalScore}/5</span>
                              </div>
                              <p className="text-xs text-gray-500 leading-relaxed pl-5">{sentence}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* 综合排名 — 无目标时显示 */}
                {goalRanked.length === 0 && <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                    <div className="w-5 h-5 bg-gray-700 rounded-md flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-[9px] font-bold">AI</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-800">
                      {isCrossCat ? '各类目综合评分' : '综合排名'}
                    </p>
                  </div>
                  <div className="px-4 py-3 space-y-2.5">
                    {ranked.map((item, i) => {
                      const medals = ['🥇', '🥈', '🥉']
                      const origIdx = resultItems.findIndex(r => r.name === item.name)
                      return (
                        <div key={i} className="flex items-center gap-2">
                          <span className="text-base w-6 text-center flex-shrink-0">{medals[i] || `${i+1}.`}</span>
                          <div className={`w-4 h-4 ${LABEL_COLORS[origIdx].bg} rounded-full flex items-center justify-center flex-shrink-0`}>
                            <span className={`${LABEL_COLORS[origIdx].text} text-[9px] font-bold`}>{LABELS[origIdx]}</span>
                          </div>
                          <span className="text-sm font-medium text-gray-800 flex-1 truncate">{item.name}</span>
                          {isCrossCat && (
                            <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded flex-shrink-0">
                              {superCategory(item.data.category)}
                            </span>
                          )}
                          <span className="text-gray-700 text-sm font-bold flex-shrink-0">{item.data.score}</span>
                        </div>
                      )
                    })}
                  </div>
                  <div className="px-4 pb-4 pt-1">
                    {isCrossCat ? (
                      <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-xl leading-relaxed">
                        跨类目比较仅供参考，建议在同类目内做最终决定。
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 leading-relaxed">
                        <span className="font-medium text-gray-700">{ranked[0]?.name}：</span>
                        {ranked[0]?.data.summary}
                      </p>
                    )}
                  </div>
                </div>}

              </div>
            )}

            {/* 操作按钮 */}
            <div className="pb-8">
              <div className="flex gap-2.5">
                <button
                  onClick={() => setMarked(true)}
                  disabled={marked}
                  className={`flex-1 py-3 rounded-2xl font-semibold text-sm transition-all active:scale-95 ${
                    marked
                      ? 'bg-gray-100 text-gray-400 cursor-default'
                      : 'bg-[#ff2442] text-white hover:bg-[#e01e3a] shadow-md shadow-red-100'
                  }`}
                >
                  {marked
                    ? <span className="flex items-center justify-center gap-1.5">✓ 已收藏</span>
                    : <span className="flex items-center justify-center gap-1.5">❤️ 一键收藏</span>
                  }
                </button>
                <button
                  onClick={() => {
                    const text = resultItems.map((r, i) => `${String.fromCharCode(65+i)}. ${r.name} ${r.data.score}分`).join(' vs ')
                    navigator.clipboard?.writeText(`【RED-Decision 对比结果】${text} —— 用 RED-Decision 帮你做决策！`)
                      .then(() => alert('已复制到剪贴板，快去分享吧！'))
                      .catch(() => alert('复制失败，请手动截图分享'))
                  }}
                  className="flex-1 py-3 rounded-2xl font-semibold text-sm bg-white border border-gray-200 text-gray-700 hover:border-[#ff2442] hover:text-[#ff2442] active:scale-95 transition-all"
                >
                  <span className="flex items-center justify-center gap-1.5">📤 分享结果</span>
                </button>
              </div>
              {marked && (
                <p className="text-center text-xs text-gray-400 mt-2 fade-in-up">已保存到收藏夹 ✨</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
