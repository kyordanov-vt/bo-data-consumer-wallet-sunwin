const Queue = require('queue-fifo');
const HashMap = require('hashmap');

class MemoryCache {
  constructor(maxSize) {
    this.MAX_SIZE = maxSize || 2000;
    this.queue = new Queue();
    this.hashMap = new HashMap();
  }

  insert(element, data) {
    if (this.queue.size() >= this.MAX_SIZE) {
      this.hashMap.delete(this.queue.dequeue());
    }
    this.queue.enqueue(element);
    this.hashMap.set(element, data || true);
  }

  exists(element) {
    return this.hashMap.has(element);
  }

  get(element) {
    return this.hashMap.get(element);
  }

  set(element, data) {
    this.hashMap.set(element, data || true);
  }

  clearAll() {
    this.queue.clear();
    this.hashMap.clear();
  }

  setMaxSize(maxSize) {
    if (isNaN(maxSize)) {
      throw new Error('MemoryCache.setMaxSize with NaN: '+  maxSize);
    } else {
      this.MAX_SIZE = parseInt(maxSize);
    }
  }

  size() {
    return this.queue.size();
  }
}

module.exports = MemoryCache;
