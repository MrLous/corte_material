const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const ids = [
  'btn-theme','btn-settings','btn-reset','btn-otimizar',
  'cfg-kerf','est-modelo','r-modelo','prod-peca',
  'form-modelo','form-peca','form-estoque','form-producao','form-settings',
  'table-modelos-body','table-pecas-body','table-estoque-body','table-producao-body',
  'saldo-container','plano-corte-container'
];

class Element {
  constructor(id) {
    this.id = id;
    this.tagName = 'DIV';
    this._events = {};
    this.value = '';
    this.innerHTML = '';
    this.classList = new Set();
    this.style = {};
    this.dataset = {};
    this.attributes = {};
  }
  addEventListener(name, fn) {
    this._events[name] = this._events[name] || [];
    this._events[name].push(fn);
  }
  removeEventListener() {}
  getAttribute(name) {
    return this.attributes[name] || null;
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  click() {
    if (this._events.click) this._events.click.forEach(fn => fn({}));
  }
  focus() {}
  scrollIntoView() {}
  classList = {
    _set: new Set(),
    add(name) { this._set.add(name); },
    remove(name) { this._set.delete(name); },
    contains(name) { return this._set.has(name); }
  };
}

const elements = {};
const doc = {
  getElementById(id) {
    if (!elements[id]) {
      const el = new Element(id);
      elements[id] = el;
    }
    return elements[id];
  },
  querySelectorAll(selector) {
    if (selector === '.tab-btn') {
      const list = ['tab-producao','tab-estoque','tab-peca','tab-modelos'].map((tid, idx) => {
        const el = new Element('tab-btn-' + idx);
        el.setAttribute('data-target', tid);
        el.classList = { _set: new Set(['tab-btn', idx===0 ? 'active' : null].filter(Boolean)), add(name){ this._set.add(name)}, remove(name){ this._set.delete(name)}, contains(name){ return this._set.has(name)}};
        return el;
      });
      return list;
    }
    return [];
  },
  addEventListener() {},
  documentElement: {
    classList: {
      _set: new Set(['dark']),
      add(name) { this._set.add(name); },
      remove(name) { this._set.delete(name); },
      contains(name) { return this._set.has(name); }
    }
  }
};

global.window = global;
window.document = doc;
window.document.documentElement = doc.documentElement;
window.localStorage = (() => {
  const store = {};
  return {
    getItem(key) { return store.hasOwnProperty(key) ? store[key] : null; },
    setItem(key, value) { store[key] = value; },
    removeItem(key) { delete store[key]; }
  };
})();
window.addEventListener = (name, fn) => {
  if (name === 'DOMContentLoaded') {
    setImmediate(fn);
  }
};

try {
  const dbCode = fs.readFileSync('db.js', 'utf8');
  const optimizerCode = fs.readFileSync('optimizer.js', 'utf8');
  const appCode = fs.readFileSync('app.js', 'utf8');
  eval(dbCode);
  eval(optimizerCode);
  eval(appCode);
  console.log('App and optimizer loaded');
  if (!window.App || !window.CorteOptimizer) {
    throw new Error('App or CorteOptimizer not defined');
  }
  App.init();
  console.log('App.init() OK');
  App.handleOtimizar();
  console.log('App.handleOtimizar() OK');
  console.log('localStorage keys:', Object.keys(window.localStorage));
} catch (err) {
  console.error('ERROR', err && err.stack ? err.stack : err);
  process.exit(1);
}
