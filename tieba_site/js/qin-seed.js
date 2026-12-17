/* 秦梓焱 / 24001010401 / 2026-12-07 — 静态部署时的种子数据 */
window.QIN_SEED = {
  "meta": {
    "name": "贴吧兴趣社区",
    "version": "1.0",
    "updatedAt": "2026-12-07"
  },
  "users": [
    {
      "id": 1,
      "username": "admin",
      "salt": "a1b2c3d4",
      "passwordHash": "9058ca8b5620bb5eb2c88085b19830013ea2ab152245a58d9202f5c56582151f",
      "nickname": "管理员",
      "role": "admin",
      "avatar": "管",
      "bio": "负责贴吧内容与后台运营。",
      "createdAt": "2026-09-01"
    },
    {
      "id": 2,
      "username": "qinziyan",
      "salt": "q1w2e3r4",
      "passwordHash": "503a4408aad16a868ff022339882841686352c484c17e64e30f52b10d1586307",
      "nickname": "秦梓焱",
      "role": "user",
      "avatar": "秦",
      "bio": "高级网页设计I · 24001010401",
      "createdAt": "2026-10-08"
    },
    {
      "id": 3,
      "username": "testuser",
      "salt": "t9y8u7i6",
      "passwordHash": "b98cb6666535dce94785fd87810ea66d0a26a116c13355be46a9c53f282aea22",
      "nickname": "测试吧友",
      "role": "user",
      "avatar": "测",
      "bio": "喜欢摄影、旅行和数码。",
      "createdAt": "2026-10-20"
    }
  ],
  "categories": [
    {
      "id": 1,
      "name": "游戏",
      "slug": "game",
      "color": "#6c5ce7",
      "desc": "攻略、配队与版本前瞻",
      "icon": "游"
    },
    {
      "id": 2,
      "name": "摄影",
      "slug": "photo",
      "color": "#0984e3",
      "desc": "器材、后期与作品互评",
      "icon": "摄"
    },
    {
      "id": 3,
      "name": "旅行",
      "slug": "travel",
      "color": "#00b894",
      "desc": "路线、住宿与避坑指南",
      "icon": "旅"
    },
    {
      "id": 4,
      "name": "数码",
      "slug": "tech",
      "color": "#3d5afe",
      "desc": "手机、耳机与效率工具",
      "icon": "数"
    },
    {
      "id": 5,
      "name": "美食",
      "slug": "food",
      "color": "#e17055",
      "desc": "家常菜、探店与一人食",
      "icon": "食"
    },
    {
      "id": 6,
      "name": "读书",
      "slug": "book",
      "color": "#a55eea",
      "desc": "书单、摘抄与阅读方法",
      "icon": "读"
    }
  ],
  "posts": [
    {
      "id": 1,
      "title": "第一次用胶片拍城市夜景，附上全部参数和踩坑记录",
      "summary": "ISO 400、F2.8、曝光 8 秒，三脚架一定要稳；这次把测光、倒易律和冲洗店选择一次讲清。",
      "content": "上周第一次带胶片机去拍城市夜景，用的是 ISO 400 的负片，机身是 Nikon FM2，镜头 35mm F2。\n\n第一组照片按 ISO 400、F2.8、8 秒拍，暗部细节比预期好，但高光路灯有些溢出。第二组把光圈收到 F4、曝光降到 5 秒，高光收住了，暗部需要后期提亮。\n\n踩坑一：没有带快门线，按快门时机身轻微晃动，10 张里废了 2 张。踩坑二：低估了倒易律，超过 4 秒后实际曝光要加半档到一档。踩坑三：冲洗店说扫 135 负片要 2 天，最好提前问清时间。\n\n给第一次拍夜景的朋友三条建议：带快门线或使用 2 秒延时；用点测光测中间调；同一机位至少拍三组不同曝光，回家再选。",
      "categoryId": 2,
      "authorId": 2,
      "author": "林间有风",
      "avatar": "林",
      "image": "images/post-city.jpg",
      "tags": [
        "摄影",
        "城市",
        "胶片"
      ],
      "views": 1241,
      "likes": 328,
      "commentsCount": 3,
      "featured": true,
      "createdAt": "2026-11-28"
    },
    {
      "id": 2,
      "title": "整理了 12 个适合周末短途的宝藏小城，人少景美",
      "summary": "从江浙沪到川渝，交通、住宿和两日路线都整理好了，可直接抄作业。",
      "content": "这两年周末短途跑了十几个小城，挑出 12 个真正值得去的：不用请长假，高铁 2 小时内，住一晚就能玩透。\n\n江浙沪推荐松阳、临海、溧阳；川渝推荐阆中、自贡、都江堰；北方推荐正定、青州。每个地方都写了交通、住宿区域和两日路线。\n\n最推荐松阳：老屋改的民宿、山谷里的书店、清晨的云雾，适合什么都不做。临海适合吃货，晚上紫阳街一路吃过去。\n\n路线不要排太满，一天两个点就够了。把时间留给走错路和坐下来喝杯茶，这才是周末短途的意义。",
      "categoryId": 3,
      "authorId": 3,
      "author": "阿柚在路上",
      "avatar": "柚",
      "image": "images/post-travel.jpg",
      "tags": [
        "旅行",
        "周末",
        "路线"
      ],
      "views": 986,
      "likes": 241,
      "commentsCount": 2,
      "featured": true,
      "createdAt": "2026-11-26"
    },
    {
      "id": 3,
      "title": "2000 元价位耳机横评：这 3 款最值得买",
      "summary": "实测降噪、佩戴、通话和延迟，通勤党、游戏党和音质党分别怎么选。",
      "content": "把手上 6 副 2000 元价位耳机做了两周横评，最后留下 3 款。\n\n通勤首选 A：降噪深度够，地铁里能压掉八成低频，佩戴轻，缺点是人声略闷。游戏首选 B：延迟低，麦克风清楚，续航 30 小时，但降噪一般。音质首选 C：三频均衡，声场宽，适合安静环境听歌。\n\n测试方法：同一段地铁录音、同一首《加州旅馆》、同一台手机，记录降噪深度、延迟和佩戴 2 小时后的压迫感。\n\n没有一款全能。先想清楚你最常用的场景，再选。",
      "categoryId": 4,
      "authorId": 2,
      "author": "数码小队长",
      "avatar": "数",
      "image": "images/post-tech.jpg",
      "tags": [
        "数码",
        "耳机",
        "横评"
      ],
      "views": 1580,
      "likes": 412,
      "commentsCount": 2,
      "featured": true,
      "createdAt": "2026-11-24"
    },
    {
      "id": 4,
      "title": "一人食也要认真：15 分钟快手晚餐合集",
      "summary": "冰箱里常见的食材，搭配出 7 天不重样的晚餐，附采购清单。",
      "content": "一个人吃饭最容易凑合，但凑合久了会失去对生活的耐心。这份 15 分钟晚餐合集，食材都在楼下超市能买到。\n\n周一：番茄鸡蛋面，加一把青菜。周二：照烧鸡腿饭，鸡腿去骨煎 6 分钟。周三：虾仁滑蛋配米饭。周四：香菇青菜面。周五：金枪鱼饭团加味增汤。\n\n核心技巧只有三个：提前把菜洗好装盒；常备鸡蛋、番茄、青菜和冷冻虾仁；调味只用盐、生抽和一点糖。\n\n做饭不是任务，是一天里少数能完全由自己掌控的 15 分钟。",
      "categoryId": 5,
      "authorId": 3,
      "author": "小满的厨房",
      "avatar": "满",
      "image": "images/post-food.jpg",
      "tags": [
        "美食",
        "一人食",
        "快手菜"
      ],
      "views": 742,
      "likes": 198,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-22"
    },
    {
      "id": 5,
      "title": "《设计中的设计》里最值得抄下来的一句话",
      "summary": "「设计不是把东西做漂亮，而是把问题解决掉。」这本书真正改变我的三个工作习惯。",
      "content": "原研哉在《设计中的设计》里说：「设计不是把东西做漂亮，而是把问题解决掉。」这句话我抄在笔记本第一页。\n\n第一个改变：先写问题，再画界面。以前打开 Figma 就开始摆组件，现在先用一句话写清楚「谁在什么场景下要完成什么」。\n\n第二个改变：删掉不必要的装饰。留白不是空，是让信息有呼吸。\n\n第三个改变：把方案讲给别人听。如果三句话讲不清，说明还没想清楚。\n\n这本书不适合一口气读完，适合放在手边，每次做方案前翻两页。",
      "categoryId": 6,
      "authorId": 2,
      "author": "读书的秦",
      "avatar": "秦",
      "image": "images/post-book.jpg",
      "tags": [
        "读书",
        "设计",
        "摘抄"
      ],
      "views": 651,
      "likes": 176,
      "commentsCount": 2,
      "featured": false,
      "createdAt": "2026-11-20"
    },
    {
      "id": 6,
      "title": "一个关卡的节奏设计：难度曲线不是一直上升",
      "summary": "好的关卡会在中途给人喘口气，讲清「紧张—释放—再紧张」的三段式。",
      "content": "很多新手做关卡会把难度做成一条直线上升的斜线，结果玩家在第 5 分钟就累了。\n\n好的节奏是波浪：先给一个简单的教学点，再给一个小高潮，然后安排一段安全的探索或叙事，最后才是真正的挑战。\n\n以平台跳跃为例：第 1 段只教跳跃；第 2 段加一个移动平台；第 3 段让玩家在安全区看到后面的难点，形成预期；第 4 段才组合移动平台和敌人。\n\n难度不是目的，节奏才是。玩家记住的往往不是最难的那一跳，而是跳过去之后看到的那片风景。",
      "categoryId": 1,
      "authorId": 3,
      "author": "关卡手记",
      "avatar": "关",
      "image": "images/cover-game.jpg",
      "tags": [
        "游戏",
        "关卡",
        "节奏"
      ],
      "views": 588,
      "likes": 143,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-18"
    },
    {
      "id": 7,
      "title": "在山里住了一周，没有信号的日子，唯一要做的事就是等一场云海",
      "summary": "民宿、徒步路线和看云海的最佳时间，附一份不赶路的行程。",
      "content": "这次去的是浙江松阳的一个小山村，民宿在半山腰，窗外就是山谷。\n\n没有信号的第一天很不适应，总想摸手机。第二天开始习惯，早上看云，下午看书，晚上听虫鸣。\n\n看云海要早起，五点半到观景台，太阳出来前半小时最美。山路有露水，鞋要防滑。\n\n如果你也想去，建议住两晚以上。一天太赶，三天刚好把节奏慢下来。",
      "categoryId": 3,
      "authorId": 2,
      "author": "山里的风",
      "avatar": "山",
      "image": "images/cover-travel.jpg",
      "tags": [
        "旅行",
        "松阳",
        "云海"
      ],
      "views": 803,
      "likes": 221,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-16"
    },
    {
      "id": 8,
      "title": "构图的三条偷懒办法：三分法、对称、引导线",
      "summary": "先把这三招用熟，再谈风格；每组都配了失败案例。",
      "content": "构图不用一开始就追求复杂，先把三条最实用的办法用熟。\n\n三分法：把主体放在画面三分之一线上，天空和地面按 2:1 或 1:2 分配。\n\n对称：适合建筑、倒影和街道，关键是找到真正的中轴线，手机可以打开网格线辅助。\n\n引导线：用道路、栏杆、光影把视线带向主体，线条最好从画面角落进入。\n\n失败案例也放了三张：主体太居中、地平线歪、引导线断掉。先避免这些，再谈个人风格。",
      "categoryId": 2,
      "authorId": 3,
      "author": "光圈开大",
      "avatar": "光",
      "image": "images/cover-photo.jpg",
      "tags": [
        "摄影",
        "构图",
        "教程"
      ],
      "views": 1120,
      "likes": 305,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-14"
    },
    {
      "id": 9,
      "title": "把 flex 用成肌肉记忆：三句话讲清主轴与交叉轴",
      "summary": "justify-content 管主轴，align-items 管交叉轴，flex-wrap 管换行；配三个真实布局。",
      "content": "flex 最容易混淆的是主轴和交叉轴。记住三句话：flex-direction 决定主轴方向；justify-content 沿主轴分配空间；align-items 沿交叉轴对齐。\n\n导航左右分列：父级 display:flex; justify-content:space-between; align-items:center。\n\n卡片内部纵向排列：flex-direction:column；底部信息用 margin-top:auto 压到底。\n\n左图右文：图片 flex:0 0 136px，文字 flex:1 1 auto; min-width:0。\n\n最后一句：先想清楚谁是容器、谁是项目，再决定主轴，比背属性有用。",
      "categoryId": 4,
      "authorId": 2,
      "author": "秦梓焱",
      "avatar": "秦",
      "image": "images/cover-tech.jpg",
      "tags": [
        "前端",
        "flex",
        "布局"
      ],
      "views": 1340,
      "likes": 389,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-12"
    },
    {
      "id": 10,
      "title": "深夜里的一碗面，治愈加班的胃",
      "summary": "十分钟出锅的葱油拌面，配方简单到不需要记。",
      "content": "加班回家最想吃一口热的。这碗葱油拌面十分钟就能出锅。\n\n小葱切段，冷油下锅小火炸到焦黄，加两勺生抽、半勺老抽、一点糖，关火。面煮熟捞出，淋两勺葱油，拌匀。\n\n想丰富一点可以加个煎蛋，或者一把青菜。\n\n深夜的厨房不需要复杂，锅气、葱香和一口热面，就够把一天收个尾。",
      "categoryId": 5,
      "authorId": 3,
      "author": "深夜食堂",
      "avatar": "夜",
      "image": "images/cover-food.jpg",
      "tags": [
        "美食",
        "面食",
        "夜宵"
      ],
      "views": 490,
      "likes": 132,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-10"
    },
    {
      "id": 11,
      "title": "一本书读懂版式设计：从字号、行高到留白",
      "summary": "把版式拆成可执行的数字：正文 16px、行高 1.6、栏宽 65—75 字符。",
      "content": "版式不是审美玄学，很多参数可以量化。\n\n正文 16px，行高 1.6—1.8；标题与正文的对比至少 1.5 倍；一栏宽度控制在 65—75 个字符，超过就难读。\n\n留白不是浪费，是分组。元素之间距离越近，关系越强；组与组之间至少留一个行高。\n\n对齐比装饰重要。左对齐适合长文，居中对齐适合短标题，两端对齐要小心字间距。\n\n把这几条做成检查清单，每次排版过一遍，页面会稳定很多。",
      "categoryId": 6,
      "authorId": 2,
      "author": "版式练习生",
      "avatar": "版",
      "image": "images/cover-book.jpg",
      "tags": [
        "读书",
        "版式",
        "设计"
      ],
      "views": 712,
      "likes": 190,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-08"
    },
    {
      "id": 12,
      "title": "城市里被忽略的边角料空间，最后变成了篮球场",
      "summary": "高架桥下的那块空地，从堆杂物到社区球场，只用了三个月。",
      "content": "高架桥下有一块长期堆杂物的空地，附近居民一直绕着走。\n\n三个月前，社区把地面重新铺了，装了篮球架和照明，晚上六点后免费开放。现在每天都有孩子和下班的人来打球。\n\n最打动我的是边界处理：用低矮的绿植和长椅把球场和车道隔开，既不封闭，又有安全感。\n\n城市里这样的边角料空间很多，缺的不是预算，是有人愿意先迈出第一步。",
      "categoryId": 3,
      "authorId": 3,
      "author": "城市观察",
      "avatar": "城",
      "image": "images/post-city.jpg",
      "tags": [
        "城市",
        "空间",
        "社区"
      ],
      "views": 934,
      "likes": 267,
      "commentsCount": 1,
      "featured": false,
      "createdAt": "2026-11-06"
    }
  ],
  "comments": [
    {
      "id": 1,
      "postId": 1,
      "author": "光圈开大",
      "avatar": "光",
      "content": "胶片夜景的高光真的难控，下次试试降半档。",
      "createdAt": "2026-11-28 21:10"
    },
    {
      "id": 2,
      "postId": 1,
      "author": "阿柚在路上",
      "avatar": "柚",
      "content": "求冲洗店名字，最近也想拍一卷。",
      "createdAt": "2026-11-28 22:05"
    },
    {
      "id": 3,
      "postId": 1,
      "author": "数码小队长",
      "avatar": "数",
      "content": "三脚架+快门线是刚需，深有同感。",
      "createdAt": "2026-11-29 08:30"
    },
    {
      "id": 4,
      "postId": 2,
      "author": "山里的风",
      "avatar": "山",
      "content": "松阳真的适合躺平，云海要看运气。",
      "createdAt": "2026-11-26 18:20"
    },
    {
      "id": 5,
      "postId": 2,
      "author": "小满的厨房",
      "avatar": "满",
      "content": "临海紫阳街的麦虾好吃，推荐。",
      "createdAt": "2026-11-27 09:15"
    },
    {
      "id": 6,
      "postId": 3,
      "author": "前端小秦",
      "avatar": "秦",
      "content": "通勤党选 A，降噪确实重要。",
      "createdAt": "2026-11-24 20:40"
    },
    {
      "id": 7,
      "postId": 3,
      "author": "深夜食堂",
      "avatar": "夜",
      "content": "有没有 500 元价位的推荐？",
      "createdAt": "2026-11-25 11:02"
    },
    {
      "id": 8,
      "postId": 4,
      "author": "读书的秦",
      "avatar": "秦",
      "content": "采购清单太实用了，已收藏。",
      "createdAt": "2026-11-22 19:30"
    },
    {
      "id": 9,
      "postId": 5,
      "author": "版式练习生",
      "avatar": "版",
      "content": "先写问题再画界面，这条要贴在显示器上。",
      "createdAt": "2026-11-20 22:18"
    },
    {
      "id": 10,
      "postId": 5,
      "author": "城市观察",
      "avatar": "城",
      "content": "留白那段很有共鸣。",
      "createdAt": "2026-11-21 10:05"
    }
  ]
};
