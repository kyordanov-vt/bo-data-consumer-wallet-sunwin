const os = require("os");

const DEFAULT_SCHEMA_VERSION = "1.0";

const MESSAGE_TYPES = {
  TEXT: "text",
  IMAGE: "image",
  DOCUMENT: "document",
  VIDEO: "video",
  AUDIO: "audio",
  JSON: "json",
  OTHER: "other",
};

const NOTIFY_TYPES = {
  INFO: "info",
  WARN: "warnning",
  ERROR: "error",
  DEBUG: "debug",
  AUDIT: "audit",
};

const ALLOWED_MESSAGE_TYPES = Object.values(MESSAGE_TYPES);
const ALLOWED_NOTIFY_TYPES = Object.values(NOTIFY_TYPES);

function getFirstNonInternalIP() {
  const ifaces = os.networkInterfaces() || {};
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name] || []) {
      if (net && net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "127.0.0.1";
}

class NotifyMessageBuilder {
  constructor() {
    this._schema_version = DEFAULT_SCHEMA_VERSION;
    this._id = "";
    this._source = "";
    this._service = "";
    this._source_server_ip = getFirstNonInternalIP();
    this._pid = process.pid;
    this._type = "";
    this._category = "";
    this._content = {
      message_type: "text",
      message: "",
      metadata: {},
      options: {},
    };
    this._routing = { tags: [] };
    this._created_at = Date.now();
  }

  // ---------- Withers (chainable) ----------
  withSchemaVersion(version) {
    this._schema_version = version;
    return this;
  }
  withId(id) {
    this._id = id;
    return this;
  }
  withSource(src) {
    this._source = src;
    return this;
  }
  withSourceIP(ip) {
    this._source_server_ip = ip;
    return this;
  }
  withPid(pid) {
    this._pid = pid;
    return this;
  }
  withType(type) {
    this._type = type;
    return this;
  }
  withCategory(category) {
    this._category = category;
    return this;
  }

  withMessageType(mt) {
    const t = String(mt);
    this._content.message_type = t;
    return this;
  }
  withMessage(msg) {
    this._content.message = msg == null ? "" : String(msg);
    return this;
  }
  withMetadata(meta) {
    if (meta && typeof meta === "object") {
      this._content.metadata = { ...this._content.metadata, ...meta };
    }
    return this;
  }

  withMessageOptions(options) {
    if (options && typeof options === "object") {
      this._content.options = { ...this._content.options, ...options };
    }
    return this;
  }

  withContentText(text, metadata = undefined) {
    this.withMessageType("text").withMessage(text);
    if (metadata) this.withMetadata(metadata);
    return this;
  }

  withContent(content) {
    if (!content || typeof content !== "object") return this;
    const { message_type, message, metadata } = content;
    if (message_type != null) this.withMessageType(message_type);
    if (message != null) this.withMessage(message);
    if (metadata != null) this.withMetadata(metadata);
    if (content.options != null) this.withMessageOptions(content.options);
    return this;
  }

  withTags(tags) {
    if (Array.isArray(tags)) {
      this._routing.tags = [...new Set(tags.map(String))].filter(Boolean);
    }
    return this;
  }
  addTag(tag) {
    if (tag != null) {
      const t = String(tag);
      if (!this._routing.tags.includes(t)) this._routing.tags.push(t);
    }
    return this;
  }
  addTags(tags) {
    if (Array.isArray(tags)) tags.forEach((t) => this.addTag(t));
    return this;
  }

  withCreatedAt(createdAt) {
    this._created_at = createdAt;
    return this;
  }

  // ---------- Validation & Build ----------
  validate() {
    // type
    // if (!this._type || typeof this._type !== "string") {
    //   throw new Error('NotifyMessageBuilder: "type" is required.');
    // }

    if (!ALLOWED_NOTIFY_TYPES.includes(this._type)) {
      // throw new Error(`"type" must be one of: ${[...ALLOWED_TYPES].join(', ')}`);
    }

    // category
    if (!this._category || typeof this._category !== "string") {
      throw new Error('NotifyMessageBuilder: "category" is required.');
    }

    // content
    if (!this._content || typeof this._content !== "object") {
      throw new Error('NotifyMessageBuilder: "content" object is required.');
    }
    const mt = this._content.message_type;

    // if (!mt || typeof mt !== "string") {
    //   throw new Error(
    //     'NotifyMessageBuilder: "content.message_type" is required.',
    //   );
    // }

    if (!ALLOWED_MESSAGE_TYPES.includes(mt)) {
      throw new Error(
        `"content.message_type" must be one of: ${[...ALLOWED_MESSAGE_TYPES].join(", ")}`,
      );
    }

    if (
      mt === "text" &&
      (this._content.message == null || this._content.message === "")
    ) {
      throw new Error(
        'NotifyMessageBuilder: "content.message" is required for message_type="text".',
      );
    }

    // routing
    if (
      !this._routing ||
      typeof this._routing !== "object" ||
      !Array.isArray(this._routing.tags)
    ) {
      throw new Error('NotifyMessageBuilder: "routing.tags" must be an array.');
    }

    // created_at
    if (
      typeof this._created_at !== "number" ||
      !Number.isFinite(this._created_at)
    ) {
      throw new Error(
        'NotifyMessageBuilder: "created_at" must be a valid epoch milliseconds number.',
      );
    }
  }

  build() {
    const out = {
      schema_version: this._schema_version,
      id: this._id,
      source: this._source,
      service: this._source,
      source_server_ip: this._source_server_ip,
      pid: this._pid,
      type: this._type,
      category: this._category,
      content: {
        message_type: this._content.message_type,
        message: this._content.message,
        metadata: { ...this._content.metadata },
        options: { ...this._content.options },
      },
      routing: {
        tags: [...this._routing.tags],
      },
      created_at: this._created_at,
    };

    this.validate();
    return out;
  }

  buildJsonString(space = 2) {
    return JSON.stringify(this.build(), null, space);
  }

  // ---------- Static ----------
  static text({
    message,
    tags = [],
    source = "",
    category = "",
    type = "",
    metadata = {},
  } = {}) {
    return new NotifyMessageBuilder()
      .withSource(source)
      .withCategory(category)
      .withType(type)
      .withContentText(message, metadata)
      .withTags(tags)
      .build();
  }
}

module.exports = {
  NotifyMessageBuilder,
  MESSAGE_TYPES,
  NOTIFY_TYPES,
  ALLOWED_MESSAGE_TYPES,
  ALLOWED_NOTIFY_TYPES,
};
