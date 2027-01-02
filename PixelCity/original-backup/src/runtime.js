/**
 * Minimal Turbopack-compatible module runtime for the extracted Edit0 background modules.
 *
 * Reproduces the exact semantics of the Turbopack runtime used by these factories:
 *  - factory(ctx, module, exports)
 *  - ctx.s(exportList, targetModuleId?)  -> registers ESM exports into the module cache
 *  - ctx.v(value, targetModuleId?)       -> assigns module.exports (async chunk loaders)
 *  - ctx.i(id) / ctx.r(id)               -> ESM namespace / CommonJS exports
 *  - ctx.A(id)                           -> async module wrapper loader (lazy chunks inlined)
 *  - ctx.l(url)                          -> chunk URL loader hook (already bundled -> resolved)
 */
(function (root) {
  "use strict";

  var hasOwn = Object.prototype.hasOwnProperty;

  function createModuleRecord(id) {
    return { exports: {}, error: undefined, id: id, namespaceObject: undefined, __done: false };
  }

  function getOrCreateRecord(cache, id) {
    if (!cache[id]) cache[id] = createModuleRecord(id);
    return cache[id];
  }

  function defineOnce(target, key, desc) {
    if (!hasOwn.call(target, key)) Object.defineProperty(target, key, desc);
  }

  function populateExports(target, list) {
    if (target.__pixelPopulated) return;
    defineOnce(target, "__esModule", { value: true });
    if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
      defineOnce(target, Symbol.toStringTag, { value: "Module" });
    }
    var i = 0;
    while (i < list.length) {
      var name = list[i++];
      var tag = list[i++];
      if (typeof tag === "number") {
        if (tag !== 0) throw new Error("[edit0-bg] Unsupported export tag: " + tag);
        Object.defineProperty(target, name, { value: list[i++], enumerable: true, configurable: true });
      } else {
        var setter = typeof list[i] === "function" ? list[i++] : undefined;
        Object.defineProperty(target, name, setter ? { get: tag, set: setter, enumerable: true, configurable: true } : { get: tag, enumerable: true, configurable: true });
      }
    }
    Object.defineProperty(target, "__pixelPopulated", { value: true, enumerable: false });
  }

  function createModuleContext(record, cache, factories, loaders, loadModule) {
    function ctxImportNamespace(id) {
      return loadModule(id).namespaceObject || loadModule(id).exports;
    }

    var ctx = {
      m: record,
      e: record.exports,
      c: cache,
      g: root,
      s: function (list, targetModuleId, skipSeal) {
        var targetRecord;
        var targetExports;
        if (targetModuleId != null) {
          targetRecord = getOrCreateRecord(cache, targetModuleId);
          targetExports = targetRecord.exports;
        } else {
          targetRecord = record;
          targetExports = ctx.e;
        }
        targetRecord.namespaceObject = targetExports;
        populateExports(targetExports, list);
      },
      v: function (value, targetModuleId) {
        var targetRecord = targetModuleId != null ? getOrCreateRecord(cache, targetModuleId) : record;
        targetRecord.exports = value;
        if (!targetRecord.namespaceObject || targetModuleId == null) {
          targetRecord.namespaceObject = value;
        }
      },
      i: function (id) {
        var rec = loadModule(id);
        if (rec.namespaceObject) return rec.namespaceObject;
        var ns = Object.create(null);
        var exp = rec.exports;
        if (exp && typeof exp === "object") {
          Object.keys(exp).forEach(function (k) {
            Object.defineProperty(ns, k, { enumerable: true, get: function () { return exp[k]; } });
          });
        }
        rec.namespaceObject = ns;
        return ns;
      },
      r: function (id) {
        return loadModule(id).exports;
      },
      l: function (chunkUrl) {
        if (loaders[chunkUrl]) return Promise.resolve(loaders[chunkUrl]());
        return Promise.resolve();
      },
      A: function (id) {
        return ctx.r(id)(ctx.i.bind(ctx));
      },
      __ctxImportNamespace: ctxImportNamespace,
    };
    return ctx;
  }

  function createRuntime() {
    var cache = Object.create(null);
    var factories = Object.create(null);
    var loaders = Object.create(null);
    var executedFactories = new WeakMap();

    function loadModule(id) {
      var existing = cache[id];
      if (existing && (existing.__done || existing.namespaceObject)) {
        if (existing.error) throw existing.error;
        return existing;
      }

      var factory = factories[id];
      if (!factory) throw new Error("[edit0-bg] Module not registered: " + id);

      var record = existing || createModuleRecord(id);
      cache[id] = record;
      var ctx = createModuleContext(record, cache, factories, loaders, loadModule);

      if (!executedFactories.has(factory)) {
        var runToken = { done: false };
        executedFactories.set(factory, runToken);
        try {
          factory(ctx, record, record.exports);
        } catch (err) {
          executedFactories.delete(factory);
          record.error = err;
          throw err;
        }
      }

      // A shared factory may have populated this module's record via ctx.s(..., id).
      record = cache[id] || record;
      if (!record.namespaceObject && record.exports && typeof record.exports === "object" && Object.keys(record.exports).length) {
        var ns = {};
        Object.keys(record.exports).forEach(function (k) {
          Object.defineProperty(ns, k, { enumerable: true, get: function () { return record.exports[k]; } });
        });
        record.namespaceObject = ns;
      }
      record.__done = true;
      return record;
    }

    return {
      register: function (id, factory) {
        factories[id] = factory;
      },
      registerChunkLoader: function (url, fn) {
        loaders[url] = fn;
      },
      require: function (id) {
        return loadModule(id).exports;
      },
      importNamespace: function (id) {
        var rec = loadModule(id);
        return rec.namespaceObject || rec.exports;
      },
      _loadModule: loadModule,
      _cache: cache,
    };
  }

  root.Edit0ModuleRuntime = { createRuntime: createRuntime };
})(typeof globalThis !== "undefined" ? globalThis : window);
