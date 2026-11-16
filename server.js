/*
 * server.js —— 商业评论评价的本地服务（零第三方依赖，Node 18+）
 *
 *   node server.js
 *   → http://127.0.0.1:8123/19-1.html
 *
 * 两个接口：
 *   GET  /api/health    看看大模型有没有配置好
 *   POST /api/evaluate  接收前端解析出来的评论行，调用大模型逐条判定，返回固定格式 JSON
 *
 * 大模型通过环境变量配置（OpenAI 兼容接口都行，默认 DeepSeek）：
 *   LLM_API_KEY / DEEPSEEK_API_KEY   必填，没有就走前端本地规则引擎
 *   LLM_BASE_URL                     默认 https://api.deepseek.com
 *   LLM_MODEL                        默认 deepseek-chat
 *   PORT                             默认 8123
 */
"use strict";

const http = require("node:http");
const https = require("node:https");
const fs = require("node:fs");
const path = require("node:path");
const core = require("./an_review_core.js");

const anRoot = __dirname;
const anPort = Number(process.env.PORT || 8123);
const anApiKey = process.env.LLM_API_KEY || process.env.DEEPSEEK_API_KEY || "";
const anBaseUrl = (process.env.LLM_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
const anModel = process.env.LLM_MODEL || "deepseek-chat";
const anBatchSize = 8;
const anConcurrency = 2;

const anMime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".xls": "application/vnd.ms-excel",
    ".csv": "text/csv; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".ttf": "font/ttf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".zip": "application/zip"
};

const anAspectNames = ["物流配送", "包装", "质量做工", "价格", "客服售后", "外观设计", "续航充电", "功能性能", "口味原料", "环境设施", "服务体验"];
const anLabelAlias = {
    "好评": "positive", positive: "positive",
    "中评": "neutral", neutral: "neutral",
    "差评": "negative", negative: "negative"
};

function an_log(...anArgs) {
    console.log(`[${new Date().toLocaleTimeString("zh-CN", { hour12: false })}]`, ...anArgs);
}

function an_sendJson(anRes, anStatus, anData) {
    const anBody = JSON.stringify(anData);
    anRes.writeHead(anStatus, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Length": Buffer.byteLength(anBody)
    });
    anRes.end(anBody);
}

function an_readBody(anReq, anLimit = 4 * 1024 * 1024) {
    return new Promise((anResolve, anReject) => {
        let anChunks = [];
        let anSize = 0;
        anReq.on("data", (anChunk) => {
            anSize += anChunk.length;
            if (anSize > anLimit) {
                anReject(new Error("请求体超过 4MB 上限"));
                anReq.destroy();
                return;
            }
            anChunks.push(anChunk);
        });
        anReq.on("end", () => {
            try {
                const anText = Buffer.concat(anChunks).toString("utf8");
                anResolve(anText ? JSON.parse(anText) : {});
            } catch (anErr) {
                anReject(new Error("请求体不是合法 JSON"));
            }
        });
        anReq.on("error", anReject);
    });
}

/* ---------------- 大模型调用 ---------------- */

function an_judgePrompt() {
    return [
        "你是电商平台的评论情感分析助手。输入是一个 JSON 数组，每条含 reviewId（评论编号）、biz（商品/服务）、rating（1~5 星）、content（评论正文）。",
        "请对每一条评论判断情感倾向，只允许三类：positive（好评）、neutral（中评）、negative（差评）。",
        "判定口径：",
        "1) 好评：明确称赞商品或服务，或星级≥4 且无明显负面表述；",
        "2) 差评：明确表达不满（质量、物流、客服、体验等问题），或星级≤2 且无正面补偿表述；",
        "3) 中评：褒贬并存但有实质负面、语气平淡（“一般”“还行”）、信息过少无法判断；",
        "4) 反讽、先扬后抑（“好得很，第二天就坏了”）按真实情绪判断；星级与文字矛盾时以文字为准。",
        "字段要求：",
        "- score：-1~1 的情感分，越接近 1 越正面；",
        "- confidence：0~1 的置信度；",
        "- aspects：从这些维度里选 0~3 个 [" + anAspectNames.join("、") + "]；",
        "- keywords：从评论原文摘 0~4 个关键词，不得编造；",
        "- reason：40 字以内的判定依据，中文。",
        "只输出 JSON，不要 Markdown 代码块，不要任何解释文字。输出结构：",
        '{"items":[{"reviewId":"R101","label":"positive","score":0.82,"confidence":0.9,"aspects":["续航充电"],"keywords":["续航","表带"],"reason":"称赞续航与佩戴体验，无负面表述"}]}'
    ].join("\n");
}

function an_pickReviewPayload(anItems) {
    return anItems.map((anItem) => ({
        reviewId: anItem.reviewId,
        biz: anItem.biz || "",
        rating: anItem.rating,
        content: anItem.content
    }));
}

async function an_callChat(anMessages, anTimeout = 60000) {
    const anUrl = new URL(anBaseUrl + "/chat/completions");
    const anTransport = anUrl.protocol === "http:" ? http : https;
    const anBody = JSON.stringify({
        model: anModel,
        messages: anMessages,
        temperature: 0.2,
        response_format: { type: "json_object" }
    });

    return new Promise((anResolve, anReject) => {
        const anReq = anTransport.request({
            hostname: anUrl.hostname,
            port: anUrl.port || (anUrl.protocol === "http:" ? 80 : 443),
            path: anUrl.pathname + anUrl.search,
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + anApiKey,
                "Content-Length": Buffer.byteLength(anBody)
            },
            timeout: anTimeout
        }, (anRes) => {
            let anData = "";
            anRes.setEncoding("utf8");
            anRes.on("data", (anChunk) => { anData += anChunk; });
            anRes.on("end", () => {
                if (anRes.statusCode < 200 || anRes.statusCode >= 300) {
                    anReject(new Error("大模型接口返回 HTTP " + anRes.statusCode + "：" + anData.slice(0, 300)));
                    return;
                }
                try {
                    anResolve(JSON.parse(anData));
                } catch (anErr) {
                    anReject(new Error("大模型接口返回的不是 JSON：" + anData.slice(0, 200)));
                }
            });
        });
        anReq.on("timeout", () => {
            anReq.destroy(new Error("大模型请求超时（" + anTimeout + "ms）"));
        });
        anReq.on("error", anReject);
        anReq.write(anBody);
        anReq.end();
    });
}

function an_stripFence(anText) {
    let anOut = String(anText || "").trim();
    const anFence = anOut.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (anFence) anOut = anFence[1].trim();
    const anStart = anOut.indexOf("{");
    const anEnd = anOut.lastIndexOf("}");
    if (anStart !== -1 && anEnd > anStart) anOut = anOut.slice(anStart, anEnd + 1);
    return anOut;
}

function an_normalizeJudge(anRaw, anSourceItem) {
    const anLabel = anLabelAlias[String(anRaw && anRaw.label || "").trim()] || "neutral";
    const anScore = Number(anRaw && anRaw.score);
    const anConfidence = Number(anRaw && anRaw.confidence);
    const anAspects = Array.isArray(anRaw && anRaw.aspects)
        ? anRaw.aspects.map((anA) => String(anA).trim()).filter((anA) => anAspectNames.indexOf(anA) !== -1).slice(0, 3)
        : [];
    let anKeywords = Array.isArray(anRaw && anRaw.keywords)
        ? anRaw.keywords.map((anK) => String(anK).trim()).filter(Boolean).slice(0, 4)
        : [];
    if (!anKeywords.length) {
        anKeywords = core.findAspects(anSourceItem.content).slice(0, 2);
    }
    const anResult = {
        label: anLabel,
        labelText: core.LABEL_TEXT[anLabel],
        score: Number.isFinite(anScore) ? Math.max(-1, Math.min(1, anScore)) : anLabel === "positive" ? 0.7 : anLabel === "negative" ? -0.7 : 0,
        confidence: Number.isFinite(anConfidence) ? Math.max(0.3, Math.min(1, anConfidence)) : 0.75,
        aspects: anAspects,
        keywords: anKeywords,
        reason: String((anRaw && anRaw.reason) || "大模型判定").slice(0, 60)
    };
    return anResult;
}

async function an_evaluateWithLlm(anItems) {
    const anBatches = [];
    for (let anI = 0; anI < anItems.length; anI += anBatchSize) {
        anBatches.push(anItems.slice(anI, anI + anBatchSize));
    }

    const anJudgeMap = new Map();
    const anFailures = [];
    let anCursor = 0;

    async function an_worker() {
        while (anCursor < anBatches.length) {
            const anIndex = anCursor++;
            const anBatch = anBatches[anIndex];
            const anMessages = [
                { role: "system", content: an_judgePrompt() },
                { role: "user", content: JSON.stringify(an_pickReviewPayload(anBatch)) }
            ];
            try {
                const anResp = await an_callChat(anMessages);
                const anContent = anResp && anResp.choices && anResp.choices[0] && anResp.choices[0].message
                    ? anResp.choices[0].message.content
                    : "";
                const anParsed = JSON.parse(an_stripFence(anContent));
                const anList = Array.isArray(anParsed) ? anParsed : (anParsed.items || []);
                anBatch.forEach((anSource, anOffset) => {
                    /* 优先按 reviewId 对齐；模型只回数组不回编号时才退化为按顺序对齐 */
                    let anMatched = anList.find((anOne) => anOne && String(anOne.reviewId) === String(anSource.reviewId));
                    if (!anMatched && anList[anOffset] && !anList[anOffset].reviewId) {
                        anMatched = anList[anOffset];
                    }
                    if (!anMatched) {
                        anFailures.push(anSource.reviewId);
                        return;
                    }
                    anJudgeMap.set(anSource.reviewId, an_normalizeJudge(anMatched, anSource));
                });
            } catch (anErr) {
                an_log("批次 " + (anIndex + 1) + " 调用失败：" + anErr.message);
                anBatch.forEach((anSource) => anFailures.push(anSource.reviewId));
            }
        }
    }

    const anWorkers = [];
    for (let anW = 0; anW < Math.min(anConcurrency, anBatches.length); anW++) {
        anWorkers.push(an_worker());
    }
    await Promise.all(anWorkers);

    return { judgeMap: anJudgeMap, failures: anFailures };
}

/* ---------------- HTTP ---------------- */

function an_serveStatic(anReq, anRes, anUrlPath) {
    let anRelative = decodeURIComponent(anUrlPath.split("?")[0]);
    if (anRelative === "/" || anRelative === "") anRelative = "/index.html";
    const anFile = path.normalize(path.join(anRoot, anRelative));
    if (!anFile.startsWith(anRoot)) {
        an_sendJson(anRes, 403, { error: "forbidden" });
        return;
    }
    fs.stat(anFile, (anErr, anStat) => {
        if (anErr || !anStat.isFile()) {
            an_sendJson(anRes, 404, { error: "not found", path: anRelative });
            return;
        }
        const anExt = path.extname(anFile).toLowerCase();
        anRes.writeHead(200, {
            "Content-Type": anMime[anExt] || "application/octet-stream",
            "Content-Length": anStat.size,
            "Cache-Control": "no-cache"
        });
        fs.createReadStream(anFile).pipe(anRes);
    });
}

const anServer = http.createServer(async (anReq, anRes) => {
    const anUrl = new URL(anReq.url, "http://127.0.0.1");
    anRes.setHeader("Access-Control-Allow-Origin", "*");
    anRes.setHeader("Access-Control-Allow-Headers", "Content-Type");
    anRes.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");

    if (anReq.method === "OPTIONS") {
        anRes.writeHead(204);
        anRes.end();
        return;
    }

    if (anUrl.pathname === "/api/health") {
        an_sendJson(anRes, 200, {
            ok: true,
            llm: { configured: Boolean(anApiKey), model: anModel, baseUrl: anBaseUrl },
            node: process.version
        });
        return;
    }

    if (anUrl.pathname === "/api/evaluate" && anReq.method === "POST") {
        if (!anApiKey) {
            an_sendJson(anRes, 501, {
                error: "LLM_NOT_CONFIGURED",
                message: "没有配置大模型密钥，请设置环境变量 LLM_API_KEY（或 DEEPSEEK_API_KEY）后重启 server.js；前端会自动改用本地规则引擎。"
            });
            return;
        }
        const anStarted = Date.now();
        try {
            const anBody = await an_readBody(anReq);
            const anItems = Array.isArray(anBody.items) ? anBody.items : [];
            if (!anItems.length) {
                an_sendJson(anRes, 400, { error: "EMPTY_ITEMS", message: "请求里没有评论数据" });
                return;
            }
            if (anItems.length > 500) {
                an_sendJson(anRes, 400, { error: "TOO_MANY", message: "单次最多 500 条评论" });
                return;
            }
            an_log("收到 " + anItems.length + " 条评论，开始调用 " + anModel);
            const { judgeMap, failures } = await an_evaluateWithLlm(anItems);

            const anJudged = anItems.map((anSource) => {
                const anJudge = judgeMap.get(anSource.reviewId);
                if (!anJudge) {
                    /* 模型漏返回的条目用规则引擎兜底，保证每条都有结论 */
                    const anFallback = core.classify(anSource.content, anSource.rating);
                    anFallback.reason = "[模型未返回，规则兜底] " + anFallback.reason;
                    return anFallback;
                }
                return anJudge;
            });

            const anEnriched = anItems.map((anSource, anIndex) => {
                const anJudge = anJudged[anIndex];
                const anValue = core.scoreValue(Object.assign({}, anSource, anJudge));
                return Object.assign({}, anSource, anJudge, anValue, {
                    labelText: core.LABEL_TEXT[anJudge.label]
                });
            });

            const anResult = core.buildResult({
                fileName: anBody.fileName || "",
                sheetName: anBody.sheetName || "",
                items: anEnriched,
                engine: {
                    mode: "llm",
                    model: anModel,
                    elapsedMs: Date.now() - anStarted,
                    promptVersion: "review-judge/v1"
                }
            });
            anResult.warnings = failures.length
                ? ["以下评论模型未返回，已用规则引擎兜底：" + failures.join("、")]
                : [];
            an_log("完成，用时 " + anResult.engine.elapsedMs + "ms，兜底 " + failures.length + " 条");
            an_sendJson(anRes, 200, anResult);
        } catch (anErr) {
            an_log("评价失败：" + anErr.message);
            an_sendJson(anRes, 500, { error: "EVALUATE_FAILED", message: anErr.message });
        }
        return;
    }

    if (anReq.method === "GET" || anReq.method === "HEAD") {
        an_serveStatic(anReq, anRes, anUrl.pathname);
        return;
    }

    an_sendJson(anRes, 405, { error: "method not allowed" });
});

anServer.listen(anPort, "127.0.0.1", () => {
    an_log("商业评论评价服务已启动：http://127.0.0.1:" + anPort + "/19-1.html");
    an_log(anApiKey
        ? "大模型：已配置（" + anModel + " @ " + anBaseUrl + "）"
        : "大模型：未配置 LLM_API_KEY，页面会自动使用本地规则引擎（演示模式）");
});
