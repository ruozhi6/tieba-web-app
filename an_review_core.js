/*
 * an_review_core.js —— 商业评论评价核心（前后端共用）
 * 1) mapRows     : 把 Excel 工作表二维数组映射成标准评论行
 * 2) classify    : 规则引擎逐条判定 好评 / 中评 / 差评（无大模型密钥时的兜底，也可做校验）
 * 3) scoreValue  : 给每条评论算「精选价值分」
 * 4) buildResult : 汇总成固定格式的 JSON（饼图数据、关键词、精选评论都从这里出）
 * 浏览器挂到 window.anReviewCore，Node 里 module.exports。
 */
(function (an_root, an_factory) {
    "use strict";
    if (typeof module === "object" && module.exports) {
        module.exports = an_factory();
    } else {
        an_root.anReviewCore = an_factory();
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    var AN_SCHEMA_VERSION = "1.0";
    var AN_LABEL_TEXT = { positive: "好评", neutral: "中评", negative: "差评" };
    var AN_LABEL_COLOR = { positive: "#2f8f6b", neutral: "#c69341", negative: "#c95a4c" };
    var AN_LABEL_ORDER = ["positive", "neutral", "negative"];

    /* 正向词表：尽量用 2 字以上的短语，避免「快递」里的「快」被误判 */
    var AN_POSITIVE_WORDS = [
        "满意", "很喜欢", "喜欢", "推荐", "值得", "惊喜", "精致", "舒服", "贴心", "到位",
        "好用", "不错", "很好", "真香", "回购", "划算", "性价比高", "性价比可以", "清晰", "流畅",
        "准时", "热情", "干净", "好吃", "很香", "香气", "Q弹", "稳定", "准确", "方便",
        "简单", "大气", "颜值高", "有质感", "靠谱", "放心", "很快", "速度快", "点赞", "很赞",
        "完美", "超出预期", "物超所值", "一学就会", "出片", "温馨", "细致", "专业", "省心", "耐用",
        "扎实", "果断", "高级", "惊艳", "绝了", "爱了", "舒服", "顶", "真不错", "惊喜感",
        "实打实", "货真价实", "良心", "好评"
    ];

    /* 负向词表：含否定开头的词（如「不回复」）视为独立负向，不再二次翻转 */
    var AN_NEGATIVE_WORDS = [
        "失望", "垃圾", "差评", "太差", "很差", "慢", "太贵", "坑", "忽悠", "虚假",
        "难用", "卡顿", "掉线", "断连", "进水", "破损", "划痕", "污渍", "异味", "头发",
        "漏", "化了", "退货", "退款", "扣了押金", "取消订单", "不回复", "不理", "不耐烦", "态度差",
        "恶心", "糟心", "生气", "无语", "崩溃", "麻烦", "积水", "吵", "不推荐", "别买",
        "被骗", "坑人", "涨价", "少了", "太淡", "齁甜", "不新鲜", "粗糙", "毛刺", "不准确",
        "不值", "敷衍", "投诉", "没人理", "太失望", "差劲", "僵硬", "黑屏", "坏了", "断了",
        "压手", "偏甜", "不满", "算了", "别再买", "踩雷", "翻车", "糊弄"
    ];

    /* 中性/和稀泥表达：出现时把情绪拉回中间 */
    var AN_HEDGE_WORDS = [
        "一般", "一般般", "还行", "还可以", "凑合", "中规中矩", "普通", "无感",
        "没什么特别", "马马虎虎", "不过不失", "差不多", "没啥特别"
    ];

    var AN_NEGATIONS = ["不", "没", "无", "未", "别", "勿", "非"];
    var AN_INTENSIFIERS = ["非常", "特别", "超级", "极", "真的", "十分", "太", "很", "巨", "贼"];

    /* 评价维度：评论里提到哪些方面，既用于解释理由，也用于算精选价值 */
    var AN_ASPECTS = [
        { name: "物流配送", words: ["物流", "快递", "配送", "发货", "送达", "小哥", "送到", "送货", "接单"] },
        { name: "包装", words: ["包装", "包裹", "盒子", "开箱", "袋子", "杯套", "杯子"] },
        { name: "质量做工", words: ["质量", "做工", "材质", "用料", "质感", "毛刺", "配色"] },
        { name: "价格", words: ["价格", "性价比", "贵", "便宜", "划算", "涨价", "降价", "优惠", "半价", "多少钱"] },
        { name: "客服售后", words: ["客服", "售后", "态度", "回复", "退换", "保修", "投诉", "押金", "商家"] },
        { name: "外观设计", words: ["外观", "颜值", "颜色", "设计", "好看", "表盘", "拍照", "拍出"] },
        { name: "续航充电", words: ["续航", "电量", "充电", "电池", "掉电", "耗电"] },
        { name: "功能性能", words: ["功能", "模式", "监测", "数据", "App", "app", "连接", "固件", "断连", "延迟", "亮屏", "系统"] },
        { name: "口味原料", words: ["口味", "味道", "香", "甜", "奶", "茶", "珍珠", "奶盖", "好喝", "料"] },
        { name: "环境设施", words: ["环境", "房间", "干净", "卫生", "隔音", "床", "热水", "空调", "卫生间", "停车", "露台", "院子", "山景"] },
        { name: "服务体验", words: ["服务", "贴心", "入住", "早餐", "前台", "热情", "准时", "耐心"] }
    ];

    var AN_HEADER_ALIAS = {
        reviewId: ["评论编号", "编号", "评论id", "id", "序号", "评论序号"],
        biz: ["商品/服务", "商品", "服务", "商品名称", "产品", "门店", "对象"],
        rating: ["星级评分", "星级", "评分", "分数", "打分", "评价星级"],
        content: ["评论内容", "内容", "评论", "评价内容", "留言", "正文"],
        user: ["用户昵称", "昵称", "用户", "用户名", "顾客"],
        time: ["评论时间", "时间", "日期", "发表时间", "评价时间"]
    };

    /* ---------------- 小工具 ---------------- */

    function an_clamp(an_v, an_min, an_max) {
        return Math.min(an_max, Math.max(an_min, an_v));
    }

    function an_round(an_v, an_digits) {
        var an_p = Math.pow(10, an_digits || 2);
        return Math.round(an_v * an_p) / an_p;
    }

    function an_text(an_v) {
        if (an_v === null || an_v === undefined) return "";
        return String(an_v).replace(/\u3000/g, " ").replace(/\s+/g, " ").trim();
    }

    function an_hasNegationBefore(an_str, an_index) {
        var an_from = Math.max(0, an_index - 3);
        var an_head = an_str.slice(an_from, an_index);
        for (var an_i = 0; an_i < AN_NEGATIONS.length; an_i++) {
            if (an_head.indexOf(AN_NEGATIONS[an_i]) !== -1) return true;
        }
        return false;
    }

    function an_hasIntensifierBefore(an_str, an_index) {
        var an_from = Math.max(0, an_index - 3);
        var an_head = an_str.slice(an_from, an_index);
        for (var an_i = 0; an_i < AN_INTENSIFIERS.length; an_i++) {
            if (an_head.indexOf(AN_INTENSIFIERS[an_i]) !== -1) return true;
        }
        return false;
    }

    /* 收集词表中出现的词，重叠时保留更长的那个，避免「很不满意」被算两次 */
    function an_collectHits(an_str, an_words, an_polarity) {
        var an_hits = [];
        for (var an_w = 0; an_w < an_words.length; an_w++) {
            var an_word = an_words[an_w];
            var an_idx = an_str.indexOf(an_word);
            while (an_idx !== -1) {
                an_hits.push({
                    word: an_word,
                    index: an_idx,
                    end: an_idx + an_word.length,
                    polarity: an_polarity,
                    negated: an_word.charAt(0) !== "不" && an_word.charAt(0) !== "没" ? an_hasNegationBefore(an_str, an_idx) : false,
                    intensity: an_hasIntensifierBefore(an_str, an_idx) ? 1.3 : 1
                });
                an_idx = an_str.indexOf(an_word, an_idx + an_word.length);
            }
        }
        an_hits.sort(function (an_a, an_b) {
            if (an_a.index !== an_b.index) return an_a.index - an_b.index;
            return an_b.end - an_a.end;
        });
        var an_kept = [];
        var an_cursor = -1;
        for (var an_h = 0; an_h < an_hits.length; an_h++) {
            if (an_hits[an_h].index >= an_cursor) {
                an_kept.push(an_hits[an_h]);
                an_cursor = an_hits[an_h].end;
            }
        }
        return an_kept;
    }

    function an_findAspects(an_str) {
        var an_result = [];
        for (var an_i = 0; an_i < AN_ASPECTS.length; an_i++) {
            var an_group = AN_ASPECTS[an_i];
            for (var an_j = 0; an_j < an_group.words.length; an_j++) {
                if (an_str.indexOf(an_group.words[an_j]) !== -1) {
                    an_result.push(an_group.name);
                    break;
                }
            }
        }
        return an_result;
    }

    /* ---------------- 1) Excel 行 → 标准评论 ---------------- */

    function an_rowIsEmpty(an_row) {
        for (var an_i = 0; an_i < an_row.length; an_i++) {
            if (an_text(an_row[an_i]) !== "") return false;
        }
        return true;
    }

    function an_matchHeader(an_row) {
        var an_map = {};
        var an_found = 0;
        for (var an_col = 0; an_col < an_row.length; an_col++) {
            var an_cell = an_text(an_row[an_col]).toLowerCase();
            if (!an_cell) continue;
            for (var an_key in AN_HEADER_ALIAS) {
                if (!Object.prototype.hasOwnProperty.call(AN_HEADER_ALIAS, an_key)) continue;
                if (an_map[an_key] !== undefined) continue;
                var an_alias = AN_HEADER_ALIAS[an_key];
                for (var an_a = 0; an_a < an_alias.length; an_a++) {
                    if (an_cell === an_alias[an_a].toLowerCase()) {
                        an_map[an_key] = an_col;
                        an_found++;
                        break;
                    }
                }
            }
        }
        return { map: an_map, found: an_found };
    }

    function an_parseRating(an_value) {
        if (an_value === null || an_value === undefined || an_value === "") return null;
        var an_num = Number(String(an_value).replace(/[^\d.\-]/g, ""));
        if (!isFinite(an_num)) return null;
        if (an_num > 5 && an_num <= 10) an_num = an_num / 2;
        if (an_num > 10 && an_num <= 100) an_num = an_num / 20;
        if (an_num < 1 || an_num > 5) return null;
        return Math.round(an_num * 2) / 2;
    }

    function an_timeText(an_value) {
        if (!an_value) return "";
        if (an_value instanceof Date) {
            var an_y = an_value.getFullYear();
            var an_m = String(an_value.getMonth() + 1).padStart(2, "0");
            var an_d = String(an_value.getDate()).padStart(2, "0");
            return an_y + "-" + an_m + "-" + an_d;
        }
        var an_t = an_text(an_value);
        var an_match = an_t.match(/(\d{4})[-/年.](\d{1,2})[-/月.](\d{1,2})/);
        if (an_match) {
            return an_match[1] + "-" + String(an_match[2]).padStart(2, "0") + "-" + String(an_match[3]).padStart(2, "0");
        }
        return an_t;
    }

    function an_mapRows(an_aoa, an_options) {
        var an_opts = an_options || {};
        var an_limit = an_opts.limit || 500;
        var an_rows = Array.isArray(an_aoa) ? an_aoa : [];
        var an_items = [];
        var an_warnings = [];
        var an_header = an_matchHeader(an_rows[0] || []);
        var an_useHeader = an_header.found >= 2;
        var an_map = an_useHeader ? an_header.map : { reviewId: 0, biz: 1, rating: 2, content: 3, user: 4, time: 5 };
        if (!an_useHeader && an_rows.length) {
            an_warnings.push("首行未识别到表头，已按「编号 / 商品 / 星级 / 内容 / 昵称 / 时间」的列顺序读取。");
        }

        var an_start = an_useHeader ? 1 : 0;
        for (var an_r = an_start; an_r < an_rows.length; an_r++) {
            var an_row = an_rows[an_r] || [];
            if (an_rowIsEmpty(an_row)) continue;
            var an_content = an_text(an_row[an_map.content]);
            if (!an_content) {
                an_warnings.push("第 " + (an_r + 1) + " 行没有评论内容，已跳过。");
                continue;
            }
            /* 模板里的浅色填写提示行（必填 / 选填）不是真实评论 */
            if (/^(必填|选填|请填写|示例填写)/.test(an_content)) continue;
            if (an_items.length >= an_limit) {
                an_warnings.push("超过 " + an_limit + " 条上限，后面的评论未读取。");
                break;
            }
            var an_seq = an_items.length + 1;
            var an_id = an_text(an_row[an_map.reviewId]) || "R" + String(an_seq).padStart(3, "0");
            an_items.push({
                seq: an_seq,
                reviewId: an_id,
                biz: an_text(an_row[an_map.biz]),
                rating: an_parseRating(an_row[an_map.rating]),
                content: an_content,
                user: an_text(an_row[an_map.user]),
                time: an_timeText(an_row[an_map.time]),
                rowNumber: an_r + 1
            });
        }
        return { items: an_items, warnings: an_warnings, headerRow: an_useHeader ? 1 : 0 };
    }

    /* ---------------- 2) 规则引擎分类 ---------------- */

    function an_classify(an_content, an_rating) {
        var an_str = an_text(an_content);
        var an_ratingPrior = an_rating === null || an_rating === undefined ? 0 : (an_rating - 3) / 2;
        var an_posHits = an_collectHits(an_str, AN_POSITIVE_WORDS, 1);
        var an_negHits = an_collectHits(an_str, AN_NEGATIVE_WORDS, -1);
        var an_hedges = an_collectHits(an_str, AN_HEDGE_WORDS, 0);

        var an_raw = 0;
        var an_posWords = [];
        var an_negWords = [];
        function an_apply(an_hits) {
            for (var an_i = 0; an_i < an_hits.length; an_i++) {
                var an_hit = an_hits[an_i];
                var an_sign = an_hit.polarity;
                if (an_hit.negated) an_sign = -an_sign * 0.85;
                an_raw += an_sign * an_hit.intensity;
                var an_bucket = an_sign > 0 ? an_posWords : an_negWords;
                if (an_bucket.length < 4) an_bucket.push((an_hit.negated ? "未" : "") + an_hit.word);
            }
        }
        an_apply(an_posHits);
        an_apply(an_negHits);

        var an_hitCount = an_posHits.length + an_negHits.length;
        var an_textScore = Math.tanh(an_raw / 2);
        var an_score;
        if (an_hitCount === 0) {
            an_score = an_ratingPrior * 0.85;
        } else {
            an_score = an_textScore * 0.7 + an_ratingPrior * 0.3;
        }
        if (an_hedges.length && Math.abs(an_score) < 0.75) {
            an_score *= 0.55;
        }
        if (an_str.length <= 5 && an_hitCount > 0) {
            an_score *= 0.9;
        }
        an_score = an_clamp(an_score, -1, 1);

        var an_label = "neutral";
        if (an_score >= 0.22) an_label = "positive";
        else if (an_score <= -0.22) an_label = "negative";

        var an_aspects = an_findAspects(an_str);

        /* 关键词只留和判定同向的词，避免「好评」里混进「压手」这类负向词 */
        var an_keywords;
        if (an_label === "positive") an_keywords = an_posWords;
        else if (an_label === "negative") an_keywords = an_negWords;
        else an_keywords = an_posWords.concat(an_negWords);
        an_keywords = an_keywords.slice(0, 4);

        var an_confidence = 0.52 + Math.min(an_hitCount, 5) * 0.07 + Math.abs(an_score) * 0.22;
        if (an_hitCount === 0) an_confidence = 0.46;
        if (an_str.length < 8) an_confidence -= 0.08;
        if (an_aspects.length) an_confidence += 0.04;
        an_confidence = an_round(an_clamp(an_confidence, 0.35, 0.96), 2);

        var an_reasonParts = [];
        if (an_label === "positive") {
            an_reasonParts.push(an_aspects.length
                ? "明确称赞「" + an_aspects.join("、") + "」"
                : "整体为正面表述");
            if (an_keywords.length) an_reasonParts.push("关键词：" + an_keywords.slice(0, 3).join("、"));
        } else if (an_label === "negative") {
            an_reasonParts.push(an_aspects.length
                ? "指出「" + an_aspects.join("、") + "」方面的负面问题"
                : "整体为负面表述");
            if (an_keywords.length) an_reasonParts.push("关键词：" + an_keywords.slice(0, 3).join("、"));
        } else {
            if (an_hedges.length) {
                an_reasonParts.push("出现「" + an_hedges[0].word + "」这类中性表述，情绪不强烈");
            } else if (an_hitCount >= 2) {
                an_reasonParts.push("正负表述并存，褒贬相抵");
            } else {
                an_reasonParts.push("有效信息偏少，未形成明确褒贬");
            }
            if (an_aspects.length) an_reasonParts.push("涉及：" + an_aspects.slice(0, 3).join("、"));
        }
        if (an_rating !== null && an_rating !== undefined) {
            var an_mismatch = (an_rating >= 4 && an_label === "negative") || (an_rating <= 2 && an_label === "positive");
            if (an_mismatch) {
                an_reasonParts.push("星级 " + an_rating + " 星与文字情绪不一致，已按文字判定");
            }
        }

        return {
            label: an_label,
            labelText: AN_LABEL_TEXT[an_label],
            score: an_round(an_score, 3),
            confidence: an_confidence,
            aspects: an_aspects,
            keywords: an_keywords,
            positiveHits: an_posHits.length,
            negativeHits: an_negHits.length,
            hedgeHits: an_hedges.length,
            reason: an_reasonParts.join("；") + "。"
        };
    }

    /* ---------------- 3) 精选价值分 ---------------- */

    var AN_DETAIL_RE = /\d|一|两|三|四|五|六|七|八|九|十|几|半/;
    var AN_SUGGEST_RE = /希望|建议|如果能|最好|改进|优化|要是|可以多|下次|期待/;

    function an_scoreValue(an_item) {
        var an_content = an_text(an_item.content);
        var an_len = an_content.length;
        var an_aspects = an_item.aspects || [];
        var an_value = 24;

        an_value += an_clamp((an_len - 6) * 1.15, 0, 26);
        an_value += Math.min(an_aspects.length, 3) * 9;
        if (AN_DETAIL_RE.test(an_content)) an_value += 8;
        if (AN_SUGGEST_RE.test(an_content)) an_value += 12;
        an_value += (an_item.confidence || 0.5) * 8;
        an_value += Math.abs(an_item.score || 0) * 6;
        if (an_len < 8) an_value *= 0.5;

        an_value = Math.round(an_clamp(an_value, 0, 100));

        var an_reasons = [];
        if (an_aspects.length >= 2) an_reasons.push("提到 " + an_aspects.length + " 个具体维度（" + an_aspects.slice(0, 3).join("、") + "）");
        else if (an_aspects.length === 1) an_reasons.push("聚焦「" + an_aspects[0] + "」");
        if (AN_DETAIL_RE.test(an_content)) an_reasons.push("带具体细节");
        if (AN_SUGGEST_RE.test(an_content)) an_reasons.push("含可执行的改进建议");
        if (!an_reasons.length) an_reasons.push(an_len < 8 ? "内容过短，信息量不足" : "表述偏笼统");

        var an_valuable = an_value >= 68 && an_len >= 12 && an_aspects.length >= 1;
        return {
            valueScore: an_value,
            valuable: an_valuable,
            valueReason: an_reasons.join("，") + "。"
        };
    }

    /* ---------------- 4) 汇总与精选 ---------------- */

    function an_sortByValue(an_items) {
        return an_items.slice().sort(function (an_a, an_b) {
            if (an_b.valueScore !== an_a.valueScore) return an_b.valueScore - an_a.valueScore;
            return Math.abs(an_b.score) - Math.abs(an_a.score);
        });
    }

    function an_pickHighlights(an_items, an_max) {
        var an_limit = an_max || 6;
        var an_picked = [];
        var an_used = {};
        function an_take(an_item) {
            if (!an_item || an_used[an_item.reviewId]) return;
            an_used[an_item.reviewId] = true;
            an_picked.push(an_item);
        }
        function an_byLabel(an_label) {
            return an_sortByValue(an_items.filter(function (an_it) {
                return an_it.valuable && an_it.label === an_label;
            }));
        }
        /* 精选里先放一条最有建设性的中评/差评（差评里的具体问题最有运营价值） */
        var an_critics = an_sortByValue(an_items.filter(function (an_it) {
            return an_it.valuable && an_it.label !== "positive";
        }));
        if (an_critics.length) an_take(an_critics[0]);

        /* 再用好评补足，保证精选整体以正向为主 */
        var an_positives = an_byLabel("positive");
        for (var an_p = 0; an_p < an_positives.length && an_picked.length < Math.min(an_limit, 5); an_p++) {
            an_take(an_positives[an_p]);
        }

        /* 还差就用剩下的高价值评论补满 */
        var an_rest = an_sortByValue(an_items.filter(function (an_it) {
            return an_it.valuable;
        }));
        for (var an_r = 0; an_r < an_rest.length && an_picked.length < an_limit; an_r++) {
            an_take(an_rest[an_r]);
        }
        return an_picked.slice(0, an_limit);
    }

    function an_keywordStats(an_items) {
        var an_store = {};
        for (var an_i = 0; an_i < an_items.length; an_i++) {
            var an_item = an_items[an_i];
            var an_aspects = an_item.aspects || [];
            for (var an_j = 0; an_j < an_aspects.length; an_j++) {
                var an_name = an_aspects[an_j];
                if (!an_store[an_name]) {
                    an_store[an_name] = { name: an_name, count: 0, positive: 0, neutral: 0, negative: 0 };
                }
                an_store[an_name].count++;
                an_store[an_name][an_item.label]++;
            }
        }
        var an_list = Object.keys(an_store).map(function (an_key) {
            return an_store[an_key];
        });
        an_list.sort(function (an_a, an_b) {
            if (an_b.count !== an_a.count) return an_b.count - an_a.count;
            return an_a.name.localeCompare(an_b.name, "zh-Hans-CN");
        });
        return an_list;
    }

    function an_summarize(an_items) {
        var an_counts = { positive: 0, neutral: 0, negative: 0 };
        var an_scoreSum = 0;
        var an_ratingSum = 0;
        var an_ratingCount = 0;
        for (var an_i = 0; an_i < an_items.length; an_i++) {
            var an_item = an_items[an_i];
            an_counts[an_item.label] = (an_counts[an_item.label] || 0) + 1;
            an_scoreSum += Number(an_item.score) || 0;
            if (typeof an_item.rating === "number") {
                an_ratingSum += an_item.rating;
                an_ratingCount++;
            }
        }
        var an_total = an_items.length || 1;
        return {
            total: an_items.length,
            positive: an_counts.positive,
            neutral: an_counts.neutral,
            negative: an_counts.negative,
            positiveRate: an_round(an_counts.positive / an_total, 4),
            neutralRate: an_round(an_counts.neutral / an_total, 4),
            negativeRate: an_round(an_counts.negative / an_total, 4),
            avgScore: an_round(an_scoreSum / an_total, 3),
            avgRating: an_ratingCount ? an_round(an_ratingSum / an_ratingCount, 2) : null,
            sentimentIndex: Math.round((an_counts.positive * 100 + an_counts.neutral * 55) / an_total)
        };
    }

    function an_enrich(an_sourceItem, an_judge) {
        var an_result = {
            seq: an_sourceItem.seq,
            reviewId: an_sourceItem.reviewId,
            biz: an_sourceItem.biz,
            rating: an_sourceItem.rating,
            content: an_sourceItem.content,
            user: an_sourceItem.user,
            time: an_sourceItem.time,
            label: an_judge.label,
            labelText: AN_LABEL_TEXT[an_judge.label] || an_judge.labelText || "中评",
            score: Number(an_judge.score) || 0,
            confidence: Number(an_judge.confidence) || 0.5,
            aspects: Array.isArray(an_judge.aspects) ? an_judge.aspects : [],
            keywords: Array.isArray(an_judge.keywords) ? an_judge.keywords : [],
            reason: an_judge.reason || ""
        };
        var an_value = an_scoreValue(an_result);
        an_result.valueScore = an_value.valueScore;
        an_result.valuable = an_value.valuable;
        an_result.valueReason = an_value.valueReason;
        return an_result;
    }

    /* 规则引擎一次性处理全部评论 */
    function an_evaluateLocal(an_sourceItems) {
        return an_sourceItems.map(function (an_source) {
            return an_enrich(an_source, an_classify(an_source.content, an_source.rating));
        });
    }

    function an_buildResult(an_options) {
        var an_opts = an_options || {};
        var an_items = an_opts.items || [];
        var an_highlights = an_pickHighlights(an_items, an_opts.highlightLimit || 6);
        var an_engine = an_opts.engine || {};
        return {
            schemaVersion: AN_SCHEMA_VERSION,
            source: {
                fileName: an_opts.fileName || "",
                sheetName: an_opts.sheetName || "",
                total: an_items.length
            },
            engine: {
                mode: an_engine.mode || "local",
                model: an_engine.model || "本地规则引擎",
                elapsedMs: an_engine.elapsedMs || 0,
                promptVersion: an_engine.promptVersion || ""
            },
            summary: an_summarize(an_items),
            keywords: an_keywordStats(an_items).slice(0, 10),
            highlights: an_highlights.map(function (an_item) {
                return an_item.reviewId;
            }),
            items: an_items,
            generatedAt: an_opts.generatedAt || new Date().toISOString()
        };
    }

    return {
        schemaVersion: AN_SCHEMA_VERSION,
        LABEL_TEXT: AN_LABEL_TEXT,
        LABEL_COLOR: AN_LABEL_COLOR,
        LABEL_ORDER: AN_LABEL_ORDER,
        mapRows: an_mapRows,
        classify: an_classify,
        scoreValue: an_scoreValue,
        summarize: an_summarize,
        keywordStats: an_keywordStats,
        pickHighlights: an_pickHighlights,
        evaluateLocal: an_evaluateLocal,
        buildResult: an_buildResult,
        findAspects: an_findAspects
    };
});
