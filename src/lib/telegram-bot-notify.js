const logger = require("./logger");
const config = require("../config");
const { isEmpty, castArray, intersection, get } = require("lodash");
const { TelegramClass } = require("./telegram");

class TelegramService {
  static instance;
  api = config.TELEGRAM_URL;

  static getInstance() {
    if (!TelegramService.instance) {
      TelegramService.instance = new TelegramService();
    }
    return TelegramService.instance;
  }

  constructor() {
    this.bots = new Map();
  }

  registerBots(configs = []) {
    configs.forEach((cfg) => this._ensureBot(cfg));
    logger.logInfo(
      `[TelegramService] Registered bots: ${configs.map((c) => c.key).join(", ")}`,
    );
  }

  getBotByKey(botKey) {
    return this._requireBot(botKey);
  }

  getBotByMessage(message = {}) {
    for (const [, inst] of this.bots) {
      const cond = inst?.config?.conditions;
      if (this._conditionMatchesOr(message, cond)) {
        return inst;
      }
    }
    return undefined;
  }

  // ====== Internal helpers ======

  _ensureBot(cfg) {
    if (!cfg || !cfg.key || !cfg.token) {
      throw new Error(
        "[TelegramService] Invalid BotConfig (key/token required).",
      );
    }

    const existed = this.bots.get(cfg.key);
    if (existed) {
      if (existed.config.token !== cfg.token) {
        logger.logInfo(
          `[TelegramService] Token changed for bot=${cfg.key}, re-initializing`,
        );
        this._reinitBot(cfg.key, cfg);
        return this.bots.get(cfg.key);
      }
      existed.config = Object.assign({}, existed.config, cfg);
      return existed;
    }

    const instance = this._createBot(cfg);
    this.bots.set(cfg.key, instance);
    return instance;
  }

  _createBot(cfg) {
    const telegramClient = new TelegramClass(`bot${cfg.token}`);

    const inst = {
      client: telegramClient,
      config: Object.assign({}, cfg),
    };

    return inst;
  }

  _requireBot(botKey) {
    if (!botKey) {
      throw new Error("[TelegramService] botKey is required.");
    }
    const instance = this.bots.get(botKey);
    if (!instance) {
      throw new Error(`[TelegramService] Bot "${botKey}" is not registered.`);
    }
    return instance;
  }

  _resolveChatId(args, cfg) {
    if (args && args.chatId != null) return args.chatId;
    if (
      args &&
      args.groupKey &&
      cfg.groups &&
      cfg.groups[args.groupKey] != null
    ) {
      return cfg.groups[args.groupKey];
    }
    return cfg.defaultChatId;
  }

  _reinitBot(botKey, newCfg) {
    const existed = this.bots.get(botKey);
    if (!existed && !newCfg) return;

    const cfg = newCfg || (existed && existed.config);
    if (!cfg) return;

    const fresh = this._createBot(cfg);
    this.bots.set(botKey, fresh);
  }

  _conditionMatchesOr(message, condition) {
    if (!condition || typeof condition !== "object") return false;

    const entries = Object.entries(condition).filter(([_, allowedVals]) => {
      return !(
        allowedVals == null ||
        allowedVals == undefined ||
        (typeof allowedVals == "string" && isEmpty(allowedVals)) ||
        (Array.isArray(allowedVals) && isEmpty(allowedVals))
      );
    });

    if (entries.length === 0) return false;

    // OR giữa các key
    return entries.some(([key, allowedVals]) => {
      const allowedArr = castArray(allowedVals).map((v) =>
        String(v).toLowerCase(),
      );

      const actualValue = get(message, key);
      if (!actualValue) return false;

      const actualArr = castArray(actualValue).map((v) =>
        String(v).toLowerCase(),
      );

      if (isEmpty(allowedArr) || isEmpty(actualArr)) return false;

      // có giao nhau là match
      return !isEmpty(intersection(actualArr, allowedArr));
    });
  }
}

module.exports = { TelegramService };
