// Built by plugins/shell-lens/viewer/build.ts from viewer/src and hooks/card.tsx: do not edit.
import { createRequire } from "node:module";
var __create = Object.create;
var { getPrototypeOf: __getProtoOf, defineProperty: __defProp, getOwnPropertyNames: __getOwnPropNames } = Object;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node, __toESMCache_esm, __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= /* @__PURE__ */ new WeakMap : __toESMCache_esm ??= /* @__PURE__ */ new WeakMap, cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  let to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target;
  if (mod && typeof mod === "object" || typeof mod === "function") {
    for (let key of __getOwnPropNames(mod))
      if (!__hasOwnProp.call(to, key))
        __defProp(to, key, {
          get: __accessProp.bind(mod, key),
          enumerable: !0
        });
  }
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __esm = (fn, res, err) => () => {
  if (fn)
    try {
      res = fn(fn = 0);
    } catch (e) {
      err = [e];
    }
  if (err)
    throw err[0];
  return res;
};
var __exportCjs = (target, getters, setters) => {
  for (var name in getters)
    __defProp(target, name, {
      get: getters[name],
      set: setters[name],
      enumerable: !0,
      configurable: !0
    });
}, __require = /* @__PURE__ */ createRequire(import.meta.url);

// viewer/node_modules/react/cjs/react.production.js
function getIteratorFn(maybeIterable) {
  if (maybeIterable === null || typeof maybeIterable !== "object")
    return null;
  return maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"], typeof maybeIterable === "function" ? maybeIterable : null;
}
function Component(props, context, updater) {
  this.props = props, this.context = context, this.refs = emptyObject, this.updater = updater || ReactNoopUpdateQueue;
}
function ComponentDummy() {}
function PureComponent(props, context, updater) {
  this.props = props, this.context = context, this.refs = emptyObject, this.updater = updater || ReactNoopUpdateQueue;
}
function noop() {}
function ReactElement(type, key, props) {
  var refProp = props.ref;
  return {
    $$typeof: REACT_ELEMENT_TYPE,
    type,
    key,
    ref: refProp !== void 0 ? refProp : null,
    props
  };
}
function cloneAndReplaceKey(oldElement, newKey) {
  return ReactElement(oldElement.type, newKey, oldElement.props);
}
function isValidElement(object) {
  return typeof object === "object" && object !== null && object.$$typeof === REACT_ELEMENT_TYPE;
}
function escape(key) {
  var escaperLookup = { "=": "=0", ":": "=2" };
  return "$" + key.replace(/[=:]/g, function(match) {
    return escaperLookup[match];
  });
}
function getElementKey(element, index) {
  return typeof element === "object" && element !== null && element.key != null ? escape("" + element.key) : index.toString(36);
}
function resolveThenable(thenable) {
  switch (thenable.status) {
    case "fulfilled":
      return thenable.value;
    case "rejected":
      throw thenable.reason;
    default:
      switch (typeof thenable.status === "string" ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
        thenable.status === "pending" && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
      }, function(error) {
        thenable.status === "pending" && (thenable.status = "rejected", thenable.reason = error);
      })), thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
      }
  }
  throw thenable;
}
function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
  var type = typeof children;
  if (type === "undefined" || type === "boolean")
    children = null;
  var invokeCallback = !1;
  if (children === null)
    invokeCallback = !0;
  else
    switch (type) {
      case "bigint":
      case "string":
      case "number":
        invokeCallback = !0;
        break;
      case "object":
        switch (children.$$typeof) {
          case REACT_ELEMENT_TYPE:
          case REACT_PORTAL_TYPE:
            invokeCallback = !0;
            break;
          case REACT_LAZY_TYPE:
            return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
        }
    }
  if (invokeCallback)
    return callback = callback(children), invokeCallback = nameSoFar === "" ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", invokeCallback != null && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
      return c;
    })) : callback != null && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (callback.key == null || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
  invokeCallback = 0;
  var nextNamePrefix = nameSoFar === "" ? "." : nameSoFar + ":";
  if (isArrayImpl(children))
    for (var i = 0;i < children.length; i++)
      nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
  else if (i = getIteratorFn(children), typeof i === "function")
    for (children = i.call(children), i = 0;!(nameSoFar = children.next()).done; )
      nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
  else if (type === "object") {
    if (typeof children.then === "function")
      return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
    throw array = String(children), Error("Objects are not valid as a React child (found: " + (array === "[object Object]" ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
  }
  return invokeCallback;
}
function mapChildren(children, func, context) {
  if (children == null)
    return children;
  var result = [], count = 0;
  return mapIntoArray(children, result, "", "", function(child) {
    return func.call(context, child, count++);
  }), result;
}
var REACT_ELEMENT_TYPE, REACT_PORTAL_TYPE, REACT_CONSUMER_TYPE, REACT_CONTEXT_TYPE, REACT_FORWARD_REF_TYPE, REACT_LAZY_TYPE, MAYBE_ITERATOR_SYMBOL, ReactNoopUpdateQueue, assign, emptyObject, pureComponentPrototype, isArrayImpl, ReactSharedInternals, hasOwnProperty, userProvidedKeyEscapeRegex, Children, $Children, $PureComponent, $__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, $createContext = function(defaultValue) {
  return defaultValue = {
    $$typeof: REACT_CONTEXT_TYPE,
    _currentValue: defaultValue,
    _currentValue2: defaultValue,
    _threadCount: 0,
    Provider: null,
    Consumer: null
  }, defaultValue.Provider = defaultValue, defaultValue.Consumer = {
    $$typeof: REACT_CONSUMER_TYPE,
    _context: defaultValue
  }, defaultValue;
}, $createElement = function(type, config, children) {
  var propName, props = {}, key = null;
  if (config != null)
    for (propName in config.key !== void 0 && (key = "" + config.key), config)
      hasOwnProperty.call(config, propName) && propName !== "key" && propName !== "__self" && propName !== "__source" && (props[propName] = config[propName]);
  var childrenLength = arguments.length - 2;
  if (childrenLength === 1)
    props.children = children;
  else if (1 < childrenLength) {
    for (var childArray = Array(childrenLength), i = 0;i < childrenLength; i++)
      childArray[i] = arguments[i + 2];
    props.children = childArray;
  }
  if (type && type.defaultProps)
    for (propName in childrenLength = type.defaultProps, childrenLength)
      props[propName] === void 0 && (props[propName] = childrenLength[propName]);
  return ReactElement(type, key, props);
}, $forwardRef = function(render) {
  return { $$typeof: REACT_FORWARD_REF_TYPE, render };
}, $use = function(usable) {
  return ReactSharedInternals.H.use(usable);
}, $useCallback = function(callback, deps) {
  return ReactSharedInternals.H.useCallback(callback, deps);
}, $useContext = function(Context) {
  return ReactSharedInternals.H.useContext(Context);
}, $useEffect = function(create, deps) {
  return ReactSharedInternals.H.useEffect(create, deps);
}, $useEffectEvent = function(callback) {
  return ReactSharedInternals.H.useEffectEvent(callback);
}, $useInsertionEffect = function(create, deps) {
  return ReactSharedInternals.H.useInsertionEffect(create, deps);
}, $useLayoutEffect = function(create, deps) {
  return ReactSharedInternals.H.useLayoutEffect(create, deps);
}, $useMemo = function(create, deps) {
  return ReactSharedInternals.H.useMemo(create, deps);
}, $useReducer = function(reducer, initialArg, init) {
  return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
}, $useRef = function(initialValue) {
  return ReactSharedInternals.H.useRef(initialValue);
}, $useState = function(initialState) {
  return ReactSharedInternals.H.useState(initialState);
}, $version = "19.3.1";
var init_react_production = __esm(() => {
  REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
  ReactNoopUpdateQueue = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {},
    enqueueReplaceState: function() {},
    enqueueSetState: function() {}
  }, assign = Object.assign, emptyObject = {};
  Component.prototype.isReactComponent = {};
  Component.prototype.setState = function(partialState, callback) {
    if (typeof partialState !== "object" && typeof partialState !== "function" && partialState != null)
      throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
    this.updater.enqueueSetState(this, partialState, callback, "setState");
  };
  Component.prototype.forceUpdate = function(callback) {
    this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
  };
  ComponentDummy.prototype = Component.prototype;
  pureComponentPrototype = PureComponent.prototype = new ComponentDummy;
  pureComponentPrototype.constructor = PureComponent;
  assign(pureComponentPrototype, Component.prototype);
  pureComponentPrototype.isPureReactComponent = !0;
  isArrayImpl = Array.isArray;
  ReactSharedInternals = { H: null, A: null, T: null, S: null }, hasOwnProperty = Object.prototype.hasOwnProperty;
  userProvidedKeyEscapeRegex = /\/+/g;
  Children = {
    map: mapChildren,
    forEach: function(children, forEachFunc, forEachContext) {
      mapChildren(children, function() {
        forEachFunc.apply(this, arguments);
      }, forEachContext);
    },
    count: function(children) {
      var n = 0;
      return mapChildren(children, function() {
        n++;
      }), n;
    },
    toArray: function(children) {
      return mapChildren(children, function(child) {
        return child;
      }) || [];
    },
    only: function(children) {
      if (!isValidElement(children))
        throw Error("React.Children.only expected to receive a single React element child.");
      return children;
    }
  };
  $Children = Children, $PureComponent = PureComponent, $__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
});

// viewer/node_modules/signal-exit/signals.js
var require_signals = __commonJS(function(exports, module) {
  module.exports = [
    "SIGABRT",
    "SIGALRM",
    "SIGHUP",
    "SIGINT",
    "SIGTERM"
  ];
  if (process.platform !== "win32")
    module.exports.push("SIGVTALRM", "SIGXCPU", "SIGXFSZ", "SIGUSR2", "SIGTRAP", "SIGSYS", "SIGQUIT", "SIGIOT");
  if (process.platform === "linux")
    module.exports.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT", "SIGUNUSED");
});

// viewer/node_modules/signal-exit/index.js
var require_signal_exit = __commonJS(function(exports, module) {
  var process2 = global.process, processOk = function(process2) {
    return process2 && typeof process2 === "object" && typeof process2.removeListener === "function" && typeof process2.emit === "function" && typeof process2.reallyExit === "function" && typeof process2.listeners === "function" && typeof process2.kill === "function" && typeof process2.pid === "number" && typeof process2.on === "function";
  };
  if (!processOk(process2))
    module.exports = function() {
      return function() {};
    };
  else {
    if (assert = __require("assert"), signals = require_signals(), isWin = /^win/i.test(process2.platform), EE = __require("events"), typeof EE !== "function")
      EE = EE.EventEmitter;
    if (process2.__signal_exit_emitter__)
      emitter = process2.__signal_exit_emitter__;
    else
      emitter = process2.__signal_exit_emitter__ = new EE, emitter.count = 0, emitter.emitted = {};
    if (!emitter.infinite)
      emitter.setMaxListeners(1 / 0), emitter.infinite = !0;
    module.exports = function(cb, opts) {
      if (!processOk(global.process))
        return function() {};
      if (assert.equal(typeof cb, "function", "a callback must be provided for exit handler"), loaded === !1)
        load();
      var ev = "exit";
      if (opts && opts.alwaysLast)
        ev = "afterexit";
      var remove = function() {
        if (emitter.removeListener(ev, cb), emitter.listeners("exit").length === 0 && emitter.listeners("afterexit").length === 0)
          unload();
      };
      return emitter.on(ev, cb), remove;
    }, unload = function() {
      if (!loaded || !processOk(global.process))
        return;
      loaded = !1, signals.forEach(function(sig) {
        try {
          process2.removeListener(sig, sigListeners[sig]);
        } catch (er) {}
      }), process2.emit = originalProcessEmit, process2.reallyExit = originalProcessReallyExit, emitter.count -= 1;
    }, module.exports.unload = unload, emit = function(event, code, signal) {
      if (emitter.emitted[event])
        return;
      emitter.emitted[event] = !0, emitter.emit(event, code, signal);
    }, sigListeners = {}, signals.forEach(function(sig) {
      sigListeners[sig] = function() {
        if (!processOk(global.process))
          return;
        var listeners = process2.listeners(sig);
        if (listeners.length === emitter.count) {
          if (unload(), emit("exit", null, sig), emit("afterexit", null, sig), isWin && sig === "SIGHUP")
            sig = "SIGINT";
          process2.kill(process2.pid, sig);
        }
      };
    }), module.exports.signals = function() {
      return signals;
    }, loaded = !1, load = function() {
      if (loaded || !processOk(global.process))
        return;
      loaded = !0, emitter.count += 1, signals = signals.filter(function(sig) {
        try {
          return process2.on(sig, sigListeners[sig]), !0;
        } catch (er) {
          return !1;
        }
      }), process2.emit = processEmit, process2.reallyExit = processReallyExit;
    }, module.exports.load = load, originalProcessReallyExit = process2.reallyExit, processReallyExit = function(code) {
      if (!processOk(global.process))
        return;
      process2.exitCode = code || 0, emit("exit", process2.exitCode, null), emit("afterexit", process2.exitCode, null), originalProcessReallyExit.call(process2, process2.exitCode);
    }, originalProcessEmit = process2.emit, processEmit = function(ev, arg) {
      if (ev === "exit" && processOk(global.process)) {
        if (arg !== void 0)
          process2.exitCode = arg;
        var ret = originalProcessEmit.apply(this, arguments);
        return emit("exit", process2.exitCode, null), emit("afterexit", process2.exitCode, null), ret;
      } else
        return originalProcessEmit.apply(this, arguments);
    };
  }
  var assert, signals, isWin, EE, emitter, unload, emit, sigListeners, loaded, load, originalProcessReallyExit, processReallyExit, originalProcessEmit, processEmit;
});

// viewer/node_modules/scheduler/cjs/scheduler.production.js
var exports_scheduler_production = {};
__exportCjs(exports_scheduler_production, {
  unstable_now: () => $unstable_now,
  unstable_IdlePriority: () => $unstable_IdlePriority,
  unstable_ImmediatePriority: () => $unstable_ImmediatePriority,
  unstable_LowPriority: () => $unstable_LowPriority,
  unstable_NormalPriority: () => $unstable_NormalPriority,
  unstable_Profiling: () => $unstable_Profiling,
  unstable_UserBlockingPriority: () => $unstable_UserBlockingPriority,
  unstable_cancelCallback: () => $unstable_cancelCallback,
  unstable_forceFrameRate: () => $unstable_forceFrameRate,
  unstable_getCurrentPriorityLevel: () => $unstable_getCurrentPriorityLevel,
  unstable_next: () => $unstable_next,
  unstable_requestPaint: () => $unstable_requestPaint,
  unstable_runWithPriority: () => $unstable_runWithPriority,
  unstable_scheduleCallback: () => $unstable_scheduleCallback,
  unstable_shouldYield: () => $unstable_shouldYield,
  unstable_wrapCallback: () => $unstable_wrapCallback
}, {
  unstable_now: (value) => $unstable_now = value,
  unstable_IdlePriority: (value) => $unstable_IdlePriority = value,
  unstable_ImmediatePriority: (value) => $unstable_ImmediatePriority = value,
  unstable_LowPriority: (value) => $unstable_LowPriority = value,
  unstable_NormalPriority: (value) => $unstable_NormalPriority = value,
  unstable_Profiling: (value) => $unstable_Profiling = value,
  unstable_UserBlockingPriority: (value) => $unstable_UserBlockingPriority = value,
  unstable_cancelCallback: (value) => $unstable_cancelCallback = value,
  unstable_forceFrameRate: (value) => $unstable_forceFrameRate = value,
  unstable_getCurrentPriorityLevel: (value) => $unstable_getCurrentPriorityLevel = value,
  unstable_next: (value) => $unstable_next = value,
  unstable_requestPaint: (value) => $unstable_requestPaint = value,
  unstable_runWithPriority: (value) => $unstable_runWithPriority = value,
  unstable_scheduleCallback: (value) => $unstable_scheduleCallback = value,
  unstable_shouldYield: (value) => $unstable_shouldYield = value,
  unstable_wrapCallback: (value) => $unstable_wrapCallback = value
});
function push(heap, node) {
  var index = heap.length;
  heap.push(node);
  a:
    for (;0 < index; ) {
      var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
      if (0 < compare(parent, node))
        heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
      else
        break a;
    }
}
function peek(heap) {
  return heap.length === 0 ? null : heap[0];
}
function pop(heap) {
  if (heap.length === 0)
    return null;
  var first = heap[0], last = heap.pop();
  if (last !== first) {
    heap[0] = last;
    a:
      for (var index = 0, length = heap.length, halfLength = length >>> 1;index < halfLength; ) {
        var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
        if (0 > compare(left, last))
          rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
        else if (rightIndex < length && 0 > compare(right, last))
          heap[index] = right, heap[rightIndex] = last, index = rightIndex;
        else
          break a;
      }
  }
  return first;
}
function compare(a, b) {
  var diff = a.sortIndex - b.sortIndex;
  return diff !== 0 ? diff : a.id - b.id;
}
function advanceTimers(currentTime) {
  for (var timer = peek(timerQueue);timer !== null; ) {
    if (timer.callback === null)
      pop(timerQueue);
    else if (timer.startTime <= currentTime)
      pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
    else
      break;
    timer = peek(timerQueue);
  }
}
function handleTimeout(currentTime) {
  if (isHostTimeoutScheduled = !1, advanceTimers(currentTime), !isHostCallbackScheduled)
    if (peek(taskQueue) !== null)
      isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
    else {
      var firstTimer = peek(timerQueue);
      firstTimer !== null && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
    }
}
function shouldYieldToHost() {
  return needsPaint ? !0 : exports_scheduler_production.unstable_now() - startTime < frameInterval ? !1 : !0;
}
function performWorkUntilDeadline() {
  if (needsPaint = !1, isMessageLoopRunning) {
    var currentTime = exports_scheduler_production.unstable_now();
    startTime = currentTime;
    var hasMoreWork = !0;
    try {
      a: {
        isHostCallbackScheduled = !1, isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1), isPerformingWork = !0;
        var previousPriorityLevel = currentPriorityLevel;
        try {
          b: {
            advanceTimers(currentTime);
            for (currentTask = peek(taskQueue);currentTask !== null && !(currentTask.expirationTime > currentTime && shouldYieldToHost()); ) {
              var callback = currentTask.callback;
              if (typeof callback === "function") {
                currentTask.callback = null, currentPriorityLevel = currentTask.priorityLevel;
                var continuationCallback = callback(currentTask.expirationTime <= currentTime);
                if (currentTime = exports_scheduler_production.unstable_now(), typeof continuationCallback === "function") {
                  currentTask.callback = continuationCallback, advanceTimers(currentTime), hasMoreWork = !0;
                  break b;
                }
                currentTask === peek(taskQueue) && pop(taskQueue), advanceTimers(currentTime);
              } else
                pop(taskQueue);
              currentTask = peek(taskQueue);
            }
            if (currentTask !== null)
              hasMoreWork = !0;
            else {
              var firstTimer = peek(timerQueue);
              firstTimer !== null && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime), hasMoreWork = !1;
            }
          }
          break a;
        } finally {
          currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
        }
        hasMoreWork = void 0;
      }
    } finally {
      hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
    }
  }
}
function requestHostTimeout(callback, ms) {
  taskTimeoutID = localSetTimeout(function() {
    callback(exports_scheduler_production.unstable_now());
  }, ms);
}
var $unstable_now = void 0, localPerformance, localDate, initialTime, taskQueue, timerQueue, taskIdCounter = 1, currentTask = null, currentPriorityLevel = 3, isPerformingWork = !1, isHostCallbackScheduled = !1, isHostTimeoutScheduled = !1, needsPaint = !1, localSetTimeout, localClearTimeout, localSetImmediate, isMessageLoopRunning = !1, taskTimeoutID = -1, frameInterval = 5, startTime = -1, schedulePerformWorkUntilDeadline, channel, port, $unstable_IdlePriority = 5, $unstable_ImmediatePriority = 1, $unstable_LowPriority = 4, $unstable_NormalPriority = 3, $unstable_Profiling = null, $unstable_UserBlockingPriority = 2, $unstable_cancelCallback = function(task) {
  task.callback = null;
}, $unstable_forceFrameRate = function(fps) {
  0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1000 / fps) : 5;
}, $unstable_getCurrentPriorityLevel = function() {
  return currentPriorityLevel;
}, $unstable_next = function(eventHandler) {
  switch (currentPriorityLevel) {
    case 1:
    case 2:
    case 3:
      var priorityLevel = 3;
      break;
    default:
      priorityLevel = currentPriorityLevel;
  }
  var previousPriorityLevel = currentPriorityLevel;
  currentPriorityLevel = priorityLevel;
  try {
    return eventHandler();
  } finally {
    currentPriorityLevel = previousPriorityLevel;
  }
}, $unstable_requestPaint = function() {
  needsPaint = !0;
}, $unstable_runWithPriority = function(priorityLevel, eventHandler) {
  switch (priorityLevel) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
      break;
    default:
      priorityLevel = 3;
  }
  var previousPriorityLevel = currentPriorityLevel;
  currentPriorityLevel = priorityLevel;
  try {
    return eventHandler();
  } finally {
    currentPriorityLevel = previousPriorityLevel;
  }
}, $unstable_scheduleCallback = function(priorityLevel, callback, options) {
  var currentTime = exports_scheduler_production.unstable_now();
  switch (typeof options === "object" && options !== null ? (options = options.delay, options = typeof options === "number" && 0 < options ? currentTime + options : currentTime) : options = currentTime, priorityLevel) {
    case 1:
      var timeout = -1;
      break;
    case 2:
      timeout = 250;
      break;
    case 5:
      timeout = 1073741823;
      break;
    case 4:
      timeout = 1e4;
      break;
    default:
      timeout = 5000;
  }
  return timeout = options + timeout, priorityLevel = {
    id: taskIdCounter++,
    callback,
    priorityLevel,
    startTime: options,
    expirationTime: timeout,
    sortIndex: -1
  }, options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), peek(taskQueue) === null && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline()))), priorityLevel;
}, $unstable_shouldYield, $unstable_wrapCallback = function(callback) {
  var parentPriorityLevel = currentPriorityLevel;
  return function() {
    var previousPriorityLevel = currentPriorityLevel;
    currentPriorityLevel = parentPriorityLevel;
    try {
      return callback.apply(this, arguments);
    } finally {
      currentPriorityLevel = previousPriorityLevel;
    }
  };
};
var init_scheduler_production = __esm(() => {
  if (typeof performance === "object" && typeof performance.now === "function")
    localPerformance = performance, $unstable_now = function() {
      return localPerformance.now();
    };
  else
    localDate = Date, initialTime = localDate.now(), $unstable_now = function() {
      return localDate.now() - initialTime;
    };
  taskQueue = [], timerQueue = [], localSetTimeout = typeof setTimeout === "function" ? setTimeout : null, localClearTimeout = typeof clearTimeout === "function" ? clearTimeout : null, localSetImmediate = typeof setImmediate < "u" ? setImmediate : null;
  if (typeof localSetImmediate === "function")
    schedulePerformWorkUntilDeadline = function() {
      localSetImmediate(performWorkUntilDeadline);
    };
  else if (typeof MessageChannel < "u")
    channel = new MessageChannel, port = channel.port2, channel.port1.onmessage = performWorkUntilDeadline, schedulePerformWorkUntilDeadline = function() {
      port.postMessage(null);
    };
  else
    schedulePerformWorkUntilDeadline = function() {
      localSetTimeout(performWorkUntilDeadline, 0);
    };
  $unstable_shouldYield = shouldYieldToHost;
});

// viewer/node_modules/react-reconciler/cjs/react-reconciler.production.js
var require_react_reconciler_production = __commonJS(function(exports, module) {
  init_react_production();
  init_scheduler_production();
  module.exports = function($$$config) {
    function createFiber(tag, pendingProps, key, mode) {
      return new FiberNode(tag, pendingProps, key, mode);
    }
    function noop() {}
    function formatProdErrorMessage(code) {
      var url = "https://react.dev/errors/" + code;
      if (1 < arguments.length) {
        url += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var i = 2;i < arguments.length; i++)
          url += "&args[]=" + encodeURIComponent(arguments[i]);
      }
      return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function getNearestMountedFiber(fiber) {
      for (var node = fiber, nextNode = node;nextNode && !nextNode.alternate; )
        node = nextNode, (node.flags & 4098) !== 0 && (fiber = node.return), nextNode = node.return;
      for (;node.return; )
        node = node.return;
      return node.tag === 3 ? fiber : null;
    }
    function assertIsMounted(fiber) {
      if (getNearestMountedFiber(fiber) !== fiber)
        throw Error(formatProdErrorMessage(188));
    }
    function findCurrentFiberUsingSlowPath(fiber) {
      var alternate = fiber.alternate;
      if (!alternate) {
        if (alternate = getNearestMountedFiber(fiber), alternate === null)
          throw Error(formatProdErrorMessage(188));
        return alternate !== fiber ? null : fiber;
      }
      for (var a = fiber, b = alternate;; ) {
        var parentA = a.return;
        if (parentA === null)
          break;
        var parentB = parentA.alternate;
        if (parentB === null) {
          if (b = parentA.return, b !== null) {
            a = b;
            continue;
          }
          break;
        }
        if (parentA.child === parentB.child) {
          for (parentB = parentA.child;parentB; ) {
            if (parentB === a)
              return assertIsMounted(parentA), fiber;
            if (parentB === b)
              return assertIsMounted(parentA), alternate;
            parentB = parentB.sibling;
          }
          throw Error(formatProdErrorMessage(188));
        }
        if (a.return !== b.return)
          a = parentA, b = parentB;
        else {
          for (var didFindChild = !1, child$0 = parentA.child;child$0; ) {
            if (child$0 === a) {
              didFindChild = !0, a = parentA, b = parentB;
              break;
            }
            if (child$0 === b) {
              didFindChild = !0, b = parentA, a = parentB;
              break;
            }
            child$0 = child$0.sibling;
          }
          if (!didFindChild) {
            for (child$0 = parentB.child;child$0; ) {
              if (child$0 === a) {
                didFindChild = !0, a = parentB, b = parentA;
                break;
              }
              if (child$0 === b) {
                didFindChild = !0, b = parentB, a = parentA;
                break;
              }
              child$0 = child$0.sibling;
            }
            if (!didFindChild)
              throw Error(formatProdErrorMessage(189));
          }
        }
        if (a.alternate !== b)
          throw Error(formatProdErrorMessage(190));
      }
      if (a.tag !== 3)
        throw Error(formatProdErrorMessage(188));
      return a.stateNode.current === a ? fiber : alternate;
    }
    function findCurrentHostFiberImpl(node) {
      var tag = node.tag;
      if (tag === 5 || tag === 26 || tag === 27 || tag === 6)
        return node;
      for (node = node.child;node !== null; ) {
        if (tag = findCurrentHostFiberImpl(node), tag !== null)
          return tag;
        node = node.sibling;
      }
      return null;
    }
    function findCurrentHostFiberWithNoPortalsImpl(node) {
      var tag = node.tag;
      if (tag === 5 || tag === 26 || tag === 27 || tag === 6)
        return node;
      for (node = node.child;node !== null; ) {
        if (node.tag !== 4 && (tag = findCurrentHostFiberWithNoPortalsImpl(node), tag !== null))
          return tag;
        node = node.sibling;
      }
      return null;
    }
    function getIteratorFn(maybeIterable) {
      if (maybeIterable === null || typeof maybeIterable !== "object")
        return null;
      return maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"], typeof maybeIterable === "function" ? maybeIterable : null;
    }
    function getComponentNameFromType(type) {
      if (type == null)
        return null;
      if (typeof type === "function")
        return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
      if (typeof type === "string")
        return type;
      switch (type) {
        case REACT_FRAGMENT_TYPE:
          return "Fragment";
        case REACT_PROFILER_TYPE:
          return "Profiler";
        case REACT_STRICT_MODE_TYPE:
          return "StrictMode";
        case REACT_SUSPENSE_TYPE:
          return "Suspense";
        case REACT_SUSPENSE_LIST_TYPE:
          return "SuspenseList";
        case REACT_ACTIVITY_TYPE:
          return "Activity";
        case REACT_VIEW_TRANSITION_TYPE:
          return "ViewTransition";
      }
      if (typeof type === "object")
        switch (type.$$typeof) {
          case REACT_PORTAL_TYPE:
            return "Portal";
          case REACT_CONTEXT_TYPE:
            return type.displayName || "Context";
          case REACT_CONSUMER_TYPE:
            return (type._context.displayName || "Context") + ".Consumer";
          case REACT_FORWARD_REF_TYPE:
            var innerType = type.render;
            return type = type.displayName, type || (type = innerType.displayName || innerType.name || "", type = type !== "" ? "ForwardRef(" + type + ")" : "ForwardRef"), type;
          case REACT_MEMO_TYPE:
            return innerType = type.displayName || null, innerType !== null ? innerType : getComponentNameFromType(type.type) || "Memo";
          case REACT_LAZY_TYPE:
            innerType = type._payload, type = type._init;
            try {
              return getComponentNameFromType(type(innerType));
            } catch (x) {}
        }
      return null;
    }
    function createCursor(defaultValue) {
      return { current: defaultValue };
    }
    function pop(cursor) {
      0 > index$jscomp$0 || (cursor.current = valueStack[index$jscomp$0], valueStack[index$jscomp$0] = null, index$jscomp$0--);
    }
    function push(cursor, value) {
      index$jscomp$0++, valueStack[index$jscomp$0] = cursor.current, cursor.current = value;
    }
    function clz32Fallback(x) {
      return x >>>= 0, x === 0 ? 32 : 31 - (log$1(x) / LN2 | 0) | 0;
    }
    function getHighestPriorityLanes(lanes) {
      var pendingSyncLanes = lanes & 42;
      if (pendingSyncLanes !== 0)
        return pendingSyncLanes;
      switch (lanes & -lanes) {
        case 1:
          return 1;
        case 2:
          return 2;
        case 4:
          return 4;
        case 8:
          return 8;
        case 16:
          return 16;
        case 32:
          return 32;
        case 64:
          return 64;
        case 128:
          return 128;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
          return lanes & -lanes;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return lanes & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return lanes & 62914560;
        case 67108864:
          return 67108864;
        case 134217728:
          return 134217728;
        case 268435456:
          return 268435456;
        case 536870912:
          return 536870912;
        case 1073741824:
          return 0;
        default:
          return lanes;
      }
    }
    function getNextLanes(root, wipLanes, rootHasPendingCommit) {
      var pendingLanes = root.pendingLanes;
      if (pendingLanes === 0)
        return 0;
      var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
      root = root.warmLanes;
      var nonIdlePendingLanes = pendingLanes & 134217727;
      return nonIdlePendingLanes !== 0 ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, pendingLanes !== 0 ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, pingedLanes !== 0 ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, rootHasPendingCommit !== 0 && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, nonIdlePendingLanes !== 0 ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : pingedLanes !== 0 ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, rootHasPendingCommit !== 0 && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit)))), nextLanes === 0 ? 0 : wipLanes !== 0 && wipLanes !== nextLanes && (wipLanes & suspendedLanes) === 0 && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || suspendedLanes === 32 && (rootHasPendingCommit & 4194048) !== 0) ? wipLanes : nextLanes;
    }
    function checkIfRootIsPrerendering(root, renderLanes) {
      return (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes) === 0;
    }
    function getEntangledLanes(root, renderLanes) {
      (renderLanes & 8) !== 0 && (renderLanes |= renderLanes & 32);
      var allEntangledLanes = root.entangledLanes;
      if (allEntangledLanes !== 0)
        for (root = root.entanglements, allEntangledLanes &= renderLanes;0 < allEntangledLanes; ) {
          var index$2 = 31 - clz32(allEntangledLanes), lane = 1 << index$2;
          renderLanes |= root[index$2], allEntangledLanes &= ~lane;
        }
      return renderLanes;
    }
    function computeExpirationTime(lane, currentTime) {
      switch (lane) {
        case 1:
        case 2:
        case 4:
        case 8:
        case 64:
          return currentTime + 250;
        case 16:
        case 32:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return currentTime + 5000;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return -1;
        case 67108864:
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
          return -1;
        default:
          return -1;
      }
    }
    function claimNextRetryLane() {
      var lane = nextRetryLane;
      return nextRetryLane <<= 1, (nextRetryLane & 62914560) === 0 && (nextRetryLane = 4194304), lane;
    }
    function createLaneMap(initial) {
      for (var laneMap = [], i = 0;31 > i; i++)
        laneMap.push(initial);
      return laneMap;
    }
    function markRootUpdated$1(root, updateLane) {
      root.pendingLanes |= updateLane, updateLane !== 268435456 && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
    }
    function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
      var previouslyPendingLanes = root.pendingLanes;
      root.pendingLanes = remainingLanes, root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0, root.expiredLanes &= remainingLanes, root.entangledLanes &= remainingLanes, root.errorRecoveryDisabledLanes &= remainingLanes, root.shellSuspendCounter = 0;
      var { entanglements, expirationTimes, hiddenUpdates } = root;
      for (remainingLanes = previouslyPendingLanes & ~remainingLanes;0 < remainingLanes; ) {
        var index$5 = 31 - clz32(remainingLanes), lane = 1 << index$5;
        entanglements[index$5] = 0, expirationTimes[index$5] = -1;
        var hiddenUpdatesForLane = hiddenUpdates[index$5];
        if (hiddenUpdatesForLane !== null)
          for (hiddenUpdates[index$5] = null, index$5 = 0;index$5 < hiddenUpdatesForLane.length; index$5++) {
            var update = hiddenUpdatesForLane[index$5];
            update !== null && (update.lane &= -536870913);
          }
        remainingLanes &= ~lane;
      }
      spawnedLane !== 0 && markSpawnedDeferredLane(root, spawnedLane, 0), suspendedRetryLanes !== 0 && updatedLanes === 0 && root.tag !== 0 && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
    }
    function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
      root.pendingLanes |= spawnedLane, root.suspendedLanes &= ~spawnedLane;
      var spawnedLaneIndex = 31 - clz32(spawnedLane);
      root.entangledLanes |= spawnedLane, root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 1073741824 | entangledLanes & 261930;
    }
    function markRootEntangled(root, entangledLanes) {
      var rootEntangledLanes = root.entangledLanes |= entangledLanes;
      for (root = root.entanglements;rootEntangledLanes; ) {
        var index$6 = 31 - clz32(rootEntangledLanes), lane = 1 << index$6;
        lane & entangledLanes | root[index$6] & entangledLanes && (root[index$6] |= entangledLanes), rootEntangledLanes &= ~lane;
      }
    }
    function getBumpedLaneForHydration(root, renderLanes) {
      var renderLane = renderLanes & -renderLanes;
      return renderLane = (renderLane & 42) !== 0 ? 1 : getBumpedLaneForHydrationByLane(renderLane), (renderLane & (root.suspendedLanes | renderLanes)) !== 0 ? 0 : renderLane;
    }
    function getBumpedLaneForHydrationByLane(lane) {
      switch (lane) {
        case 2:
          lane = 1;
          break;
        case 8:
          lane = 4;
          break;
        case 32:
          lane = 16;
          break;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          lane = 128;
          break;
        case 268435456:
          lane = 134217728;
          break;
        default:
          lane = 0;
      }
      return lane;
    }
    function lanesToEventPriority(lanes) {
      return lanes &= -lanes, 2 < lanes ? 8 < lanes ? (lanes & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
    }
    function setIsStrictModeForDevtools(newIsStrictMode) {
      if (typeof log2 === "function" && unstable_setDisableYieldValue2(newIsStrictMode), injectedHook && typeof injectedHook.setStrictMode === "function")
        try {
          injectedHook.setStrictMode(rendererID, newIsStrictMode);
        } catch (err) {}
    }
    function getViewTransitionName(props, instance) {
      if (props.name != null && props.name !== "auto")
        return props.name;
      if (instance.autoName !== null)
        return instance.autoName;
      props = pendingEffectsRoot.identifierPrefix;
      var globalClientId = globalClientIdCounter$1++;
      return props = "_" + props + "t_" + globalClientId.toString(32) + "_", instance.autoName = props;
    }
    function getClassNameByType(classByType) {
      if (classByType == null || typeof classByType === "string")
        return classByType;
      var className = null, activeTypes = pendingTransitionTypes;
      if (activeTypes !== null)
        for (var i = 0;i < activeTypes.length; i++) {
          var match = classByType[activeTypes[i]];
          if (match != null) {
            if (match === "none")
              return "none";
            className = className == null ? match : className + (" " + match);
          }
        }
      return className == null ? classByType.default : className;
    }
    function getViewTransitionClassName(defaultClass, eventClass) {
      return defaultClass = getClassNameByType(defaultClass), eventClass = getClassNameByType(eventClass), eventClass == null ? defaultClass === "auto" ? null : defaultClass : eventClass === "auto" ? null : eventClass;
    }
    function is(x, y) {
      return x === y && (x !== 0 || 1 / x === 1 / y) || x !== x && y !== y;
    }
    function describeBuiltInComponentFrame(name) {
      if (prefix === void 0)
        try {
          throw Error();
        } catch (x) {
          var match = x.stack.trim().match(/\n( *(at )?)/);
          prefix = match && match[1] || "", suffix = -1 < x.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
        }
      return `
` + prefix + name + suffix;
    }
    function describeNativeComponentFrame(fn, construct) {
      if (!fn || reentry)
        return "";
      reentry = !0;
      var previousPrepareStackTrace = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var RunInRootFrame = {
          DetermineComponentFrameRoot: function() {
            try {
              if (construct) {
                var Fake = function() {
                  throw Error();
                };
                if (Object.defineProperty(Fake.prototype, "props", {
                  set: function() {
                    throw Error();
                  }
                }), typeof Reflect === "object" && Reflect.construct) {
                  try {
                    Reflect.construct(Fake, []);
                  } catch (x) {
                    var control = x;
                  }
                  Reflect.construct(fn, [], Fake);
                } else {
                  try {
                    Fake.call();
                  } catch (x$8) {
                    control = x$8;
                  }
                  Fake = !1;
                  try {
                    var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
                    Object.defineProperty(fn.prototype, "props", {
                      configurable: !0,
                      set: function() {
                        throw Error();
                      }
                    }), Fake = !0, new fn;
                  } finally {
                    Fake && (prevProps !== void 0 ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
                  }
                }
              } else {
                try {
                  throw Error();
                } catch (x$9) {
                  control = x$9;
                }
                (Fake = fn()) && typeof Fake.catch === "function" && Fake.catch(function() {});
              }
            } catch (sample) {
              if (sample && control && typeof sample.stack === "string")
                return [sample.stack, control.stack];
            }
            return [null, null];
          }
        };
        RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
        namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
        var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
        if (sampleStack && controlStack) {
          var sampleLines = sampleStack.split(`
`), controlLines = controlStack.split(`
`);
          for (namePropDescriptor = RunInRootFrame = 0;RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
            RunInRootFrame++;
          for (;namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot"); )
            namePropDescriptor++;
          if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
            for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1;1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
              namePropDescriptor--;
          for (;1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
            if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
              if (RunInRootFrame !== 1 || namePropDescriptor !== 1)
                do
                  if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                    var frame = `
` + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                    return fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName)), frame;
                  }
                while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
              break;
            }
        }
      } finally {
        reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
      }
      return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
    }
    function describeFiber(fiber, childFiber) {
      switch (fiber.tag) {
        case 26:
        case 27:
        case 5:
          return describeBuiltInComponentFrame(fiber.type);
        case 16:
          return describeBuiltInComponentFrame("Lazy");
        case 13:
          return fiber.child !== childFiber && childFiber !== null ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
        case 19:
          return describeBuiltInComponentFrame("SuspenseList");
        case 0:
        case 15:
          return describeNativeComponentFrame(fiber.type, !1);
        case 11:
          return describeNativeComponentFrame(fiber.type.render, !1);
        case 1:
          return describeNativeComponentFrame(fiber.type, !0);
        case 31:
          return describeBuiltInComponentFrame("Activity");
        case 30:
          return describeBuiltInComponentFrame("ViewTransition");
        default:
          return "";
      }
    }
    function getStackByFiberInDevAndProd(workInProgress) {
      try {
        var info = "", previous = null;
        do
          info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
        while (workInProgress);
        return info;
      } catch (x) {
        return `
Error generating stack: ` + x.message + `
` + x.stack;
      }
    }
    function createCapturedValueAtFiber(value, source) {
      if (typeof value === "object" && value !== null) {
        var existing = CapturedStacks.get(value);
        if (existing !== void 0)
          return existing;
        return source = {
          value,
          source,
          stack: getStackByFiberInDevAndProd(source)
        }, CapturedStacks.set(value, source), source;
      }
      return {
        value,
        source,
        stack: getStackByFiberInDevAndProd(source)
      };
    }
    function pushTreeFork(workInProgress, totalChildren) {
      forkStack[forkStackIndex++] = treeForkCount, forkStack[forkStackIndex++] = treeForkProvider, treeForkProvider = workInProgress, treeForkCount = totalChildren;
    }
    function pushTreeId(workInProgress, totalChildren, index) {
      idStack[idStackIndex++] = treeContextId, idStack[idStackIndex++] = treeContextOverflow, idStack[idStackIndex++] = treeContextProvider, treeContextProvider = workInProgress;
      var baseIdWithLeadingBit = treeContextId;
      workInProgress = treeContextOverflow;
      var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
      baseIdWithLeadingBit &= ~(1 << baseLength), index += 1;
      var length = 32 - clz32(totalChildren) + baseLength;
      if (30 < length) {
        var numberOfOverflowBits = baseLength - baseLength % 5;
        length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32), baseIdWithLeadingBit >>= numberOfOverflowBits, baseLength -= numberOfOverflowBits, treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = length + workInProgress;
      } else
        treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
    }
    function pushMaterializedTreeId(workInProgress) {
      workInProgress.return !== null && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
    }
    function popTreeContext(workInProgress) {
      for (;workInProgress === treeForkProvider; )
        treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
      for (;workInProgress === treeContextProvider; )
        treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
    }
    function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
      idStack[idStackIndex++] = treeContextId, idStack[idStackIndex++] = treeContextOverflow, idStack[idStackIndex++] = treeContextProvider, treeContextId = suspendedContext.id, treeContextOverflow = suspendedContext.overflow, treeContextProvider = workInProgress;
    }
    function pushHostContainer(fiber, nextRootInstance) {
      push(rootInstanceStackCursor, nextRootInstance), push(contextFiberStackCursor, fiber), push(contextStackCursor, null), fiber = getRootHostContext(nextRootInstance), pop(contextStackCursor), push(contextStackCursor, fiber);
    }
    function popHostContainer() {
      pop(contextStackCursor), pop(contextFiberStackCursor), pop(rootInstanceStackCursor);
    }
    function pushHostContext(fiber) {
      var stateHook = fiber.memoizedState;
      stateHook !== null && (stateHook = stateHook.memoizedState, isPrimaryRenderer ? HostTransitionContext._currentValue = stateHook : HostTransitionContext._currentValue2 = stateHook, push(hostTransitionProviderCursor, fiber)), stateHook = contextStackCursor.current;
      var nextContext = getChildHostContext(stateHook, fiber.type);
      stateHook !== nextContext && (push(contextFiberStackCursor, fiber), push(contextStackCursor, nextContext));
    }
    function popHostContext(fiber) {
      contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor)), hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), isPrimaryRenderer ? HostTransitionContext._currentValue = NotPendingTransition : HostTransitionContext._currentValue2 = NotPendingTransition);
    }
    function throwOnHydrationMismatch(fiber) {
      var error = Error(formatProdErrorMessage(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
      throw queueHydrationError(createCapturedValueAtFiber(error, fiber)), HydrationMismatchException;
    }
    function prepareToHydrateHostInstance(fiber, hostContext) {
      if (!supportsHydration)
        throw Error(formatProdErrorMessage(175));
      hydrateInstance(fiber.stateNode, fiber.type, fiber.memoizedProps, hostContext, fiber) || throwOnHydrationMismatch(fiber, !0);
    }
    function popToNextHostParent(fiber) {
      for (hydrationParentFiber = fiber.return;hydrationParentFiber; )
        switch (hydrationParentFiber.tag) {
          case 5:
          case 31:
          case 13:
            rootOrSingletonContext = !1;
            return;
          case 27:
          case 3:
            rootOrSingletonContext = !0;
            return;
          default:
            hydrationParentFiber = hydrationParentFiber.return;
        }
    }
    function popHydrationState(fiber) {
      if (!supportsHydration || fiber !== hydrationParentFiber)
        return !1;
      if (!isHydrating)
        return popToNextHostParent(fiber), isHydrating = !0, !1;
      var tag = fiber.tag;
      if (supportsSingletons ? tag !== 3 && tag !== 27 && (tag !== 5 || shouldDeleteUnhydratedTailInstances(fiber.type) && !shouldSetTextContent(fiber.type, fiber.memoizedProps)) && nextHydratableInstance && throwOnHydrationMismatch(fiber) : tag !== 3 && (tag !== 5 || shouldDeleteUnhydratedTailInstances(fiber.type) && !shouldSetTextContent(fiber.type, fiber.memoizedProps)) && nextHydratableInstance && throwOnHydrationMismatch(fiber), popToNextHostParent(fiber), tag === 13) {
        if (!supportsHydration)
          throw Error(formatProdErrorMessage(316));
        if (fiber = fiber.memoizedState, fiber = fiber !== null ? fiber.dehydrated : null, !fiber)
          throw Error(formatProdErrorMessage(317));
        nextHydratableInstance = getNextHydratableInstanceAfterSuspenseInstance(fiber);
      } else if (tag === 31) {
        if (fiber = fiber.memoizedState, fiber = fiber !== null ? fiber.dehydrated : null, !fiber)
          throw Error(formatProdErrorMessage(317));
        nextHydratableInstance = getNextHydratableInstanceAfterActivityInstance(fiber);
      } else
        nextHydratableInstance = supportsSingletons && tag === 27 ? getNextHydratableSiblingAfterSingleton(fiber.type, nextHydratableInstance) : hydrationParentFiber ? getNextHydratableSibling(fiber.stateNode) : null;
      return !0;
    }
    function resetHydrationState() {
      supportsHydration && (nextHydratableInstance = hydrationParentFiber = null, isHydrating = !1);
    }
    function upgradeHydrationErrorsToRecoverable() {
      var queuedErrors = hydrationErrors;
      return queuedErrors !== null && (workInProgressRootRecoverableErrors === null ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null), queuedErrors;
    }
    function queueHydrationError(error) {
      hydrationErrors === null ? hydrationErrors = [error] : hydrationErrors.push(error);
    }
    function pushProvider(providerFiber, context, nextValue) {
      isPrimaryRenderer ? (push(valueCursor, context._currentValue), context._currentValue = nextValue) : (push(valueCursor, context._currentValue2), context._currentValue2 = nextValue);
    }
    function popProvider(context) {
      var currentValue = valueCursor.current;
      isPrimaryRenderer ? context._currentValue = currentValue : context._currentValue2 = currentValue, pop(valueCursor);
    }
    function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
      for (;parent !== null; ) {
        var alternate = parent.alternate;
        if ((parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, alternate !== null && (alternate.childLanes |= renderLanes)) : alternate !== null && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes), parent === propagationRoot)
          break;
        parent = parent.return;
      }
    }
    function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
      var fiber = workInProgress.child;
      fiber !== null && (fiber.return = workInProgress);
      for (;fiber !== null; ) {
        var list = fiber.dependencies;
        if (list !== null) {
          var nextFiber = fiber.child;
          list = list.firstContext;
          a:
            for (;list !== null; ) {
              var dependency = list;
              list = fiber;
              for (var i = 0;i < contexts.length; i++)
                if (dependency.context === contexts[i]) {
                  list.lanes |= renderLanes, dependency = list.alternate, dependency !== null && (dependency.lanes |= renderLanes), scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress), forcePropagateEntireTree || (nextFiber = null);
                  break a;
                }
              list = dependency.next;
            }
        } else if (fiber.tag === 18) {
          if (nextFiber = fiber.return, nextFiber === null)
            throw Error(formatProdErrorMessage(341));
          nextFiber.lanes |= renderLanes, list = nextFiber.alternate, list !== null && (list.lanes |= renderLanes), scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress), nextFiber = null;
        } else
          fiber.tag === 13 && fiber.memoizedState !== null && fiber.memoizedState.dehydrated === null ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, nextFiber !== null && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = nextFiber !== null ? nextFiber.sibling : null) : nextFiber = fiber.child;
        if (nextFiber !== null)
          nextFiber.return = fiber;
        else
          for (nextFiber = fiber;nextFiber !== null; ) {
            if (nextFiber === workInProgress) {
              nextFiber = null;
              break;
            }
            if (fiber = nextFiber.sibling, fiber !== null) {
              fiber.return = nextFiber.return, nextFiber = fiber;
              break;
            }
            nextFiber = nextFiber.return;
          }
        fiber = nextFiber;
      }
    }
    function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
      current = null;
      for (var parent = workInProgress, isInsidePropagationBailout = !1;parent !== null; ) {
        if (!isInsidePropagationBailout) {
          if ((parent.flags & 524288) !== 0)
            isInsidePropagationBailout = !0;
          else if ((parent.flags & 262144) !== 0)
            break;
        }
        if (parent.tag === 10) {
          var currentParent = parent.alternate;
          if (currentParent === null)
            throw Error(formatProdErrorMessage(387));
          if (currentParent = currentParent.memoizedProps, currentParent !== null) {
            var context = parent.type;
            objectIs(parent.pendingProps.value, currentParent.value) || (current !== null ? current.push(context) : current = [context]);
          }
        } else if (parent === hostTransitionProviderCursor.current) {
          if (currentParent = parent.alternate, currentParent === null)
            throw Error(formatProdErrorMessage(387));
          currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (current !== null ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
        }
        parent = parent.return;
      }
      return current !== null && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree), workInProgress.flags |= 262144, current !== null;
    }
    function checkIfContextChanged(currentDependencies) {
      for (currentDependencies = currentDependencies.firstContext;currentDependencies !== null; ) {
        var context = currentDependencies.context;
        if (!objectIs(isPrimaryRenderer ? context._currentValue : context._currentValue2, currentDependencies.memoizedValue))
          return !0;
        currentDependencies = currentDependencies.next;
      }
      return !1;
    }
    function prepareToReadContext(workInProgress) {
      currentlyRenderingFiber$1 = workInProgress, lastContextDependency = null, workInProgress = workInProgress.dependencies, workInProgress !== null && (workInProgress.firstContext = null);
    }
    function readContext(context) {
      return readContextForConsumer(currentlyRenderingFiber$1, context);
    }
    function readContextDuringReconciliation(consumer, context) {
      return currentlyRenderingFiber$1 === null && prepareToReadContext(consumer), readContextForConsumer(consumer, context);
    }
    function readContextForConsumer(consumer, context) {
      var value = isPrimaryRenderer ? context._currentValue : context._currentValue2;
      if (context = { context, memoizedValue: value, next: null }, lastContextDependency === null) {
        if (consumer === null)
          throw Error(formatProdErrorMessage(308));
        lastContextDependency = context, consumer.dependencies = { lanes: 0, firstContext: context }, consumer.flags |= 524288;
      } else
        lastContextDependency = lastContextDependency.next = context;
      return value;
    }
    function createCache() {
      return {
        controller: new AbortControllerLocal,
        data: /* @__PURE__ */ new Map,
        refCount: 0
      };
    }
    function releaseCache(cache) {
      cache.refCount--, cache.refCount === 0 && scheduleCallback$2(NormalPriority, function() {
        cache.controller.abort();
      });
    }
    function queueTransitionTypes(root, transitionTypes) {
      if ((root.pendingLanes & 4194048) !== 0) {
        var queued = root.transitionTypes;
        queued === null && (queued = root.transitionTypes = []);
        for (root = 0;root < transitionTypes.length; root++) {
          var transitionType = transitionTypes[root];
          queued.indexOf(transitionType) === -1 && queued.push(transitionType);
        }
      }
    }
    function claimQueuedTransitionTypes(root) {
      var claimed = root.transitionTypes;
      return root.transitionTypes = null, claimed;
    }
    function noop$1() {}
    function ensureRootIsScheduled(root) {
      root !== lastScheduledRoot && root.next === null && (lastScheduledRoot === null ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root), mightHavePendingSyncWork = !0, didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
    }
    function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
      if (!isFlushingWork && mightHavePendingSyncWork) {
        isFlushingWork = !0;
        do {
          var didPerformSomeWork = !1;
          for (var root = firstScheduledRoot;root !== null; ) {
            if (!onlyLegacy)
              if (syncTransitionLanes !== 0) {
                var pendingLanes = root.pendingLanes;
                if (pendingLanes === 0)
                  var JSCompiler_inline_result = 0;
                else {
                  var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
                  JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1, JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes), JSCompiler_inline_result = JSCompiler_inline_result & 201326741 ? JSCompiler_inline_result & 201326741 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
                }
                JSCompiler_inline_result !== 0 && (didPerformSomeWork = !0, performSyncWorkOnRoot(root, JSCompiler_inline_result));
              } else
                JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root, root === workInProgressRoot ? JSCompiler_inline_result : 0, root.cancelPendingCommit !== null || root.timeoutHandle !== noTimeout), (JSCompiler_inline_result & 3) === 0 || checkIfRootIsPrerendering(root, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root, JSCompiler_inline_result));
            root = root.next;
          }
        } while (didPerformSomeWork);
        isFlushingWork = !1;
      }
    }
    function processRootScheduleInImmediateTask() {
      processRootScheduleInMicrotask();
    }
    function processRootScheduleInMicrotask() {
      mightHavePendingSyncWork = didScheduleMicrotask = !1;
      var syncTransitionLanes = 0;
      currentEventTransitionLane !== 0 && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
      for (var currentTime = now(), prev = null, root = firstScheduledRoot;root !== null; ) {
        var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
        if (nextLanes === 0)
          root.next = null, prev === null ? firstScheduledRoot = next : prev.next = next, next === null && (lastScheduledRoot = prev);
        else if (prev = root, syncTransitionLanes !== 0 || (nextLanes & 3) !== 0)
          mightHavePendingSyncWork = !0;
        root = next;
      }
      pendingEffectsStatus !== 0 && pendingEffectsStatus !== 5 || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1), currentEventTransitionLane !== 0 && (currentEventTransitionLane = 0);
    }
    function scheduleTaskForRootDuringMicrotask(root, currentTime) {
      for (var { suspendedLanes, pingedLanes, expirationTimes } = root, lanes = root.pendingLanes & -62914561;0 < lanes; ) {
        var index$3 = 31 - clz32(lanes), lane = 1 << index$3, expirationTime = expirationTimes[index$3];
        if (expirationTime === -1) {
          if ((lane & suspendedLanes) === 0 || (lane & pingedLanes) !== 0)
            expirationTimes[index$3] = computeExpirationTime(lane, currentTime);
        } else
          expirationTime <= currentTime && (root.expiredLanes |= lane);
        lanes &= ~lane;
      }
      if (currentTime = workInProgressRoot, suspendedLanes = workInProgressRootRenderLanes, suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, root.cancelPendingCommit !== null || root.timeoutHandle !== noTimeout), pingedLanes = root.callbackNode, suspendedLanes === 0 || root === currentTime && (workInProgressSuspendedReason === 2 || workInProgressSuspendedReason === 9) || root.cancelPendingCommit !== null)
        return pingedLanes !== null && pingedLanes !== null && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
      if ((suspendedLanes & 3) === 0 || checkIfRootIsPrerendering(root, suspendedLanes)) {
        if (currentTime = suspendedLanes & -suspendedLanes, currentTime === root.callbackPriority)
          return currentTime;
        switch (pingedLanes !== null && cancelCallback$1(pingedLanes), lanesToEventPriority(suspendedLanes)) {
          case 2:
          case 8:
            suspendedLanes = UserBlockingPriority;
            break;
          case 32:
            suspendedLanes = NormalPriority$1;
            break;
          case 268435456:
            suspendedLanes = IdlePriority;
            break;
          default:
            suspendedLanes = NormalPriority$1;
        }
        return pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root), suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes), root.callbackPriority = currentTime, root.callbackNode = suspendedLanes, currentTime;
      }
      return pingedLanes !== null && pingedLanes !== null && cancelCallback$1(pingedLanes), root.callbackPriority = 2, root.callbackNode = null, 2;
    }
    function performWorkOnRootViaSchedulerTask(root, didTimeout) {
      if (pendingEffectsStatus !== 0 && pendingEffectsStatus !== 5)
        return root.callbackNode = null, root.callbackPriority = 0, null;
      var originalCallbackNode = root.callbackNode;
      if (flushPendingEffects() && root.callbackNode !== originalCallbackNode)
        return null;
      var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
      if (workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, root.cancelPendingCommit !== null || root.timeoutHandle !== noTimeout), workInProgressRootRenderLanes$jscomp$0 === 0)
        return null;
      return performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout), scheduleTaskForRootDuringMicrotask(root, now()), root.callbackNode != null && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
    }
    function performSyncWorkOnRoot(root, lanes) {
      if (flushPendingEffects())
        return null;
      performWorkOnRoot(root, lanes, !0);
    }
    function scheduleImmediateRootScheduleTask() {
      supportsMicrotasks ? scheduleMicrotask(function() {
        (executionContext & 6) !== 0 ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
      }) : scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask);
    }
    function requestTransitionLane() {
      if (currentEventTransitionLane === 0) {
        var actionScopeLane = currentEntangledLane;
        actionScopeLane === 0 && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, (nextTransitionUpdateLane & 261888) === 0 && (nextTransitionUpdateLane = 256)), currentEventTransitionLane = actionScopeLane;
      }
      return currentEventTransitionLane;
    }
    function entangleAsyncAction(transition, thenable) {
      if (currentEntangledListeners === null) {
        var entangledListeners = currentEntangledListeners = [];
        currentEntangledPendingCount = 0, currentEntangledLane = requestTransitionLane(), currentEntangledActionThenable = {
          status: "pending",
          value: void 0,
          then: function(resolve) {
            entangledListeners.push(resolve);
          }
        };
      }
      return currentEntangledPendingCount++, thenable.then(pingEngtangledActionScope, pingEngtangledActionScope), thenable;
    }
    function pingEngtangledActionScope() {
      if (--currentEntangledPendingCount === 0 && (entangledTransitionTypes = null, currentEntangledListeners !== null)) {
        currentEntangledActionThenable !== null && (currentEntangledActionThenable.status = "fulfilled");
        var listeners = currentEntangledListeners;
        currentEntangledListeners = null, currentEntangledLane = 0, currentEntangledActionThenable = null;
        for (var i = 0;i < listeners.length; i++)
          (0, listeners[i])();
      }
    }
    function chainThenableValue(thenable, result) {
      var listeners = [], thenableWithOverride = {
        status: "pending",
        value: null,
        reason: null,
        then: function(resolve) {
          listeners.push(resolve);
        }
      };
      return thenable.then(function() {
        thenableWithOverride.status = "fulfilled", thenableWithOverride.value = result;
        for (var i = 0;i < listeners.length; i++)
          (0, listeners[i])(result);
      }, function(error) {
        thenableWithOverride.status = "rejected", thenableWithOverride.reason = error;
        for (error = 0;error < listeners.length; error++)
          (0, listeners[error])(void 0);
      }), thenableWithOverride;
    }
    function peekCacheFromPool() {
      var cacheResumedFromPreviousRender = resumedCache.current;
      return cacheResumedFromPreviousRender !== null ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
    }
    function pushTransition(offscreenWorkInProgress, prevCachePool) {
      prevCachePool === null ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
    }
    function getSuspendedCache() {
      var cacheFromPool = peekCacheFromPool();
      return cacheFromPool === null ? null : {
        parent: isPrimaryRenderer ? CacheContext._currentValue : CacheContext._currentValue2,
        pool: cacheFromPool
      };
    }
    function shallowEqual(objA, objB) {
      if (objectIs(objA, objB))
        return !0;
      if (typeof objA !== "object" || objA === null || typeof objB !== "object" || objB === null)
        return !1;
      var keysA = Object.keys(objA), keysB = Object.keys(objB);
      if (keysA.length !== keysB.length)
        return !1;
      for (keysB = 0;keysB < keysA.length; keysB++) {
        var currentKey = keysA[keysB];
        if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey]))
          return !1;
      }
      return !0;
    }
    function isThenableResolved(thenable) {
      return thenable = thenable.status, thenable === "fulfilled" || thenable === "rejected";
    }
    function trackUsedThenable(thenableState, thenable, index) {
      switch (index = thenableState[index], index === void 0 ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index), thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          if (thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState === void 0 && !("reason" in thenable))
            throw Error(formatProdErrorMessage(600));
          throw thenableState;
        default:
          if (typeof thenable.status === "string")
            thenable.then(noop$1, noop$1);
          else {
            if (thenableState = workInProgressRoot, thenableState !== null && 100 < thenableState.shellSuspendCounter)
              throw Error(formatProdErrorMessage(482));
            thenableState = thenable, thenableState.status = "pending", thenableState.then(function(fulfilledValue) {
              if (thenable.status === "pending") {
                var fulfilledThenable = thenable;
                fulfilledThenable.status = "fulfilled", fulfilledThenable.value = fulfilledValue;
              }
            }, function(error) {
              if (thenable.status === "pending") {
                var rejectedThenable = thenable;
                rejectedThenable.status = "rejected", rejectedThenable.reason = error;
              }
            });
          }
          switch (thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
          }
          throw suspendedThenable = thenable, SuspenseException;
      }
    }
    function resolveLazy(lazyType) {
      try {
        var init = lazyType._init;
        return init(lazyType._payload);
      } catch (x) {
        if (x !== null && typeof x === "object" && typeof x.then === "function")
          throw suspendedThenable = x, SuspenseException;
        throw x;
      }
    }
    function getSuspendedThenable() {
      if (suspendedThenable === null)
        throw Error(formatProdErrorMessage(459));
      var thenable = suspendedThenable;
      return suspendedThenable = null, thenable;
    }
    function checkIfUseWrappedInAsyncCatch(rejectedReason) {
      if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException)
        throw Error(formatProdErrorMessage(483));
    }
    function unwrapThenable(thenable) {
      var index = thenableIndexCounter$1;
      return thenableIndexCounter$1 += 1, thenableState$1 === null && (thenableState$1 = []), trackUsedThenable(thenableState$1, thenable, index);
    }
    function coerceRef(workInProgress, element) {
      element = element.props.ref, workInProgress.ref = element !== void 0 ? element : null;
    }
    function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
      if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
        throw Error(formatProdErrorMessage(525));
      throw returnFiber = Object.prototype.toString.call(newChild), Error(formatProdErrorMessage(31, returnFiber === "[object Object]" ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
    }
    function createChildReconciler(shouldTrackSideEffects) {
      function deleteChild(returnFiber, childToDelete) {
        if (shouldTrackSideEffects) {
          var deletions = returnFiber.deletions;
          deletions === null ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
        }
      }
      function deleteRemainingChildren(returnFiber, currentFirstChild) {
        if (!shouldTrackSideEffects)
          return null;
        for (;currentFirstChild !== null; )
          deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
        return null;
      }
      function mapRemainingChildren(currentFirstChild) {
        for (var existingChildren = /* @__PURE__ */ new Map;currentFirstChild !== null; )
          currentFirstChild.key === null ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
        return existingChildren;
      }
      function useFiber(fiber, pendingProps) {
        return fiber = createWorkInProgress(fiber, pendingProps), fiber.index = 0, fiber.sibling = null, fiber;
      }
      function placeChild(newFiber, lastPlacedIndex, newIndex) {
        if (newFiber.index = newIndex, !shouldTrackSideEffects)
          return newFiber.flags |= 1048576, lastPlacedIndex;
        if (newIndex = newFiber.alternate, newIndex !== null)
          return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
        return newFiber.flags |= 134217730, lastPlacedIndex;
      }
      function placeSingleChild(newFiber) {
        return shouldTrackSideEffects && newFiber.alternate === null && (newFiber.flags |= 134217730), newFiber;
      }
      function updateTextNode(returnFiber, current, textContent, lanes) {
        if (current === null || current.tag !== 6)
          return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
        return current = useFiber(current, textContent), current.return = returnFiber, current;
      }
      function updateElement(returnFiber, current, element, lanes) {
        var elementType = element.type;
        if (elementType === REACT_FRAGMENT_TYPE)
          return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
        if (current !== null && (current.elementType === elementType || typeof elementType === "object" && elementType !== null && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type))
          return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
        return current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes), coerceRef(current, element), current.return = returnFiber, current;
      }
      function updatePortal(returnFiber, current, portal, lanes) {
        if (current === null || current.tag !== 4 || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation)
          return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
        return current = useFiber(current, portal.children || []), current.return = returnFiber, current;
      }
      function updateFragment(returnFiber, current, fragment, lanes, key) {
        if (current === null || current.tag !== 7)
          return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
        return current = useFiber(current, fragment), current.return = returnFiber, current;
      }
      function createChild(returnFiber, newChild, lanes) {
        if (typeof newChild === "string" && newChild !== "" || typeof newChild === "number" || typeof newChild === "bigint")
          return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
        if (typeof newChild === "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
            case REACT_PORTAL_TYPE:
              return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
          if (typeof newChild.then === "function")
            return createChild(returnFiber, unwrapThenable(newChild), lanes);
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function updateSlot(returnFiber, oldFiber, newChild, lanes) {
        var key = oldFiber !== null ? oldFiber.key : null;
        if (typeof newChild === "string" && newChild !== "" || typeof newChild === "number" || typeof newChild === "bigint")
          return key !== null ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
        if (typeof newChild === "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
            case REACT_PORTAL_TYPE:
              return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return key !== null ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
          if (typeof newChild.then === "function")
            return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
        if (typeof newChild === "string" && newChild !== "" || typeof newChild === "number" || typeof newChild === "bigint")
          return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
        if (typeof newChild === "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return existingChildren = existingChildren.get(newChild.key === null ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
            case REACT_PORTAL_TYPE:
              return existingChildren = existingChildren.get(newChild.key === null ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
          if (typeof newChild.then === "function")
            return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
        for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null;oldFiber !== null && newIdx < newChildren.length; newIdx++) {
          oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
          var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
          if (newFiber === null) {
            oldFiber === null && (oldFiber = nextOldFiber);
            break;
          }
          shouldTrackSideEffects && oldFiber && newFiber.alternate === null && deleteChild(returnFiber, oldFiber), currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber, previousNewFiber = newFiber, oldFiber = nextOldFiber;
        }
        if (newIdx === newChildren.length)
          return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        if (oldFiber === null) {
          for (;newIdx < newChildren.length; newIdx++)
            oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), oldFiber !== null && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
          return isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        }
        for (oldFiber = mapRemainingChildren(oldFiber);newIdx < newChildren.length; newIdx++)
          nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), nextOldFiber !== null && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, newFiber !== null && oldFiber.delete(newFiber.key === null ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
        return shouldTrackSideEffects && oldFiber.forEach(function(child) {
          return deleteChild(returnFiber, child);
        }), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
      }
      function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
        if (newChildren == null)
          throw Error(formatProdErrorMessage(151));
        for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next();oldFiber !== null && !step.done; newIdx++, step = newChildren.next()) {
          oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
          var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
          if (newFiber === null) {
            oldFiber === null && (oldFiber = nextOldFiber);
            break;
          }
          shouldTrackSideEffects && oldFiber && newFiber.alternate === null && deleteChild(returnFiber, oldFiber), currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber, previousNewFiber = newFiber, oldFiber = nextOldFiber;
        }
        if (step.done)
          return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        if (oldFiber === null) {
          for (;!step.done; newIdx++, step = newChildren.next())
            step = createChild(returnFiber, step.value, lanes), step !== null && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
          return isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        }
        for (oldFiber = mapRemainingChildren(oldFiber);!step.done; newIdx++, step = newChildren.next())
          step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), step !== null && (shouldTrackSideEffects && (nextOldFiber = step.alternate, nextOldFiber !== null && oldFiber.delete(nextOldFiber.key === null ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
        return shouldTrackSideEffects && oldFiber.forEach(function(child) {
          return deleteChild(returnFiber, child);
        }), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
      }
      function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
        if (typeof newChild === "object" && newChild !== null && newChild.type === REACT_FRAGMENT_TYPE && newChild.key === null && newChild.props.ref === void 0 && (newChild = newChild.props.children), typeof newChild === "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              a: {
                for (var key = newChild.key;currentFirstChild !== null; ) {
                  if (currentFirstChild.key === key) {
                    if (key = newChild.type, key === REACT_FRAGMENT_TYPE) {
                      if (currentFirstChild.tag === 7) {
                        deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild.props.children), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes;
                        break a;
                      }
                    } else if (currentFirstChild.elementType === key || typeof key === "object" && key !== null && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
                      deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild.props), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes;
                      break a;
                    }
                    deleteRemainingChildren(returnFiber, currentFirstChild);
                    break;
                  } else
                    deleteChild(returnFiber, currentFirstChild);
                  currentFirstChild = currentFirstChild.sibling;
                }
                newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
              }
              return placeSingleChild(returnFiber);
            case REACT_PORTAL_TYPE:
              a: {
                for (key = newChild.key;currentFirstChild !== null; ) {
                  if (currentFirstChild.key === key)
                    if (currentFirstChild.tag === 4 && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
                      deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild.children || []), lanes.return = returnFiber, returnFiber = lanes;
                      break a;
                    } else {
                      deleteRemainingChildren(returnFiber, currentFirstChild);
                      break;
                    }
                  else
                    deleteChild(returnFiber, currentFirstChild);
                  currentFirstChild = currentFirstChild.sibling;
                }
                lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes;
              }
              return placeSingleChild(returnFiber);
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
          }
          if (isArrayImpl(newChild))
            return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
          if (getIteratorFn(newChild)) {
            if (key = getIteratorFn(newChild), typeof key !== "function")
              throw Error(formatProdErrorMessage(150));
            return newChild = key.call(newChild), reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
          }
          if (typeof newChild.then === "function")
            return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return typeof newChild === "string" && newChild !== "" || typeof newChild === "number" || typeof newChild === "bigint" ? (newChild = "" + newChild, currentFirstChild !== null && currentFirstChild.tag === 6 ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
      }
      return function(returnFiber, currentFirstChild, newChild, lanes) {
        try {
          thenableIndexCounter$1 = 0;
          var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
          return thenableState$1 = null, firstChildFiber;
        } catch (x) {
          if (x === SuspenseException || x === SuspenseActionException)
            throw x;
          var fiber = createFiber(29, x, null, returnFiber.mode);
          return fiber.lanes = lanes, fiber.return = returnFiber, fiber;
        } finally {}
      };
    }
    function finishQueueingConcurrentUpdates() {
      for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0;i < endIndex; ) {
        var fiber = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var queue = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var update = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var lane = concurrentQueues[i];
        if (concurrentQueues[i++] = null, queue !== null && update !== null) {
          var pending = queue.pending;
          pending === null ? update.next = update : (update.next = pending.next, pending.next = update), queue.pending = update;
        }
        lane !== 0 && markUpdateLaneFromFiberToRoot(fiber, update, lane);
      }
    }
    function enqueueUpdate$1(fiber, queue, update, lane) {
      concurrentQueues[concurrentQueuesIndex++] = fiber, concurrentQueues[concurrentQueuesIndex++] = queue, concurrentQueues[concurrentQueuesIndex++] = update, concurrentQueues[concurrentQueuesIndex++] = lane, concurrentlyUpdatedLanes |= lane, fiber.lanes |= lane, fiber = fiber.alternate, fiber !== null && (fiber.lanes |= lane);
    }
    function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
      return enqueueUpdate$1(fiber, queue, update, lane), getRootForUpdatedFiber(fiber);
    }
    function enqueueConcurrentRenderForLane(fiber, lane) {
      return enqueueUpdate$1(fiber, null, null, lane), getRootForUpdatedFiber(fiber);
    }
    function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
      sourceFiber.lanes |= lane;
      var alternate = sourceFiber.alternate;
      alternate !== null && (alternate.lanes |= lane);
      for (var isHidden = !1, parent = sourceFiber.return;parent !== null; )
        parent.childLanes |= lane, alternate = parent.alternate, alternate !== null && (alternate.childLanes |= lane), parent.tag === 22 && (sourceFiber = parent.stateNode, sourceFiber === null || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
      return sourceFiber.tag === 3 ? (parent = sourceFiber.stateNode, isHidden && update !== null && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], alternate === null ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
    }
    function getRootForUpdatedFiber(sourceFiber) {
      if (50 < nestedUpdateCount)
        throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
      for (var parent = sourceFiber.return;parent !== null; )
        sourceFiber = parent, parent = sourceFiber.return;
      return sourceFiber.tag === 3 ? sourceFiber.stateNode : null;
    }
    function initializeUpdateQueue(fiber) {
      fiber.updateQueue = {
        baseState: fiber.memoizedState,
        firstBaseUpdate: null,
        lastBaseUpdate: null,
        shared: { pending: null, lanes: 0, hiddenCallbacks: null },
        callbacks: null
      };
    }
    function cloneUpdateQueue(current, workInProgress) {
      current = current.updateQueue, workInProgress.updateQueue === current && (workInProgress.updateQueue = {
        baseState: current.baseState,
        firstBaseUpdate: current.firstBaseUpdate,
        lastBaseUpdate: current.lastBaseUpdate,
        shared: current.shared,
        callbacks: null
      });
    }
    function createUpdate(lane) {
      return { lane, tag: 0, payload: null, callback: null, next: null };
    }
    function enqueueUpdate(fiber, update, lane) {
      var updateQueue = fiber.updateQueue;
      if (updateQueue === null)
        return null;
      if (updateQueue = updateQueue.shared, (executionContext & 2) !== 0) {
        var pending = updateQueue.pending;
        return pending === null ? update.next = update : (update.next = pending.next, pending.next = update), updateQueue.pending = update, update = getRootForUpdatedFiber(fiber), markUpdateLaneFromFiberToRoot(fiber, null, lane), update;
      }
      return enqueueUpdate$1(fiber, updateQueue, update, lane), getRootForUpdatedFiber(fiber);
    }
    function entangleTransitions(root, fiber, lane) {
      if (fiber = fiber.updateQueue, fiber !== null && (fiber = fiber.shared, (lane & 4194048) !== 0)) {
        var queueLanes = fiber.lanes;
        queueLanes &= root.pendingLanes, lane |= queueLanes, fiber.lanes = lane, markRootEntangled(root, lane);
      }
    }
    function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
      var queue = workInProgress.updateQueue, current = workInProgress.alternate;
      if (current !== null && (current = current.updateQueue, queue === current)) {
        var newFirst = null, newLast = null;
        if (queue = queue.firstBaseUpdate, queue !== null) {
          do {
            var clone = {
              lane: queue.lane,
              tag: queue.tag,
              payload: queue.payload,
              callback: null,
              next: null
            };
            newLast === null ? newFirst = newLast = clone : newLast = newLast.next = clone, queue = queue.next;
          } while (queue !== null);
          newLast === null ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
        } else
          newFirst = newLast = capturedUpdate;
        queue = {
          baseState: current.baseState,
          firstBaseUpdate: newFirst,
          lastBaseUpdate: newLast,
          shared: current.shared,
          callbacks: current.callbacks
        }, workInProgress.updateQueue = queue;
        return;
      }
      workInProgress = queue.lastBaseUpdate, workInProgress === null ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate, queue.lastBaseUpdate = capturedUpdate;
    }
    function suspendIfUpdateReadFromEntangledAsyncAction() {
      if (didReadFromEntangledAsyncAction) {
        var entangledActionThenable = currentEntangledActionThenable;
        if (entangledActionThenable !== null)
          throw entangledActionThenable;
      }
    }
    function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
      didReadFromEntangledAsyncAction = !1;
      var queue = workInProgress$jscomp$0.updateQueue;
      hasForceUpdate = !1;
      var { firstBaseUpdate, lastBaseUpdate } = queue, pendingQueue = queue.shared.pending;
      if (pendingQueue !== null) {
        queue.shared.pending = null;
        var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
        lastPendingUpdate.next = null, lastBaseUpdate === null ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate, lastBaseUpdate = lastPendingUpdate;
        var current = workInProgress$jscomp$0.alternate;
        current !== null && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (pendingQueue === null ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
      }
      if (firstBaseUpdate !== null) {
        var newState = queue.baseState;
        lastBaseUpdate = 0, current = firstPendingUpdate = lastPendingUpdate = null, pendingQueue = firstBaseUpdate;
        do {
          var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
          if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
            updateLane !== 0 && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0), current !== null && (current = current.next = {
              lane: 0,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: null,
              next: null
            });
            a: {
              var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
              updateLane = props;
              var instance = instance$jscomp$0;
              switch (update.tag) {
                case 1:
                  if (workInProgress = update.payload, typeof workInProgress === "function") {
                    newState = workInProgress.call(instance, newState, updateLane);
                    break a;
                  }
                  newState = workInProgress;
                  break a;
                case 3:
                  workInProgress.flags = workInProgress.flags & -65537 | 128;
                case 0:
                  if (workInProgress = update.payload, updateLane = typeof workInProgress === "function" ? workInProgress.call(instance, newState, updateLane) : workInProgress, updateLane === null || updateLane === void 0)
                    break a;
                  newState = assign({}, newState, updateLane);
                  break a;
                case 2:
                  hasForceUpdate = !0;
              }
            }
            updateLane = pendingQueue.callback, updateLane !== null && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, isHiddenUpdate === null ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
          } else
            isHiddenUpdate = {
              lane: updateLane,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: pendingQueue.callback,
              next: null
            }, current === null ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
          if (pendingQueue = pendingQueue.next, pendingQueue === null)
            if (pendingQueue = queue.shared.pending, pendingQueue === null)
              break;
            else
              isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
        } while (1);
        current === null && (lastPendingUpdate = newState), queue.baseState = lastPendingUpdate, queue.firstBaseUpdate = firstPendingUpdate, queue.lastBaseUpdate = current, firstBaseUpdate === null && (queue.shared.lanes = 0), workInProgressRootSkippedLanes |= lastBaseUpdate, workInProgress$jscomp$0.lanes = lastBaseUpdate, workInProgress$jscomp$0.memoizedState = newState;
      }
    }
    function callCallback(callback, context) {
      if (typeof callback !== "function")
        throw Error(formatProdErrorMessage(191, callback));
      callback.call(context);
    }
    function commitCallbacks(updateQueue, context) {
      var callbacks = updateQueue.callbacks;
      if (callbacks !== null)
        for (updateQueue.callbacks = null, updateQueue = 0;updateQueue < callbacks.length; updateQueue++)
          callCallback(callbacks[updateQueue], context);
    }
    function pushHiddenContext(fiber, context) {
      fiber = entangledRenderLanes, push(prevEntangledRenderLanesCursor, fiber), push(currentTreeHiddenStackCursor, context), entangledRenderLanes = fiber | context.baseLanes;
    }
    function reuseHiddenContextOnStack() {
      push(prevEntangledRenderLanesCursor, entangledRenderLanes), push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
    }
    function popHiddenContext() {
      entangledRenderLanes = prevEntangledRenderLanesCursor.current, pop(currentTreeHiddenStackCursor), pop(prevEntangledRenderLanesCursor);
    }
    function pushPrimaryTreeSuspenseHandler(handler) {
      var current = handler.alternate;
      push(suspenseStackCursor, suspenseStackCursor.current & 1), push(suspenseHandlerStackCursor, handler), shellBoundary === null && (current === null || currentTreeHiddenStackCursor.current !== null ? shellBoundary = handler : current.memoizedState !== null && (shellBoundary = handler));
    }
    function pushDehydratedActivitySuspenseHandler(fiber) {
      push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), shellBoundary === null && (shellBoundary = fiber);
    }
    function pushOffscreenSuspenseHandler(fiber) {
      fiber.tag === 22 ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), shellBoundary === null && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
    }
    function reuseSuspenseHandlerOnStack() {
      push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
    }
    function popSuspenseHandler(fiber) {
      pop(suspenseHandlerStackCursor), shellBoundary === fiber && (shellBoundary = null), pop(suspenseStackCursor);
    }
    function pushSuspenseListContext(fiber, newContext) {
      push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current), push(suspenseStackCursor, newContext);
    }
    function popSuspenseListContext(fiber) {
      pop(suspenseStackCursor), pop(suspenseHandlerStackCursor), shellBoundary === fiber && (shellBoundary = null);
    }
    function findFirstSuspended(row) {
      for (var node = row;node !== null; ) {
        if (node.tag === 13) {
          var state = node.memoizedState;
          if (state !== null && (state = state.dehydrated, state === null || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state)))
            return node;
        } else if (node.tag === 19 && node.memoizedProps.revealOrder !== "independent") {
          if ((node.flags & 128) !== 0)
            return node;
        } else if (node.child !== null) {
          node.child.return = node, node = node.child;
          continue;
        }
        if (node === row)
          break;
        for (;node.sibling === null; ) {
          if (node.return === null || node.return === row)
            return null;
          node = node.return;
        }
        node.sibling.return = node.return, node = node.sibling;
      }
      return null;
    }
    function throwInvalidHookError() {
      throw Error(formatProdErrorMessage(321));
    }
    function areHookInputsEqual(nextDeps, prevDeps) {
      if (prevDeps === null)
        return !1;
      for (var i = 0;i < prevDeps.length && i < nextDeps.length; i++)
        if (!objectIs(nextDeps[i], prevDeps[i]))
          return !1;
      return !0;
    }
    function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
      return renderLanes = nextRenderLanes, currentlyRenderingFiber = workInProgress, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.lanes = 0, ReactSharedInternals.H = current === null || current.memoizedState === null ? HooksDispatcherOnMount : HooksDispatcherOnUpdate, shouldDoubleInvokeUserFnsInHooksDEV = !1, nextRenderLanes = Component(props, secondArg), shouldDoubleInvokeUserFnsInHooksDEV = !1, didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg)), finishRenderingHooks(current), nextRenderLanes;
    }
    function finishRenderingHooks(current) {
      ReactSharedInternals.H = ContextOnlyDispatcher;
      var didRenderTooFewHooks = currentHook !== null && currentHook.next !== null;
      if (renderLanes = 0, workInProgressHook = currentHook = currentlyRenderingFiber = null, didScheduleRenderPhaseUpdate = !1, thenableIndexCounter = 0, thenableState = null, didRenderTooFewHooks)
        throw Error(formatProdErrorMessage(300));
      current === null || didReceiveUpdate || (current = current.dependencies, current !== null && checkIfContextChanged(current) && (didReceiveUpdate = !0));
    }
    function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
      currentlyRenderingFiber = workInProgress;
      var numberOfReRenders = 0;
      do {
        if (didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null), thenableIndexCounter = 0, didScheduleRenderPhaseUpdateDuringThisPass = !1, 25 <= numberOfReRenders)
          throw Error(formatProdErrorMessage(301));
        if (numberOfReRenders += 1, workInProgressHook = currentHook = null, workInProgress.updateQueue != null) {
          var children = workInProgress.updateQueue;
          children.lastEffect = null, children.events = null, children.stores = null, children.memoCache != null && (children.memoCache.index = 0);
        }
        ReactSharedInternals.H = HooksDispatcherOnRerender, children = Component(props, secondArg);
      } while (didScheduleRenderPhaseUpdateDuringThisPass);
      return children;
    }
    function TransitionAwareHostComponent() {
      var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
      return maybeThenable = typeof maybeThenable.then === "function" ? useThenable(maybeThenable) : maybeThenable, dispatcher = dispatcher.useState()[0], (currentHook !== null ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024), maybeThenable;
    }
    function checkDidRenderIdHook() {
      var didRenderIdHook = localIdCounter !== 0;
      return localIdCounter = 0, didRenderIdHook;
    }
    function bailoutHooks(current, workInProgress, lanes) {
      workInProgress.updateQueue = current.updateQueue, workInProgress.flags &= -2053, current.lanes &= ~lanes;
    }
    function resetHooksOnUnwind(workInProgress) {
      if (didScheduleRenderPhaseUpdate) {
        for (workInProgress = workInProgress.memoizedState;workInProgress !== null; ) {
          var queue = workInProgress.queue;
          queue !== null && (queue.pending = null), workInProgress = workInProgress.next;
        }
        didScheduleRenderPhaseUpdate = !1;
      }
      renderLanes = 0, workInProgressHook = currentHook = currentlyRenderingFiber = null, didScheduleRenderPhaseUpdateDuringThisPass = !1, thenableIndexCounter = localIdCounter = 0, thenableState = null;
    }
    function mountWorkInProgressHook() {
      var hook = {
        memoizedState: null,
        baseState: null,
        baseQueue: null,
        queue: null,
        next: null
      };
      return workInProgressHook === null ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook, workInProgressHook;
    }
    function updateWorkInProgressHook() {
      if (currentHook === null) {
        var nextCurrentHook = currentlyRenderingFiber.alternate;
        nextCurrentHook = nextCurrentHook !== null ? nextCurrentHook.memoizedState : null;
      } else
        nextCurrentHook = currentHook.next;
      var nextWorkInProgressHook = workInProgressHook === null ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
      if (nextWorkInProgressHook !== null)
        workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
      else {
        if (nextCurrentHook === null) {
          if (currentlyRenderingFiber.alternate === null)
            throw Error(formatProdErrorMessage(467));
          throw Error(formatProdErrorMessage(310));
        }
        currentHook = nextCurrentHook, nextCurrentHook = {
          memoizedState: currentHook.memoizedState,
          baseState: currentHook.baseState,
          baseQueue: currentHook.baseQueue,
          queue: currentHook.queue,
          next: null
        }, workInProgressHook === null ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
      }
      return workInProgressHook;
    }
    function createFunctionComponentUpdateQueue() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function useThenable(thenable) {
      var index = thenableIndexCounter;
      return thenableIndexCounter += 1, thenableState === null && (thenableState = []), thenable = trackUsedThenable(thenableState, thenable, index), index = currentlyRenderingFiber, (workInProgressHook === null ? index.memoizedState : workInProgressHook.next) === null && (index = index.alternate, ReactSharedInternals.H = index === null || index.memoizedState === null ? HooksDispatcherOnMount : HooksDispatcherOnUpdate), thenable;
    }
    function use(usable) {
      if (usable !== null && typeof usable === "object") {
        if (typeof usable.then === "function")
          return useThenable(usable);
        if (usable.$$typeof === REACT_RECOVERABLE_TYPE)
          return;
        if (usable.$$typeof === REACT_CONTEXT_TYPE)
          return readContext(usable);
      }
      throw Error(formatProdErrorMessage(438, String(usable)));
    }
    function useMemoCache(size) {
      var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
      if (updateQueue !== null && (memoCache = updateQueue.memoCache), memoCache == null) {
        var current = currentlyRenderingFiber.alternate;
        current !== null && (current = current.updateQueue, current !== null && (current = current.memoCache, current != null && (memoCache = {
          data: current.data.map(function(array) {
            return array.slice();
          }),
          index: 0
        })));
      }
      if (memoCache == null && (memoCache = { data: [], index: 0 }), updateQueue === null && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue), updateQueue.memoCache = memoCache, updateQueue = memoCache.data[memoCache.index], updateQueue === void 0)
        for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0;current < size; current++)
          updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
      return memoCache.index++, updateQueue;
    }
    function basicStateReducer(state, action) {
      return typeof action === "function" ? action(state) : action;
    }
    function updateReducer(reducer) {
      var hook = updateWorkInProgressHook();
      return updateReducerImpl(hook, currentHook, reducer);
    }
    function updateReducerImpl(hook, current, reducer) {
      var queue = hook.queue;
      if (queue === null)
        throw Error(formatProdErrorMessage(311));
      queue.lastRenderedReducer = reducer;
      var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
      if (pendingQueue !== null) {
        if (baseQueue !== null) {
          var baseFirst = baseQueue.next;
          baseQueue.next = pendingQueue.next, pendingQueue.next = baseFirst;
        }
        current.baseQueue = baseQueue = pendingQueue, queue.pending = null;
      }
      if (pendingQueue = hook.baseState, baseQueue === null)
        hook.memoizedState = pendingQueue;
      else {
        current = baseQueue.next;
        var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$53 = !1;
        do {
          var updateLane = update.lane & -536870913;
          if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
            var revertLane = update.revertLane;
            if (revertLane === 0)
              newBaseQueueLast !== null && (newBaseQueueLast = newBaseQueueLast.next = {
                lane: 0,
                revertLane: 0,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$53 = !0);
            else if ((renderLanes & revertLane) === revertLane) {
              update = update.next, revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$53 = !0);
              continue;
            } else
              updateLane = {
                lane: 0,
                revertLane: update.revertLane,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }, newBaseQueueLast === null ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
            updateLane = update.action, shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane), pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
          } else
            revertLane = {
              lane: updateLane,
              revertLane: update.revertLane,
              gesture: update.gesture,
              action: update.action,
              hasEagerState: update.hasEagerState,
              eagerState: update.eagerState,
              next: null
            }, newBaseQueueLast === null ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
          update = update.next;
        } while (update !== null && update !== current);
        if (newBaseQueueLast === null ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst, !objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$53 && (reducer = currentEntangledActionThenable, reducer !== null)))
          throw reducer;
        hook.memoizedState = pendingQueue, hook.baseState = baseFirst, hook.baseQueue = newBaseQueueLast, queue.lastRenderedState = pendingQueue;
      }
      return baseQueue === null && (queue.lanes = 0), [hook.memoizedState, queue.dispatch];
    }
    function rerenderReducer(reducer) {
      var hook = updateWorkInProgressHook(), queue = hook.queue;
      if (queue === null)
        throw Error(formatProdErrorMessage(311));
      queue.lastRenderedReducer = reducer;
      var { dispatch, pending: lastRenderPhaseUpdate } = queue, newState = hook.memoizedState;
      if (lastRenderPhaseUpdate !== null) {
        queue.pending = null;
        var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
        do
          newState = reducer(newState, update.action), update = update.next;
        while (update !== lastRenderPhaseUpdate);
        objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0), hook.memoizedState = newState, hook.baseQueue === null && (hook.baseState = newState), queue.lastRenderedState = newState;
      }
      return [newState, dispatch];
    }
    function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
      var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
      if (isHydrating$jscomp$0) {
        if (getServerSnapshot === void 0)
          throw Error(formatProdErrorMessage(407));
        getServerSnapshot = getServerSnapshot();
      } else
        getServerSnapshot = getSnapshot();
      var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
      if (snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0), hook = hook.queue, updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
        subscribe
      ]), subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || workInProgressHook !== null && (workInProgressHook.memoizedState.tag & 1) !== 0, pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null), subscribe) {
        if (fiber.flags |= 2048, workInProgressRoot === null)
          throw Error(formatProdErrorMessage(349));
        isHydrating$jscomp$0 || (renderLanes & 127) !== 0 || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
      }
      return getServerSnapshot;
    }
    function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
      fiber.flags |= 16384, fiber = { getSnapshot, value: renderedSnapshot }, getSnapshot = currentlyRenderingFiber.updateQueue, getSnapshot === null ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, renderedSnapshot === null ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
    }
    function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
      inst.value = nextSnapshot, inst.getSnapshot = getSnapshot, checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
    }
    function subscribeToStore(fiber, inst, subscribe) {
      return subscribe(function() {
        checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
      });
    }
    function checkIfSnapshotChanged(inst) {
      var latestGetSnapshot = inst.getSnapshot;
      inst = inst.value;
      try {
        var nextValue = latestGetSnapshot();
        return !objectIs(inst, nextValue);
      } catch (error) {
        return !0;
      }
    }
    function forceStoreRerender(fiber) {
      var root = enqueueConcurrentRenderForLane(fiber, 2);
      root !== null && scheduleUpdateOnFiber(root, fiber, 2);
    }
    function mountStateImpl(initialState) {
      var hook = mountWorkInProgressHook();
      if (typeof initialState === "function") {
        var initialStateInitializer = initialState;
        if (initialState = initialStateInitializer(), shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(!0);
          try {
            initialStateInitializer();
          } finally {
            setIsStrictModeForDevtools(!1);
          }
        }
      }
      return hook.memoizedState = hook.baseState = initialState, hook.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: basicStateReducer,
        lastRenderedState: initialState
      }, hook;
    }
    function updateOptimisticImpl(hook, current, passthrough, reducer) {
      return hook.baseState = passthrough, updateReducerImpl(hook, currentHook, typeof reducer === "function" ? reducer : basicStateReducer);
    }
    function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
      if (isRenderPhaseUpdate(fiber))
        throw Error(formatProdErrorMessage(485));
      if (fiber = actionQueue.action, fiber !== null) {
        var actionNode = {
          payload,
          action: fiber,
          next: null,
          isTransition: !0,
          status: "pending",
          value: null,
          reason: null,
          listeners: [],
          then: function(listener) {
            actionNode.listeners.push(listener);
          }
        };
        ReactSharedInternals.T !== null ? setPendingState(!0) : actionNode.isTransition = !1, setState(actionNode), setPendingState = actionQueue.pending, setPendingState === null ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
      }
    }
    function runActionStateAction(actionQueue, node) {
      var { action, payload } = node, prevState = actionQueue.state;
      if (node.isTransition) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = prevTransition !== null ? prevTransition.types : null, ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
          onStartTransitionFinish !== null && onStartTransitionFinish(currentTransition, returnValue), handleActionReturnValue(actionQueue, node, returnValue);
        } catch (error) {
          onActionError(actionQueue, node, error);
        } finally {
          prevTransition !== null && currentTransition.types !== null && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      } else
        try {
          prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
        } catch (error$57) {
          onActionError(actionQueue, node, error$57);
        }
    }
    function handleActionReturnValue(actionQueue, node, returnValue) {
      returnValue !== null && typeof returnValue === "object" && typeof returnValue.then === "function" ? returnValue.then(function(nextState) {
        onActionSuccess(actionQueue, node, nextState);
      }, function(error) {
        return onActionError(actionQueue, node, error);
      }) : onActionSuccess(actionQueue, node, returnValue);
    }
    function onActionSuccess(actionQueue, actionNode, nextState) {
      actionNode.status = "fulfilled", actionNode.value = nextState, notifyActionListeners(actionNode), actionQueue.state = nextState, actionNode = actionQueue.pending, actionNode !== null && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
    }
    function onActionError(actionQueue, actionNode, error) {
      var last = actionQueue.pending;
      if (actionQueue.pending = null, last !== null) {
        last = last.next;
        do
          actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
        while (actionNode !== last);
      }
      actionQueue.action = null;
    }
    function notifyActionListeners(actionNode) {
      actionNode = actionNode.listeners;
      for (var i = 0;i < actionNode.length; i++)
        (0, actionNode[i])();
    }
    function actionStateReducer(oldState, newState) {
      return newState;
    }
    function mountActionState(action, initialStateProp) {
      if (isHydrating) {
        var ssrFormState = workInProgressRoot.formState;
        if (ssrFormState !== null) {
          a: {
            var JSCompiler_inline_result = currentlyRenderingFiber;
            if (isHydrating) {
              if (nextHydratableInstance) {
                var markerInstance = canHydrateFormStateMarker(nextHydratableInstance, rootOrSingletonContext);
                if (markerInstance) {
                  nextHydratableInstance = getNextHydratableSibling(markerInstance), JSCompiler_inline_result = isFormStateMarkerMatching(markerInstance);
                  break a;
                }
              }
              throwOnHydrationMismatch(JSCompiler_inline_result);
            }
            JSCompiler_inline_result = !1;
          }
          JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
        }
      }
      ssrFormState = mountWorkInProgressHook(), ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp, JSCompiler_inline_result = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: actionStateReducer,
        lastRenderedState: initialStateProp
      }, ssrFormState.queue = JSCompiler_inline_result, ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result), JSCompiler_inline_result.dispatch = ssrFormState, JSCompiler_inline_result = mountStateImpl(!1);
      var setPendingState = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
      return JSCompiler_inline_result = mountWorkInProgressHook(), markerInstance = {
        state: initialStateProp,
        dispatch: null,
        action,
        pending: null
      }, JSCompiler_inline_result.queue = markerInstance, ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, markerInstance, setPendingState, ssrFormState), markerInstance.dispatch = ssrFormState, JSCompiler_inline_result.memoizedState = action, [initialStateProp, ssrFormState, !1];
    }
    function updateActionState(action) {
      var stateHook = updateWorkInProgressHook();
      return updateActionStateImpl(stateHook, currentHook, action);
    }
    function updateActionStateImpl(stateHook, currentStateHook, action) {
      if (currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0], stateHook = updateReducer(basicStateReducer)[0], typeof currentStateHook === "object" && currentStateHook !== null && typeof currentStateHook.then === "function")
        try {
          var state = useThenable(currentStateHook);
        } catch (x) {
          if (x === SuspenseException)
            throw SuspenseActionException;
          throw x;
        }
      else
        state = currentStateHook;
      currentStateHook = updateWorkInProgressHook();
      var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
      return action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null)), [state, dispatch, stateHook];
    }
    function actionStateActionEffect(actionQueue, action) {
      actionQueue.action = action;
    }
    function rerenderActionState(action) {
      var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
      if (currentStateHook !== null)
        return updateActionStateImpl(stateHook, currentStateHook, action);
      updateWorkInProgressHook(), stateHook = stateHook.memoizedState, currentStateHook = updateWorkInProgressHook();
      var dispatch = currentStateHook.queue.dispatch;
      return currentStateHook.memoizedState = action, [stateHook, dispatch, !1];
    }
    function pushSimpleEffect(tag, inst, create, deps) {
      return tag = { tag, create, deps, inst, next: null }, inst = currentlyRenderingFiber.updateQueue, inst === null && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst), create = inst.lastEffect, create === null ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag), tag;
    }
    function updateRef() {
      return updateWorkInProgressHook().memoizedState;
    }
    function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
      var hook = mountWorkInProgressHook();
      currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, deps === void 0 ? null : deps);
    }
    function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
      var hook = updateWorkInProgressHook();
      deps = deps === void 0 ? null : deps;
      var inst = hook.memoizedState.inst;
      currentHook !== null && deps !== null && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
    }
    function mountEffect(create, deps) {
      mountEffectImpl(8390656, 8, create, deps);
    }
    function updateEffect(create, deps) {
      updateEffectImpl(2048, 8, create, deps);
    }
    function useEffectEventImpl(payload) {
      currentlyRenderingFiber.flags |= 4;
      var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
      if (componentUpdateQueue === null)
        componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
      else {
        var events = componentUpdateQueue.events;
        events === null ? componentUpdateQueue.events = [payload] : events.push(payload);
      }
    }
    function updateEvent(callback) {
      var ref = updateWorkInProgressHook().memoizedState;
      return useEffectEventImpl({ ref, nextImpl: callback }), function() {
        if ((executionContext & 2) !== 0)
          throw Error(formatProdErrorMessage(440));
        return ref.impl.apply(void 0, arguments);
      };
    }
    function updateInsertionEffect(create, deps) {
      return updateEffectImpl(4, 2, create, deps);
    }
    function updateLayoutEffect(create, deps) {
      return updateEffectImpl(4, 4, create, deps);
    }
    function imperativeHandleEffect(create, ref) {
      if (typeof ref === "function") {
        create = create();
        var refCleanup = ref(create);
        return function() {
          typeof refCleanup === "function" ? refCleanup() : ref(null);
        };
      }
      if (ref !== null && ref !== void 0)
        return create = create(), ref.current = create, function() {
          ref.current = null;
        };
    }
    function updateImperativeHandle(ref, create, deps) {
      deps = deps !== null && deps !== void 0 ? deps.concat([ref]) : null, updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
    }
    function mountDebugValue() {}
    function updateCallback(callback, deps) {
      var hook = updateWorkInProgressHook();
      deps = deps === void 0 ? null : deps;
      var prevState = hook.memoizedState;
      if (deps !== null && areHookInputsEqual(deps, prevState[1]))
        return prevState[0];
      return hook.memoizedState = [callback, deps], callback;
    }
    function updateMemo(nextCreate, deps) {
      var hook = updateWorkInProgressHook();
      deps = deps === void 0 ? null : deps;
      var prevState = hook.memoizedState;
      if (deps !== null && areHookInputsEqual(deps, prevState[1]))
        return prevState[0];
      if (prevState = nextCreate(), shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(!0);
        try {
          nextCreate();
        } finally {
          setIsStrictModeForDevtools(!1);
        }
      }
      return hook.memoizedState = [prevState, deps], prevState;
    }
    function mountDeferredValueImpl(hook, value, initialValue) {
      if (initialValue === void 0 || (renderLanes & 1073741824) !== 0 && (workInProgressRootRenderLanes & 261930) === 0)
        return hook.memoizedState = value;
      return hook.memoizedState = initialValue, hook = requestDeferredLane(), currentlyRenderingFiber.lanes |= hook, workInProgressRootSkippedLanes |= hook, initialValue;
    }
    function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
      if (objectIs(value, prevValue))
        return value;
      if (currentTreeHiddenStackCursor.current !== null)
        return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
      if ((renderLanes & 106) === 0 || (renderLanes & 1073741824) !== 0 && (workInProgressRootRenderLanes & 261930) === 0)
        return didReceiveUpdate = !0, hook.memoizedState = value;
      return hook = requestDeferredLane(), currentlyRenderingFiber.lanes |= hook, workInProgressRootSkippedLanes |= hook, prevValue;
    }
    function startTransition(fiber, queue, pendingState, finishedState, callback) {
      var previousPriority = getCurrentUpdatePriority();
      setCurrentUpdatePriority(previousPriority !== 0 && 8 > previousPriority ? previousPriority : 8);
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      currentTransition.types = prevTransition !== null ? prevTransition.types : null, ReactSharedInternals.T = currentTransition, dispatchOptimisticSetState(fiber, !1, queue, pendingState);
      try {
        var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
        if (onStartTransitionFinish !== null && onStartTransitionFinish(currentTransition, returnValue), returnValue !== null && typeof returnValue === "object" && typeof returnValue.then === "function") {
          var thenableForFinishedState = chainThenableValue(returnValue, finishedState);
          dispatchSetStateInternal(fiber, queue, thenableForFinishedState, requestUpdateLane(fiber));
        } else
          dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
      } catch (error) {
        dispatchSetStateInternal(fiber, queue, { then: function() {}, status: "rejected", reason: error }, requestUpdateLane());
      } finally {
        setCurrentUpdatePriority(previousPriority), prevTransition !== null && currentTransition.types !== null && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    }
    function ensureFormComponentIsStateful(formFiber) {
      var existingStateHook = formFiber.memoizedState;
      if (existingStateHook !== null)
        return existingStateHook;
      existingStateHook = {
        memoizedState: NotPendingTransition,
        baseState: NotPendingTransition,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: NotPendingTransition
        },
        next: null
      };
      var initialResetState = {};
      return existingStateHook.next = {
        memoizedState: initialResetState,
        baseState: initialResetState,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: initialResetState
        },
        next: null
      }, formFiber.memoizedState = existingStateHook, formFiber = formFiber.alternate, formFiber !== null && (formFiber.memoizedState = existingStateHook), existingStateHook;
    }
    function useHostTransitionStatus() {
      return readContext(HostTransitionContext);
    }
    function updateId() {
      return updateWorkInProgressHook().memoizedState;
    }
    function updateRefresh() {
      return updateWorkInProgressHook().memoizedState;
    }
    function refreshCache(fiber) {
      for (var provider = fiber.return;provider !== null; ) {
        switch (provider.tag) {
          case 24:
          case 3:
            var lane = requestUpdateLane();
            fiber = createUpdate(lane);
            var root = enqueueUpdate(provider, fiber, lane);
            root !== null && (scheduleUpdateOnFiber(root, provider, lane), entangleTransitions(root, provider, lane)), provider = { cache: createCache() }, fiber.payload = provider;
            return;
        }
        provider = provider.return;
      }
    }
    function dispatchReducerAction(fiber, queue, action) {
      var lane = requestUpdateLane();
      action = {
        lane,
        revertLane: 0,
        gesture: null,
        action,
        hasEagerState: !1,
        eagerState: null,
        next: null
      }, isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), action !== null && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
    }
    function dispatchSetState(fiber, queue, action) {
      var lane = requestUpdateLane();
      dispatchSetStateInternal(fiber, queue, action, lane);
    }
    function dispatchSetStateInternal(fiber, queue, action, lane) {
      var update = {
        lane,
        revertLane: 0,
        gesture: null,
        action,
        hasEagerState: !1,
        eagerState: null,
        next: null
      };
      if (isRenderPhaseUpdate(fiber))
        enqueueRenderPhaseUpdate(queue, update);
      else {
        var alternate = fiber.alternate;
        if (fiber.lanes === 0 && (alternate === null || alternate.lanes === 0) && (alternate = queue.lastRenderedReducer, alternate !== null))
          try {
            var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
            if (update.hasEagerState = !0, update.eagerState = eagerState, objectIs(eagerState, currentState))
              return enqueueUpdate$1(fiber, queue, update, 0), workInProgressRoot === null && finishQueueingConcurrentUpdates(), !1;
          } catch (error) {} finally {}
        if (action = enqueueConcurrentHookUpdate(fiber, queue, update, lane), action !== null)
          return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
      }
      return !1;
    }
    function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
      if (action = {
        lane: 2,
        revertLane: requestTransitionLane(),
        gesture: null,
        action,
        hasEagerState: !1,
        eagerState: null,
        next: null
      }, isRenderPhaseUpdate(fiber)) {
        if (throwIfDuringRender)
          throw Error(formatProdErrorMessage(479));
      } else
        throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), throwIfDuringRender !== null && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
    }
    function isRenderPhaseUpdate(fiber) {
      var alternate = fiber.alternate;
      return fiber === currentlyRenderingFiber || alternate !== null && alternate === currentlyRenderingFiber;
    }
    function enqueueRenderPhaseUpdate(queue, update) {
      didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
      var pending = queue.pending;
      pending === null ? update.next = update : (update.next = pending.next, pending.next = update), queue.pending = update;
    }
    function entangleTransitionUpdate(root, queue, lane) {
      if ((lane & 4194048) !== 0) {
        var queueLanes = queue.lanes;
        queueLanes &= root.pendingLanes, lane |= queueLanes, queue.lanes = lane, markRootEntangled(root, lane);
      }
    }
    function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
      ctor = workInProgress.memoizedState, getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor), getDerivedStateFromProps = getDerivedStateFromProps === null || getDerivedStateFromProps === void 0 ? ctor : assign({}, ctor, getDerivedStateFromProps), workInProgress.memoizedState = getDerivedStateFromProps, workInProgress.lanes === 0 && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
    }
    function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
      return workInProgress = workInProgress.stateNode, typeof workInProgress.shouldComponentUpdate === "function" ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
    }
    function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
      workInProgress = instance.state, typeof instance.componentWillReceiveProps === "function" && instance.componentWillReceiveProps(newProps, nextContext), typeof instance.UNSAFE_componentWillReceiveProps === "function" && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext), instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
    }
    function resolveClassComponentProps(Component, baseProps) {
      var newProps = baseProps;
      if ("ref" in baseProps) {
        newProps = {};
        for (var propName in baseProps)
          propName !== "ref" && (newProps[propName] = baseProps[propName]);
      }
      if (Component = Component.defaultProps) {
        newProps === baseProps && (newProps = assign({}, newProps));
        for (var propName$59 in Component)
          newProps[propName$59] === void 0 && (newProps[propName$59] = Component[propName$59]);
      }
      return newProps;
    }
    function logUncaughtError(root, errorInfo) {
      try {
        var onUncaughtError = root.onUncaughtError;
        onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
      } catch (e) {
        setTimeout(function() {
          throw e;
        });
      }
    }
    function logCaughtError(root, boundary, errorInfo) {
      try {
        var onCaughtError = root.onCaughtError;
        onCaughtError(errorInfo.value, {
          componentStack: errorInfo.stack,
          errorBoundary: boundary.tag === 1 ? boundary.stateNode : null
        });
      } catch (e) {
        setTimeout(function() {
          throw e;
        });
      }
    }
    function createRootErrorUpdate(root, errorInfo, lane) {
      return lane = createUpdate(lane), lane.tag = 3, lane.payload = { element: null }, lane.callback = function() {
        logUncaughtError(root, errorInfo);
      }, lane;
    }
    function createClassErrorUpdate(lane) {
      return lane = createUpdate(lane), lane.tag = 3, lane;
    }
    function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
      var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
      if (typeof getDerivedStateFromError === "function") {
        var error = errorInfo.value;
        update.payload = function() {
          return getDerivedStateFromError(error);
        }, update.callback = function() {
          logCaughtError(root, fiber, errorInfo);
        };
      }
      var inst = fiber.stateNode;
      inst !== null && typeof inst.componentDidCatch === "function" && (update.callback = function() {
        logCaughtError(root, fiber, errorInfo), typeof getDerivedStateFromError !== "function" && (legacyErrorBoundariesThatAlreadyFailed === null ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
        var stack = errorInfo.stack;
        this.componentDidCatch(errorInfo.value, {
          componentStack: stack !== null ? stack : ""
        });
      });
    }
    function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
      if (sourceFiber.flags |= 32768, value !== null && typeof value === "object" && typeof value.then === "function") {
        if (returnFiber = sourceFiber.alternate, returnFiber !== null && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0), sourceFiber = suspenseHandlerStackCursor.current, sourceFiber !== null) {
          switch (sourceFiber.tag) {
            case 31:
            case 13:
            case 19:
              return shellBoundary === null ? renderDidSuspendDelayIfPossible() : sourceFiber.alternate === null && workInProgressRootExitStatus === 0 && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, returnFiber === null ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
            case 22:
              return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, returnFiber === null ? (returnFiber = {
                transitions: null,
                markerInstances: null,
                retryQueue: /* @__PURE__ */ new Set([value])
              }, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, sourceFiber === null ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
          }
          throw Error(formatProdErrorMessage(435, sourceFiber.tag));
        }
        return attachPingListener(root, value, rootRenderLanes), renderDidSuspendDelayIfPossible(), !1;
      }
      if (isHydrating)
        return returnFiber = suspenseHandlerStackCursor.current, returnFiber !== null ? ((returnFiber.flags & 65536) === 0 && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), {
          cause: value
        }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), workInProgressRootExitStatus !== 4 && (workInProgressRootExitStatus = 2)), !1;
      var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
      if (wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber), workInProgressRootConcurrentErrors === null ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError), workInProgressRootExitStatus !== 4 && (workInProgressRootExitStatus = 2), returnFiber === null)
        return !0;
      value = createCapturedValueAtFiber(value, sourceFiber), sourceFiber = returnFiber;
      do {
        switch (sourceFiber.tag) {
          case 3:
            return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
          case 1:
            if (returnFiber = sourceFiber.type, wrapperError = sourceFiber.stateNode, (sourceFiber.flags & 128) === 0 && (typeof returnFiber.getDerivedStateFromError === "function" || wrapperError !== null && typeof wrapperError.componentDidCatch === "function" && (legacyErrorBoundariesThatAlreadyFailed === null || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
              return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
            break;
          case 22:
            if (sourceFiber.memoizedState !== null)
              return sourceFiber.flags |= 65536, !1;
        }
        sourceFiber = sourceFiber.return;
      } while (sourceFiber !== null);
      return !1;
    }
    function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
      workInProgress.child = current === null ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
    }
    function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
      Component = Component.render;
      var ref = workInProgress.ref;
      if ("ref" in nextProps) {
        var propsWithoutRef = {};
        for (var key in nextProps)
          key !== "ref" && (propsWithoutRef[key] = nextProps[key]);
      } else
        propsWithoutRef = nextProps;
      if (prepareToReadContext(workInProgress), nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes), key = checkDidRenderIdHook(), current !== null && !didReceiveUpdate)
        return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
      return isHydrating && key && pushMaterializedTreeId(workInProgress), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, nextProps, renderLanes), workInProgress.child;
    }
    function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
      if (current === null) {
        var type = Component.type;
        if (typeof type === "function" && !shouldConstruct(type) && type.defaultProps === void 0 && Component.compare === null)
          return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
        return current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes), current.ref = workInProgress.ref, current.return = workInProgress, workInProgress.child = current;
      }
      if (type = current.child, !checkScheduledUpdateOrContext(current, renderLanes)) {
        var prevProps = type.memoizedProps;
        if (Component = Component.compare, Component = Component !== null ? Component : shallowEqual, Component(prevProps, nextProps) && current.ref === workInProgress.ref)
          return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
      }
      return workInProgress.flags |= 1, current = createWorkInProgress(type, nextProps), current.ref = workInProgress.ref, current.return = workInProgress, workInProgress.child = current;
    }
    function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
      if (current !== null) {
        var prevProps = current.memoizedProps;
        if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref)
          if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes))
            (current.flags & 131072) !== 0 && (didReceiveUpdate = !0);
          else
            return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
      }
      return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
    }
    function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
      var nextChildren = nextProps.children, prevState = current !== null ? current.memoizedState : null;
      if (current === null && workInProgress.stateNode === null && (workInProgress.stateNode = {
        _visibility: 1,
        _pendingMarkers: null,
        _retryCache: null,
        _transitions: null
      }), nextProps.mode === "hidden") {
        if ((workInProgress.flags & 128) !== 0) {
          if (prevState = prevState !== null ? prevState.baseLanes | renderLanes : renderLanes, current !== null) {
            nextProps = workInProgress.child = current.child;
            for (nextChildren = 0;nextProps !== null; )
              nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
            nextProps = nextChildren & ~prevState;
          } else
            nextProps = 0, workInProgress.child = null;
          return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
        }
        if ((renderLanes & 536870912) !== 0)
          workInProgress.memoizedState = { baseLanes: 0, cachePool: null }, current !== null && pushTransition(workInProgress, prevState !== null ? prevState.cachePool : null), prevState !== null ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
        else
          return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, prevState !== null ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
      } else
        prevState !== null ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (current !== null && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
      return reconcileChildren(current, workInProgress, nextChildren, renderLanes), workInProgress.child;
    }
    function bailoutOffscreenComponent(current, workInProgress) {
      return current !== null && current.tag === 22 || workInProgress.stateNode !== null || (workInProgress.stateNode = {
        _visibility: 1,
        _pendingMarkers: null,
        _retryCache: null,
        _transitions: null
      }), workInProgress.sibling;
    }
    function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
      var JSCompiler_inline_result = peekCacheFromPool();
      return JSCompiler_inline_result = JSCompiler_inline_result === null ? null : {
        parent: isPrimaryRenderer ? CacheContext._currentValue : CacheContext._currentValue2,
        pool: JSCompiler_inline_result
      }, workInProgress.memoizedState = {
        baseLanes: nextBaseLanes,
        cachePool: JSCompiler_inline_result
      }, current !== null && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress), current !== null && propagateParentContextChanges(current, workInProgress, renderLanes, !0), workInProgress.childLanes = remainingChildLanes, null;
    }
    function mountActivityChildren(workInProgress, nextProps) {
      return nextProps = mountWorkInProgressOffscreenFiber({ mode: nextProps.mode, children: nextProps.children }, workInProgress.mode), nextProps.ref = workInProgress.ref, workInProgress.child = nextProps, nextProps.return = workInProgress, nextProps;
    }
    function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
      return reconcileChildFibers(workInProgress, current.child, null, renderLanes), current = mountActivityChildren(workInProgress, workInProgress.pendingProps), current.flags |= 2, popSuspenseHandler(workInProgress), workInProgress.memoizedState = null, current;
    }
    function updateActivityComponent(current, workInProgress, renderLanes) {
      var nextProps = workInProgress.pendingProps, didSuspend = (workInProgress.flags & 128) !== 0;
      if (workInProgress.flags &= -129, current === null) {
        if (isHydrating) {
          if (nextProps.mode === "hidden")
            return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = { baseLanes: 0, cachePool: null }, bailoutOffscreenComponent(null, current);
          if (pushDehydratedActivitySuspenseHandler(workInProgress), (current = nextHydratableInstance) ? (current = canHydrateActivityInstance(current, rootOrSingletonContext), current !== null && (workInProgress.memoizedState = {
            dehydrated: current,
            treeContext: treeContextProvider !== null ? { id: treeContextId, overflow: treeContextOverflow } : null,
            retryLane: 536870912,
            hydrationErrors: null
          }, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null, current === null)
            throw throwOnHydrationMismatch(workInProgress);
          return workInProgress.lanes = 536870912, null;
        }
        return mountActivityChildren(workInProgress, nextProps);
      }
      var prevState = current.memoizedState;
      if (prevState !== null) {
        var dehydrated = prevState.dehydrated;
        if (pushDehydratedActivitySuspenseHandler(workInProgress), didSuspend)
          if (workInProgress.flags & 256)
            workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
          else if (workInProgress.memoizedState !== null)
            workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
          else
            throw Error(formatProdErrorMessage(558));
        else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = (renderLanes & current.childLanes) !== 0, didReceiveUpdate || didSuspend) {
          if (currentTreeHiddenStackCursor.current === null) {
            if (nextProps = workInProgressRoot, nextProps !== null && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), dehydrated !== 0 && dehydrated !== prevState.retryLane))
              throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
            renderDidSuspendDelayIfPossible();
          }
          workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
        } else
          current = prevState.treeContext, supportsHydration && (nextHydratableInstance = getFirstHydratableChildWithinActivityInstance(dehydrated), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, current !== null && restoreSuspendedTreeContext(workInProgress, current)), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 134221824;
        return workInProgress;
      }
      return current = createWorkInProgress(current.child, {
        mode: nextProps.mode,
        children: nextProps.children
      }), current.ref = workInProgress.ref, workInProgress.child = current, current.return = workInProgress, current;
    }
    function markRef(current, workInProgress) {
      var ref = workInProgress.ref;
      if (ref === null)
        current !== null && current.ref !== null && (workInProgress.flags |= 4194816);
      else {
        if (typeof ref !== "function" && typeof ref !== "object")
          throw Error(formatProdErrorMessage(284));
        if (current === null || current.ref !== ref)
          workInProgress.flags |= 4194816;
      }
    }
    function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
      if (prepareToReadContext(workInProgress), Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes), nextProps = checkDidRenderIdHook(), current !== null && !didReceiveUpdate)
        return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
      return isHydrating && nextProps && pushMaterializedTreeId(workInProgress), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.child;
    }
    function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
      if (prepareToReadContext(workInProgress), workInProgress.updateQueue = null, nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg), finishRenderingHooks(current), Component = checkDidRenderIdHook(), current !== null && !didReceiveUpdate)
        return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
      return isHydrating && Component && pushMaterializedTreeId(workInProgress), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, nextProps, renderLanes), workInProgress.child;
    }
    function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
      if (prepareToReadContext(workInProgress), workInProgress.stateNode === null) {
        var context = emptyContextObject, contextType = Component.contextType;
        typeof contextType === "object" && contextType !== null && (context = readContext(contextType)), context = new Component(nextProps, context), workInProgress.memoizedState = context.state !== null && context.state !== void 0 ? context.state : null, context.updater = classComponentUpdater, workInProgress.stateNode = context, context._reactInternals = workInProgress, context = workInProgress.stateNode, context.props = nextProps, context.state = workInProgress.memoizedState, context.refs = {}, initializeUpdateQueue(workInProgress), contextType = Component.contextType, context.context = typeof contextType === "object" && contextType !== null ? readContext(contextType) : emptyContextObject, context.state = workInProgress.memoizedState, contextType = Component.getDerivedStateFromProps, typeof contextType === "function" && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState), typeof Component.getDerivedStateFromProps === "function" || typeof context.getSnapshotBeforeUpdate === "function" || typeof context.UNSAFE_componentWillMount !== "function" && typeof context.componentWillMount !== "function" || (contextType = context.state, typeof context.componentWillMount === "function" && context.componentWillMount(), typeof context.UNSAFE_componentWillMount === "function" && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState), typeof context.componentDidMount === "function" && (workInProgress.flags |= 4194308), nextProps = !0;
      } else if (current === null) {
        context = workInProgress.stateNode;
        var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
        context.props = oldProps;
        var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
        contextType = emptyContextObject, typeof contextType$jscomp$0 === "object" && contextType$jscomp$0 !== null && (contextType = readContext(contextType$jscomp$0));
        var getDerivedStateFromProps = Component.getDerivedStateFromProps;
        contextType$jscomp$0 = typeof getDerivedStateFromProps === "function" || typeof context.getSnapshotBeforeUpdate === "function", unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps, contextType$jscomp$0 || typeof context.UNSAFE_componentWillReceiveProps !== "function" && typeof context.componentWillReceiveProps !== "function" || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType), hasForceUpdate = !1;
        var oldState = workInProgress.memoizedState;
        context.state = oldState, processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), oldContext = workInProgress.memoizedState, unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? (typeof getDerivedStateFromProps === "function" && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || typeof context.UNSAFE_componentWillMount !== "function" && typeof context.componentWillMount !== "function" || (typeof context.componentWillMount === "function" && context.componentWillMount(), typeof context.UNSAFE_componentWillMount === "function" && context.UNSAFE_componentWillMount()), typeof context.componentDidMount === "function" && (workInProgress.flags |= 4194308)) : (typeof context.componentDidMount === "function" && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : (typeof context.componentDidMount === "function" && (workInProgress.flags |= 4194308), nextProps = !1);
      } else {
        context = workInProgress.stateNode, cloneUpdateQueue(current, workInProgress), contextType = workInProgress.memoizedProps, contextType$jscomp$0 = resolveClassComponentProps(Component, contextType), context.props = contextType$jscomp$0, getDerivedStateFromProps = workInProgress.pendingProps, oldState = context.context, oldContext = Component.contextType, oldProps = emptyContextObject, typeof oldContext === "object" && oldContext !== null && (oldProps = readContext(oldContext)), unresolvedOldProps = Component.getDerivedStateFromProps, (oldContext = typeof unresolvedOldProps === "function" || typeof context.getSnapshotBeforeUpdate === "function") || typeof context.UNSAFE_componentWillReceiveProps !== "function" && typeof context.componentWillReceiveProps !== "function" || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps), hasForceUpdate = !1, oldState = workInProgress.memoizedState, context.state = oldState, processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction();
        var newState = workInProgress.memoizedState;
        contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || current !== null && current.dependencies !== null && checkIfContextChanged(current.dependencies) ? (typeof unresolvedOldProps === "function" && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || current !== null && current.dependencies !== null && checkIfContextChanged(current.dependencies)) ? (oldContext || typeof context.UNSAFE_componentWillUpdate !== "function" && typeof context.componentWillUpdate !== "function" || (typeof context.componentWillUpdate === "function" && context.componentWillUpdate(nextProps, newState, oldProps), typeof context.UNSAFE_componentWillUpdate === "function" && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), typeof context.componentDidUpdate === "function" && (workInProgress.flags |= 4), typeof context.getSnapshotBeforeUpdate === "function" && (workInProgress.flags |= 1024)) : (typeof context.componentDidUpdate !== "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), typeof context.getSnapshotBeforeUpdate !== "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : (typeof context.componentDidUpdate !== "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), typeof context.getSnapshotBeforeUpdate !== "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
      }
      return context = nextProps, markRef(current, workInProgress), nextProps = (workInProgress.flags & 128) !== 0, context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && typeof Component.getDerivedStateFromError !== "function" ? null : context.render(), workInProgress.flags |= 1, current !== null && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes), current;
    }
    function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
      return resetHydrationState(), workInProgress.flags |= 256, reconcileChildren(current, workInProgress, nextChildren, renderLanes), workInProgress.child;
    }
    function mountSuspenseOffscreenState(renderLanes) {
      return { baseLanes: renderLanes, cachePool: getSuspendedCache() };
    }
    function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
      return current = current !== null ? current.childLanes & ~renderLanes : 0, primaryTreeDidDefer && (current |= workInProgressDeferredLane), current;
    }
    function updateSuspenseComponent(current, workInProgress, renderLanes) {
      var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = (workInProgress.flags & 128) !== 0, JSCompiler_temp;
      if ((JSCompiler_temp = didSuspend) || (JSCompiler_temp = current !== null && current.memoizedState === null ? !1 : (suspenseStackCursor.current & 2) !== 0), JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129), JSCompiler_temp = (workInProgress.flags & 32) !== 0, workInProgress.flags &= -33, current === null) {
        if (isHydrating) {
          if (showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack(), (current = nextHydratableInstance) ? (current = canHydrateSuspenseInstance(current, rootOrSingletonContext), current !== null && (workInProgress.memoizedState = {
            dehydrated: current,
            treeContext: treeContextProvider !== null ? { id: treeContextId, overflow: treeContextOverflow } : null,
            retryLane: 536870912,
            hydrationErrors: null
          }, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null, current === null)
            throw throwOnHydrationMismatch(workInProgress);
          return isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912, null;
        }
        if (didSuspend = nextProps.children, nextProps = nextProps.fallback, showFallback)
          return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({ mode: "hidden", children: didSuspend }, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
        return pushPrimaryTreeSuspenseHandler(workInProgress), mountSuspensePrimaryChildren(workInProgress, didSuspend);
      }
      var prevState = current.memoizedState;
      if (prevState !== null) {
        var dehydrated$75 = prevState.dehydrated;
        if (dehydrated$75 !== null)
          return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$75, prevState, renderLanes);
      }
      if (showFallback)
        return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$75 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
          mode: "hidden",
          children: nextProps.children
        }), nextProps.subtreeFlags = prevState.subtreeFlags & 1206910976, dehydrated$75 !== null ? showFallback = createWorkInProgress(dehydrated$75, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, showFallback === null ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, didSuspend !== null ? (prevState = isPrimaryRenderer ? CacheContext._currentValue : CacheContext._currentValue2, didSuspend = didSuspend.parent !== prevState ? { parent: prevState, pool: prevState } : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
          baseLanes: showFallback.baseLanes | renderLanes,
          cachePool: didSuspend
        }), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
      return pushPrimaryTreeSuspenseHandler(workInProgress), renderLanes = current.child, current = renderLanes.sibling, renderLanes = createWorkInProgress(renderLanes, {
        mode: "visible",
        children: nextProps.children
      }), renderLanes.return = workInProgress, renderLanes.sibling = null, current !== null && (JSCompiler_temp = workInProgress.deletions, JSCompiler_temp === null ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current)), workInProgress.child = renderLanes, workInProgress.memoizedState = null, renderLanes;
    }
    function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
      return primaryChildren = mountWorkInProgressOffscreenFiber({ mode: "visible", children: primaryChildren }, workInProgress.mode), primaryChildren.return = workInProgress, workInProgress.child = primaryChildren;
    }
    function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
      return offscreenProps = createFiber(22, offscreenProps, null, mode), offscreenProps.lanes = 0, offscreenProps;
    }
    function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
      return reconcileChildFibers(workInProgress, current.child, null, renderLanes), current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children), current.flags |= 2, workInProgress.memoizedState = null, current;
    }
    function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
      if (didSuspend) {
        if (workInProgress.flags & 256)
          return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
        if (workInProgress.memoizedState !== null)
          return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
        return reuseSuspenseHandlerOnStack(), suspenseInstance = nextProps.fallback, suspenseState = workInProgress.mode, nextProps = mountWorkInProgressOffscreenFiber({ mode: "visible", children: nextProps.children }, suspenseState), suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null), suspenseInstance.flags |= 2, nextProps.return = workInProgress, suspenseInstance.return = workInProgress, nextProps.sibling = suspenseInstance, workInProgress.child = nextProps, reconcileChildFibers(workInProgress, current.child, null, renderLanes), nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
      }
      if (pushPrimaryTreeSuspenseHandler(workInProgress), isSuspenseInstanceFallback(suspenseInstance))
        return didPrimaryChildrenDefer = getSuspenseInstanceFallbackErrorDetails(suspenseInstance).digest, didPrimaryChildrenDefer !== "" && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({ value: nextProps, source: null, stack: null })), retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
      if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didPrimaryChildrenDefer = (renderLanes & current.childLanes) !== 0, didReceiveUpdate || didPrimaryChildrenDefer) {
        if (currentTreeHiddenStackCursor.current !== null)
          return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
        if (didPrimaryChildrenDefer = workInProgressRoot, didPrimaryChildrenDefer !== null && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), nextProps !== 0 && nextProps !== suspenseState.retryLane))
          throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
        return isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible(), retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
      }
      if (isSuspenseInstancePending(suspenseInstance))
        return workInProgress.flags |= 192, workInProgress.child = current.child, null;
      return current = suspenseState.treeContext, supportsHydration && (nextHydratableInstance = getFirstHydratableChildWithinSuspenseInstance(suspenseInstance), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, current !== null && restoreSuspendedTreeContext(workInProgress, current)), workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children), workInProgress.flags |= 134221824, workInProgress;
    }
    function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
      fiber.lanes |= renderLanes;
      var alternate = fiber.alternate;
      alternate !== null && (alternate.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
    }
    function findLastContentRow(firstChild) {
      for (var lastContentRow = null;firstChild !== null; ) {
        var currentRow = firstChild.alternate;
        currentRow !== null && findFirstSuspended(currentRow) === null && (lastContentRow = firstChild), firstChild = firstChild.sibling;
      }
      return lastContentRow;
    }
    function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
      var renderState = workInProgress.memoizedState;
      renderState === null ? workInProgress.memoizedState = {
        isBackwards,
        rendering: null,
        renderingStartTime: 0,
        last: lastContentRow,
        tail,
        tailMode,
        treeForkCount
      } : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
    }
    function reverseChildren(fiber) {
      var row = fiber.child;
      for (fiber.child = null;row !== null; ) {
        var nextRow = row.sibling;
        row.sibling = fiber.child, fiber.child = row, row = nextRow;
      }
    }
    function updateSuspenseListComponent(current, workInProgress, renderLanes) {
      var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
      nextProps = nextProps.children;
      var suspenseContext = suspenseStackCursor.current;
      if (workInProgress.flags & 128)
        return pushSuspenseListContext(workInProgress, suspenseContext), null;
      var shouldForceFallback = (suspenseContext & 2) !== 0;
      if (shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1, pushSuspenseListContext(workInProgress, suspenseContext), revealOrder === "backwards" && current !== null ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes), nextProps = isHydrating ? treeForkCount : 0, !shouldForceFallback && current !== null && (current.flags & 128) !== 0)
        a:
          for (current = workInProgress.child;current !== null; ) {
            if (current.tag === 13)
              current.memoizedState !== null && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
            else if (current.tag === 19)
              scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
            else if (current.child !== null) {
              current.child.return = current, current = current.child;
              continue;
            }
            if (current === workInProgress)
              break a;
            for (;current.sibling === null; ) {
              if (current.return === null || current.return === workInProgress)
                break a;
              current = current.return;
            }
            current.sibling.return = current.return, current = current.sibling;
          }
      switch (revealOrder) {
        case "backwards":
          renderLanes = findLastContentRow(workInProgress.child), renderLanes === null ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress)), initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
          break;
        case "unstable_legacy-backwards":
          renderLanes = null, revealOrder = workInProgress.child;
          for (workInProgress.child = null;revealOrder !== null; ) {
            if (current = revealOrder.alternate, current !== null && findFirstSuspended(current) === null) {
              workInProgress.child = revealOrder;
              break;
            }
            current = revealOrder.sibling, revealOrder.sibling = renderLanes, renderLanes = revealOrder, revealOrder = current;
          }
          initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
          break;
        case "together":
          initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
          break;
        case "independent":
          workInProgress.memoizedState = null;
          break;
        default:
          renderLanes = findLastContentRow(workInProgress.child), renderLanes === null ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
      }
      return workInProgress.child;
    }
    function updateContextProvider(current, workInProgress, renderLanes) {
      var newProps = workInProgress.pendingProps;
      return pushProvider(workInProgress, workInProgress.type, newProps.value), reconcileChildren(current, workInProgress, newProps.children, renderLanes), workInProgress.child;
    }
    function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
      if (current !== null && (workInProgress.dependencies = current.dependencies), workInProgressRootSkippedLanes |= workInProgress.lanes, (renderLanes & workInProgress.childLanes) === 0)
        if (current !== null) {
          if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), (renderLanes & workInProgress.childLanes) === 0)
            return null;
        } else
          return null;
      if (current !== null && workInProgress.child !== current.child)
        throw Error(formatProdErrorMessage(153));
      if (workInProgress.child !== null) {
        current = workInProgress.child, renderLanes = createWorkInProgress(current, current.pendingProps), workInProgress.child = renderLanes;
        for (renderLanes.return = workInProgress;current.sibling !== null; )
          current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
        renderLanes.sibling = null;
      }
      return workInProgress.child;
    }
    function checkScheduledUpdateOrContext(current, renderLanes) {
      if ((current.lanes & renderLanes) !== 0)
        return !0;
      return current = current.dependencies, current !== null && checkIfContextChanged(current) ? !0 : !1;
    }
    function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
      switch (workInProgress.tag) {
        case 3:
          pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), pushProvider(workInProgress, CacheContext, current.memoizedState.cache), resetHydrationState();
          break;
        case 27:
        case 5:
          pushHostContext(workInProgress);
          break;
        case 4:
          pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
          break;
        case 10:
          pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
          break;
        case 31:
          if (workInProgress.memoizedState !== null)
            return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
          break;
        case 13:
          var state$86 = workInProgress.memoizedState;
          if (state$86 !== null) {
            if (state$86.dehydrated !== null)
              return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
            state$86 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
            var primaryChildLanes = workInProgress.child.childLanes;
            if (state$86 || (renderLanes & primaryChildLanes) !== 0)
              return updateSuspenseComponent(current, workInProgress, renderLanes);
            return pushPrimaryTreeSuspenseHandler(workInProgress), current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes), current !== null ? current.sibling : null;
          }
          pushPrimaryTreeSuspenseHandler(workInProgress);
          break;
        case 19:
          if (workInProgress.flags & 128)
            return updateSuspenseListComponent(current, workInProgress, renderLanes);
          if (primaryChildLanes = (current.flags & 128) !== 0, state$86 = (renderLanes & workInProgress.childLanes) !== 0, state$86 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$86 = (renderLanes & workInProgress.childLanes) !== 0), primaryChildLanes) {
            if (state$86)
              return updateSuspenseListComponent(current, workInProgress, renderLanes);
            workInProgress.flags |= 128;
          }
          if (primaryChildLanes = workInProgress.memoizedState, primaryChildLanes !== null && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null), pushSuspenseListContext(workInProgress, suspenseStackCursor.current), state$86)
            break;
          else
            return null;
        case 22:
          return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
        case 24:
          pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
      }
      return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
    }
    function beginWork(current, workInProgress, renderLanes) {
      if (current !== null)
        if (current.memoizedProps !== workInProgress.pendingProps)
          didReceiveUpdate = !0;
        else {
          if (!checkScheduledUpdateOrContext(current, renderLanes) && (workInProgress.flags & 128) === 0)
            return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
          didReceiveUpdate = (current.flags & 131072) !== 0 ? !0 : !1;
        }
      else
        didReceiveUpdate = !1, isHydrating && (workInProgress.flags & 1048576) !== 0 && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
      switch (workInProgress.lanes = 0, workInProgress.tag) {
        case 16:
          a: {
            var props = workInProgress.pendingProps;
            if (current = resolveLazy(workInProgress.elementType), workInProgress.type = current, typeof current === "function")
              shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
            else {
              if (current !== void 0 && current !== null) {
                var $$typeof = current.$$typeof;
                if ($$typeof === REACT_FORWARD_REF_TYPE) {
                  workInProgress.tag = 11, workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
                  break a;
                } else if ($$typeof === REACT_MEMO_TYPE) {
                  workInProgress.tag = 14, workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
                  break a;
                } else if ($$typeof === REACT_CONTEXT_TYPE) {
                  workInProgress.tag = 10, workInProgress.type = current, workInProgress = updateContextProvider(null, workInProgress, renderLanes);
                  break a;
                }
              }
              throw workInProgress = getComponentNameFromType(current) || current, Error(formatProdErrorMessage(306, workInProgress, ""));
            }
          }
          return workInProgress;
        case 0:
          return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
        case 1:
          return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
        case 3:
          a: {
            if (pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), current === null)
              throw Error(formatProdErrorMessage(387));
            var nextProps = workInProgress.pendingProps;
            $$typeof = workInProgress.memoizedState, props = $$typeof.element, cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, nextProps, null, renderLanes);
            var nextState = workInProgress.memoizedState;
            if (nextProps = nextState.cache, pushProvider(workInProgress, CacheContext, nextProps), nextProps !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0), suspendIfUpdateReadFromEntangledAsyncAction(), nextProps = nextState.element, supportsHydration && $$typeof.isDehydrated)
              if ($$typeof = {
                element: nextProps,
                isDehydrated: !1,
                cache: nextState.cache
              }, workInProgress.updateQueue.baseState = $$typeof, workInProgress.memoizedState = $$typeof, workInProgress.flags & 256) {
                workInProgress = mountHostRootWithoutHydrating(current, workInProgress, nextProps, renderLanes);
                break a;
              } else if (nextProps !== props) {
                props = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress), queueHydrationError(props), workInProgress = mountHostRootWithoutHydrating(current, workInProgress, nextProps, renderLanes);
                break a;
              } else
                for (supportsHydration && (nextHydratableInstance = getFirstHydratableChildWithinContainer(workInProgress.stateNode.containerInfo), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !0), renderLanes = mountChildFibers(workInProgress, null, nextProps, renderLanes), workInProgress.child = renderLanes;renderLanes; )
                  renderLanes.flags = renderLanes.flags & -3 | 134221824, renderLanes = renderLanes.sibling;
            else {
              if (resetHydrationState(), nextProps === props) {
                workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
                break a;
              }
              reconcileChildren(current, workInProgress, nextProps, renderLanes);
            }
            workInProgress = workInProgress.child;
          }
          return workInProgress;
        case 26:
          if (supportsResources)
            return markRef(current, workInProgress), current === null ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
        case 27:
          if (supportsSingletons)
            return pushHostContext(workInProgress), current === null && supportsSingletons && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, contextStackCursor.current, !1), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, nextHydratableInstance = getFirstHydratableChildWithinSingleton(workInProgress.type, props, nextHydratableInstance)), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), current === null && (workInProgress.flags |= 4194304), workInProgress.child;
        case 5:
          if (current === null && isHydrating) {
            if (validateHydratableInstance(workInProgress.type, workInProgress.pendingProps, contextStackCursor.current), $$typeof = props = nextHydratableInstance)
              props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), props !== null ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getFirstHydratableChild(props), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
            $$typeof || throwOnHydrationMismatch(workInProgress);
          }
          return pushHostContext(workInProgress), $$typeof = workInProgress.type, nextProps = workInProgress.pendingProps, nextState = current !== null ? current.memoizedProps : null, props = nextProps.children, shouldSetTextContent($$typeof, nextProps) ? props = null : nextState !== null && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32), workInProgress.memoizedState !== null && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), isPrimaryRenderer ? HostTransitionContext._currentValue = $$typeof : HostTransitionContext._currentValue2 = $$typeof), markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
        case 6:
          if (current === null && isHydrating) {
            if (validateHydratableTextInstance(workInProgress.pendingProps, contextStackCursor.current), current = renderLanes = nextHydratableInstance)
              renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), renderLanes !== null ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
            current || throwOnHydrationMismatch(workInProgress);
          }
          return null;
        case 13:
          return updateSuspenseComponent(current, workInProgress, renderLanes);
        case 4:
          return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, current === null ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
        case 11:
          return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
        case 7:
          return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
        case 8:
          return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
        case 12:
          return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
        case 10:
          return updateContextProvider(current, workInProgress, renderLanes);
        case 9:
          return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
        case 14:
          return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
        case 15:
          return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
        case 19:
          return updateSuspenseListComponent(current, workInProgress, renderLanes);
        case 31:
          return updateActivityComponent(current, workInProgress, renderLanes);
        case 22:
          return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
        case 24:
          return prepareToReadContext(workInProgress), props = readContext(CacheContext), current === null ? ($$typeof = peekCacheFromPool(), $$typeof === null && ($$typeof = workInProgressRoot, nextProps = createCache(), $$typeof.pooledCache = nextProps, nextProps.refCount++, nextProps !== null && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = nextProps), workInProgress.memoizedState = {
            parent: props,
            cache: $$typeof
          }, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : ((current.lanes & renderLanes) !== 0 && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, nextProps = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = { parent: props, cache: props }, workInProgress.memoizedState = $$typeof, workInProgress.lanes === 0 && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = nextProps.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
        case 30:
          return workInProgress.stateNode === null && (workInProgress.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }), props = workInProgress.pendingProps, props.name != null && props.name !== "auto" ? workInProgress.flags |= current === null ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), current !== null && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
        case 29:
          throw workInProgress.pendingProps;
      }
      throw Error(formatProdErrorMessage(156, workInProgress.tag));
    }
    function markUpdate(workInProgress) {
      workInProgress.flags |= 4;
    }
    function markCloned(workInProgress) {
      supportsPersistence && (workInProgress.flags |= 8);
    }
    function doesRequireClone(current, completedWork) {
      if (current !== null && current.child === completedWork.child)
        return !1;
      if ((completedWork.flags & 16) !== 0)
        return !0;
      for (current = completedWork.child;current !== null; ) {
        if ((current.flags & 8218) !== 0 || (current.subtreeFlags & 8218) !== 0)
          return !0;
        current = current.sibling;
      }
      return !1;
    }
    function appendAllChildren(parent, workInProgress, needsVisibilityToggle, isHidden) {
      if (supportsMutation)
        for (needsVisibilityToggle = workInProgress.child;needsVisibilityToggle !== null; ) {
          if (needsVisibilityToggle.tag === 5 || needsVisibilityToggle.tag === 6)
            appendInitialChild(parent, needsVisibilityToggle.stateNode);
          else if (!(needsVisibilityToggle.tag === 4 || supportsSingletons && needsVisibilityToggle.tag === 27) && needsVisibilityToggle.child !== null) {
            needsVisibilityToggle.child.return = needsVisibilityToggle, needsVisibilityToggle = needsVisibilityToggle.child;
            continue;
          }
          if (needsVisibilityToggle === workInProgress)
            break;
          for (;needsVisibilityToggle.sibling === null; ) {
            if (needsVisibilityToggle.return === null || needsVisibilityToggle.return === workInProgress)
              return;
            needsVisibilityToggle = needsVisibilityToggle.return;
          }
          needsVisibilityToggle.sibling.return = needsVisibilityToggle.return, needsVisibilityToggle = needsVisibilityToggle.sibling;
        }
      else if (supportsPersistence)
        for (var node$89 = workInProgress.child;node$89 !== null; ) {
          if (node$89.tag === 5) {
            var instance = node$89.stateNode;
            needsVisibilityToggle && isHidden && (instance = cloneHiddenInstance(instance, node$89.type, node$89.memoizedProps)), appendInitialChild(parent, instance);
          } else if (node$89.tag === 6)
            instance = node$89.stateNode, needsVisibilityToggle && isHidden && (instance = cloneHiddenTextInstance(instance, node$89.memoizedProps)), appendInitialChild(parent, instance);
          else if (node$89.tag !== 4) {
            if (node$89.tag === 22 && node$89.memoizedState !== null)
              instance = node$89.child, instance !== null && (instance.return = node$89), appendAllChildren(parent, node$89, !0, !0);
            else if (node$89.child !== null) {
              node$89.child.return = node$89, node$89 = node$89.child;
              continue;
            }
          }
          if (node$89 === workInProgress)
            break;
          for (;node$89.sibling === null; ) {
            if (node$89.return === null || node$89.return === workInProgress)
              return;
            node$89 = node$89.return;
          }
          node$89.sibling.return = node$89.return, node$89 = node$89.sibling;
        }
    }
    function appendAllChildrenToContainer(containerChildSet, workInProgress, needsVisibilityToggle, isHidden) {
      var hasOffscreenComponentChild = !1;
      if (supportsPersistence)
        for (var node = workInProgress.child;node !== null; ) {
          if (node.tag === 5) {
            var instance = node.stateNode;
            needsVisibilityToggle && isHidden && (instance = cloneHiddenInstance(instance, node.type, node.memoizedProps)), appendChildToContainerChildSet(containerChildSet, instance);
          } else if (node.tag === 6)
            instance = node.stateNode, needsVisibilityToggle && isHidden && (instance = cloneHiddenTextInstance(instance, node.memoizedProps)), appendChildToContainerChildSet(containerChildSet, instance);
          else if (node.tag !== 4) {
            if (node.tag === 22 && node.memoizedState !== null)
              hasOffscreenComponentChild = node.child, hasOffscreenComponentChild !== null && (hasOffscreenComponentChild.return = node), appendAllChildrenToContainer(containerChildSet, node, !0, !0), hasOffscreenComponentChild = !0;
            else if (node.child !== null) {
              node.child.return = node, node = node.child;
              continue;
            }
          }
          if (node === workInProgress)
            break;
          for (;node.sibling === null; ) {
            if (node.return === null || node.return === workInProgress)
              return hasOffscreenComponentChild;
            node = node.return;
          }
          node.sibling.return = node.return, node = node.sibling;
        }
      return hasOffscreenComponentChild;
    }
    function updateHostContainer(current, workInProgress) {
      if (supportsPersistence && doesRequireClone(current, workInProgress)) {
        current = workInProgress.stateNode;
        var container = current.containerInfo, newChildSet = createContainerChildSet();
        appendAllChildrenToContainer(newChildSet, workInProgress, !1, !1), current.pendingChildren = newChildSet, markUpdate(workInProgress), finalizeContainerChildren(container, newChildSet);
      }
    }
    function updateHostComponent(current, workInProgress, type, newProps) {
      if (supportsMutation)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else if (supportsPersistence) {
        var currentInstance = current.stateNode, oldProps$92 = current.memoizedProps;
        if ((current = doesRequireClone(current, workInProgress)) || oldProps$92 !== newProps) {
          var currentHostContext = contextStackCursor.current;
          oldProps$92 = cloneInstance(currentInstance, type, oldProps$92, newProps, !current, null), oldProps$92 === currentInstance ? workInProgress.stateNode = currentInstance : (markCloned(workInProgress), finalizeInitialChildren(oldProps$92, type, newProps, currentHostContext) && markUpdate(workInProgress), workInProgress.stateNode = oldProps$92, current && appendAllChildren(oldProps$92, workInProgress, !1, !1));
        } else
          workInProgress.stateNode = currentInstance;
      }
    }
    function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
      if ((workInProgress.mode & 32) !== 0 && (oldProps === null ? maySuspendCommit(type, newProps) : maySuspendCommitOnUpdate(type, oldProps, newProps))) {
        if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes || maySuspendCommitInSyncRender(type, newProps))
          if (preloadInstance(workInProgress.stateNode, type, newProps))
            workInProgress.flags |= 8192;
          else if (shouldRemainOnPreviousScreen())
            workInProgress.flags |= 8192;
          else
            throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
      } else
        workInProgress.flags &= -16777217;
    }
    function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
      if (mayResourceSuspendCommit(resource)) {
        if (workInProgress.flags |= 16777216, !preloadResource(resource))
          if (shouldRemainOnPreviousScreen())
            workInProgress.flags |= 8192;
          else
            throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
      } else
        workInProgress.flags &= -16777217;
    }
    function scheduleRetryEffect(workInProgress, retryQueue) {
      retryQueue !== null && (workInProgress.flags |= 4), workInProgress.flags & 16384 && (retryQueue = workInProgress.tag !== 22 ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
    }
    function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
      if (!isHydrating)
        switch (renderState.tailMode) {
          case "visible":
            break;
          case "collapsed":
            for (var tailNode = renderState.tail, lastTailNode = null;tailNode !== null; )
              tailNode.alternate !== null && (lastTailNode = tailNode), tailNode = tailNode.sibling;
            lastTailNode === null ? hasRenderedATailFallback || renderState.tail === null ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
            break;
          default:
            hasRenderedATailFallback = renderState.tail;
            for (tailNode = null;hasRenderedATailFallback !== null; )
              hasRenderedATailFallback.alternate !== null && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
            tailNode === null ? renderState.tail = null : tailNode.sibling = null;
        }
    }
    function bubbleProperties(completedWork) {
      var didBailout = completedWork.alternate !== null && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
      if (didBailout)
        for (var child$95 = completedWork.child;child$95 !== null; )
          newChildLanes |= child$95.lanes | child$95.childLanes, subtreeFlags |= child$95.subtreeFlags & 1206910976, subtreeFlags |= child$95.flags & 1206910976, child$95.return = completedWork, child$95 = child$95.sibling;
      else
        for (child$95 = completedWork.child;child$95 !== null; )
          newChildLanes |= child$95.lanes | child$95.childLanes, subtreeFlags |= child$95.subtreeFlags, subtreeFlags |= child$95.flags, child$95.return = completedWork, child$95 = child$95.sibling;
      return completedWork.subtreeFlags |= subtreeFlags, completedWork.childLanes = newChildLanes, didBailout;
    }
    function completeWork(current, workInProgress, renderLanes) {
      var newProps = workInProgress.pendingProps;
      switch (popTreeContext(workInProgress), workInProgress.tag) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return bubbleProperties(workInProgress), null;
        case 1:
          return bubbleProperties(workInProgress), null;
        case 3:
          if (renderLanes = workInProgress.stateNode, newProps = null, current !== null && (newProps = current.memoizedState.cache), workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048), popProvider(CacheContext), popHostContainer(), renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null), current === null || current.child === null)
            popHydrationState(workInProgress) ? markUpdate(workInProgress) : current === null || current.memoizedState.isDehydrated && (workInProgress.flags & 256) === 0 || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
          return updateHostContainer(current, workInProgress), bubbleProperties(workInProgress), null;
        case 26:
          if (supportsResources) {
            var { type, memoizedState: nextResource } = workInProgress;
            return current === null ? (markUpdate(workInProgress), nextResource !== null ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (nextResource = current.memoizedProps, supportsMutation ? nextResource !== newProps && markUpdate(workInProgress) : updateHostComponent(current, workInProgress, type, newProps), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, nextResource, newProps, renderLanes)), null;
          }
        case 27:
          if (supportsSingletons) {
            if (popHostContext(workInProgress), renderLanes = rootInstanceStackCursor.current, type = workInProgress.type, current !== null && workInProgress.stateNode != null)
              supportsMutation ? current.memoizedProps !== newProps && markUpdate(workInProgress) : updateHostComponent(current, workInProgress, type, newProps);
            else {
              if (!newProps) {
                if (workInProgress.stateNode === null)
                  throw Error(formatProdErrorMessage(166));
                return bubbleProperties(workInProgress), workInProgress.subtreeFlags &= -33554433, null;
              }
              current = contextStackCursor.current, popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes, current, !0), workInProgress.stateNode = current, markUpdate(workInProgress));
            }
            return bubbleProperties(workInProgress), workInProgress.subtreeFlags &= -33554433, null;
          }
        case 5:
          if (popHostContext(workInProgress), type = workInProgress.type, current !== null && workInProgress.stateNode != null)
            updateHostComponent(current, workInProgress, type, newProps);
          else {
            if (!newProps) {
              if (workInProgress.stateNode === null)
                throw Error(formatProdErrorMessage(166));
              return bubbleProperties(workInProgress), workInProgress.subtreeFlags &= -33554433, null;
            }
            if (nextResource = contextStackCursor.current, popHydrationState(workInProgress))
              prepareToHydrateHostInstance(workInProgress, nextResource), finalizeHydratedChildren(workInProgress.stateNode, type, newProps, nextResource) && (workInProgress.flags |= 64);
            else {
              var instance$105 = createInstance(type, newProps, rootInstanceStackCursor.current, nextResource, workInProgress);
              markCloned(workInProgress), appendAllChildren(instance$105, workInProgress, !1, !1), workInProgress.stateNode = instance$105, finalizeInitialChildren(instance$105, type, newProps, nextResource) && markUpdate(workInProgress);
            }
          }
          return bubbleProperties(workInProgress), workInProgress.subtreeFlags &= -33554433, preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, current === null ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes), null;
        case 6:
          if (current && workInProgress.stateNode != null)
            renderLanes = current.memoizedProps, supportsMutation ? renderLanes !== newProps && markUpdate(workInProgress) : supportsPersistence && (renderLanes !== newProps ? (current = rootInstanceStackCursor.current, renderLanes = contextStackCursor.current, markCloned(workInProgress), workInProgress.stateNode = createTextInstance(newProps, current, renderLanes, workInProgress)) : workInProgress.stateNode = current.stateNode);
          else {
            if (typeof newProps !== "string" && workInProgress.stateNode === null)
              throw Error(formatProdErrorMessage(166));
            if (current = rootInstanceStackCursor.current, renderLanes = contextStackCursor.current, popHydrationState(workInProgress)) {
              if (!supportsHydration)
                throw Error(formatProdErrorMessage(176));
              if (current = workInProgress.stateNode, renderLanes = workInProgress.memoizedProps, newProps = null, type = hydrationParentFiber, type !== null)
                switch (type.tag) {
                  case 27:
                  case 5:
                    newProps = type.memoizedProps;
                }
              hydrateTextInstance(current, renderLanes, workInProgress, newProps) || throwOnHydrationMismatch(workInProgress, !0);
            } else
              markCloned(workInProgress), workInProgress.stateNode = createTextInstance(newProps, current, renderLanes, workInProgress);
          }
          return bubbleProperties(workInProgress), null;
        case 31:
          if (renderLanes = workInProgress.memoizedState, current === null || current.memoizedState !== null) {
            if (newProps = popHydrationState(workInProgress), renderLanes !== null) {
              if (current === null) {
                if (!newProps)
                  throw Error(formatProdErrorMessage(318));
                if (!supportsHydration)
                  throw Error(formatProdErrorMessage(556));
                if (current = workInProgress.memoizedState, current = current !== null ? current.dehydrated : null, !current)
                  throw Error(formatProdErrorMessage(557));
                hydrateActivityInstance(current, workInProgress);
              } else
                resetHydrationState(), (workInProgress.flags & 128) === 0 && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
              bubbleProperties(workInProgress), current = !1;
            } else
              renderLanes = upgradeHydrationErrorsToRecoverable(), current !== null && current.memoizedState !== null && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
            if (!current) {
              if (workInProgress.flags & 256)
                return popSuspenseHandler(workInProgress), workInProgress;
              return popSuspenseHandler(workInProgress), null;
            }
            if ((workInProgress.flags & 128) !== 0)
              throw Error(formatProdErrorMessage(558));
          }
          return bubbleProperties(workInProgress), null;
        case 13:
          if (newProps = workInProgress.memoizedState, current === null || current.memoizedState !== null && current.memoizedState.dehydrated !== null) {
            if (type = popHydrationState(workInProgress), newProps !== null && newProps.dehydrated !== null) {
              if (current === null) {
                if (!type)
                  throw Error(formatProdErrorMessage(318));
                if (!supportsHydration)
                  throw Error(formatProdErrorMessage(344));
                if (type = workInProgress.memoizedState, type = type !== null ? type.dehydrated : null, !type)
                  throw Error(formatProdErrorMessage(317));
                hydrateSuspenseInstance(type, workInProgress);
              } else
                resetHydrationState(), (workInProgress.flags & 128) === 0 && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
              bubbleProperties(workInProgress), type = !1;
            } else
              type = upgradeHydrationErrorsToRecoverable(), current !== null && current.memoizedState !== null && (current.memoizedState.hydrationErrors = type), type = !0;
            if (!type) {
              if (workInProgress.flags & 256)
                return popSuspenseHandler(workInProgress), workInProgress;
              return popSuspenseHandler(workInProgress), null;
            }
          }
          if (popSuspenseHandler(workInProgress), (workInProgress.flags & 128) !== 0)
            return workInProgress.lanes = renderLanes, workInProgress;
          return renderLanes = newProps !== null, current = current !== null && current.memoizedState !== null, renderLanes && (newProps = workInProgress.child, type = null, newProps.alternate !== null && newProps.alternate.memoizedState !== null && newProps.alternate.memoizedState.cachePool !== null && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, newProps.memoizedState !== null && newProps.memoizedState.cachePool !== null && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048)), renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192), scheduleRetryEffect(workInProgress, workInProgress.updateQueue), bubbleProperties(workInProgress), null;
        case 4:
          return popHostContainer(), updateHostContainer(current, workInProgress), current === null && preparePortalMount(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
        case 10:
          return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
        case 19:
          if (popSuspenseListContext(workInProgress), newProps = workInProgress.memoizedState, newProps === null)
            return bubbleProperties(workInProgress), null;
          if (type = (workInProgress.flags & 128) !== 0, nextResource = newProps.rendering, nextResource === null)
            if (type)
              cutOffTailIfNeeded(newProps, !1);
            else {
              if (workInProgressRootExitStatus !== 0 || current !== null && (current.flags & 128) !== 0)
                for (current = workInProgress.child;current !== null; ) {
                  if (nextResource = findFirstSuspended(current), nextResource !== null) {
                    workInProgress.flags |= 128, cutOffTailIfNeeded(newProps, !1), current = nextResource.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), workInProgress.subtreeFlags = 0, current = renderLanes;
                    for (renderLanes = workInProgress.child;renderLanes !== null; )
                      resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
                    return pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2), isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount), workInProgress.child;
                  }
                  current = current.sibling;
                }
              newProps.tail !== null && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
            }
          else {
            if (!type)
              if (current = findFirstSuspended(nextResource), current !== null) {
                if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), newProps.tail === null && newProps.tailMode !== "collapsed" && newProps.tailMode !== "visible" && !nextResource.alternate && !isHydrating)
                  return bubbleProperties(workInProgress), null;
              } else
                2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && renderLanes !== 536870912 && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
            newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, current !== null ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
          }
          if (newProps.tail !== null) {
            current = newProps.tail;
            a: {
              for (renderLanes = current;renderLanes !== null; ) {
                if (renderLanes.alternate !== null) {
                  renderLanes = !1;
                  break a;
                }
                renderLanes = renderLanes.sibling;
              }
              renderLanes = !0;
            }
            return newProps.rendering = current, newProps.tail = current.sibling, newProps.renderingStartTime = now(), current.sibling = null, nextResource = suspenseStackCursor.current, nextResource = type ? nextResource & 1 | 2 : nextResource & 1, newProps.tailMode === "visible" || newProps.tailMode === "collapsed" || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), shellBoundary === null && (shellBoundary = workInProgress)), isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount), current;
          }
          return bubbleProperties(workInProgress), null;
        case 22:
        case 23:
          return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = workInProgress.memoizedState !== null, current !== null ? current.memoizedState !== null !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? (renderLanes & 536870912) !== 0 && (workInProgress.flags & 128) === 0 && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, renderLanes !== null && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, current !== null && current.memoizedState !== null && current.memoizedState.cachePool !== null && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, workInProgress.memoizedState !== null && workInProgress.memoizedState.cachePool !== null && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), current !== null && pop(resumedCache), null;
        case 24:
          return renderLanes = null, current !== null && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
        case 25:
          return null;
        case 30:
          return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
      }
      throw Error(formatProdErrorMessage(156, workInProgress.tag));
    }
    function unwindWork(current, workInProgress) {
      switch (popTreeContext(workInProgress), workInProgress.tag) {
        case 1:
          return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
        case 3:
          return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, (current & 65536) !== 0 && (current & 128) === 0 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
        case 26:
        case 27:
        case 5:
          return popHostContext(workInProgress), null;
        case 31:
          if (workInProgress.memoizedState !== null) {
            if (popSuspenseHandler(workInProgress), workInProgress.alternate === null)
              throw Error(formatProdErrorMessage(340));
            resetHydrationState();
          }
          return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
        case 13:
          if (popSuspenseHandler(workInProgress), current = workInProgress.memoizedState, current !== null && current.dehydrated !== null) {
            if (workInProgress.alternate === null)
              throw Error(formatProdErrorMessage(340));
            resetHydrationState();
          }
          return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
        case 19:
          return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, current !== null && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
        case 4:
          return popHostContainer(), null;
        case 10:
          return popProvider(workInProgress.type), null;
        case 22:
        case 23:
          return popSuspenseHandler(workInProgress), popHiddenContext(), current !== null && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
        case 24:
          return popProvider(CacheContext), null;
        case 25:
          return null;
        default:
          return null;
      }
    }
    function unwindInterruptedWork(current, interruptedWork) {
      switch (popTreeContext(interruptedWork), interruptedWork.tag) {
        case 3:
          popProvider(CacheContext), popHostContainer();
          break;
        case 26:
        case 27:
        case 5:
          popHostContext(interruptedWork);
          break;
        case 4:
          popHostContainer();
          break;
        case 31:
          interruptedWork.memoizedState !== null && popSuspenseHandler(interruptedWork);
          break;
        case 13:
          popSuspenseHandler(interruptedWork);
          break;
        case 19:
          popSuspenseListContext(interruptedWork);
          break;
        case 10:
          popProvider(interruptedWork.type);
          break;
        case 22:
        case 23:
          popSuspenseHandler(interruptedWork), popHiddenContext(), current !== null && pop(resumedCache);
          break;
        case 24:
          popProvider(CacheContext);
      }
    }
    function commitHookEffectListMount(flags, finishedWork) {
      try {
        var updateQueue = finishedWork.updateQueue, lastEffect = updateQueue !== null ? updateQueue.lastEffect : null;
        if (lastEffect !== null) {
          var firstEffect = lastEffect.next;
          updateQueue = firstEffect;
          do {
            if ((updateQueue.tag & flags) === flags) {
              lastEffect = void 0;
              var create = updateQueue.create, inst = updateQueue.inst;
              lastEffect = create(), inst.destroy = lastEffect;
            }
            updateQueue = updateQueue.next;
          } while (updateQueue !== firstEffect);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
      try {
        var updateQueue = finishedWork.updateQueue, lastEffect = updateQueue !== null ? updateQueue.lastEffect : null;
        if (lastEffect !== null) {
          var firstEffect = lastEffect.next;
          updateQueue = firstEffect;
          do {
            if ((updateQueue.tag & flags) === flags) {
              var inst = updateQueue.inst, destroy = inst.destroy;
              if (destroy !== void 0) {
                inst.destroy = void 0, lastEffect = finishedWork;
                var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
                try {
                  destroy_();
                } catch (error) {
                  captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
                }
              }
            }
            updateQueue = updateQueue.next;
          } while (updateQueue !== firstEffect);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitClassCallbacks(finishedWork) {
      var updateQueue = finishedWork.updateQueue;
      if (updateQueue !== null) {
        var instance = finishedWork.stateNode;
        try {
          commitCallbacks(updateQueue, instance);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
    }
    function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
      instance.props = resolveClassComponentProps(current.type, current.memoizedProps), instance.state = current.memoizedState;
      try {
        instance.componentWillUnmount();
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      }
    }
    function safelyAttachRef(current, nearestMountedAncestor) {
      try {
        var ref = current.ref;
        if (ref !== null) {
          switch (current.tag) {
            case 26:
            case 27:
            case 5:
              var instanceToUse = getPublicInstance(current.stateNode);
              break;
            case 30:
              var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
              if (instance.ref === null || instance.ref.name !== name)
                instance.ref = createViewTransitionInstance(name);
              instanceToUse = instance.ref;
              break;
            case 7:
              current.stateNode === null && (current.stateNode = createFragmentInstance(current)), instanceToUse = current.stateNode;
              break;
            default:
              instanceToUse = current.stateNode;
          }
          typeof ref === "function" ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
        }
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      }
    }
    function safelyDetachRef(current, nearestMountedAncestor) {
      var ref = current.ref, refCleanup = current.refCleanup;
      if (ref !== null)
        if (typeof refCleanup === "function")
          try {
            refCleanup();
          } catch (error) {
            captureCommitPhaseError(current, nearestMountedAncestor, error);
          } finally {
            current.refCleanup = null, current = current.alternate, current != null && (current.refCleanup = null);
          }
        else if (typeof ref === "function")
          try {
            ref(null);
          } catch (error$130) {
            captureCommitPhaseError(current, nearestMountedAncestor, error$130);
          }
        else
          ref.current = null;
    }
    function pushMutationContext() {
      var prev = viewTransitionMutationContext;
      return viewTransitionMutationContext = !1, prev;
    }
    function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
      if ((fiber.tag === 5 || fiber.tag === 27 || fiber.tag === 6) && fiber.alternate === null && parentFragmentInstances !== null)
        for (var i = 0;i < parentFragmentInstances.length; i++)
          commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
    }
    function commitFragmentInstanceInsertionEffects(fiber) {
      for (var parent = fiber.return;parent !== null; ) {
        if (isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode), isFragmentInstanceHostBoundary(parent))
          break;
        parent = parent.return;
      }
    }
    function commitFragmentInstanceDeletionEffects(fiber) {
      for (var parent = fiber.return;parent !== null; ) {
        if (isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode), isFragmentInstanceHostBoundary(parent))
          break;
        parent = parent.return;
      }
    }
    function isFragmentInstanceHostBoundary(fiber) {
      return fiber.tag === 5 || fiber.tag === 3 || (supportsSingletons ? fiber.tag === 27 : !1);
    }
    function isFragmentInstanceParent(fiber) {
      return fiber && fiber.tag === 7 && fiber.stateNode !== null;
    }
    function commitHostMount(finishedWork) {
      var { type, memoizedProps: props, stateNode: instance } = finishedWork;
      try {
        commitMount(instance, type, props, finishedWork);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHostUpdate(finishedWork, newProps, oldProps) {
      try {
        commitUpdate(finishedWork.stateNode, finishedWork.type, oldProps, newProps, finishedWork);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function isHostParent(fiber) {
      return fiber.tag === 5 || fiber.tag === 3 || (supportsResources ? fiber.tag === 26 : !1) || (supportsSingletons ? fiber.tag === 27 && isSingletonScope(fiber.type) : !1) || fiber.tag === 4;
    }
    function getHostSibling(fiber) {
      a:
        for (;; ) {
          for (;fiber.sibling === null; ) {
            if (fiber.return === null || isHostParent(fiber.return))
              return null;
            fiber = fiber.return;
          }
          fiber.sibling.return = fiber.return;
          for (fiber = fiber.sibling;fiber.tag !== 5 && fiber.tag !== 6 && fiber.tag !== 18; ) {
            if (supportsSingletons && fiber.tag === 27 && isSingletonScope(fiber.type))
              continue a;
            if (fiber.flags & 2)
              continue a;
            if (fiber.child === null || fiber.tag === 4)
              continue a;
            else
              fiber.child.return = fiber, fiber = fiber.child;
          }
          if (!(fiber.flags & 2))
            return fiber.stateNode;
        }
    }
    function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
      var tag = node.tag;
      if (tag === 5 || tag === 6)
        tag = node.stateNode, before ? insertInContainerBefore(parent, tag, before) : appendChildToContainer(parent, tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
      else if (tag !== 4 && (supportsSingletons && tag === 27 && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, node !== null))
        for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;node !== null; )
          insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
    }
    function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
      var tag = node.tag;
      if (tag === 5 || tag === 6)
        tag = node.stateNode, before ? insertBefore(parent, tag, before) : appendChild(parent, tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
      else if (tag !== 4 && (supportsSingletons && tag === 27 && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, node !== null))
        for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;node !== null; )
          insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
    }
    function commitImmutablePlacementNodeToFragmentInstances(finishedWork, parentFragmentInstances) {
      if (finishedWork.tag === 5 || supportsSingletons && finishedWork.tag === 27)
        commitNewChildToFragmentInstances(finishedWork, parentFragmentInstances);
      else if (finishedWork.tag !== 4 && (finishedWork = finishedWork.child, finishedWork !== null))
        for (commitImmutablePlacementNodeToFragmentInstances(finishedWork, parentFragmentInstances), finishedWork = finishedWork.sibling;finishedWork !== null; )
          commitImmutablePlacementNodeToFragmentInstances(finishedWork, parentFragmentInstances), finishedWork = finishedWork.sibling;
    }
    function commitHostPortalContainerChildren(portal, finishedWork, pendingChildren) {
      portal = portal.containerInfo;
      try {
        replaceContainerChildren(portal, pendingChildren);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHostSingletonAcquisition(finishedWork) {
      var { stateNode: singleton, memoizedProps: props } = finishedWork;
      try {
        acquireSingletonInstance(finishedWork.type, props, singleton, finishedWork);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function trackEnterViewTransitions(placement) {
      if (placement.tag === 30 || (placement.subtreeFlags & 33554432) !== 0)
        shouldStartViewTransition = !0;
    }
    function pushViewTransitionCancelableScope() {
      var prevChildren = viewTransitionCancelableChildren;
      return viewTransitionCancelableChildren = null, prevChildren;
    }
    function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
      return viewTransitionHostInstanceIdx = 0, applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
    }
    function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
      if (!supportsMutation)
        return !1;
      for (var inViewport = !1;child !== null; ) {
        if (child.tag === 5) {
          var instance = child.stateNode;
          if (collectMeasurements !== null) {
            var measurement = measureInstance(instance);
            collectMeasurements.push(measurement), wasInstanceInViewport(measurement) && (inViewport = !0);
          } else
            inViewport || wasInstanceInViewport(measureInstance(instance)) && (inViewport = !0);
          shouldStartViewTransition = !0, applyViewTransitionName(instance, viewTransitionHostInstanceIdx === 0 ? name : name + "_" + viewTransitionHostInstanceIdx, className), viewTransitionHostInstanceIdx++;
        } else if (child.tag !== 22 || child.memoizedState === null)
          child.tag === 30 && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
        child = child.sibling;
      }
      return inViewport;
    }
    function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
      if (supportsMutation)
        for (;child !== null; ) {
          if (child.tag === 5)
            restoreViewTransitionName(child.stateNode, child.memoizedProps);
          else if (child.tag !== 22 || child.memoizedState === null)
            child.tag === 30 && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
          child = child.sibling;
        }
    }
    function commitAppearingPairViewTransitions(placement) {
      if ((placement.subtreeFlags & 18874368) !== 0)
        for (placement = placement.child;placement !== null; ) {
          if (placement.tag !== 22 || placement.memoizedState === null) {
            if (commitAppearingPairViewTransitions(placement), placement.tag === 30 && (placement.flags & 18874368) !== 0 && placement.stateNode.paired) {
              var props = placement.memoizedProps;
              if (props.name == null || props.name === "auto")
                throw Error(formatProdErrorMessage(544));
              var name = props.name;
              props = getViewTransitionClassName(props.default, props.share), props !== "none" && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
            }
          }
          placement = placement.sibling;
        }
    }
    function commitEnterViewTransitions(placement, gesture) {
      if (placement.tag === 30) {
        var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
        className !== "none" ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
      } else if ((placement.subtreeFlags & 33554432) !== 0)
        for (placement = placement.child;placement !== null; )
          commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
      else
        commitAppearingPairViewTransitions(placement);
    }
    function commitDeletedPairViewTransitions(deletion) {
      if (appearingViewTransitions !== null && appearingViewTransitions.size !== 0) {
        var pairs = appearingViewTransitions;
        if ((deletion.subtreeFlags & 18874368) !== 0)
          for (deletion = deletion.child;deletion !== null; ) {
            if (deletion.tag !== 22 || deletion.memoizedState === null) {
              if (deletion.tag === 30 && (deletion.flags & 18874368) !== 0) {
                var props = deletion.memoizedProps, name = props.name;
                if (name != null && name !== "auto") {
                  var pair = pairs.get(name);
                  if (pair !== void 0) {
                    var className = getViewTransitionClassName(props.default, props.share);
                    if (className !== "none" && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1)), pairs.delete(name), pairs.size === 0)
                      break;
                  }
                }
              }
              commitDeletedPairViewTransitions(deletion);
            }
            deletion = deletion.sibling;
          }
      }
    }
    function commitExitViewTransitions(deletion) {
      if (deletion.tag === 30) {
        var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = appearingViewTransitions !== null ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, pair !== void 0 ? props.share : props.exit);
        className !== "none" && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? pair !== void 0 ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1)), appearingViewTransitions !== null && commitDeletedPairViewTransitions(deletion);
      } else if ((deletion.subtreeFlags & 33554432) !== 0)
        for (deletion = deletion.child;deletion !== null; )
          commitExitViewTransitions(deletion), deletion = deletion.sibling;
      else
        appearingViewTransitions !== null && commitDeletedPairViewTransitions(deletion);
    }
    function commitNestedViewTransitions(changedParent) {
      for (changedParent = changedParent.child;changedParent !== null; ) {
        if (changedParent.tag === 30) {
          var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
          props = getViewTransitionClassName(props.default, props.update), changedParent.flags &= -5, props !== "none" && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
        } else
          (changedParent.subtreeFlags & 33554432) !== 0 && commitNestedViewTransitions(changedParent);
        changedParent = changedParent.sibling;
      }
    }
    function restorePairedViewTransitions(parent) {
      if ((parent.subtreeFlags & 18874368) !== 0)
        for (parent = parent.child;parent !== null; ) {
          if (parent.tag !== 22 || parent.memoizedState === null) {
            if (parent.tag === 30 && (parent.flags & 18874368) !== 0) {
              var instance = parent.stateNode;
              instance.paired !== null && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
            }
            restorePairedViewTransitions(parent);
          }
          parent = parent.sibling;
        }
    }
    function restoreEnterOrExitViewTransitions(fiber) {
      if (fiber.tag === 30)
        fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
      else if ((fiber.subtreeFlags & 33554432) !== 0)
        for (fiber = fiber.child;fiber !== null; )
          restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
      else
        restorePairedViewTransitions(fiber);
    }
    function restoreNestedViewTransitions(changedParent) {
      for (changedParent = changedParent.child;changedParent !== null; )
        changedParent.tag === 30 ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : (changedParent.subtreeFlags & 33554432) !== 0 && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
    }
    function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
      if (!supportsMutation)
        return !1;
      for (var inViewport = !1;child !== null; ) {
        if (child.tag === 5) {
          var instance = child.stateNode;
          if (previousMeasurements !== null && viewTransitionHostInstanceIdx < previousMeasurements.length) {
            var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
            if (wasInstanceInViewport(previousMeasurement) || wasInstanceInViewport(nextMeasurement))
              inViewport = !0;
            (parentViewTransition.flags & 4) === 0 && hasInstanceChanged(previousMeasurement, nextMeasurement) && (parentViewTransition.flags |= 4), hasInstanceAffectedParent(previousMeasurement, nextMeasurement) && (parentViewTransition.flags |= 32);
          } else
            parentViewTransition.flags |= 32;
          (parentViewTransition.flags & 4) !== 0 && applyViewTransitionName(instance, viewTransitionHostInstanceIdx === 0 ? newName : newName + "_" + viewTransitionHostInstanceIdx, className), inViewport && (parentViewTransition.flags & 4) !== 0 || (viewTransitionCancelableChildren === null && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, viewTransitionHostInstanceIdx === 0 ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps)), viewTransitionHostInstanceIdx++;
        } else if (child.tag !== 22 || child.memoizedState === null)
          child.tag === 30 && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
        child = child.sibling;
      }
      return inViewport;
    }
    function measureNestedViewTransitions(changedParent, gesture) {
      for (changedParent = changedParent.child;changedParent !== null; ) {
        if (changedParent.tag === 30) {
          var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
          if (gesture) {
            state = state.clones;
            var previousMeasurements = state === null ? null : state.map(measureClonedInstance);
          } else
            previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
          state = changedParent;
          var child = changedParent.child;
          viewTransitionHostInstanceIdx = 0, name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1), (changedParent.flags & 4) !== 0 && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
        } else
          (changedParent.subtreeFlags & 33554432) !== 0 && measureNestedViewTransitions(changedParent, gesture);
        changedParent = changedParent.sibling;
      }
    }
    function commitBeforeMutationEffects(root, firstChild, committedLanes) {
      prepareForCommit(root.containerInfo), root = (committedLanes & 335544064) === committedLanes, nextEffect = firstChild;
      for (firstChild = root ? 9270 : 1024;nextEffect !== null; ) {
        if (committedLanes = nextEffect, root) {
          var deletions = committedLanes.deletions;
          if (deletions !== null)
            for (var i = 0;i < deletions.length; i++)
              root && commitExitViewTransitions(deletions[i]);
        }
        if (committedLanes.alternate === null && (committedLanes.flags & 2) !== 0)
          root && trackEnterViewTransitions(committedLanes), commitBeforeMutationEffects_complete(root);
        else {
          if (committedLanes.tag === 22) {
            if (deletions = committedLanes.alternate, committedLanes.memoizedState !== null) {
              deletions !== null && deletions.memoizedState === null && root && commitExitViewTransitions(deletions), commitBeforeMutationEffects_complete(root);
              continue;
            } else if (deletions !== null && deletions.memoizedState !== null) {
              root && trackEnterViewTransitions(committedLanes), commitBeforeMutationEffects_complete(root);
              continue;
            }
          }
          deletions = committedLanes.child, (committedLanes.subtreeFlags & firstChild) !== 0 && deletions !== null ? (deletions.return = committedLanes, nextEffect = deletions) : (root && commitNestedViewTransitions(committedLanes), commitBeforeMutationEffects_complete(root));
        }
      }
      appearingViewTransitions = null;
    }
    function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
      for (;nextEffect !== null; ) {
        var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, { alternate: current, flags } = fiber;
        switch (fiber.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if ((flags & 1024) !== 0 && current !== null) {
              isViewTransitionEligible = void 0, flags = current.memoizedProps, current = current.memoizedState;
              var instance = fiber.stateNode;
              try {
                var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
                isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current), instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
              } catch (error) {
                captureCommitPhaseError(fiber, fiber.return, error);
              }
            }
            break;
          case 3:
            (flags & 1024) !== 0 && supportsMutation && clearContainer(fiber.stateNode.containerInfo);
            break;
          case 5:
          case 26:
          case 27:
          case 6:
          case 4:
          case 17:
            break;
          case 30:
            isViewTransitionEligible && current !== null && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), flags !== "none" && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
            break;
          default:
            if ((flags & 1024) !== 0)
              throw Error(formatProdErrorMessage(163));
        }
        if (current = fiber.sibling, current !== null) {
          current.return = fiber.return, nextEffect = current;
          break;
        }
        nextEffect = fiber.return;
      }
    }
    function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
      var flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4 && commitHookEffectListMount(5, finishedWork);
          break;
        case 1:
          if (recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4)
            if (finishedRoot = finishedWork.stateNode, current === null)
              try {
                finishedRoot.componentDidMount();
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            else {
              var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
              current = current.memoizedState;
              try {
                finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
              } catch (error$128) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error$128);
              }
            }
          flags & 64 && commitClassCallbacks(finishedWork), flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 3:
          if (recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 64 && (flags = finishedWork.updateQueue, flags !== null)) {
            if (finishedRoot = null, finishedWork.child !== null)
              switch (finishedWork.child.tag) {
                case 27:
                case 5:
                  finishedRoot = getPublicInstance(finishedWork.child.stateNode);
                  break;
                case 1:
                  finishedRoot = finishedWork.child.stateNode;
              }
            try {
              commitCallbacks(flags, finishedRoot);
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          break;
        case 27:
          supportsSingletons && current === null && flags & 4 && commitHostSingletonAcquisition(finishedWork);
        case 26:
        case 5:
          if (recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), current === null) {
            if (flags & 4)
              commitHostMount(finishedWork);
            else if (flags & 64) {
              finishedRoot = finishedWork.type, current = finishedWork.memoizedProps, prevProps = finishedWork.stateNode;
              try {
                commitHydratedInstance(prevProps, finishedRoot, current, finishedWork);
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
          }
          flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 12:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          break;
        case 31:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
          break;
        case 13:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork), flags & 64 && (flags = finishedWork.memoizedState, flags !== null && (flags = flags.dehydrated, flags !== null && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(flags, finishedWork))));
          break;
        case 22:
          if (flags = finishedWork.memoizedState !== null || offscreenSubtreeIsHidden, !flags) {
            var newOffscreenSubtreeWasHidden = current !== null && current.memoizedState !== null || offscreenSubtreeWasHidden;
            current = offscreenSubtreeIsHidden, prevProps = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = flags, (offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = supportsSingletons ? 2 : 0, (finishedWork.subtreeFlags & 8772) !== 0 && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), offscreenSubtreeIsHidden = current, offscreenSubtreeWasHidden = prevProps;
          }
          break;
        case 30:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 7:
          flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
        default:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      }
    }
    function hideOrUnhideAllChildren(parentFiber, isHidden) {
      if (supportsMutation)
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
    }
    function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
      if (supportsMutation)
        switch (fiber.tag) {
          case 5:
          case 26:
            try {
              var instance = fiber.stateNode;
              isHidden ? hideInstance(instance) : unhideInstance(fiber.stateNode, fiber.memoizedProps);
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            hideOrUnhideNearestPortals(fiber, isHidden);
            break;
          case 6:
            try {
              var instance$jscomp$0 = fiber.stateNode;
              isHidden ? hideTextInstance(instance$jscomp$0) : unhideTextInstance(instance$jscomp$0, fiber.memoizedProps), viewTransitionMutationContext = !0;
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            break;
          case 18:
            try {
              var instance$jscomp$1 = fiber.stateNode;
              isHidden ? hideDehydratedBoundary(instance$jscomp$1) : unhideDehydratedBoundary(fiber.stateNode);
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            break;
          case 22:
          case 23:
            fiber.memoizedState === null && hideOrUnhideAllChildren(fiber, isHidden);
            break;
          default:
            hideOrUnhideAllChildren(fiber, isHidden);
        }
    }
    function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
      if (supportsMutation && parentFiber.subtreeFlags & 67108864)
        for (parentFiber = parentFiber.child;parentFiber !== null; ) {
          var fiber = parentFiber, isHidden = isHidden$jscomp$0;
          if (supportsMutation)
            switch (fiber.tag) {
              case 4:
                hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
                break;
              case 22:
                fiber.memoizedState === null && hideOrUnhideNearestPortals(fiber, isHidden);
                break;
              default:
                hideOrUnhideNearestPortals(fiber, isHidden);
            }
          parentFiber = parentFiber.sibling;
        }
    }
    function detachFiberAfterEffects(fiber) {
      var alternate = fiber.alternate;
      alternate !== null && (fiber.alternate = null, detachFiberAfterEffects(alternate)), fiber.child = null, fiber.deletions = null, fiber.sibling = null, fiber.tag === 5 && (alternate = fiber.stateNode, alternate !== null && detachDeletedInstance(alternate)), fiber.stateNode = null, fiber.return = null, fiber.dependencies = null, fiber.memoizedProps = null, fiber.memoizedState = null, fiber.pendingProps = null, fiber.stateNode = null, fiber.updateQueue = null;
    }
    function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
      for (parent = parent.child;parent !== null; )
        commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
    }
    function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
      if (injectedHook && typeof injectedHook.onCommitFiberUnmount === "function")
        try {
          injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
        } catch (err) {}
      switch (deletedFiber.tag) {
        case 26:
          if (supportsResources) {
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber), deletedFiber.memoizedState ? releaseResource(deletedFiber.memoizedState) : deletedFiber.stateNode && (offscreenSubtreeWasHidden || unmountHoistable(deletedFiber.stateNode));
            break;
          }
        case 27:
          if (supportsSingletons) {
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
            var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
            isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber), releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps), hostParent = prevHostParent, hostParentIsContainer = prevHostParentIsContainer;
            break;
          }
        case 5:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
        case 6:
          if (deletedFiber.tag === 6 && commitFragmentInstanceDeletionEffects(deletedFiber), supportsMutation) {
            if (prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer, hostParent = null, recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber), hostParent = prevHostParent, hostParentIsContainer = prevHostParentIsContainer, hostParent !== null)
              if (hostParentIsContainer)
                try {
                  removeChildFromContainer(hostParent, deletedFiber.stateNode), viewTransitionMutationContext = !0;
                } catch (error) {
                  captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
                }
              else
                try {
                  removeChild(hostParent, deletedFiber.stateNode), viewTransitionMutationContext = !0;
                } catch (error) {
                  captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
                }
          } else
            recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
          break;
        case 18:
          supportsMutation && hostParent !== null && (hostParentIsContainer ? clearSuspenseBoundaryFromContainer(hostParent, deletedFiber.stateNode) : clearSuspenseBoundary(hostParent, deletedFiber.stateNode));
          break;
        case 4:
          supportsMutation ? (prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer, hostParent = deletedFiber.stateNode.containerInfo, hostParentIsContainer = !0, recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber), hostParent = prevHostParent, hostParentIsContainer = prevHostParentIsContainer) : (supportsPersistence && commitHostPortalContainerChildren(deletedFiber.stateNode, deletedFiber, createContainerChildSet()), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber));
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor), offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
          break;
        case 1:
          offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, typeof prevHostParent.componentWillUnmount === "function" && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent)), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
          break;
        case 21:
          recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
          break;
        case 22:
          offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || deletedFiber.memoizedState !== null, recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber), offscreenSubtreeWasHidden = prevHostParent;
          break;
        case 30:
          safelyDetachRef(deletedFiber, nearestMountedAncestor), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
          break;
        case 7:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
          break;
        default:
          recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
      }
    }
    function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
      if (supportsHydration && finishedWork.memoizedState === null && (finishedRoot = finishedWork.alternate, finishedRoot !== null && (finishedRoot = finishedRoot.memoizedState, finishedRoot !== null))) {
        finishedRoot = finishedRoot.dehydrated;
        try {
          commitHydratedActivityInstance(finishedRoot);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
    }
    function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
      if (supportsHydration && finishedWork.memoizedState === null && (finishedRoot = finishedWork.alternate, finishedRoot !== null && (finishedRoot = finishedRoot.memoizedState, finishedRoot !== null && (finishedRoot = finishedRoot.dehydrated, finishedRoot !== null))))
        try {
          commitHydratedSuspenseInstance(finishedRoot);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
    }
    function getRetryCache(finishedWork) {
      switch (finishedWork.tag) {
        case 31:
        case 13:
        case 19:
          var retryCache = finishedWork.stateNode;
          return retryCache === null && (retryCache = finishedWork.stateNode = new PossiblyWeakSet), retryCache;
        case 22:
          return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, retryCache === null && (retryCache = finishedWork._retryCache = new PossiblyWeakSet), retryCache;
        default:
          throw Error(formatProdErrorMessage(435, finishedWork.tag));
      }
    }
    function attachSuspenseRetryListeners(finishedWork, wakeables) {
      var retryCache = getRetryCache(finishedWork);
      wakeables.forEach(function(wakeable) {
        if (!retryCache.has(wakeable)) {
          retryCache.add(wakeable);
          var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
          wakeable.then(retry, retry);
        }
      });
    }
    function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
      var deletions = parentFiber.deletions;
      if (deletions !== null)
        for (var i = 0;i < deletions.length; i++) {
          var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber;
          if (supportsMutation) {
            var parent = returnFiber;
            a:
              for (;parent !== null; ) {
                switch (parent.tag) {
                  case 27:
                    if (supportsSingletons) {
                      if (isSingletonScope(parent.type)) {
                        hostParent = parent.stateNode, hostParentIsContainer = !1;
                        break a;
                      }
                      break;
                    }
                  case 5:
                    hostParent = parent.stateNode, hostParentIsContainer = !1;
                    break a;
                  case 3:
                  case 4:
                    hostParent = parent.stateNode.containerInfo, hostParentIsContainer = !0;
                    break a;
                }
                parent = parent.return;
              }
            if (hostParent === null)
              throw Error(formatProdErrorMessage(160));
            commitDeletionEffectsOnFiber(root, returnFiber, childToDelete), hostParent = null, hostParentIsContainer = !1;
          } else
            commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
          root = childToDelete.alternate, root !== null && (root.return = null), childToDelete.return = null;
        }
      if (parentFiber.subtreeFlags & 13886)
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
    }
    function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
      var current = finishedWork.alternate, flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          if (flags & 4 && (current = finishedWork.updateQueue, current = current !== null ? current.events : null, current !== null))
            for (var ii = 0;ii < current.length; ii++) {
              var _eventPayloads$ii2 = current[ii];
              _eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
            }
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
          break;
        case 1:
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, finishedWork !== null && (root = finishedWork.callbacks, root !== null && (flags = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = flags === null ? root : flags.concat(root))));
          break;
        case 26:
          if (supportsResources) {
            ii = currentHoistableRoot, recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), flags & 4 && (lanes = current !== null ? current.memoizedState : null, flags = finishedWork.memoizedState, current === null ? flags === null ? finishedWork.stateNode === null ? finishedWork.stateNode = offscreenSubtreeIsHidden ? createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork) : hydrateHoistable(ii, finishedWork.type, finishedWork.memoizedProps, finishedWork) : offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : finishedWork.stateNode = acquireResource(ii, flags, finishedWork.memoizedProps) : lanes !== flags ? (lanes === null ? (root = current.stateNode, root === null || offscreenSubtreeWasHidden || unmountHoistable(root)) : releaseResource(lanes), flags === null ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, flags, finishedWork.memoizedProps)) : flags === null && finishedWork.stateNode !== null && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps));
            break;
          }
        case 27:
          if (supportsSingletons) {
            recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), current !== null && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
            break;
          }
        case 5:
          if (ii = offscreenDirectParentIsHidden, offscreenDirectParentIsHidden = !1, recursivelyTraverseMutationEffects(root, finishedWork, lanes), offscreenDirectParentIsHidden = ii, commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), supportsMutation) {
            if (finishedWork.flags & 32) {
              root = finishedWork.stateNode;
              try {
                resetTextContent(root), viewTransitionMutationContext = !0;
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            flags & 4 && finishedWork.stateNode != null && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, current !== null ? current.memoizedProps : root)), flags & 1024 && (needsFormReset = !0);
          } else
            supportsPersistence && finishedWork.alternate !== null && (finishedWork.alternate.stateNode = finishedWork.stateNode);
          break;
        case 6:
          if (recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 4 && supportsMutation) {
            if (finishedWork.stateNode === null)
              throw Error(formatProdErrorMessage(162));
            root = finishedWork.memoizedProps, flags = current !== null ? current.memoizedProps : root, lanes = finishedWork.stateNode;
            try {
              commitTextUpdate(lanes, flags, root), viewTransitionMutationContext = !0;
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          break;
        case 3:
          if (viewTransitionMutationContext = !1, supportsResources ? (prepareToCommitHoistables(), ii = currentHoistableRoot, currentHoistableRoot = getHoistableRoot(root.containerInfo), recursivelyTraverseMutationEffects(root, finishedWork, lanes), currentHoistableRoot = ii) : recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 4) {
            if (supportsMutation && supportsHydration && current !== null && current.memoizedState.isDehydrated)
              try {
                commitHydratedContainer(root.containerInfo);
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            if (supportsPersistence) {
              flags = root.containerInfo, root = root.pendingChildren;
              try {
                replaceContainerChildren(flags, root), viewTransitionMutationContext = !0;
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
          }
          needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork)), viewTransitionMutationContext = !1;
          break;
        case 4:
          current = offscreenDirectParentIsHidden, offscreenDirectParentIsHidden = offscreenSubtreeIsHidden, ii = pushMutationContext(), supportsResources ? (_eventPayloads$ii2 = currentHoistableRoot, currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo), recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), currentHoistableRoot = _eventPayloads$ii2) : (recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork)), viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0), viewTransitionMutationContext = ii, offscreenDirectParentIsHidden = current, flags & 4 && supportsPersistence && commitHostPortalContainerChildren(finishedWork.stateNode, finishedWork, finishedWork.stateNode.pendingChildren);
          break;
        case 12:
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
          break;
        case 31:
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 4 && (root = finishedWork.updateQueue, root !== null && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
          break;
        case 13:
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), finishedWork.child.flags & 8192 && finishedWork.memoizedState !== null !== (current !== null && current.memoizedState !== null) && (globalMostRecentFallbackTime = now()), flags & 4 && (root = finishedWork.updateQueue, root !== null && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
          break;
        case 22:
          ii = finishedWork.memoizedState !== null, _eventPayloads$ii2 = current !== null && current.memoizedState !== null;
          var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$147 = offscreenDirectParentIsHidden;
          offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii, offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$147 || ii, offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2, recursivelyTraverseMutationEffects(root, finishedWork, lanes), offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden, offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$147, offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden, commitReconciliationEffects(finishedWork), flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || current === null || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = supportsSingletons ? 2 : 0, lanes = _eventPayloads$ii2 || offscreenSubtreeWasHidden, current = offscreenSubtreeIsHidden, _eventPayloads$ii2 = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = lanes, recursivelyTraverseDisappearLayoutEffects(finishedWork, root), offscreenSubtreeIsHidden = current, offscreenSubtreeWasHidden = _eventPayloads$ii2), supportsMutation && (ii || !offscreenDirectParentIsHidden) && hideOrUnhideAllChildren(finishedWork, ii)), flags & 4 && (root = finishedWork.updateQueue, root !== null && (flags = root.retryQueue, flags !== null && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, flags))));
          break;
        case 19:
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), flags & 4 && (root = finishedWork.updateQueue, root !== null && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
          break;
        case 30:
          flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), flags = pushMutationContext(), ii = inUpdateViewTransition, _eventPayloads$ii2 = (lanes & 335544064) === lanes, prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps, inUpdateViewTransition = _eventPayloads$ii2 && getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update) !== "none", recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork), _eventPayloads$ii2 && current !== null && viewTransitionMutationContext && (finishedWork.flags |= 4), inUpdateViewTransition = ii, viewTransitionMutationContext = flags;
          break;
        case 21:
          break;
        case 7:
          flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), current && current.stateNode !== null && updateFragmentInstanceFiber(finishedWork, current.stateNode);
        default:
          recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
      }
    }
    function commitReconciliationEffects(finishedWork) {
      var flags = finishedWork.flags;
      if (flags & 2) {
        try {
          for (var hostParentFiber, parentFiber = finishedWork.return;parentFiber !== null; ) {
            if (isHostParent(parentFiber)) {
              hostParentFiber = parentFiber;
              break;
            }
            parentFiber = parentFiber.return;
          }
          parentFiber = null;
          for (var parent = finishedWork.return;parent !== null; ) {
            if (isFragmentInstanceParent(parent)) {
              var fragmentInstance = parent.stateNode;
              parentFiber === null ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
            }
            if (isFragmentInstanceHostBoundary(parent))
              break;
            parent = parent.return;
          }
          var JSCompiler_inline_result = parentFiber;
          if (supportsMutation) {
            if (hostParentFiber == null)
              throw Error(formatProdErrorMessage(160));
            switch (hostParentFiber.tag) {
              case 27:
                if (supportsSingletons) {
                  var parent$jscomp$0 = hostParentFiber.stateNode, before = getHostSibling(finishedWork);
                  insertOrAppendPlacementNode(finishedWork, before, parent$jscomp$0, JSCompiler_inline_result);
                  break;
                }
              case 5:
                var parent$131 = hostParentFiber.stateNode;
                hostParentFiber.flags & 32 && (resetTextContent(parent$131), hostParentFiber.flags &= -33);
                var before$132 = getHostSibling(finishedWork);
                insertOrAppendPlacementNode(finishedWork, before$132, parent$131, JSCompiler_inline_result);
                break;
              case 3:
              case 4:
                var parent$133 = hostParentFiber.stateNode.containerInfo, before$134 = getHostSibling(finishedWork);
                insertOrAppendPlacementNodeIntoContainer(finishedWork, before$134, parent$133, JSCompiler_inline_result);
                break;
              default:
                throw Error(formatProdErrorMessage(161));
            }
          } else
            commitImmutablePlacementNodeToFragmentInstances(finishedWork, JSCompiler_inline_result);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
        finishedWork.flags &= -3;
      }
      flags & 4096 && (finishedWork.flags &= -4097);
    }
    function recursivelyResetForms(parentFiber) {
      if (parentFiber.subtreeFlags & 1024)
        for (parentFiber = parentFiber.child;parentFiber !== null; ) {
          var fiber = parentFiber;
          recursivelyResetForms(fiber), fiber.tag === 5 && fiber.flags & 1024 && resetFormInstance(fiber.stateNode), parentFiber = parentFiber.sibling;
        }
    }
    function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
      if (parentFiber.subtreeFlags & 9270)
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
      else
        measureNestedViewTransitions(parentFiber, !1);
    }
    function commitAfterMutationEffectsOnFiber(finishedWork, root) {
      var current = finishedWork.alternate;
      if (current === null)
        commitEnterViewTransitions(finishedWork, !1);
      else
        switch (finishedWork.tag) {
          case 3:
            if (rootViewTransitionNameCanceled = viewTransitionContextChanged = !1, pushViewTransitionCancelableScope(), recursivelyTraverseAfterMutationEffects(root, finishedWork), !viewTransitionContextChanged && !rootViewTransitionAffected) {
              if (finishedWork = viewTransitionCancelableChildren, finishedWork !== null)
                for (var i = 0;i < finishedWork.length; i += 3)
                  cancelViewTransitionName(finishedWork[i], finishedWork[i + 1], finishedWork[i + 2]);
              cancelRootViewTransitionName(root.containerInfo), rootViewTransitionNameCanceled = !0;
            }
            viewTransitionCancelableChildren = null;
            break;
          case 5:
            recursivelyTraverseAfterMutationEffects(root, finishedWork);
            break;
          case 4:
            i = viewTransitionContextChanged, viewTransitionContextChanged = !1, recursivelyTraverseAfterMutationEffects(root, finishedWork), viewTransitionContextChanged && (rootViewTransitionAffected = !0), viewTransitionContextChanged = i;
            break;
          case 22:
            finishedWork.memoizedState === null && (current.memoizedState !== null ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
            break;
          case 30:
            i = viewTransitionContextChanged;
            var prevCancelableChildren = pushViewTransitionCancelableScope();
            viewTransitionContextChanged = !1, recursivelyTraverseAfterMutationEffects(root, finishedWork), viewTransitionContextChanged && (finishedWork.flags |= 4);
            var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
            root = getViewTransitionName(props, state), state = getViewTransitionName(current.memoizedProps, state);
            var className = getViewTransitionClassName(props.default, props.update);
            className === "none" ? current = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, current = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (props === null ? 0 : props.length) && (finishedWork.flags |= 32)), (finishedWork.flags & 4) !== 0 && current ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = prevCancelableChildren) : prevCancelableChildren !== null && (prevCancelableChildren.push.apply(prevCancelableChildren, viewTransitionCancelableChildren), viewTransitionCancelableChildren = prevCancelableChildren), viewTransitionContextChanged = (finishedWork.flags & 32) !== 0 ? !0 : i;
            break;
          default:
            recursivelyTraverseAfterMutationEffects(root, finishedWork);
        }
    }
    function recursivelyTraverseLayoutEffects(root, parentFiber) {
      if (parentFiber.subtreeFlags & 8772)
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
    }
    function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
      for (parentFiber = parentFiber.child;parentFiber !== null; ) {
        var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            commitHookEffectListUnmount(4, finishedWork, finishedWork.return), recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
            break;
          case 1:
            safelyDetachRef(finishedWork, finishedWork.return);
            var instance = finishedWork.stateNode;
            typeof instance.componentWillUnmount === "function" && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance), recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
            break;
          case 27:
            supportsSingletons && (layoutEffectTraversalFlags & 2) !== 0 && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
          case 5:
            safelyDetachRef(finishedWork, finishedWork.return), finishedWork.tag !== 5 && finishedWork.tag !== 27 || commitFragmentInstanceDeletionEffects(finishedWork), recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
            break;
          case 6:
            commitFragmentInstanceDeletionEffects(finishedWork);
            break;
          case 26:
            safelyDetachRef(finishedWork, finishedWork.return), supportsResources && (instance = finishedWork.stateNode, finishedWork.memoizedState !== null || instance === null || offscreenSubtreeWasHidden || unmountHoistable(instance)), recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
            break;
          case 22:
            finishedWork.memoizedState === null && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
            break;
          case 30:
            safelyDetachRef(finishedWork, finishedWork.return), recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
            break;
          case 7:
            safelyDetachRef(finishedWork, finishedWork.return);
          default:
            recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
      layoutEffectTraversalFlags = (parentFiber.subtreeFlags & 8772) !== 0 ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
      for (parentFiber = parentFiber.child;parentFiber !== null; ) {
        var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = (layoutEffectTraversalFlags & 1) !== 0;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), commitHookEffectListMount(4, finishedWork);
            break;
          case 1:
            if (recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), current = finishedWork, finishedRoot = current.stateNode, typeof finishedRoot.componentDidMount === "function")
              try {
                finishedRoot.componentDidMount();
              } catch (error) {
                captureCommitPhaseError(current, current.return, error);
              }
            if (current = finishedWork, finishedRoot = current.updateQueue, finishedRoot !== null) {
              var instance = current.stateNode;
              try {
                var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
                if (hiddenCallbacks !== null)
                  for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0;finishedRoot < hiddenCallbacks.length; finishedRoot++)
                    callCallback(hiddenCallbacks[finishedRoot], instance);
              } catch (error) {
                captureCommitPhaseError(current, current.return, error);
              }
            }
            includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 27:
            supportsSingletons && (layoutEffectTraversalFlags & 2) !== 0 && commitHostSingletonAcquisition(finishedWork);
          case 5:
            finishedWork.tag !== 5 && finishedWork.tag !== 27 || commitFragmentInstanceInsertionEffects(finishedWork), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), includeWorkInProgressEffects && current === null && flags & 4 && commitHostMount(finishedWork), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 6:
            commitFragmentInstanceInsertionEffects(finishedWork);
            break;
          case 26:
            supportsResources && (instance = finishedWork.stateNode, finishedWork.memoizedState !== null || instance === null || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance)), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), includeWorkInProgressEffects && current === null && flags & 4 && commitHostMount(finishedWork), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 12:
            recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
            break;
          case 31:
            recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 13:
            recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 22:
            finishedWork.memoizedState === null && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 30:
            recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 7:
            safelyAttachRef(finishedWork, finishedWork.return);
          default:
            recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function commitOffscreenPassiveMountEffects(current, finishedWork) {
      var previousCache = null;
      current !== null && current.memoizedState !== null && current.memoizedState.cachePool !== null && (previousCache = current.memoizedState.cachePool.pool), current = null, finishedWork.memoizedState !== null && finishedWork.memoizedState.cachePool !== null && (current = finishedWork.memoizedState.cachePool.pool), current !== previousCache && (current != null && current.refCount++, previousCache != null && releaseCache(previousCache));
    }
    function commitCachePassiveMountEffect(current, finishedWork) {
      current = null, finishedWork.alternate !== null && (current = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== current && (finishedWork.refCount++, current != null && releaseCache(current));
    }
    function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
      var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
      if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256))
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
      else
        isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
    }
    function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
      var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
      isViewTransitionEligible && finishedWork.alternate === null && finishedWork.return !== null && finishedWork.return.alternate !== null && restoreEnterOrExitViewTransitions(finishedWork);
      var flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions), flags & 2048 && commitHookEffectListMount(9, finishedWork);
          break;
        case 1:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
          break;
        case 3:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions), isViewTransitionEligible && supportsMutation && rootViewTransitionNameCanceled && restoreRootViewTransitionName(finishedRoot.containerInfo), flags & 2048 && (finishedRoot = null, finishedWork.alternate !== null && (finishedRoot = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== finishedRoot && (finishedWork.refCount++, finishedRoot != null && releaseCache(finishedRoot)));
          break;
        case 12:
          if (flags & 2048) {
            recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions), finishedRoot = finishedWork.stateNode;
            try {
              var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
              typeof onPostCommit === "function" && onPostCommit(id, finishedWork.alternate === null ? "mount" : "update", finishedRoot.passiveEffectDuration, -0);
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          } else
            recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
          break;
        case 31:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
          break;
        case 13:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
          break;
        case 23:
          break;
        case 22:
          _finishedWork$memoize2 = finishedWork.stateNode, id = finishedWork.alternate, finishedWork.memoizedState !== null ? (isViewTransitionEligible && id !== null && id.memoizedState === null && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && id !== null && id.memoizedState !== null && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, (finishedWork.subtreeFlags & 10256) !== 0 || !1))), flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
          break;
        case 24:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions), flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
          break;
        case 30:
          isViewTransitionEligible && (isViewTransitionEligible = finishedWork.alternate, isViewTransitionEligible !== null && (restoreViewTransitionOnHostInstances(isViewTransitionEligible.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0))), recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
          break;
        default:
          recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
      }
    }
    function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
      includeWorkInProgressEffects = includeWorkInProgressEffects && ((parentFiber.subtreeFlags & 10256) !== 0 || !1);
      for (parentFiber = parentFiber.child;parentFiber !== null; ) {
        var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects), commitHookEffectListMount(8, finishedWork);
            break;
          case 23:
            break;
          case 22:
            var instance = finishedWork.stateNode;
            finishedWork.memoizedState !== null ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects)), includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
            break;
          case 24:
            recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects), includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
            break;
          default:
            recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child;parentFiber !== null; ) {
          var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
          switch (finishedWork.tag) {
            case 22:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork), flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
              break;
            case 24:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork), flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
              break;
            default:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          }
          parentFiber = parentFiber.sibling;
        }
    }
    function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
      if (parentFiber.subtreeFlags & suspenseyCommitFlag)
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
    }
    function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
      switch (fiber.tag) {
        case 26:
          if (recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), fiber.flags & suspenseyCommitFlag)
            if (fiber.memoizedState !== null)
              suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps);
            else {
              var instance = fiber.stateNode, type = fiber.type;
              fiber = fiber.memoizedProps, ((committedLanes & 335544128) === committedLanes || maySuspendCommitInSyncRender(type, fiber)) && suspendInstance(suspendedState, instance, type, fiber);
            }
          break;
        case 5:
          recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), fiber.flags & suspenseyCommitFlag && (instance = fiber.stateNode, type = fiber.type, fiber = fiber.memoizedProps, ((committedLanes & 335544128) === committedLanes || maySuspendCommitInSyncRender(type, fiber)) && suspendInstance(suspendedState, instance, type, fiber));
          break;
        case 3:
        case 4:
          supportsResources ? (instance = currentHoistableRoot, currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo), recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), currentHoistableRoot = instance) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
          break;
        case 22:
          fiber.memoizedState === null && (instance = fiber.alternate, instance !== null && instance.memoizedState !== null ? (instance = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = instance) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
          break;
        case 30:
          (fiber.flags & suspenseyCommitFlag) !== 0 && (instance = fiber.memoizedProps.name, instance != null && instance !== "auto" && (type = fiber.stateNode, type.paired = null, appearingViewTransitions === null && (appearingViewTransitions = /* @__PURE__ */ new Map), appearingViewTransitions.set(instance, type))), recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
          break;
        default:
          recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
      }
    }
    function detachAlternateSiblings(parentFiber) {
      var previousFiber = parentFiber.alternate;
      if (previousFiber !== null && (parentFiber = previousFiber.child, parentFiber !== null)) {
        previousFiber.child = null;
        do
          previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
        while (parentFiber !== null);
      }
    }
    function recursivelyTraversePassiveUnmountEffects(parentFiber) {
      var deletions = parentFiber.deletions;
      if ((parentFiber.flags & 16) !== 0) {
        if (deletions !== null)
          for (var i = 0;i < deletions.length; i++) {
            var childToDelete = deletions[i];
            nextEffect = childToDelete, commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
          }
        detachAlternateSiblings(parentFiber);
      }
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child;parentFiber !== null; )
          commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
    }
    function commitPassiveUnmountOnFiber(finishedWork) {
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraversePassiveUnmountEffects(finishedWork), finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
          break;
        case 3:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        case 12:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        case 22:
          var instance = finishedWork.stateNode;
          finishedWork.memoizedState !== null && instance._visibility & 2 && (finishedWork.return === null || finishedWork.return.tag !== 13) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        default:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
      }
    }
    function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
      var deletions = parentFiber.deletions;
      if ((parentFiber.flags & 16) !== 0) {
        if (deletions !== null)
          for (var i = 0;i < deletions.length; i++) {
            var childToDelete = deletions[i];
            nextEffect = childToDelete, commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
          }
        detachAlternateSiblings(parentFiber);
      }
      for (parentFiber = parentFiber.child;parentFiber !== null; ) {
        switch (deletions = parentFiber, deletions.tag) {
          case 0:
          case 11:
          case 15:
            commitHookEffectListUnmount(8, deletions, deletions.return), recursivelyTraverseDisconnectPassiveEffects(deletions);
            break;
          case 22:
            i = deletions.stateNode, i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
            break;
          default:
            recursivelyTraverseDisconnectPassiveEffects(deletions);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
      for (;nextEffect !== null; ) {
        var fiber = nextEffect;
        switch (fiber.tag) {
          case 0:
          case 11:
          case 15:
            commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
            break;
          case 23:
          case 22:
            if (fiber.memoizedState !== null && fiber.memoizedState.cachePool !== null) {
              var cache = fiber.memoizedState.cachePool.pool;
              cache != null && cache.refCount++;
            }
            break;
          case 24:
            releaseCache(fiber.memoizedState.cache);
        }
        if (cache = fiber.child, cache !== null)
          cache.return = fiber, nextEffect = cache;
        else
          a:
            for (fiber = deletedSubtreeRoot;nextEffect !== null; ) {
              cache = nextEffect;
              var sibling = cache.sibling, returnFiber = cache.return;
              if (detachFiberAfterEffects(cache), cache === fiber) {
                nextEffect = null;
                break a;
              }
              if (sibling !== null) {
                sibling.return = returnFiber, nextEffect = sibling;
                break a;
              }
              nextEffect = returnFiber;
            }
      }
    }
    function findFiberRootForHostRoot(hostRoot) {
      var maybeFiber = getInstanceFromNode(hostRoot);
      if (maybeFiber != null) {
        if (typeof maybeFiber.memoizedProps["data-testname"] !== "string")
          throw Error(formatProdErrorMessage(364));
        return maybeFiber;
      }
      if (hostRoot = findFiberRoot(hostRoot), hostRoot === null)
        throw Error(formatProdErrorMessage(362));
      return hostRoot.stateNode.current;
    }
    function matchSelector(fiber$jscomp$0, selector) {
      var tag = fiber$jscomp$0.tag;
      switch (selector.$$typeof) {
        case COMPONENT_TYPE:
          if (fiber$jscomp$0.type === selector.value)
            return !0;
          break;
        case HAS_PSEUDO_CLASS_TYPE:
          a: {
            selector = selector.value, fiber$jscomp$0 = [fiber$jscomp$0, 0];
            for (tag = 0;tag < fiber$jscomp$0.length; ) {
              var fiber = fiber$jscomp$0[tag++], tag$jscomp$0 = fiber.tag, selectorIndex = fiber$jscomp$0[tag++], selector$jscomp$0 = selector[selectorIndex];
              if (tag$jscomp$0 !== 5 && tag$jscomp$0 !== 26 && tag$jscomp$0 !== 27 || !isHiddenSubtree(fiber)) {
                for (;selector$jscomp$0 != null && matchSelector(fiber, selector$jscomp$0); )
                  selectorIndex++, selector$jscomp$0 = selector[selectorIndex];
                if (selectorIndex === selector.length) {
                  selector = !0;
                  break a;
                } else
                  for (fiber = fiber.child;fiber !== null; )
                    fiber$jscomp$0.push(fiber, selectorIndex), fiber = fiber.sibling;
              }
            }
            selector = !1;
          }
          return selector;
        case ROLE_TYPE:
          if ((tag === 5 || tag === 26 || tag === 27) && matchAccessibilityRole(fiber$jscomp$0.stateNode, selector.value))
            return !0;
          break;
        case TEXT_TYPE:
          if (tag === 5 || tag === 6 || tag === 26 || tag === 27) {
            if (fiber$jscomp$0 = getTextContent(fiber$jscomp$0), fiber$jscomp$0 !== null && 0 <= fiber$jscomp$0.indexOf(selector.value))
              return !0;
          }
          break;
        case TEST_NAME_TYPE:
          if (tag === 5 || tag === 26 || tag === 27) {
            if (fiber$jscomp$0 = fiber$jscomp$0.memoizedProps["data-testname"], typeof fiber$jscomp$0 === "string" && fiber$jscomp$0.toLowerCase() === selector.value.toLowerCase())
              return !0;
          }
          break;
        default:
          throw Error(formatProdErrorMessage(365));
      }
      return !1;
    }
    function selectorToString(selector) {
      switch (selector.$$typeof) {
        case COMPONENT_TYPE:
          return "<" + (getComponentNameFromType(selector.value) || "Unknown") + ">";
        case HAS_PSEUDO_CLASS_TYPE:
          return ":has(" + (selectorToString(selector) || "") + ")";
        case ROLE_TYPE:
          return '[role="' + selector.value + '"]';
        case TEXT_TYPE:
          return '"' + selector.value + '"';
        case TEST_NAME_TYPE:
          return '[data-testname="' + selector.value + '"]';
        default:
          throw Error(formatProdErrorMessage(365));
      }
    }
    function findPaths(root, selectors) {
      var matchingFibers = [];
      root = [root, 0];
      for (var index = 0;index < root.length; ) {
        var fiber = root[index++], tag = fiber.tag, selectorIndex = root[index++], selector = selectors[selectorIndex];
        if (tag !== 5 && tag !== 26 && tag !== 27 || !isHiddenSubtree(fiber)) {
          for (;selector != null && matchSelector(fiber, selector); )
            selectorIndex++, selector = selectors[selectorIndex];
          if (selectorIndex === selectors.length)
            matchingFibers.push(fiber);
          else
            for (fiber = fiber.child;fiber !== null; )
              root.push(fiber, selectorIndex), fiber = fiber.sibling;
        }
      }
      return matchingFibers;
    }
    function findAllNodes(hostRoot, selectors) {
      if (!supportsTestSelectors)
        throw Error(formatProdErrorMessage(363));
      hostRoot = findFiberRootForHostRoot(hostRoot), hostRoot = findPaths(hostRoot, selectors), selectors = [], hostRoot = Array.from(hostRoot);
      for (var index = 0;index < hostRoot.length; ) {
        var node = hostRoot[index++], tag = node.tag;
        if (tag === 5 || tag === 26 || tag === 27)
          isHiddenSubtree(node) || selectors.push(node.stateNode);
        else
          for (node = node.child;node !== null; )
            hostRoot.push(node), node = node.sibling;
      }
      return selectors;
    }
    function requestUpdateLane() {
      return (executionContext & 2) !== 0 && workInProgressRootRenderLanes !== 0 ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : ReactSharedInternals.T !== null ? requestTransitionLane() : resolveUpdatePriority();
    }
    function requestDeferredLane() {
      if (workInProgressDeferredLane === 0)
        if ((workInProgressRootRenderLanes & 536870912) === 0 || isHydrating) {
          var lane = nextTransitionDeferredLane;
          nextTransitionDeferredLane <<= 1, (nextTransitionDeferredLane & 3932160) === 0 && (nextTransitionDeferredLane = 262144), workInProgressDeferredLane = lane;
        } else
          workInProgressDeferredLane = 536870912;
      return lane = suspenseHandlerStackCursor.current, lane !== null && (lane.flags |= 32), workInProgressDeferredLane;
    }
    function scheduleViewTransitionEvent(fiber, callback) {
      if (callback != null) {
        var state = fiber.stateNode, instance = state.ref;
        instance === null && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state))), pendingViewTransitionEvents === null && (pendingViewTransitionEvents = []), pendingViewTransitionEvents.push(callback.bind(null, instance));
      }
    }
    function scheduleUpdateOnFiber(root, fiber, lane) {
      if (root === workInProgressRoot && (workInProgressSuspendedReason === 2 || workInProgressSuspendedReason === 9) || root.cancelPendingCommit !== null)
        prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
      if (markRootUpdated$1(root, lane), (executionContext & 2) === 0 || root !== workInProgressRoot)
        root === workInProgressRoot && ((executionContext & 2) === 0 && (workInProgressRootInterleavedUpdatedLanes |= lane), workInProgressRootExitStatus === 4 && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
    }
    function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
      if ((executionContext & 6) !== 0)
        throw Error(formatProdErrorMessage(327));
      var shouldTimeSlice = !forceSync && (lanes & 127) === 0 && (lanes & root$jscomp$0.expiredLanes) === 0 || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
      do {
        if (exitStatus === 0) {
          workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
          break;
        } else {
          if (forceSync = root$jscomp$0.current.alternate, renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
            exitStatus = renderRootSync(root$jscomp$0, lanes, !1), renderWasConcurrent = !1;
            continue;
          }
          if (exitStatus === 2) {
            if (renderWasConcurrent = lanes, root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
              var JSCompiler_inline_result = 0;
            else
              JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = JSCompiler_inline_result !== 0 ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
            if (JSCompiler_inline_result !== 0) {
              lanes = JSCompiler_inline_result;
              a: {
                var root = root$jscomp$0;
                exitStatus = workInProgressRootConcurrentErrors;
                var wasRootDehydrated = supportsHydration && root.current.memoizedState.isDehydrated;
                if (wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256), JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1), JSCompiler_inline_result !== 2 && JSCompiler_inline_result !== 6) {
                  if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
                    root.errorRecoveryDisabledLanes |= renderWasConcurrent, workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent, exitStatus = 4;
                    break a;
                  }
                  renderWasConcurrent = workInProgressRootRecoverableErrors, workInProgressRootRecoverableErrors = exitStatus, renderWasConcurrent !== null && (workInProgressRootRecoverableErrors === null ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
                }
                exitStatus = JSCompiler_inline_result;
              }
              if (renderWasConcurrent = !1, exitStatus !== 2)
                continue;
            }
          }
          if (exitStatus === 1) {
            prepareFreshStack(root$jscomp$0, 0), markRootSuspended(root$jscomp$0, lanes, 0, !0);
            break;
          }
          a: {
            switch (shouldTimeSlice = root$jscomp$0, renderWasConcurrent = exitStatus, renderWasConcurrent) {
              case 0:
              case 1:
                throw Error(formatProdErrorMessage(345));
              case 4:
                if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes)
                  break;
              case 6:
                markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
                break a;
              case 2:
                workInProgressRootRecoverableErrors = null;
                break;
              case 3:
              case 5:
                break;
              default:
                throw Error(formatProdErrorMessage(329));
            }
            if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
              if (markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings), getNextLanes(shouldTimeSlice, 0, !0) !== 0)
                break a;
              pendingEffectsLanes = lanes, shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
              break a;
            }
            completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
          }
        }
        break;
      } while (1);
      ensureRootIsScheduled(root$jscomp$0);
    }
    function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
      root.timeoutHandle = noTimeout;
      var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
      if (suspendedCommitReason = null, isViewTransitionEligible || subtreeFlags & 8192 || (subtreeFlags & 16785408) === 16785408) {
        if (suspendedCommitReason = startSuspendingCommit(), appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && suspendOnActiveViewTransition(suspendedCommitReason, root.containerInfo), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), subtreeFlags !== null) {
          pendingEffectsLanes = lanes, root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime)), markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
          return;
        }
      }
      completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
    }
    function isRenderConsistentWithExternalStores(finishedWork) {
      for (var node = finishedWork;; ) {
        var tag = node.tag;
        if ((tag === 0 || tag === 11 || tag === 15) && node.flags & 16384 && (tag = node.updateQueue, tag !== null && (tag = tag.stores, tag !== null)))
          for (var i = 0;i < tag.length; i++) {
            var check = tag[i], getSnapshot = check.getSnapshot;
            check = check.value;
            try {
              if (!objectIs(getSnapshot(), check))
                return !1;
            } catch (error) {
              return !1;
            }
          }
        if (tag = node.child, node.subtreeFlags & 16384 && tag !== null)
          tag.return = node, node = tag;
        else {
          if (node === finishedWork)
            break;
          for (;node.sibling === null; ) {
            if (node.return === null || node.return === finishedWork)
              return !0;
            node = node.return;
          }
          node.sibling.return = node.return, node = node.sibling;
        }
      }
      return !0;
    }
    function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
      suspendedLanes = getEntangledLanes(root, suspendedLanes), suspendedLanes &= ~workInProgressRootPingedLanes, suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes, root.suspendedLanes |= suspendedLanes, root.pingedLanes &= ~suspendedLanes, didAttemptEntireTree && (root.warmLanes |= suspendedLanes), didAttemptEntireTree = root.expirationTimes;
      for (var lanes = suspendedLanes;0 < lanes; ) {
        var index$4 = 31 - clz32(lanes), lane = 1 << index$4;
        didAttemptEntireTree[index$4] = -1, lanes &= ~lane;
      }
      spawnedLane !== 0 && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
    }
    function flushSyncWork() {
      return (executionContext & 6) === 0 ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
    }
    function resetWorkInProgressStack() {
      if (workInProgress !== null) {
        if (workInProgressSuspendedReason === 0)
          var interruptedWork = workInProgress.return;
        else
          interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
        for (;interruptedWork !== null; )
          unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
        workInProgress = null;
      }
    }
    function prepareFreshStack(root, lanes) {
      var timeoutHandle = root.timeoutHandle;
      return timeoutHandle !== noTimeout && (root.timeoutHandle = noTimeout, cancelTimeout(timeoutHandle)), timeoutHandle = root.cancelPendingCommit, timeoutHandle !== null && (root.cancelPendingCommit = null, timeoutHandle()), pendingEffectsLanes = 0, resetWorkInProgressStack(), workInProgressRoot = root, workInProgress = timeoutHandle = createWorkInProgress(root.current, null), workInProgressRootRenderLanes = lanes, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes), workInProgressRootDidAttachPingListener = !1, workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0, workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, entangledRenderLanes = getEntangledLanes(root, lanes), finishQueueingConcurrentUpdates(), timeoutHandle;
    }
    function handleThrow(root, thrownValue) {
      currentlyRenderingFiber = null, ReactSharedInternals.H = ContextOnlyDispatcher, thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : thrownValue !== null && typeof thrownValue === "object" && typeof thrownValue.then === "function" ? 6 : 1, workInProgressThrownValue = thrownValue, workInProgress === null && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
    }
    function shouldRemainOnPreviousScreen() {
      var handler = suspenseHandlerStackCursor.current;
      return handler === null ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? shellBoundary === null ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || (workInProgressRootRenderLanes & 536870912) !== 0 ? handler === shellBoundary : !1;
    }
    function pushDispatcher() {
      var prevDispatcher = ReactSharedInternals.H;
      return ReactSharedInternals.H = ContextOnlyDispatcher, prevDispatcher === null ? ContextOnlyDispatcher : prevDispatcher;
    }
    function pushAsyncDispatcher() {
      var prevAsyncDispatcher = ReactSharedInternals.A;
      return ReactSharedInternals.A = DefaultAsyncDispatcher, prevAsyncDispatcher;
    }
    function renderDidSuspendDelayIfPossible() {
      workInProgressRootExitStatus = 4, workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && suspenseHandlerStackCursor.current !== null || (workInProgressRootIsPrerendering = !0), (workInProgressRootSkippedLanes & 134217727) === 0 && (workInProgressRootInterleavedUpdatedLanes & 134217727) === 0 || workInProgressRoot === null || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
    }
    function renderRootSync(root, lanes, shouldYieldForPrerendering) {
      var prevExecutionContext = executionContext;
      executionContext |= 2;
      var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
      if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes)
        workInProgressTransitions = null, prepareFreshStack(root, lanes);
      lanes = !1;
      var exitStatus = workInProgressRootExitStatus;
      a:
        do
          try {
            if (workInProgressSuspendedReason !== 0 && workInProgress !== null) {
              var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
              switch (workInProgressSuspendedReason) {
                case 8:
                  resetWorkInProgressStack(), exitStatus = 6;
                  break a;
                case 3:
                case 2:
                case 9:
                case 6:
                  suspenseHandlerStackCursor.current === null && (lanes = !0);
                  var reason = workInProgressSuspendedReason;
                  if (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason), shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
                    exitStatus = 0;
                    break a;
                  }
                  break;
                default:
                  reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
              }
            }
            workLoopSync(), exitStatus = workInProgressRootExitStatus;
            break;
          } catch (thrownValue$169) {
            handleThrow(root, thrownValue$169);
          }
        while (1);
      return lanes && root.shellSuspendCounter++, lastContextDependency = currentlyRenderingFiber$1 = null, executionContext = prevExecutionContext, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, workInProgress === null && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates()), exitStatus;
    }
    function workLoopSync() {
      for (;workInProgress !== null; )
        performUnitOfWork(workInProgress);
    }
    function renderRootConcurrent(root, lanes) {
      var prevExecutionContext = executionContext;
      executionContext |= 2;
      var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
      workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
      a:
        do
          try {
            if (workInProgressSuspendedReason !== 0 && workInProgress !== null) {
              lanes = workInProgress;
              var thrownValue = workInProgressThrownValue;
              b:
                switch (workInProgressSuspendedReason) {
                  case 1:
                    workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
                    break;
                  case 2:
                  case 9:
                    if (isThenableResolved(thrownValue)) {
                      workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes);
                      break;
                    }
                    lanes = function() {
                      workInProgressSuspendedReason !== 2 && workInProgressSuspendedReason !== 9 || workInProgressRoot !== root || (workInProgressSuspendedReason = 7), ensureRootIsScheduled(root);
                    }, thrownValue.then(lanes, lanes);
                    break a;
                  case 3:
                    workInProgressSuspendedReason = 7;
                    break a;
                  case 4:
                    workInProgressSuspendedReason = 5;
                    break a;
                  case 7:
                    isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
                    break;
                  case 5:
                    var resource = null;
                    switch (workInProgress.tag) {
                      case 26:
                        resource = workInProgress.memoizedState;
                      case 5:
                      case 27:
                        var hostFiber = workInProgress, { type, pendingProps: props } = hostFiber;
                        if (resource ? preloadResource(resource) : preloadInstance(hostFiber.stateNode, type, props)) {
                          workInProgressSuspendedReason = 0, workInProgressThrownValue = null;
                          var sibling = hostFiber.sibling;
                          if (sibling !== null)
                            workInProgress = sibling;
                          else {
                            var returnFiber = hostFiber.return;
                            returnFiber !== null ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
                          }
                          break b;
                        }
                    }
                    workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
                    break;
                  case 6:
                    workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
                    break;
                  case 8:
                    resetWorkInProgressStack(), workInProgressRootExitStatus = 6;
                    break a;
                  default:
                    throw Error(formatProdErrorMessage(462));
                }
            }
            workLoopConcurrentByScheduler();
            break;
          } catch (thrownValue$171) {
            handleThrow(root, thrownValue$171);
          }
        while (1);
      if (lastContextDependency = currentlyRenderingFiber$1 = null, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, executionContext = prevExecutionContext, workInProgress !== null)
        return 0;
      return workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates(), workInProgressRootExitStatus;
    }
    function workLoopConcurrentByScheduler() {
      for (;workInProgress !== null && !shouldYield(); )
        performUnitOfWork(workInProgress);
    }
    function performUnitOfWork(unitOfWork) {
      var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
      unitOfWork.memoizedProps = unitOfWork.pendingProps, next === null ? completeUnitOfWork(unitOfWork) : workInProgress = next;
    }
    function replaySuspendedUnitOfWork(unitOfWork) {
      var next = unitOfWork, current = next.alternate;
      switch (next.tag) {
        case 15:
        case 0:
          next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
          break;
        case 11:
          next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
          break;
        case 5:
          resetHooksOnUnwind(next);
          var fiber = next;
          supportsHydration && fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), fiber.tag === 5 && fiber.stateNode != null && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
        default:
          unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
      }
      unitOfWork.memoizedProps = unitOfWork.pendingProps, next === null ? completeUnitOfWork(unitOfWork) : workInProgress = next;
    }
    function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
      lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(unitOfWork), thenableState$1 = null, thenableIndexCounter$1 = 0;
      var returnFiber = unitOfWork.return;
      try {
        if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
          workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)), workInProgress = null;
          return;
        }
      } catch (error) {
        if (returnFiber !== null)
          throw workInProgress = returnFiber, error;
        workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)), workInProgress = null;
        return;
      }
      if (unitOfWork.flags & 32768) {
        if (isHydrating || suspendedReason === 1)
          root = !0;
        else if (workInProgressRootIsPrerendering || (workInProgressRootRenderLanes & 536870912) !== 0)
          root = !1;
        else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, suspendedReason === 2 || suspendedReason === 9 || suspendedReason === 3 || suspendedReason === 6)
          suspendedReason = suspenseHandlerStackCursor.current, suspendedReason !== null && suspendedReason.tag === 13 && (suspendedReason.flags |= 16384);
        unwindUnitOfWork(unitOfWork, root);
      } else
        completeUnitOfWork(unitOfWork);
    }
    function completeUnitOfWork(unitOfWork) {
      var completedWork = unitOfWork;
      do {
        if ((completedWork.flags & 32768) !== 0) {
          unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
          return;
        }
        unitOfWork = completedWork.return;
        var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
        if (next !== null) {
          workInProgress = next;
          return;
        }
        if (completedWork = completedWork.sibling, completedWork !== null) {
          workInProgress = completedWork;
          return;
        }
        workInProgress = completedWork = unitOfWork;
      } while (completedWork !== null);
      workInProgressRootExitStatus === 0 && (workInProgressRootExitStatus = 5);
    }
    function unwindUnitOfWork(unitOfWork, skipSiblings) {
      do {
        var next = unwindWork(unitOfWork.alternate, unitOfWork);
        if (next !== null) {
          next.flags &= 32767, workInProgress = next;
          return;
        }
        if (next = unitOfWork.return, next !== null && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null), !skipSiblings && (unitOfWork = unitOfWork.sibling, unitOfWork !== null)) {
          workInProgress = unitOfWork;
          return;
        }
        workInProgress = unitOfWork = next;
      } while (unitOfWork !== null);
      workInProgressRootExitStatus = 6, workInProgress = null;
    }
    function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
      root.cancelPendingCommit = null;
      do
        flushPendingEffects();
      while (pendingEffectsStatus !== 0);
      if ((executionContext & 6) !== 0)
        throw Error(formatProdErrorMessage(327));
      if (finishedWork !== null) {
        if (finishedWork === root.current)
          throw Error(formatProdErrorMessage(177));
        root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0), pendingFinishedWork = finishedWork, pendingEffectsRoot = root, pendingEffectsLanes = lanes, pendingPassiveTransitions = transitions, pendingRecoverableErrors = recoverableErrors, commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
      }
    }
    function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
      var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
      if (pendingEffectsRemainingLanes = remainingLanes, remainingLanes |= concurrentlyUpdatedLanes, markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes), pendingViewTransitionEvents = null, (lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256), (finishedWork.subtreeFlags & spawnedLane) !== 0 || (finishedWork.flags & spawnedLane) !== 0 ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback(NormalPriority$1, function() {
        return flushPassiveEffects(), null;
      })) : (root.callbackNode = null, root.callbackPriority = 0), shouldStartViewTransition = !1, spawnedLane = (finishedWork.flags & 13878) !== 0, (finishedWork.subtreeFlags & 13878) !== 0 || spawnedLane) {
        spawnedLane = ReactSharedInternals.T, ReactSharedInternals.T = null, updatedLanes = getCurrentUpdatePriority(), setCurrentUpdatePriority(2), suspendedRetryLanes = executionContext, executionContext |= 4;
        try {
          commitBeforeMutationEffects(root, finishedWork, lanes);
        } finally {
          executionContext = suspendedRetryLanes, setCurrentUpdatePriority(updatedLanes), ReactSharedInternals.T = spawnedLane;
        }
      }
      pendingEffectsStatus = 1, shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
    }
    function reportViewTransitionError(error) {
      if (pendingEffectsStatus !== 0) {
        var onRecoverableError = pendingEffectsRoot.onRecoverableError;
        onRecoverableError(error, { componentStack: null });
      }
    }
    function flushAfterMutationEffects() {
      pendingEffectsStatus === 3 && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
    }
    function flushMutationEffects() {
      if (pendingEffectsStatus === 1) {
        pendingEffectsStatus = 0;
        var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = (finishedWork.flags & 13878) !== 0;
        if ((finishedWork.subtreeFlags & 13878) !== 0 || rootMutationHasEffect) {
          rootMutationHasEffect = ReactSharedInternals.T, ReactSharedInternals.T = null;
          var previousPriority = getCurrentUpdatePriority();
          setCurrentUpdatePriority(2);
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          try {
            inUpdateViewTransition = rootViewTransitionAffected = !1, commitMutationEffectsOnFiber(finishedWork, root, lanes), resetAfterCommit(root.containerInfo);
          } finally {
            executionContext = prevExecutionContext, setCurrentUpdatePriority(previousPriority), ReactSharedInternals.T = rootMutationHasEffect;
          }
        }
        root.current = finishedWork, pendingEffectsStatus = 2;
      }
    }
    function flushLayoutEffects() {
      if (pendingEffectsStatus === 2) {
        pendingEffectsStatus = 0;
        var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = (finishedWork.flags & 8772) !== 0;
        if ((finishedWork.subtreeFlags & 8772) !== 0 || rootHasLayoutEffect) {
          rootHasLayoutEffect = ReactSharedInternals.T, ReactSharedInternals.T = null;
          var previousPriority = getCurrentUpdatePriority();
          setCurrentUpdatePriority(2);
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          try {
            commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
          } finally {
            executionContext = prevExecutionContext, setCurrentUpdatePriority(previousPriority), ReactSharedInternals.T = rootHasLayoutEffect;
          }
        }
        pendingEffectsStatus = 3;
      }
    }
    function flushSpawnedWork() {
      if (pendingEffectsStatus === 4 || pendingEffectsStatus === 3) {
        pendingEffectsStatus = 0;
        var committedViewTransition = pendingViewTransition;
        pendingViewTransition = null, requestPaint();
        var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
        if ((finishedWork.subtreeFlags & passiveSubtreeMask) !== 0 || (finishedWork.flags & passiveSubtreeMask) !== 0 ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes)), passiveSubtreeMask = root.pendingLanes, passiveSubtreeMask === 0 && (legacyErrorBoundariesThatAlreadyFailed = null), lanesToEventPriority(lanes), finishedWork = finishedWork.stateNode, injectedHook && typeof injectedHook.onCommitFiberRoot === "function")
          try {
            injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, (finishedWork.current.flags & 128) === 128);
          } catch (err) {}
        if (recoverableErrors !== null) {
          finishedWork = ReactSharedInternals.T, passiveSubtreeMask = getCurrentUpdatePriority(), setCurrentUpdatePriority(2), ReactSharedInternals.T = null;
          try {
            for (var onRecoverableError = root.onRecoverableError, i = 0;i < recoverableErrors.length; i++) {
              var recoverableError = recoverableErrors[i];
              onRecoverableError(recoverableError.value, {
                componentStack: recoverableError.stack
              });
            }
          } finally {
            ReactSharedInternals.T = finishedWork, setCurrentUpdatePriority(passiveSubtreeMask);
          }
        }
        if (recoverableErrors = pendingViewTransitionEvents, onRecoverableError = pendingTransitionTypes, pendingTransitionTypes = null, recoverableErrors !== null && (pendingViewTransitionEvents = null, onRecoverableError === null && (onRecoverableError = []), committedViewTransition !== null))
          for (recoverableError = 0;recoverableError < recoverableErrors.length; recoverableError++)
            finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), finishedWork !== void 0 && addViewTransitionFinishedListener(committedViewTransition, finishedWork);
        (pendingEffectsLanes & 3) !== 0 && flushPendingEffects(), ensureRootIsScheduled(root), passiveSubtreeMask = root.pendingLanes, (lanes & 261930) !== 0 && (passiveSubtreeMask & 42) !== 0 ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null), supportsHydration && flushHydrationEvents(), flushSyncWorkAcrossRoots_impl(0, !1);
      }
    }
    function releaseRootPooledCache(root, remainingLanes) {
      (root.pooledCacheLanes &= remainingLanes) === 0 && (remainingLanes = root.pooledCache, remainingLanes != null && (root.pooledCache = null, releaseCache(remainingLanes)));
    }
    function flushPendingEffects() {
      return pendingViewTransition !== null && (stopViewTransition(pendingViewTransition), pendingViewTransition = null), flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork(), flushPassiveEffects();
    }
    function flushPassiveEffects() {
      if (pendingEffectsStatus !== 5)
        return !1;
      var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
      pendingEffectsRemainingLanes = 0;
      var renderPriority = lanesToEventPriority(pendingEffectsLanes), priority = 32 > renderPriority ? 32 : renderPriority;
      renderPriority = ReactSharedInternals.T;
      var previousPriority = getCurrentUpdatePriority();
      try {
        setCurrentUpdatePriority(priority), ReactSharedInternals.T = null, priority = pendingPassiveTransitions, pendingPassiveTransitions = null;
        var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
        if (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, pendingEffectsLanes = 0, (executionContext & 6) !== 0)
          throw Error(formatProdErrorMessage(331));
        var prevExecutionContext = executionContext;
        if (executionContext |= 4, commitPassiveUnmountOnFiber(root$jscomp$0.current), commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, priority), executionContext = prevExecutionContext, flushSyncWorkAcrossRoots_impl(0, !1), injectedHook && typeof injectedHook.onPostCommitFiberRoot === "function")
          try {
            injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
          } catch (err) {}
        return !0;
      } finally {
        setCurrentUpdatePriority(previousPriority), ReactSharedInternals.T = renderPriority, releaseRootPooledCache(root, remainingLanes);
      }
    }
    function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
      sourceFiber = createCapturedValueAtFiber(error, sourceFiber), sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2), rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2), rootFiber !== null && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
    }
    function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
      if (sourceFiber.tag === 3)
        captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
      else
        for (;nearestMountedAncestor !== null; ) {
          if (nearestMountedAncestor.tag === 3) {
            captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
            break;
          } else if (nearestMountedAncestor.tag === 1) {
            var instance = nearestMountedAncestor.stateNode;
            if (typeof nearestMountedAncestor.type.getDerivedStateFromError === "function" || typeof instance.componentDidCatch === "function" && (legacyErrorBoundariesThatAlreadyFailed === null || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
              sourceFiber = createCapturedValueAtFiber(error, sourceFiber), error = createClassErrorUpdate(2), instance = enqueueUpdate(nearestMountedAncestor, error, 2), instance !== null && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
              break;
            }
          }
          nearestMountedAncestor = nearestMountedAncestor.return;
        }
    }
    function attachPingListener(root, wakeable, lanes) {
      var pingCache = root.pingCache;
      if (pingCache === null) {
        pingCache = root.pingCache = new PossiblyWeakMap;
        var threadIDs = /* @__PURE__ */ new Set;
        pingCache.set(wakeable, threadIDs);
      } else
        threadIDs = pingCache.get(wakeable), threadIDs === void 0 && (threadIDs = /* @__PURE__ */ new Set, pingCache.set(wakeable, threadIDs));
      threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
    }
    function pingSuspendedRoot(root, wakeable, pingedLanes) {
      var pingCache = root.pingCache;
      pingCache !== null && pingCache.delete(wakeable), root.pingedLanes |= root.suspendedLanes & pingedLanes, root.warmLanes &= ~pingedLanes, workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (workInProgressRootExitStatus === 4 || workInProgressRootExitStatus === 3 && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? (executionContext & 2) === 0 ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0)), ensureRootIsScheduled(root);
    }
    function retryTimedOutBoundary(boundaryFiber, retryLane) {
      retryLane === 0 && (retryLane = claimNextRetryLane()), boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane), boundaryFiber !== null && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
    }
    function retryDehydratedSuspenseBoundary(boundaryFiber) {
      var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
      suspenseState !== null && (retryLane = suspenseState.retryLane), retryTimedOutBoundary(boundaryFiber, retryLane);
    }
    function resolveRetryWakeable(boundaryFiber, wakeable) {
      var retryLane = 0;
      switch (boundaryFiber.tag) {
        case 31:
        case 13:
          var { stateNode: retryCache, memoizedState: suspenseState } = boundaryFiber;
          suspenseState !== null && (retryLane = suspenseState.retryLane);
          break;
        case 19:
          retryCache = boundaryFiber.stateNode;
          break;
        case 22:
          retryCache = boundaryFiber.stateNode._retryCache;
          break;
        default:
          throw Error(formatProdErrorMessage(314));
      }
      retryCache !== null && retryCache.delete(wakeable), retryTimedOutBoundary(boundaryFiber, retryLane);
    }
    function scheduleCallback(priorityLevel, callback) {
      return scheduleCallback$3(priorityLevel, callback);
    }
    function FiberNode(tag, pendingProps, key, mode) {
      this.tag = tag, this.key = key, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = pendingProps, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = mode, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
    }
    function shouldConstruct(Component) {
      return Component = Component.prototype, !(!Component || !Component.isReactComponent);
    }
    function createWorkInProgress(current, pendingProps) {
      var workInProgress = current.alternate;
      return workInProgress === null ? (workInProgress = createFiber(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null), workInProgress.flags = current.flags & 1206910976, workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, pendingProps = current.dependencies, workInProgress.dependencies = pendingProps === null ? null : {
        lanes: pendingProps.lanes,
        firstContext: pendingProps.firstContext
      }, workInProgress.sibling = current.sibling, workInProgress.index = current.index, workInProgress.ref = current.ref, workInProgress.refCleanup = current.refCleanup, workInProgress;
    }
    function resetWorkInProgress(workInProgress, renderLanes) {
      workInProgress.flags &= 1206910978;
      var current = workInProgress.alternate;
      return current === null ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = renderLanes === null ? null : {
        lanes: renderLanes.lanes,
        firstContext: renderLanes.firstContext
      }), workInProgress;
    }
    function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
      var fiberTag = 0;
      if (owner = type, typeof owner === "function")
        shouldConstruct(owner) && (fiberTag = 1);
      else if (typeof owner === "string")
        fiberTag = supportsResources && supportsSingletons ? isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : isHostSingletonType(type) ? 27 : 5 : supportsResources ? isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : 5 : supportsSingletons ? isHostSingletonType(type) ? 27 : 5 : 5;
      else
        a:
          switch (owner) {
            case REACT_ACTIVITY_TYPE:
              return type = createFiber(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
            case REACT_FRAGMENT_TYPE:
              return createFiberFromFragment(pendingProps.children, mode, lanes, key);
            case REACT_STRICT_MODE_TYPE:
              fiberTag = 8, mode |= 24;
              break;
            case REACT_PROFILER_TYPE:
              return type = createFiber(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
            case REACT_SUSPENSE_TYPE:
              return type = createFiber(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
            case REACT_SUSPENSE_LIST_TYPE:
              return type = createFiber(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
            case REACT_LEGACY_HIDDEN_TYPE:
            case REACT_VIEW_TRANSITION_TYPE:
              return type = mode | 32, type = createFiber(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
                autoName: null,
                paired: null,
                clones: null,
                ref: null
              }, type;
            default:
              if (typeof owner === "object" && owner !== null)
                switch (owner.$$typeof) {
                  case REACT_CONTEXT_TYPE:
                    fiberTag = 10;
                    break a;
                  case REACT_CONSUMER_TYPE:
                    fiberTag = 9;
                    break a;
                  case REACT_FORWARD_REF_TYPE:
                    fiberTag = 11;
                    break a;
                  case REACT_MEMO_TYPE:
                    fiberTag = 14;
                    break a;
                  case REACT_LAZY_TYPE:
                    fiberTag = 16, owner = null;
                    break a;
                }
              fiberTag = 29, pendingProps = Error(formatProdErrorMessage(130, type === null ? "null" : typeof type, "")), owner = null;
          }
      return key = createFiber(fiberTag, pendingProps, key, mode), key.elementType = type, key.type = owner, key.lanes = lanes, key;
    }
    function createFiberFromFragment(elements, mode, lanes, key) {
      return elements = createFiber(7, elements, key, mode), elements.lanes = lanes, elements;
    }
    function createFiberFromText(content, mode, lanes) {
      return content = createFiber(6, content, null, mode), content.lanes = lanes, content;
    }
    function createFiberFromDehydratedFragment(dehydratedNode) {
      var fiber = createFiber(18, null, null, 0);
      return fiber.stateNode = dehydratedNode, fiber;
    }
    function createFiberFromPortal(portal, mode, lanes) {
      return mode = createFiber(4, portal.children !== null ? portal.children : [], portal.key, mode), mode.lanes = lanes, mode.stateNode = {
        containerInfo: portal.containerInfo,
        pendingChildren: null,
        implementation: portal.implementation
      }, mode;
    }
    function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
      this.tag = 1, this.containerInfo = containerInfo, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = noTimeout, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = createLaneMap(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = createLaneMap(0), this.hiddenUpdates = createLaneMap(null), this.identifierPrefix = identifierPrefix, this.onUncaughtError = onUncaughtError, this.onCaughtError = onCaughtError, this.onRecoverableError = onRecoverableError, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = formState, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map;
    }
    function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
      return containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState), tag = 1, isStrictMode === !0 && (tag |= 24), isStrictMode = createFiber(3, null, null, tag), containerInfo.current = isStrictMode, isStrictMode.stateNode = containerInfo, tag = createCache(), tag.refCount++, containerInfo.pooledCache = tag, tag.refCount++, isStrictMode.memoizedState = {
        element: initialChildren,
        isDehydrated: hydrate,
        cache: tag
      }, initializeUpdateQueue(isStrictMode), containerInfo;
    }
    function getContextForSubtree(parentComponent) {
      if (!parentComponent)
        return emptyContextObject;
      return parentComponent = emptyContextObject, parentComponent;
    }
    function findHostInstance(component) {
      var fiber = component._reactInternals;
      if (fiber === void 0) {
        if (typeof component.render === "function")
          throw Error(formatProdErrorMessage(188));
        throw component = Object.keys(component).join(","), Error(formatProdErrorMessage(268, component));
      }
      return component = findCurrentFiberUsingSlowPath(fiber), component = component !== null ? findCurrentHostFiberImpl(component) : null, component === null ? null : getPublicInstance(component.stateNode);
    }
    function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
      parentComponent = getContextForSubtree(parentComponent), container.context === null ? container.context = parentComponent : container.pendingContext = parentComponent, container = createUpdate(lane), container.payload = { element }, callback = callback === void 0 ? null : callback, callback !== null && (container.callback = callback), element = enqueueUpdate(rootFiber, container, lane), element !== null && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
    }
    function markRetryLaneImpl(fiber, retryLane) {
      if (fiber = fiber.memoizedState, fiber !== null && fiber.dehydrated !== null) {
        var a = fiber.retryLane;
        fiber.retryLane = a !== 0 && a < retryLane ? a : retryLane;
      }
    }
    function markRetryLaneIfNotHydrated(fiber, retryLane) {
      markRetryLaneImpl(fiber, retryLane), (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
    }
    var exports2 = {}, assign = Object.assign, REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden"), REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key"), REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), isArrayImpl = Array.isArray, ReactSharedInternals = $__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, { rendererVersion, rendererPackageName, extraDevToolsConfig, getPublicInstance, getRootHostContext, getChildHostContext, prepareForCommit, resetAfterCommit, createInstance } = $$$config;
    $$$config.cloneMutableInstance;
    var { appendInitialChild, finalizeInitialChildren, shouldSetTextContent, createTextInstance } = $$$config;
    $$$config.cloneMutableTextInstance;
    var { scheduleTimeout, cancelTimeout, noTimeout, isPrimaryRenderer } = $$$config;
    $$$config.warnsIfNotActing;
    var { supportsMutation, supportsPersistence, supportsHydration, getInstanceFromNode } = $$$config;
    $$$config.beforeActiveInstanceBlur;
    var preparePortalMount = $$$config.preparePortalMount;
    $$$config.prepareScopeUpdate, $$$config.getInstanceFromScope;
    var { setCurrentUpdatePriority, getCurrentUpdatePriority, resolveUpdatePriority } = $$$config;
    $$$config.trackSchedulerEvent, $$$config.resolveEventType, $$$config.resolveEventTimeStamp;
    var { shouldAttemptEagerTransition, detachDeletedInstance } = $$$config;
    $$$config.requestPostPaintCallback;
    var { maySuspendCommit, maySuspendCommitOnUpdate, maySuspendCommitInSyncRender, preloadInstance, startSuspendingCommit, suspendInstance, suspendOnActiveViewTransition, waitForCommitToBeReady } = $$$config;
    $$$config.getSuspendedCommitReason;
    var { NotPendingTransition, HostTransitionContext, resetFormInstance } = $$$config;
    $$$config.bindToConsole;
    var { supportsMicrotasks, scheduleMicrotask, supportsTestSelectors, findFiberRoot, getBoundingRect, getTextContent, isHiddenSubtree, matchAccessibilityRole, setFocusIfFocusable, setupIntersectionObserver, appendChild, appendChildToContainer, commitTextUpdate, commitMount, commitUpdate, insertBefore, insertInContainerBefore, removeChild, removeChildFromContainer, resetTextContent, hideInstance, hideTextInstance, unhideInstance, unhideTextInstance, applyViewTransitionName, restoreViewTransitionName, cancelViewTransitionName, cancelRootViewTransitionName, restoreRootViewTransitionName } = $$$config;
    $$$config.cloneRootViewTransitionContainer, $$$config.removeRootViewTransitionClone;
    var { measureInstance, measureClonedInstance, wasInstanceInViewport, hasInstanceChanged, hasInstanceAffectedParent, startViewTransition } = $$$config;
    $$$config.startGestureTransition;
    var { stopViewTransition, addViewTransitionFinishedListener } = $$$config;
    $$$config.getCurrentGestureOffset;
    var { createViewTransitionInstance, clearContainer, createFragmentInstance, updateFragmentInstanceFiber, commitNewChildToFragmentInstance, deleteChildFromFragmentInstance, cloneInstance, createContainerChildSet, appendChildToContainerChildSet, finalizeContainerChildren, replaceContainerChildren, cloneHiddenInstance, cloneHiddenTextInstance, isSuspenseInstancePending, isSuspenseInstanceFallback, getSuspenseInstanceFallbackErrorDetails, registerSuspenseInstanceRetry, canHydrateFormStateMarker, isFormStateMarkerMatching, getNextHydratableSibling, getNextHydratableSiblingAfterSingleton, getFirstHydratableChild, getFirstHydratableChildWithinContainer, getFirstHydratableChildWithinActivityInstance, getFirstHydratableChildWithinSuspenseInstance, getFirstHydratableChildWithinSingleton, canHydrateInstance, canHydrateTextInstance, canHydrateActivityInstance, canHydrateSuspenseInstance, hydrateInstance, hydrateTextInstance, hydrateActivityInstance, hydrateSuspenseInstance, getNextHydratableInstanceAfterActivityInstance, getNextHydratableInstanceAfterSuspenseInstance, commitHydratedInstance, commitHydratedContainer, commitHydratedActivityInstance, commitHydratedSuspenseInstance, finalizeHydratedChildren, flushHydrationEvents } = $$$config;
    $$$config.clearActivityBoundary;
    var clearSuspenseBoundary = $$$config.clearSuspenseBoundary;
    $$$config.clearActivityBoundaryFromContainer;
    var { clearSuspenseBoundaryFromContainer, hideDehydratedBoundary, unhideDehydratedBoundary, shouldDeleteUnhydratedTailInstances } = $$$config;
    $$$config.diffHydratedPropsForDevWarnings, $$$config.diffHydratedTextForDevWarnings, $$$config.describeHydratableInstanceForDevWarnings;
    var { validateHydratableInstance, validateHydratableTextInstance, supportsResources, isHostHoistableType, getHoistableRoot, getResource, acquireResource, releaseResource, hydrateHoistable, mountHoistable, unmountHoistable, createHoistableInstance, prepareToCommitHoistables, mayResourceSuspendCommit, preloadResource, suspendResource, supportsSingletons, resolveSingletonInstance, acquireSingletonInstance, releaseSingletonInstance, isHostSingletonType, isSingletonScope } = $$$config, valueStack = [], index$jscomp$0 = -1, emptyContextObject = {}, clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, { log: log$1, LN2 } = Math, nextTransitionUpdateLane = 256, nextTransitionDeferredLane = 262144, nextRetryLane = 4194304, scheduleCallback$3 = $unstable_scheduleCallback, cancelCallback$1 = $unstable_cancelCallback, shouldYield = $unstable_shouldYield, requestPaint = $unstable_requestPaint, now = $unstable_now, ImmediatePriority = $unstable_ImmediatePriority, UserBlockingPriority = $unstable_UserBlockingPriority, NormalPriority$1 = $unstable_NormalPriority, IdlePriority = $unstable_IdlePriority, log2 = void 0, unstable_setDisableYieldValue2 = void 0, rendererID = null, injectedHook = null, globalClientIdCounter$1 = 0, objectIs = typeof Object.is === "function" ? Object.is : is, reportGlobalError = typeof reportError === "function" ? reportError : function(error) {
      if (typeof window === "object" && typeof window.ErrorEvent === "function") {
        var event = new window.ErrorEvent("error", {
          bubbles: !0,
          cancelable: !0,
          message: typeof error === "object" && error !== null && typeof error.message === "string" ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event))
          return;
      } else if (typeof process === "object" && typeof process.emit === "function") {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    }, hasOwnProperty = Object.prototype.hasOwnProperty, prefix, suffix, reentry = !1, CapturedStacks = /* @__PURE__ */ new WeakMap, forkStack = [], forkStackIndex = 0, treeForkProvider = null, treeForkCount = 0, idStack = [], idStackIndex = 0, treeContextProvider = null, treeContextId = 1, treeContextOverflow = "", contextStackCursor = createCursor(null), contextFiberStackCursor = createCursor(null), rootInstanceStackCursor = createCursor(null), hostTransitionProviderCursor = createCursor(null), hydrationParentFiber = null, nextHydratableInstance = null, isHydrating = !1, hydrationErrors = null, rootOrSingletonContext = !1, HydrationMismatchException = Error(formatProdErrorMessage(519)), valueCursor = createCursor(null), currentlyRenderingFiber$1 = null, lastContextDependency = null, AbortControllerLocal = typeof AbortController < "u" ? AbortController : function() {
      var listeners = [], signal = this.signal = {
        aborted: !1,
        addEventListener: function(type, listener) {
          listeners.push(listener);
        }
      };
      this.abort = function() {
        signal.aborted = !0, listeners.forEach(function(listener) {
          return listener();
        });
      };
    }, scheduleCallback$2 = $unstable_scheduleCallback, NormalPriority = $unstable_NormalPriority, CacheContext = {
      $$typeof: REACT_CONTEXT_TYPE,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0
    }, entangledTransitionTypes = null, firstScheduledRoot = null, lastScheduledRoot = null, didScheduleMicrotask = !1, mightHavePendingSyncWork = !1, isFlushingWork = !1, currentEventTransitionLane = 0, currentEntangledListeners = null, currentEntangledPendingCount = 0, currentEntangledLane = 0, currentEntangledActionThenable = null, prevOnStartTransitionFinish = ReactSharedInternals.S;
    ReactSharedInternals.S = function(transition, returnValue) {
      if (globalMostRecentTransitionTime = now(), typeof returnValue === "object" && returnValue !== null && typeof returnValue.then === "function" && entangleAsyncAction(transition, returnValue), entangledTransitionTypes !== null)
        for (var root = firstScheduledRoot;root !== null; )
          queueTransitionTypes(root, entangledTransitionTypes), root = root.next;
      if (root = transition.types, root !== null) {
        for (var root$19 = firstScheduledRoot;root$19 !== null; )
          queueTransitionTypes(root$19, root), root$19 = root$19.next;
        if (currentEntangledLane !== 0) {
          root$19 = entangledTransitionTypes, root$19 === null && (root$19 = entangledTransitionTypes = []);
          for (var i = 0;i < root.length; i++) {
            var transitionType = root[i];
            root$19.indexOf(transitionType) === -1 && root$19.push(transitionType);
          }
        }
      }
      prevOnStartTransitionFinish !== null && prevOnStartTransitionFinish(transition, returnValue);
    };
    var resumedCache = createCursor(null), SuspenseException = Error(formatProdErrorMessage(460)), SuspenseyCommitException = Error(formatProdErrorMessage(474)), SuspenseActionException = Error(formatProdErrorMessage(542)), noopSuspenseyCommitThenable = { then: function() {} }, suspendedThenable = null, thenableState$1 = null, thenableIndexCounter$1 = 0, reconcileChildFibers = createChildReconciler(!0), mountChildFibers = createChildReconciler(!1), concurrentQueues = [], concurrentQueuesIndex = 0, concurrentlyUpdatedLanes = 0, hasForceUpdate = !1, didReadFromEntangledAsyncAction = !1, currentTreeHiddenStackCursor = createCursor(null), prevEntangledRenderLanesCursor = createCursor(0), suspenseHandlerStackCursor = createCursor(null), shellBoundary = null, suspenseStackCursor = createCursor(0), renderLanes = 0, currentlyRenderingFiber = null, currentHook = null, workInProgressHook = null, didScheduleRenderPhaseUpdate = !1, didScheduleRenderPhaseUpdateDuringThisPass = !1, shouldDoubleInvokeUserFnsInHooksDEV = !1, localIdCounter = 0, thenableIndexCounter = 0, thenableState = null, globalClientIdCounter = 0, ContextOnlyDispatcher = {
      readContext,
      use,
      useCallback: throwInvalidHookError,
      useContext: throwInvalidHookError,
      useEffect: throwInvalidHookError,
      useImperativeHandle: throwInvalidHookError,
      useLayoutEffect: throwInvalidHookError,
      useInsertionEffect: throwInvalidHookError,
      useMemo: throwInvalidHookError,
      useReducer: throwInvalidHookError,
      useRef: throwInvalidHookError,
      useState: throwInvalidHookError,
      useDebugValue: throwInvalidHookError,
      useDeferredValue: throwInvalidHookError,
      useTransition: throwInvalidHookError,
      useSyncExternalStore: throwInvalidHookError,
      useId: throwInvalidHookError,
      useHostTransitionStatus: throwInvalidHookError,
      useFormState: throwInvalidHookError,
      useActionState: throwInvalidHookError,
      useOptimistic: throwInvalidHookError,
      useMemoCache: throwInvalidHookError,
      useCacheRefresh: throwInvalidHookError,
      useEffectEvent: throwInvalidHookError
    }, HooksDispatcherOnMount = {
      readContext,
      use,
      useCallback: function(callback, deps) {
        return mountWorkInProgressHook().memoizedState = [
          callback,
          deps === void 0 ? null : deps
        ], callback;
      },
      useContext: readContext,
      useEffect: mountEffect,
      useImperativeHandle: function(ref, create, deps) {
        deps = deps !== null && deps !== void 0 ? deps.concat([ref]) : null, mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
      },
      useLayoutEffect: function(create, deps) {
        return mountEffectImpl(4194308, 4, create, deps);
      },
      useInsertionEffect: function(create, deps) {
        mountEffectImpl(4, 2, create, deps);
      },
      useMemo: function(nextCreate, deps) {
        var hook = mountWorkInProgressHook();
        deps = deps === void 0 ? null : deps;
        var nextValue = nextCreate();
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(!0);
          try {
            nextCreate();
          } finally {
            setIsStrictModeForDevtools(!1);
          }
        }
        return hook.memoizedState = [nextValue, deps], nextValue;
      },
      useReducer: function(reducer, initialArg, init) {
        var hook = mountWorkInProgressHook();
        if (init !== void 0) {
          var initialState = init(initialArg);
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(!0);
            try {
              init(initialArg);
            } finally {
              setIsStrictModeForDevtools(!1);
            }
          }
        } else
          initialState = initialArg;
        return hook.memoizedState = hook.baseState = initialState, reducer = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: reducer,
          lastRenderedState: initialState
        }, hook.queue = reducer, reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer), [hook.memoizedState, reducer];
      },
      useRef: function(initialValue) {
        var hook = mountWorkInProgressHook();
        return initialValue = { current: initialValue }, hook.memoizedState = initialValue;
      },
      useState: function(initialState) {
        initialState = mountStateImpl(initialState);
        var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
        return queue.dispatch = dispatch, [initialState.memoizedState, dispatch];
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = mountWorkInProgressHook();
        return mountDeferredValueImpl(hook, value, initialValue);
      },
      useTransition: function() {
        var stateHook = mountStateImpl(!1);
        return stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1), mountWorkInProgressHook().memoizedState = stateHook, [!1, stateHook];
      },
      useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
        var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
        if (isHydrating) {
          if (getServerSnapshot === void 0)
            throw Error(formatProdErrorMessage(407));
          getServerSnapshot = getServerSnapshot();
        } else {
          if (getServerSnapshot = getSnapshot(), workInProgressRoot === null)
            throw Error(formatProdErrorMessage(349));
          (workInProgressRootRenderLanes & 127) !== 0 || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
        }
        hook.memoizedState = getServerSnapshot;
        var inst = { value: getServerSnapshot, getSnapshot };
        return hook.queue = inst, mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
          subscribe
        ]), fiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null), getServerSnapshot;
      },
      useId: function() {
        var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
        if (isHydrating) {
          var JSCompiler_inline_result = treeContextOverflow, idWithLeadingBit = treeContextId;
          JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result, identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result, JSCompiler_inline_result = localIdCounter++, 0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32)), identifierPrefix += "_";
        } else
          JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
        return hook.memoizedState = identifierPrefix;
      },
      useHostTransitionStatus,
      useFormState: mountActionState,
      useActionState: mountActionState,
      useOptimistic: function(passthrough) {
        var hook = mountWorkInProgressHook();
        hook.memoizedState = hook.baseState = passthrough;
        var queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null
        };
        return hook.queue = queue, hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue), queue.dispatch = hook, [passthrough, hook];
      },
      useMemoCache,
      useCacheRefresh: function() {
        return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
      },
      useEffectEvent: function(callback) {
        var hook = mountWorkInProgressHook(), ref = { impl: callback };
        return hook.memoizedState = ref, function() {
          if ((executionContext & 2) !== 0)
            throw Error(formatProdErrorMessage(440));
          return ref.impl.apply(void 0, arguments);
        };
      }
    }, HooksDispatcherOnUpdate = {
      readContext,
      use,
      useCallback: updateCallback,
      useContext: readContext,
      useEffect: updateEffect,
      useImperativeHandle: updateImperativeHandle,
      useInsertionEffect: updateInsertionEffect,
      useLayoutEffect: updateLayoutEffect,
      useMemo: updateMemo,
      useReducer: updateReducer,
      useRef: updateRef,
      useState: function() {
        return updateReducer(basicStateReducer);
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = updateWorkInProgressHook();
        return updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
      },
      useTransition: function() {
        var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
        return [
          typeof booleanOrThenable === "boolean" ? booleanOrThenable : useThenable(booleanOrThenable),
          start
        ];
      },
      useSyncExternalStore: updateSyncExternalStore,
      useId: updateId,
      useHostTransitionStatus,
      useFormState: updateActionState,
      useActionState: updateActionState,
      useOptimistic: function(passthrough, reducer) {
        var hook = updateWorkInProgressHook();
        return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
      },
      useMemoCache,
      useCacheRefresh: updateRefresh,
      useEffectEvent: updateEvent
    }, HooksDispatcherOnRerender = {
      readContext,
      use,
      useCallback: updateCallback,
      useContext: readContext,
      useEffect: updateEffect,
      useImperativeHandle: updateImperativeHandle,
      useInsertionEffect: updateInsertionEffect,
      useLayoutEffect: updateLayoutEffect,
      useMemo: updateMemo,
      useReducer: rerenderReducer,
      useRef: updateRef,
      useState: function() {
        return rerenderReducer(basicStateReducer);
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = updateWorkInProgressHook();
        return currentHook === null ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
      },
      useTransition: function() {
        var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
        return [
          typeof booleanOrThenable === "boolean" ? booleanOrThenable : useThenable(booleanOrThenable),
          start
        ];
      },
      useSyncExternalStore: updateSyncExternalStore,
      useId: updateId,
      useHostTransitionStatus,
      useFormState: rerenderActionState,
      useActionState: rerenderActionState,
      useOptimistic: function(passthrough, reducer) {
        var hook = updateWorkInProgressHook();
        if (currentHook !== null)
          return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
        return hook.baseState = passthrough, [passthrough, hook.queue.dispatch];
      },
      useMemoCache,
      useCacheRefresh: updateRefresh,
      useEffectEvent: updateEvent
    }, classComponentUpdater = {
      enqueueSetState: function(inst, payload, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.payload = payload, callback !== void 0 && callback !== null && (update.callback = callback), payload = enqueueUpdate(inst, update, lane), payload !== null && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
      },
      enqueueReplaceState: function(inst, payload, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.tag = 1, update.payload = payload, callback !== void 0 && callback !== null && (update.callback = callback), payload = enqueueUpdate(inst, update, lane), payload !== null && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
      },
      enqueueForceUpdate: function(inst, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.tag = 2, callback !== void 0 && callback !== null && (update.callback = callback), callback = enqueueUpdate(inst, update, lane), callback !== null && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
      }
    }, SelectiveHydrationException = Error(formatProdErrorMessage(461)), didReceiveUpdate = !1, SUSPENDED_MARKER = {
      dehydrated: null,
      treeContext: null,
      retryLane: 0,
      hydrationErrors: null
    }, viewTransitionMutationContext = !1, shouldStartViewTransition = !1, appearingViewTransitions = null, viewTransitionCancelableChildren = null, viewTransitionHostInstanceIdx = 0, offscreenSubtreeIsHidden = !1, offscreenSubtreeWasHidden = !1, offscreenDirectParentIsHidden = !1, needsFormReset = !1, PossiblyWeakSet = typeof WeakSet === "function" ? WeakSet : Set, nextEffect = null, viewTransitionContextChanged = !1, inUpdateViewTransition = !1, rootViewTransitionAffected = !1, rootViewTransitionNameCanceled = !1, hostParent = null, hostParentIsContainer = !1, currentHoistableRoot = null, suspenseyCommitFlag = 8192, DefaultAsyncDispatcher = {
      getCacheForType: function(resourceType) {
        var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
        return cacheForType === void 0 && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType)), cacheForType;
      },
      cacheSignal: function() {
        return readContext(CacheContext).controller.signal;
      }
    }, COMPONENT_TYPE = 0, HAS_PSEUDO_CLASS_TYPE = 1, ROLE_TYPE = 2, TEST_NAME_TYPE = 3, TEXT_TYPE = 4;
    if (typeof Symbol === "function" && Symbol.for) {
      var symbolFor = Symbol.for;
      COMPONENT_TYPE = symbolFor("selector.component"), HAS_PSEUDO_CLASS_TYPE = symbolFor("selector.has_pseudo_class"), ROLE_TYPE = symbolFor("selector.role"), TEST_NAME_TYPE = symbolFor("selector.test_id"), TEXT_TYPE = symbolFor("selector.text");
    }
    var PossiblyWeakMap = typeof WeakMap === "function" ? WeakMap : Map, executionContext = 0, workInProgressRoot = null, workInProgress = null, workInProgressRootRenderLanes = 0, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = !1, workInProgressRootDidAttachPingListener = !1, entangledRenderLanes = 0, workInProgressRootExitStatus = 0, workInProgressRootSkippedLanes = 0, workInProgressRootInterleavedUpdatedLanes = 0, workInProgressRootPingedLanes = 0, workInProgressDeferredLane = 0, workInProgressSuspendedRetryLanes = 0, workInProgressRootConcurrentErrors = null, workInProgressRootRecoverableErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, globalMostRecentFallbackTime = 0, globalMostRecentTransitionTime = 0, workInProgressRootRenderTargetTime = 1 / 0, workInProgressTransitions = null, legacyErrorBoundariesThatAlreadyFailed = null, pendingEffectsStatus = 0, pendingEffectsRoot = null, pendingFinishedWork = null, pendingEffectsLanes = 0, pendingEffectsRemainingLanes = 0, pendingPassiveTransitions = null, pendingRecoverableErrors = null, pendingViewTransition = null, pendingViewTransitionEvents = null, pendingTransitionTypes = null, nestedUpdateCount = 0, rootWithNestedUpdates = null;
    return exports2.attemptContinuousHydration = function(fiber) {
      if (fiber.tag === 13 || fiber.tag === 31) {
        var root = enqueueConcurrentRenderForLane(fiber, 67108864);
        root !== null && scheduleUpdateOnFiber(root, fiber, 67108864), markRetryLaneIfNotHydrated(fiber, 67108864);
      }
    }, exports2.attemptHydrationAtCurrentPriority = function(fiber) {
      if (fiber.tag === 13 || fiber.tag === 31) {
        var lane = requestUpdateLane();
        lane = getBumpedLaneForHydrationByLane(lane);
        var root = enqueueConcurrentRenderForLane(fiber, lane);
        root !== null && scheduleUpdateOnFiber(root, fiber, lane), markRetryLaneIfNotHydrated(fiber, lane);
      }
    }, exports2.attemptSynchronousHydration = function(fiber) {
      switch (fiber.tag) {
        case 3:
          if (fiber = fiber.stateNode, fiber.current.memoizedState.isDehydrated) {
            var lanes = getHighestPriorityLanes(fiber.pendingLanes);
            if (lanes !== 0) {
              fiber.pendingLanes |= 2;
              for (fiber.entangledLanes |= 2;lanes; ) {
                var lane = 1 << 31 - clz32(lanes);
                fiber.entanglements[1] |= lane, lanes &= ~lane;
              }
              ensureRootIsScheduled(fiber), (executionContext & 6) === 0 && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
            }
          }
          break;
        case 31:
        case 13:
          lanes = enqueueConcurrentRenderForLane(fiber, 2), lanes !== null && scheduleUpdateOnFiber(lanes, fiber, 2), flushSyncWork(), markRetryLaneIfNotHydrated(fiber, 2);
      }
    }, exports2.batchedUpdates = function(fn, a) {
      return fn(a);
    }, exports2.createComponentSelector = function(component) {
      return { $$typeof: COMPONENT_TYPE, value: component };
    }, exports2.createContainer = function(containerInfo, tag, hydrationCallbacks, isStrictMode, concurrentUpdatesByDefaultOverride, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
      return createFiberRoot(containerInfo, tag, !1, null, hydrationCallbacks, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator);
    }, exports2.createHasPseudoClassSelector = function(selectors) {
      return { $$typeof: HAS_PSEUDO_CLASS_TYPE, value: selectors };
    }, exports2.createHydrationContainer = function(initialChildren, callback, containerInfo, tag, hydrationCallbacks, isStrictMode, concurrentUpdatesByDefaultOverride, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, transitionCallbacks, formState) {
      return initialChildren = createFiberRoot(containerInfo, tag, !0, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator), initialChildren.context = getContextForSubtree(null), containerInfo = initialChildren.current, tag = requestUpdateLane(), tag = getBumpedLaneForHydrationByLane(tag), hydrationCallbacks = createUpdate(tag), hydrationCallbacks.callback = callback !== void 0 && callback !== null ? callback : null, enqueueUpdate(containerInfo, hydrationCallbacks, tag), callback = tag, initialChildren.current.lanes = callback, markRootUpdated$1(initialChildren, callback), ensureRootIsScheduled(initialChildren), initialChildren;
    }, exports2.createPortal = function(children, containerInfo, implementation) {
      var key = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      return {
        $$typeof: REACT_PORTAL_TYPE,
        key: key == null ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
        children,
        containerInfo,
        implementation
      };
    }, exports2.createRoleSelector = function(role) {
      return { $$typeof: ROLE_TYPE, value: role };
    }, exports2.createTestNameSelector = function(id) {
      return { $$typeof: TEST_NAME_TYPE, value: id };
    }, exports2.createTextSelector = function(text) {
      return { $$typeof: TEXT_TYPE, value: text };
    }, exports2.defaultOnCaughtError = function(error) {
      console.error(error);
    }, exports2.defaultOnRecoverableError = function(error) {
      reportGlobalError(error);
    }, exports2.defaultOnUncaughtError = function(error) {
      reportGlobalError(error);
    }, exports2.deferredUpdates = function(fn) {
      var prevTransition = ReactSharedInternals.T, previousPriority = getCurrentUpdatePriority();
      try {
        return setCurrentUpdatePriority(32), ReactSharedInternals.T = null, fn();
      } finally {
        setCurrentUpdatePriority(previousPriority), ReactSharedInternals.T = prevTransition;
      }
    }, exports2.discreteUpdates = function(fn, a, b, c, d) {
      var prevTransition = ReactSharedInternals.T, previousPriority = getCurrentUpdatePriority();
      try {
        return setCurrentUpdatePriority(2), ReactSharedInternals.T = null, fn(a, b, c, d);
      } finally {
        setCurrentUpdatePriority(previousPriority), ReactSharedInternals.T = prevTransition, executionContext === 0 && (workInProgressRootRenderTargetTime = now() + 500);
      }
    }, exports2.findAllNodes = findAllNodes, exports2.findBoundingRects = function(hostRoot, selectors) {
      if (!supportsTestSelectors)
        throw Error(formatProdErrorMessage(363));
      selectors = findAllNodes(hostRoot, selectors), hostRoot = [];
      for (var i = 0;i < selectors.length; i++)
        hostRoot.push(getBoundingRect(selectors[i]));
      for (selectors = hostRoot.length - 1;0 < selectors; selectors--) {
        i = hostRoot[selectors];
        for (var targetLeft = i.x, targetRight = targetLeft + i.width, targetTop = i.y, targetBottom = targetTop + i.height, j = selectors - 1;0 <= j; j--)
          if (selectors !== j) {
            var otherRect = hostRoot[j], otherLeft = otherRect.x, otherRight = otherLeft + otherRect.width, otherTop = otherRect.y, otherBottom = otherTop + otherRect.height;
            if (targetLeft >= otherLeft && targetTop >= otherTop && targetRight <= otherRight && targetBottom <= otherBottom) {
              hostRoot.splice(selectors, 1);
              break;
            } else if (!(targetLeft !== otherLeft || i.width !== otherRect.width || otherBottom < targetTop || otherTop > targetBottom)) {
              otherTop > targetTop && (otherRect.height += otherTop - targetTop, otherRect.y = targetTop), otherBottom < targetBottom && (otherRect.height = targetBottom - otherTop), hostRoot.splice(selectors, 1);
              break;
            } else if (!(targetTop !== otherTop || i.height !== otherRect.height || otherRight < targetLeft || otherLeft > targetRight)) {
              otherLeft > targetLeft && (otherRect.width += otherLeft - targetLeft, otherRect.x = targetLeft), otherRight < targetRight && (otherRect.width = targetRight - otherLeft), hostRoot.splice(selectors, 1);
              break;
            }
          }
      }
      return hostRoot;
    }, exports2.findHostInstance = findHostInstance, exports2.findHostInstanceWithNoPortals = function(fiber) {
      return fiber = findCurrentFiberUsingSlowPath(fiber), fiber = fiber !== null ? findCurrentHostFiberWithNoPortalsImpl(fiber) : null, fiber === null ? null : getPublicInstance(fiber.stateNode);
    }, exports2.findHostInstanceWithWarning = function(component) {
      return findHostInstance(component);
    }, exports2.flushPassiveEffects = flushPendingEffects, exports2.flushSyncFromReconciler = function(fn) {
      var prevExecutionContext = executionContext;
      executionContext |= 1;
      var prevTransition = ReactSharedInternals.T, previousPriority = getCurrentUpdatePriority();
      try {
        if (setCurrentUpdatePriority(2), ReactSharedInternals.T = null, fn)
          return fn();
      } finally {
        setCurrentUpdatePriority(previousPriority), ReactSharedInternals.T = prevTransition, executionContext = prevExecutionContext, (executionContext & 6) === 0 && flushSyncWorkAcrossRoots_impl(0, !1);
      }
    }, exports2.flushSyncWork = flushSyncWork, exports2.focusWithin = function(hostRoot, selectors) {
      if (!supportsTestSelectors)
        throw Error(formatProdErrorMessage(363));
      hostRoot = findFiberRootForHostRoot(hostRoot), selectors = findPaths(hostRoot, selectors), selectors = Array.from(selectors);
      for (hostRoot = 0;hostRoot < selectors.length; ) {
        var fiber = selectors[hostRoot++], tag = fiber.tag;
        if (!isHiddenSubtree(fiber)) {
          if ((tag === 5 || tag === 26 || tag === 27) && setFocusIfFocusable(fiber.stateNode))
            return !0;
          for (fiber = fiber.child;fiber !== null; )
            selectors.push(fiber), fiber = fiber.sibling;
        }
      }
      return !1;
    }, exports2.getFindAllNodesFailureDescription = function(hostRoot, selectors) {
      if (!supportsTestSelectors)
        throw Error(formatProdErrorMessage(363));
      var maxSelectorIndex = 0, matchedNames = [];
      hostRoot = [findFiberRootForHostRoot(hostRoot), 0];
      for (var index = 0;index < hostRoot.length; ) {
        var fiber = hostRoot[index++], tag = fiber.tag, selectorIndex = hostRoot[index++], selector = selectors[selectorIndex];
        if (tag !== 5 && tag !== 26 && tag !== 27 || !isHiddenSubtree(fiber)) {
          if (matchSelector(fiber, selector) && (matchedNames.push(selectorToString(selector)), selectorIndex++, selectorIndex > maxSelectorIndex && (maxSelectorIndex = selectorIndex)), selectorIndex < selectors.length)
            for (fiber = fiber.child;fiber !== null; )
              hostRoot.push(fiber, selectorIndex), fiber = fiber.sibling;
        }
      }
      if (maxSelectorIndex < selectors.length) {
        for (hostRoot = [];maxSelectorIndex < selectors.length; maxSelectorIndex++)
          hostRoot.push(selectorToString(selectors[maxSelectorIndex]));
        return `findAllNodes was able to match part of the selector:
  ` + (matchedNames.join(" > ") + `

No matching component was found for:
  `) + hostRoot.join(" > ");
      }
      return null;
    }, exports2.getPublicRootInstance = function(container) {
      if (container = container.current, !container.child)
        return null;
      switch (container.child.tag) {
        case 27:
        case 5:
          return getPublicInstance(container.child.stateNode);
        default:
          return container.child.stateNode;
      }
    }, exports2.injectIntoDevTools = function() {
      var internals = {
        bundleType: 0,
        version: rendererVersion,
        rendererPackageName,
        currentDispatcherRef: ReactSharedInternals,
        reconcilerVersion: "19.3.0"
      };
      if (extraDevToolsConfig !== null && (internals.rendererConfig = extraDevToolsConfig), typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u")
        internals = !1;
      else {
        var hook = __REACT_DEVTOOLS_GLOBAL_HOOK__;
        if (hook.isDisabled || !hook.supportsFiber)
          internals = !0;
        else {
          try {
            rendererID = hook.inject(internals), injectedHook = hook;
          } catch (err) {}
          internals = hook.checkDCE ? !0 : !1;
        }
      }
      return internals;
    }, exports2.isAlreadyRendering = function() {
      return (executionContext & 6) !== 0;
    }, exports2.observeVisibleRects = function(hostRoot, selectors, callback, options) {
      if (!supportsTestSelectors)
        throw Error(formatProdErrorMessage(363));
      hostRoot = findAllNodes(hostRoot, selectors);
      var disconnect = setupIntersectionObserver(hostRoot, callback, options).disconnect;
      return {
        disconnect: function() {
          disconnect();
        }
      };
    }, exports2.shouldError = function() {
      return null;
    }, exports2.shouldSuspend = function() {
      return !1;
    }, exports2.startHostTransition = function(formFiber, pendingState, action, formData) {
      if (formFiber.tag !== 5)
        throw Error(formatProdErrorMessage(476));
      var queue = ensureFormComponentIsStateful(formFiber).queue;
      startTransition(formFiber, queue, pendingState, NotPendingTransition, action === null ? noop : function() {
        var stateHook = ensureFormComponentIsStateful(formFiber);
        return stateHook.next === null && (stateHook = formFiber.alternate.memoizedState), dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane()), action(formData);
      });
    }, exports2.updateContainer = function(element, container, parentComponent, callback) {
      var current = container.current, lane = requestUpdateLane();
      return updateContainerImpl(current, lane, element, container, parentComponent, callback), lane;
    }, exports2.updateContainerSync = function(element, container, parentComponent, callback) {
      return updateContainerImpl(container.current, 2, element, container, parentComponent, callback), 2;
    }, exports2;
  };
  module.exports.default = module.exports;
  Object.defineProperty(module.exports, "__esModule", { value: !0 });
});

// viewer/node_modules/ink/build/devtools-window-polyfill.js
var customGlobal;
var init_devtools_window_polyfill = __esm(() => {
  customGlobal = globalThis;
  customGlobal.window ||= globalThis;
  customGlobal.self ||= globalThis;
  customGlobal.window.__REACT_DEVTOOLS_COMPONENT_FILTERS__ = [
    {
      type: 1,
      value: 7,
      isEnabled: !0
    },
    {
      type: 2,
      value: "InternalApp",
      isEnabled: !0,
      isValid: !0
    },
    {
      type: 2,
      value: "InternalAppContext",
      isEnabled: !0,
      isValid: !0
    },
    {
      type: 2,
      value: "InternalStdoutContext",
      isEnabled: !0,
      isValid: !0
    },
    {
      type: 2,
      value: "InternalStderrContext",
      isEnabled: !0,
      isValid: !0
    },
    {
      type: 2,
      value: "InternalStdinContext",
      isEnabled: !0,
      isValid: !0
    },
    {
      type: 2,
      value: "InternalFocusContext",
      isEnabled: !0,
      isValid: !0
    }
  ];
});

// stub:react-devtools-core
var react_devtools_core_default;
var init_react_devtools_core = __esm(() => {
  react_devtools_core_default = {};
});

// viewer/node_modules/ink/build/is-devtools-reachable.js
var isDevToolsReachable = async (url = "ws://localhost:8097", timeoutMs = 2000) => new Promise((resolve) => {
  let socket = new WebSocket(url), timeout = setTimeout(() => {
    resolve(!1), socket.close();
  }, timeoutMs);
  timeout.unref(), socket.addEventListener("open", () => {
    clearTimeout(timeout), socket.close(), resolve(!0);
  }), socket.addEventListener("error", () => {
    clearTimeout(timeout), resolve(!1);
  });
}), is_devtools_reachable_default;
var init_is_devtools_reachable = __esm(() => {
  is_devtools_reachable_default = isDevToolsReachable;
});

// viewer/node_modules/ink/build/devtools.js
var init_devtools = __esm(async () => {
  init_devtools_window_polyfill();
  init_react_devtools_core();
  init_is_devtools_reachable();
  if (await is_devtools_reachable_default())
    react_devtools_core_default.initialize(), react_devtools_core_default.connectToDevTools();
  else
    console.warn(`DEV is set to true, but the React DevTools server is not running. Start it with:

$ npx react-devtools
`);
});

// viewer/node_modules/mimic-fn/index.js
var require_mimic_fn = __commonJS(function(exports, module) {
  var mimicFn = (to, from) => {
    for (let prop of Reflect.ownKeys(from))
      Object.defineProperty(to, prop, Object.getOwnPropertyDescriptor(from, prop));
    return to;
  };
  module.exports = mimicFn;
  module.exports.default = mimicFn;
});

// viewer/node_modules/onetime/index.js
var require_onetime = __commonJS(function(exports, module) {
  var mimicFn = require_mimic_fn(), calledFunctions = /* @__PURE__ */ new WeakMap, onetime = (function_, options = {}) => {
    if (typeof function_ !== "function")
      throw TypeError("Expected a function");
    let returnValue, callCount = 0, functionName = function_.displayName || function_.name || "<anonymous>", onetime = function(...arguments_) {
      if (calledFunctions.set(onetime, ++callCount), callCount === 1)
        returnValue = function_.apply(this, arguments_), function_ = null;
      else if (options.throw === !0)
        throw Error(`Function \`${functionName}\` can only be called once`);
      return returnValue;
    };
    return mimicFn(onetime, function_), calledFunctions.set(onetime, callCount), onetime;
  };
  module.exports = onetime;
  module.exports.default = onetime;
  module.exports.callCount = (function_) => {
    if (!calledFunctions.has(function_))
      throw Error(`The given function \`${function_.name}\` is not wrapped by the \`onetime\` package`);
    return calledFunctions.get(function_);
  };
});

// viewer/node_modules/escape-string-regexp/index.js
var require_escape_string_regexp = __commonJS(function(exports, module) {
  var matchOperatorsRegex = /[|\\{}()[\]^$+*?.-]/g;
  module.exports = (string) => {
    if (typeof string !== "string")
      throw TypeError("Expected a string");
    return string.replace(matchOperatorsRegex, "\\$&");
  };
});

// viewer/node_modules/stack-utils/index.js
var require_stack_utils = __commonJS(function(exports, module) {
  var escapeStringRegexp = require_escape_string_regexp(), cwd = typeof process === "object" && process && typeof process.cwd === "function" ? process.cwd() : ".", natives = [].concat(__require("module").builtinModules, "bootstrap_node", "node").map((n) => new RegExp(`(?:\\((?:node:)?${n}(?:\\.js)?:\\d+:\\d+\\)$|^\\s*at (?:node:)?${n}(?:\\.js)?:\\d+:\\d+$)`));
  natives.push(/\((?:node:)?internal\/[^:]+:\d+:\d+\)$/, /\s*at (?:node:)?internal\/[^:]+:\d+:\d+$/, /\/\.node-spawn-wrap-\w+-\w+\/node:\d+:\d+\)?$/);

  class StackUtils {
    constructor(opts) {
      if (opts = {
        ignoredPackages: [],
        ...opts
      }, "internals" in opts === !1)
        opts.internals = StackUtils.nodeInternals();
      if ("cwd" in opts === !1)
        opts.cwd = cwd;
      this._cwd = opts.cwd.replace(/\\/g, "/"), this._internals = [].concat(opts.internals, ignoredPackagesRegExp(opts.ignoredPackages)), this._wrapCallSite = opts.wrapCallSite || !1;
    }
    static nodeInternals() {
      return [...natives];
    }
    clean(stack, indent = 0) {
      if (indent = " ".repeat(indent), !Array.isArray(stack))
        stack = stack.split(`
`);
      if (!/^\s*at /.test(stack[0]) && /^\s*at /.test(stack[1]))
        stack = stack.slice(1);
      let outdent = !1, lastNonAtLine = null, result = [];
      return stack.forEach((st) => {
        if (st = st.replace(/\\/g, "/"), this._internals.some((internal) => internal.test(st)))
          return;
        let isAtLine = /^\s*at /.test(st);
        if (outdent)
          st = st.trimEnd().replace(/^(\s+)at /, "$1");
        else if (st = st.trim(), isAtLine)
          st = st.slice(3);
        if (st = st.replace(`${this._cwd}/`, ""), st)
          if (isAtLine) {
            if (lastNonAtLine)
              result.push(lastNonAtLine), lastNonAtLine = null;
            result.push(st);
          } else
            outdent = !0, lastNonAtLine = st;
      }), result.map((line) => `${indent}${line}
`).join("");
    }
    captureString(limit, fn = this.captureString) {
      if (typeof limit === "function")
        fn = limit, limit = 1 / 0;
      let { stackTraceLimit } = Error;
      if (limit)
        Error.stackTraceLimit = limit;
      let obj = {};
      Error.captureStackTrace(obj, fn);
      let { stack } = obj;
      return Error.stackTraceLimit = stackTraceLimit, this.clean(stack);
    }
    capture(limit, fn = this.capture) {
      if (typeof limit === "function")
        fn = limit, limit = 1 / 0;
      let { prepareStackTrace, stackTraceLimit } = Error;
      if (Error.prepareStackTrace = (obj, site) => {
        if (this._wrapCallSite)
          return site.map(this._wrapCallSite);
        return site;
      }, limit)
        Error.stackTraceLimit = limit;
      let obj = {};
      Error.captureStackTrace(obj, fn);
      let { stack } = obj;
      return Object.assign(Error, { prepareStackTrace, stackTraceLimit }), stack;
    }
    at(fn = this.at) {
      let [site] = this.capture(1, fn);
      if (!site)
        return {};
      let res = {
        line: site.getLineNumber(),
        column: site.getColumnNumber()
      };
      if (setFile(res, site.getFileName(), this._cwd), site.isConstructor())
        Object.defineProperty(res, "constructor", {
          value: !0,
          configurable: !0
        });
      if (site.isEval())
        res.evalOrigin = site.getEvalOrigin();
      if (site.isNative())
        res.native = !0;
      let typename;
      try {
        typename = site.getTypeName();
      } catch (_) {}
      if (typename && typename !== "Object" && typename !== "[object Object]")
        res.type = typename;
      let fname = site.getFunctionName();
      if (fname)
        res.function = fname;
      let meth = site.getMethodName();
      if (meth && fname !== meth)
        res.method = meth;
      return res;
    }
    parseLine(line) {
      let match = line && line.match(re);
      if (!match)
        return null;
      let ctor = match[1] === "new", fname = match[2], evalOrigin = match[3], evalFile = match[4], evalLine = Number(match[5]), evalCol = Number(match[6]), file = match[7], lnum = match[8], col = match[9], native = match[10] === "native", closeParen = match[11] === ")", method, res = {};
      if (lnum)
        res.line = Number(lnum);
      if (col)
        res.column = Number(col);
      if (closeParen && file) {
        let closes = 0;
        for (let i = file.length - 1;i > 0; i--)
          if (file.charAt(i) === ")")
            closes++;
          else if (file.charAt(i) === "(" && file.charAt(i - 1) === " ") {
            if (closes--, closes === -1 && file.charAt(i - 1) === " ") {
              let before = file.slice(0, i - 1);
              file = file.slice(i + 1), fname += ` (${before}`;
              break;
            }
          }
      }
      if (fname) {
        let methodMatch = fname.match(methodRe);
        if (methodMatch)
          fname = methodMatch[1], method = methodMatch[2];
      }
      if (setFile(res, file, this._cwd), ctor)
        Object.defineProperty(res, "constructor", {
          value: !0,
          configurable: !0
        });
      if (evalOrigin)
        res.evalOrigin = evalOrigin, res.evalLine = evalLine, res.evalColumn = evalCol, res.evalFile = evalFile && evalFile.replace(/\\/g, "/");
      if (native)
        res.native = !0;
      if (fname)
        res.function = fname;
      if (method && fname !== method)
        res.method = method;
      return res;
    }
  }
  function setFile(result, filename, cwd) {
    if (filename) {
      if (filename = filename.replace(/\\/g, "/"), filename.startsWith(`${cwd}/`))
        filename = filename.slice(cwd.length + 1);
      result.file = filename;
    }
  }
  function ignoredPackagesRegExp(ignoredPackages) {
    if (ignoredPackages.length === 0)
      return [];
    let packages = ignoredPackages.map((mod) => escapeStringRegexp(mod));
    return new RegExp(`[/\\\\]node_modules[/\\\\](?:${packages.join("|")})[/\\\\][^:]+:\\d+:\\d+`);
  }
  var re = new RegExp("^(?:\\s*at )?(?:(new) )?(?:(.*?) \\()?(?:eval at ([^ ]+) \\((.+?):(\\d+):(\\d+)\\), )?(?:(.+?):(\\d+):(\\d+)|(native))(\\)?)$"), methodRe = /^(.*?) \[as (.*?)\]$/;
  module.exports = StackUtils;
});

// viewer/node_modules/ink/build/render.js
import { Stream } from "node:stream";
import process13 from "node:process";

// viewer/node_modules/ink/build/ink.js
init_react_production();
import process12 from "node:process";
// viewer/node_modules/es-toolkit/dist/compat/function/debounce.mjs
function debounce(func, debounceMs = 0, options = {}) {
  if (typeof options !== "object")
    options = {};
  let { leading = !1, trailing = !0 } = options, wait = Number(debounceMs) || 0, maxWait = "maxWait" in options ? Math.max(Number(options.maxWait) || 0, wait) : null, pendingThis = void 0, pendingArgs = null, result = void 0, timeoutId = null, lastCallAt = null, lastInvokeAt = 0, invoke = () => {
    let thisArg = pendingThis, args = pendingArgs;
    pendingThis = void 0, pendingArgs = null, lastInvokeAt = Date.now(), result = func.apply(thisArg, args);
  }, isInvokeDue = (now) => lastCallAt === null || now - lastCallAt >= wait || maxWait !== null && now - lastInvokeAt >= maxWait, schedule = (ms) => {
    timeoutId = setTimeout(onTimerEnd, Math.min(ms, 2147483647));
  }, onTimerEnd = () => {
    let now = Date.now();
    if (isInvokeDue(now)) {
      flush();
      return;
    }
    let untilWait = wait - (now - lastCallAt);
    schedule(maxWait === null ? untilWait : Math.min(untilWait, maxWait - (now - lastInvokeAt)));
  }, cancel = () => {
    if (timeoutId !== null)
      clearTimeout(timeoutId), timeoutId = null;
    pendingThis = void 0, pendingArgs = null, lastCallAt = null, lastInvokeAt = 0;
  }, flush = () => {
    if (timeoutId === null)
      return result;
    if (timeoutId = null, trailing && pendingArgs !== null)
      invoke();
    else
      pendingThis = void 0, pendingArgs = null;
    return result;
  }, debounced = function(...args) {
    let now = Date.now(), isDue = isInvokeDue(now);
    if (pendingThis = this, pendingArgs = args, lastCallAt = now, isDue && timeoutId === null) {
      if (lastInvokeAt = now, schedule(wait), leading)
        invoke();
    } else if (isDue && maxWait !== null)
      clearTimeout(timeoutId), schedule(wait), invoke();
    else if (timeoutId === null)
      schedule(wait);
    return result;
  };
  return debounced.cancel = cancel, debounced.flush = flush, debounced;
}

// viewer/node_modules/es-toolkit/dist/compat/function/throttle.mjs
function throttle(func, throttleMs = 0, options = {}) {
  let { leading = !0, trailing = !0 } = options;
  return debounce(func, throttleMs, {
    leading,
    maxWait: throttleMs,
    trailing
  });
}
// viewer/node_modules/ansi-escapes/base.js
import process2 from "node:process";
import os from "node:os";

// viewer/node_modules/environment/index.js
var isBrowser = globalThis.window?.document !== void 0, isNode = globalThis.process?.versions?.node !== void 0, isBun = globalThis.process?.versions?.bun !== void 0, isDeno = globalThis.Deno?.version?.deno !== void 0, isElectron = globalThis.process?.versions?.electron !== void 0, isJsDom = globalThis.navigator?.userAgent?.includes("jsdom") === !0, isWebWorker = typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope, isDedicatedWorker = typeof DedicatedWorkerGlobalScope < "u" && globalThis instanceof DedicatedWorkerGlobalScope, isSharedWorker = typeof SharedWorkerGlobalScope < "u" && globalThis instanceof SharedWorkerGlobalScope, isServiceWorker = typeof ServiceWorkerGlobalScope < "u" && globalThis instanceof ServiceWorkerGlobalScope, platform = globalThis.navigator?.userAgentData?.platform, isMacOs = platform === "macOS" || globalThis.navigator?.platform === "MacIntel" || globalThis.navigator?.userAgent?.includes(" Mac ") === !0 || globalThis.process?.platform === "darwin", isWindows = platform === "Windows" || globalThis.navigator?.platform === "Win32" || globalThis.process?.platform === "win32", isLinux = platform === "Linux" || globalThis.navigator?.platform?.startsWith("Linux") === !0 || globalThis.navigator?.userAgent?.includes(" Linux ") === !0 || globalThis.process?.platform === "linux", isIos = platform === "iOS" || globalThis.navigator?.platform === "MacIntel" && globalThis.navigator?.maxTouchPoints > 1 || /iPad|iPhone|iPod/.test(globalThis.navigator?.platform), isAndroid = platform === "Android" || globalThis.navigator?.platform === "Android" || globalThis.navigator?.userAgent?.includes(" Android ") === !0 || globalThis.process?.platform === "android";

// viewer/node_modules/ansi-escapes/base.js
var ESC = "\x1B[";
var SEP = ";", isTerminalApp = !isBrowser && process2.env.TERM_PROGRAM === "Apple_Terminal", isWindows2 = !isBrowser && process2.platform === "win32", isTmux = !isBrowser && (process2.env.TERM?.startsWith("screen") || process2.env.TERM?.startsWith("tmux") || process2.env.TMUX !== void 0), cwdFunction = isBrowser ? () => {
  throw Error("`process.cwd()` only works in Node.js, not the browser.");
} : process2.cwd;
var cursorTo = (x, y) => {
  if (typeof x !== "number")
    throw TypeError("The `x` argument is required");
  if (typeof y !== "number")
    return ESC + (x + 1) + "G";
  return ESC + (y + 1) + SEP + (x + 1) + "H";
}, cursorMove = (x, y) => {
  if (typeof x !== "number")
    throw TypeError("The `x` argument is required");
  let returnValue = "";
  if (x < 0)
    returnValue += ESC + -x + "D";
  else if (x > 0)
    returnValue += ESC + x + "C";
  if (y < 0)
    returnValue += ESC + -y + "A";
  else if (y > 0)
    returnValue += ESC + y + "B";
  return returnValue;
}, cursorUp = (count = 1) => ESC + count + "A", cursorDown = (count = 1) => ESC + count + "B";
var cursorLeft = ESC + "G", cursorSavePosition = isTerminalApp ? "\x1B7" : ESC + "s", cursorRestorePosition = isTerminalApp ? "\x1B8" : ESC + "u", cursorGetPosition = ESC + "6n", cursorNextLine = ESC + "E", cursorPrevLine = ESC + "F", cursorHide = ESC + "?25l", cursorShow = ESC + "?25h", eraseLines = (count) => {
  let clear = "";
  for (let i = 0;i < count; i++)
    clear += eraseLine + (i < count - 1 ? cursorUp() : "");
  if (count)
    clear += cursorLeft;
  return clear;
}, eraseEndLine = ESC + "K", eraseStartLine = ESC + "1K", eraseLine = ESC + "2K", eraseDown = ESC + "J", eraseUp = ESC + "1J", eraseScreen = ESC + "2J", scrollUp = ESC + "S", scrollDown = ESC + "T";
var clearViewport = `${eraseScreen}${ESC}H`, isOldWindows = () => {
  if (isBrowser || !isWindows2)
    return !1;
  let parts = os.release().split("."), major = Number(parts[0]), build = Number(parts[2] ?? 0);
  if (major < 10)
    return !0;
  if (major === 10 && build < 10586)
    return !0;
  return !1;
}, clearTerminal = isOldWindows() ? `${eraseScreen}${ESC}0f` : `${eraseScreen}${ESC}3J${ESC}H`, enterAlternativeScreen = ESC + "?1049h", exitAlternativeScreen = ESC + "?1049l", beginSynchronizedOutput = ESC + "?2026h", endSynchronizedOutput = ESC + "?2026l";
// viewer/node_modules/is-in-ci/index.js
import { env } from "node:process";
var check = (key) => (key in env) && env[key] !== "0" && env[key] !== "false", isInCi = check("CI") || check("CONTINUOUS_INTEGRATION"), is_in_ci_default = isInCi;

// viewer/node_modules/auto-bind/index.js
var getAllProperties = (object) => {
  let properties = /* @__PURE__ */ new Set;
  do
    for (let key of Reflect.ownKeys(object))
      properties.add([object, key]);
  while ((object = Reflect.getPrototypeOf(object)) && object !== Object.prototype);
  return properties;
};
function autoBind(self, { include, exclude } = {}) {
  let filter = (key) => {
    let match = (pattern) => typeof pattern === "string" ? key === pattern : pattern.test(key);
    if (include)
      return include.some(match);
    if (exclude)
      return !exclude.some(match);
    return !0;
  };
  for (let [object, key] of getAllProperties(self.constructor.prototype)) {
    if (key === "constructor" || !filter(key))
      continue;
    let descriptor = Reflect.getOwnPropertyDescriptor(object, key);
    if (descriptor && typeof descriptor.value === "function")
      self[key] = self[key].bind(self);
  }
  return self;
}

// viewer/node_modules/ink/build/ink.js
var import_signal_exit2 = __toESM(require_signal_exit(), 1);

// viewer/node_modules/patch-console/dist/index.js
import { PassThrough } from "node:stream";
var consoleMethods = [
  "assert",
  "count",
  "countReset",
  "debug",
  "dir",
  "dirxml",
  "error",
  "group",
  "groupCollapsed",
  "groupEnd",
  "info",
  "log",
  "table",
  "time",
  "timeEnd",
  "timeLog",
  "trace",
  "warn"
], originalMethods = {}, patchConsole = (callback) => {
  let stdout = new PassThrough, stderr = new PassThrough;
  stdout.write = (data) => {
    callback("stdout", data);
  }, stderr.write = (data) => {
    callback("stderr", data);
  };
  let internalConsole = new console.Console(stdout, stderr);
  for (let method of consoleMethods)
    originalMethods[method] = console[method], console[method] = internalConsole[method];
  return () => {
    for (let method of consoleMethods)
      console[method] = originalMethods[method];
    originalMethods = {};
  };
}, dist_default = patchConsole;

// viewer/node_modules/react-reconciler/cjs/react-reconciler-constants.production.js
var $ConcurrentRoot = 1;
var $DefaultEventPriority = 32;
var $LegacyRoot = 0, $NoEventPriority = 0;

// viewer/node_modules/yoga-layout/dist/binaries/yoga-wasm-base64-esm.js
var loadYoga = (() => {
  var _scriptDir = import.meta.url;
  return function(loadYoga) {
    loadYoga = loadYoga || {};
    var h2;
    h2 || (h2 = typeof loadYoga < "u" ? loadYoga : {});
    var aa, ca;
    h2.ready = new Promise(function(a, b) {
      aa = a, ca = b;
    });
    var da = Object.assign({}, h2), q = "";
    typeof document < "u" && document.currentScript && (q = document.currentScript.src), _scriptDir && (q = _scriptDir), q.indexOf("blob:") !== 0 ? q = q.substr(0, q.replace(/[?#].*/, "").lastIndexOf("/") + 1) : q = "";
    var ea = h2.print || console.log.bind(console), v = h2.printErr || console.warn.bind(console);
    Object.assign(h2, da), da = null;
    var w;
    h2.wasmBinary && (w = h2.wasmBinary);
    var noExitRuntime = h2.noExitRuntime || !0;
    typeof WebAssembly != "object" && x("no native wasm support detected");
    var fa, ha = !1;
    function z(a, b, c) {
      c = b + c;
      for (var d = "";!(b >= c); ) {
        var e = a[b++];
        if (!e)
          break;
        if (e & 128) {
          var f = a[b++] & 63;
          if ((e & 224) == 192)
            d += String.fromCharCode((e & 31) << 6 | f);
          else {
            var g = a[b++] & 63;
            e = (e & 240) == 224 ? (e & 15) << 12 | f << 6 | g : (e & 7) << 18 | f << 12 | g << 6 | a[b++] & 63, 65536 > e ? d += String.fromCharCode(e) : (e -= 65536, d += String.fromCharCode(55296 | e >> 10, 56320 | e & 1023));
          }
        } else
          d += String.fromCharCode(e);
      }
      return d;
    }
    var ia, ja, A, C, ka, D, E, la, ma;
    function na() {
      var a = fa.buffer;
      ia = a, h2.HEAP8 = ja = new Int8Array(a), h2.HEAP16 = C = new Int16Array(a), h2.HEAP32 = D = new Int32Array(a), h2.HEAPU8 = A = new Uint8Array(a), h2.HEAPU16 = ka = new Uint16Array(a), h2.HEAPU32 = E = new Uint32Array(a), h2.HEAPF32 = la = new Float32Array(a), h2.HEAPF64 = ma = new Float64Array(a);
    }
    var oa, pa = [], qa = [], ra = [];
    function sa() {
      var a = h2.preRun.shift();
      pa.unshift(a);
    }
    var F = 0, ta = null, G = null;
    function x(a) {
      if (h2.onAbort)
        h2.onAbort(a);
      throw a = "Aborted(" + a + ")", v(a), ha = !0, a = new WebAssembly.RuntimeError(a + ". Build with -sASSERTIONS for more info."), ca(a), a;
    }
    function ua(a) {
      return a.startsWith("data:application/octet-stream;base64,");
    }
    var H = "data:application/octet-stream;base64,AGFzbQEAAAABugM3YAF/AGACf38AYAF/AX9gA39/fwBgAn98AGACf38Bf2ADf39/AX9gBH9/f30BfWADf398AGAAAGAEf39/fwBgAX8BfGACf38BfGAFf39/f38Bf2AAAX9gA39/fwF9YAZ/f31/fX8AYAV/f39/fwBgAn9/AX1gBX9/f319AX1gAX8BfWADf35/AX5gB39/f39/f38AYAZ/f39/f38AYAR/f39/AX9gBn9/f319fQF9YAR/f31/AGADf399AX1gBn98f39/fwF/YAR/fHx/AGACf30AYAh/f39/f39/fwBgDX9/f39/f39/f39/f38AYAp/f39/f39/f39/AGAFf39/f38BfGAEfHx/fwF9YA1/fX1/f399fX9/f39/AX9gB39/f319f38AYAJ+fwF/YAN/fX0BfWABfAF8YAN/fHwAYAR/f319AGAHf39/fX19fQF9YA1/fX99f31/fX19fX1/AX9gC39/f39/f399fX19AX9gCH9/f39/f319AGAEf39+fgBgB39/f39/f38Bf2ACfH8BfGAFf398fH8AYAN/f38BfGAEf39/fABgA39/fQBgBn9/fX99fwF/ArUBHgFhAWEAHwFhAWIAAwFhAWMACQFhAWQAFgFhAWUAEQFhAWYAIAFhAWcAAAFhAWgAIQFhAWkAAwFhAWoAAAFhAWsAFwFhAWwACgFhAW0ABQFhAW4AAwFhAW8AAQFhAXAAFwFhAXEABgFhAXIAAAFhAXMAIgFhAXQACgFhAXUADQFhAXYAFgFhAXcAAgFhAXgAAwFhAXkAGAFhAXoAAgFhAUEAAQFhAUIAEQFhAUMAAQFhAUQAAAOiAqACAgMSBwcACRkDAAoRBgYKEwAPDxMBBiMTCgcHGgMUASQFJRQHAwMKCgMmAQYYDxobFAAKBw8KBwMDAgkCAAAFGwACBwIHBgIDAQMIDAABKAkHBQURACkZASoAAAIrLAIALQcHBy4HLwkFCgMCMA0xAgMJAgACAQYKAQIBBQEACQIFAQEABQAODQ0GFQIBHBUGAgkCEAAAAAUyDzMMBQYINAUCAwUODg41AgMCAgIDBgICNgIBDAwMAQsLCwsLCx0CAAIAAAABABABBQICAQMCEgMMCwEBAQEBAQsLAQICAwICAgICAgIDAgIICAEICAgEBAQEBAQEBAQABAQABAQEBAAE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GiABQQA2AvADIAFCADcC6AMgAigC7AMiAyACKALoAyIERwRAIAMgBGsiBEEASA0FIAEgBBAeIgM2AuwDIAEgAzYC6AMgASADIARqNgLwAyACKALoAyIEIAIoAuwDIghHBEADQCADIAQoAgA2AgAgA0EEaiEDIARBBGoiBCAIRw0ACwsgASADNgLsAwsgASACKQL0AzcC9AMgASACKAKEBDYChAQgASACKQL8AzcC/AMgAUEANgLkAwsgBSABNgIAIAEgADYC5AMLIAZBAWohBiAFQQRqIgUgB0cNAAsLDwsQAgALUAACQAJAAkACQAJAIAIOBAQAAQIDCyAAIAEgAUEwahBDDwsgACABIAFBMGogAxBEDwsgACABIAFBMGoQQg8LECQACyAAIAEgAUEwaiADEEULcAIBfwF9IwBBEGsiBCQAIARBCGogACABQQJ0QdwlaigCACACEDZDAADAfyEFAkACQAJAIAQtAAxBAWsOAgABAgsgBCoCCCEFDAELIAQqAgggA5RDCtcjPJQhBQsgBEEQaiQAIAVDAAAAACAFIAVbGwt5AgF/AX0jAEEQayIDJAAgA0EIaiAAIAFBAnRB7CVqKAIAIAIQU0MAAMB/IQQCQAJAAkAgAy0ADEEBaw4CAAECCyADKgIIIQQMAQsgAyoCCEMAAAAAlEMK1yM8lCEECyADQRBqJAAgBEMAAAAAl0MAAAAAIAQgBFsbC1QAAkACQAJAAkACQCACDgQEAAECAwsgACABIAFBwgBqEEMPCyAAIAEgAUHCAGogAxBEDwsgACABIAFBwgBqEEIPCxAkAAsgACABIAFBwgBqIAMQRQsvACAAIAJFQQF0IgIgASADEGAgACACIAEQS5IgACACIAEgAxB/IAAgAiABEFKSkgvOAQIDfwJ9IwBBEGsiAyQAQQEhBCADQQhqIABB/ABqIgUgACABQQF0akH2AGoiAS8BABAfAkACQCADKgIIIgcgAioCACIGXARAIAcgB1sEQCACLQAEIQIMAgsgBiAGXCEECyACLQAEIQIgBEUNACADLQAMIAJB/wFxRg0BCyAFIAEgBiACEDkDQCAALQAAIgFBBHENASAAIAFBBHI6AAAgACgCECIBBEAgACABEQAACyAAQYCAgP4HNgKcASAAKALkAyIADQALCyADQRBqJAALzgECA38CfSMAQRBrIgMkAEEBIQQgA0EIaiAAQfwAaiIFIAAgAUEBdGpB8gBqIgEvAQAQHwJAAkAgAyoCCCIHIAIqAgAiBlwEQCAHIAdbBEAgAi0ABCECDAILIAYgBlwhBAsgAi0ABCECIARFDQAgAy0ADCACQf8BcUYNAQsgBSABIAYgAhA5A0AgAC0AACIBQQRxDQEgACABQQRyOgAAIAAoAhAiAQRAIAAgAREAAAsgAEGAgID+BzYCnAEgACgC5AMiAA0ACwsgA0EQaiQACwoAIABBMGtBCkkLBQAQAgALBAAgAAsUACAABEAgACAAKAIAKAIEEQAACwsrAQF/IAAoAgwiAQRAIAEQIwsgACgCACIBBEAgACABNgIEIAEQIwsgABAjC4EEAQN/IwBBEGsiAyQAIABCADcCBCAAQcEgOwAVIABCADcCDCAAQoCAgICAgIACNwIYIAAgAC0AF0HgAXE6ABcgACAALQAAQeABcUEFcjoAACAAIAAtABRBgAFxOgAUIABBIGpBAEHOABAqGiAAQgA3AXIgAEGEgBA2AW4gAEEANgF6IABCADcCgAEgAEIANwKIASAAQgA3ApABIABCADcCoAEgAEKAgICAgICA4P8ANwKYASAAQQA6AKgBIABBrAFqQQBBxAEQKhogAEHwAmohBCAAQbABaiECA0AgAkKAgID8i4CAwL9/NwIQIAJCgYCAgBA3AgggAkKAgID8i4CAwL9/NwIAIAJBGGoiAiAERw0ACyAAQoCAgPyLgIDAv383AvACIABCgICA/IuAgMC/fzcCgAMgAEKBgICAEDcC+AIgAEKAgID+h4CA4P8ANwKUAyAAQoCAgP6HgIDg/wA3AowDIABBiANqIgIgAi0AAEH4AXE6AAAgAEGcA2pBAEHYABAqGiAAQQA6AIQEIABBgICA/gc2AoAEIABBADoA/AMgAEGAgID+BzYC+AMgACABNgL0AyABBEAgAS0ACEEBcQRAIAAgAC0AFEHzAXFBCHI6ABQgACAALwAVQfD/A3FBBHI7ABULIANBEGokACAADwsgA0GiGjYCACADEHIQJAALMwAgACABQQJ0QfwlaigCAEECdGoqApQDIABBFGoiACABQQEgAhAiIAAgAUEBIAIQIZKSC44DAQp/IwBB0AJrIgEkACAAKALoAyIDIAAoAuwDIgVHBEAgAUGMAmohBiABQeABaiEHIAFBIGohCCABQRxqIQkgAUEQaiEEA0AgAygCACICLQAXQRB0QYCAMHFBgIAgRgRAIAFBCGpBAEHEAhAqGiABQYCAgP4HNgIMIARBADoACCAEQgA3AgAgCUEAQcQBECoaIAghAANAIABCgICA/IuAgMC/fzcCECAAQoGAgIAQNwIIIABCgICA/IuAgMC/fzcCACAAQRhqIgAgB0cNAAsgAUKAgID8i4CAwL9/NwPwASABQoGAgIAQNwPoASABQoCAgPyLgIDAv383A+ABIAFCgICA/oeAgOD/ADcChAIgAUKAgID+h4CA4P8ANwL8ASABIAEtAPgBQfgBcToA+AEgBkEAQcAAECoaIAJBmAFqIAFBCGpBxAIQKxogAkIANwKMAyACIAItAAAiAEEBciIKQfsBcSAKIABBBHEbOgAAIAIQTyACEF4LIANBBGoiAyAFRw0ACwsgAUHQAmokAAtMAQF/QQEhAQJAIAAtAB5BB3ENACAALQAiQQdxDQAgAC0ALkEHcQ0AIAAtACpBB3ENACAALQAmQQdxDQAgAC0AKEEHcUEARyEBCyABC3YCAX8BfSMAQRBrIgQkACAEQQhqIAAgAUECdEHcJWooAgAgAhBQQwAAwH8hBQJAAkACQCAELQAMQQFrDgIAAQILIAQqAgghBQwBCyAEKgIIIAOUQwrXIzyUIQULIARBEGokACAFQwAAAACXQwAAAAAgBSAFWxsLogQCBn8CfgJ/QQghBAJAAkAgAEFHSw0AA0BBCCAEIARBCE0bIQRB6DopAwAiBwJ/QQggAEEDakF8cSAAQQhNGyIAQf8ATQRAIABBA3ZBAWsMAQsgAEEdIABnIgFrdkEEcyABQQJ0a0HuAGogAEH/H00NABpBPyAAQR4gAWt2QQJzIAFBAXRrQccAaiIBIAFBP08bCyIDrYgiCFBFBEADQCAIIAh6IgiIIQcCfiADIAinaiIDQQR0IgJB6DJqKAIAIgEgAkHgMmoiBkcEQCABIAQgABBjIgUNBSABKAIEIgUgASgCCDYCCCABKAIIIAU2AgQgASAGNgIIIAEgAkHkMmoiAigCADYCBCACIAE2AgAgASgCBCABNgIIIANBAWohAyAHQgGIDAELQeg6Qeg6KQMAQn4gA62JgzcDACAHQgGFCyIIQgBSDQALQeg6KQMAIQcLAkAgB1BFBEBBPyAHeadrIgZBBHQiAkHoMmooAgAhAQJAIAdCgICAgARUDQBB4wAhAyABIAJB4DJqIgJGDQADQCADRQ0BIAEgBCAAEGMiBQ0FIANBAWshAyABKAIIIgEgAkcNAAsgAiEBCyAAQTBqEGQNASABRQ0EIAEgBkEEdEHgMmoiAkYNBANAIAEgBCAAEGMiBQ0EIAEoAggiASACRw0ACwwECyAAQTBqEGRFDQMLQQAhBSAEIARBAWtxDQEgAEFHTQ0ACwsgBQwBC0EACwtwAgF/AX0jAEEQayIEJAAgBEEIaiAAIAFBAnRB7CVqKAIAIAIQKEMAAMB/IQUCQAJAAkAgBC0ADEEBaw4CAAECCyAEKgIIIQUMAQsgBCoCCCADlEMK1yM8lCEFCyAEQRBqJAAgBUMAAAAAIAUgBVsbC6ADAQN/IAEgAEEEaiIEakEBa0EAIAFrcSIFIAJqIAAgACgCACIBakEEa00EfyAAKAIEIgMgACgCCDYCCCAAKAIIIAM2AgQgBCAFRwRAIAAgAEEEaygCAEF+cWsiAyAFIARrIgQgAygCAGoiBTYCACAFQXxxIANqQQRrIAU2AgAgACAEaiIAIAEgBGsiATYCAAsCQCABIAJBGGpPBEAgACACakEIaiIDIAEgAmtBCGsiATYCACABQXxxIANqQQRrIAFBAXI2AgAgAwJ/IAMoAgBBCGsiAUH/AE0EQCABQQN2QQFrDAELIAFnIQQgAUEdIARrdkEEcyAEQQJ0a0HuAGogAUH/H00NABpBPyABQR4gBGt2QQJzIARBAXRrQccAaiIBIAFBP08bCyIBQQR0IgRB4DJqNgIEIAMgBEHoMmoiBCgCADYCCCAEIAM2AgAgAygCCCADNgIEQeg6Qeg6KQMAQgEgAa2GhDcDACAAIAJBCGoiATYCACABQXxxIABqQQRrIAE2AgAMAQsgACABakEEayABNgIACyAAQQRqBSADCwvmAwEFfwJ/QbAwKAIAIgEgAEEHakF4cSIDaiECAkAgA0EAIAEgAk8bDQAgAj8AQRB0SwRAIAIQFkUNAQtBsDAgAjYCACABDAELQfw7QTA2AgBBfwsiAkF/RwRAIAAgAmoiA0EQayIBQRA2AgwgAUEQNgIAAkACf0HgOigCACIABH8gACgCCAVBAAsgAkYEQCACIAJBBGsoAgBBfnFrIgRBBGsoAgAhBSAAIAM2AghBcCAEIAVBfnFrIgAgACgCAGpBBGstAABBAXFFDQEaIAAoAgQiAyAAKAIINgIIIAAoAgggAzYCBCAAIAEgAGsiATYCAAwCCyACQRA2AgwgAkEQNgIAIAIgAzYCCCACIAA2AgRB4DogAjYCAEEQCyACaiIAIAEgAGsiATYCAAsgAUF8cSAAakEEayABQQFyNgIAIAACfyAAKAIAQQhrIgFB/wBNBEAgAUEDdkEBawwBCyABQR0gAWciA2t2QQRzIANBAnRrQe4AaiABQf8fTQ0AGkE/IAFBHiADa3ZBAnMgA0EBdGtBxwBqIgEgAUE/TxsLIgFBBHQiA0HgMmo2AgQgACADQegyaiIDKAIANgIIIAMgADYCACAAKAIIIAA2AgRB6DpB6DopAwBCASABrYaENwMACyACQX9HC80BAgN/An0jAEEQayIDJABBASEEIANBCGogAEH8AGoiBSAAIAFBAXRqQSBqIgEvAQAQHwJAAkAgAyoCCCIHIAIqAgAiBlwEQCAHIAdbBEAgAi0ABCECDAILIAYgBlwhBAsgAi0ABCECIARFDQAgAy0ADCACQf8BcUYNAQsgBSABIAYgAhA5A0AgAC0AACIBQQRxDQEgACABQQRyOgAAIAAoAhAiAQRAIAAgAREAAAsgAEGAgID+BzYCnAEgACgC5AMiAA0ACwsgA0EQaiQAC0ABAX8CQEGsOy0AAEEBcQRAQag7KAIAIQIMAQtBAUGAJxAMIQJBrDtBAToAAEGoOyACNgIACyACIAAgAUEAEBMLzQECA38CfSMAQRBrIgMkAEEBIQQgA0EIaiAAQfwAaiIFIAAgAUEBdGpBMmoiAS8BABAfAkACQCADKgIIIgcgAioCACIGXARAIAcgB1sEQCACLQAEIQIMAgsgBiAGXCEECyACLQAEIQIgBEUNACADLQAMIAJB/wFxRg0BCyAFIAEgBiACEDkDQCAALQAAIgFBBHENASAAIAFBBHI6AAAgACgCECIBBEAgACABEQAACyAAQYCAgP4HNgKcASAAKALkAyIADQALCyADQRBqJAALDwAgASAAKAIAaiACOQMACw0AIAEgACgCAGorAwALCwAgAARAIAAQIwsLxwECBH8CfSMAQRBrIgIkACACQQhqIABB/ABqIgQgAEEeaiIFLwEAEB9BASEDAkACQCACKgIIIgcgASoCACIGXARAIAcgB1sEQCABLQAEIQEMAgsgBiAGXCEDCyABLQAEIQEgA0UNACACLQAMIAFB/wFxRg0BCyAEIAUgBiABEDkDQCAALQAAIgFBBHENASAAIAFBBHI6AAAgACgCECIBBEAgACABEQAACyAAQYCAgP4HNgKcASAAKALkAyIADQALCyACQRBqJAALlgMCA34CfyAAvSICQjSIp0H/D3EiBEH/D0YEQCAARAAAAAAAAPA/oiIAIACjDwsgAkIBhiIBQoCAgICAgIDw/wBYBEAgAEQAAAAAAAAAAKIgACABQoCAgICAgIDw/wBRGw8LAn4gBEUEQEEAIQQgAkIMhiIBQgBZBEADQCAEQQFrIQQgAUIBhiIBQgBZDQALCyACQQEgBGuthgwBCyACQv////////8Hg0KAgICAgICACIQLIQEgBEH/B0oEQANAAkAgAUKAgICAgICACH0iA0IAUw0AIAMiAUIAUg0AIABEAAAAAAAAAACiDwsgAUIBhiEBIARBAWsiBEH/B0oNAAtB/wchBAsCQCABQoCAgICAgIAIfSIDQgBTDQAgAyIBQgBSDQAgAEQAAAAAAAAAAKIPCyABQv////////8HWARAA0AgBEEBayEEIAFCgICAgICAgARUIQUgAUIBhiEBIAUNAAsLIAJCgICAgICAgICAf4MgAUKAgICAgICACH0gBK1CNIaEIAFBASAEa62IIARBAEobhL8LiwEBA38DQCAAQQR0IgFB5DJqIAFB4DJqIgI2AgAgAUHoMmogAjYCACAAQQFqIgBBwABHDQALQTAQZBpBmDtBBjYCAEGcO0EANgIAEJwBQZw7Qcg7KAIANgIAQcg7QZg7NgIAQcw7QcMBNgIAQdA7QQA2AgAQjwFB0DtByDsoAgA2AgBByDtBzDs2AgALjwEBAn8jAEEQayIEJAACfUMAAAAAIAAvABVBgOAAcUUNABogBEEIaiAAQRRqIgBBASACQQJGQQF0IAFB/gFxQQJHGyIFIAIQNgJAIAQtAAxFDQAgBEEIaiAAIAUgAhA2IAQtAAxBA0YNACAAIAEgAiADEIEBDAELIAAgASACIAMQgAGMCyEDIARBEGokACADC4QBAQJ/AkACQCAAKALoAyICIAAoAuwDIgNGDQADQCACKAIAIAFGDQEgAkEEaiICIANHDQALDAELIAIgA0YNACABLQAXQRB0QYCAMHFBgIAgRgRAIAAgACgC4ANBAWs2AuADCyACIAJBBGoiASADIAFrEDMaIAAgA0EEazYC7ANBAQ8LQQALCwBByDEgACABEEkLPAAgAEUEQCACQQVHQQAgAhtFBEBBuDAgAyAEEEkaDwsgAyAEEHAaDwsgACABIAIgAyAEIAAoAgQRDQAaCyYBAX8jAEEQayIBJAAgASAANgIMQbgwQdglIAAQSRogAUEQaiQAC4cDAwN/BXwCfSAAKgKgA7siBiACoCECIAAqApwDuyIHIAGgIQggACgC9AMqAhgiC0MAAAAAXARAIAAqApADuyEJIAAqAowDIQwgACAHIAu7IgFBACAALQAAQRBxIgNBBHYiBBA0OAKcAyAAIAYgAUEAIAQQNDgCoAMgASAMuyIHohBsIgYgBmIiBEUgBplELUMc6+I2Gj9jcUUEQCAEIAZEAAAAAAAA8L+gmUQtQxzr4jYaP2NFciEFCyACIAmgIQogCCAHoCEHAn8gASAJohBsIgYgBmIiBEUEQEEAIAaZRC1DHOviNho/Yw0BGgsgBCAGRAAAAAAAAPC/oJlELUMc6+I2Gj9jRXILIQQgACAHIAEgA0EARyIDIAVxIAMgBUEBc3EQNCAIIAFBACADEDSTOAKMAyAAIAogASADIARxIAMgBEEBc3EQNCACIAFBACADEDSTOAKQAwsgACgC6AMiAyAAKALsAyIARwRAA0AgAygCACAIIAIQcyADQQRqIgMgAEcNAAsLC1UBAX0gAEEUaiIAIAEgAkECSSICIAQgBRA1IQYgACABIAIgBCAFEC0iBUMAAAAAYCADIAVecQR9IAUFIAZDAAAAAGBFBEAgAw8LIAYgAyADIAZdGwsLeAEBfwJAIAAoAgAiAgRAA0AgAUUNAiACIAEoAgQ2AgQgAiABKAIINgIIIAEoAgAhASAAKAIAIQAgAigCACICDQALCyAAIAEQPA8LAkAgAEUNACAAKAIAIgFFDQAgAEEANgIAA0AgASgCACEAIAEQIyAAIgENAAsLC5kCAgZ/AX0gAEEUaiEHQQMhBCAALQAUQQJ2QQNxIQUCQAJ/AkAgAUEBIAAoAuQDGyIIQQJGBEACQCAFQQJrDgIEAAILQQIhBAwDC0ECIQRBACAFQQFLDQEaCyAECyEGIAUhBAsgACAEIAggAyACIARBAkkiBRsQbiEKIAAgBiAIIAIgAyAFGxBuIQMgAEGcA2oiAEEBIAFBAkZBAXQiCCAFG0ECdGogCiAHIAQgASACECKSOAIAIABBAyABQQJHQQF0IgkgBRtBAnRqIAogByAEIAEgAhAhkjgCACAAIAhBASAGQQF2IgQbQQJ0aiADIAcgBiABIAIQIpI4AgAgACAJQQMgBBtBAnRqIAMgByAGIAEgAhAhkjgCAAvUAgEDfyMAQdACayIBJAAgAUEIakEAQcQCECoaIAFBADoAGCABQgA3AxAgAUGAgID+BzYCDCABQRxqQQBBxAEQKhogAUHgAWohAyABQSBqIQIDQCACQoCAgPyLgIDAv383AhAgAkKBgICAEDcCCCACQoCAgPyLgIDAv383AgAgAkEYaiICIANHDQALIAFCgICA/IuAgMC/fzcD8AEgAUKBgICAEDcD6AEgAUKAgID8i4CAwL9/NwPgASABQoCAgP6HgIDg/wA3AoQCIAFCgICA/oeAgOD/ADcC/AEgASABLQD4AUH4AXE6APgBIAFBjAJqQQBBwAAQKhogAEGYAWogAUEIakHEAhArGiAAQgA3AowDIAAgAC0AAEEBcjoAACAAEE8gACgC6AMiAiAAKALsAyIARwRAA0AgAigCABB3IAJBBGoiAiAARw0ACwsgAUHQAmokAAuuAgIKfwJ9IwBBIGsiASQAIAFBgAI7AB4gAEHuAGohByAAQfgDaiEFIABB8gBqIQggAEH2AGohCSAAQfwAaiEDQQAhAANAIAFBEGogAyAJIAFBHmogBGotAAAiAkEBdCIEaiIGLwEAEB8CQAJAIAEtABRFDQAgAUEIaiADIAYvAQAQHyABIAMgBCAIai8BABAfIAEtAAwgAS0ABEcNAAJAIAEqAggiDCAMXCIKIAEqAgAiCyALXHJFBEAgDCALk4tDF7fROF0NAQwCCyAKRSALIAtbcg0BCyABQRBqIAMgBi8BABAfDAELIAFBEGogAyAEIAdqLwEAEB8LIAUgAkEDdGoiAiABLQAUOgAEIAIgASgCEDYCAEEBIQQgACECQQEhACACRQ0ACyABQSBqJAALMgACf0EAIAAvABVBgOAAcUGAwABGDQAaQQEgABA7QwAAAABcDQAaIAAQQEMAAAAAXAsLewEBfSADIASTIgMgA1sEfUMAAAAAIABBFGoiACABIAIgBSAGEDUiByAEkyAHIAdcGyIHQ///f38gACABIAIgBSAGEC0iBSAEkyAFIAVcGyIEIAMgAyAEXhsiAyADIAddGyAHIAMgAyADXBsgAyADWyAHIAdbcRsFIAMLC98FAwR/BX0BfCAJQwAAAABdIAhDAAAAAF1yBH8gDQUgBSESIAEhEyADIRQgByERIAwqAhgiFUMAAAAAXARAIAG7IBW7IhZBAEEAEDQhEyADuyAWQQBBABA0IRQgBbsgFkEAQQAQNCESIAe7IBZBAEEAEDQhEQsCf0EAIAAgBEcNABogEiATk4tDF7fROF0gEyATXCINIBIgElxyRQ0AGkEAIBIgElsNABogDQshDAJAIAIgBkcNACAUIBRcIg0gESARXHJFBEAgESAUk4tDF7fROF0hDwwBCyARIBFbDQAgDSEPC0EBIQ5BASENAkAgDA0AIAEgCpMhAQJAIABFBEAgASABXCIAIAggCFxyRQRAQQAhDCABIAiTi0MXt9E4XUUNAgwDC0EAIQwgCCAIWw0BIAANAgwBCyAAQQJGIQwgAEECRw0AIARBAUcNACABIAhgDQECQCAIIAhcIgAgASABXHJFBEAgASAIk4tDF7fROF1FDQEMAwtBACENIAEgAVsNAkEBIQ0gAA0CC0EAIQ0MAQtBACENIAggCFwiACABIAVdRXINACAMRSABIAFcIhAgBSAFXHIgBEECR3JyDQBBASENIAEgCGANAEEAIQ0gACAQcg0AIAEgCJOLQxe30ThdIQ0LAkAgDw0AIAMgC5MhAQJAAkAgAkUEQCABIAFcIgIgCSAJXHJFBEBBACEAIAEgCZOLQxe30ThdRQ0CDAQLQQAhACAJIAlbDQEgAg0DDAELIAJBAkYhACACQQJHIAZBAUdyDQAgASAJYARADAMLIAkgCVwiACABIAFcckUEQCABIAmTi0MXt9E4XUUNAgwDC0EAIQ4gASABWw0CQQEhDiAADQIMAQsgCSAJXCICIAEgB11Fcg0AIABFIAEgAVwiBCAHIAdcciAGQQJHcnINACABIAlgDQFBACEOIAIgBHINASABIAmTi0MXt9E4XSEODAELQQAhDgsgDSAOcQsL4wEBA38jAEEQayIBJAACQAJAIAAtABRBCHFFDQBBASEDIAAvABVB8AFxQdAARg0AIAEgABAyIAEoAgQhAAJAIAEoAgAiAkUEQEEAIQMgAEUNAQsDQCACKALsAyACKALoAyICa0ECdSAATQ0DIAIgAEECdGooAgAiAC8AFSAALQAXQRB0ciIAQYDgAHFBgMAARyAAQYAecUGACkZxIgMNASABEC4gASgCBCIAIAEoAgAiAnINAAsLIAEoAggiAEUNAANAIAAoAgAhAiAAECMgAiIADQALCyABQRBqJAAgAw8LEAIAC7IBAQR/AkACQCAAKAIEIgMgACgCACIEKALsAyAEKALoAyIBa0ECdUkEQCABIANBAnRqIQIDQCACKAIAIgEtABdBEHRBgIAwcUGAgCBHDQMgASgC7AMgASgC6ANGDQJBDBAeIgIgBDYCBCACIAM2AgggAiAAKAIINgIAQQAhAyAAQQA2AgQgACABNgIAIAAgAjYCCCABIQQgASgC6AMiAiABKALsA0cNAAsLEAIACyAAEC4LC4wQAgx/B30jAEEgayINJAAgDUEIaiABEDIgDSgCCCIOIA0oAgwiDHIEQCADQQEgAxshFSAAQRRqIRQgBUEBaiEWA0ACQAJAAn8CQAJAAkACQAJAIAwgDigC7AMgDigC6AMiDmtBAnVJBEAgDiAMQQJ0aigCACILLwAVIAstABdBEHRyIgxBgIAwcUGAgBBGDQgCQAJAIAxBDHZBA3EOAwEKAAoLIAkhFyAKIRogASgC9AMtABRBBHFFBEAgACoClAMgFEECQQEQMCAUQQJBARAvkpMhFyAAKgKYAyAUQQBBARAwIBRBAEEBEC+SkyEaCyALQRRqIQ8gAS0AFEECdkEDcSEQAkACfwJAIANBAkciE0UEQEEAIQ5BAyEMAkAgEEECaw4CBAACC0ECIQwMAwtBAiEMQQAgEEEBSw0BGgsgDAshDiAQIQwLIA9BAkEBIBcQIiAPQQJBASAXECGSIR0gD0EAQQEgFxAiIRwgD0EAQQEgFxAhIRsgCyoC+AMhGAJAAkACQAJAIAstAPwDQQFrDgIBAAILIBggF5RDCtcjPJQhGAsgGEMAAAAAYEUNACAdIAsgA0EAIBcgFxAxkiEYDAELIA1BGGogDyALQTJqIhAgAxBFQwAAwH8hGCANLQAcRQ0AIA1BGGogDyAQIAMQRCANLQAcRQ0AIA1BGGogDyAQIAMQRSANLQAcQQNGDQAgDUEYaiAPIBAgAxBEIA0tABxBA0YNACALQQIgAyAAKgKUAyAUQQIgAxBLIBRBAiADEFKSkyAPQQIgAyAXEFEgD0ECIAMgFxCDAZKTIBcgFxAlIRgLIBwgG5IhHCALKgKABCEZAkACQAJAIAstAIQEQQFrDgIBAAILIBkgGpRDCtcjPJQhGQsgGUMAAAAAYEUNACAcIAsgA0EBIBogFxAxkiEZDAMLIA1BGGogDyALQTJqIhAQQwJAIA0tABxFDQAgDUEYaiAPIBAQQiANLQAcRQ0AIA1BGGogDyAQEEMgDS0AHEEDRg0AIA1BGGogDyAQEEIgDS0AHEEDRg0AIAtBACADIAAqApgDIBRBACADEEsgFEEAIAMQUpKTIA9BACADIBoQUSAPQQAgAyAaEIMBkpMgGiAXECUhGQwDC0MAAMB/IRkgGCAYXA0GIAtB/ABqIhAgC0H6AGoiEi8BABAgIhsgG1sNAwwFCyALLQAAQQhxDQggCxBPIAAgCyACIAstABRBA3EiDCAVIAwbIAQgFiAGIAsqApwDIAeSIAsqAqADIAiSIAkgChB+IBFyIQxBACERIAxBAXFFDQhBASERIAsgCy0AAEEBcjoAAAwICxACAAsgGCAYXCAZIBlcRg0BIAtB/ABqIhAgC0H6AGoiEi8BABAgIhsgG1wNASAYIBhcBEAgGSAckyAQIAsvAXoQIJQgHZIhGAwCCyAZIBlbDQELIBwgGCAdkyAQIBIvAQAQIJWSIRkLIBggGFwNASAZIBlbDQMLQQAMAQtBAQshEiALIBcgGCACQQFHIAxBAklxIBdDAAAAAF5xIBJxIhAbIBkgA0ECIBIgEBsgGSAZXCAXIBpBAEEGIAQgBSAGED0aIAsqApQDIA9BAkEBIBcQIiAPQQJBASAXECGSkiEYIAsqApgDIA9BAEEBIBcQIiAPQQBBASAXECGSkiEZC0EBIRAgCyAYIBkgA0EAQQAgFyAaQQFBASAEIAUgBhA9GiAAIAEgCyADIAxBASAXIBoQggEgACABIAsgAyAOQQAgFyAaEIIBIBFBAXFFBEAgCy0AAEEBcSEQCyABLQAUIhJBAnZBA3EhDAJAAn8CQAJAAkACQAJAAkACQAJAAkACfwJAIBNFBEBBACERQQMhDiAMQQJrDgIDDQELQQIhDkEAIAxBAUsNARoLIA4LIREgEkEEcUUNBCASQQhxRQ0BIAwhDgsgASEMIA8QXw0BDAILAkAgCy0ANEEHcQ0AIAstADhBB3ENACALLQBCQQdxDQAgDCEOIAEhDCALQUBrLwEAQQdxRQ0CDAELIAwhDgsgACEMCwJ/AkACQAJAIA5BAWsOAwABAgULIAtBmANqIQ4gC0GoA2ohE0EBIRIgDEGYA2oMAgsgC0GUA2ohDiALQZwDaiETQQIhEiAMQZQDagwBCyALQZQDaiEOIAtBpANqIRNBACESIAxBlANqCyEMIAsgEkECdGogDCoCACAOKgIAkyATKgIAkzgCnAMLIBFBAXFFDQUCQAJAIBFBAnEEQCABIQwgDxBfDQEMAgsgCy0ANEEHcQ0AIAstADhBB3ENACALLQBCQQdxDQAgASEMIAtBQGsvAQBBB3FFDQELIAAhDAsgEUEBaw4DAQIDAAsQJAALIAtBmANqIREgC0GoA2ohDkEBIRMgDEGYA2oMAgsgC0GUA2ohESALQZwDaiEOQQIhEyAMQZQDagwBCyALQZQDaiERIAtBpANqIQ5BACETIAxBlANqCyEMIAsgE0ECdGogDCoCACARKgIAkyAOKgIAkzgCnAMLIAsqAqADIRsgCyoCnAMgB0MAAAAAIA8QXxuTIRcCfQJAIAstADRBB3ENACALLQA4QQdxDQAgCy0AQkEHcQ0AIAtBQGsvAQBBB3ENAEMAAAAADAELIAgLIRogCyAXOAKcAyALIBsgGpM4AqADIBAhEQsgDUEIahAuIA0oAgwiDCANKAIIIg5yDQALCyANKAIQIgwEQANAIAwoAgAhACAMECMgACIMDQALCyANQSBqJAAgEUEBcQt2AgF/AX0jAEEQayIEJAAgBEEIaiAAIAFBAnRB7CVqKAIAIAIQUEMAAMB/IQUCQAJAAkAgBC0ADEEBaw4CAAECCyAEKgIIIQUMAQsgBCoCCCADlEMK1yM8lCEFCyAEQRBqJAAgBUMAAAAAl0MAAAAAIAUgBVsbC3gCAX8BfSMAQRBrIgQkACAEQQhqIABBAyACQQJHQQF0IAFB/gFxQQJHGyACEDZDAADAfyEFAkACQAJAIAQtAAxBAWsOAgABAgsgBCoCCCEFDAELIAQqAgggA5RDCtcjPJQhBQsgBEEQaiQAIAVDAAAAACAFIAVbGwt4AgF/AX0jAEEQayIEJAAgBEEIaiAAQQEgAkECRkEBdCABQf4BcUECRxsgAhA2QwAAwH8hBQJAAkACQCAELQAMQQFrDgIAAQILIAQqAgghBQwBCyAEKgIIIAOUQwrXIzyUIQULIARBEGokACAFQwAAAAAgBSAFWxsLoA0BBH8jAEEQayIJJAAgCUEIaiACQRRqIgggA0ECRkEBdEEBIARB/gFxQQJGIgobIgsgAxA2IAYgByAKGyEHAkACQAJAAkACQAJAIAktAAxFDQAgCUEIaiAIIAsgAxA2IAktAAxBA0YNACAIIAQgAyAHEIEBIABBFGogBCADEDCSIAggBCADIAcQIpIhBkEBIQMCQAJ/AkACQAJAAkAgBA4EAgMBAAcLQQIhAwwBC0EAIQMLIAMgC0YNAgJAAkAgBA4EAgIAAQYLIABBlANqIQNBAAwCCyAAQZQDaiEDQQAMAQsgAEGYA2ohA0EBCyEAIAMqAgAgAiAAQQJ0aioClAOTIAaTIQYLIAIgBEECdEHcJWooAgBBAnRqIAY4ApwDDAULIAlBCGogCCADQQJHQQF0QQMgChsiCiADEDYCQCAJLQAMRQ0AIAlBCGogCCAKIAMQNiAJLQAMQQNGDQACfwJAAkACQCAEDgQCAgABBQsgAEGUA2ohBUEADAILIABBlANqIQVBAAwBCyAAQZgDaiEFQQELIQEgBSoCACACQZQDaiIFIAFBAnRqKgIAkyAAQRRqIAQgAxAvkyAIIAQgAyAHECGTIAggBCADIAcQgAGTIQZBASEDAkACfwJAAkACQAJAIAQOBAIDAQAHC0ECIQMMAQtBACEDCyADIAtGDQICQAJAIAQOBAICAAEGCyAAQZQDaiEDQQAMAgsgAEGUA2ohA0EADAELIABBmANqIQNBAQshACADKgIAIAUgAEECdGoqAgCTIAaTIQYLIAIgBEECdEHcJWooAgBBAnRqIAY4ApwDDAULAkACQAJAIAUEQCABLQAUQQR2QQdxIgBBBUsNCEEBIAB0IgBBMnENASAAQQlxBEAgBEECdEHcJWooAgAhACAIIAQgAyAGEEEgASAAQQJ0IgBqIgEqArwDkiEGIAAgAmogAigC9AMtABRBAnEEfSAGBSAGIAEqAswDkgs4ApwDDAkLIAEgBEECdEHsJWooAgBBAnRqIgAqArwDIAggBCADIAYQYpIhBiACKAL0Ay0AFEECcUUEQCAGIAAqAswDkiEGCwJAAkACQAJAIAQOBAEBAgAICyABKgKUAyACKgKUA5MhB0ECIQMMAgsgASoCmAMgAioCmAOTIQdBASEDAkAgBA4CAgAHC0EDIQMMAQsgASoClAMgAioClAOTIQdBACEDCyACIANBAnRqIAcgBpM4ApwDDAgLIAIvABZBD3EiBUUEQCABLQAVQQR2IQULIAVBBUYEQCABLQAUQQhxRQ0CCyABLwAVQYCAA3FBgIACRgRAIAVBAmsOAgEHAwsgBUEISw0HQQEgBXRB8wNxDQYgBUECRw0CC0EAIQACfQJ/AkACQAJAAkACfwJAAkACQCAEDgQCAgABBAsgASoClAMhB0ECIQAgAUG8A2oMAgsgASoClAMhByABQcQDagwBCyABKgKYAyEHAkACQCAEDgIAAQMLQQMhACABQcADagwBC0EBIQAgAUHIA2oLIQUgByAFKgIAkyABQbwDaiIIIABBAnRqKgIAkyIHIAIoAvQDLQAUQQJxDQUaAkAgBA4EAAIDBAELQQMhACABQdADagwECxAkAAtBASEAIAFB2ANqDAILQQIhACABQcwDagwBC0EAIQAgAUHUA2oLIQUgByAFKgIAkyABIABBAnRqKgLMA5MLIAIgBEECdCIFQfwlaigCAEECdGoqApQDIAJBFGoiACAEQQEgBhAiIAAgBEEBIAYQIZKSk0MAAAA/lCAIIAVB3CVqKAIAIgVBAnRqKgIAkiAAIAQgAyAGEEGSIQYgAiAFQQJ0aiACKAL0Ay0AFEECcQR9IAYFIAYgASAFQQJ0aioCzAOSCzgCnAMMBgsgAS8AFUGAgANxQYCAAkcNBAsgASAEQQJ0QewlaigCAEECdGoiACoCvAMgCCAEIAMgBhBikiEGIAIoAvQDLQAUQQJxRQRAIAYgACoCzAOSIQYLAkACQCAEDgQBAQMAAgsgASoClAMgAioClAOTIQdBAiEDDAMLIAEqApgDIAIqApgDkyEHQQEhAwJAIAQOAgMAAQtBAyEDDAILECQACyABKgKUAyACKgKUA5MhB0EAIQMLIAIgA0ECdGogByAGkzgCnAMMAQsgBEECdEHcJWooAgAhACAIIAQgAyAGEEEgASAAQQJ0IgBqIgEqArwDkiEGIAAgAmogAigC9AMtABRBAnEEfSAGBSAGIAEqAswDkgs4ApwDCyAJQRBqJAALcAIBfwF9IwBBEGsiBCQAIARBCGogACABQQJ0QewlaigCACACEDZDAADAfyEFAkACQAJAIAQtAAxBAWsOAgABAgsgBCoCCCEFDAELIAQqAgggA5RDCtcjPJQhBQsgBEEQaiQAIAVDAAAAACAFIAVbGwscACAAIAFBCCACpyACQiCIpyADpyADQiCIpxAVCwUAEFgACzkAIABFBEBBAA8LAn8gAUGAf3FBgL8DRiABQf8ATXJFBEBB/DtBGTYCAEF/DAELIAAgAToAAEEBCwvEAgACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQCABQQlrDhIACgsMCgsCAwQFDAsMDAoLBwgJCyACIAIoAgAiAUEEajYCACAAIAEoAgA2AgAPCwALIAIgAigCACIBQQRqNgIAIAAgATIBADcDAA8LIAIgAigCACIBQQRqNgIAIAAgATMBADcDAA8LIAIgAigCACIBQQRqNgIAIAAgATAAADcDAA8LIAIgAigCACIBQQRqNgIAIAAgATEAADcDAA8LAAsgAiACKAIAQQdqQXhxIgFBCGo2AgAgACABKwMAOQMADwsgACACIAMRAQALDwsgAiACKAIAIgFBBGo2AgAgACABNAIANwMADwsgAiACKAIAIgFBBGo2AgAgACABNQIANwMADwsgAiACKAIAQQdqQXhxIgFBCGo2AgAgACABKQMANwMAC84BAgN/An0jAEEQayIDJABBASEEIANBCGogAEH8AGoiBSAAIAFBAXRqQegAaiIBLwEAEB8CQAJAIAMqAggiByACKgIAIgZcBEAgByAHWwRAIAItAAQhAgwCCyAGIAZcIQQLIAItAAQhAiAERQ0AIAMtAAwgAkH/AXFGDQELIAUgASAGIAIQOQNAIAAtAAAiAUEEcQ0BIAAgAUEEcjoAACAAKAIQIgEEQCAAIAERAAALIABBgICA/gc2ApwBIAAoAuQDIgANAAsLIANBEGokAAtdAQR/IAAoAgAhAgNAIAIsAAAiAxBXBEBBfyEEIAAgAkEBaiICNgIAIAFBzJmz5gBNBH9BfyADQTBrIgMgAUEKbCIEaiADIARB/////wdzShsFIAQLIQEMAQsLIAELrhQCEn8BfiMAQdAAayIIJAAgCCABNgJMIAhBN2ohFyAIQThqIRQCQAJAAkACQANAIAEhDSAHIA5B/////wdzSg0BIAcgDmohDgJAAkACQCANIgctAAAiCQRAA0ACQAJAIAlB/wFxIgFFBEAgByEBDAELIAFBJUcNASAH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IQEgAEIANwIEIAAgATYCACABIAA2AgQgAkEQaiQAIAALGwEBfyAABEAgACgCACIBBEAgARAjCyAAECMLC0kBAn9BBBAeIQFBIBAeIgBBADYCHCAAQoCAgICAgIDAPzcCFCAAQgA3AgwgAEEAOgAIIABBAzYCBCAAQQA2AgAgASAANgIAIAELIAAgAkEFR0EAIAIbRQRAQbgwIAMgBBBJDwsgAyAEEHALIgEBfiABIAKtIAOtQiCGhCAEIAARFQAiBUIgiKckASAFpwuoAQEFfyAAKAJUIgMoAgAhBSADKAIEIgQgACgCFCAAKAIcIgdrIgYgBCAGSRsiBgRAIAUgByAGECsaIAMgAygCACAGaiIFNgIAIAMgAygCBCAGayIENgIECyAEIAIgAiAESxsiBARAIAUgASAEECsaIAMgAygCACAEaiIFNgIAIAMgAygCBCAEazYCBAsgBUEAOgAAIAAgACgCLCIBNgIcIAAgATYCFCACCwQAQgALBABBAAuKBQIGfgJ/IAEgASgCAEEHakF4cSIBQRBqNgIAIAAhCSABKQMAIQMgASkDCCEGIwBBIGsiCCQAAkAgBkL///////////8AgyIEQoCAgICAgMCAPH0gBEKAgICAgIDA/8MAfVQEQCAGQgSGIANCPIiEIQQgA0L//////////w+DIgNCgYCAgICAgIAIWgRAIARCgYCAgICAgIDAAHwhAgwCCyAEQoCAgICAgICAQH0hAiADQoCAgICAgICACFINASACIARCAYN8IQIMAQsgA1AgBEKAgICAgIDA//8AVCAEQoCAgICAgMD//wBRG0UEQCAGQgSGIANCPIiEQv////////8Dg0KAgICAgICA/P8AhCECDAELQoCAgICAgID4/wAhAiAEQv///////7//wwBWDQBCACECIARCMIinIgBBkfcASQ0AIAMhAiAGQv///////z+DQoCAgICAgMAAhCIFIQcCQCAAQYH3AGsiAUHAAHEEQCACIAFBQGqthiEHQgAhAgwBCyABRQ0AIAcgAa0iBIYgAkHAACABa62IhCEHIAIgBIYhAgsgCCACNwMQIAggBzcDGAJAQYH4ACAAayIAQcAAcQRAIAUgAEFAaq2IIQNCACEFDAELIABFDQAgBUHAACAAa62GIAMgAK0iAoiEIQMgBSACiCEFCyAIIAM3AwAgCCAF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ASAAKAIAIQAgASACQQFxBH8gASgCACAAaigCAAUgAAsRCwALYQECfyMAQRBrIgIkACABIAAoAgQiA0EBdWohASAAKAIAIQAgAiABIANBAXEEfyABKAIAIABqKAIABSAACxEBAEEQEB4iACACKQMINwMIIAAgAikDADcDACACQRBqJAAgAAtjAQJ/IwBBEGsiAyQAIAEgACgCBCIEQQF1aiEBIAAoAgAhACADIAEgAiAEQQFxBH8gASgCACAAaigCAAUgAAsRAwBBEBAeIgAgAykDCDcDCCAAIAMpAwA3AwAgA0EQaiQAIAALNwEBfyABIAAoAgQiA0EBdWohASAAKAIAIQAgASACIANBAXEEfyABKAIAIABqKAIABSAACxEEAAs5AQF/IAEgACgCBCIEQQF1aiEBIAAoAgAhACABIAIgAyAEQQFxBH8gASgCACAAaigCAAUgAAsRCAALCQAgASAAEQIACwUAQcM7Cw8AIAEgACgCAGogAjYCAAsNACABIAAoAgBqKAIACxgBAX9BEBAeIgBCADcDCCAAQQA2AgAgAAsYAQF/QRAQHiIAQgA3AwAgAEIANwMIIAALDABBMBAeQQBBMBAqCzcBAX8gASAAKAIEIgNBAXVqIQEgACgCACEAIAEgAiADQQFxBH8gASgCACAAaigCAAUgAAsRHgALBQBBvjsLIQAgACABKAIAIAEgASwAC0EASBtBuzsgAigCABAQNgIACyoBAX9BDBAeIgFBADoABCABIAAoAgA2AgggAEEANgIAIAFB2Cc2AgAgAQsFAEG7OwsFAEG4OwshACAAIAEoAgAgASABLAALQQBIG0GkOyACKAIAEBA2AgAL2AEBBH8jAEEgayIDJAAgASgCACIEQfD///8HSQRAAkACQCAEQQtPBEAgBEEPckEBaiIFEB4hBiADIAVBgICAgHhyNgIQIAMgBjYCCCADIAQ2AgwgBCAGaiEFDAELIAMgBDoAEyADQQhqIgYgBGohBSAERQ0BCyAGIAFBBGogBBArGgsgBUEAOgAAIAMgAjYCACADQRhqIANBCGogAyAAEQMAIAMoAhgQHSADKAIYIgAQBiADKAIAEAYgAywAE0EASARAIAMoAggQIwsgA0EgaiQAIAAPCxACAAsqAQF/QQwQHiIBQQA6AAQgASAAKAIANgIIIABBADYCACABQeAmNgIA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AkEIaiAIIAYQHyACIAcgAC8AABAfQQEhAyACKgIIIgogAioCACILXAR/IAogClsNAyALIAtcBSADC0UNAiACLQAMIAItAARHDQILIABBAmohAEEBIQMgBCEGQQEhBCAGRQ0ACyABLwB6IgBBB3FFBEAgBS0AekEHcUUNAgsgCCAAECAiCiAHIAUvAHoQICILWw0BIAogClsNACALIAtcDQELIAFBFGogBUEUakHoABArGiABQfwAaiAFQfwAahCgAQNAIAEtAAAiAEEEcQ0BIAEgAEEEcjoAACABKAIQIgAEQCABIAARAAALIAFBgICA/gc2ApwBIAEoAuQDIgENAAsLIAJBEGokAAvGAwEEfyMAQaAEayICJAAgACgCBCEBIABBADYCBCABBEAgASABKAIAKAIEEQAACyAAKAIIIQEgAEEANgIIIAEEQCABIAEoAgAoAgQRAAALAkAgACgCACIAKALoAyAAKALsA0YEQCAAKALkAw0BIAAgAkEYaiAAKAL0AxBcIgEpAgA3AgAgACABKAIQNgIQIAAgASkCCDcCCCAAQRRqIAFBFGpB6AAQKxogACABKQKMATcCjAEgACABKQKEATcChAEgACABKQJ8NwJ8IAEoApQBIQQgAUEANgKUASAAKAKUASEDIAAgBDYClAEgAwRAIAMQWwsgAEGYAWogAUGYAWpB0AIQKxogACgC6AMiAwRAIAAgAzYC7AMgAxAjCyAAIAEoAugDNgLoAyAAIAEoAuwDNgLsAyAAIAEoAvADNgLwAyABQQA2AvADIAFCADcC6AMgACABKQL8AzcC/AMgACABKQL0AzcC9AMgACABKAKEBDYChAQgASgClAEhACABQQA2ApQBIAAEQCAAEFsLIAJBoARqJAAPCyACQfAcNgIQIABBBUHYJSACQRBqECwQJAALIAJB5hE2AgAgAEEFQdglIAIQLBAkAAsLAEEMEB4gABCiAQsLAEEMEB5BABCiAQsNACAAKAIALQAIQQFxCwoAIAAoAgAoAhQLGQAgAUH/AXEEQBACAAsgACgCACgCEEEBcQsYACAAKAIAIgAgAC0ACEH+AXEgAXI6AAgLJgAgASAAKAIAIgAoAhRHBEAgACABNgIUIAAgACgCDEEBajYCDAsLkgEBAn8jAEEQayICJAAgACgCACEAIAFDAAAAAGAEQCABIAAqAhhcBEAgACABOAIYIAAgACgCDEEBajYCDAsgAkEQaiQADwsgAkGIFDYCACMAQRBrIgMkACADIAI2AgwCQCAARQRAQbgwQdglIAIQSRoMAQsgAEEAQQVB2CUgAiAAKAIEEQ0AGgsgA0EQaiQAECQACz8AIAFB/wFxRQRAIAIgACgCACIAKAIQIgFBAXFHBEAgACABQX5xIAJyNgIQIAAgACgCDEEBajYCDAsPCxACAAsL4CYjAEGACAuBHk9ubHkgbGVhZiBub2RlcyB3aXRoIGN1c3RvbSBtZWFzdXJlIGZ1bmN0aW9ucyBzaG91bGQgbWFudWFsbHkgbWFyayB0aGVtc2VsdmVzIGFzIGRpcnR5AGlzRGlydHkAbWFya0RpcnR5AGRlc3Ryb3kAc2V0RGlzcGxheQBnZXREaXNwbGF5AHNldEZsZXgALSsgICAwWDB4AC0wWCswWCAwWC0weCsweCAweABzZXRGbGV4R3JvdwBnZXRGbGV4R3JvdwBzZXRPdmVyZmxvdwBnZXRPdmVyZmxvdwBoYXNOZXdMYXlvdXQAY2FsY3VsYXRlTGF5b3V0AGdldENvbXB1dGVkTGF5b3V0AHVuc2lnbmVkIHNob3J0AGdldENoaWxkQ291bnQAdW5zaWduZWQgaW50AHNldEp1c3RpZnlDb250ZW50AGdldEp1c3RpZnlDb250ZW50AGF2YWlsYWJsZUhlaWdodCBpcyBpbmRlZmluaXRlIHNvIGhlaWdodFNpemluZ01vZGUgbXVzdCBiZSBTaXppbmdNb2RlOjpNYXhDb250ZW50AGF2YWlsYWJsZVdpZHRoIGlzIGluZGVmaW5pdGUgc28gd2lkdGhTaXppbmdNb2RlIG11c3QgYmUgU2l6aW5nTW9kZTo6TWF4Q29udGVudABzZXRBbGlnbkNvbnRlbnQAZ2V0QWxpZ25Db250ZW50AGdldFBhcmVudABpbXBsZW1lbnQAc2V0TWF4SGVpZ2h0UGVyY2VudABzZXRIZWlnaHRQZXJjZW50AHNldE1pbkhlaWdodFBlcmNlbnQAc2V0RmxleEJhc2lzUGVyY2VudABzZXRHYXBQZXJjZW50AHNldFBvc2l0aW9uUGVyY2VudABzZXRNYXJnaW5QZXJjZW50AHNldE1heFdpZHRoUGVyY2VudABzZXRXaWR0aFBlcmNlbnQAc2V0TWluV2lkdGhQZXJjZW50AHNldFBhZGRpbmdQZXJjZW50AGhhbmRsZS50eXBlKCkgPT0gU3R5bGVWYWx1ZUhhbmRsZTo6VHlwZTo6UG9pbnQgfHwgaGFuZGxlLnR5cGUoKSA9PSBTdHlsZVZhbHVlSGFuZGxlOjpUeXBlOjpQZXJjZW50AGNyZWF0ZURlZmF1bHQAdW5pdAByaWdodABoZWlnaHQAc2V0TWF4SGVpZ2h0AGdldE1heEhlaWdodABzZXRIZWlnaHQAZ2V0SGVpZ2h0AHNldE1pbkhlaWdodABnZXRNaW5IZWlnaHQAZ2V0Q29tcHV0ZWRIZWlnaHQAZ2V0Q29tcHV0ZWRSaWdodABsZWZ0AGdldENvbXB1dGVkTGVmdAByZXNldABfX2Rlc3RydWN0AGZsb2F0AHVpbnQ2NF90AHVzZVdlYkRlZmF1bHRzAHNldFVzZVdlYkRlZmF1bHRzAHNldEFsaWduSXRlbXMAZ2V0QWxpZ25JdGVtcwBzZXRGbGV4QmFzaXMAZ2V0RmxleEJhc2lzAENhbm5vdCBnZXQgbGF5b3V0IHByb3BlcnRpZXMgb2YgbXVsdGktZWRnZSBzaG9ydGhhbmRzAHNldFBvaW50U2NhbGVGYWN0b3IATWVhc3VyZUNhbGxiYWNrV3JhcHBlcgBEaXJ0aWVkQ2FsbGJhY2tXcmFwcGVyAENhbm5vdCByZXNldCBhIG5vZGUgc3RpbGwgYXR0YWNoZWQgdG8gYSBvd25lcgBzZXRCb3JkZXIAZ2V0Qm9yZGVyAGdldENvbXB1dGVkQm9yZGVyAGdldE51bWJlcgBoYW5kbGUudHlwZSgpID09IFN0eWxlVmFsdWVIYW5kbGU6OlR5cGU6Ok51bWJlcgB1bnNpZ25lZCBjaGFyAHRvcABnZXRDb21wdXRlZFRvcABzZXRGbGV4V3JhcABnZXRGbGV4V3JhcABzZXRHYXAAZ2V0R2FwACVwAHNldEhlaWdodEF1dG8Ac2V0RmxleEJhc2lzQXV0bwBzZXRQb3NpdGlvbkF1dG8Ac2V0TWFyZ2luQXV0bwBzZXRXaWR0aEF1dG8AU2NhbGUgZmFjdG9yIHNob3VsZCBub3QgYmUgbGVzcyB0aGFuIHplcm8Ac2V0QXNwZWN0UmF0aW8AZ2V0QXNwZWN0UmF0aW8Ac2V0UG9zaXRpb24AZ2V0UG9zaXRpb24Abm90aWZ5T25EZXN0cnVjdGlvbgBzZXRGbGV4RGlyZWN0aW9uAGdldEZsZXhEaXJlY3Rpb24Ac2V0RGlyZWN0aW9uAGdldERpcmVjdGlvbgBzZXRNYXJnaW4AZ2V0TWFyZ2luAGdldENvbXB1dGVkTWFyZ2luAG1hcmtMYXlvdXRTZWVuAG5hbgBib3R0b20AZ2V0Q29tcHV0ZWRCb3R0b20AYm9vbABlbXNjcmlwdGVuOjp2YWwAc2V0RmxleFNocmluawBnZXRGbGV4U2hyaW5rAHNldEFsd2F5c0Zvcm1zQ29udGFpbmluZ0Jsb2NrAE1lYXN1cmVDYWxsYmFjawBEaXJ0aWVkQ2FsbGJhY2sAZ2V0TGVuZ3RoAHdpZHRoAHNldE1heFdpZHRoAGdldE1heFdpZHRoAHNldFdpZHRoAGdldFdpZHRoAHNldE1pbldpZHRoAGdldE1pbldpZHRoAGdldENvbXB1dGVkV2lkdGgAcHVzaAAvaG9tZS9ydW5uZXIvd29yay95b2dhL3lvZ2EvamF2YXNjcmlwdC8uLi95b2dhL3N0eWxlL1NtYWxsVmFsdWVCdWZmZXIuaAAvaG9tZS9ydW5uZXIvd29yay95b2dhL3lvZ2EvamF2YXNjcmlwdC8uLi95b2dhL3N0eWxlL1N0eWxlVmFsdWVQb29sLmgAdW5zaWduZWQgbG9uZwBzZXRCb3hTaXppbmcAZ2V0Qm94U2l6aW5nAHN0ZDo6d3N0cmluZwBzdGQ6OnN0cmluZwBzdGQ6OnUxNnN0cmluZwBzdGQ6OnUzMnN0cmluZwBzZXRQYWRkaW5nAGdldFBhZGRpbmcAZ2V0Q29tcHV0ZWRQYWRkaW5nAFRyaWVkIHRvIGNvbnN0cnVjdCBZR05vZGUgd2l0aCBudWxsIGNvbmZpZwBBdHRlbXB0aW5nIHRvIGNvbnN0cnVjdCBOb2RlIHdpdGggbnVsbCBjb25maWcAY3JlYXRlV2l0aENvbmZpZwBpbmYAc2V0QWxpZ25TZWxmAGdldEFsaWduU2VsZgBTaXplAHZhbHVlAFZhbHVlAGNyZWF0ZQBtZWFzdXJlAHNldFBvc2l0aW9uVHlwZQBnZXRQb3NpdGlvblR5cGUAaXNSZWZlcmVuY2VCYXNlbGluZQBzZXRJc1JlZmVyZW5jZUJhc2VsaW5lAGNvcHlTdHlsZQBkb3VibGUATm9kZQBleHRlbmQAaW5zZXJ0Q2hpbGQAZ2V0Q2hpbGQAcmVtb3ZlQ2hpbGQAdm9pZABzZXRFeHBlcmltZW50YWxGZWF0dXJlRW5hYmxlZABpc0V4cGVyaW1lbnRhbEZlYXR1cmVFbmFibGVkAGRpcnRpZWQAQ2Fubm90IHJlc2V0IGEgbm9kZSB3aGljaCBzdGlsbCBoYXMgY2hpbGRyZW4gYXR0YWNoZWQAdW5zZXRNZWFzdXJlRnVuYwB1bnNldERpcnRpZWRGdW5jAHNldEVycmF0YQBnZXRFcnJhdGEATWVhc3VyZSBmdW5jdGlvbiByZXR1cm5lZCBhbiBpbnZhbGlkIGRpbWVuc2lvbiB0byBZb2dhOiBbd2lkdGg9JWYsIGhlaWdodD0lZl0ARXhwZWN0IGN1c3RvbSBiYXNlbGluZSBmdW5jdGlvbiB0byBub3QgcmV0dXJuIE5hTgBOQU4ASU5GAGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHNob3J0PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1bnNpZ25lZCBzaG9ydD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1bnNpZ25lZCBpbnQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGZsb2F0PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50OF90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxpbnQ4X3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVpbnQxNl90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxpbnQxNl90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50MzJfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50MzJfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8Y2hhcj4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgY2hhcj4Ac3RkOjpiYXNpY19zdHJpbmc8dW5zaWduZWQgY2hhcj4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8c2lnbmVkIGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGxvbmc+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIGxvbmc+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGRvdWJsZT4AQ2hpbGQgYWxyZWFkeSBoYXMgYSBvd25lciwgaXQgbXVzdCBiZSByZW1vdmVkIGZpcnN0LgBDYW5ub3Qgc2V0IG1lYXN1cmUgZnVuY3Rpb246IE5vZGVzIHdpdGggbWVhc3VyZSBmdW5jdGlvbnMgY2Fubm90IGhhdmUgY2hpbGRyZW4uAENhbm5vdCBhZGQgY2hpbGQ6IE5vZGVzIHdpdGggbWVhc3VyZSBmdW5jdGlvbnMgY2Fubm90IGhhdmUgY2hpbGRyZW4uAChudWxsKQBpbmRleCA8IDQwOTYgJiYgIlNtYWxsVmFsdWVCdWZmZXIgY2FuIG9ubHkgaG9sZCB1cCB0byA0MDk2IGNodW5rcyIAJXMKAAEAAAADAAAAAAAAAAIAAAADAAAAAQAAAAIAAAAAAAAAAQAAAAEAQYwmCwdpaQB2AHZpAEGgJgs3ox0AAKEdAADhHQAA2x0AAOEdAADbHQAAaWlpZmlmaQDUHQAApB0AAHZpaQClHQAA6B0AAGlpaQBB4CYLCcQAAADFAAAAxgBB9CYLDsQAAADHAAAAyAAAANQdAEGQJws+ox0AAOEdAADbHQAA4R0AANsdAADoHQAA4x0AAOgdAABpaWlpAAAAANQdAAC5HQAA1B0AALsdAAC8HQAA6B0AQdgnCwnJAAAAygAAAMsAQewnCxbJAAAAzAAAAMgAAAC/HQAA1B0AAL8dAEGQKAuiA9QdAAC/HQAA2x0AANUdAAB2aWlpaQAAANQdAAC/HQAA4R0AAHZpaWYAAAAA1B0AAL8dAADbHQAAdmlpaQAAAADUHQAAvx0AANUdAADVHQAAwB0AANsdAADbHQAAwB0AANUdAADAHQAAaQBkaWkAdmlpZAAAxB0AAMQdAAC/HQAA1B0AAMQdAADUHQAAxB0AAMMdAADUHQAAxB0AANsdAADUHQAAxB0AANsdAADiHQAAdmlpaWQAAADUHQAAxB0AAOIdAADbHQAAxR0AAMIdAADFHQAA2x0AAMIdAADFHQAA4h0AAMUdAADiHQAAxR0AANsdAABkaWlpAAAAAOEdAADEHQAA2x0AAGZpaWkAAAAA1B0AAMQdAADEHQAA3B0AANQdAADEHQAAxB0AANwdAADFHQAAxB0AAMQdAADEHQAAxB0AANwdAADUHQAAxB0AANUdAADVHQAAxB0AANQdAADEHQAAoR0AANQdAADEHQAAuR0AANUdAADFHQAAAAAAANQdAADEHQAA4h0AAOIdAADbHQAAdmlpZGRpAADBHQAAxR0AQcArC0EZAAoAGRkZAAAAAAUAAAAAAAAJAAAAAAsAAAAAAAAAABkAEQoZGRkDCgcAAQAJCxgAAAkGCwAACwAGGQAAABkZGQBBkSwLIQ4AAAAAAAAAABkACg0ZGRkADQAAAgAJDgAAAAkADgAADgBByywLAQwAQdcsCxUTAAAAABMAAAAACQwAAAAAAAwAAAwAQYUtCwEQAEGRLQsVDwAAAAQPAAAAAAkQAAAAAAAQAAAQAEG/LQsBEgBByy0LHhEAAAAAEQAAAAAJEgAAAAAAEgAAEgAAGgAAABoaGgBBgi4LDhoAAAAaGhoAAAAAAAAJAEGzLgsBFABBvy4LFRcAAAAAFwAAAAAJFAAAAAAAFAAAFABB7S4LARYAQfkuCycVAAAAABUAAAAACRYAAAAAABYAABYAADAxMjM0NTY3ODlBQkNERUYAQcQvCwHSAEHsLwsI//////////8AQbAwCwkQIgEAAAAAAAUAQcQwCwHNAEHcMAsKzgAAAM8AAAD8HQBB9DALAQIAQYQxCwj//////////wBByDELAQUAQdQxCwHQAEHsMQsOzgAAANEAAAAIHgAAAAQAQYQyCwEBAEGUMgsF/////woAQdgyCwHT";
    if (!ua(H)) {
      var va = H;
      H = h2.locateFile ? h2.locateFile(va, q) : q + va;
    }
    function wa() {
      var a = H;
      try {
        if (a == H && w)
          return new Uint8Array(w);
        if (ua(a))
          try {
            var b = xa(a.slice(37)), c = new Uint8Array(b.length);
            for (a = 0;a < b.length; ++a)
              c[a] = b.charCodeAt(a);
            var d = c;
          } catch (f) {
            throw Error("Converting base64 string to bytes failed.");
          }
        else
          d = void 0;
        var e = d;
        if (e)
          return e;
        throw "both async and sync fetching of the wasm failed";
      } catch (f) {
        x(f);
      }
    }
    function ya() {
      return w || typeof fetch != "function" ? Promise.resolve().then(function() {
        return wa();
      }) : fetch(H, { credentials: "same-origin" }).then(function(a) {
        if (!a.ok)
          throw "failed to load wasm binary file at '" + H + "'";
        return a.arrayBuffer();
      }).catch(function() {
        return wa();
      });
    }
    function za(a) {
      for (;0 < a.length; )
        a.shift()(h2);
    }
    function Aa(a) {
      if (a === void 0)
        return "_unknown";
      a = a.replace(/[^a-zA-Z0-9_]/g, "$");
      var b = a.charCodeAt(0);
      return 48 <= b && 57 >= b ? "_" + a : a;
    }
    function Ba(a, b) {
      return a = Aa(a), function() {
        return b.apply(this, arguments);
      };
    }
    var J = [{}, { value: void 0 }, { value: null }, { value: !0 }, { value: !1 }], Ca = [];
    function Da(a) {
      var b = Error, c = Ba(a, function(d) {
        this.name = a, this.message = d, d = Error(d).stack, d !== void 0 && (this.stack = this.toString() + `
` + d.replace(/^Error(:[^\n]*)?\n/, ""));
      });
      return c.prototype = Object.create(b.prototype), c.prototype.constructor = c, c.prototype.toString = function() {
        return this.message === void 0 ? this.name : this.name + ": " + this.message;
      }, c;
    }
    var K = void 0;
    function L(a) {
      throw new K(a);
    }
    var M = (a) => (a || L("Cannot use deleted val. handle = " + a), J[a].value), Ea = (a) => {
      switch (a) {
        case void 0:
          return 1;
        case null:
          return 2;
        case !0:
          return 3;
        case !1:
          return 4;
        default:
          var b = Ca.length ? Ca.pop() : J.length;
          return J[b] = { ga: 1, value: a }, b;
      }
    }, Fa = void 0, Ga = void 0;
    function N(a) {
      for (var b = "";A[a]; )
        b += Ga[A[a++]];
      return b;
    }
    var O = [];
    function Ha() {
      for (;O.length; ) {
        var a = O.pop();
        a.M.$ = !1, a.delete();
      }
    }
    var P = void 0, Q = {};
    function Ia(a, b) {
      for (b === void 0 && L("ptr should not be undefined");a.R; )
        b = a.ba(b), a = a.R;
      return b;
    }
    var R = {};
    function Ja(a) {
      a = Ka(a);
      var b = N(a);
      return S(a), b;
    }
    function La(a, b) {
      var c = R[a];
      return c === void 0 && L(b + " has unknown type " + Ja(a)), c;
    }
    function Ma() {}
    var Na = !1;
    function Oa(a) {
      --a.count.value, a.count.value === 0 && (a.T ? a.U.W(a.T) : a.P.N.W(a.O));
    }
    function Pa(a, b, c) {
      if (b === c)
        return a;
      if (c.R === void 0)
        return null;
      return a = Pa(a, b, c.R), a === null ? null : c.na(a);
    }
    var Qa = {};
    function Ra(a, b) {
      return b = Ia(a, b), Q[b];
    }
    var Sa = void 0;
    function Ta(a) {
      throw new Sa(a);
    }
    function Ua(a, b) {
      return b.P && b.O || Ta("makeClassHandle requires ptr and ptrType"), !!b.U !== !!b.T && Ta("Both smartPtrType and smartPtr must be specified"), b.count = { value: 1 }, T(Object.create(a, { M: { value: b } }));
    }
    function T(a) {
      if (typeof FinalizationRegistry > "u")
        return T = (b) => b, a;
      return Na = new FinalizationRegistry((b) => {
        Oa(b.M);
      }), T = (b) => {
        var c = b.M;
        return c.T && Na.register(b, { M: c }, b), b;
      }, Ma = (b) => {
        Na.unregister(b);
      }, T(a);
    }
    var Va = {};
    function Wa(a) {
      for (;a.length; ) {
        var b = a.pop();
        a.pop()(b);
      }
    }
    function Xa(a) {
      return this.fromWireType(D[a >> 2]);
    }
    var U = {}, Ya = {};
    function V(a, b, c) {
      function d(k) {
        k = c(k), k.length !== a.length && Ta("Mismatched type converter count");
        for (var m = 0;m < a.length; ++m)
          W(a[m], k[m]);
      }
      a.forEach(function(k) {
        Ya[k] = b;
      });
      var e = Array(b.length), f = [], g = 0;
      b.forEach((k, m) => {
        R.hasOwnProperty(k) ? e[m] = R[k] : (f.push(k), U.hasOwnProperty(k) || (U[k] = []), U[k].push(() => {
          e[m] = R[k], ++g, g === f.length && d(e);
        }));
      }), f.length === 0 && d(e);
    }
    function Za(a) {
      switch (a) {
        case 1:
          return 0;
        case 2:
          return 1;
        case 4:
          return 2;
        case 8:
          return 3;
        default:
          throw TypeError("Unknown type size: " + a);
      }
    }
    function W(a, b, c = {}) {
      if (!("argPackAdvance" in b))
        throw TypeError("registerType registeredInstance requires argPackAdvance");
      var d = b.name;
      if (a || L('type "' + d + '" must have a positive integer typeid pointer'), R.hasOwnProperty(a)) {
        if (c.ua)
          return;
        L("Cannot register type '" + d + "' twice");
      }
      R[a] = b, delete Ya[a], U.hasOwnProperty(a) && (b = U[a], delete U[a], b.forEach((e) => e()));
    }
    function $a(a) {
      L(a.M.P.N.name + " instance already deleted");
    }
    function X() {}
    function ab(a, b, c) {
      if (a[b].S === void 0) {
        var d = a[b];
        a[b] = function() {
          return a[b].S.hasOwnProperty(arguments.length) || L("Function '" + c + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + a[b].S + ")!"), a[b].S[arguments.length].apply(this, arguments);
        }, a[b].S = [], a[b].S[d.Z] = d;
      }
    }
    function bb(a, b) {
      h2.hasOwnProperty(a) ? (L("Cannot register public name '" + a + "' twice"), ab(h2, a, a), h2.hasOwnProperty(void 0) && L("Cannot register multiple overloads of a function with the same number of arguments (undefined)!"), h2[a].S[void 0] = b) : h2[a] = b;
    }
    function cb(a, b, c, d, e, f, g, k) {
      this.name = a, this.constructor = b, this.X = c, this.W = d, this.R = e, this.pa = f, this.ba = g, this.na = k, this.ja = [];
    }
    function db(a, b, c) {
      for (;b !== c; )
        b.ba || L("Expected null or instance of " + c.name + ", got an instance of " + b.name), a = b.ba(a), b = b.R;
      return a;
    }
    function eb(a, b) {
      if (b === null)
        return this.ea && L("null is not a valid " + this.name), 0;
      return b.M || L('Cannot pass "' + fb(b) + '" as a ' + this.name), b.M.O || L("Cannot pass deleted object as a pointer of type " + this.name), db(b.M.O, b.M.P.N, this.N);
    }
    function gb(a, b) {
      if (b === null) {
        if (this.ea && L("null is not a valid " + this.name), this.da) {
          var c = this.fa();
          return a !== null && a.push(this.W, c), c;
        }
        return 0;
      }
      if (b.M || L('Cannot pass "' + fb(b) + '" as a ' + this.name), b.M.O || L("Cannot pass deleted object as a pointer of type " + this.name), !this.ca && b.M.P.ca && L("Cannot convert argument of type " + (b.M.U ? b.M.U.name : b.M.P.name) + " to parameter type " + this.name), c = db(b.M.O, b.M.P.N, this.N), this.da)
        switch (b.M.T === void 0 && L("Passing raw pointer to smart pointer is illegal"), this.Ba) {
          case 0:
            b.M.U === this ? c = b.M.T : L("Cannot convert argument of type " + (b.M.U ? b.M.U.name : b.M.P.name) + " to parameter type " + this.name);
            break;
          case 1:
            c = b.M.T;
            break;
          case 2:
            if (b.M.U === this)
              c = b.M.T;
            else {
              var d = b.clone();
              c = this.xa(c, Ea(function() {
                d.delete();
              })), a !== null && a.push(this.W, c);
            }
            break;
          default:
            L("Unsupporting sharing policy");
        }
      return c;
    }
    function hb(a, b) {
      if (b === null)
        return this.ea && L("null is not a valid " + this.name), 0;
      return b.M || L('Cannot pass "' + fb(b) + '" as a ' + this.name), b.M.O || L("Cannot pass deleted object as a pointer of type " + this.name), b.M.P.ca && L("Cannot convert argument of type " + b.M.P.name + " to parameter type " + this.name), db(b.M.O, b.M.P.N, this.N);
    }
    function Y(a, b, c, d) {
      this.name = a, this.N = b, this.ea = c, this.ca = d, this.da = !1, this.W = this.xa = this.fa = this.ka = this.Ba = this.wa = void 0, b.R !== void 0 ? this.toWireType = gb : (this.toWireType = d ? eb : hb, this.V = null);
    }
    function ib(a, b) {
      h2.hasOwnProperty(a) || Ta("Replacing nonexistant public symbol"), h2[a] = b, h2[a].Z = void 0;
    }
    function jb(a, b) {
      var c = [];
      return function() {
        if (c.length = 0, Object.assign(c, arguments), a.includes("j")) {
          var d = h2["dynCall_" + a];
          d = c && c.length ? d.apply(null, [b].concat(c)) : d.call(null, b);
        } else
          d = oa.get(b).apply(null, c);
        return d;
      };
    }
    function Z(a, b) {
      a = N(a);
      var c = a.includes("j") ? jb(a, b) : oa.get(b);
      return typeof c != "function" && L("unknown function pointer with signature " + a + ": " + b), c;
    }
    var mb = void 0;
    function nb(a, b) {
      function c(f) {
        e[f] || R[f] || (Ya[f] ? Ya[f].forEach(c) : (d.push(f), e[f] = !0));
      }
      var d = [], e = {};
      throw b.forEach(c), new mb(a + ": " + d.map(Ja).join([", "]));
    }
    function ob(a, b, c, d, e) {
      var f = b.length;
      2 > f && L("argTypes array size mismatch! Must at least get return value and 'this' types!");
      var g = b[1] !== null && c !== null, k = !1;
      for (c = 1;c < b.length; ++c)
        if (b[c] !== null && b[c].V === void 0) {
          k = !0;
          break;
        }
      var m = b[0].name !== "void", l = f - 2, n = Array(l), p = [], r = [];
      return function() {
        if (arguments.length !== l && L("function " + a + " called with " + arguments.length + " arguments, expected " + l + " args!"), r.length = 0, p.length = g ? 2 : 1, p[0] = e, g) {
          var u = b[1].toWireType(r, this);
          p[1] = u;
        }
        for (var t = 0;t < l; ++t)
          n[t] = b[t + 2].toWireType(r, arguments[t]), p.push(n[t]);
        if (t = d.apply(null, p), k)
          Wa(r);
        else
          for (var y = g ? 1 : 2;y < b.length; y++) {
            var B = y === 1 ? u : n[y - 2];
            b[y].V !== null && b[y].V(B);
          }
        return u = m ? b[0].fromWireType(t) : void 0, u;
      };
    }
    function pb(a, b) {
      for (var c = [], d = 0;d < a; d++)
        c.push(E[b + 4 * d >> 2]);
      return c;
    }
    function qb(a) {
      4 < a && --J[a].ga === 0 && (J[a] = void 0, Ca.push(a));
    }
    function fb(a) {
      if (a === null)
        return "null";
      var b = typeof a;
      return b === "object" || b === "array" || b === "function" ? a.toString() : "" + a;
    }
    function rb(a, b) {
      switch (b) {
        case 2:
          return function(c) {
            return this.fromWireType(la[c >> 2]);
          };
        case 3:
          return function(c) {
            return this.fromWireType(ma[c >> 3]);
          };
        default:
          throw TypeError("Unknown float type: " + a);
      }
    }
    function sb(a, b, c) {
      switch (b) {
        case 0:
          return c ? function(d) {
            return ja[d];
          } : function(d) {
            return A[d];
          };
        case 1:
          return c ? function(d) {
            return C[d >> 1];
          } : function(d) {
            return ka[d >> 1];
          };
        case 2:
          return c ? function(d) {
            return D[d >> 2];
          } : function(d) {
            return E[d >> 2];
          };
        default:
          throw TypeError("Unknown integer type: " + a);
      }
    }
    function tb(a, b) {
      for (var c = "", d = 0;!(d >= b / 2); ++d) {
        var e = C[a + 2 * d >> 1];
        if (e == 0)
          break;
        c += String.fromCharCode(e);
      }
      return c;
    }
    function ub(a, b, c) {
      if (c === void 0 && (c = 2147483647), 2 > c)
        return 0;
      c -= 2;
      var d = b;
      c = c < 2 * a.length ? c / 2 : a.length;
      for (var e = 0;e < c; ++e)
        C[b >> 1] = a.charCodeAt(e), b += 2;
      return C[b >> 1] = 0, b - d;
    }
    function vb(a) {
      return 2 * a.length;
    }
    function wb(a, b) {
      for (var c = 0, d = "";!(c >= b / 4); ) {
        var e = D[a + 4 * c >> 2];
        if (e == 0)
          break;
        ++c, 65536 <= e ? (e -= 65536, d += String.fromCharCode(55296 | e >> 10, 56320 | e & 1023)) : d += String.fromCharCode(e);
      }
      return d;
    }
    function xb(a, b, c) {
      if (c === void 0 && (c = 2147483647), 4 > c)
        return 0;
      var d = b;
      c = d + c - 4;
      for (var e = 0;e < a.length; ++e) {
        var f = a.charCodeAt(e);
        if (55296 <= f && 57343 >= f) {
          var g = a.charCodeAt(++e);
          f = 65536 + ((f & 1023) << 10) | g & 1023;
        }
        if (D[b >> 2] = f, b += 4, b + 4 > c)
          break;
      }
      return D[b >> 2] = 0, b - d;
    }
    function yb(a) {
      for (var b = 0, c = 0;c < a.length; ++c) {
        var d = a.charCodeAt(c);
        55296 <= d && 57343 >= d && ++c, b += 4;
      }
      return b;
    }
    var zb = {};
    function Ab(a) {
      var b = zb[a];
      return b === void 0 ? N(a) : b;
    }
    var Bb = [];
    function Cb(a) {
      var b = Bb.length;
      return Bb.push(a), b;
    }
    function Db(a, b) {
      for (var c = Array(a), d = 0;d < a; ++d)
        c[d] = La(E[b + 4 * d >> 2], "parameter " + d);
      return c;
    }
    var Eb = [], Fb = [null, [], []];
    K = h2.BindingError = Da("BindingError"), h2.count_emval_handles = function() {
      for (var a = 0, b = 5;b < J.length; ++b)
        J[b] !== void 0 && ++a;
      return a;
    }, h2.get_first_emval = function() {
      for (var a = 5;a < J.length; ++a)
        if (J[a] !== void 0)
          return J[a];
      return null;
    }, Fa = h2.PureVirtualError = Da("PureVirtualError");
    for (var Gb = Array(256), Hb = 0;256 > Hb; ++Hb)
      Gb[Hb] = String.fromCharCode(Hb);
    Ga = Gb, h2.getInheritedInstanceCount = function() {
      return Object.keys(Q).length;
    }, h2.getLiveInheritedInstances = function() {
      var a = [], b;
      for (b in Q)
        Q.hasOwnProperty(b) && a.push(Q[b]);
      return a;
    }, h2.flushPendingDeletes = Ha, h2.setDelayFunction = function(a) {
      P = a, O.length && P && P(Ha);
    }, Sa = h2.InternalError = Da("InternalError"), X.prototype.isAliasOf = function(a) {
      if (!(this instanceof X && a instanceof X))
        return !1;
      var b = this.M.P.N, c = this.M.O, d = a.M.P.N;
      for (a = a.M.O;b.R; )
        c = b.ba(c), b = b.R;
      for (;d.R; )
        a = d.ba(a), d = d.R;
      return b === d && c === a;
    }, X.prototype.clone = function() {
      if (this.M.O || $a(this), this.M.aa)
        return this.M.count.value += 1, this;
      var a = T, b = Object, c = b.create, d = Object.getPrototypeOf(this), e = this.M;
      return a = a(c.call(b, d, { M: { value: { count: e.count, $: e.$, aa: e.aa, O: e.O, P: e.P, T: e.T, U: e.U } } })), a.M.count.value += 1, a.M.$ = !1, a;
    }, X.prototype.delete = function() {
      this.M.O || $a(this), this.M.$ && !this.M.aa && L("Object already scheduled for deletion"), Ma(this), Oa(this.M), this.M.aa || (this.M.T = void 0, this.M.O = void 0);
    }, X.prototype.isDeleted = function() {
      return !this.M.O;
    }, X.prototype.deleteLater = function() {
      return this.M.O || $a(this), this.M.$ && !this.M.aa && L("Object already scheduled for deletion"), O.push(this), O.length === 1 && P && P(Ha), this.M.$ = !0, this;
    }, Y.prototype.qa = function(a) {
      return this.ka && (a = this.ka(a)), a;
    }, Y.prototype.ha = function(a) {
      this.W && this.W(a);
    }, Y.prototype.argPackAdvance = 8, Y.prototype.readValueFromPointer = Xa, Y.prototype.deleteObject = function(a) {
      if (a !== null)
        a.delete();
    }, Y.prototype.fromWireType = function(a) {
      function b() {
        return this.da ? Ua(this.N.X, { P: this.wa, O: c, U: this, T: a }) : Ua(this.N.X, { P: this, O: a });
      }
      var c = this.qa(a);
      if (!c)
        return this.ha(a), null;
      var d = Ra(this.N, c);
      if (d !== void 0) {
        if (d.M.count.value === 0)
          return d.M.O = c, d.M.T = a, d.clone();
        return d = d.clone(), this.ha(a), d;
      }
      if (d = this.N.pa(c), d = Qa[d], !d)
        return b.call(this);
      d = this.ca ? d.la : d.pointerType;
      var e = Pa(c, this.N, d.N);
      return e === null ? b.call(this) : this.da ? Ua(d.N.X, { P: d, O: e, U: this, T: a }) : Ua(d.N.X, { P: d, O: e });
    }, mb = h2.UnboundTypeError = Da("UnboundTypeError");
    var xa = typeof atob == "function" ? atob : function(a) {
      var b = "", c = 0;
      a = a.replace(/[^A-Za-z0-9\+\/=]/g, "");
      do {
        var d = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(a.charAt(c++)), e = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(a.charAt(c++)), f = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(a.charAt(c++)), g = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(a.charAt(c++));
        d = d << 2 | e >> 4, e = (e & 15) << 4 | f >> 2;
        var k = (f & 3) << 6 | g;
        b += String.fromCharCode(d), f !== 64 && (b += String.fromCharCode(e)), g !== 64 && (b += String.fromCharCode(k));
      } while (c < a.length);
      return b;
    }, Jb = {
      l: function(a, b, c, d) {
        x("Assertion failed: " + (a ? z(A, a) : "") + ", at: " + [b ? b ? z(A, b) : "" : "unknown filename", c, d ? d ? z(A, d) : "" : "unknown function"]);
      },
      q: function(a, b, c) {
        a = N(a), b = La(b, "wrapper"), c = M(c);
        var d = [].slice, e = b.N, f = e.X, g = e.R.X, k = e.R.constructor;
        a = Ba(a, function() {
          e.R.ja.forEach(function(l) {
            if (this[l] === g[l])
              throw new Fa("Pure virtual function " + l + " must be implemented in JavaScript");
          }.bind(this)), Object.defineProperty(this, "__parent", { value: f }), this.__construct.apply(this, d.call(arguments));
        }), f.__construct = function() {
          this === f && L("Pass correct 'this' to __construct");
          var l = k.implement.apply(void 0, [this].concat(d.call(arguments)));
          Ma(l);
          var n = l.M;
          l.notifyOnDestruction(), n.aa = !0, Object.defineProperties(this, { M: { value: n } }), T(this), l = n.O, l = Ia(e, l), Q.hasOwnProperty(l) ? L("Tried to register registered instance: " + l) : Q[l] = this;
        }, f.__destruct = function() {
          this === f && L("Pass correct 'this' to __destruct"), Ma(this);
          var l = this.M.O;
          l = Ia(e, l), Q.hasOwnProperty(l) ? delete Q[l] : L("Tried to unregister unregistered instance: " + l);
        }, a.prototype = Object.create(f);
        for (var m in c)
          a.prototype[m] = c[m];
        return Ea(a);
      },
      j: function(a) {
        var b = Va[a];
        delete Va[a];
        var { fa: c, W: d, ia: e } = b, f = e.map((g) => g.ta).concat(e.map((g) => g.za));
        V([a], f, (g) => {
          var k = {};
          return e.forEach((m, l) => {
            var n = g[l], { ra: p, sa: r } = m, u = g[l + e.length], { ya: t, Aa: y } = m;
            k[m.oa] = { read: (B) => n.fromWireType(p(r, B)), write: (B, ba) => {
              var I = [];
              t(y, B, u.toWireType(I, ba)), Wa(I);
            } };
          }), [{ name: b.name, fromWireType: function(m) {
            var l = {}, n;
            for (n in k)
              l[n] = k[n].read(m);
            return d(m), l;
          }, toWireType: function(m, l) {
            for (var n in k)
              if (!(n in l))
                throw TypeError('Missing field:  "' + n + '"');
            var p = c();
            for (n in k)
              k[n].write(p, l[n]);
            return m !== null && m.push(d, p), p;
          }, argPackAdvance: 8, readValueFromPointer: Xa, V: d }];
        });
      },
      v: function() {},
      B: function(a, b, c, d, e) {
        var f = Za(c);
        b = N(b), W(a, {
          name: b,
          fromWireType: function(g) {
            return !!g;
          },
          toWireType: function(g, k) {
            return k ? d : e;
          },
          argPackAdvance: 8,
          readValueFromPointer: function(g) {
            if (c === 1)
              var k = ja;
            else if (c === 2)
              k = C;
            else if (c === 4)
              k = D;
            else
              throw TypeError("Unknown boolean type size: " + b);
            return this.fromWireType(k[g >> f]);
          },
          V: null
        });
      },
      f: function(a, b, c, d, e, f, g, k, m, l, n, p, r) {
        n = N(n), f = Z(e, f), k && (k = Z(g, k)), l && (l = Z(m, l)), r = Z(p, r);
        var u = Aa(n);
        bb(u, function() {
          nb("Cannot construct " + n + " due to unbound types", [d]);
        }), V([a, b, c], d ? [d] : [], function(t) {
          if (t = t[0], d)
            var y = t.N, B = y.X;
          else
            B = X.prototype;
          t = Ba(u, function() {
            if (Object.getPrototypeOf(this) !== ba)
              throw new K("Use 'new' to construct " + n);
            if (I.Y === void 0)
              throw new K(n + " has no accessible constructor");
            var kb = I.Y[arguments.length];
            if (kb === void 0)
              throw new K("Tried to invoke ctor of " + n + " with invalid number of parameters (" + arguments.length + ") - expected (" + Object.keys(I.Y).toString() + ") parameters instead!");
            return kb.apply(this, arguments);
          });
          var ba = Object.create(B, { constructor: { value: t } });
          t.prototype = ba;
          var I = new cb(n, t, ba, r, y, f, k, l);
          y = new Y(n, I, !0, !1), B = new Y(n + "*", I, !1, !1);
          var lb = new Y(n + " const*", I, !1, !0);
          return Qa[a] = {
            pointerType: B,
            la: lb
          }, ib(u, t), [y, B, lb];
        });
      },
      d: function(a, b, c, d, e, f, g) {
        var k = pb(c, d);
        b = N(b), f = Z(e, f), V([], [a], function(m) {
          function l() {
            nb("Cannot call " + n + " due to unbound types", k);
          }
          m = m[0];
          var n = m.name + "." + b;
          b.startsWith("@@") && (b = Symbol[b.substring(2)]);
          var p = m.N.constructor;
          return p[b] === void 0 ? (l.Z = c - 1, p[b] = l) : (ab(p, b, n), p[b].S[c - 1] = l), V([], k, function(r) {
            return r = ob(n, [r[0], null].concat(r.slice(1)), null, f, g), p[b].S === void 0 ? (r.Z = c - 1, p[b] = r) : p[b].S[c - 1] = r, [];
          }), [];
        });
      },
      p: function(a, b, c, d, e, f) {
        0 < b || x();
        var g = pb(b, c);
        e = Z(d, e), V([], [a], function(k) {
          k = k[0];
          var m = "constructor " + k.name;
          if (k.N.Y === void 0 && (k.N.Y = []), k.N.Y[b - 1] !== void 0)
            throw new K("Cannot register multiple constructors with identical number of parameters (" + (b - 1) + ") for class '" + k.name + "'! Overload resolution is currently only performed using the parameter count, not actual type info!");
          return k.N.Y[b - 1] = () => {
            nb("Cannot construct " + k.name + " due to unbound types", g);
          }, V([], g, function(l) {
            return l.splice(1, 0, null), k.N.Y[b - 1] = ob(m, l, null, e, f), [];
          }), [];
        });
      },
      a: function(a, b, c, d, e, f, g, k) {
        var m = pb(c, d);
        b = N(b), f = Z(e, f), V([], [a], function(l) {
          function n() {
            nb("Cannot call " + p + " due to unbound types", m);
          }
          l = l[0];
          var p = l.name + "." + b;
          b.startsWith("@@") && (b = Symbol[b.substring(2)]), k && l.N.ja.push(b);
          var r = l.N.X, u = r[b];
          return u === void 0 || u.S === void 0 && u.className !== l.name && u.Z === c - 2 ? (n.Z = c - 2, n.className = l.name, r[b] = n) : (ab(r, b, p), r[b].S[c - 2] = n), V([], m, function(t) {
            return t = ob(p, t, l, f, g), r[b].S === void 0 ? (t.Z = c - 2, r[b] = t) : r[b].S[c - 2] = t, [];
          }), [];
        });
      },
      A: function(a, b) {
        b = N(b), W(a, { name: b, fromWireType: function(c) {
          var d = M(c);
          return qb(c), d;
        }, toWireType: function(c, d) {
          return Ea(d);
        }, argPackAdvance: 8, readValueFromPointer: Xa, V: null });
      },
      n: function(a, b, c) {
        c = Za(c), b = N(b), W(a, { name: b, fromWireType: function(d) {
          return d;
        }, toWireType: function(d, e) {
          return e;
        }, argPackAdvance: 8, readValueFromPointer: rb(b, c), V: null });
      },
      e: function(a, b, c, d, e) {
        b = N(b), e === -1 && (e = 4294967295), e = Za(c);
        var f = (k) => k;
        if (d === 0) {
          var g = 32 - 8 * c;
          f = (k) => k << g >>> g;
        }
        c = b.includes("unsigned") ? function(k, m) {
          return m >>> 0;
        } : function(k, m) {
          return m;
        }, W(a, { name: b, fromWireType: f, toWireType: c, argPackAdvance: 8, readValueFromPointer: sb(b, e, d !== 0), V: null });
      },
      b: function(a, b, c) {
        function d(f) {
          f >>= 2;
          var g = E;
          return new e(ia, g[f + 1], g[f]);
        }
        var e = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array][b];
        c = N(c), W(a, { name: c, fromWireType: d, argPackAdvance: 8, readValueFromPointer: d }, { ua: !0 });
      },
      o: function(a, b) {
        b = N(b);
        var c = b === "std::string";
        W(a, { name: b, fromWireType: function(d) {
          var e = E[d >> 2], f = d + 4;
          if (c)
            for (var g = f, k = 0;k <= e; ++k) {
              var m = f + k;
              if (k == e || A[m] == 0) {
                if (g = g ? z(A, g, m - g) : "", l === void 0)
                  var l = g;
                else
                  l += String.fromCharCode(0), l += g;
                g = m + 1;
              }
            }
          else {
            l = Array(e);
            for (k = 0;k < e; ++k)
              l[k] = String.fromCharCode(A[f + k]);
            l = l.join("");
          }
          return S(d), l;
        }, toWireType: function(d, e) {
          e instanceof ArrayBuffer && (e = new Uint8Array(e));
          var f, g = typeof e == "string";
          if (g || e instanceof Uint8Array || e instanceof Uint8ClampedArray || e instanceof Int8Array || L("Cannot pass non-string to std::string"), c && g) {
            var k = 0;
            for (f = 0;f < e.length; ++f) {
              var m = e.charCodeAt(f);
              127 >= m ? k++ : 2047 >= m ? k += 2 : 55296 <= m && 57343 >= m ? (k += 4, ++f) : k += 3;
            }
            f = k;
          } else
            f = e.length;
          if (k = Ib(4 + f + 1), m = k + 4, E[k >> 2] = f, c && g) {
            if (g = m, m = f + 1, f = A, 0 < m) {
              m = g + m - 1;
              for (var l = 0;l < e.length; ++l) {
                var n = e.charCodeAt(l);
                if (55296 <= n && 57343 >= n) {
                  var p = e.charCodeAt(++l);
                  n = 65536 + ((n & 1023) << 10) | p & 1023;
                }
                if (127 >= n) {
                  if (g >= m)
                    break;
                  f[g++] = n;
                } else {
                  if (2047 >= n) {
                    if (g + 1 >= m)
                      break;
                    f[g++] = 192 | n >> 6;
                  } else {
                    if (65535 >= n) {
                      if (g + 2 >= m)
                        break;
                      f[g++] = 224 | n >> 12;
                    } else {
                      if (g + 3 >= m)
                        break;
                      f[g++] = 240 | n >> 18, f[g++] = 128 | n >> 12 & 63;
                    }
                    f[g++] = 128 | n >> 6 & 63;
                  }
                  f[g++] = 128 | n & 63;
                }
              }
              f[g] = 0;
            }
          } else if (g)
            for (g = 0;g < f; ++g)
              l = e.charCodeAt(g), 255 < l && (S(m), L("String has UTF-16 code units that do not fit in 8 bits")), A[m + g] = l;
          else
            for (g = 0;g < f; ++g)
              A[m + g] = e[g];
          return d !== null && d.push(S, k), k;
        }, argPackAdvance: 8, readValueFromPointer: Xa, V: function(d) {
          S(d);
        } });
      },
      i: function(a, b, c) {
        if (c = N(c), b === 2)
          var d = tb, e = ub, f = vb, g = () => ka, k = 1;
        else
          b === 4 && (d = wb, e = xb, f = yb, g = () => E, k = 2);
        W(a, { name: c, fromWireType: function(m) {
          for (var l = E[m >> 2], n = g(), p, r = m + 4, u = 0;u <= l; ++u) {
            var t = m + 4 + u * b;
            if (u == l || n[t >> k] == 0)
              r = d(r, t - r), p === void 0 ? p = r : (p += String.fromCharCode(0), p += r), r = t + b;
          }
          return S(m), p;
        }, toWireType: function(m, l) {
          typeof l != "string" && L("Cannot pass non-string to C++ string type " + c);
          var n = f(l), p = Ib(4 + n + b);
          return E[p >> 2] = n >> k, e(l, p + 4, n + b), m !== null && m.push(S, p), p;
        }, argPackAdvance: 8, readValueFromPointer: Xa, V: function(m) {
          S(m);
        } });
      },
      k: function(a, b, c, d, e, f) {
        Va[a] = { name: N(b), fa: Z(c, d), W: Z(e, f), ia: [] };
      },
      h: function(a, b, c, d, e, f, g, k, m, l) {
        Va[a].ia.push({ oa: N(b), ta: c, ra: Z(d, e), sa: f, za: g, ya: Z(k, m), Aa: l });
      },
      C: function(a, b) {
        b = N(b), W(a, {
          va: !0,
          name: b,
          argPackAdvance: 0,
          fromWireType: function() {},
          toWireType: function() {}
        });
      },
      s: function(a, b, c, d, e) {
        a = Bb[a], b = M(b), c = Ab(c);
        var f = [];
        return E[d >> 2] = Ea(f), a(b, c, f, e);
      },
      t: function(a, b, c, d) {
        a = Bb[a], b = M(b), c = Ab(c), a(b, c, null, d);
      },
      g: qb,
      m: function(a, b) {
        var c = Db(a, b), d = c[0];
        b = d.name + "_$" + c.slice(1).map(function(g) {
          return g.name;
        }).join("_") + "$";
        var e = Eb[b];
        if (e !== void 0)
          return e;
        var f = Array(a - 1);
        return e = Cb((g, k, m, l) => {
          for (var n = 0, p = 0;p < a - 1; ++p)
            f[p] = c[p + 1].readValueFromPointer(l + n), n += c[p + 1].argPackAdvance;
          g = g[k].apply(g, f);
          for (p = 0;p < a - 1; ++p)
            c[p + 1].ma && c[p + 1].ma(f[p]);
          if (!d.va)
            return d.toWireType(m, g);
        }), Eb[b] = e;
      },
      D: function(a) {
        4 < a && (J[a].ga += 1);
      },
      r: function(a) {
        var b = M(a);
        Wa(b), qb(a);
      },
      c: function() {
        x("");
      },
      x: function(a, b, c) {
        A.copyWithin(a, b, b + c);
      },
      w: function(a) {
        var b = A.length;
        if (a >>>= 0, 2147483648 < a)
          return !1;
        for (var c = 1;4 >= c; c *= 2) {
          var d = b * (1 + 0.2 / c);
          d = Math.min(d, a + 100663296);
          var e = Math;
          d = Math.max(a, d), e = e.min.call(e, 2147483648, d + (65536 - d % 65536) % 65536);
          a: {
            try {
              fa.grow(e - ia.byteLength + 65535 >>> 16), na();
              var f = 1;
              break a;
            } catch (g) {}
            f = void 0;
          }
          if (f)
            return !0;
        }
        return !1;
      },
      z: function() {
        return 52;
      },
      u: function() {
        return 70;
      },
      y: function(a, b, c, d) {
        for (var e = 0, f = 0;f < c; f++) {
          var g = E[b >> 2], k = E[b + 4 >> 2];
          b += 8;
          for (var m = 0;m < k; m++) {
            var l = A[g + m], n = Fb[a];
            l === 0 || l === 10 ? ((a === 1 ? ea : v)(z(n, 0)), n.length = 0) : n.push(l);
          }
          e += k;
        }
        return E[d >> 2] = e, 0;
      }
    };
    (function() {
      function a(e) {
        h2.asm = e.exports, fa = h2.asm.E, na(), oa = h2.asm.J, qa.unshift(h2.asm.F), F--, h2.monitorRunDependencies && h2.monitorRunDependencies(F), F == 0 && (ta !== null && (clearInterval(ta), ta = null), G && (e = G, G = null, e()));
      }
      function b(e) {
        a(e.instance);
      }
      function c(e) {
        return ya().then(function(f) {
          return WebAssembly.instantiate(f, d);
        }).then(function(f) {
          return f;
        }).then(e, function(f) {
          v("failed to asynchronously prepare wasm: " + f), x(f);
        });
      }
      var d = { a: Jb };
      if (F++, h2.monitorRunDependencies && h2.monitorRunDependencies(F), h2.instantiateWasm)
        try {
          return h2.instantiateWasm(d, a);
        } catch (e) {
          v("Module.instantiateWasm callback failed with error: " + e), ca(e);
        }
      return function() {
        return w || typeof WebAssembly.instantiateStreaming != "function" || ua(H) || typeof fetch != "function" ? c(b) : fetch(H, { credentials: "same-origin" }).then(function(e) {
          return WebAssembly.instantiateStreaming(e, d).then(b, function(f) {
            return v("wasm streaming compile failed: " + f), v("falling back to ArrayBuffer instantiation"), c(b);
          });
        });
      }().catch(ca), {};
    })(), h2.___wasm_call_ctors = function() {
      return (h2.___wasm_call_ctors = h2.asm.F).apply(null, arguments);
    };
    var Ka = h2.___getTypeName = function() {
      return (Ka = h2.___getTypeName = h2.asm.G).apply(null, arguments);
    };
    h2.__embind_initialize_bindings = function() {
      return (h2.__embind_initialize_bindings = h2.asm.H).apply(null, arguments);
    };
    var Ib = h2._malloc = function() {
      return (Ib = h2._malloc = h2.asm.I).apply(null, arguments);
    }, S = h2._free = function() {
      return (S = h2._free = h2.asm.K).apply(null, arguments);
    };
    h2.dynCall_jiji = function() {
      return (h2.dynCall_jiji = h2.asm.L).apply(null, arguments);
    };
    var Kb;
    G = function Lb() {
      Kb || Mb(), Kb || (G = Lb);
    };
    function Mb() {
      function a() {
        if (!Kb && (Kb = !0, h2.calledRun = !0, !ha)) {
          if (za(qa), aa(h2), h2.onRuntimeInitialized)
            h2.onRuntimeInitialized();
          if (h2.postRun)
            for (typeof h2.postRun == "function" && (h2.postRun = [h2.postRun]);h2.postRun.length; ) {
              var b = h2.postRun.shift();
              ra.unshift(b);
            }
          za(ra);
        }
      }
      if (!(0 < F)) {
        if (h2.preRun)
          for (typeof h2.preRun == "function" && (h2.preRun = [h2.preRun]);h2.preRun.length; )
            sa();
        za(pa), 0 < F || (h2.setStatus ? (h2.setStatus("Running..."), setTimeout(function() {
          setTimeout(function() {
            h2.setStatus("");
          }, 1), a();
        }, 1)) : a());
      }
    }
    if (h2.preInit)
      for (typeof h2.preInit == "function" && (h2.preInit = [h2.preInit]);0 < h2.preInit.length; )
        h2.preInit.pop()();
    return Mb(), loadYoga.ready;
  };
})(), yoga_wasm_base64_esm_default = loadYoga;

// viewer/node_modules/yoga-layout/dist/src/generated/YGEnums.js
var Align = /* @__PURE__ */ function(Align) {
  return Align[Align.Auto = 0] = "Auto", Align[Align.FlexStart = 1] = "FlexStart", Align[Align.Center = 2] = "Center", Align[Align.FlexEnd = 3] = "FlexEnd", Align[Align.Stretch = 4] = "Stretch", Align[Align.Baseline = 5] = "Baseline", Align[Align.SpaceBetween = 6] = "SpaceBetween", Align[Align.SpaceAround = 7] = "SpaceAround", Align[Align.SpaceEvenly = 8] = "SpaceEvenly", Align;
}({}), BoxSizing = /* @__PURE__ */ function(BoxSizing) {
  return BoxSizing[BoxSizing.BorderBox = 0] = "BorderBox", BoxSizing[BoxSizing.ContentBox = 1] = "ContentBox", BoxSizing;
}({}), Dimension = /* @__PURE__ */ function(Dimension) {
  return Dimension[Dimension.Width = 0] = "Width", Dimension[Dimension.Height = 1] = "Height", Dimension;
}({}), Direction = /* @__PURE__ */ function(Direction) {
  return Direction[Direction.Inherit = 0] = "Inherit", Direction[Direction.LTR = 1] = "LTR", Direction[Direction.RTL = 2] = "RTL", Direction;
}({}), Display = /* @__PURE__ */ function(Display) {
  return Display[Display.Flex = 0] = "Flex", Display[Display.None = 1] = "None", Display[Display.Contents = 2] = "Contents", Display;
}({}), Edge = /* @__PURE__ */ function(Edge) {
  return Edge[Edge.Left = 0] = "Left", Edge[Edge.Top = 1] = "Top", Edge[Edge.Right = 2] = "Right", Edge[Edge.Bottom = 3] = "Bottom", Edge[Edge.Start = 4] = "Start", Edge[Edge.End = 5] = "End", Edge[Edge.Horizontal = 6] = "Horizontal", Edge[Edge.Vertical = 7] = "Vertical", Edge[Edge.All = 8] = "All", Edge;
}({}), Errata = /* @__PURE__ */ function(Errata) {
  return Errata[Errata.None = 0] = "None", Errata[Errata.StretchFlexBasis = 1] = "StretchFlexBasis", Errata[Errata.AbsolutePositionWithoutInsetsExcludesPadding = 2] = "AbsolutePositionWithoutInsetsExcludesPadding", Errata[Errata.AbsolutePercentAgainstInnerSize = 4] = "AbsolutePercentAgainstInnerSize", Errata[Errata.All = 2147483647] = "All", Errata[Errata.Classic = 2147483646] = "Classic", Errata;
}({}), ExperimentalFeature = /* @__PURE__ */ function(ExperimentalFeature) {
  return ExperimentalFeature[ExperimentalFeature.WebFlexBasis = 0] = "WebFlexBasis", ExperimentalFeature;
}({}), FlexDirection = /* @__PURE__ */ function(FlexDirection) {
  return FlexDirection[FlexDirection.Column = 0] = "Column", FlexDirection[FlexDirection.ColumnReverse = 1] = "ColumnReverse", FlexDirection[FlexDirection.Row = 2] = "Row", FlexDirection[FlexDirection.RowReverse = 3] = "RowReverse", FlexDirection;
}({}), Gutter = /* @__PURE__ */ function(Gutter) {
  return Gutter[Gutter.Column = 0] = "Column", Gutter[Gutter.Row = 1] = "Row", Gutter[Gutter.All = 2] = "All", Gutter;
}({}), Justify = /* @__PURE__ */ function(Justify) {
  return Justify[Justify.FlexStart = 0] = "FlexStart", Justify[Justify.Center = 1] = "Center", Justify[Justify.FlexEnd = 2] = "FlexEnd", Justify[Justify.SpaceBetween = 3] = "SpaceBetween", Justify[Justify.SpaceAround = 4] = "SpaceAround", Justify[Justify.SpaceEvenly = 5] = "SpaceEvenly", Justify;
}({}), LogLevel = /* @__PURE__ */ function(LogLevel) {
  return LogLevel[LogLevel.Error = 0] = "Error", LogLevel[LogLevel.Warn = 1] = "Warn", LogLevel[LogLevel.Info = 2] = "Info", LogLevel[LogLevel.Debug = 3] = "Debug", LogLevel[LogLevel.Verbose = 4] = "Verbose", LogLevel[LogLevel.Fatal = 5] = "Fatal", LogLevel;
}({}), MeasureMode = /* @__PURE__ */ function(MeasureMode) {
  return MeasureMode[MeasureMode.Undefined = 0] = "Undefined", MeasureMode[MeasureMode.Exactly = 1] = "Exactly", MeasureMode[MeasureMode.AtMost = 2] = "AtMost", MeasureMode;
}({}), NodeType = /* @__PURE__ */ function(NodeType) {
  return NodeType[NodeType.Default = 0] = "Default", NodeType[NodeType.Text = 1] = "Text", NodeType;
}({}), Overflow = /* @__PURE__ */ function(Overflow) {
  return Overflow[Overflow.Visible = 0] = "Visible", Overflow[Overflow.Hidden = 1] = "Hidden", Overflow[Overflow.Scroll = 2] = "Scroll", Overflow;
}({}), PositionType = /* @__PURE__ */ function(PositionType) {
  return PositionType[PositionType.Static = 0] = "Static", PositionType[PositionType.Relative = 1] = "Relative", PositionType[PositionType.Absolute = 2] = "Absolute", PositionType;
}({}), Unit = /* @__PURE__ */ function(Unit) {
  return Unit[Unit.Undefined = 0] = "Undefined", Unit[Unit.Point = 1] = "Point", Unit[Unit.Percent = 2] = "Percent", Unit[Unit.Auto = 3] = "Auto", Unit;
}({}), Wrap = /* @__PURE__ */ function(Wrap) {
  return Wrap[Wrap.NoWrap = 0] = "NoWrap", Wrap[Wrap.Wrap = 1] = "Wrap", Wrap[Wrap.WrapReverse = 2] = "WrapReverse", Wrap;
}({}), constants = {
  ALIGN_AUTO: Align.Auto,
  ALIGN_FLEX_START: Align.FlexStart,
  ALIGN_CENTER: Align.Center,
  ALIGN_FLEX_END: Align.FlexEnd,
  ALIGN_STRETCH: Align.Stretch,
  ALIGN_BASELINE: Align.Baseline,
  ALIGN_SPACE_BETWEEN: Align.SpaceBetween,
  ALIGN_SPACE_AROUND: Align.SpaceAround,
  ALIGN_SPACE_EVENLY: Align.SpaceEvenly,
  BOX_SIZING_BORDER_BOX: BoxSizing.BorderBox,
  BOX_SIZING_CONTENT_BOX: BoxSizing.ContentBox,
  DIMENSION_WIDTH: Dimension.Width,
  DIMENSION_HEIGHT: Dimension.Height,
  DIRECTION_INHERIT: Direction.Inherit,
  DIRECTION_LTR: Direction.LTR,
  DIRECTION_RTL: Direction.RTL,
  DISPLAY_FLEX: Display.Flex,
  DISPLAY_NONE: Display.None,
  DISPLAY_CONTENTS: Display.Contents,
  EDGE_LEFT: Edge.Left,
  EDGE_TOP: Edge.Top,
  EDGE_RIGHT: Edge.Right,
  EDGE_BOTTOM: Edge.Bottom,
  EDGE_START: Edge.Start,
  EDGE_END: Edge.End,
  EDGE_HORIZONTAL: Edge.Horizontal,
  EDGE_VERTICAL: Edge.Vertical,
  EDGE_ALL: Edge.All,
  ERRATA_NONE: Errata.None,
  ERRATA_STRETCH_FLEX_BASIS: Errata.StretchFlexBasis,
  ERRATA_ABSOLUTE_POSITION_WITHOUT_INSETS_EXCLUDES_PADDING: Errata.AbsolutePositionWithoutInsetsExcludesPadding,
  ERRATA_ABSOLUTE_PERCENT_AGAINST_INNER_SIZE: Errata.AbsolutePercentAgainstInnerSize,
  ERRATA_ALL: Errata.All,
  ERRATA_CLASSIC: Errata.Classic,
  EXPERIMENTAL_FEATURE_WEB_FLEX_BASIS: ExperimentalFeature.WebFlexBasis,
  FLEX_DIRECTION_COLUMN: FlexDirection.Column,
  FLEX_DIRECTION_COLUMN_REVERSE: FlexDirection.ColumnReverse,
  FLEX_DIRECTION_ROW: FlexDirection.Row,
  FLEX_DIRECTION_ROW_REVERSE: FlexDirection.RowReverse,
  GUTTER_COLUMN: Gutter.Column,
  GUTTER_ROW: Gutter.Row,
  GUTTER_ALL: Gutter.All,
  JUSTIFY_FLEX_START: Justify.FlexStart,
  JUSTIFY_CENTER: Justify.Center,
  JUSTIFY_FLEX_END: Justify.FlexEnd,
  JUSTIFY_SPACE_BETWEEN: Justify.SpaceBetween,
  JUSTIFY_SPACE_AROUND: Justify.SpaceAround,
  JUSTIFY_SPACE_EVENLY: Justify.SpaceEvenly,
  LOG_LEVEL_ERROR: LogLevel.Error,
  LOG_LEVEL_WARN: LogLevel.Warn,
  LOG_LEVEL_INFO: LogLevel.Info,
  LOG_LEVEL_DEBUG: LogLevel.Debug,
  LOG_LEVEL_VERBOSE: LogLevel.Verbose,
  LOG_LEVEL_FATAL: LogLevel.Fatal,
  MEASURE_MODE_UNDEFINED: MeasureMode.Undefined,
  MEASURE_MODE_EXACTLY: MeasureMode.Exactly,
  MEASURE_MODE_AT_MOST: MeasureMode.AtMost,
  NODE_TYPE_DEFAULT: NodeType.Default,
  NODE_TYPE_TEXT: NodeType.Text,
  OVERFLOW_VISIBLE: Overflow.Visible,
  OVERFLOW_HIDDEN: Overflow.Hidden,
  OVERFLOW_SCROLL: Overflow.Scroll,
  POSITION_TYPE_STATIC: PositionType.Static,
  POSITION_TYPE_RELATIVE: PositionType.Relative,
  POSITION_TYPE_ABSOLUTE: PositionType.Absolute,
  UNIT_UNDEFINED: Unit.Undefined,
  UNIT_POINT: Unit.Point,
  UNIT_PERCENT: Unit.Percent,
  UNIT_AUTO: Unit.Auto,
  WRAP_NO_WRAP: Wrap.NoWrap,
  WRAP_WRAP: Wrap.Wrap,
  WRAP_WRAP_REVERSE: Wrap.WrapReverse
}, YGEnums_default = constants;

// viewer/node_modules/yoga-layout/dist/src/wrapAssembly.js
function wrapAssembly(lib) {
  function patch(prototype, name, fn) {
    let original = prototype[name];
    prototype[name] = function() {
      for (var _len = arguments.length, args = Array(_len), _key = 0;_key < _len; _key++)
        args[_key] = arguments[_key];
      return fn.call(this, original, ...args);
    };
  }
  for (let fnName of ["setPosition", "setMargin", "setFlexBasis", "setWidth", "setHeight", "setMinWidth", "setMinHeight", "setMaxWidth", "setMaxHeight", "setPadding", "setGap"]) {
    let methods = {
      [Unit.Point]: lib.Node.prototype[fnName],
      [Unit.Percent]: lib.Node.prototype[`${fnName}Percent`],
      [Unit.Auto]: lib.Node.prototype[`${fnName}Auto`]
    };
    patch(lib.Node.prototype, fnName, function(original) {
      for (var _len2 = arguments.length, args = Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1;_key2 < _len2; _key2++)
        args[_key2 - 1] = arguments[_key2];
      let value = args.pop(), unit, asNumber;
      if (value === "auto")
        unit = Unit.Auto, asNumber = void 0;
      else if (typeof value === "object")
        unit = value.unit, asNumber = value.valueOf();
      else if (unit = typeof value === "string" && value.endsWith("%") ? Unit.Percent : Unit.Point, asNumber = parseFloat(value), value !== void 0 && !Number.isNaN(value) && Number.isNaN(asNumber))
        throw Error(`Invalid value ${value} for ${fnName}`);
      if (!methods[unit])
        throw Error(`Failed to execute "${fnName}": Unsupported unit '${value}'`);
      if (asNumber !== void 0)
        return methods[unit].call(this, ...args, asNumber);
      else
        return methods[unit].call(this, ...args);
    });
  }
  function wrapMeasureFunction(measureFunction) {
    return lib.MeasureCallback.implement({
      measure: function() {
        let {
          width,
          height
        } = measureFunction(...arguments);
        return {
          width: width ?? NaN,
          height: height ?? NaN
        };
      }
    });
  }
  patch(lib.Node.prototype, "setMeasureFunc", function(original, measureFunc) {
    if (measureFunc)
      return original.call(this, wrapMeasureFunction(measureFunc));
    else
      return this.unsetMeasureFunc();
  });
  function wrapDirtiedFunc(dirtiedFunction) {
    return lib.DirtiedCallback.implement({
      dirtied: dirtiedFunction
    });
  }
  return patch(lib.Node.prototype, "setDirtiedFunc", function(original, dirtiedFunc) {
    original.call(this, wrapDirtiedFunc(dirtiedFunc));
  }), patch(lib.Config.prototype, "free", function() {
    lib.Config.destroy(this);
  }), patch(lib.Node, "create", (_, config) => config ? lib.Node.createWithConfig(config) : lib.Node.createDefault()), patch(lib.Node.prototype, "free", function() {
    lib.Node.destroy(this);
  }), patch(lib.Node.prototype, "freeRecursive", function() {
    for (let t = 0, T = this.getChildCount();t < T; ++t)
      this.getChild(0).freeRecursive();
    this.free();
  }), patch(lib.Node.prototype, "calculateLayout", function(original) {
    let width = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : NaN, height = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : NaN, direction = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : Direction.LTR;
    return original.call(this, width, height, direction);
  }), {
    Config: lib.Config,
    Node: lib.Node,
    ...YGEnums_default
  };
}

// viewer/node_modules/yoga-layout/dist/src/index.js
var Yoga = wrapAssembly(await yoga_wasm_base64_esm_default()), src_default = Yoga;

// viewer/node_modules/ansi-regex/index.js
var ST = String.raw`(?:\u001B\u005C|\u009C)`, stringControls = String.raw`\u0018\u001A\u001B\u0080-\u009F`, osc = String.raw`(?:\u001B\]|\u009D)[^\u0007${stringControls}]*(?:\u0007|${ST})`, controlString = String.raw`(?:\u001B[PX^_k]|[\u0090\u0098\u009E\u009F])[^${stringControls}]*${ST}`, linuxPalette = String.raw`\u001B\](?:P[\dA-Fa-f]{7}|R)(?:\u0007|${ST})?`, csi = String.raw`(?:\u001B\[|\u009B)[\u0030-\u003F]*[\u0020-\u002F]*[\u0040-\u007E]`, escape3 = String.raw`\u001B(?:[\u0020-\u002F]+[\u0030-\u007E]|[\dA-PR-TZcf-oq-uy=><~|}])`, pattern = `${linuxPalette}|${osc}|${controlString}|${csi}|${escape3}`;
function ansiRegex({ onlyFirst = !1 } = {}) {
  return new RegExp(pattern, onlyFirst ? void 0 : "g");
}

// viewer/node_modules/strip-ansi/index.js
var regex = ansiRegex();
function stripAnsi(string) {
  if (typeof string !== "string")
    throw TypeError(`Expected a \`string\`, got \`${typeof string}\``);
  if (!string.includes("\x1B") && !string.includes(""))
    return string;
  return string.replace(regex, "");
}

// viewer/node_modules/get-east-asian-width/lookup-data.js
var ambiguousMinimalCodePoint = 161, ambiguousMaximumCodePoint = 1114109, ambiguousRanges = [161, 161, 164, 164, 167, 168, 170, 170, 173, 174, 176, 180, 182, 186, 188, 191, 198, 198, 208, 208, 215, 216, 222, 225, 230, 230, 232, 234, 236, 237, 240, 240, 242, 243, 247, 250, 252, 252, 254, 254, 257, 257, 273, 273, 275, 275, 283, 283, 294, 295, 299, 299, 305, 307, 312, 312, 319, 322, 324, 324, 328, 331, 333, 333, 338, 339, 358, 359, 363, 363, 462, 462, 464, 464, 466, 466, 468, 468, 470, 470, 472, 472, 474, 474, 476, 476, 593, 593, 609, 609, 708, 708, 711, 711, 713, 715, 717, 717, 720, 720, 728, 731, 733, 733, 735, 735, 768, 879, 913, 929, 931, 937, 945, 961, 963, 969, 1025, 1025, 1040, 1103, 1105, 1105, 8208, 8208, 8211, 8214, 8216, 8217, 8220, 8221, 8224, 8226, 8228, 8231, 8240, 8240, 8242, 8243, 8245, 8245, 8251, 8251, 8254, 8254, 8308, 8308, 8319, 8319, 8321, 8324, 8364, 8364, 8451, 8451, 8453, 8453, 8457, 8457, 8467, 8467, 8470, 8470, 8481, 8482, 8486, 8486, 8491, 8491, 8531, 8532, 8539, 8542, 8544, 8555, 8560, 8569, 8585, 8585, 8592, 8601, 8632, 8633, 8658, 8658, 8660, 8660, 8679, 8679, 8704, 8704, 8706, 8707, 8711, 8712, 8715, 8715, 8719, 8719, 8721, 8721, 8725, 8725, 8730, 8730, 8733, 8736, 8739, 8739, 8741, 8741, 8743, 8748, 8750, 8750, 8756, 8759, 8764, 8765, 8776, 8776, 8780, 8780, 8786, 8786, 8800, 8801, 8804, 8807, 8810, 8811, 8814, 8815, 8834, 8835, 8838, 8839, 8853, 8853, 8857, 8857, 8869, 8869, 8895, 8895, 8978, 8978, 9312, 9449, 9451, 9547, 9552, 9587, 9600, 9615, 9618, 9621, 9632, 9633, 9635, 9641, 9650, 9651, 9654, 9655, 9660, 9661, 9664, 9665, 9670, 9672, 9675, 9675, 9678, 9681, 9698, 9701, 9711, 9711, 9733, 9734, 9737, 9737, 9742, 9743, 9756, 9756, 9758, 9758, 9792, 9792, 9794, 9794, 9824, 9825, 9827, 9829, 9831, 9834, 9836, 9837, 9839, 9839, 9886, 9887, 9919, 9919, 9926, 9933, 9935, 9939, 9941, 9953, 9955, 9955, 9960, 9961, 9963, 9969, 9972, 9972, 9974, 9977, 9979, 9980, 9982, 9983, 10045, 10045, 10102, 10111, 11094, 11097, 12872, 12879, 57344, 63743, 65024, 65039, 65533, 65533, 127232, 127242, 127248, 127277, 127280, 127337, 127344, 127373, 127375, 127376, 127387, 127404, 917760, 917999, 983040, 1048573, 1048576, 1114109], fullwidthMinimalCodePoint = 12288, fullwidthMaximumCodePoint = 65510, fullwidthRanges = [12288, 12288, 65281, 65376, 65504, 65510];
var wideMinimalCodePoint = 4352, wideMaximumCodePoint = 262141, wideRanges = [4352, 4447, 8986, 8987, 9001, 9002, 9193, 9196, 9200, 9200, 9203, 9203, 9725, 9726, 9748, 9749, 9776, 9783, 9800, 9811, 9855, 9855, 9866, 9871, 9875, 9875, 9889, 9889, 9898, 9899, 9917, 9918, 9924, 9925, 9934, 9934, 9940, 9940, 9962, 9962, 9970, 9971, 9973, 9973, 9978, 9978, 9981, 9981, 9989, 9989, 9994, 9995, 10024, 10024, 10060, 10060, 10062, 10062, 10067, 10069, 10071, 10071, 10133, 10135, 10160, 10160, 10175, 10175, 11035, 11036, 11088, 11088, 11093, 11093, 11904, 11929, 11931, 12019, 12032, 12245, 12272, 12287, 12289, 12350, 12353, 12438, 12441, 12543, 12549, 12591, 12593, 12686, 12688, 12773, 12783, 12830, 12832, 12871, 12880, 42124, 42128, 42182, 43360, 43388, 44032, 55203, 63744, 64255, 65040, 65049, 65072, 65106, 65108, 65126, 65128, 65131, 94176, 94180, 94192, 94198, 94208, 101594, 101631, 101664, 101760, 101874, 101888, 102801, 102816, 102866, 110576, 110579, 110581, 110587, 110589, 110590, 110592, 110888, 110898, 110898, 110928, 110930, 110933, 110933, 110948, 110952, 110960, 111355, 119552, 119638, 119648, 119670, 126980, 126980, 127183, 127183, 127374, 127374, 127377, 127386, 127406, 127406, 127488, 127490, 127504, 127547, 127552, 127560, 127568, 127569, 127584, 127589, 127744, 127776, 127789, 127797, 127799, 127868, 127870, 127891, 127904, 127946, 127951, 127955, 127968, 127984, 127988, 127988, 127992, 128062, 128064, 128064, 128066, 128252, 128255, 128317, 128331, 128334, 128336, 128359, 128378, 128378, 128405, 128406, 128420, 128420, 128507, 128591, 128640, 128709, 128716, 128716, 128720, 128722, 128725, 128729, 128732, 128735, 128747, 128748, 128756, 128764, 128986, 128986, 128992, 129003, 129008, 129008, 129292, 129338, 129340, 129349, 129351, 129535, 129648, 129660, 129664, 129734, 129736, 129736, 129740, 129757, 129759, 129771, 129775, 129786, 131072, 196605, 196608, 262141];

// viewer/node_modules/get-east-asian-width/utilities.js
var isInRange = (ranges, codePoint) => {
  let low = 0, high = Math.floor(ranges.length / 2) - 1;
  while (low <= high) {
    let mid = Math.floor((low + high) / 2), i = mid * 2;
    if (codePoint < ranges[i])
      high = mid - 1;
    else if (codePoint > ranges[i + 1])
      low = mid + 1;
    else
      return !0;
  }
  return !1;
};

// viewer/node_modules/get-east-asian-width/lookup.js
var commonCjkCodePoint = 19968, [wideFastPathStart, wideFastPathEnd] = /* @__PURE__ */ findWideFastPathRange(wideRanges);
function findWideFastPathRange(ranges) {
  let fastPathStart = ranges[0], fastPathEnd = ranges[1];
  for (let index = 0;index < ranges.length; index += 2) {
    let start = ranges[index], end = ranges[index + 1];
    if (commonCjkCodePoint >= start && commonCjkCodePoint <= end)
      return [start, end];
    if (end - start > fastPathEnd - fastPathStart)
      fastPathStart = start, fastPathEnd = end;
  }
  return [fastPathStart, fastPathEnd];
}
var isAmbiguous = (codePoint) => {
  if (codePoint < ambiguousMinimalCodePoint || codePoint > ambiguousMaximumCodePoint)
    return !1;
  return isInRange(ambiguousRanges, codePoint);
}, isFullwidth = (codePoint) => {
  if (codePoint < fullwidthMinimalCodePoint || codePoint > fullwidthMaximumCodePoint)
    return !1;
  return isInRange(fullwidthRanges, codePoint);
};
var isWide = (codePoint) => {
  if (codePoint >= wideFastPathStart && codePoint <= wideFastPathEnd)
    return !0;
  if (codePoint < wideMinimalCodePoint || codePoint > wideMaximumCodePoint)
    return !1;
  return isInRange(wideRanges, codePoint);
};

// viewer/node_modules/get-east-asian-width/index.js
function validate(codePoint) {
  if (!Number.isSafeInteger(codePoint))
    throw TypeError(`Expected a code point, got \`${typeof codePoint}\`.`);
}
function eastAsianWidth(codePoint, { ambiguousAsWide = !1 } = {}) {
  if (validate(codePoint), isFullwidth(codePoint) || isWide(codePoint) || ambiguousAsWide && isAmbiguous(codePoint))
    return 2;
  return 1;
}

// viewer/node_modules/string-width/index.js
var segmenter = new Intl.Segmenter, visibleCharacterRegex = /[^\p{Default_Ignorable_Code_Point}\p{Control}\p{Format}\p{Nonspacing_Mark}\p{Enclosing_Mark}\p{Surrogate}]/v, spacingMarkRegex = /\p{Spacing_Mark}/v, rgiEmojiRegex = /^\p{RGI_Emoji}$/v, unqualifiedKeycapRegex = /^[\d#*]\u20E3$/, extendedPictographicRegex = /\p{Extended_Pictographic}/gu;
function isDoubleWidthNonRgiEmojiSequence(segment) {
  if (segment.length > 50)
    return !1;
  if (unqualifiedKeycapRegex.test(segment))
    return !0;
  if (segment.includes("‍")) {
    let pictographics = segment.match(extendedPictographicRegex);
    return pictographics !== null && pictographics.length >= 2;
  }
  return !1;
}
function baseVisible(segment) {
  let index = segment.search(visibleCharacterRegex);
  return index === -1 ? void 0 : segment.slice(index);
}
function isHangulLeadingJamo(codePoint) {
  return codePoint >= 4352 && codePoint <= 4447 || codePoint >= 43360 && codePoint <= 43388;
}
function isHangulVowelJamo(codePoint) {
  return codePoint >= 4448 && codePoint <= 4519 || codePoint >= 55216 && codePoint <= 55238;
}
function isHangulTrailingJamo(codePoint) {
  return codePoint >= 4520 && codePoint <= 4607 || codePoint >= 55243 && codePoint <= 55291;
}
function isHangulJamo(codePoint) {
  return isHangulLeadingJamo(codePoint) || isHangulVowelJamo(codePoint) || isHangulTrailingJamo(codePoint);
}
function hangulClusterWidth(visibleSegment, eastAsianWidthOptions) {
  let codePoints = [];
  for (let character of visibleSegment) {
    if (!visibleCharacterRegex.test(character))
      continue;
    codePoints.push(character.codePointAt(0));
  }
  if (codePoints.length === 0)
    return;
  let width = 0;
  for (let index = 0;index < codePoints.length; index++) {
    let codePoint = codePoints[index];
    if (!isHangulJamo(codePoint)) {
      if (width === 0)
        return;
      for (let remaining = index;remaining < codePoints.length; remaining++)
        width += eastAsianWidth(codePoints[remaining], eastAsianWidthOptions);
      return width;
    }
    if (isHangulLeadingJamo(codePoint) && isHangulVowelJamo(codePoints[index + 1])) {
      width += 2, index += isHangulTrailingJamo(codePoints[index + 2]) ? 2 : 1;
      continue;
    }
    width += eastAsianWidth(codePoint, eastAsianWidthOptions);
  }
  return width;
}
function trailingWidth(visibleSegment, eastAsianWidthOptions) {
  let extra = 0, first = !0;
  for (let character of visibleSegment) {
    if (first) {
      first = !1;
      continue;
    }
    if (spacingMarkRegex.test(character) || character >= "＀" && character <= "￯")
      extra += eastAsianWidth(character.codePointAt(0), eastAsianWidthOptions);
  }
  return extra;
}
function stringWidth(input, options = {}) {
  if (typeof input !== "string" || input.length === 0)
    return 0;
  let {
    ambiguousIsNarrow = !0,
    countAnsiEscapeCodes = !1
  } = options, string = input;
  if (!countAnsiEscapeCodes && (string.includes("\x1B") || string.includes("")))
    string = stripAnsi(string);
  if (string.length === 0)
    return 0;
  if (/^[\u0020-\u007E]*$/.test(string))
    return string.length;
  let width = 0, eastAsianWidthOptions = { ambiguousAsWide: !ambiguousIsNarrow };
  for (let { segment } of segmenter.segment(string)) {
    let visibleSegment = baseVisible(segment);
    if (visibleSegment === void 0)
      continue;
    if (rgiEmojiRegex.test(segment) || isDoubleWidthNonRgiEmojiSequence(segment)) {
      width += 2;
      continue;
    }
    let hangulWidth = hangulClusterWidth(visibleSegment, eastAsianWidthOptions);
    if (hangulWidth !== void 0) {
      width += hangulWidth;
      continue;
    }
    let codePoint = visibleSegment.codePointAt(0);
    width += eastAsianWidth(codePoint, eastAsianWidthOptions), width += trailingWidth(visibleSegment, eastAsianWidthOptions);
  }
  return width;
}

// viewer/node_modules/wrap-ansi/node_modules/ansi-styles/index.js
var wrapAnsi16 = (offset = 0) => (code) => `\x1B[${code + offset}m`, wrapAnsi256 = (offset = 0) => (code) => `\x1B[${38 + offset};5;${code}m`, wrapAnsi16m = (offset = 0) => (red, green, blue) => `\x1B[${38 + offset};2;${red};${green};${blue}m`, styles = {
  modifier: {
    reset: [0, 0],
    bold: [1, 22],
    dim: [2, 22],
    italic: [3, 23],
    underline: [4, 24],
    overline: [53, 55],
    inverse: [7, 27],
    hidden: [8, 28],
    strikethrough: [9, 29]
  },
  color: {
    black: [30, 39],
    red: [31, 39],
    green: [32, 39],
    yellow: [33, 39],
    blue: [34, 39],
    magenta: [35, 39],
    cyan: [36, 39],
    white: [37, 39],
    blackBright: [90, 39],
    gray: [90, 39],
    grey: [90, 39],
    redBright: [91, 39],
    greenBright: [92, 39],
    yellowBright: [93, 39],
    blueBright: [94, 39],
    magentaBright: [95, 39],
    cyanBright: [96, 39],
    whiteBright: [97, 39]
  },
  bgColor: {
    bgBlack: [40, 49],
    bgRed: [41, 49],
    bgGreen: [42, 49],
    bgYellow: [43, 49],
    bgBlue: [44, 49],
    bgMagenta: [45, 49],
    bgCyan: [46, 49],
    bgWhite: [47, 49],
    bgBlackBright: [100, 49],
    bgGray: [100, 49],
    bgGrey: [100, 49],
    bgRedBright: [101, 49],
    bgGreenBright: [102, 49],
    bgYellowBright: [103, 49],
    bgBlueBright: [104, 49],
    bgMagentaBright: [105, 49],
    bgCyanBright: [106, 49],
    bgWhiteBright: [107, 49]
  }
}, modifierNames = Object.keys(styles.modifier), foregroundColorNames = Object.keys(styles.color), backgroundColorNames = Object.keys(styles.bgColor), colorNames = [...foregroundColorNames, ...backgroundColorNames];
function assembleStyles() {
  let codes = /* @__PURE__ */ new Map;
  for (let [groupName, group] of Object.entries(styles)) {
    for (let [styleName, style] of Object.entries(group))
      styles[styleName] = {
        open: `\x1B[${style[0]}m`,
        close: `\x1B[${style[1]}m`
      }, group[styleName] = styles[styleName], codes.set(style[0], style[1]);
    Object.defineProperty(styles, groupName, {
      value: group,
      enumerable: !1
    });
  }
  return Object.defineProperty(styles, "codes", {
    value: codes,
    enumerable: !1
  }), styles.color.close = "\x1B[39m", styles.bgColor.close = "\x1B[49m", styles.color.ansi = wrapAnsi16(), styles.color.ansi256 = wrapAnsi256(), styles.color.ansi16m = wrapAnsi16m(), styles.bgColor.ansi = wrapAnsi16(10), styles.bgColor.ansi256 = wrapAnsi256(10), styles.bgColor.ansi16m = wrapAnsi16m(10), Object.defineProperties(styles, {
    rgbToAnsi256: {
      value(red, green, blue) {
        if (red === green && green === blue) {
          if (red < 8)
            return 16;
          if (red > 248)
            return 231;
          return Math.round((red - 8) / 247 * 24) + 232;
        }
        return 16 + 36 * Math.round(red / 255 * 5) + 6 * Math.round(green / 255 * 5) + Math.round(blue / 255 * 5);
      },
      enumerable: !1
    },
    hexToRgb: {
      value(hex) {
        let matches = /[a-f\d]{6}|[a-f\d]{3}/i.exec(hex.toString(16));
        if (!matches)
          return [0, 0, 0];
        let [colorString] = matches;
        if (colorString.length === 3)
          colorString = [...colorString].map((character) => character + character).join("");
        let integer = Number.parseInt(colorString, 16);
        return [
          integer >> 16 & 255,
          integer >> 8 & 255,
          integer & 255
        ];
      },
      enumerable: !1
    },
    hexToAnsi256: {
      value: (hex) => styles.rgbToAnsi256(...styles.hexToRgb(hex)),
      enumerable: !1
    },
    ansi256ToAnsi: {
      value(code) {
        if (code < 8)
          return 30 + code;
        if (code < 16)
          return 90 + (code - 8);
        let red, green, blue;
        if (code >= 232)
          red = ((code - 232) * 10 + 8) / 255, green = red, blue = red;
        else {
          code -= 16;
          let remainder = code % 36;
          red = Math.floor(code / 36) / 5, green = Math.floor(remainder / 6) / 5, blue = remainder % 6 / 5;
        }
        let value = Math.max(red, green, blue) * 2;
        if (value === 0)
          return 30;
        let result = 30 + (Math.round(blue) << 2 | Math.round(green) << 1 | Math.round(red));
        if (value === 2)
          result += 60;
        return result;
      },
      enumerable: !1
    },
    rgbToAnsi: {
      value: (red, green, blue) => styles.ansi256ToAnsi(styles.rgbToAnsi256(red, green, blue)),
      enumerable: !1
    },
    hexToAnsi: {
      value: (hex) => styles.ansi256ToAnsi(styles.hexToAnsi256(hex)),
      enumerable: !1
    }
  }), styles;
}
var ansiStyles = assembleStyles(), ansi_styles_default = ansiStyles;

// viewer/node_modules/wrap-ansi/index.js
var ANSI_ESCAPE = "\x1B", ANSI_ESCAPE_BELL = "\x07", C1_CSI = "", ANSI_CSI = "[", ANSI_OSC = "]", ANSI_SGR_TERMINATOR = "m", ANSI_SGR_RESET = 0, ANSI_SGR_RESET_FOREGROUND = 39, ANSI_SGR_RESET_BACKGROUND = 49, ANSI_SGR_RESET_UNDERLINE_COLOR = 59, ANSI_SGR_FOREGROUND_EXTENDED = 38, ANSI_SGR_BACKGROUND_EXTENDED = 48, ANSI_SGR_UNDERLINE_COLOR_EXTENDED = 58, ANSI_SGR_COLOR_MODE_RGB = 2, ANSI_SGR_COLOR_MODE_256 = 5, ANSI_ESCAPE_LINK = `${ANSI_OSC}8;`, ESCAPES = /* @__PURE__ */ new Set([
  ANSI_ESCAPE,
  C1_CSI
]), ESCAPE_CHARACTERS = [...ESCAPES].join(""), CSI_INTRODUCER = `(?:${ANSI_ESCAPE}\\${ANSI_CSI}|${C1_CSI})`, CSI_PARAMETERS = "[0-?]*[ -/]*[@-~]", SGR_PARAMETERS = `(?<sgr>[0-9;:]*)${ANSI_SGR_TERMINATOR}`, OSC_STRING_TERMINATOR = `(?:${ANSI_ESCAPE_BELL}|${ANSI_ESCAPE}\\\\)`, OSC_STRING_PAYLOAD = String.raw`[^\u0000-\u001F\u007F-\u009F]*`, LINK_PARAMETERS = String.raw`8;(?<parameters>[^;\u0000-\u001F\u007F-\u009F]*);(?<uri>${OSC_STRING_PAYLOAD})${OSC_STRING_TERMINATOR}`, OSC_STRING = `${OSC_STRING_PAYLOAD}${OSC_STRING_TERMINATOR}`, ANSI_ESCAPE_REGEX = new RegExp(`${CSI_INTRODUCER}(?:${SGR_PARAMETERS}|${CSI_PARAMETERS})|${ANSI_ESCAPE}\\${ANSI_OSC}(?:${LINK_PARAMETERS}|${OSC_STRING})`, "y"), ANSI_SGR_MODIFIER_CLOSE_CODES = new Set(ansi_styles_default.codes.values());
ANSI_SGR_MODIFIER_CLOSE_CODES.delete(ANSI_SGR_RESET);
var segmenter2 = new Intl.Segmenter, getStringWidth = (string) => stringWidth(string, { countAnsiEscapeCodes: !0 }), TAB_SIZE = 8, ESCAPE_INTRODUCER_REGEX = new RegExp(`[${ESCAPE_CHARACTERS}]`, "g"), ROW_BOUNDARY_REGEX = new RegExp(`[\\n${ESCAPE_CHARACTERS}]`, "g"), ASCII_PRINTABLE_REGEX = /^[ -~]*$/, wrapAnsiCode = (code) => `${ANSI_ESCAPE}${ANSI_CSI}${code}${ANSI_SGR_TERMINATOR}`, wrapAnsiHyperlink = (url, parameters = "") => `${ANSI_ESCAPE}${ANSI_ESCAPE_LINK}${parameters};${url}${ANSI_ESCAPE_BELL}`, matchAnsiEscape = (string, index) => {
  if (!ESCAPES.has(string[index]))
    return;
  return ANSI_ESCAPE_REGEX.lastIndex = index, ANSI_ESCAPE_REGEX.exec(string) ?? void 0;
}, forEachSegment = (string, onPlainText, onEscape = () => {}) => {
  let plainStart = 0, index = 0;
  while (index < string.length) {
    ESCAPE_INTRODUCER_REGEX.lastIndex = index;
    let introducer = ESCAPE_INTRODUCER_REGEX.exec(string);
    if (!introducer)
      break;
    let escape = matchAnsiEscape(string, introducer.index);
    if (!escape) {
      index = introducer.index + 1;
      continue;
    }
    if (introducer.index > plainStart)
      onPlainText(string.slice(plainStart, introducer.index));
    onEscape(escape[0]), index = introducer.index + escape[0].length, plainStart = index;
  }
  if (plainStart < string.length)
    onPlainText(string.slice(plainStart));
}, getWidth = (string) => {
  let plainText = "";
  return forEachSegment(string, (part) => {
    plainText += part;
  }), getStringWidth(plainText);
}, getTokens = (string) => {
  let tokens = [];
  return forEachSegment(string, (plainText) => {
    if (ASCII_PRINTABLE_REGEX.test(plainText)) {
      for (let character of plainText)
        tokens.push({ value: character, width: 1 });
      return;
    }
    for (let { segment } of segmenter2.segment(plainText))
      tokens.push({ value: segment, width: getStringWidth(segment) });
  }, (escape) => {
    tokens.push({ value: escape, width: 0 });
  }), tokens;
}, splitWords = (string) => {
  let currentWord = { value: "", plainText: "" }, words = [currentWord];
  forEachSegment(string, (plainText) => {
    let parts = plainText.split(" ");
    currentWord.value += parts[0], currentWord.plainText += parts[0];
    for (let index = 1;index < parts.length; index++)
      currentWord = { value: parts[index], plainText: parts[index] }, words.push(currentWord);
  }, (escape) => {
    currentWord.value += escape;
  });
  for (let word of words)
    word.width = getStringWidth(word.plainText);
  return words;
}, getColonColorToken = (parameter) => {
  let parts = parameter.split(":"), code = Number.parseInt(parts[0], 10), mode = Number.parseInt(parts[1], 10);
  if (![ANSI_SGR_FOREGROUND_EXTENDED, ANSI_SGR_BACKGROUND_EXTENDED, ANSI_SGR_UNDERLINE_COLOR_EXTENDED].includes(code))
    return;
  if (mode === ANSI_SGR_COLOR_MODE_256 && parts.length === 3 && /^\d+$/.test(parts[2]))
    return { code, open: parameter, hasArguments: !0 };
  if (mode !== ANSI_SGR_COLOR_MODE_RGB)
    return;
  let components = parts.length === 6 ? parts.slice(3) : parts.slice(2), colorSpace = parts.length === 6 ? parts[2] : void 0;
  if (components.length === 3 && components.every((component) => /^\d+$/.test(component)) && (colorSpace === void 0 || /^\d*$/.test(colorSpace)))
    return { code, open: parameter, hasArguments: !0 };
}, getSgrTokens = (sgrParameters) => {
  let parameters = sgrParameters.split(";"), sgrTokens = [];
  for (let index = 0;index < parameters.length; index++) {
    let parameter = parameters[index];
    if (parameter.includes(":")) {
      let colonColorToken = getColonColorToken(parameter);
      if (colonColorToken)
        sgrTokens.push(colonColorToken);
      continue;
    }
    let code = parameter === "" ? ANSI_SGR_RESET : Number.parseInt(parameter, 10);
    if (!Number.isFinite(code))
      continue;
    if (code === ANSI_SGR_FOREGROUND_EXTENDED || code === ANSI_SGR_BACKGROUND_EXTENDED || code === ANSI_SGR_UNDERLINE_COLOR_EXTENDED) {
      if (index + 1 >= parameters.length)
        break;
      let mode = Number.parseInt(parameters[index + 1], 10), colorIndex = Number.parseInt(parameters[index + 2], 10);
      if (mode === ANSI_SGR_COLOR_MODE_256 && Number.isFinite(colorIndex)) {
        sgrTokens.push({ code, open: [code, mode, colorIndex].join(";"), hasArguments: !0 }), index += 2;
        continue;
      }
      let red = Number.parseInt(parameters[index + 2], 10), green = Number.parseInt(parameters[index + 3], 10), blue = Number.parseInt(parameters[index + 4], 10);
      if (mode === ANSI_SGR_COLOR_MODE_RGB && Number.isFinite(red) && Number.isFinite(green) && Number.isFinite(blue)) {
        sgrTokens.push({ code, open: [code, mode, red, green, blue].join(";"), hasArguments: !0 }), index += 4;
        continue;
      }
      break;
    }
    sgrTokens.push({ code, open: String(code), hasArguments: !1 });
  }
  return sgrTokens;
}, removeActiveStyle = (activeStyles, family) => {
  let activeStyleIndex = activeStyles.findIndex((activeStyle) => activeStyle.family === family);
  if (activeStyleIndex !== -1)
    activeStyles.splice(activeStyleIndex, 1);
}, upsertActiveStyle = (activeStyles, nextActiveStyle) => {
  removeActiveStyle(activeStyles, nextActiveStyle.family), activeStyles.push(nextActiveStyle);
}, removeModifierStylesByClose = (activeStyles, closeCode) => {
  for (let index = activeStyles.length - 1;index >= 0; index--) {
    let activeStyle = activeStyles[index];
    if (activeStyle.family.startsWith("modifier-") && activeStyle.close === closeCode)
      activeStyles.splice(index, 1);
  }
}, getColorStyle = (sgrToken) => {
  let { code, open, hasArguments } = sgrToken;
  if (code >= 30 && code <= 37 || code >= 90 && code <= 97 || code === ANSI_SGR_FOREGROUND_EXTENDED && hasArguments)
    return {
      family: "foreground",
      open,
      close: ANSI_SGR_RESET_FOREGROUND
    };
  if (code >= 40 && code <= 47 || code >= 100 && code <= 107 || code === ANSI_SGR_BACKGROUND_EXTENDED && hasArguments)
    return {
      family: "background",
      open,
      close: ANSI_SGR_RESET_BACKGROUND
    };
  if (code === ANSI_SGR_UNDERLINE_COLOR_EXTENDED && hasArguments)
    return {
      family: "underlineColor",
      open,
      close: ANSI_SGR_RESET_UNDERLINE_COLOR
    };
}, applySgrResetCode = (code, activeStyles) => {
  if (code === ANSI_SGR_RESET)
    return activeStyles.length = 0, !0;
  if (code === ANSI_SGR_RESET_FOREGROUND)
    return removeActiveStyle(activeStyles, "foreground"), !0;
  if (code === ANSI_SGR_RESET_BACKGROUND)
    return removeActiveStyle(activeStyles, "background"), !0;
  if (code === ANSI_SGR_RESET_UNDERLINE_COLOR)
    return removeActiveStyle(activeStyles, "underlineColor"), !0;
  if (ANSI_SGR_MODIFIER_CLOSE_CODES.has(code))
    return removeModifierStylesByClose(activeStyles, code), !0;
  return !1;
}, applySgrToken = (sgrToken, activeStyles) => {
  let { code } = sgrToken;
  if (applySgrResetCode(code, activeStyles))
    return;
  let colorStyle = getColorStyle(sgrToken);
  if (colorStyle) {
    upsertActiveStyle(activeStyles, colorStyle);
    return;
  }
  let close = ansi_styles_default.codes.get(code);
  if (close !== void 0 && close !== ANSI_SGR_RESET)
    upsertActiveStyle(activeStyles, {
      family: `modifier-${code}`,
      open: sgrToken.open,
      close
    });
}, applySgrParameters = (sgrParameters, activeStyles) => {
  for (let sgrToken of getSgrTokens(sgrParameters))
    applySgrToken(sgrToken, activeStyles);
}, applySgrResets = (sgrParameters, activeStyles) => {
  for (let { code } of getSgrTokens(sgrParameters))
    applySgrResetCode(code, activeStyles);
}, applyLeadingSgrResets = (string, startIndex, activeStyles) => {
  let index = startIndex;
  while (index < string.length) {
    let match = matchAnsiEscape(string, index);
    if (!match)
      break;
    if (match.groups.sgr !== void 0)
      applySgrResets(match.groups.sgr, activeStyles);
    index += match[0].length;
  }
}, getClosingSgrSequence = (activeStyles) => [...activeStyles].reverse().map((activeStyle) => wrapAnsiCode(activeStyle.close)).join(""), getOpeningSgrSequence = (activeStyles) => activeStyles.map((activeStyle) => wrapAnsiCode(activeStyle.open)).join(""), wrapWord = (rows, word, columns, rowWidth) => {
  let tokens = getTokens(word), visible = rowWidth;
  for (let index = 0;index < tokens.length; index++) {
    let token = tokens[index];
    if (token.width > 0 && visible > 0 && visible + token.width > columns)
      rows.push(""), visible = 0;
    if (rows[rows.length - 1] += token.value, visible += token.width, visible === columns && index < tokens.length - 1)
      rows.push(""), visible = 0;
  }
  if (!visible && rows.at(-1).length > 0 && rows.length > 1)
    rows[rows.length - 2] += rows.pop();
  return getWidth(rows.at(-1));
}, stringVisibleTrimSpacesRight = (string) => {
  if (!string.includes(" "))
    return string;
  let segments = [];
  forEachSegment(string, (plainText) => {
    segments.push({ value: plainText, isEscape: !1 });
  }, (escape) => {
    segments.push({ value: escape, isEscape: !0 });
  });
  for (let index = segments.length - 1;index >= 0; index--) {
    let segment = segments[index];
    if (segment.isEscape)
      continue;
    let end = segment.value.length;
    while (end > 0 && segment.value[end - 1] === " ")
      end--;
    if (segment.value = segment.value.slice(0, end), getStringWidth(segment.value) > 0)
      break;
  }
  return segments.map((segment) => segment.value).join("");
}, expandTabs = (line) => {
  if (!line.includes("\t"))
    return line;
  let visible = 0, expandedLine = "", plainTextSinceTab = "";
  return forEachSegment(line, (plainText) => {
    let segments = plainText.split("\t");
    for (let [index, segment] of segments.entries())
      if (expandedLine += segment, plainTextSinceTab += segment, index < segments.length - 1) {
        visible += getStringWidth(plainTextSinceTab), plainTextSinceTab = "";
        let spaces = TAB_SIZE - visible % TAB_SIZE;
        expandedLine += " ".repeat(spaces), visible += spaces;
      }
  }, (escape) => {
    expandedLine += escape;
  }), expandedLine;
}, restoreStylesAcrossRows = (preString) => {
  let returnValue = "", activeHyperlink, activeStyles = [], index = 0, copiedIndex = 0;
  while (index < preString.length) {
    ROW_BOUNDARY_REGEX.lastIndex = index;
    let boundary = ROW_BOUNDARY_REGEX.exec(preString);
    if (!boundary)
      break;
    if (index = boundary.index, boundary[0] !== `
`) {
      let escape = matchAnsiEscape(preString, index);
      if (!escape) {
        index++;
        continue;
      }
      let { groups } = escape;
      if (groups.sgr !== void 0)
        applySgrParameters(groups.sgr, activeStyles);
      else if (groups.uri !== void 0)
        activeHyperlink = groups.uri.length === 0 ? void 0 : { parameters: groups.parameters, uri: groups.uri };
      index += escape[0].length;
      continue;
    }
    if (returnValue += preString.slice(copiedIndex, index), index > copiedIndex) {
      if (activeHyperlink)
        returnValue += wrapAnsiHyperlink("");
      returnValue += getClosingSgrSequence(activeStyles);
    }
    if (returnValue += `
`, index++, copiedIndex = index, index < preString.length && preString[index] !== `
`) {
      let openingStyles = [...activeStyles];
      if (applyLeadingSgrResets(preString, index, openingStyles), returnValue += getOpeningSgrSequence(openingStyles), activeHyperlink)
        returnValue += wrapAnsiHyperlink(activeHyperlink.uri, activeHyperlink.parameters);
    }
  }
  return returnValue + preString.slice(copiedIndex);
}, exec = (string, columns, options = {}) => {
  if (options.trim !== !1 && string.trim() === "")
    return "";
  let words = splitWords(string), rows = [""], rowLength = 0, trimmedRowIndex = -1, isFirstWord = !0;
  for (let word of words) {
    let rowIndex = rows.length - 1;
    if (options.trim !== !1 && trimmedRowIndex !== rowIndex) {
      let row = rows[rowIndex], trimmedRow = row.trimStart();
      if (trimmedRow.length !== row.length)
        rows[rowIndex] = trimmedRow, rowLength = getWidth(trimmedRow);
      if (trimmedRow.length > 0)
        trimmedRowIndex = rowIndex;
    }
    if (isFirstWord)
      isFirstWord = !1;
    else {
      if (rowLength >= columns && (options.wordWrap === !1 || options.trim === !1))
        rows.push(""), rowLength = 0;
      if (rowLength > 0 || options.trim === !1)
        rows[rows.length - 1] += " ", rowLength++;
    }
    if (options.hard && options.wordWrap !== !1 && word.width > columns) {
      let remainingColumns = columns - rowLength, breaksStartingThisLine = 1 + Math.floor((word.width - remainingColumns - 1) / columns);
      if (Math.floor((word.width - 1) / columns) < breaksStartingThisLine)
        rows.push(""), rowLength = 0;
      rowLength = wrapWord(rows, word.value, columns, rowLength);
      continue;
    }
    if (rowLength + word.width > columns && rowLength > 0 && word.width > 0) {
      if (options.wordWrap === !1 && rowLength < columns) {
        rowLength = wrapWord(rows, word.value, columns, rowLength);
        continue;
      }
      rows.push(""), rowLength = 0;
    }
    if (rowLength + word.width > columns && options.wordWrap === !1) {
      rowLength = wrapWord(rows, word.value, columns, rowLength);
      continue;
    }
    rows[rows.length - 1] += word.value, rowLength += word.width;
  }
  if (options.trim !== !1)
    rows = rows.map((row) => stringVisibleTrimSpacesRight(row));
  return restoreStylesAcrossRows(rows.join(`
`));
}, normalizeText = (string) => {
  let normalizedString = "";
  return forEachSegment(string, (plainText) => {
    normalizedString += plainText.normalize();
  }, (escape) => {
    normalizedString += escape;
  }), normalizedString;
};
function wrapAnsi(string, columns, options) {
  return normalizeText(String(string)).replaceAll(`\r
`, `
`).split(`
`).map((line) => exec(expandTabs(line), columns, options)).join(`
`);
}

// viewer/node_modules/terminal-size/index.js
import process3 from "node:process";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import tty from "node:tty";
var defaultColumns = 80, defaultRows = 24, exec2 = (command, arguments_, { shell, env } = {}) => execFileSync(command, arguments_, {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "ignore"],
  timeout: 500,
  shell,
  env
}).trim(), create2 = (columns, rows) => ({
  columns: Number.parseInt(columns, 10),
  rows: Number.parseInt(rows, 10)
}), createIfNotDefault = (maybeColumns, maybeRows) => {
  let { columns, rows } = create2(maybeColumns, maybeRows);
  if (Number.isNaN(columns) || Number.isNaN(rows))
    return;
  if (columns === defaultColumns && rows === defaultRows)
    return;
  return { columns, rows };
}, isForegroundProcess = () => {
  if (process3.platform !== "linux")
    return !0;
  try {
    let statContents = fs.readFileSync("/proc/self/stat", "utf8"), closingParenthesisIndex = statContents.lastIndexOf(") ");
    if (closingParenthesisIndex === -1)
      return !1;
    let statFields = statContents.slice(closingParenthesisIndex + 2).trim().split(/\s+/), processGroupId = Number.parseInt(statFields[2], 10), foregroundProcessGroupId = Number.parseInt(statFields[5], 10);
    if (Number.isNaN(processGroupId) || Number.isNaN(foregroundProcessGroupId))
      return !1;
    if (foregroundProcessGroupId <= 0)
      return !1;
    return processGroupId === foregroundProcessGroupId;
  } catch {
    return !1;
  }
};
function terminalSize() {
  let { env, stdout, stderr } = process3;
  if (stdout?.columns && stdout?.rows)
    return create2(stdout.columns, stdout.rows);
  if (stderr?.columns && stderr?.rows)
    return create2(stderr.columns, stderr.rows);
  if (env.COLUMNS && env.LINES)
    return create2(env.COLUMNS, env.LINES);
  let fallback = {
    columns: defaultColumns,
    rows: defaultRows
  };
  if (process3.platform === "win32")
    return tput() ?? fallback;
  if (process3.platform === "darwin")
    return devTty() ?? tput() ?? fallback;
  return devTty() ?? tput() ?? resize() ?? fallback;
}
var devTty = () => {
  try {
    let flags = process3.platform === "darwin" ? fs.constants.O_EVTONLY | fs.constants.O_NONBLOCK : fs.constants.O_NONBLOCK, { columns, rows } = tty.WriteStream(fs.openSync("/dev/tty", flags));
    return { columns, rows };
  } catch {}
}, tput = () => {
  try {
    let columns = exec2("tput", ["cols"], { env: { TERM: "dumb", ...process3.env } }), rows = exec2("tput", ["lines"], { env: { TERM: "dumb", ...process3.env } });
    if (columns && rows)
      return createIfNotDefault(columns, rows);
  } catch {}
}, resize = () => {
  try {
    if (!isForegroundProcess())
      return;
    let size = exec2("resize", ["-u"]).match(/\d+/g);
    if (size.length === 2)
      return createIfNotDefault(size[0], size[1]);
  } catch {}
};

// viewer/node_modules/ink/build/utils.js
var resolveDimension = (value, fallback, defaultValue) => {
  if (value !== void 0 && value > 0)
    return value;
  return fallback !== void 0 && fallback > 0 ? fallback : defaultValue;
}, getWindowSize = (stdout) => {
  let columns = stdout.columns ?? 0, rows = stdout.rows ?? 0;
  if (Boolean(columns) && Boolean(rows))
    return { columns, rows };
  let fallbackSize = terminalSize();
  return {
    columns: resolveDimension(columns, fallbackSize.columns, 80),
    rows: resolveDimension(rows, fallbackSize.rows, 24)
  };
};

// viewer/node_modules/ink/build/reconciler.js
var import_react_reconciler = __toESM(require_react_reconciler_production(), 1);
import process4 from "node:process";
init_react_production();

// viewer/node_modules/widest-line/index.js
function widestLine(string) {
  let lineWidth = 0;
  for (let line of string.split(`
`))
    lineWidth = Math.max(lineWidth, stringWidth(line));
  return lineWidth;
}

// viewer/node_modules/quick-lru/index.js
class QuickLRU extends Map {
  #size = 0;
  #cache = /* @__PURE__ */ new Map;
  #oldCache = /* @__PURE__ */ new Map;
  #maxSize;
  #maxAge;
  #onEviction;
  constructor(options = {}) {
    super();
    if (!(options.maxSize && options.maxSize > 0))
      throw TypeError("`maxSize` must be a number greater than 0");
    if (typeof options.maxAge === "number" && options.maxAge === 0)
      throw TypeError("`maxAge` must be a number greater than 0");
    this.#maxSize = options.maxSize, this.#maxAge = options.maxAge || Number.POSITIVE_INFINITY, this.#onEviction = options.onEviction;
  }
  get __oldCache() {
    return this.#oldCache;
  }
  #emitEvictions(cache) {
    if (typeof this.#onEviction !== "function")
      return;
    for (let [key, item] of cache)
      this.#onEviction(key, item.value);
  }
  #deleteIfExpired(key, item) {
    if (typeof item.expiry === "number" && item.expiry <= Date.now()) {
      if (typeof this.#onEviction === "function")
        this.#onEviction(key, item.value);
      return this.delete(key);
    }
    return !1;
  }
  #getOrDeleteIfExpired(key, item) {
    if (this.#deleteIfExpired(key, item) === !1)
      return item.value;
  }
  #getItemValue(key, item) {
    return item.expiry ? this.#getOrDeleteIfExpired(key, item) : item.value;
  }
  #peek(key, cache) {
    let item = cache.get(key);
    return this.#getItemValue(key, item);
  }
  #set(key, value) {
    if (this.#cache.set(key, value), this.#size++, this.#size >= this.#maxSize)
      this.#size = 0, this.#emitEvictions(this.#oldCache), this.#oldCache = this.#cache, this.#cache = /* @__PURE__ */ new Map;
  }
  #moveToRecent(key, item) {
    this.#oldCache.delete(key), this.#set(key, item);
  }
  *#entriesAscending() {
    for (let item of this.#oldCache) {
      let [key, value] = item;
      if (!this.#cache.has(key)) {
        if (this.#deleteIfExpired(key, value) === !1)
          yield item;
      }
    }
    for (let item of this.#cache) {
      let [key, value] = item;
      if (this.#deleteIfExpired(key, value) === !1)
        yield item;
    }
  }
  get(key) {
    if (this.#cache.has(key)) {
      let item = this.#cache.get(key);
      return this.#getItemValue(key, item);
    }
    if (this.#oldCache.has(key)) {
      let item = this.#oldCache.get(key);
      if (this.#deleteIfExpired(key, item) === !1)
        return this.#moveToRecent(key, item), item.value;
    }
  }
  set(key, value, { maxAge = this.#maxAge } = {}) {
    let expiry = typeof maxAge === "number" && maxAge !== Number.POSITIVE_INFINITY ? Date.now() + maxAge : void 0;
    if (this.#cache.has(key))
      this.#cache.set(key, {
        value,
        expiry
      });
    else
      this.#set(key, { value, expiry });
    return this;
  }
  has(key) {
    if (this.#cache.has(key))
      return !this.#deleteIfExpired(key, this.#cache.get(key));
    if (this.#oldCache.has(key))
      return !this.#deleteIfExpired(key, this.#oldCache.get(key));
    return !1;
  }
  peek(key) {
    if (this.#cache.has(key))
      return this.#peek(key, this.#cache);
    if (this.#oldCache.has(key))
      return this.#peek(key, this.#oldCache);
  }
  expiresIn(key) {
    let item = this.#cache.get(key) ?? this.#oldCache.get(key);
    if (item)
      return item.expiry ? item.expiry - Date.now() : Number.POSITIVE_INFINITY;
  }
  delete(key) {
    let deleted = this.#cache.delete(key);
    if (deleted)
      this.#size--;
    return this.#oldCache.delete(key) || deleted;
  }
  clear() {
    this.#cache.clear(), this.#oldCache.clear(), this.#size = 0;
  }
  resize(newSize) {
    if (!(newSize && newSize > 0))
      throw TypeError("`maxSize` must be a number greater than 0");
    let items = [...this.#entriesAscending()], removeCount = items.length - newSize;
    if (removeCount < 0)
      this.#cache = new Map(items), this.#oldCache = /* @__PURE__ */ new Map, this.#size = items.length;
    else {
      if (removeCount > 0)
        this.#emitEvictions(items.slice(0, removeCount));
      this.#oldCache = new Map(items.slice(removeCount)), this.#cache = /* @__PURE__ */ new Map, this.#size = 0;
    }
    this.#maxSize = newSize;
  }
  evict(count = 1) {
    let requested = Number(count);
    if (!requested || requested <= 0)
      return;
    let items = [...this.#entriesAscending()], evictCount = Math.trunc(Math.min(requested, Math.max(items.length - 1, 0)));
    if (evictCount <= 0)
      return;
    this.#emitEvictions(items.slice(0, evictCount)), this.#oldCache = new Map(items.slice(evictCount)), this.#cache = /* @__PURE__ */ new Map, this.#size = 0;
  }
  *keys() {
    for (let [key] of this)
      yield key;
  }
  *values() {
    for (let [, value] of this)
      yield value;
  }
  *[Symbol.iterator]() {
    for (let item of this.#cache) {
      let [key, value] = item;
      if (this.#deleteIfExpired(key, value) === !1)
        yield [key, value.value];
    }
    for (let item of this.#oldCache) {
      let [key, value] = item;
      if (!this.#cache.has(key)) {
        if (this.#deleteIfExpired(key, value) === !1)
          yield [key, value.value];
      }
    }
  }
  *entriesDescending() {
    let items = [...this.#cache];
    for (let i = items.length - 1;i >= 0; --i) {
      let item = items[i], [key, value] = item;
      if (this.#deleteIfExpired(key, value) === !1)
        yield [key, value.value];
    }
    items = [...this.#oldCache];
    for (let i = items.length - 1;i >= 0; --i) {
      let item = items[i], [key, value] = item;
      if (!this.#cache.has(key)) {
        if (this.#deleteIfExpired(key, value) === !1)
          yield [key, value.value];
      }
    }
  }
  *entriesAscending() {
    for (let [key, value] of this.#entriesAscending())
      yield [key, value.value];
  }
  get size() {
    if (!this.#size)
      return this.#oldCache.size;
    let oldCacheSize = 0;
    for (let key of this.#oldCache.keys())
      if (!this.#cache.has(key))
        oldCacheSize++;
    return Math.min(this.#size + oldCacheSize, this.#maxSize);
  }
  get maxSize() {
    return this.#maxSize;
  }
  get maxAge() {
    return this.#maxAge;
  }
  entries() {
    return this.entriesAscending();
  }
  forEach(callbackFunction, thisArgument = this) {
    for (let [key, value] of this.entriesAscending())
      callbackFunction.call(thisArgument, value, key, this);
  }
  get [Symbol.toStringTag]() {
    return "QuickLRU";
  }
  toString() {
    return `QuickLRU(${this.size}/${this.maxSize})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}

// viewer/node_modules/ink/build/measure-text.js
var cache = new QuickLRU({ maxSize: 4096 }), measureText = (text) => {
  if (text.length === 0)
    return {
      width: 0,
      height: 0
    };
  let cachedDimensions = cache.get(text);
  if (cachedDimensions)
    return cachedDimensions;
  let width = widestLine(text), height = text.split(`
`).length, dimensions = { width, height };
  return cache.set(text, dimensions), dimensions;
}, measure_text_default = measureText;

// viewer/node_modules/ansi-styles/index.js
var wrapAnsi162 = (offset = 0) => (code) => `\x1B[${code + offset}m`, wrapAnsi2562 = (offset = 0) => (code) => `\x1B[${38 + offset};5;${code}m`, wrapAnsi16m2 = (offset = 0) => (red, green, blue) => `\x1B[${38 + offset};2;${red};${green};${blue}m`, wrapUnderlineAnsi = (code) => `\x1B[58;5;${code < 90 ? code - 30 : code - 90 + 8}m`, blackBright = [90, 39], bgBlackBright = [100, 49], styles2 = {
  modifier: {
    reset: [0, 0],
    bold: [1, 22],
    dim: [2, 22],
    italic: [3, 23],
    underline: [4, 24],
    underlineDouble: ["4:2", 24],
    underlineCurly: ["4:3", 24],
    underlineDotted: ["4:4", 24],
    underlineDashed: ["4:5", 24],
    overline: [53, 55],
    inverse: [7, 27],
    hidden: [8, 28],
    strikethrough: [9, 29]
  },
  color: {
    black: [30, 39],
    red: [31, 39],
    green: [32, 39],
    yellow: [33, 39],
    blue: [34, 39],
    magenta: [35, 39],
    cyan: [36, 39],
    white: [37, 39],
    blackBright,
    gray: blackBright,
    grey: blackBright,
    redBright: [91, 39],
    greenBright: [92, 39],
    yellowBright: [93, 39],
    blueBright: [94, 39],
    magentaBright: [95, 39],
    cyanBright: [96, 39],
    whiteBright: [97, 39]
  },
  bgColor: {
    bgBlack: [40, 49],
    bgRed: [41, 49],
    bgGreen: [42, 49],
    bgYellow: [43, 49],
    bgBlue: [44, 49],
    bgMagenta: [45, 49],
    bgCyan: [46, 49],
    bgWhite: [47, 49],
    bgBlackBright,
    bgGray: bgBlackBright,
    bgGrey: bgBlackBright,
    bgRedBright: [101, 49],
    bgGreenBright: [102, 49],
    bgYellowBright: [103, 49],
    bgBlueBright: [104, 49],
    bgMagentaBright: [105, 49],
    bgCyanBright: [106, 49],
    bgWhiteBright: [107, 49]
  },
  underlineColor: {
    underlineBlack: ["58;5;0", 59],
    underlineRed: ["58;5;1", 59],
    underlineGreen: ["58;5;2", 59],
    underlineYellow: ["58;5;3", 59],
    underlineBlue: ["58;5;4", 59],
    underlineMagenta: ["58;5;5", 59],
    underlineCyan: ["58;5;6", 59],
    underlineWhite: ["58;5;7", 59],
    underlineBlackBright: ["58;5;8", 59],
    underlineGray: ["58;5;8", 59],
    underlineGrey: ["58;5;8", 59],
    underlineRedBright: ["58;5;9", 59],
    underlineGreenBright: ["58;5;10", 59],
    underlineYellowBright: ["58;5;11", 59],
    underlineBlueBright: ["58;5;12", 59],
    underlineMagentaBright: ["58;5;13", 59],
    underlineCyanBright: ["58;5;14", 59],
    underlineWhiteBright: ["58;5;15", 59]
  }
}, modifierNames2 = Object.keys(styles2.modifier), foregroundColorNames2 = Object.keys(styles2.color), backgroundColorNames2 = Object.keys(styles2.bgColor), underlineColorNames = Object.keys(styles2.underlineColor), colorNames2 = [...foregroundColorNames2, ...backgroundColorNames2];
function assembleStyles2() {
  let codes = /* @__PURE__ */ new Map;
  for (let [groupName, group] of Object.entries(styles2)) {
    for (let [styleName, style] of Object.entries(group))
      styles2[styleName] = {
        open: `\x1B[${style[0]}m`,
        close: `\x1B[${style[1]}m`
      }, group[styleName] = styles2[styleName], codes.set(Number(String(style[0]).split(/[:;]/v, 1)[0]), style[1]);
    Object.defineProperty(styles2, groupName, {
      value: group,
      enumerable: !1
    });
  }
  return Object.defineProperty(styles2, "codes", {
    value: codes,
    enumerable: !1
  }), styles2.color.close = "\x1B[39m", styles2.bgColor.close = "\x1B[49m", styles2.underlineColor.close = "\x1B[59m", styles2.color.ansi = wrapAnsi162(), styles2.color.ansi256 = wrapAnsi2562(), styles2.color.ansi16m = wrapAnsi16m2(), styles2.bgColor.ansi = wrapAnsi162(10), styles2.bgColor.ansi256 = wrapAnsi2562(10), styles2.bgColor.ansi16m = wrapAnsi16m2(10), styles2.underlineColor.ansi = wrapUnderlineAnsi, styles2.underlineColor.ansi256 = wrapAnsi2562(20), styles2.underlineColor.ansi16m = wrapAnsi16m2(20), Object.defineProperties(styles2, {
    rgbToAnsi256: {
      value(red, green, blue) {
        if (red === green && green === blue) {
          if (red < 8)
            return 16;
          if (red > 248)
            return 231;
          return Math.round((red - 8) / 247 * 24) + 232;
        }
        return 16 + 36 * Math.round(red / 255 * 5) + 6 * Math.round(green / 255 * 5) + Math.round(blue / 255 * 5);
      },
      enumerable: !1
    },
    hexToRgb: {
      value(hex) {
        let matches = /[\da-f]{6}|[\da-f]{3}/iv.exec(hex.toString(16));
        if (!matches)
          return [0, 0, 0];
        let [colorString] = matches;
        if (colorString.length === 3)
          colorString = [...colorString].map((character) => character + character).join("");
        let integer = Number.parseInt(colorString, 16);
        return [
          integer >> 16 & 255,
          integer >> 8 & 255,
          integer & 255
        ];
      },
      enumerable: !1
    },
    hexToAnsi256: {
      value: (hex) => styles2.rgbToAnsi256(...styles2.hexToRgb(hex)),
      enumerable: !1
    },
    ansi256ToAnsi: {
      value(code) {
        if (code < 8)
          return 30 + code;
        if (code < 16)
          return 90 + (code - 8);
        let red, green, blue;
        if (code >= 232)
          red = ((code - 232) * 10 + 8) / 255, green = red, blue = red;
        else {
          code -= 16;
          let remainder = code % 36;
          red = Math.floor(code / 36) / 5, green = Math.floor(remainder / 6) / 5, blue = remainder % 6 / 5;
        }
        let value = Math.max(red, green, blue) * 2;
        if (value === 0)
          return 30;
        let result = 30 + (Math.round(blue) << 2 | Math.round(green) << 1 | Math.round(red));
        if (value === 2)
          result += 60;
        return result;
      },
      enumerable: !1
    },
    rgbToAnsi: {
      value: (red, green, blue) => styles2.ansi256ToAnsi(styles2.rgbToAnsi256(red, green, blue)),
      enumerable: !1
    },
    hexToAnsi: {
      value: (hex) => styles2.ansi256ToAnsi(styles2.hexToAnsi256(hex)),
      enumerable: !1
    }
  }), styles2;
}
var ansiStyles2 = assembleStyles2(), ansi_styles_default2 = ansiStyles2;

// viewer/node_modules/slice-ansi/tokenize-ansi.js
var ESCAPE_CODE_POINT = 27, C1_DCS_CODE_POINT = 144, C1_SOS_CODE_POINT = 152, C1_CSI_CODE_POINT = 155, C1_ST_CODE_POINT = 156, C1_OSC_CODE_POINT = 157, C1_PM_CODE_POINT = 158, C1_APC_CODE_POINT = 159, CONTROL_STRING_STARTS = /* @__PURE__ */ new Set([
  C1_DCS_CODE_POINT,
  C1_SOS_CODE_POINT,
  C1_OSC_CODE_POINT,
  C1_PM_CODE_POINT,
  C1_APC_CODE_POINT
]), ESCAPES2 = /* @__PURE__ */ new Set([
  ESCAPE_CODE_POINT,
  C1_CSI_CODE_POINT,
  C1_ST_CODE_POINT,
  ...CONTROL_STRING_STARTS
]), ESCAPE = "\x1B", ANSI_BELL = "\x07", ANSI_CSI2 = "[", ANSI_OSC2 = "]", ANSI_SGR_TERMINATOR2 = "m", ANSI_OSC_TERMINATOR = "\\", ANSI_STRING_TERMINATOR = `${ESCAPE}${ANSI_OSC_TERMINATOR}`, C1_OSC = "", C1_STRING_TERMINATOR = "", ANSI_HYPERLINK_ESC_PREFIX = `${ESCAPE}${ANSI_OSC2}8;`, ANSI_HYPERLINK_C1_PREFIX = `${C1_OSC}8;`, CODE_POINT_CSI_PARAMETER_START = "0".codePointAt(0), CODE_POINT_CSI_PARAMETER_END = "?".codePointAt(0), CODE_POINT_CSI_INTERMEDIATE_START = " ".codePointAt(0), CODE_POINT_CSI_INTERMEDIATE_END = "/".codePointAt(0), CODE_POINT_CSI_FINAL_START = "@".codePointAt(0), CODE_POINT_CSI_FINAL_END = "~".codePointAt(0), SGR_RESET_CODE = 0, SGR_EXTENDED_COLOR_END_CODES = /* @__PURE__ */ new Map([
  [38, 39],
  [48, 49],
  [58, 59]
]), SGR_COLOR_LENGTHS = /* @__PURE__ */ new Map([
  [5, 3],
  [2, 5]
]), GRAPHEME_SEGMENTER = new Intl.Segmenter(void 0, { granularity: "grapheme" }), endCodeNumbers = /* @__PURE__ */ new Set;
for (let [, end] of ansi_styles_default2.codes)
  endCodeNumbers.add(end);
function isCsiParameterCharacter(codePoint) {
  return codePoint >= CODE_POINT_CSI_PARAMETER_START && codePoint <= CODE_POINT_CSI_PARAMETER_END;
}
function isCsiIntermediateCharacter(codePoint) {
  return codePoint >= CODE_POINT_CSI_INTERMEDIATE_START && codePoint <= CODE_POINT_CSI_INTERMEDIATE_END;
}
function isCsiFinalCharacter(codePoint) {
  return codePoint >= CODE_POINT_CSI_FINAL_START && codePoint <= CODE_POINT_CSI_FINAL_END;
}
function createControlParseResult(code, endIndex) {
  return {
    token: {
      type: "control",
      code
    },
    endIndex
  };
}
function getSgrPrefix(code) {
  return code.startsWith("") ? "" : `${ESCAPE}${ANSI_CSI2}`;
}
function createSgrCode(prefix, values) {
  return `${prefix}${values.join(";")}${ANSI_SGR_TERMINATOR2}`;
}
function getSgrFragments(code) {
  let fragments = [], sgrPrefix = getSgrPrefix(code), rawCodes = code.slice(sgrPrefix.length, -1).split(";"), index = 0;
  while (index < rawCodes.length) {
    let codeNumber = Number.parseInt(rawCodes[index] || "0", 10);
    if (Number.isNaN(codeNumber)) {
      index++;
      continue;
    }
    if (codeNumber === SGR_RESET_CODE) {
      fragments.push({ type: "reset" }), index++;
      continue;
    }
    if (endCodeNumbers.has(codeNumber)) {
      fragments.push({
        type: "end",
        endCode: ansi_styles_default2.color.ansi(codeNumber)
      }), index++;
      continue;
    }
    let extendedColorEndCode = SGR_EXTENDED_COLOR_END_CODES.get(codeNumber), fragmentLength = 1;
    if (extendedColorEndCode !== void 0 && !rawCodes[index].includes(":")) {
      let colorType = Number.parseInt(rawCodes[index + 1], 10), colorLength = SGR_COLOR_LENGTHS.get(colorType);
      if (colorLength !== void 0 && index + colorLength <= rawCodes.length)
        fragmentLength = colorLength;
    }
    let endCode = extendedColorEndCode ?? ansi_styles_default2.codes.get(codeNumber);
    fragments.push({
      type: "start",
      code: createSgrCode(sgrPrefix, rawCodes.slice(index, index + fragmentLength)),
      endCode: endCode === void 0 ? ansi_styles_default2.reset.open : ansi_styles_default2.color.ansi(endCode)
    }), index += fragmentLength;
  }
  if (fragments.length === 0)
    fragments.push({ type: "reset" });
  return fragments;
}
function parseCsiCode(string, index) {
  let escapeCodePoint = string.codePointAt(index), sequenceStartIndex;
  if (escapeCodePoint === ESCAPE_CODE_POINT) {
    if (string[index + 1] !== ANSI_CSI2)
      return;
    sequenceStartIndex = index + 2;
  } else if (escapeCodePoint === C1_CSI_CODE_POINT)
    sequenceStartIndex = index + 1;
  else
    return;
  for (let sequenceIndex = sequenceStartIndex;sequenceIndex < string.length; sequenceIndex++) {
    let codePoint = string.codePointAt(sequenceIndex);
    if (isCsiFinalCharacter(codePoint)) {
      let code = string.slice(index, sequenceIndex + 1);
      if (string[sequenceIndex] !== ANSI_SGR_TERMINATOR2 || !/^[\d:;]*$/v.test(string.slice(sequenceStartIndex, sequenceIndex)))
        return createControlParseResult(code, sequenceIndex + 1);
      return {
        token: {
          type: "sgr",
          code,
          fragments: getSgrFragments(code)
        },
        endIndex: sequenceIndex + 1
      };
    }
    if (isCsiParameterCharacter(codePoint) || isCsiIntermediateCharacter(codePoint))
      continue;
    let endIndex = sequenceIndex;
    return createControlParseResult(string.slice(index, endIndex), endIndex);
  }
  return createControlParseResult(string.slice(index), string.length);
}
function createControlStringParseResult(string, index, endIndex, terminator) {
  let code = string.slice(index, endIndex), hyperlinkPrefix = code.startsWith(ANSI_HYPERLINK_ESC_PREFIX) ? ANSI_HYPERLINK_ESC_PREFIX : ANSI_HYPERLINK_C1_PREFIX;
  if (!code.startsWith(hyperlinkPrefix))
    return createControlParseResult(code, endIndex);
  let uriStart = code.indexOf(";", hyperlinkPrefix.length), contentEnd = code.length - terminator.length;
  if (uriStart === -1 || uriStart >= contentEnd)
    return createControlParseResult(code, endIndex);
  return {
    token: {
      type: "hyperlink",
      code,
      action: uriStart + 1 === contentEnd ? "close" : "open",
      closePrefix: `${hyperlinkPrefix};`,
      terminator
    },
    endIndex
  };
}
function parseControlStringCode(string, index) {
  let codePoint = string.codePointAt(index), command = codePoint === ESCAPE_CODE_POINT ? string.codePointAt(index + 1) + 64 : codePoint, sequenceStartIndex = index + (codePoint === ESCAPE_CODE_POINT ? 2 : 1);
  if (command === C1_ST_CODE_POINT)
    return createControlParseResult(string.slice(index, sequenceStartIndex), sequenceStartIndex);
  if (!CONTROL_STRING_STARTS.has(command))
    return;
  for (let sequenceIndex = sequenceStartIndex;sequenceIndex < string.length; sequenceIndex++) {
    if (command === C1_OSC_CODE_POINT && string[sequenceIndex] === ANSI_BELL)
      return createControlStringParseResult(string, index, sequenceIndex + 1, ANSI_BELL);
    if (string[sequenceIndex] === ESCAPE && string[sequenceIndex + 1] === ANSI_OSC_TERMINATOR)
      return createControlStringParseResult(string, index, sequenceIndex + 2, ANSI_STRING_TERMINATOR);
    if (string[sequenceIndex] === C1_STRING_TERMINATOR)
      return createControlStringParseResult(string, index, sequenceIndex + 1, C1_STRING_TERMINATOR);
  }
  return createControlParseResult(string.slice(index), string.length);
}
function parseAnsiCode(string, index) {
  return parseControlStringCode(string, index) || parseCsiCode(string, index);
}
function appendAnsiTokens(string, index, tokens) {
  while (index < string.length) {
    let nextCodePoint = string.codePointAt(index);
    if (!ESCAPES2.has(nextCodePoint))
      break;
    let escapeCode = parseAnsiCode(string, index);
    if (!escapeCode)
      break;
    tokens.push(escapeCode.token), index = escapeCode.endIndex;
  }
  return index;
}
function parseCharacterTokenWithRawSegmentation(index, graphemeSegments) {
  let segment = graphemeSegments.containing(index);
  if (!segment || segment.index !== index)
    return;
  return {
    token: {
      type: "character",
      value: segment.segment,
      visibleWidth: stringWidth(segment.segment)
    },
    endIndex: index + segment.segment.length
  };
}
function tokenizeAnsiWithVisibleSegmentation(string, { endCharacter = 1 / 0 } = {}) {
  let tokens = [], visibleString = "", index = 0;
  while (index < string.length) {
    let codePoint = string.codePointAt(index);
    if (ESCAPES2.has(codePoint)) {
      let code = parseAnsiCode(string, index);
      if (code) {
        tokens.push(code.token), index = code.endIndex;
        continue;
      }
    }
    let value = String.fromCodePoint(codePoint);
    visibleString += value, tokens.push({ type: "text", value, visibleEnd: visibleString.length }), index += value.length;
  }
  let graphemes = [], tokenIndex = 0, visibleCount = 0;
  for (let { segment, index: segmentIndex } of GRAPHEME_SEGMENTER.segment(visibleString)) {
    while (tokens[tokenIndex].type !== "text")
      graphemes.push(tokens[tokenIndex]), tokenIndex++;
    if (segmentIndex > 0 && visibleCount >= endCharacter)
      return graphemes;
    let startIndex = tokenIndex, visibleEnd = segmentIndex + segment.length;
    do
      tokenIndex++;
    while (tokens[tokenIndex - 1].visibleEnd !== visibleEnd);
    let visibleWidth = stringWidth(segment);
    graphemes.push({
      type: "character",
      value: segment,
      visibleWidth,
      parts: tokens.slice(startIndex, tokenIndex)
    }), visibleCount += visibleWidth;
  }
  while (tokenIndex < tokens.length)
    graphemes.push(tokens[tokenIndex]), tokenIndex++;
  return graphemes;
}
function areValuesInSameGrapheme(leftValue, rightValue) {
  return GRAPHEME_SEGMENTER.segment(leftValue + rightValue).containing(leftValue.length).index < leftValue.length;
}
function tokenizeAnsi(string, { endCharacter = 1 / 0 } = {}) {
  let tokens = [], graphemeSegments = GRAPHEME_SEGMENTER.segment(string), index = 0, visibleCount = 0, previousCharacter;
  while (index < string.length) {
    if (index = appendAnsiTokens(string, index, tokens), index === string.length)
      break;
    let characterToken = parseCharacterTokenWithRawSegmentation(index, graphemeSegments);
    if (!characterToken || previousCharacter && index > previousCharacter.endIndex && areValuesInSameGrapheme(previousCharacter.token.value, characterToken.token.value))
      return tokenizeAnsiWithVisibleSegmentation(string, { endCharacter });
    if (previousCharacter && visibleCount >= endCharacter)
      break;
    tokens.push(characterToken.token), index = characterToken.endIndex, visibleCount += characterToken.token.visibleWidth, previousCharacter = characterToken;
  }
  return tokens;
}

// viewer/node_modules/slice-ansi/index.js
class SliceOutput {
  #phase = "before";
  #styles = /* @__PURE__ */ new Map;
  #hyperlink;
  #checkpoint;
  #output = [];
  #writeText(value) {
    if (this.#phase === "before")
      return;
    if (this.#output.push(value), this.#checkpoint = void 0, this.#hyperlink?.phase === "pending")
      this.#hyperlink = { phase: "visible", token: this.#hyperlink.token };
  }
  #writeSgr(token, isPastEnd) {
    let hasStart = token.fragments.some((fragment) => fragment.type === "start");
    if (isPastEnd) {
      let hasClosingEffect = token.fragments.some(({ type, endCode }) => type === "reset" && this.#styles.size > 0 || type === "end" && this.#styles.has(endCode));
      if (hasStart || !hasClosingEffect)
        return;
    }
    if (hasStart && !this.#checkpoint && this.#phase === "emitting")
      this.#checkpoint = { outputLength: this.#output.length, styles: new Map(this.#styles), hyperlink: this.#hyperlink };
    if (this.#applySgrFragments(token.fragments), this.#phase === "emitting")
      this.#output.push(token.code);
  }
  #applySgrFragments(fragments) {
    for (let fragment of fragments)
      switch (fragment.type) {
        case "reset": {
          this.#styles.clear();
          break;
        }
        case "end": {
          this.#styles.delete(fragment.endCode);
          break;
        }
        case "start": {
          this.#styles.delete(fragment.endCode), this.#styles.set(fragment.endCode, fragment.code);
          break;
        }
        default:
          break;
      }
  }
  #openHyperlink(token) {
    if (this.#phase === "before") {
      this.#hyperlink = { phase: "inherited", token };
      return;
    }
    this.#hyperlink = { phase: "pending", token, outputIndex: this.#output.length }, this.#output.push(token.code);
  }
  #settleHyperlink() {
    let hyperlink = this.#hyperlink;
    if (!hyperlink)
      return;
    if (hyperlink.phase === "visible")
      this.#output.push(`${hyperlink.token.closePrefix}${hyperlink.token.terminator}`);
    else if (hyperlink.phase === "pending")
      this.#output[hyperlink.outputIndex] = "";
    this.#hyperlink = void 0;
  }
  #writeHyperlink(token, isPastEnd) {
    if (isPastEnd && (token.action !== "close" || !this.#hyperlink))
      return;
    if (token.action === "open") {
      this.#settleHyperlink(), this.#openHyperlink(token);
      return;
    }
    if (this.#hyperlink?.phase === "pending") {
      this.#settleHyperlink();
      return;
    }
    if (this.#hyperlink = void 0, this.#phase === "emitting")
      this.#output.push(token.code);
  }
  begin() {
    if (this.#phase === "emitting")
      return;
    if (this.#phase = "emitting", this.#output.push(...this.#styles.values()), this.#hyperlink)
      this.#openHyperlink(this.#hyperlink.token);
  }
  write(token, isPastEnd = !1) {
    switch (token.type) {
      case "sgr": {
        this.#writeSgr(token, isPastEnd);
        break;
      }
      case "hyperlink": {
        this.#writeHyperlink(token, isPastEnd);
        break;
      }
      case "control": {
        if (!isPastEnd && this.#phase === "emitting")
          this.#output.push(token.code);
        break;
      }
      case "text": {
        this.#writeText(token.value);
        break;
      }
      case "character": {
        if (token.parts)
          for (let part of token.parts)
            this.write(part);
        else
          this.#writeText(token.value);
        break;
      }
      default:
        break;
    }
  }
  discardPending() {
    if (this.#hyperlink?.phase !== "visible")
      this.#settleHyperlink();
    if (!this.#checkpoint)
      return;
    this.#output.length = this.#checkpoint.outputLength, this.#styles = this.#checkpoint.styles, this.#hyperlink = this.#checkpoint.hyperlink, this.#checkpoint = void 0;
  }
  finish() {
    if (this.#phase === "before")
      return "";
    return this.#settleHyperlink(), this.#output.push(...[...this.#styles.keys()].toReversed()), this.#output.join("");
  }
}
function sliceAnsi(string, start, end) {
  if (end <= start || string.length === 0)
    return "";
  let output = new SliceOutput, position = 0;
  for (let token of tokenizeAnsi(string, { endCharacter: end })) {
    let isPastEnd = end !== void 0 && position >= end;
    if (token.type === "character") {
      if (isPastEnd || end !== void 0 && position + token.visibleWidth > end) {
        output.discardPending();
        break;
      }
      if (position >= start)
        output.begin();
      output.write(token), position += token.visibleWidth;
    } else
      output.write(token, isPastEnd);
  }
  return output.finish();
}

// viewer/node_modules/cli-truncate/index.js
var validPositions = /* @__PURE__ */ new Set(["start", "middle", "end"]);
function getVisibleColumns(text) {
  let visibleColumns = [];
  for (let { segment } of new Intl.Segmenter().segment(stripAnsi(text))) {
    let width = stringWidth(segment);
    for (let column = 0;column < width; column++)
      visibleColumns.push(column === 0 ? segment : "");
  }
  return visibleColumns;
}
function getIndexOfNearestSpace(visibleColumns, wantedIndex, shouldSearchRight) {
  if (shouldSearchRight && visibleColumns[wantedIndex - 1] === " ")
    return wantedIndex;
  let direction = shouldSearchRight ? 1 : -1;
  for (let index = 0;index <= 3; index++) {
    let finalIndex = wantedIndex + index * direction, keptColumns = shouldSearchRight ? visibleColumns.slice(finalIndex) : visibleColumns.slice(0, finalIndex);
    if (visibleColumns[finalIndex] === " " && keptColumns.join("").trim() !== "")
      return finalIndex;
  }
  return wantedIndex;
}
function getIndexAfterSpaces(visibleColumns, index) {
  while (visibleColumns[index] === " ")
    index++;
  return index;
}
function validateInput(text, columns, position, truncationCharacter) {
  if (typeof text !== "string")
    throw TypeError(`Expected \`input\` to be a string, got ${typeof text}`);
  if (typeof columns !== "number")
    throw TypeError(`Expected \`columns\` to be a number, got ${typeof columns}`);
  if (!Number.isFinite(columns))
    throw TypeError(`Expected \`columns\` to be a finite number, got ${columns}`);
  if (!validPositions.has(position))
    throw TypeError(`Expected \`options.position\` to be either \`start\`, \`middle\` or \`end\`, got ${position}`);
  if (typeof truncationCharacter !== "string")
    throw TypeError(`Expected \`options.truncationCharacter\` to be a string, got ${typeof truncationCharacter}`);
}
function cliTruncate(text, columns, options = {}) {
  let {
    position = "end",
    preferTruncationOnSpace = !1,
    truncationCharacter = "…"
  } = options;
  if (validateInput(text, columns, position, truncationCharacter), columns = Math.floor(columns), columns < 1)
    return "";
  let length = stringWidth(text);
  if (length <= columns)
    return text;
  let truncationWidth = stringWidth(truncationCharacter);
  if (truncationWidth >= columns)
    return sliceAnsi(truncationCharacter, 0, columns);
  let visibleColumns = preferTruncationOnSpace ? getVisibleColumns(text) : void 0, ANSI = {
    ESC: 27,
    LEFT_BRACKET: 91,
    LETTER_M: 109
  }, isSgrParameter = (code) => code >= 48 && code <= 57 || code === 58 || code === 59;
  function leadingSgrSpanEndIndex(string) {
    let index = 0;
    while (index + 2 < string.length && string.codePointAt(index) === ANSI.ESC && string.codePointAt(index + 1) === ANSI.LEFT_BRACKET) {
      let j = index + 2;
      while (j < string.length && isSgrParameter(string.codePointAt(j)))
        j++;
      if (j < string.length && string.codePointAt(j) === ANSI.LETTER_M) {
        index = j + 1;
        continue;
      }
      break;
    }
    return index;
  }
  function trailingSgrSpanStartIndex(string) {
    let start = string.length;
    while (start > 1 && string.codePointAt(start - 1) === ANSI.LETTER_M) {
      let j = start - 2;
      while (j >= 0 && isSgrParameter(string.codePointAt(j)))
        j--;
      if (j >= 1 && string.codePointAt(j - 1) === ANSI.ESC && string.codePointAt(j) === ANSI.LEFT_BRACKET) {
        start = j - 1;
        continue;
      }
      break;
    }
    return start;
  }
  function appendWithInheritedStyleFromEnd(visible, suffix) {
    let start = trailingSgrSpanStartIndex(visible);
    return start === visible.length ? visible + suffix : visible.slice(0, start) + suffix + visible.slice(start);
  }
  function prependWithInheritedStyleFromStart(prefix, visible) {
    let end = leadingSgrSpanEndIndex(visible);
    return end === 0 ? prefix + visible : visible.slice(0, end) + prefix + visible.slice(end);
  }
  function sliceLeft(width) {
    let end = preferTruncationOnSpace ? getIndexOfNearestSpace(visibleColumns, width) : width;
    return sliceAnsi(text, 0, end);
  }
  function sliceRight(width) {
    let start = length - width;
    if (preferTruncationOnSpace)
      start = getIndexAfterSpaces(visibleColumns, getIndexOfNearestSpace(visibleColumns, start, !0));
    return sliceAnsi(text, start, length);
  }
  function getSlices(available) {
    if (position === "start")
      return ["", sliceRight(available)];
    if (position === "end")
      return [sliceLeft(available), ""];
    let half = Math.min(Math.floor(columns / 2), available);
    return [sliceLeft(half), sliceRight(available - half)];
  }
  function truncate(marker) {
    let hasPadding = marker !== truncationCharacter, available = columns - (hasPadding ? stringWidth(marker) : truncationWidth);
    if (available < 1)
      return;
    let [left, right] = getSlices(available);
    if (hasPadding && stringWidth(stripAnsi(left + right).trim()) === 0)
      return;
    if (position === "start")
      return prependWithInheritedStyleFromStart(marker, right);
    return position === "end" ? appendWithInheritedStyleFromEnd(left, marker) : left + marker + right;
  }
  if (truncationCharacter !== "" && options.space) {
    let paddedCharacter = {
      start: `${truncationCharacter} `,
      middle: ` ${truncationCharacter} `,
      end: ` ${truncationCharacter}`
    }[position];
    return truncate(paddedCharacter) ?? truncate(truncationCharacter);
  }
  return truncate(truncationCharacter);
}

// viewer/node_modules/@alcalzone/ansi-tokenize/node_modules/ansi-styles/index.js
var wrapAnsi163 = (offset = 0) => (code) => `\x1B[${code + offset}m`, wrapAnsi2563 = (offset = 0) => (code) => `\x1B[${38 + offset};5;${code}m`, wrapAnsi16m3 = (offset = 0) => (red, green, blue) => `\x1B[${38 + offset};2;${red};${green};${blue}m`, styles3 = {
  modifier: {
    reset: [0, 0],
    bold: [1, 22],
    dim: [2, 22],
    italic: [3, 23],
    underline: [4, 24],
    overline: [53, 55],
    inverse: [7, 27],
    hidden: [8, 28],
    strikethrough: [9, 29]
  },
  color: {
    black: [30, 39],
    red: [31, 39],
    green: [32, 39],
    yellow: [33, 39],
    blue: [34, 39],
    magenta: [35, 39],
    cyan: [36, 39],
    white: [37, 39],
    blackBright: [90, 39],
    gray: [90, 39],
    grey: [90, 39],
    redBright: [91, 39],
    greenBright: [92, 39],
    yellowBright: [93, 39],
    blueBright: [94, 39],
    magentaBright: [95, 39],
    cyanBright: [96, 39],
    whiteBright: [97, 39]
  },
  bgColor: {
    bgBlack: [40, 49],
    bgRed: [41, 49],
    bgGreen: [42, 49],
    bgYellow: [43, 49],
    bgBlue: [44, 49],
    bgMagenta: [45, 49],
    bgCyan: [46, 49],
    bgWhite: [47, 49],
    bgBlackBright: [100, 49],
    bgGray: [100, 49],
    bgGrey: [100, 49],
    bgRedBright: [101, 49],
    bgGreenBright: [102, 49],
    bgYellowBright: [103, 49],
    bgBlueBright: [104, 49],
    bgMagentaBright: [105, 49],
    bgCyanBright: [106, 49],
    bgWhiteBright: [107, 49]
  }
}, modifierNames3 = Object.keys(styles3.modifier), foregroundColorNames3 = Object.keys(styles3.color), backgroundColorNames3 = Object.keys(styles3.bgColor), colorNames3 = [...foregroundColorNames3, ...backgroundColorNames3];
function assembleStyles3() {
  let codes = /* @__PURE__ */ new Map;
  for (let [groupName, group] of Object.entries(styles3)) {
    for (let [styleName, style] of Object.entries(group))
      styles3[styleName] = {
        open: `\x1B[${style[0]}m`,
        close: `\x1B[${style[1]}m`
      }, group[styleName] = styles3[styleName], codes.set(style[0], style[1]);
    Object.defineProperty(styles3, groupName, {
      value: group,
      enumerable: !1
    });
  }
  return Object.defineProperty(styles3, "codes", {
    value: codes,
    enumerable: !1
  }), styles3.color.close = "\x1B[39m", styles3.bgColor.close = "\x1B[49m", styles3.color.ansi = wrapAnsi163(), styles3.color.ansi256 = wrapAnsi2563(), styles3.color.ansi16m = wrapAnsi16m3(), styles3.bgColor.ansi = wrapAnsi163(10), styles3.bgColor.ansi256 = wrapAnsi2563(10), styles3.bgColor.ansi16m = wrapAnsi16m3(10), Object.defineProperties(styles3, {
    rgbToAnsi256: {
      value(red, green, blue) {
        if (red === green && green === blue) {
          if (red < 8)
            return 16;
          if (red > 248)
            return 231;
          return Math.round((red - 8) / 247 * 24) + 232;
        }
        return 16 + 36 * Math.round(red / 255 * 5) + 6 * Math.round(green / 255 * 5) + Math.round(blue / 255 * 5);
      },
      enumerable: !1
    },
    hexToRgb: {
      value(hex) {
        let matches = /[a-f\d]{6}|[a-f\d]{3}/i.exec(hex.toString(16));
        if (!matches)
          return [0, 0, 0];
        let [colorString] = matches;
        if (colorString.length === 3)
          colorString = [...colorString].map((character) => character + character).join("");
        let integer = Number.parseInt(colorString, 16);
        return [
          integer >> 16 & 255,
          integer >> 8 & 255,
          integer & 255
        ];
      },
      enumerable: !1
    },
    hexToAnsi256: {
      value: (hex) => styles3.rgbToAnsi256(...styles3.hexToRgb(hex)),
      enumerable: !1
    },
    ansi256ToAnsi: {
      value(code) {
        if (code < 8)
          return 30 + code;
        if (code < 16)
          return 90 + (code - 8);
        let red, green, blue;
        if (code >= 232)
          red = ((code - 232) * 10 + 8) / 255, green = red, blue = red;
        else {
          code -= 16;
          let remainder = code % 36;
          red = Math.floor(code / 36) / 5, green = Math.floor(remainder / 6) / 5, blue = remainder % 6 / 5;
        }
        let value = Math.max(red, green, blue) * 2;
        if (value === 0)
          return 30;
        let result = 30 + (Math.round(blue) << 2 | Math.round(green) << 1 | Math.round(red));
        if (value === 2)
          result += 60;
        return result;
      },
      enumerable: !1
    },
    rgbToAnsi: {
      value: (red, green, blue) => styles3.ansi256ToAnsi(styles3.rgbToAnsi256(red, green, blue)),
      enumerable: !1
    },
    hexToAnsi: {
      value: (hex) => styles3.ansi256ToAnsi(styles3.hexToAnsi256(hex)),
      enumerable: !1
    }
  }), styles3;
}
var ansiStyles3 = assembleStyles3(), ansi_styles_default3 = ansiStyles3;

// viewer/node_modules/@alcalzone/ansi-tokenize/build/consts.js
var CC_BEL = 7, CC_ESC = 27, CC_BACKSLASH = 92, CC_CSI = 91, CC_OSC = 93, CC_C1_ST = "".charCodeAt(0), CC_0 = 48, CC_9 = 57, CC_SEMI = 59, CC_M = 109, ESCAPES3 = /* @__PURE__ */ new Set([27, 155]), linkCodePrefix = "\x1B]8;", linkCodePrefixCharCodes = "\x1B]8;".split("").map((char) => char.charCodeAt(0));
var linkEndCode = "\x1B]8;;\x07", linkEndCodeST = "\x1B]8;;\x1B\\", linkEndCodeC1ST = `\x1B]8;;${""}`;

// viewer/node_modules/@alcalzone/ansi-tokenize/build/ansiCodes.js
var underlineColorEndCode = "\x1B[59m", endCodesSet = /* @__PURE__ */ new Set, endCodesMap = /* @__PURE__ */ new Map;
for (let [start, end] of ansi_styles_default3.codes)
  endCodesSet.add(ansi_styles_default3.color.ansi(end)), endCodesMap.set(ansi_styles_default3.color.ansi(start), ansi_styles_default3.color.ansi(end));
endCodesSet.add(underlineColorEndCode);
var linkEndCodes = /* @__PURE__ */ new Set([linkEndCode, linkEndCodeST, linkEndCodeC1ST]);
for (let code of linkEndCodes)
  endCodesSet.add(code);
function normalizeLinkEndCode(endCode) {
  return endCode.charCodeAt(1) === CC_OSC && linkEndCodes.has(endCode) ? linkEndCode : endCode;
}
function getEndCode(code) {
  if (endCodesSet.has(code))
    return code;
  if (endCodesMap.has(code))
    return endCodesMap.get(code);
  if (code.startsWith(linkCodePrefix)) {
    if (code.endsWith("\x1B\\"))
      return linkEndCodeST;
    if (code.endsWith(""))
      return linkEndCodeC1ST;
    return linkEndCode;
  }
  if (code = code.slice(2), code.startsWith("38"))
    return ansi_styles_default3.color.close;
  else if (code.startsWith("48"))
    return ansi_styles_default3.bgColor.close;
  else if (code.startsWith("58"))
    return underlineColorEndCode;
  let ret = ansi_styles_default3.codes.get(parseInt(code, 10));
  if (ret)
    return ansi_styles_default3.color.ansi(ret);
  else
    return ansi_styles_default3.reset.open;
}
function ansiCodesToString(codes) {
  return [...new Set(codes.map((code) => code.code))].join("");
}
function isIntensityCode(code) {
  return code.code === ansi_styles_default3.bold.open || code.code === ansi_styles_default3.dim.open;
}
// viewer/node_modules/@alcalzone/ansi-tokenize/build/reduce.js
function reduceAnsiCodes(codes) {
  return reduceAnsiCodesIncremental([], codes);
}
function reduceAnsiCodesIncremental(codes, newCodes) {
  let ret = [...codes];
  for (let code of newCodes)
    if (code.code === ansi_styles_default3.reset.open)
      ret = [];
    else if (endCodesSet.has(code.code)) {
      let endCode = normalizeLinkEndCode(code.code);
      ret = ret.filter((retCode) => normalizeLinkEndCode(retCode.endCode) !== endCode);
    } else if (isIntensityCode(code)) {
      if (!ret.find((retCode) => retCode.code === code.code && retCode.endCode === code.endCode))
        ret.push(code);
    } else {
      let endCode = normalizeLinkEndCode(code.endCode);
      ret = ret.filter((retCode) => normalizeLinkEndCode(retCode.endCode) !== endCode), ret.push(code);
    }
  return ret;
}

// viewer/node_modules/@alcalzone/ansi-tokenize/build/undo.js
function undoAnsiCodes(codes) {
  return reduceAnsiCodes(codes).reverse().map((code) => ({
    ...code,
    code: code.endCode
  }));
}

// viewer/node_modules/@alcalzone/ansi-tokenize/build/diff.js
function diffAnsiCodes(from, to) {
  let endCodesInTo = new Set(to.map((code) => normalizeLinkEndCode(code.endCode))), startCodesInTo = new Set(to.map((code) => code.code)), startCodesInFrom = new Set(from.map((code) => code.code)), stylesToUndo = from.filter((code) => {
    if (isIntensityCode(code))
      return !startCodesInTo.has(code.code);
    return !endCodesInTo.has(normalizeLinkEndCode(code.endCode));
  }), undoesIntensity = stylesToUndo.some(isIntensityCode);
  return [
    ...undoAnsiCodes(stylesToUndo),
    ...to.filter((code) => !startCodesInFrom.has(code.code) || undoesIntensity && isIntensityCode(code))
  ];
}
// viewer/node_modules/@alcalzone/ansi-tokenize/build/styledChars.js
function styledCharsFromTokens(tokens) {
  let codes = [], ret = [];
  for (let token of tokens)
    if (token.type === "ansi")
      codes = reduceAnsiCodesIncremental(codes, [token]);
    else if (token.type === "char")
      ret.push({
        ...token,
        styles: [...codes]
      });
  return ret;
}
function isSameStyle(from, to) {
  if (from === to)
    return !0;
  if (from.length !== to.length)
    return !1;
  for (let i = 0;i < from.length; i++)
    if (from[i].code !== to[i].code || from[i].endCode !== to[i].endCode)
      return !1;
  return !0;
}
function styledCharsToString(chars) {
  let ret = "";
  for (let i = 0;i < chars.length; i++) {
    let char = chars[i];
    if (i === 0)
      ret += ansiCodesToString(char.styles);
    else if (!isSameStyle(chars[i - 1].styles, char.styles))
      ret += ansiCodesToString(diffAnsiCodes(chars[i - 1].styles, char.styles));
    if (ret += char.value, i === chars.length - 1)
      ret += ansiCodesToString(diffAnsiCodes(char.styles, []));
  }
  return ret;
}
// viewer/node_modules/is-fullwidth-code-point/index.js
function isFullwidthCodePoint(codePoint) {
  if (!Number.isInteger(codePoint))
    return !1;
  return isFullwidth(codePoint) || isWide(codePoint);
}

// viewer/node_modules/@alcalzone/ansi-tokenize/build/tokenize.js
var segmenter3 = new Intl.Segmenter(void 0, { granularity: "grapheme" });
function isFullwidthGrapheme(grapheme, baseCodePoint) {
  if (isFullwidthCodePoint(baseCodePoint))
    return !0;
  if (grapheme.includes("️"))
    return !0;
  if (baseCodePoint >= 127462 && baseCodePoint <= 127487)
    return !0;
  return !1;
}
function parseLinkCode(string, offset) {
  string = string.slice(offset);
  for (let index = 1;index < linkCodePrefixCharCodes.length; index++)
    if (string.charCodeAt(index) !== linkCodePrefixCharCodes[index])
      return;
  let paramsEndIndex = string.indexOf(";", linkCodePrefix.length);
  if (paramsEndIndex === -1)
    return;
  let endIndex = findOSCTerminatorIndex(string, paramsEndIndex + 1);
  if (endIndex === -1)
    return;
  return string.slice(0, endIndex + 1);
}
function parseOSCSequence(string, offset) {
  string = string.slice(offset);
  let endIndex = findOSCTerminatorIndex(string, 2);
  if (endIndex === -1)
    return;
  return string.slice(0, endIndex + 1);
}
function findOSCTerminatorIndex(string, startIndex) {
  for (let i = startIndex;i < string.length; i++) {
    let ch = string.charCodeAt(i);
    if (ch === CC_BEL)
      return i;
    if (ch === CC_C1_ST)
      return i;
    if (ch === CC_ESC && i + 1 < string.length && string.charCodeAt(i + 1) === CC_BACKSLASH)
      return i + 1;
  }
  return -1;
}
function findSGRSequenceEndIndex(str) {
  for (let index = 2;index < str.length; index++) {
    let charCode = str.charCodeAt(index);
    if (charCode === CC_M)
      return index;
    if (charCode === CC_SEMI)
      continue;
    if (charCode >= CC_0 && charCode <= CC_9)
      continue;
    break;
  }
  return -1;
}
function parseSGRSequence(string, offset) {
  string = string.slice(offset);
  let endIndex = findSGRSequenceEndIndex(string);
  if (endIndex === -1)
    return;
  return string.slice(0, endIndex + 1);
}
function splitCompoundSGRSequences(code) {
  if (!code.includes(";"))
    return [code];
  let codeParts = code.slice(2, -1).split(";"), ret = [];
  for (let i = 0;i < codeParts.length; i++) {
    let rawCode = codeParts[i];
    if (rawCode === "38" || rawCode === "48" || rawCode === "58") {
      if (i + 2 < codeParts.length && codeParts[i + 1] === "5") {
        ret.push(codeParts.slice(i, i + 3).join(";")), i += 2;
        continue;
      } else if (i + 4 < codeParts.length && codeParts[i + 1] === "2") {
        ret.push(codeParts.slice(i, i + 5).join(";")), i += 4;
        continue;
      }
    }
    ret.push(rawCode);
  }
  return ret.map((part) => `\x1B[${part}m`);
}
function tokenize(str, endChar = Number.POSITIVE_INFINITY) {
  let ret = [], visible = 0, codeEndIndex = 0;
  for (let { segment, index } of segmenter3.segment(str)) {
    if (index < codeEndIndex)
      continue;
    let codePoint = segment.codePointAt(0);
    if (ESCAPES3.has(codePoint)) {
      let code, nextCodePoint = str.codePointAt(index + 1);
      if (nextCodePoint === CC_OSC) {
        if (code = parseLinkCode(str, index), code)
          ret.push({
            type: "ansi",
            code,
            endCode: getEndCode(code)
          });
        else if (code = parseOSCSequence(str, index), code)
          ret.push({
            type: "control",
            code
          });
      } else if (nextCodePoint === CC_CSI) {
        if (code = parseSGRSequence(str, index), code) {
          let codes = splitCompoundSGRSequences(code);
          for (let individualCode of codes)
            ret.push({
              type: "ansi",
              code: individualCode,
              endCode: getEndCode(individualCode)
            });
        }
      }
      if (code) {
        codeEndIndex = index + code.length;
        continue;
      }
    }
    let fullWidth = isFullwidthGrapheme(segment, codePoint);
    if (ret.push({
      type: "char",
      value: segment,
      fullWidth
    }), visible += fullWidth ? 2 : 1, visible >= endChar)
      break;
  }
  return ret;
}
// viewer/node_modules/ink/build/wrap-text.js
var wrapTextCache = new QuickLRU({ maxSize: 4096 }), wrapText = (text, maxWidth, wrapType) => {
  if (maxWidth <= 0 && (wrapType === "wrap" || wrapType === "hard"))
    return text;
  if (maxWidth > 0 && maxWidth < 1)
    maxWidth = 1;
  let cacheKey = `${maxWidth}\x00${String(wrapType)}\x00${text}`, cachedText = wrapTextCache.get(cacheKey);
  if (cachedText !== void 0)
    return cachedText;
  let wrappedText = text;
  if (wrapType === "wrap")
    wrappedText = wrapAnsi(text, maxWidth, {
      trim: !1,
      hard: !0
    });
  else if (wrapType === "hard")
    wrappedText = wrapAnsi(text, maxWidth, {
      trim: !1,
      hard: !0,
      wordWrap: !1
    });
  else if (wrapType.startsWith("truncate")) {
    let position = "end";
    if (wrapType === "truncate-middle")
      position = "middle";
    else if (wrapType === "truncate-start")
      position = "start";
    let lines = [text];
    if (text.includes(`
`)) {
      let styledLines = [[]];
      for (let character of styledCharsFromTokens(tokenize(text)))
        if (character.value === `
`)
          styledLines.push([]);
        else
          styledLines.at(-1).push(character);
      lines = styledLines.map((line) => styledCharsToString(line));
    }
    wrappedText = lines.map((line) => cliTruncate(line, maxWidth, { position })).join(`
`);
  }
  return wrapTextCache.set(cacheKey, wrappedText), wrappedText;
}, wrap_text_default = wrapText;

// viewer/node_modules/ink/build/ansi-tokenizer.js
var isCsiParameterCharacter2 = (character) => {
  let codePoint = character.codePointAt(0);
  return codePoint !== void 0 && codePoint >= 48 && codePoint <= 63;
}, isCsiIntermediateCharacter2 = (character) => {
  let codePoint = character.codePointAt(0);
  return codePoint !== void 0 && codePoint >= 32 && codePoint <= 47;
}, isCsiFinalCharacter2 = (character) => {
  let codePoint = character.codePointAt(0);
  return codePoint !== void 0 && codePoint >= 64 && codePoint <= 126;
}, isEscapeIntermediateCharacter = (character) => {
  let codePoint = character.codePointAt(0);
  return codePoint !== void 0 && codePoint >= 32 && codePoint <= 47;
}, isEscapeFinalCharacter = (character) => {
  let codePoint = character.codePointAt(0);
  return codePoint !== void 0 && codePoint >= 48 && codePoint <= 126;
}, isC1ControlCharacter = (character) => {
  let codePoint = character.codePointAt(0);
  return codePoint !== void 0 && codePoint >= 128 && codePoint <= 159;
}, readCsiSequence = (text, fromIndex) => {
  let index = fromIndex;
  while (index < text.length) {
    let character = text[index];
    if (!isCsiParameterCharacter2(character))
      break;
    index++;
  }
  let parameterString = text.slice(fromIndex, index), intermediateStartIndex = index;
  while (index < text.length) {
    let character = text[index];
    if (!isCsiIntermediateCharacter2(character))
      break;
    index++;
  }
  let intermediateString = text.slice(intermediateStartIndex, index), finalCharacter = text[index];
  if (finalCharacter === void 0 || !isCsiFinalCharacter2(finalCharacter))
    return;
  return {
    endIndex: index + 1,
    parameterString,
    intermediateString,
    finalCharacter
  };
}, findControlStringTerminatorIndex = (text, fromIndex, isBellTerminatorAllowed) => {
  for (let index = fromIndex;index < text.length; index++) {
    let character = text[index];
    if (isBellTerminatorAllowed && character === "\x07")
      return index + 1;
    if (character === "")
      return index + 1;
    if (character !== "\x1B")
      continue;
    let followingCharacter = text[index + 1];
    if (followingCharacter === "\x1B") {
      index++;
      continue;
    }
    if (followingCharacter === "\\")
      return index + 2;
  }
  return;
}, readEscapeSequence = (text, fromIndex) => {
  let index = fromIndex;
  while (index < text.length) {
    let character = text[index];
    if (!isEscapeIntermediateCharacter(character))
      break;
    index++;
  }
  let intermediateString = text.slice(fromIndex, index), finalCharacter = text[index];
  if (finalCharacter === void 0 || !isEscapeFinalCharacter(finalCharacter))
    return;
  return {
    endIndex: index + 1,
    intermediateString,
    finalCharacter
  };
}, getControlStringFromEscapeIntroducer = (character) => {
  switch (character) {
    case "]":
      return { type: "osc", allowBellTerminator: !0 };
    case "P":
      return { type: "dcs", allowBellTerminator: !1 };
    case "^":
      return { type: "pm", allowBellTerminator: !1 };
    case "_":
      return { type: "apc", allowBellTerminator: !1 };
    case "X":
      return { type: "sos", allowBellTerminator: !1 };
    default:
      return;
  }
}, getControlStringFromC1Introducer = (character) => {
  switch (character) {
    case "":
      return { type: "osc", allowBellTerminator: !0 };
    case "":
      return { type: "dcs", allowBellTerminator: !1 };
    case "":
      return { type: "pm", allowBellTerminator: !1 };
    case "":
      return { type: "apc", allowBellTerminator: !1 };
    case "":
      return { type: "sos", allowBellTerminator: !1 };
    default:
      return;
  }
}, hasAnsiControlCharacters = (text) => {
  if (text.includes("\x1B"))
    return !0;
  for (let character of text)
    if (isC1ControlCharacter(character))
      return !0;
  return !1;
}, malformedFromIndex = (tokens, text, textStartIndex, fromIndex) => {
  if (fromIndex > textStartIndex)
    tokens.push({ type: "text", value: text.slice(textStartIndex, fromIndex) });
  return tokens.push({ type: "invalid", value: text.slice(fromIndex) }), tokens;
}, tokenizeAnsi2 = (text) => {
  if (!hasAnsiControlCharacters(text))
    return [{ type: "text", value: text }];
  let tokens = [], textStartIndex = 0;
  for (let index = 0;index < text.length; ) {
    let character = text[index];
    if (character === void 0)
      break;
    if (character === "\x1B") {
      let followingCharacter = text[index + 1];
      if (followingCharacter === void 0)
        return malformedFromIndex(tokens, text, textStartIndex, index);
      if (followingCharacter === "[") {
        let csiSequence = readCsiSequence(text, index + 2);
        if (csiSequence === void 0)
          return malformedFromIndex(tokens, text, textStartIndex, index);
        if (index > textStartIndex)
          tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
        tokens.push({
          type: "csi",
          value: text.slice(index, csiSequence.endIndex),
          parameterString: csiSequence.parameterString,
          intermediateString: csiSequence.intermediateString,
          finalCharacter: csiSequence.finalCharacter
        }), index = csiSequence.endIndex, textStartIndex = index;
        continue;
      }
      let escapeControlString = getControlStringFromEscapeIntroducer(followingCharacter);
      if (escapeControlString !== void 0) {
        let controlStringTerminatorIndex = findControlStringTerminatorIndex(text, index + 2, escapeControlString.allowBellTerminator);
        if (controlStringTerminatorIndex === void 0)
          return malformedFromIndex(tokens, text, textStartIndex, index);
        if (index > textStartIndex)
          tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
        tokens.push({
          type: escapeControlString.type,
          value: text.slice(index, controlStringTerminatorIndex)
        }), index = controlStringTerminatorIndex, textStartIndex = index;
        continue;
      }
      let escapeSequence = readEscapeSequence(text, index + 1);
      if (escapeSequence === void 0) {
        if (isEscapeIntermediateCharacter(followingCharacter))
          return malformedFromIndex(tokens, text, textStartIndex, index);
        if (index > textStartIndex)
          tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
        index++, textStartIndex = index;
        continue;
      }
      if (index > textStartIndex)
        tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
      tokens.push({
        type: "esc",
        value: text.slice(index, escapeSequence.endIndex),
        intermediateString: escapeSequence.intermediateString,
        finalCharacter: escapeSequence.finalCharacter
      }), index = escapeSequence.endIndex, textStartIndex = index;
      continue;
    }
    if (character === "") {
      let csiSequence = readCsiSequence(text, index + 1);
      if (csiSequence === void 0)
        return malformedFromIndex(tokens, text, textStartIndex, index);
      if (index > textStartIndex)
        tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
      tokens.push({
        type: "csi",
        value: text.slice(index, csiSequence.endIndex),
        parameterString: csiSequence.parameterString,
        intermediateString: csiSequence.intermediateString,
        finalCharacter: csiSequence.finalCharacter
      }), index = csiSequence.endIndex, textStartIndex = index;
      continue;
    }
    let c1ControlString = getControlStringFromC1Introducer(character);
    if (c1ControlString !== void 0) {
      let controlStringTerminatorIndex = findControlStringTerminatorIndex(text, index + 1, c1ControlString.allowBellTerminator);
      if (controlStringTerminatorIndex === void 0)
        return malformedFromIndex(tokens, text, textStartIndex, index);
      if (index > textStartIndex)
        tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
      tokens.push({
        type: c1ControlString.type,
        value: text.slice(index, controlStringTerminatorIndex)
      }), index = controlStringTerminatorIndex, textStartIndex = index;
      continue;
    }
    if (character === "") {
      if (index > textStartIndex)
        tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
      tokens.push({ type: "st", value: character }), index++, textStartIndex = index;
      continue;
    }
    if (isC1ControlCharacter(character)) {
      if (index > textStartIndex)
        tokens.push({ type: "text", value: text.slice(textStartIndex, index) });
      tokens.push({ type: "c1", value: character }), index++, textStartIndex = index;
      continue;
    }
    index++;
  }
  if (textStartIndex < text.length)
    tokens.push({ type: "text", value: text.slice(textStartIndex) });
  return tokens;
};

// viewer/node_modules/ink/build/sanitize-ansi.js
var sgrParametersRegex = /^[\d:;]*$/, controlCharactersRegex = /(?![\t\n])\p{Control}/gu, leadingMarksRegex = /^\p{Mark}+/u, normalizeParameter = (parameter) => {
  let parts = parameter.split(":");
  if (parts.length === 1)
    return parameter;
  if (parts[0] === "4")
    return parts[1] === "0" || parts[1] === "" ? "24" : "4";
  if (parts[0] !== "38" && parts[0] !== "48")
    return;
  if (parts[1] === "5" && parts.length === 3)
    return parts.join(";");
  if (parts[1] === "2") {
    if (parts.length === 6 && (parts[2] === "" || parts[2] === "0"))
      parts.splice(2, 1);
    if (parts.length === 5)
      return parts.join(";");
  }
  return;
}, sanitizeAnsi = (text) => {
  if (!hasAnsiControlCharacters(text))
    return text.replaceAll(controlCharactersRegex, "");
  let output = "", pendingStyles = "";
  for (let token of tokenizeAnsi2(text)) {
    if (token.type === "text") {
      let value = token.value.replaceAll(controlCharactersRegex, ""), marks = leadingMarksRegex.exec(value)?.[0] ?? "";
      if (output += marks, value.length > marks.length)
        output += pendingStyles + value.slice(marks.length), pendingStyles = "";
      continue;
    }
    if (token.type === "osc") {
      output += pendingStyles + token.value, pendingStyles = "";
      continue;
    }
    if (token.type !== "csi" || token.finalCharacter !== "m" || token.intermediateString !== "" || !sgrParametersRegex.test(token.parameterString))
      continue;
    let parameters = token.parameterString.split(";").map((parameter) => normalizeParameter(parameter)).filter((parameter) => parameter !== void 0);
    if (parameters.length > 0)
      pendingStyles += `\x1B[${parameters.join(";")}m`;
  }
  return output + pendingStyles;
}, sanitize_ansi_default = sanitizeAnsi;

// viewer/node_modules/ink/build/squash-text-nodes.js
var squashTextNodes = (node) => {
  let text = "";
  for (let childNode of node.childNodes) {
    let nodeText = "";
    if (childNode.nodeName === "#text")
      nodeText = childNode.nodeValue;
    else {
      if (childNode.isHidden)
        continue;
      if (childNode.nodeName === "ink-text" || childNode.nodeName === "ink-virtual-text")
        nodeText = squashTextNodes(childNode);
      if (nodeText.length > 0 && typeof childNode.internal_transform === "function") {
        let transform = childNode.internal_transform;
        nodeText = nodeText.split(`
`).map((line, lineIndex) => transform(line, lineIndex)).join(`
`);
      }
    }
    text += nodeText;
  }
  if (text = sanitize_ansi_default(text.replaceAll(`\r
`, `
`)), text = text.replaceAll("", "\x1B[").replaceAll("", "\x1B]").replaceAll("", "\x1B\\"), node.nodeName === "ink-text" && text.includes("\t"))
    text = wrapAnsi(text, 1 / 0, { trim: !1 });
  return text;
}, squash_text_nodes_default = squashTextNodes;

// viewer/node_modules/ink/build/dom.js
var createNode = (nodeName) => {
  let node = {
    nodeName,
    style: {},
    attributes: {},
    childNodes: [],
    parentNode: void 0,
    yogaNode: nodeName === "ink-virtual-text" ? void 0 : src_default.Node.create(),
    internal_accessibility: {}
  };
  if (nodeName === "ink-text")
    node.yogaNode?.setMeasureFunc(measureTextNode.bind(null, node));
  return node;
}, appendChildNode = (node, childNode) => {
  if (childNode.parentNode)
    removeChildNode(childNode.parentNode, childNode);
  if (childNode.parentNode = node, node.childNodes.push(childNode), childNode.yogaNode)
    node.yogaNode?.insertChild(childNode.yogaNode, node.yogaNode.getChildCount());
  if (node.nodeName === "ink-text" || node.nodeName === "ink-virtual-text")
    markNodeAsDirty(node);
}, insertBeforeNode = (node, newChildNode, beforeChildNode) => {
  if (newChildNode.parentNode)
    removeChildNode(newChildNode.parentNode, newChildNode);
  newChildNode.parentNode = node;
  let index = node.childNodes.indexOf(beforeChildNode);
  if (index >= 0) {
    if (node.childNodes.splice(index, 0, newChildNode), newChildNode.yogaNode)
      node.yogaNode?.insertChild(newChildNode.yogaNode, index);
  } else if (node.childNodes.push(newChildNode), newChildNode.yogaNode)
    node.yogaNode?.insertChild(newChildNode.yogaNode, node.yogaNode.getChildCount());
  if (node.nodeName === "ink-text" || node.nodeName === "ink-virtual-text")
    markNodeAsDirty(node);
}, removeChildNode = (node, removedNode) => {
  if (removedNode.yogaNode)
    removedNode.parentNode?.yogaNode?.removeChild(removedNode.yogaNode);
  removedNode.parentNode = void 0;
  let index = node.childNodes.indexOf(removedNode);
  if (index >= 0)
    node.childNodes.splice(index, 1);
  if (node.nodeName === "ink-text" || node.nodeName === "ink-virtual-text")
    markNodeAsDirty(node);
}, nullifyYogaNodes = (node) => {
  if (node.yogaNode = void 0, node.nodeName !== "#text")
    for (let childNode of node.childNodes)
      nullifyYogaNodes(childNode);
}, freeYogaSubtree = (removedNode) => {
  removedNode.yogaNode?.unsetMeasureFunc(), removedNode.yogaNode?.freeRecursive(), nullifyYogaNodes(removedNode);
}, setAttribute = (node, key, value) => {
  if (key === "internal_accessibility") {
    node.internal_accessibility = value;
    return;
  }
  node.attributes[key] = value;
}, setTransform = (node, transform) => {
  if (node.internal_transform = transform, node.nodeName === "ink-virtual-text")
    markNodeAsDirty(node);
}, setStyle = (node, style) => {
  if (node.nodeName === "ink-text" && node.style.textWrap !== style?.textWrap)
    node.yogaNode?.markDirty();
  node.style = style ?? {};
}, createTextNode = (text) => {
  let node = {
    nodeName: "#text",
    nodeValue: text,
    yogaNode: void 0,
    parentNode: void 0,
    style: {}
  };
  return setTextNodeValue(node, text), node;
}, measureTextNode = function(node, width, widthMode) {
  let text = node.nodeName === "#text" ? node.nodeValue : squash_text_nodes_default(node), dimensions = measure_text_default(text);
  if (widthMode === src_default.MEASURE_MODE_UNDEFINED || dimensions.width <= width)
    return dimensions;
  let textWrap = node.style?.textWrap ?? "wrap", wrappedText = wrap_text_default(text, width, textWrap), wrappedDimensions = measure_text_default(wrappedText);
  return textWrap.startsWith("truncate") ? { width, height: wrappedDimensions.height } : wrappedDimensions;
}, findClosestYogaNode = (node) => node?.parentNode ? node.yogaNode ?? findClosestYogaNode(node.parentNode) : void 0, markNodeAsDirty = (node) => {
  findClosestYogaNode(node)?.markDirty();
}, setNodeHidden = (node, isHidden) => {
  if (node.isHidden = isHidden, node.yogaNode?.setDisplay(isHidden || node.style.display === "none" ? src_default.DISPLAY_NONE : src_default.DISPLAY_FLEX), node.nodeName === "ink-virtual-text")
    markNodeAsDirty(node);
}, setTextNodeValue = (node, text) => {
  if (typeof text !== "string")
    text = String(text);
  node.nodeValue = text, markNodeAsDirty(node);
};
var emitLayoutListeners = (rootNode) => {
  if (rootNode.nodeName !== "ink-root" || !rootNode.internal_layoutListeners)
    return;
  for (let listener of rootNode.internal_layoutListeners)
    listener();
};

// viewer/node_modules/ink/build/styles.js
var positionEdges = [
  ["top", src_default.EDGE_TOP],
  ["right", src_default.EDGE_RIGHT],
  ["bottom", src_default.EDGE_BOTTOM],
  ["left", src_default.EDGE_LEFT]
], applyPositionStyles = (node, style) => {
  if ("position" in style) {
    let positionType = src_default.POSITION_TYPE_RELATIVE;
    if (style.position === "absolute")
      positionType = src_default.POSITION_TYPE_ABSOLUTE;
    else if (style.position === "static")
      positionType = src_default.POSITION_TYPE_STATIC;
    node.setPositionType(positionType);
  }
  for (let [property, edge] of positionEdges) {
    if (!Object.hasOwn(style, property))
      continue;
    let value = style[property];
    if (typeof value === "string") {
      node.setPositionPercent(edge, Number.parseFloat(value));
      continue;
    }
    node.setPosition(edge, value);
  }
}, applyMarginStyles = (node, style) => {
  if ("margin" in style)
    node.setMargin(src_default.EDGE_ALL, style.margin ?? 0);
  if ("marginX" in style)
    node.setMargin(src_default.EDGE_HORIZONTAL, style.marginX);
  if ("marginY" in style)
    node.setMargin(src_default.EDGE_VERTICAL, style.marginY);
  if ("marginLeft" in style)
    node.setMargin(src_default.EDGE_START, style.marginLeft);
  if ("marginRight" in style)
    node.setMargin(src_default.EDGE_END, style.marginRight);
  if ("marginTop" in style)
    node.setMargin(src_default.EDGE_TOP, style.marginTop);
  if ("marginBottom" in style)
    node.setMargin(src_default.EDGE_BOTTOM, style.marginBottom);
}, applyPaddingStyles = (node, style) => {
  if ("padding" in style)
    node.setPadding(src_default.EDGE_ALL, style.padding ?? 0);
  if ("paddingX" in style)
    node.setPadding(src_default.EDGE_HORIZONTAL, style.paddingX);
  if ("paddingY" in style)
    node.setPadding(src_default.EDGE_VERTICAL, style.paddingY);
  if ("paddingLeft" in style)
    node.setPadding(src_default.EDGE_LEFT, style.paddingLeft);
  if ("paddingRight" in style)
    node.setPadding(src_default.EDGE_RIGHT, style.paddingRight);
  if ("paddingTop" in style)
    node.setPadding(src_default.EDGE_TOP, style.paddingTop);
  if ("paddingBottom" in style)
    node.setPadding(src_default.EDGE_BOTTOM, style.paddingBottom);
}, flexWrapValues = /* @__PURE__ */ new Map([
  ["nowrap", src_default.WRAP_NO_WRAP],
  ["wrap", src_default.WRAP_WRAP],
  ["wrap-reverse", src_default.WRAP_WRAP_REVERSE]
]), flexDirectionValues = /* @__PURE__ */ new Map([
  ["row", src_default.FLEX_DIRECTION_ROW],
  ["row-reverse", src_default.FLEX_DIRECTION_ROW_REVERSE],
  ["column", src_default.FLEX_DIRECTION_COLUMN],
  ["column-reverse", src_default.FLEX_DIRECTION_COLUMN_REVERSE]
]), alignItemsValues = /* @__PURE__ */ new Map([
  ["stretch", src_default.ALIGN_STRETCH],
  ["flex-start", src_default.ALIGN_FLEX_START],
  ["center", src_default.ALIGN_CENTER],
  ["flex-end", src_default.ALIGN_FLEX_END],
  ["baseline", src_default.ALIGN_BASELINE]
]), alignSelfValues = /* @__PURE__ */ new Map([
  ["auto", src_default.ALIGN_AUTO],
  ["flex-start", src_default.ALIGN_FLEX_START],
  ["center", src_default.ALIGN_CENTER],
  ["flex-end", src_default.ALIGN_FLEX_END],
  ["stretch", src_default.ALIGN_STRETCH],
  ["baseline", src_default.ALIGN_BASELINE]
]), alignContentValues = /* @__PURE__ */ new Map([
  ["flex-start", src_default.ALIGN_FLEX_START],
  ["center", src_default.ALIGN_CENTER],
  ["flex-end", src_default.ALIGN_FLEX_END],
  ["space-between", src_default.ALIGN_SPACE_BETWEEN],
  ["space-around", src_default.ALIGN_SPACE_AROUND],
  ["space-evenly", src_default.ALIGN_SPACE_EVENLY],
  ["stretch", src_default.ALIGN_STRETCH]
]), justifyContentValues = /* @__PURE__ */ new Map([
  ["flex-start", src_default.JUSTIFY_FLEX_START],
  ["center", src_default.JUSTIFY_CENTER],
  ["flex-end", src_default.JUSTIFY_FLEX_END],
  ["space-between", src_default.JUSTIFY_SPACE_BETWEEN],
  ["space-around", src_default.JUSTIFY_SPACE_AROUND],
  ["space-evenly", src_default.JUSTIFY_SPACE_EVENLY]
]), applyFlexStyles = (node, style) => {
  if ("flexGrow" in style)
    node.setFlexGrow(style.flexGrow ?? 0);
  if ("flexShrink" in style)
    node.setFlexShrink(typeof style.flexShrink === "number" ? style.flexShrink : 1);
  if ("flexWrap" in style) {
    let flexWrap = flexWrapValues.get(style.flexWrap);
    if (flexWrap !== void 0)
      node.setFlexWrap(flexWrap);
  }
  if ("flexDirection" in style) {
    let flexDirection = flexDirectionValues.get(style.flexDirection);
    if (flexDirection !== void 0)
      node.setFlexDirection(flexDirection);
  }
  if ("flexBasis" in style)
    if (typeof style.flexBasis === "number")
      node.setFlexBasis(style.flexBasis);
    else if (typeof style.flexBasis === "string")
      node.setFlexBasisPercent(Number.parseFloat(style.flexBasis));
    else
      node.setFlexBasisAuto();
  if ("alignItems" in style) {
    let alignItems = style.alignItems ? alignItemsValues.get(style.alignItems) : src_default.ALIGN_STRETCH;
    if (alignItems !== void 0)
      node.setAlignItems(alignItems);
  }
  if ("alignSelf" in style) {
    let alignSelf = style.alignSelf ? alignSelfValues.get(style.alignSelf) : src_default.ALIGN_AUTO;
    if (alignSelf !== void 0)
      node.setAlignSelf(alignSelf);
  }
  if ("alignContent" in style) {
    let alignContent = style.alignContent ? alignContentValues.get(style.alignContent) : src_default.ALIGN_FLEX_START;
    if (alignContent !== void 0)
      node.setAlignContent(alignContent);
  }
  if (!("justifyContent" in style))
    return;
  let justifyContent = style.justifyContent ? justifyContentValues.get(style.justifyContent) : src_default.JUSTIFY_FLEX_START;
  if (justifyContent !== void 0)
    node.setJustifyContent(justifyContent);
}, applyDimensionStyles = (node, style) => {
  if ("width" in style)
    if (typeof style.width === "number")
      node.setWidth(style.width);
    else if (typeof style.width === "string")
      node.setWidthPercent(Number.parseFloat(style.width));
    else
      node.setWidthAuto();
  if ("height" in style)
    if (typeof style.height === "number")
      node.setHeight(style.height);
    else if (typeof style.height === "string")
      node.setHeightPercent(Number.parseFloat(style.height));
    else
      node.setHeightAuto();
  if ("minWidth" in style)
    node.setMinWidth(style.minWidth ?? 0);
  if ("minHeight" in style)
    if (typeof style.minHeight === "string")
      node.setMinHeightPercent(Number.parseFloat(style.minHeight));
    else
      node.setMinHeight(style.minHeight ?? 0);
  if ("maxWidth" in style)
    node.setMaxWidth(style.maxWidth);
  if ("maxHeight" in style)
    if (typeof style.maxHeight === "string")
      node.setMaxHeightPercent(Number.parseFloat(style.maxHeight));
    else
      node.setMaxHeight(style.maxHeight);
  if ("aspectRatio" in style)
    node.setAspectRatio(style.aspectRatio);
}, applyDisplayStyles = (node, style) => {
  if ("display" in style)
    node.setDisplay(style.display === "none" ? src_default.DISPLAY_NONE : src_default.DISPLAY_FLEX);
}, applyBorderStyles = (node, style, currentStyle) => {
  if (!(("borderStyle" in style) || ("borderTop" in style) || ("borderBottom" in style) || ("borderLeft" in style) || ("borderRight" in style)))
    return;
  let borderWidth = Boolean(currentStyle.borderStyle) ? 1 : 0;
  node.setBorder(src_default.EDGE_TOP, currentStyle.borderTop === !1 ? 0 : borderWidth), node.setBorder(src_default.EDGE_BOTTOM, currentStyle.borderBottom === !1 ? 0 : borderWidth), node.setBorder(src_default.EDGE_LEFT, currentStyle.borderLeft === !1 ? 0 : borderWidth), node.setBorder(src_default.EDGE_RIGHT, currentStyle.borderRight === !1 ? 0 : borderWidth);
}, applyGapStyles = (node, style) => {
  if ("gap" in style)
    node.setGap(src_default.GUTTER_ALL, style.gap ?? 0);
  if ("columnGap" in style)
    node.setGap(src_default.GUTTER_COLUMN, style.columnGap);
  if ("rowGap" in style)
    node.setGap(src_default.GUTTER_ROW, style.rowGap);
}, styles4 = (node, style = {}, currentStyle = style) => {
  applyPositionStyles(node, style), applyMarginStyles(node, style), applyPaddingStyles(node, style), applyFlexStyles(node, style), applyDimensionStyles(node, style), applyDisplayStyles(node, style), applyBorderStyles(node, style, currentStyle), applyGapStyles(node, style);
}, styles_default = styles4;

// viewer/node_modules/ink/build/reconciler.js
if (process4.env.DEV === "true") {
  let isDevtoolsInstalled = !1;
  try {
    import.meta.resolve("react-devtools-core"), isDevtoolsInstalled = !0;
  } catch {}
  if (isDevtoolsInstalled)
    await init_devtools().then(() => ({}));
}
var diff = (before, after) => {
  if (before === after)
    return;
  if (!before)
    return after;
  let changed = {}, hasChanges = !1;
  for (let key of Object.keys(before)) {
    if (!(after ? !Object.hasOwn(after, key) : !0))
      continue;
    changed[key] = void 0, hasChanges = !0;
  }
  if (after)
    for (let [key, value] of Object.entries(after)) {
      if (value === before[key])
        continue;
      changed[key] = value, hasChanges = !0;
    }
  return hasChanges ? changed : void 0;
}, findRootNode = (node) => {
  let current = node;
  while (current) {
    if (current.nodeName === "ink-root")
      return current;
    current = current.parentNode;
  }
  return;
}, clearStaticNodeIfContained = (rootNode, removedNode) => {
  if (!rootNode?.staticNode)
    return;
  let current = rootNode.staticNode;
  while (current) {
    if (current === removedNode) {
      rootNode.staticNode = void 0;
      return;
    }
    current = current.parentNode;
  }
}, findStaticNode = (node) => {
  if (node.internal_static)
    return node;
  for (let child of node.childNodes) {
    if (child.nodeName === "#text")
      continue;
    let staticNode = findStaticNode(child);
    if (staticNode)
      return staticNode;
  }
  return;
}, currentUpdatePriority = $NoEventPriority;
async function loadPackageJson() {
  let fs = await import("node:fs"), content = fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"), parsedContent = JSON.parse(content);
  return {
    name: parsedContent?.name,
    version: parsedContent?.version
  };
}
var packageInfo = {
  name: "ink",
  version: $version
};
if (process4.env.DEV === "true")
  try {
    let loaded = await loadPackageJson();
    packageInfo = {
      name: loaded.name === void 0 || loaded.name === "" ? packageInfo.name : loaded.name,
      version: loaded.version === void 0 || loaded.version === "" ? packageInfo.version : loaded.version
    };
  } catch (error) {
    console.warn("Failed to load package.json in development mode. Falling back to default renderer metadata.", error);
  }
var hostConfig = {
  getRootHostContext: () => ({
    isInsideText: !1
  }),
  prepareForCommit: () => null,
  preparePortalMount: () => null,
  clearContainer: () => !1,
  resetAfterCommit(rootNode) {
    let staticNode = findStaticNode(rootNode);
    if (rootNode.staticNode = staticNode, staticNode !== rootNode.previousStaticNode)
      rootNode.isStaticDirty = !0;
    if (typeof rootNode.onComputeLayout === "function")
      rootNode.onComputeLayout();
    if (emitLayoutListeners(rootNode), rootNode.staticNode !== rootNode.previousStaticNode) {
      if (rootNode.previousStaticNode = rootNode.staticNode, typeof rootNode.onStaticChange === "function")
        rootNode.onStaticChange();
    }
    if (rootNode.isStaticDirty) {
      if (rootNode.isStaticDirty = !1, typeof rootNode.onImmediateRender === "function")
        rootNode.onImmediateRender();
      return;
    }
    if (typeof rootNode.onRender === "function")
      rootNode.onRender();
  },
  getChildHostContext(parentHostContext, type) {
    let wasInsideText = parentHostContext.isInsideText, isInsideText = type === "ink-text" || type === "ink-virtual-text";
    return wasInsideText === isInsideText ? parentHostContext : { isInsideText };
  },
  shouldSetTextContent: () => !1,
  createInstance(originalType, newProps, _rootNode, hostContext) {
    if (originalType === "ink-box" && hostContext.isInsideText)
      throw Error("<Box> can’t be nested inside <Text> component");
    let type = originalType === "ink-text" && hostContext.isInsideText ? "ink-virtual-text" : originalType, node = createNode(type);
    for (let [key, value] of Object.entries(newProps)) {
      if (key === "children")
        continue;
      if (key === "style") {
        if (setStyle(node, value), node.yogaNode)
          styles_default(node.yogaNode, value);
        continue;
      }
      if (key === "internal_transform") {
        node.internal_transform = value;
        continue;
      }
      if (key === "internal_static") {
        node.internal_static = !0;
        continue;
      }
      setAttribute(node, key, value);
    }
    return node;
  },
  createTextInstance(text, _root, hostContext) {
    if (!hostContext.isInsideText)
      throw Error(`Text string "${text}" must be rendered inside <Text> component`);
    return createTextNode(text);
  },
  resetTextContent() {},
  hideTextInstance(node) {
    setTextNodeValue(node, "");
  },
  unhideTextInstance(node, text) {
    setTextNodeValue(node, text);
  },
  getPublicInstance: (instance) => instance,
  hideInstance(node) {
    setNodeHidden(node, !0);
  },
  unhideInstance(node) {
    setNodeHidden(node, !1);
  },
  appendInitialChild: appendChildNode,
  appendChild: appendChildNode,
  insertBefore: insertBeforeNode,
  finalizeInitialChildren() {
    return !1;
  },
  isPrimaryRenderer: !0,
  supportsMutation: !0,
  supportsPersistence: !1,
  supportsHydration: !1,
  supportsMicrotasks: !0,
  scheduleMicrotask: queueMicrotask,
  scheduleTimeout: setTimeout,
  cancelTimeout: clearTimeout,
  noTimeout: -1,
  beforeActiveInstanceBlur() {},
  afterActiveInstanceBlur() {},
  detachDeletedInstance() {},
  getInstanceFromNode: () => null,
  createFragmentInstance: () => null,
  prepareScopeUpdate() {},
  getInstanceFromScope: () => null,
  appendChildToContainer: appendChildNode,
  insertInContainerBefore: insertBeforeNode,
  removeChildFromContainer(node, removedNode) {
    clearStaticNodeIfContained(findRootNode(node), removedNode), removeChildNode(node, removedNode), freeYogaSubtree(removedNode);
  },
  commitUpdate(node, _type, oldProps, newProps) {
    if (node.internal_static) {
      let rootNode = findRootNode(node);
      if (rootNode)
        rootNode.isStaticDirty = !0;
    }
    let props = diff(oldProps, newProps), style = diff(oldProps.style, newProps.style);
    if (!props && !style)
      return;
    if (props)
      for (let [key, value] of Object.entries(props)) {
        if (key === "style") {
          setStyle(node, value);
          continue;
        }
        if (key === "internal_transform") {
          setTransform(node, value);
          continue;
        }
        if (key === "internal_static") {
          node.internal_static = !0;
          continue;
        }
        setAttribute(node, key, value);
      }
    if (style && node.yogaNode)
      styles_default(node.yogaNode, style, newProps.style ?? {});
  },
  commitTextUpdate(node, _oldText, newText) {
    setTextNodeValue(node, newText);
  },
  removeChild(node, removedNode) {
    clearStaticNodeIfContained(findRootNode(node), removedNode), removeChildNode(node, removedNode), freeYogaSubtree(removedNode);
  },
  setCurrentUpdatePriority(newPriority) {
    currentUpdatePriority = newPriority;
  },
  getCurrentUpdatePriority: () => currentUpdatePriority,
  resolveUpdatePriority() {
    return currentUpdatePriority === $NoEventPriority ? $DefaultEventPriority : currentUpdatePriority;
  },
  maySuspendCommit() {
    return !0;
  },
  maySuspendCommitOnUpdate: () => !1,
  maySuspendCommitInSyncRender: () => !1,
  NotPendingTransition: void 0,
  HostTransitionContext: $createContext(null),
  resetFormInstance() {},
  requestPostPaintCallback() {},
  shouldAttemptEagerTransition() {
    return !1;
  },
  trackSchedulerEvent() {},
  resolveEventType() {
    return null;
  },
  resolveEventTimeStamp() {
    return -1.1;
  },
  preloadInstance() {
    return !0;
  },
  startSuspendingCommit() {},
  suspendInstance() {},
  suspendOnActiveViewTransition() {},
  waitForCommitToBeReady() {
    return null;
  },
  getSuspendedCommitReason: () => null,
  extraDevToolsConfig: null,
  bindToConsole(methodName, args) {
    let method = Reflect.get(console, methodName);
    return () => {
      if (typeof method === "function")
        Reflect.apply(method, console, args);
    };
  },
  rendererPackageName: packageInfo.name,
  rendererVersion: packageInfo.version
}, reconciler_default = import_react_reconciler.default(hostConfig);

// viewer/node_modules/indent-string/index.js
function indentString(string, count = 1, options = {}) {
  let {
    indent = " ",
    includeEmptyLines = !1
  } = options;
  if (typeof string !== "string")
    throw TypeError(`Expected \`input\` to be a \`string\`, got \`${typeof string}\``);
  if (typeof count !== "number")
    throw TypeError(`Expected \`count\` to be a \`number\`, got \`${typeof count}\``);
  if (count < 0)
    throw RangeError(`Expected \`count\` to be at least 0, got \`${count}\``);
  if (typeof indent !== "string")
    throw TypeError(`Expected \`options.indent\` to be a \`string\`, got \`${typeof indent}\``);
  if (count === 0)
    return string;
  let regex = includeEmptyLines ? /^/gm : /^(?!\s*$)/gm;
  return string.replace(regex, indent.repeat(count));
}

// viewer/node_modules/ink/build/get-max-width.js
var getMaxWidth = (yogaNode) => yogaNode.getComputedWidth() - yogaNode.getComputedPadding(src_default.EDGE_LEFT) - yogaNode.getComputedPadding(src_default.EDGE_RIGHT) - yogaNode.getComputedBorder(src_default.EDGE_LEFT) - yogaNode.getComputedBorder(src_default.EDGE_RIGHT), get_max_width_default = getMaxWidth;
// viewer/node_modules/cli-boxes/boxes.json
var boxes_default = {
  single: {
    topLeft: "┌",
    top: "─",
    topRight: "┐",
    right: "│",
    bottomRight: "┘",
    bottom: "─",
    bottomLeft: "└",
    left: "│"
  },
  double: {
    topLeft: "╔",
    top: "═",
    topRight: "╗",
    right: "║",
    bottomRight: "╝",
    bottom: "═",
    bottomLeft: "╚",
    left: "║"
  },
  round: {
    topLeft: "╭",
    top: "─",
    topRight: "╮",
    right: "│",
    bottomRight: "╯",
    bottom: "─",
    bottomLeft: "╰",
    left: "│"
  },
  bold: {
    topLeft: "┏",
    top: "━",
    topRight: "┓",
    right: "┃",
    bottomRight: "┛",
    bottom: "━",
    bottomLeft: "┗",
    left: "┃"
  },
  singleDouble: {
    topLeft: "╓",
    top: "─",
    topRight: "╖",
    right: "║",
    bottomRight: "╜",
    bottom: "─",
    bottomLeft: "╙",
    left: "║"
  },
  doubleSingle: {
    topLeft: "╒",
    top: "═",
    topRight: "╕",
    right: "│",
    bottomRight: "╛",
    bottom: "═",
    bottomLeft: "╘",
    left: "│"
  },
  classic: {
    topLeft: "+",
    top: "-",
    topRight: "+",
    right: "|",
    bottomRight: "+",
    bottom: "-",
    bottomLeft: "+",
    left: "|"
  },
  arrow: {
    topLeft: "↘",
    top: "↓",
    topRight: "↙",
    right: "←",
    bottomRight: "↖",
    bottom: "↑",
    bottomLeft: "↗",
    left: "→"
  }
};

// viewer/node_modules/cli-boxes/index.js
var cli_boxes_default = boxes_default;

// viewer/node_modules/chalk/source/utilities.js
function stringReplaceAll(string, substring, postfix) {
  let index = string.indexOf(substring);
  if (index === -1)
    return string;
  let substringLength = substring.length, endIndex = 0, returnValue = "";
  do
    returnValue += string.slice(endIndex, index) + substring + postfix, endIndex = index + substringLength, index = string.indexOf(substring, endIndex);
  while (index !== -1);
  return returnValue += string.slice(endIndex), returnValue;
}
function stringEncaseCRLFWithFirstIndex(string, prefix, postfix, index) {
  let endIndex = 0, returnValue = "";
  do {
    let isGotCR = string[index - 1] === "\r";
    returnValue += string.slice(endIndex, isGotCR ? index - 1 : index) + prefix + (isGotCR ? `\r
` : `
`) + postfix, endIndex = index + 1, index = string.indexOf(`
`, endIndex);
  } while (index !== -1);
  return returnValue += string.slice(endIndex), returnValue;
}

// viewer/node_modules/chalk/source/vendor/ansi-styles/index.js
var wrapAnsi164 = (offset = 0) => (code) => `\x1B[${code + offset}m`, wrapAnsi2564 = (offset = 0) => (code) => `\x1B[${38 + offset};5;${code}m`, wrapAnsi16m4 = (offset = 0) => (red, green, blue) => `\x1B[${38 + offset};2;${red};${green};${blue}m`, wrapUnderlineAnsi2 = (code) => `\x1B[58;5;${code < 90 ? code - 30 : code - 90 + 8}m`, styles5 = {
  modifier: {
    reset: [0, 0],
    bold: [1, 22],
    dim: [2, 22],
    italic: [3, 23],
    underline: [4, 24],
    underlineDouble: ["4:2", 24],
    underlineCurly: ["4:3", 24],
    underlineDotted: ["4:4", 24],
    underlineDashed: ["4:5", 24],
    overline: [53, 55],
    inverse: [7, 27],
    hidden: [8, 28],
    strikethrough: [9, 29]
  },
  color: {
    black: [30, 39],
    red: [31, 39],
    green: [32, 39],
    yellow: [33, 39],
    blue: [34, 39],
    magenta: [35, 39],
    cyan: [36, 39],
    white: [37, 39],
    blackBright: [90, 39],
    gray: [90, 39],
    grey: [90, 39],
    redBright: [91, 39],
    greenBright: [92, 39],
    yellowBright: [93, 39],
    blueBright: [94, 39],
    magentaBright: [95, 39],
    cyanBright: [96, 39],
    whiteBright: [97, 39]
  },
  bgColor: {
    bgBlack: [40, 49],
    bgRed: [41, 49],
    bgGreen: [42, 49],
    bgYellow: [43, 49],
    bgBlue: [44, 49],
    bgMagenta: [45, 49],
    bgCyan: [46, 49],
    bgWhite: [47, 49],
    bgBlackBright: [100, 49],
    bgGray: [100, 49],
    bgGrey: [100, 49],
    bgRedBright: [101, 49],
    bgGreenBright: [102, 49],
    bgYellowBright: [103, 49],
    bgBlueBright: [104, 49],
    bgMagentaBright: [105, 49],
    bgCyanBright: [106, 49],
    bgWhiteBright: [107, 49]
  },
  underlineColor: {
    underlineBlack: ["58;5;0", 59],
    underlineRed: ["58;5;1", 59],
    underlineGreen: ["58;5;2", 59],
    underlineYellow: ["58;5;3", 59],
    underlineBlue: ["58;5;4", 59],
    underlineMagenta: ["58;5;5", 59],
    underlineCyan: ["58;5;6", 59],
    underlineWhite: ["58;5;7", 59],
    underlineBlackBright: ["58;5;8", 59],
    underlineGray: ["58;5;8", 59],
    underlineGrey: ["58;5;8", 59],
    underlineRedBright: ["58;5;9", 59],
    underlineGreenBright: ["58;5;10", 59],
    underlineYellowBright: ["58;5;11", 59],
    underlineBlueBright: ["58;5;12", 59],
    underlineMagentaBright: ["58;5;13", 59],
    underlineCyanBright: ["58;5;14", 59],
    underlineWhiteBright: ["58;5;15", 59]
  }
}, modifierNames4 = Object.keys(styles5.modifier), foregroundColorNames4 = Object.keys(styles5.color), backgroundColorNames4 = Object.keys(styles5.bgColor), underlineColorNames2 = Object.keys(styles5.underlineColor), colorNames4 = [...foregroundColorNames4, ...backgroundColorNames4];
function assembleStyles4() {
  let codes = /* @__PURE__ */ new Map;
  for (let [groupName, group] of Object.entries(styles5)) {
    for (let [styleName, style] of Object.entries(group))
      styles5[styleName] = {
        open: `\x1B[${style[0]}m`,
        close: `\x1B[${style[1]}m`
      }, group[styleName] = styles5[styleName], codes.set(Number.parseInt(style[0], 10), style[1]);
    Object.defineProperty(styles5, groupName, {
      value: group,
      enumerable: !1
    });
  }
  return Object.defineProperty(styles5, "codes", {
    value: codes,
    enumerable: !1
  }), styles5.color.close = "\x1B[39m", styles5.bgColor.close = "\x1B[49m", styles5.underlineColor.close = "\x1B[59m", styles5.color.ansi = wrapAnsi164(), styles5.color.ansi256 = wrapAnsi2564(), styles5.color.ansi16m = wrapAnsi16m4(), styles5.bgColor.ansi = wrapAnsi164(10), styles5.bgColor.ansi256 = wrapAnsi2564(10), styles5.bgColor.ansi16m = wrapAnsi16m4(10), styles5.underlineColor.ansi = wrapUnderlineAnsi2, styles5.underlineColor.ansi256 = wrapAnsi2564(20), styles5.underlineColor.ansi16m = wrapAnsi16m4(20), Object.defineProperties(styles5, {
    rgbToAnsi256: {
      value(red, green, blue) {
        if (red === green && green === blue) {
          if (red < 8)
            return 16;
          if (red > 248)
            return 231;
          return Math.round((red - 8) / 247 * 24) + 232;
        }
        return 16 + 36 * Math.round(red / 255 * 5) + 6 * Math.round(green / 255 * 5) + Math.round(blue / 255 * 5);
      },
      enumerable: !1
    },
    hexToRgb: {
      value(hex) {
        let matches = /[\da-f]{6}|[\da-f]{3}/i.exec(hex.toString(16));
        if (!matches)
          return [0, 0, 0];
        let [colorString] = matches;
        if (colorString.length === 3)
          colorString = [...colorString].map((character) => character + character).join("");
        let integer = Number.parseInt(colorString, 16);
        return [
          integer >> 16 & 255,
          integer >> 8 & 255,
          integer & 255
        ];
      },
      enumerable: !1
    },
    hexToAnsi256: {
      value: (hex) => styles5.rgbToAnsi256(...styles5.hexToRgb(hex)),
      enumerable: !1
    },
    ansi256ToAnsi: {
      value(code) {
        if (code < 8)
          return 30 + code;
        if (code < 16)
          return 90 + (code - 8);
        let red, green, blue;
        if (code >= 232)
          red = ((code - 232) * 10 + 8) / 255, green = red, blue = red;
        else {
          code -= 16;
          let remainder = code % 36;
          red = Math.floor(code / 36) / 5, green = Math.floor(remainder / 6) / 5, blue = remainder % 6 / 5;
        }
        let value = Math.max(red, green, blue) * 2;
        if (value === 0)
          return 30;
        let result = 30 + (Math.round(blue) << 2 | Math.round(green) << 1 | Math.round(red));
        if (value === 2)
          result += 60;
        return result;
      },
      enumerable: !1
    },
    rgbToAnsi: {
      value: (red, green, blue) => styles5.ansi256ToAnsi(styles5.rgbToAnsi256(red, green, blue)),
      enumerable: !1
    },
    hexToAnsi: {
      value: (hex) => styles5.ansi256ToAnsi(styles5.hexToAnsi256(hex)),
      enumerable: !1
    }
  }), styles5;
}
var ansiStyles4 = assembleStyles4(), ansi_styles_default4 = ansiStyles4;

// viewer/node_modules/chalk/source/vendor/supports-color/index.js
import process5 from "node:process";
import os2 from "node:os";
import tty2 from "node:tty";
function hasFlag(flag, argv = globalThis.Deno ? globalThis.Deno.args : process5.argv) {
  let prefix = flag.startsWith("-") ? "" : flag.length === 1 ? "-" : "--", position = argv.indexOf(prefix + flag), terminatorPosition = argv.indexOf("--");
  return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
}
var { env: env2 } = process5, flagForceColor;
if (hasFlag("no-color") || hasFlag("no-colors") || hasFlag("color=false") || hasFlag("color=never"))
  flagForceColor = 0;
else if (hasFlag("color") || hasFlag("colors") || hasFlag("color=true") || hasFlag("color=always"))
  flagForceColor = 1;
function hasNumericForceColor() {
  return /^\d+$/.test(env2.FORCE_COLOR);
}
function envForceColor() {
  if (!("FORCE_COLOR" in env2))
    return;
  if (env2.FORCE_COLOR === "false")
    return 0;
  if (env2.FORCE_COLOR === "true" || env2.FORCE_COLOR.length === 0)
    return 1;
  if (!hasNumericForceColor())
    return;
  return Math.min(Number.parseInt(env2.FORCE_COLOR, 10), 3);
}
function translateLevel(level) {
  if (level === 0)
    return !1;
  return {
    level,
    hasBasic: !0,
    has256: level >= 2,
    has16m: level >= 3
  };
}
function _supportsColor(haveStream, { streamIsTTY, sniffFlags = !0 } = {}) {
  let noFlagForceColor = envForceColor();
  if (noFlagForceColor !== void 0)
    flagForceColor = noFlagForceColor;
  let forceColor = sniffFlags ? flagForceColor : noFlagForceColor;
  if (forceColor === 0)
    return 0;
  if (sniffFlags) {
    if (hasFlag("color=16m") || hasFlag("color=full") || hasFlag("color=truecolor"))
      return 3;
    if (hasFlag("color=256"))
      return 2;
  }
  if (forceColor !== void 0 && hasNumericForceColor())
    return forceColor;
  if ("TF_BUILD" in env2 && "AGENT_NAME" in env2)
    return 1;
  if (haveStream && !streamIsTTY && forceColor === void 0)
    return 0;
  let min = forceColor || 0;
  if (env2.TERM === "dumb")
    return min;
  if (process5.platform === "win32") {
    let osRelease = os2.release().split(".");
    if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586)
      return Number(osRelease[2]) >= 14931 ? 3 : 2;
    return 1;
  }
  if ("CI" in env2) {
    if (["GITHUB_ACTIONS", "GITEA_ACTIONS", "CIRCLECI"].some((key) => (key in env2)))
      return 3;
    if (["TRAVIS", "APPVEYOR", "GITLAB_CI", "BUILDKITE", "DRONE"].some((sign) => (sign in env2)) || env2.CI_NAME === "codeship")
      return 1;
    return min;
  }
  if ("TEAMCITY_VERSION" in env2)
    return /^(?:9\.0*[1-9]\d*\.|\d{2,}\.)/.test(env2.TEAMCITY_VERSION) ? 1 : 0;
  if (env2.COLORTERM === "truecolor")
    return 3;
  if (env2.TERM === "xterm-kitty")
    return 3;
  if (env2.TERM === "xterm-ghostty")
    return 3;
  if (env2.TERM === "wezterm")
    return 3;
  if ("TERM_PROGRAM" in env2) {
    let version = Number.parseInt((env2.TERM_PROGRAM_VERSION || "").split(".", 1)[0], 10);
    switch (env2.TERM_PROGRAM) {
      case "iTerm.app":
        return version >= 3 ? 3 : 2;
      case "Apple_Terminal":
        return 2;
    }
  }
  if (/-256(?:color)?$/i.test(env2.TERM))
    return 2;
  if (/^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(env2.TERM))
    return 1;
  if ("COLORTERM" in env2)
    return 1;
  return min;
}
function createSupportsColor(stream, options = {}) {
  let level = _supportsColor(stream, {
    streamIsTTY: stream && stream.isTTY,
    ...options
  });
  return translateLevel(level);
}
var supportsColor = {
  stdout: createSupportsColor({ isTTY: tty2.isatty(1) }),
  stderr: createSupportsColor({ isTTY: tty2.isatty(2) })
}, supports_color_default = supportsColor;

// viewer/node_modules/chalk/source/index.js
var { stdout: stdoutColor, stderr: stderrColor } = supports_color_default, GENERATOR = Symbol("GENERATOR"), STYLER = Symbol("STYLER"), IS_EMPTY = Symbol("IS_EMPTY"), LEVEL = Symbol("LEVEL"), styles6 = Object.create(null), assertValidLevel = (level) => {
  if (!Number.isSafeInteger(level) || level < 0 || level > 3)
    throw Error("The `level` should be an integer from 0 to 3");
}, levelDescriptor = {
  enumerable: !0,
  get() {
    return this[LEVEL];
  },
  set(level) {
    assertValidLevel(level), this[LEVEL] = level;
  }
}, applyOptions = (object, options = {}) => {
  if (options.level !== void 0)
    assertValidLevel(options.level);
  let colorLevel = stdoutColor ? stdoutColor.level : 0;
  object[LEVEL] = options.level === void 0 ? colorLevel : options.level;
};
var chalkFactory = (options) => {
  let chalk = (...strings) => strings.join(" ");
  return applyOptions(chalk, options), Object.setPrototypeOf(chalk, createChalk.prototype), chalk;
};
function createChalk(options) {
  return chalkFactory(options);
}
Object.setPrototypeOf(createChalk.prototype, Function.prototype);
for (let [styleName, style] of Object.entries(ansi_styles_default4))
  styles6[styleName] = {
    get() {
      let builder = createBuilder(this, createStyler(style.open, style.close, this[STYLER]), this[IS_EMPTY]);
      return Object.defineProperty(this, styleName, { value: builder }), builder;
    }
  };
styles6.visible = {
  get() {
    let builder = createBuilder(this, this[STYLER], !0);
    return Object.defineProperty(this, "visible", { value: builder }), builder;
  }
};
var createModelConverters = (model, type) => {
  let style = ansi_styles_default4[type];
  if (model === "rgb") {
    let ansi = (red, green, blue) => style.ansi(ansi_styles_default4.rgbToAnsi(red, green, blue));
    return [ansi, ansi, (red, green, blue) => style.ansi256(ansi_styles_default4.rgbToAnsi256(red, green, blue)), style.ansi16m];
  }
  if (model === "hex") {
    let ansi = (hex) => style.ansi(ansi_styles_default4.hexToAnsi(hex));
    return [ansi, ansi, (hex) => style.ansi256(ansi_styles_default4.hexToAnsi256(hex)), (hex) => style.ansi16m(...ansi_styles_default4.hexToRgb(hex))];
  }
  let ansi = (code) => style.ansi(ansi_styles_default4.ansi256ToAnsi(code));
  return [ansi, ansi, style.ansi256, style.ansi256];
}, usedModels = ["rgb", "hex", "ansi256"];
for (let model of usedModels) {
  let capitalizedModel = model[0].toUpperCase() + model.slice(1);
  for (let [styleName, type] of [
    [model, "color"],
    ["bg" + capitalizedModel, "bgColor"],
    ["underline" + capitalizedModel, "underlineColor"]
  ]) {
    let { close } = ansi_styles_default4[type], converters = createModelConverters(model, type);
    styles6[styleName] = {
      get() {
        let styleFunction = function(first, second, third) {
          let open = converters[this.level](first, second, third);
          return createBuilder(this, createStyler(open, close, this[STYLER]), this[IS_EMPTY]);
        };
        return Object.defineProperty(this, styleName, { value: styleFunction }), styleFunction;
      }
    };
  }
}
var proto = Object.defineProperties(() => {}, {
  ...styles6,
  level: {
    enumerable: !0,
    get() {
      return this[GENERATOR].level;
    },
    set(level) {
      this[GENERATOR].level = level;
    }
  }
}), createStyler = (open, close, parent) => {
  let openAll, closeAll;
  if (parent === void 0)
    openAll = open, closeAll = close;
  else
    openAll = parent.openAll + open, closeAll = close + parent.closeAll;
  return {
    open,
    close,
    openAll,
    closeAll,
    parent
  };
}, createBuilder = (self, _styler, _isEmpty) => {
  let builder = (...arguments_) => {
    if (arguments_.length === 1)
      return applyStyle(builder, "" + arguments_[0]);
    if (arguments_.length === 2)
      return applyStyle(builder, `${arguments_[0] ?? ""} ${arguments_[1] ?? ""}`);
    return applyStyle(builder, arguments_.join(" "));
  };
  return Object.setPrototypeOf(builder, proto), builder[GENERATOR] = self[GENERATOR] ?? self, builder[STYLER] = _styler, builder[IS_EMPTY] = _isEmpty, builder;
}, applyStyle = (self, string) => {
  if (self[GENERATOR][LEVEL] <= 0 || !string)
    return self[IS_EMPTY] ? "" : string;
  let styler = self[STYLER];
  if (styler === void 0)
    return string;
  let { openAll, closeAll } = styler;
  if (string.includes("\x1B"))
    while (styler !== void 0)
      string = stringReplaceAll(string, styler.close, styler.open), styler = styler.parent;
  let lfIndex = string.indexOf(`
`);
  if (lfIndex !== -1)
    string = stringEncaseCRLFWithFirstIndex(string, closeAll, openAll, lfIndex);
  return openAll + string + closeAll;
};
Object.defineProperties(createChalk.prototype, { ...styles6, level: levelDescriptor });
var chalk = createChalk(), chalkStderr = createChalk({ level: stderrColor ? stderrColor.level : 0 });
var source_default = chalk;

// viewer/node_modules/ink/build/colorize.js
var rgbRegex = /^rgb\(\s*(?<red>\d+)\s*,\s*(?<green>\d+)\s*,\s*(?<blue>\d+)\s*\)$/, ansiRegex2 = /^ansi256\(\s?(?<value>\d+)\s?\)$/, isNamedColor = (color) => foregroundColorNames4.includes(color), colorize = (text, color, type) => {
  if (!color)
    return text;
  if (isNamedColor(color)) {
    if (type === "foreground")
      return source_default[color](text);
    let methodName = `bg${color[0].toUpperCase() + color.slice(1)}`;
    return source_default[methodName](text);
  }
  if (color.startsWith("#"))
    return type === "foreground" ? source_default.hex(color)(text) : source_default.bgHex(color)(text);
  if (color.startsWith("ansi256")) {
    let matches = ansiRegex2.exec(color);
    if (!matches)
      return text;
    let value = Number(matches.groups.value);
    return type === "foreground" ? source_default.ansi256(value)(text) : source_default.bgAnsi256(value)(text);
  }
  if (color.startsWith("rgb")) {
    let matches = rgbRegex.exec(color);
    if (!matches)
      return text;
    let { red, green, blue } = matches.groups, firstValue = Number(red), secondValue = Number(green), thirdValue = Number(blue);
    return type === "foreground" ? source_default.rgb(firstValue, secondValue, thirdValue)(text) : source_default.bgRgb(firstValue, secondValue, thirdValue)(text);
  }
  return text;
}, colorize_default = colorize;

// viewer/node_modules/ink/build/render-border.js
var stylePiece = (segment, fg, bg, isDim) => {
  let styled = colorize_default(segment, fg, "foreground");
  if (styled = colorize_default(styled, bg, "background"), isDim)
    styled = source_default.dim(styled);
  return styled;
}, renderBorder = (x, y, node, output) => {
  if (!node.style.borderStyle)
    return;
  let width = node.yogaNode.getComputedWidth(), height = node.yogaNode.getComputedHeight(), box = typeof node.style.borderStyle === "string" ? cli_boxes_default[node.style.borderStyle] : node.style.borderStyle, topBorderColor = node.style.borderTopColor ?? node.style.borderColor, bottomBorderColor = node.style.borderBottomColor ?? node.style.borderColor, leftBorderColor = node.style.borderLeftColor ?? node.style.borderColor, rightBorderColor = node.style.borderRightColor ?? node.style.borderColor, topBorderBackgroundColor = node.style.borderTopBackgroundColor ?? node.style.borderBackgroundColor, bottomBorderBackgroundColor = node.style.borderBottomBackgroundColor ?? node.style.borderBackgroundColor, leftBorderBackgroundColor = node.style.borderLeftBackgroundColor ?? node.style.borderBackgroundColor, rightBorderBackgroundColor = node.style.borderRightBackgroundColor ?? node.style.borderBackgroundColor, dimTopBorderColor = node.style.borderTopDimColor ?? node.style.borderDimColor, dimBottomBorderColor = node.style.borderBottomDimColor ?? node.style.borderDimColor, dimLeftBorderColor = node.style.borderLeftDimColor ?? node.style.borderDimColor, dimRightBorderColor = node.style.borderRightDimColor ?? node.style.borderDimColor, shouldShowTopBorder = node.style.borderTop !== !1, shouldShowBottomBorder = node.style.borderBottom !== !1, shouldShowLeftBorder = node.style.borderLeft !== !1, shouldShowRightBorder = node.style.borderRight !== !1, contentWidth = width - (shouldShowLeftBorder ? 1 : 0) - (shouldShowRightBorder ? 1 : 0), topBorder = shouldShowTopBorder ? (shouldShowLeftBorder ? box.topLeft : "") + box.top.repeat(contentWidth) + (shouldShowRightBorder ? box.topRight : "") : void 0;
  topBorder &&= stylePiece(topBorder, topBorderColor, topBorderBackgroundColor, dimTopBorderColor);
  let verticalBorderHeight = height;
  if (shouldShowTopBorder)
    verticalBorderHeight -= 1;
  if (shouldShowBottomBorder)
    verticalBorderHeight -= 1;
  let leftBorder = "";
  if (shouldShowLeftBorder)
    leftBorder = (stylePiece(box.left, leftBorderColor, leftBorderBackgroundColor, dimLeftBorderColor) + `
`).repeat(verticalBorderHeight);
  let rightBorder = "";
  if (shouldShowRightBorder)
    rightBorder = (stylePiece(box.right, rightBorderColor, rightBorderBackgroundColor, dimRightBorderColor) + `
`).repeat(verticalBorderHeight);
  let bottomBorder = shouldShowBottomBorder ? (shouldShowLeftBorder ? box.bottomLeft : "") + box.bottom.repeat(contentWidth) + (shouldShowRightBorder ? box.bottomRight : "") : void 0;
  bottomBorder &&= stylePiece(bottomBorder, bottomBorderColor, bottomBorderBackgroundColor, dimBottomBorderColor);
  let offsetY = shouldShowTopBorder ? 1 : 0;
  if (topBorder !== void 0 && topBorder !== "")
    output.write(x, y, topBorder, { transformers: [] });
  if (leftBorder !== "")
    output.write(x, y + offsetY, leftBorder, { transformers: [] });
  if (rightBorder !== "")
    output.write(x + width - 1, y + offsetY, rightBorder, {
      transformers: []
    });
  if (bottomBorder !== void 0 && bottomBorder !== "")
    output.write(x, y + height - 1, bottomBorder, { transformers: [] });
}, render_border_default = renderBorder;

// viewer/node_modules/ink/build/render-background.js
var renderBackground = (x, y, node, output) => {
  if (!node.style.backgroundColor)
    return;
  let width = node.yogaNode.getComputedWidth(), height = node.yogaNode.getComputedHeight(), hasBorder = Boolean(node.style.borderStyle), leftBorderWidth = hasBorder && node.style.borderLeft !== !1 ? 1 : 0, rightBorderWidth = hasBorder && node.style.borderRight !== !1 ? 1 : 0, topBorderHeight = hasBorder && node.style.borderTop !== !1 ? 1 : 0, bottomBorderHeight = hasBorder && node.style.borderBottom !== !1 ? 1 : 0, contentWidth = width - leftBorderWidth - rightBorderWidth, contentHeight = height - topBorderHeight - bottomBorderHeight;
  if (!(contentWidth > 0 && contentHeight > 0))
    return;
  let backgroundLine = colorize_default(" ".repeat(contentWidth), node.style.backgroundColor, "background");
  for (let row = 0;row < contentHeight; row++)
    output.write(x + leftBorderWidth, y + topBorderHeight + row, backgroundLine, { transformers: [] });
}, render_background_default = renderBackground;

// viewer/node_modules/ink/build/render-node-to-output.js
var applyPaddingToText = (node, text) => {
  let yogaNode = node.childNodes.at(0)?.yogaNode;
  if (yogaNode) {
    let offsetX = yogaNode.getComputedLeft(), offsetY = yogaNode.getComputedTop();
    text = `
`.repeat(offsetY) + indentString(text, offsetX);
  }
  return text;
}, normalizeContentOffset = (value) => typeof value === "number" && Number.isFinite(value) ? Math.trunc(value) : 0, renderNodeToScreenReaderOutput = (node, options = {}) => {
  if (Boolean(options.skipStaticElements && node.internal_static) || node.yogaNode?.getDisplay() === src_default.DISPLAY_NONE)
    return "";
  let output = "";
  if (node.nodeName === "ink-text")
    output = squash_text_nodes_default(node);
  else if (node.nodeName === "ink-box" || node.nodeName === "ink-root") {
    let separator = node.style.flexDirection === "row" || node.style.flexDirection === "row-reverse" ? " " : `
`;
    output = (node.style.flexDirection === "row-reverse" || node.style.flexDirection === "column-reverse" ? [...node.childNodes].reverse() : [...node.childNodes]).map((childNode) => renderNodeToScreenReaderOutput(childNode, {
      parentRole: node.internal_accessibility?.role,
      skipStaticElements: options.skipStaticElements
    })).filter(Boolean).join(separator);
  }
  if (node.internal_accessibility) {
    let { role, state } = node.internal_accessibility;
    if (state) {
      let stateDescription = Object.keys(state).filter((key) => state[key]).join(", ");
      if (stateDescription !== "")
        output = `(${stateDescription}) ${output}`;
    }
    if (Boolean(role) && role !== options.parentRole)
      output = `${role}: ${output}`;
  }
  return output;
}, renderNodeToOutput = (node, output, options) => {
  let { offsetX = 0, offsetY = 0, transformers = [], skipStaticElements } = options;
  if (skipStaticElements && node.internal_static)
    return;
  let { yogaNode } = node;
  if (!yogaNode || yogaNode.getDisplay() === src_default.DISPLAY_NONE)
    return;
  let x = offsetX + yogaNode.getComputedLeft(), y = offsetY + yogaNode.getComputedTop(), newTransformers = typeof node.internal_transform === "function" ? [node.internal_transform, ...transformers] : transformers;
  if (node.nodeName === "ink-text") {
    let text = squash_text_nodes_default(node);
    if (text.length > 0) {
      let currentWidth = widestLine(text), maxWidth = get_max_width_default(yogaNode);
      if (currentWidth > maxWidth) {
        let textWrap = node.style.textWrap ?? "wrap";
        text = wrap_text_default(text, maxWidth, textWrap);
      }
      text = applyPaddingToText(node, text), output.write(x, y, text, { transformers: newTransformers });
    }
    return;
  }
  let isClipped = !1;
  if (node.nodeName === "ink-box") {
    render_background_default(x, y, node, output), render_border_default(x, y, node, output);
    let shouldClipHorizontally = (node.style.overflowX ?? node.style.overflow) === "hidden", shouldClipVertically = (node.style.overflowY ?? node.style.overflow) === "hidden";
    if (shouldClipHorizontally || shouldClipVertically) {
      let x1 = shouldClipHorizontally ? x + yogaNode.getComputedBorder(src_default.EDGE_LEFT) : void 0, x2 = shouldClipHorizontally ? x + yogaNode.getComputedWidth() - yogaNode.getComputedBorder(src_default.EDGE_RIGHT) : void 0, y1 = shouldClipVertically ? y + yogaNode.getComputedBorder(src_default.EDGE_TOP) : void 0, y2 = shouldClipVertically ? y + yogaNode.getComputedHeight() - yogaNode.getComputedBorder(src_default.EDGE_BOTTOM) : void 0;
      output.clip({ x1, x2, y1, y2 }), isClipped = !0;
    }
  }
  if (!(node.nodeName === "ink-root" || node.nodeName === "ink-box"))
    return;
  for (let childNode of node.childNodes)
    renderNodeToOutput(childNode, output, {
      offsetX: x - normalizeContentOffset(node.style.contentOffsetX),
      offsetY: y - normalizeContentOffset(node.style.contentOffsetY),
      transformers: newTransformers,
      skipStaticElements
    });
  if (isClipped)
    output.unclip();
}, render_node_to_output_default = renderNodeToOutput;

// viewer/node_modules/ink/build/output.js
var blankCell = (cell) => ({
  ...cell,
  value: " ",
  fullWidth: !1
}), intersectBound = (a, b, tighter) => {
  if (a === void 0)
    return b;
  return b === void 0 ? a : tighter(a, b);
}, isClipEmpty = (clip) => clip.x1 !== void 0 && clip.x2 !== void 0 && clip.x1 >= clip.x2 || clip.y1 !== void 0 && clip.y2 !== void 0 && clip.y1 >= clip.y2, intersectClips = (outer, inner) => {
  if (!outer)
    return inner;
  return {
    x1: intersectBound(outer.x1, inner.x1, Math.max),
    x2: intersectBound(outer.x2, inner.x2, Math.min),
    y1: intersectBound(outer.y1, inner.y1, Math.max),
    y2: intersectBound(outer.y2, inner.y2, Math.min)
  };
};

class OutputCaches {
  widths = /* @__PURE__ */ new Map;
  blockWidths = /* @__PURE__ */ new Map;
  styledChars = /* @__PURE__ */ new Map;
  getStyledChars(line) {
    let cached = this.styledChars.get(line);
    if (cached === void 0)
      cached = styledCharsFromTokens(tokenize(line)).filter((character) => !/^\p{Default_Ignorable_Code_Point}+$/u.test(character.value)), this.styledChars.set(line, cached);
    return cached;
  }
  getStringWidth(text) {
    let cached = this.widths.get(text);
    if (cached === void 0)
      cached = stringWidth(text), this.widths.set(text, cached);
    return cached;
  }
  getWidestLine(text) {
    let cached = this.blockWidths.get(text);
    if (cached === void 0) {
      let lineWidth = 0;
      for (let line of text.split(`
`))
        lineWidth = Math.max(lineWidth, this.getStringWidth(line));
      cached = lineWidth, this.blockWidths.set(text, cached);
    }
    return cached;
  }
}

class Output {
  operations = [];
  caches = new OutputCaches;
  width;
  height;
  constructor(options) {
    let { width, height } = options;
    this.width = width, this.height = height;
  }
  applyWriteOperation(output, operation, clip) {
    let { text, transformers } = operation, { x, y } = operation, characterLines = [[]];
    for (let character of this.caches.getStyledChars(text))
      if (character.value === `
`)
        characterLines.push([]);
      else
        characterLines.at(-1).push(character);
    let lines = characterLines.map((line) => styledCharsToString(line));
    if (clip) {
      if (isClipEmpty(clip))
        return;
      let shouldClipHorizontally = typeof clip?.x1 === "number" && typeof clip?.x2 === "number", shouldClipVertically = typeof clip?.y1 === "number" && typeof clip?.y2 === "number";
      if (shouldClipHorizontally) {
        let width = this.caches.getWidestLine(text);
        if (x + width < clip.x1 || x > clip.x2)
          return;
      }
      if (shouldClipVertically) {
        let height = lines.length;
        if (y + height < clip.y1 || y > clip.y2)
          return;
      }
      if (shouldClipHorizontally) {
        if (lines = lines.map((line) => {
          let from = x < clip.x1 ? clip.x1 - x : 0, width = this.caches.getStringWidth(line), to = x + width > clip.x2 ? clip.x2 - x : width;
          return this.sliceLineToColumns(line, from, to);
        }), x < clip.x1)
          x = clip.x1;
      }
      if (shouldClipVertically) {
        let from = y < clip.y1 ? clip.y1 - y : 0, height = lines.length, to = y + height > clip.y2 ? clip.y2 - y : height;
        if (lines = lines.slice(from, to), y < clip.y1)
          y = clip.y1;
      }
    }
    for (let [index, line] of lines.entries()) {
      let currentLine = output[y + index];
      if (!currentLine)
        continue;
      for (let transformer of transformers)
        line = transformer(line, index + y - operation.y);
      let characters = this.caches.getStyledChars(line);
      if (characters.length === 0)
        continue;
      let offsetX = x;
      if (currentLine[offsetX]?.value === "" && offsetX > 0 && this.caches.getStringWidth(currentLine[offsetX - 1]?.value ?? "") > 1)
        currentLine[offsetX - 1] = blankCell(currentLine[offsetX - 1]);
      for (let character of characters) {
        currentLine[offsetX] = character;
        let characterWidth = Math.max(1, this.caches.getStringWidth(character.value));
        if (characterWidth > 1)
          for (let offset = 1;offset < characterWidth; offset++)
            currentLine[offsetX + offset] = {
              type: "char",
              value: offsetX < 0 ? " " : "",
              fullWidth: !1,
              styles: character.styles
            };
        offsetX += characterWidth;
      }
      if (currentLine[offsetX]?.value === "")
        currentLine[offsetX] = blankCell(currentLine[offsetX]);
    }
  }
  write(x, y, text, options) {
    let { transformers } = options;
    if (text === "")
      return;
    this.operations.push({
      type: "write",
      x,
      y,
      text,
      transformers
    });
  }
  clip(clip) {
    this.operations.push({
      type: "clip",
      clip
    });
  }
  unclip() {
    this.operations.push({
      type: "unclip"
    });
  }
  sliceLineToColumns(line, from, to) {
    if (from >= to)
      return "";
    let result = [], column = 0;
    for (let character of this.caches.getStyledChars(line)) {
      let width = this.caches.getStringWidth(character.value), start = column;
      if (column += width, column <= from)
        continue;
      if (start >= to)
        break;
      if (width > 1 && (start < from || column > to))
        result.push(blankCell(character));
      else
        result.push(character);
    }
    return styledCharsToString(result);
  }
  get() {
    let output = [];
    for (let y = 0;y < this.height; y++) {
      let row = [];
      for (let x = 0;x < this.width; x++)
        row.push({
          type: "char",
          value: " ",
          fullWidth: !1,
          styles: []
        });
      output.push(row);
    }
    let clips = [];
    for (let operation of this.operations)
      if (operation.type === "clip")
        clips.push(intersectClips(clips.at(-1), operation.clip));
      else if (operation.type === "unclip")
        clips.pop();
      else
        this.applyWriteOperation(output, operation, clips.at(-1));
    return {
      output: output.map((line) => {
        let lineWithoutEmptyItems = line.filter((item) => item !== void 0);
        return styledCharsToString(lineWithoutEmptyItems).trimEnd();
      }).join(`
`),
      height: output.length
    };
  }
}

// viewer/node_modules/ink/build/renderer.js
var getVisibleStaticNode = (node) => {
  for (let ancestor = node;ancestor; ancestor = ancestor.parentNode)
    if (ancestor.yogaNode?.getDisplay() === src_default.DISPLAY_NONE)
      return;
  return node;
}, renderer = (node, isScreenReaderEnabled) => {
  if (node.yogaNode) {
    let staticNode = getVisibleStaticNode(node.staticNode);
    if (isScreenReaderEnabled) {
      let output = renderNodeToScreenReaderOutput(node, {
        skipStaticElements: !0
      }), outputHeight = output === "" ? 0 : output.split(`
`).length, staticOutput = "";
      if (staticNode)
        staticOutput = renderNodeToScreenReaderOutput(staticNode, {
          skipStaticElements: !1
        });
      return {
        output,
        outputHeight,
        staticOutput: staticOutput === "" ? "" : `${staticOutput}
`
      };
    }
    let output = new Output({
      width: node.yogaNode.getComputedWidth(),
      height: node.yogaNode.getComputedHeight()
    });
    render_node_to_output_default(node, output, {
      skipStaticElements: !0
    });
    let staticOutput;
    if (staticNode?.yogaNode) {
      let { yogaNode } = staticNode;
      staticOutput = new Output({
        width: yogaNode.getComputedLeft() + yogaNode.getComputedWidth() + yogaNode.getComputedMargin(src_default.EDGE_RIGHT),
        height: yogaNode.getComputedTop() + yogaNode.getComputedHeight() + yogaNode.getComputedMargin(src_default.EDGE_BOTTOM)
      }), render_node_to_output_default(staticNode, staticOutput, {
        skipStaticElements: !1
      });
    }
    let { output: generatedOutput, height: outputHeight } = output.get();
    return {
      output: generatedOutput,
      outputHeight,
      staticOutput: staticOutput && staticOutput.height > 0 ? `${staticOutput.get().output}
` : ""
    };
  }
  return {
    output: "",
    outputHeight: 0,
    staticOutput: ""
  };
}, renderer_default = renderer;

// viewer/node_modules/ink/build/cursor-helpers.js
var showCursorEscape = "\x1B[?25h", hideCursorEscape = "\x1B[?25l";
var cursorPositionChanged = (a, b) => a?.x !== b?.x || a?.y !== b?.y, buildCursorSuffix = (bottomLine, cursorPosition) => {
  if (!cursorPosition)
    return "";
  let moveUp = bottomLine - cursorPosition.y;
  return (moveUp > 0 ? cursorUp(moveUp) : "") + cursorTo(cursorPosition.x) + showCursorEscape;
}, buildReturnToBottom = (previousLineCount, previousCursorPosition) => {
  if (!previousCursorPosition)
    return "";
  let down = previousLineCount - 1 - previousCursorPosition.y;
  return (down > 0 ? cursorDown(down) : "") + cursorTo(0);
}, buildCursorOnlySequence = (input) => {
  let hidePrefix = input.cursorWasShown ? hideCursorEscape : "", returnToBottom = buildReturnToBottom(input.previousLineCount, input.previousCursorPosition), cursorSuffix = buildCursorSuffix(input.previousLineCount - 1, input.cursorPosition);
  return hidePrefix + returnToBottom + cursorSuffix;
}, buildReturnToBottomPrefix = (wasCursorShown, previousLineCount, previousCursorPosition) => {
  if (!wasCursorShown)
    return "";
  return hideCursorEscape + buildReturnToBottom(previousLineCount, previousCursorPosition);
}, buildEraseFrame = (previousLineCount, previousCursorPosition) => {
  if (!previousCursorPosition)
    return eraseLines(previousLineCount);
  let rowsBelowTop = Math.min(previousCursorPosition.y, previousLineCount - 1);
  return hideCursorEscape + cursorMove(0, -rowsBelowTop) + cursorTo(0) + eraseDown;
};

// viewer/node_modules/cli-cursor/index.js
import process7 from "node:process";

// viewer/node_modules/restore-cursor/index.js
var import_onetime = __toESM(require_onetime(), 1), import_signal_exit = __toESM(require_signal_exit(), 1);
import process6 from "node:process";
var restoreCursor = import_onetime.default(() => {
  import_signal_exit.default(() => {
    process6.stderr.write("\x1B[?25h");
  }, { alwaysLast: !0 });
}), restore_cursor_default = restoreCursor;

// viewer/node_modules/cli-cursor/index.js
var isHidden = !1, cliCursor = {};
cliCursor.show = (writableStream = process7.stderr) => {
  if (!writableStream.isTTY)
    return;
  isHidden = !1, writableStream.write("\x1B[?25h");
};
cliCursor.hide = (writableStream = process7.stderr) => {
  if (!writableStream.isTTY)
    return;
  restore_cursor_default(), isHidden = !0, writableStream.write("\x1B[?25l");
};
cliCursor.toggle = (force, writableStream) => {
  if (force !== void 0)
    isHidden = force;
  if (isHidden)
    cliCursor.show(writableStream);
  else
    cliCursor.hide(writableStream);
};
var cli_cursor_default = cliCursor;

// viewer/node_modules/ink/build/line-update.js
var segmenter4 = new Intl.Segmenter(void 0, { granularity: "grapheme" }), sgr = /\u{1B}\[[\d;]*m/gu, control = /\p{Control}/u, printableAscii = /^[ -~]*$/u;
function lineUpdate(previous, next, columns) {
  let full = cursorTo(0) + eraseEndLine + next;
  if (columns === void 0 || Number.isNaN(columns) || columns < 1)
    return full;
  let commonLength = 0;
  while (commonLength < previous.length && commonLength < next.length && previous[commonLength] === next[commonLength])
    commonLength++;
  if (commonLength === 0)
    return full;
  let previousText = previous.replaceAll(sgr, ""), nextText = next.replaceAll(sgr, "");
  if (control.test(previousText) || control.test(nextText))
    return full;
  let codes = [...next.matchAll(sgr)], textLimit = commonLength;
  for (let match of codes) {
    if (match.index >= commonLength)
      break;
    textLimit -= Math.min(match[0].length, commonLength - match.index);
  }
  let textLength = 0, column = 0;
  if (printableAscii.test(previousText) && printableAscii.test(nextText))
    textLength = textLimit, column = textLimit;
  else {
    let previousSegments = segmenter4.segment(previousText)[Symbol.iterator]();
    for (let { segment, index } of segmenter4.segment(nextText)) {
      if (index + segment.length > textLimit || previousSegments.next().value?.segment !== segment)
        break;
      textLength = index + segment.length;
    }
    column = stringWidth(nextText.slice(0, textLength));
  }
  if (column === 0 || column >= columns || column + stringWidth(previousText.slice(textLength)) > columns || column + stringWidth(nextText.slice(textLength)) > columns)
    return full;
  let offset = textLength, styles = "";
  for (let match of codes) {
    if (match.index > offset || match.index + match[0].length > commonLength)
      break;
    offset += match[0].length, styles += match[0];
  }
  let partial = cursorTo(column) + eraseEndLine + styles + next.slice(offset);
  return partial.length < full.length ? partial : full;
}

// viewer/node_modules/ink/build/log-update.js
var visibleLineCount = (lines, text) => text.endsWith(`
`) ? lines.length - 1 : lines.length, createStandard = (stream, { showCursor = !1 } = {}) => {
  let previousLineCount = 0, previousOutput = "", hasHiddenCursor = !1, cursorPosition, isCursorDirty = !1, previousCursorPosition, wasCursorShown = !1, getActiveCursor = () => isCursorDirty ? cursorPosition : void 0, hasChanges = (text, activeCursor) => {
    let hasCursorChanged = cursorPositionChanged(activeCursor, previousCursorPosition);
    return text !== previousOutput || hasCursorChanged;
  }, render = (text) => {
    if (!showCursor && !hasHiddenCursor)
      cli_cursor_default.hide(stream), hasHiddenCursor = !0;
    let activeCursor = getActiveCursor();
    isCursorDirty = !1;
    let hasCursorChanged = cursorPositionChanged(activeCursor, previousCursorPosition);
    if (!hasChanges(text, activeCursor))
      return !1;
    let lines = text.split(`
`), cursorSuffix = buildCursorSuffix(lines.length - 1, activeCursor);
    if (text === previousOutput && hasCursorChanged)
      stream.write(buildCursorOnlySequence({
        cursorWasShown: wasCursorShown,
        previousLineCount,
        previousCursorPosition,
        cursorPosition: activeCursor
      }));
    else {
      previousOutput = text;
      let returnPrefix = buildReturnToBottomPrefix(wasCursorShown, previousLineCount, previousCursorPosition);
      stream.write(returnPrefix + eraseLines(previousLineCount) + text + cursorSuffix), previousLineCount = lines.length;
    }
    return previousCursorPosition = activeCursor ? { ...activeCursor } : void 0, wasCursorShown = activeCursor !== void 0, !0;
  };
  return render.clear = () => {
    stream.write(buildEraseFrame(previousLineCount, previousCursorPosition)), previousOutput = "", previousLineCount = 0, previousCursorPosition = void 0, wasCursorShown = !1;
  }, render.done = () => {
    if (previousCursorPosition)
      stream.write(buildReturnToBottom(previousLineCount, previousCursorPosition));
    if (previousOutput = "", previousLineCount = 0, previousCursorPosition = void 0, wasCursorShown = !1, showCursor)
      return;
    cli_cursor_default.show(stream), hasHiddenCursor = !1;
  }, render.reset = () => {
    previousOutput = "", previousLineCount = 0, previousCursorPosition = void 0, wasCursorShown = !1;
  }, render.sync = (text) => {
    let activeCursor = isCursorDirty ? cursorPosition : void 0;
    isCursorDirty = !1;
    let lines = text.split(`
`);
    if (previousOutput = text, previousLineCount = lines.length, !activeCursor && wasCursorShown)
      stream.write(hideCursorEscape);
    if (activeCursor)
      stream.write(buildCursorSuffix(lines.length - 1, activeCursor));
    previousCursorPosition = activeCursor ? { ...activeCursor } : void 0, wasCursorShown = activeCursor !== void 0;
  }, render.setCursorPosition = (position) => {
    cursorPosition = position, isCursorDirty = !0;
  }, render.isCursorDirty = () => isCursorDirty, render.willRender = (text) => hasChanges(text, getActiveCursor()), render.getCursorPosition = () => previousCursorPosition, render;
}, createIncremental = (stream, { showCursor = !1 } = {}) => {
  let previousLines = [], previousOutput = "", previousColumns = stream.columns, hasHiddenCursor = !1, cursorPosition, isCursorDirty = !1, previousCursorPosition, wasCursorShown = !1, getActiveCursor = () => isCursorDirty ? cursorPosition : void 0, hasChanges = (text, activeCursor) => {
    let hasCursorChanged = cursorPositionChanged(activeCursor, previousCursorPosition);
    return text !== previousOutput || hasCursorChanged;
  }, render = (text) => {
    if (!showCursor && !hasHiddenCursor)
      cli_cursor_default.hide(stream), hasHiddenCursor = !0;
    let activeCursor = getActiveCursor();
    isCursorDirty = !1;
    let hasCursorChanged = cursorPositionChanged(activeCursor, previousCursorPosition);
    if (!hasChanges(text, activeCursor))
      return !1;
    let areColumnsUnchanged = previousColumns === stream.columns;
    previousColumns = stream.columns;
    let nextLines = text.split(`
`), visibleCount = visibleLineCount(nextLines, text), previousVisible = visibleLineCount(previousLines, previousOutput);
    if (text === previousOutput && hasCursorChanged)
      return stream.write(buildCursorOnlySequence({
        cursorWasShown: wasCursorShown,
        previousLineCount: previousLines.length,
        previousCursorPosition,
        cursorPosition: activeCursor
      })), previousCursorPosition = activeCursor ? { ...activeCursor } : void 0, wasCursorShown = activeCursor !== void 0, !0;
    let returnPrefix = buildReturnToBottomPrefix(wasCursorShown, previousLines.length, previousCursorPosition);
    if (text === `
` || previousOutput.length === 0) {
      let cursorSuffix = buildCursorSuffix(nextLines.length - 1, activeCursor);
      return stream.write(returnPrefix + eraseLines(previousLines.length) + text + cursorSuffix), wasCursorShown = activeCursor !== void 0, previousCursorPosition = activeCursor ? { ...activeCursor } : void 0, previousOutput = text, previousLines = nextLines, !0;
    }
    let hasTrailingNewline = text.endsWith(`
`), buffer = [];
    if (buffer.push(returnPrefix), visibleCount < previousVisible) {
      let extraSlot = previousOutput.endsWith(`
`) ? 1 : 0;
      buffer.push(eraseLines(previousVisible - visibleCount + extraSlot), cursorUp(visibleCount));
    } else if (previousLines.length > 1)
      buffer.push(cursorUp(previousLines.length - 1));
    for (let i = 0;i < visibleCount; i++) {
      let isLastLine = i === visibleCount - 1;
      if (i < previousVisible && nextLines[i] === previousLines[i]) {
        if (!isLastLine || hasTrailingNewline)
          buffer.push(cursorNextLine);
        continue;
      }
      let nextLine = nextLines[i], changedLine = areColumnsUnchanged && nextLines.length === previousLines.length ? lineUpdate(previousLines[i], nextLine, stream.columns) : cursorTo(0) + eraseEndLine + nextLine;
      buffer.push(changedLine + (isLastLine && !hasTrailingNewline ? "" : `
`));
    }
    let cursorSuffix = buildCursorSuffix(nextLines.length - 1, activeCursor);
    return buffer.push(cursorSuffix), stream.write(buffer.join("")), wasCursorShown = activeCursor !== void 0, previousCursorPosition = activeCursor ? { ...activeCursor } : void 0, previousOutput = text, previousLines = nextLines, !0;
  };
  return render.clear = () => {
    stream.write(buildEraseFrame(previousLines.length, previousCursorPosition)), previousOutput = "", previousLines = [], previousCursorPosition = void 0, wasCursorShown = !1;
  }, render.done = () => {
    if (previousCursorPosition)
      stream.write(buildReturnToBottom(previousLines.length, previousCursorPosition));
    if (previousOutput = "", previousLines = [], previousCursorPosition = void 0, wasCursorShown = !1, showCursor)
      return;
    cli_cursor_default.show(stream), hasHiddenCursor = !1;
  }, render.reset = () => {
    previousOutput = "", previousLines = [], previousCursorPosition = void 0, wasCursorShown = !1;
  }, render.sync = (text) => {
    let activeCursor = isCursorDirty ? cursorPosition : void 0;
    isCursorDirty = !1, previousColumns = stream.columns;
    let lines = text.split(`
`);
    if (previousOutput = text, previousLines = lines, !activeCursor && wasCursorShown)
      stream.write(hideCursorEscape);
    if (activeCursor)
      stream.write(buildCursorSuffix(lines.length - 1, activeCursor));
    previousCursorPosition = activeCursor ? { ...activeCursor } : void 0, wasCursorShown = activeCursor !== void 0;
  }, render.setCursorPosition = (position) => {
    cursorPosition = position, isCursorDirty = !0;
  }, render.isCursorDirty = () => isCursorDirty, render.willRender = (text) => hasChanges(text, getActiveCursor()), render.getCursorPosition = () => previousCursorPosition, render;
}, create3 = (stream, { showCursor = !1, incremental = !1 } = {}) => incremental ? createIncremental(stream, { showCursor }) : createStandard(stream, { showCursor }), logUpdate = { create: create3 }, log_update_default = logUpdate;

// viewer/node_modules/ink/build/write-synchronized.js
var bsu = "\x1B[?2026h", esu = "\x1B[?2026l";
function shouldSynchronize(stream, isInteractive) {
  return "isTTY" in stream && stream.isTTY && (isInteractive ?? !is_in_ci_default);
}

// viewer/node_modules/ink/build/instances.js
var instances = /* @__PURE__ */ new WeakMap, instances_default = instances;

// viewer/node_modules/ink/build/components/App.js
init_react_production();
import { EventEmitter as EventEmitter2 } from "node:events";
import process11 from "node:process";

// viewer/node_modules/ink/build/input-parser.js
var isCsiParameterByte = (byte) => byte >= 48 && byte <= 63, isCsiIntermediateByte = (byte) => byte >= 32 && byte <= 47, isCsiFinalByte = (byte) => byte >= 64 && byte <= 126, parseCsiSequence = (input, startIndex, prefixLength) => {
  let csiPayloadStart = startIndex + prefixLength + 1, index = csiPayloadStart;
  for (;index < input.length; index++) {
    let byte = input.codePointAt(index);
    if (byte === void 0)
      return "pending";
    if (byte === 91 && index === csiPayloadStart)
      continue;
    if (byte === 36 && index === csiPayloadStart + 1 && "235678".includes(input[csiPayloadStart]) || isCsiFinalByte(byte))
      return {
        sequence: input.slice(startIndex, index + 1),
        nextIndex: index + 1
      };
    if (isCsiParameterByte(byte) || isCsiIntermediateByte(byte))
      continue;
    return;
  }
  return "pending";
}, parseSs3Sequence = (input, startIndex, prefixLength) => {
  let index = startIndex + prefixLength + 1;
  for (;index < input.length; index++) {
    let byte = input.codePointAt(index);
    if (isCsiFinalByte(byte))
      return {
        sequence: input.slice(startIndex, index + 1),
        nextIndex: index + 1
      };
    if (byte !== 59 && (byte < 48 || byte > 57))
      return;
  }
  return "pending";
}, parseControlSequence = (input, startIndex, prefixLength) => {
  let sequenceType = input[startIndex + prefixLength];
  if (sequenceType === void 0)
    return "pending";
  if (sequenceType === "[")
    return parseCsiSequence(input, startIndex, prefixLength);
  return sequenceType === "O" ? parseSs3Sequence(input, startIndex, prefixLength) : void 0;
}, isCompleteControlSequence = (input) => {
  if (!input.startsWith("\x1B"))
    return !1;
  let prefixLength = input[1] === "\x1B" ? 2 : 1, parsed = parseControlSequence(input, 0, prefixLength);
  return typeof parsed === "object" && parsed.nextIndex === input.length;
}, parseEscapedCodePoint = (input, escapeIndex) => {
  let nextCodePoint = input.codePointAt(escapeIndex + 1), nextCodePointLength = nextCodePoint !== void 0 && nextCodePoint > 65535 ? 2 : 1, nextIndex = escapeIndex + 1 + nextCodePointLength;
  return {
    sequence: input.slice(escapeIndex, nextIndex),
    nextIndex
  };
}, parseEscapeSequence = (input, escapeIndex) => {
  if (escapeIndex === input.length - 1)
    return "pending";
  if (input[escapeIndex + 1] === "\x1B") {
    if (escapeIndex + 2 >= input.length)
      return "pending";
    let doubleEscapeSequence = parseControlSequence(input, escapeIndex, 2);
    if (doubleEscapeSequence === "pending")
      return "pending";
    if (doubleEscapeSequence)
      return doubleEscapeSequence;
    return {
      sequence: input.slice(escapeIndex, escapeIndex + 2),
      nextIndex: escapeIndex + 2
    };
  }
  let controlSequence = parseControlSequence(input, escapeIndex, 1);
  return controlSequence === "pending" ? "pending" : controlSequence ?? parseEscapedCodePoint(input, escapeIndex);
}, splitControlBytes = (text, events) => {
  let textSegmentStart = 0;
  for (let index = 0;index < text.length; index++) {
    let character = text[index];
    if (!["", "\b", "\x03"].includes(character))
      continue;
    if (index > textSegmentStart)
      events.push(text.slice(textSegmentStart, index));
    events.push(character), textSegmentStart = index + 1;
  }
  if (textSegmentStart < text.length)
    events.push(text.slice(textSegmentStart));
}, parseKeypresses = (input) => {
  let events = [], index = 0, pendingFrom = (pendingStartIndex) => ({
    events,
    pending: input.slice(pendingStartIndex)
  });
  while (index < input.length) {
    let escapeIndex = input.indexOf("\x1B", index);
    if (escapeIndex === -1)
      return splitControlBytes(input.slice(index), events), {
        events,
        pending: ""
      };
    if (escapeIndex > index)
      splitControlBytes(input.slice(index, escapeIndex), events);
    let parsedEscapeSequence = parseEscapeSequence(input, escapeIndex);
    if (parsedEscapeSequence === "pending")
      return pendingFrom(escapeIndex);
    if (parsedEscapeSequence.sequence === "\x1B[200~") {
      let afterStart = parsedEscapeSequence.nextIndex, endIndex = input.indexOf("\x1B[201~", afterStart);
      if (endIndex === -1)
        return pendingFrom(escapeIndex);
      events.push({ paste: input.slice(afterStart, endIndex) }), index = endIndex + 6;
      continue;
    }
    events.push(parsedEscapeSequence.sequence), index = parsedEscapeSequence.nextIndex;
  }
  return {
    events,
    pending: ""
  };
}, createInputParser = () => {
  let pending = "";
  return {
    push(chunk) {
      let parsedInput = parseKeypresses(pending + chunk);
      return pending = parsedInput.pending, parsedInput.events;
    },
    hasPendingEscape() {
      return pending.startsWith("\x1B") && !pending.startsWith("\x1B[200~") && pending !== "\x1B[200";
    },
    flushPendingEscape() {
      if (!pending.startsWith("\x1B"))
        return;
      let pendingEscape = pending;
      return pending = "", pendingEscape;
    },
    reset() {
      pending = "";
    }
  };
};

// viewer/node_modules/ink/build/kitty-keyboard.js
var kittyFlags = {
  disambiguateEscapeCodes: 1,
  reportEventTypes: 2,
  reportAlternateKeys: 4,
  reportAllKeysAsEscapeCodes: 8,
  reportAssociatedText: 16
};
function resolveFlags(flags) {
  let result = 0;
  for (let flag of flags)
    result |= kittyFlags[flag];
  if (flags.includes("reportAssociatedText"))
    result |= kittyFlags.reportAllKeysAsEscapeCodes;
  return result;
}
var kittyModifiers = {
  shift: 1,
  alt: 2,
  ctrl: 4,
  super: 8,
  hyper: 16,
  meta: 32,
  capsLock: 64,
  numLock: 128
};

// viewer/node_modules/ink/build/parse-keypress.js
var textDecoder = /* @__PURE__ */ new TextDecoder, metaKeyCodeRe = /^(?:\x1b)([^\p{C}\[])$/u, fnKeyRe = /^(?:\x1b+)(O|N|\[|\[\[)(?:(\d+)(?:;(\d+))?([~^$])|(?:1;)?(\d+)?([a-zA-Z]))/, keyName = {
  OP: "f1",
  OQ: "f2",
  OR: "f3",
  OS: "f4",
  "[P": "f1",
  "[Q": "f2",
  "[R": "f3",
  "[S": "f4",
  "[11~": "f1",
  "[12~": "f2",
  "[13~": "f3",
  "[14~": "f4",
  "[[A": "f1",
  "[[B": "f2",
  "[[C": "f3",
  "[[D": "f4",
  "[[E": "f5",
  "[15~": "f5",
  "[17~": "f6",
  "[18~": "f7",
  "[19~": "f8",
  "[20~": "f9",
  "[21~": "f10",
  "[23~": "f11",
  "[24~": "f12",
  "[A": "up",
  "[B": "down",
  "[C": "right",
  "[D": "left",
  "[E": "clear",
  "[F": "end",
  "[H": "home",
  OA: "up",
  OB: "down",
  OC: "right",
  OD: "left",
  OE: "clear",
  OF: "end",
  OH: "home",
  "[1~": "home",
  "[2~": "insert",
  "[3~": "delete",
  "[4~": "end",
  "[5~": "pageup",
  "[6~": "pagedown",
  "[[5~": "pageup",
  "[[6~": "pagedown",
  "[7~": "home",
  "[8~": "end",
  "[a": "up",
  "[b": "down",
  "[c": "right",
  "[d": "left",
  "[e": "clear",
  "[2$": "insert",
  "[3$": "delete",
  "[5$": "pageup",
  "[6$": "pagedown",
  "[7$": "home",
  "[8$": "end",
  Oa: "up",
  Ob: "down",
  Oc: "right",
  Od: "left",
  Oe: "clear",
  "[2^": "insert",
  "[3^": "delete",
  "[5^": "pageup",
  "[6^": "pagedown",
  "[7^": "home",
  "[8^": "end",
  "[Z": "tab"
}, nonAlphanumericKeys = [...Object.values(keyName), "backspace"], isShiftKey = (code) => [
  "[a",
  "[b",
  "[c",
  "[d",
  "[e",
  "[2$",
  "[3$",
  "[5$",
  "[6$",
  "[7$",
  "[8$",
  "[Z"
].includes(code), isCtrlKey = (code) => [
  "Oa",
  "Ob",
  "Oc",
  "Od",
  "Oe",
  "[2^",
  "[3^",
  "[5^",
  "[6^",
  "[7^",
  "[8^"
].includes(code), kittyKeyRe = /^\x1b\[(\d+)(?::\d*(?::\d+)?)?(?:;(\d*)(?::(\d+))?(?:;([\d:]+))?)?u$/, kittySpecialKeyRe = /^\x1b\[(\d+)(?:;(\d+)(?::(\d+))?)?([A-Za-z~])$/, kittySpecialLetterKeys = {
  A: "up",
  B: "down",
  C: "right",
  D: "left",
  E: "clear",
  F: "end",
  H: "home",
  P: "f1",
  Q: "f2",
  S: "f4"
}, kittySpecialNumberKeys = {
  2: "insert",
  3: "delete",
  5: "pageup",
  6: "pagedown",
  7: "home",
  8: "end",
  11: "f1",
  12: "f2",
  13: "f3",
  14: "f4",
  15: "f5",
  17: "f6",
  18: "f7",
  19: "f8",
  20: "f9",
  21: "f10",
  23: "f11",
  24: "f12",
  57427: "clear"
}, kittyCodepointNames = {
  27: "escape",
  9: "tab",
  127: "backspace",
  57358: "capslock",
  57359: "scrolllock",
  57360: "numlock",
  57361: "printscreen",
  57362: "pause",
  57363: "menu",
  57376: "f13",
  57377: "f14",
  57378: "f15",
  57379: "f16",
  57380: "f17",
  57381: "f18",
  57382: "f19",
  57383: "f20",
  57384: "f21",
  57385: "f22",
  57386: "f23",
  57387: "f24",
  57388: "f25",
  57389: "f26",
  57390: "f27",
  57391: "f28",
  57392: "f29",
  57393: "f30",
  57394: "f31",
  57395: "f32",
  57396: "f33",
  57397: "f34",
  57398: "f35",
  57399: "kp0",
  57400: "kp1",
  57401: "kp2",
  57402: "kp3",
  57403: "kp4",
  57404: "kp5",
  57405: "kp6",
  57406: "kp7",
  57407: "kp8",
  57408: "kp9",
  57409: "kpdecimal",
  57410: "kpdivide",
  57411: "kpmultiply",
  57412: "kpsubtract",
  57413: "kpadd",
  57415: "kpequal",
  57416: "kpseparator",
  57417: "left",
  57418: "right",
  57419: "up",
  57420: "down",
  57421: "pageup",
  57422: "pagedown",
  57423: "home",
  57424: "end",
  57425: "insert",
  57426: "delete",
  57428: "mediaplay",
  57429: "mediapause",
  57430: "mediaplaypause",
  57431: "mediareverse",
  57432: "mediastop",
  57433: "mediafastforward",
  57434: "mediarewind",
  57435: "mediatracknext",
  57436: "mediatrackprevious",
  57437: "mediarecord",
  57438: "lowervolume",
  57439: "raisevolume",
  57440: "mutevolume",
  57441: "leftshift",
  57442: "leftcontrol",
  57443: "leftalt",
  57444: "leftsuper",
  57445: "lefthyper",
  57446: "leftmeta",
  57447: "rightshift",
  57448: "rightcontrol",
  57449: "rightalt",
  57450: "rightsuper",
  57451: "righthyper",
  57452: "rightmeta",
  57453: "isoLevel3Shift",
  57454: "isoLevel5Shift"
}, isValidCodepoint = (cp) => cp >= 0 && cp <= 1114111 && !(cp >= 55296 && cp <= 57343), safeFromCodePoint = (cp) => isValidCodepoint(cp) ? String.fromCodePoint(cp) : "?";
function resolveEventType(value) {
  if (value === 3)
    return "release";
  if (value === 2)
    return "repeat";
  return "press";
}
function parseKittyModifiers(modifiers) {
  return {
    ctrl: !!(modifiers & kittyModifiers.ctrl),
    shift: !!(modifiers & kittyModifiers.shift),
    meta: !!(modifiers & (kittyModifiers.meta | kittyModifiers.alt)),
    super: !!(modifiers & kittyModifiers.super),
    hyper: !!(modifiers & kittyModifiers.hyper),
    capsLock: !!(modifiers & kittyModifiers.capsLock),
    numLock: !!(modifiers & kittyModifiers.numLock)
  };
}
var parseKittyKeypress = (s) => {
  let match = kittyKeyRe.exec(s);
  if (!match)
    return null;
  let codepoint = parseInt(match[1], 10);
  if (codepoint === 57414)
    codepoint = 13;
  let modifiers = match[2] ? Math.max(0, parseInt(match[2], 10) - 1) : 0, eventType = match[3] ? parseInt(match[3], 10) : 1, textField = match[4];
  if (!isValidCodepoint(codepoint))
    return null;
  let text;
  if (textField)
    text = textField.split(":").map((cp) => safeFromCodePoint(parseInt(cp, 10))).join("");
  let name, isPrintable;
  if (codepoint === 32)
    name = "space", isPrintable = !0;
  else if (codepoint === 13)
    name = "return", isPrintable = !0;
  else if (kittyCodepointNames[codepoint])
    name = kittyCodepointNames[codepoint], isPrintable = !1;
  else if (codepoint < 32 || codepoint >= 127 && codepoint <= 159 || codepoint >= 57344 && codepoint <= 63743)
    name = "", isPrintable = !1;
  else
    name = safeFromCodePoint(codepoint).toLowerCase(), isPrintable = !0;
  if (isPrintable && !text)
    text = safeFromCodePoint(codepoint);
  return {
    name,
    ...parseKittyModifiers(modifiers),
    eventType: resolveEventType(eventType),
    sequence: s,
    raw: s,
    isKittyProtocol: !0,
    isPrintable: isPrintable || text !== void 0,
    text
  };
}, parseKittySpecialKey = (s) => {
  let match = kittySpecialKeyRe.exec(s);
  if (!match)
    return null;
  let number = parseInt(match[1], 10), modifiers = match[2] ? Math.max(0, parseInt(match[2], 10) - 1) : 0, eventType = match[3] ? parseInt(match[3], 10) : 1, terminator = match[4];
  if (terminator !== "~" && number !== 1)
    return null;
  let name = terminator === "~" ? kittySpecialNumberKeys[number] : kittySpecialLetterKeys[terminator];
  if (!name)
    return null;
  return {
    name,
    ...parseKittyModifiers(modifiers),
    eventType: resolveEventType(eventType),
    sequence: s,
    raw: s,
    isKittyProtocol: !0,
    isPrintable: !1
  };
}, parseKeypress = (s = "") => {
  let parts;
  if (s instanceof Uint8Array)
    if (s[0] > 127 && s[1] === void 0)
      s = "\x1B" + String.fromCharCode(s[0] - 128);
    else
      s = textDecoder.decode(s);
  else if (s !== void 0 && typeof s !== "string")
    s = String(s);
  else if (!s)
    s = "";
  let kittyResult = parseKittyKeypress(s);
  if (kittyResult)
    return kittyResult;
  let kittySpecialResult = parseKittySpecialKey(s);
  if (kittySpecialResult)
    return kittySpecialResult;
  if (kittyKeyRe.test(s))
    return {
      name: "",
      ctrl: !1,
      meta: !1,
      shift: !1,
      sequence: s,
      raw: s,
      isKittyProtocol: !0,
      isPrintable: !1
    };
  let key = {
    name: "",
    ctrl: !1,
    meta: !1,
    shift: !1,
    sequence: s,
    raw: s
  };
  if (key.sequence = key.sequence || s || key.name, s === "\r" || s === "\x1B\r")
    key.raw = void 0, key.name = "return", key.meta = s.length === 2;
  else if (s === "\x1BOM" || s === "\x1B\x1BOM")
    key.raw = void 0, key.name = "return", key.sequence = "\r", key.meta = s.length === 4;
  else if (s === `
`)
    key.name = "enter";
  else if (s === "\t" || s === "\x1B\t")
    key.name = "tab", key.meta = s.length === 2;
  else if (s === "\b" || s === "\x1B\b")
    key.name = "backspace", key.meta = s.charAt(0) === "\x1B";
  else if (s === "" || s === "\x1B")
    key.name = "backspace", key.meta = s.charAt(0) === "\x1B";
  else if (s === "\x1B" || s === "\x1B\x1B")
    key.name = "escape", key.meta = s.length === 2;
  else if (/^\x1b?[ \x00]$/.test(s))
    key.name = "space", key.ctrl = s.endsWith("\x00"), key.meta = s.length === 2;
  else if (/^\x1b?[\x00-\x1f]$/.test(s)) {
    let codepoint = s.charCodeAt(s.length - 1);
    key.name = String.fromCharCode(codepoint + (codepoint <= 26 ? 96 : 64)), key.ctrl = !0, key.meta = s.length === 2;
  } else if (s.length === 1 && s >= "0" && s <= "9")
    key.name = "number";
  else if (s.length === 1 && s >= "a" && s <= "z")
    key.name = s;
  else if (s.length === 1 && s >= "A" && s <= "Z")
    key.name = s.toLowerCase(), key.shift = !0;
  else if (parts = metaKeyCodeRe.exec(s))
    key.name = parts[1].toLowerCase(), key.meta = !0, key.shift = /^[A-Z]$/.test(parts[1]);
  else if (parts = fnKeyRe.exec(s)) {
    let segs = [...s];
    if (segs[0] === "\x1B" && segs[1] === "\x1B")
      key.meta = !0;
    let code = [parts[1], parts[2], parts[4], parts[6]].filter(Boolean).join(""), modifier = (parts[3] || parts[5] || 1) - 1;
    key.ctrl = !!(modifier & 4), key.meta = key.meta || !!(modifier & 10), key.shift = !!(modifier & 1), key.code = code, key.name = keyName[code] ?? "", key.shift = isShiftKey(code) || key.shift, key.ctrl = isCtrlKey(code) || key.ctrl;
  }
  return key;
}, parse_keypress_default = parseKeypress;

// viewer/node_modules/ink/build/stream.js
var isTty = (stream) => ("isTTY" in stream) && stream.isTTY === !0, isRawModeStream = (stdin) => isTty(stdin) && ("setRawMode" in stdin) && typeof stdin.setRawMode === "function", getRawModeStream = (stdin) => isRawModeStream(stdin) ? stdin : void 0;

// viewer/node_modules/ink/build/components/AppContext.js
init_react_production();
var noopSuspension = {
  async resume() {},
  async[Symbol.asyncDispose]() {}
}, defaultValue = {
  exit(_errorOrResult) {},
  async waitUntilRenderFlush() {},
  suspendTerminal: async (callback) => {
    if (callback) {
      await callback();
      return;
    }
    return noopSuspension;
  }
}, AppContext = $createContext(defaultValue);
AppContext.displayName = "InternalAppContext";
var AppContext_default = AppContext;

// viewer/node_modules/ink/build/components/StdinContext.js
init_react_production();
import { EventEmitter } from "node:events";
import process8 from "node:process";
var StdinContext = $createContext({
  stdin: process8.stdin,
  internal_eventEmitter: new EventEmitter,
  setRawMode() {},
  setBracketedPasteMode() {},
  isRawModeSupported: !1,
  internal_exitOnCtrlC: !0
});
StdinContext.displayName = "InternalStdinContext";
var StdinContext_default = StdinContext;

// viewer/node_modules/ink/build/components/StdoutContext.js
init_react_production();
import process9 from "node:process";
var StdoutContext = $createContext({
  stdout: process9.stdout,
  write() {}
});
StdoutContext.displayName = "InternalStdoutContext";
var StdoutContext_default = StdoutContext;

// viewer/node_modules/ink/build/components/StderrContext.js
init_react_production();
import process10 from "node:process";
var StderrContext = $createContext({
  stderr: process10.stderr,
  write() {}
});
StderrContext.displayName = "InternalStderrContext";
var StderrContext_default = StderrContext;

// viewer/node_modules/ink/build/components/FocusContext.js
init_react_production();
var FocusContext = $createContext({
  activeId: void 0,
  add() {},
  remove() {},
  activate() {},
  deactivate() {},
  enableFocus() {},
  disableFocus() {},
  focusNext() {},
  focusPrevious() {},
  focus() {}
});
FocusContext.displayName = "InternalFocusContext";
var FocusContext_default = FocusContext;

// viewer/node_modules/ink/build/components/AnimationContext.js
init_react_production();
var AnimationContext = $createContext({
  renderThrottleMs: 0,
  subscribe() {
    return {
      startTime: 0,
      unsubscribe() {}
    };
  }
});
AnimationContext.displayName = "InternalAnimationContext";
var AnimationContext_default = AnimationContext;

// viewer/node_modules/ink/build/components/CursorContext.js
init_react_production();
var CursorContext = $createContext({
  setCursorPosition() {}
});
CursorContext.displayName = "InternalCursorContext";
var CursorContext_default = CursorContext;

// viewer/node_modules/ink/build/components/ErrorBoundary.js
init_react_production();
import { types } from "node:util";

// viewer/node_modules/ink/build/components/ErrorOverview.js
init_react_production();
var import_stack_utils = __toESM(require_stack_utils(), 1);
import * as fs2 from "node:fs";
import { relative } from "node:path";
import { cwd } from "node:process";
import { fileURLToPath } from "node:url";

// viewer/node_modules/convert-to-spaces/dist/index.js
var convertToSpaces = (input, spaces = 2) => input.replace(/^\t+/gm, ($1) => " ".repeat($1.length * spaces)), dist_default2 = convertToSpaces;

// viewer/node_modules/code-excerpt/dist/index.js
var generateLineNumbers = (line, around) => {
  let lineNumbers = [], min = line - around, max = line + around;
  for (let lineNumber = min;lineNumber <= max; lineNumber++)
    lineNumbers.push(lineNumber);
  return lineNumbers;
}, codeExcerpt = (source, line, options = {}) => {
  var _a;
  if (typeof source !== "string")
    throw TypeError("Source code is missing.");
  if (!line || line < 1)
    throw TypeError("Line number must start from `1`.");
  let lines = dist_default2(source).split(/\r?\n/);
  if (line > lines.length)
    return;
  return generateLineNumbers(line, (_a = options.around) !== null && _a !== void 0 ? _a : 3).filter((line) => lines[line - 1] !== void 0).map((line) => ({ line, value: lines[line - 1] }));
}, dist_default3 = codeExcerpt;

// viewer/node_modules/ink/build/components/Box.js
init_react_production();

// viewer/node_modules/ink/build/components/AccessibilityContext.js
init_react_production();
var AccessibilityContext = $createContext({
  isScreenReaderEnabled: !1
});

// viewer/node_modules/ink/build/components/BackgroundContext.js
init_react_production();
var BackgroundContext = $createContext(void 0);

// viewer/node_modules/ink/build/components/Box.js
var Box = $forwardRef(({ children, backgroundColor, flexWrap = "nowrap", flexDirection = "row", "aria-label": ariaLabel, "aria-hidden": ariaHidden, "aria-role": role, "aria-state": ariaState, ...style }, ref) => {
  let { isScreenReaderEnabled } = $use(AccessibilityContext), inheritedBackgroundColor = $use(BackgroundContext);
  if (isScreenReaderEnabled && ariaHidden)
    return null;
  let effectiveBackgroundColor = backgroundColor || inheritedBackgroundColor, boxElement = $createElement("ink-box", { ref, style: {
    flexWrap,
    flexDirection,
    flexGrow: 0,
    flexShrink: 1,
    ...style,
    backgroundColor,
    overflowX: style.overflowX ?? style.overflow ?? "visible",
    overflowY: style.overflowY ?? style.overflow ?? "visible"
  }, internal_accessibility: {
    role,
    state: ariaState
  } }, isScreenReaderEnabled && Boolean(ariaLabel) ? $createElement("ink-text", null, ariaLabel) : children);
  return $createElement(BackgroundContext, { value: effectiveBackgroundColor }, boxElement);
});
Box.displayName = "Box";
var Box_default = Box;

// viewer/node_modules/ink/build/components/Text.js
init_react_production();
function Text({ color, backgroundColor, dimColor = !1, bold = !1, italic = !1, underline = !1, strikethrough = !1, inverse = !1, wrap = "wrap", children, "aria-label": ariaLabel, "aria-hidden": ariaHidden = !1 }) {
  let { isScreenReaderEnabled } = $use(AccessibilityContext), inheritedBackgroundColor = $use(BackgroundContext), effectiveBackgroundColor = backgroundColor ?? inheritedBackgroundColor, childrenOrAriaLabel = isScreenReaderEnabled && Boolean(ariaLabel) ? ariaLabel : children;
  if (childrenOrAriaLabel === void 0 || childrenOrAriaLabel === null || isScreenReaderEnabled && ariaHidden)
    return null;
  let transform = (text) => {
    if (dimColor)
      text = source_default.dim(text);
    if (text = colorize_default(text, color, "foreground"), text = colorize_default(text, effectiveBackgroundColor, "background"), bold)
      text = source_default.bold(text);
    if (italic)
      text = source_default.italic(text);
    if (underline)
      text = source_default.underline(text);
    if (strikethrough)
      text = source_default.strikethrough(text);
    if (inverse)
      text = source_default.inverse(text);
    return text;
  };
  return $createElement(BackgroundContext, { value: effectiveBackgroundColor }, $createElement("ink-text", { style: {
    flexGrow: 0,
    flexShrink: 1,
    flexDirection: "row",
    textWrap: wrap
  }, internal_transform: isScreenReaderEnabled ? void 0 : transform }, childrenOrAriaLabel));
}

// viewer/node_modules/ink/build/components/ErrorOverview.js
var cleanupPath = (path) => path?.startsWith("file://") ? relative(cwd(), fileURLToPath(path)) : path, stackUtils = new import_stack_utils.default({
  cwd: cwd(),
  internals: import_stack_utils.default.nodeInternals()
});
function ErrorOverview({ error }) {
  let stack = error.stack?.split(`
`).slice(error.message.split(`
`).length), origin = stack ? stackUtils.parseLine(stack[0]) : void 0, filePath = cleanupPath(origin?.file), excerpt, lineWidth = 0, stackLineCounts = /* @__PURE__ */ new Map;
  if (filePath !== void 0 && filePath !== "" && origin?.line !== void 0 && origin.line !== 0) {
    try {
      let sourceCode = fs2.readFileSync(filePath, "utf8");
      excerpt = dist_default3(sourceCode, origin.line);
    } catch {}
    if (excerpt)
      for (let { line } of excerpt)
        lineWidth = Math.max(lineWidth, String(line).length);
  }
  return $createElement(Box_default, { flexDirection: "column", padding: 1 }, $createElement(Box_default, null, $createElement(Text, { backgroundColor: "red", color: "white" }, " ", "ERROR", " "), $createElement(Text, null, " ", error.message)), origin && filePath !== void 0 && filePath !== "" ? $createElement(Box_default, { marginTop: 1 }, $createElement(Text, { dimColor: !0 }, filePath, ":", origin.line, ":", origin.column)) : null, origin && excerpt ? $createElement(Box_default, { marginTop: 1, flexDirection: "column" }, excerpt.map(({ line, value }) => $createElement(Box_default, { key: line }, $createElement(Box_default, { width: lineWidth + 1 }, $createElement(Text, { dimColor: line !== origin.line, backgroundColor: line === origin.line ? "red" : void 0, color: line === origin.line ? "white" : void 0, "aria-label": line === origin.line ? `Line ${line}, error` : `Line ${line}` }, String(line).padStart(lineWidth, " "), ":")), $createElement(Text, { key: line, backgroundColor: line === origin.line ? "red" : void 0, color: line === origin.line ? "white" : void 0 }, " " + value)))) : null, stack ? $createElement(Box_default, { marginTop: 1, flexDirection: "column" }, stack.map((line) => {
    let parsedLine = stackUtils.parseLine(line), lineCount = stackLineCounts.get(line) ?? 0;
    stackLineCounts.set(line, lineCount + 1);
    let key = `${line}-${lineCount}`;
    if (parsedLine?.file === void 0 || parsedLine.file === "" || parsedLine.line === void 0 || parsedLine.line === 0 || parsedLine.column === void 0 || parsedLine.column === 0)
      return $createElement(Box_default, { key }, $createElement(Text, { dimColor: !0 }, "- "), $createElement(Text, { dimColor: !0, bold: !0 }, line, "\\t", " "));
    return $createElement(Box_default, { key }, $createElement(Text, { dimColor: !0 }, "- "), $createElement(Text, { dimColor: !0, bold: !0 }, parsedLine.function), $createElement(Text, { dimColor: !0, color: "gray", "aria-label": `at ${cleanupPath(parsedLine.file) ?? ""} line ${parsedLine.line} column ${parsedLine.column}` }, " ", "(", cleanupPath(parsedLine.file) ?? "", ":", parsedLine.line, ":", parsedLine.column, ")"));
  })) : null);
}

// viewer/node_modules/ink/build/components/ErrorBoundary.js
class ErrorBoundary extends $PureComponent {
  static displayName = "InternalErrorBoundary";
  static getDerivedStateFromError(error) {
    return {
      error: types.isNativeError(error) ? error : Error(String(error))
    };
  }
  state = {
    error: void 0
  };
  componentDidCatch() {
    this.props.onError(this.state.error);
  }
  render() {
    return this.state.error ? $createElement(ErrorOverview, { error: this.state.error }) : this.props.children;
  }
}

// viewer/node_modules/ink/build/components/App.js
var uniqueFocusables = (focusables) => {
  let seenIds = /* @__PURE__ */ new Set;
  return focusables.filter((focusable) => {
    if (seenIds.has(focusable.id))
      return !1;
    return seenIds.add(focusable.id), !0;
  });
};
function App({ children, stdin, stdout, stderr, writeToStdout, writeToStderr, exitOnCtrlC, onExit, onWaitUntilRenderFlush, onSuspendTerminal, onKittyQueryResponse, onRegisterInputControl, setCursorPosition, interactive, renderThrottleMs }) {
  let isFocusEnabledRef = $useRef(!0), [activeFocusId, setActiveFocusId] = $useState(void 0), focusablesRef = $useRef([]), animationSubscribersRef = $useRef(/* @__PURE__ */ new Map), animationTimerRef = $useRef(void 0), rawModeEnabledCountRef = $useRef(0), pendingDisableRawModeRef = $useRef(!1), isInputPausedRef = $useRef(!1), bracketedPasteModeEnabledCountRef = $useRef(0), eventEmitterRef = $useRef(new EventEmitter2);
  eventEmitterRef.current.setMaxListeners(1 / 0);
  let readableListenerRef = $useRef(void 0), inputParserRef = $useRef(createInputParser()), pendingInputFlushRef = $useRef(void 0), pendingInputFlushDelayMilliseconds = 20, clearPendingInputFlush = $useCallback(() => {
    if (!pendingInputFlushRef.current)
      return;
    clearTimeout(pendingInputFlushRef.current), pendingInputFlushRef.current = void 0;
  }, []), clearAnimationTimer = $useCallback(() => {
    if (!animationTimerRef.current)
      return;
    clearTimeout(animationTimerRef.current), animationTimerRef.current = void 0;
  }, []), scheduleAnimationTick = $useCallback(() => {
    if (clearAnimationTimer(), animationSubscribersRef.current.size === 0)
      return;
    let nextDueTime = 1 / 0;
    for (let subscriber of animationSubscribersRef.current.values())
      nextDueTime = Math.min(nextDueTime, subscriber.nextDueTime);
    let delay = Math.max(0, nextDueTime - performance.now());
    animationTimerRef.current = setTimeout(() => {
      animationTimerRef.current = void 0;
      let currentTime = performance.now();
      for (let subscriber of animationSubscribersRef.current.values()) {
        if (currentTime < subscriber.nextDueTime)
          continue;
        subscriber.callback(currentTime);
        let elapsedTime = currentTime - subscriber.startTime, elapsedFrames = Math.floor(elapsedTime / subscriber.interval) + 1;
        subscriber.nextDueTime = subscriber.startTime + elapsedFrames * subscriber.interval;
      }
      scheduleAnimationTick();
    }, delay);
  }, [clearAnimationTimer]), animationSubscribe = $useCallback((callback, interval) => {
    let startTime = performance.now();
    return animationSubscribersRef.current.set(callback, {
      callback,
      interval,
      startTime,
      nextDueTime: startTime + interval
    }), scheduleAnimationTick(), {
      startTime,
      unsubscribe() {
        if (animationSubscribersRef.current.delete(callback), animationSubscribersRef.current.size === 0) {
          clearAnimationTimer();
          return;
        }
        scheduleAnimationTick();
      }
    };
  }, [clearAnimationTimer, scheduleAnimationTick]);
  $useEffect(() => () => {
    clearAnimationTimer();
  }, [clearAnimationTimer]);
  let rawModeStdin = getRawModeStream(stdin), isRawModeSupported = rawModeStdin !== void 0, detachReadableListener = $useCallback(() => {
    if (!readableListenerRef.current)
      return;
    stdin.removeListener("readable", readableListenerRef.current), readableListenerRef.current = void 0;
  }, [stdin]), clearInputState = $useCallback(() => {
    inputParserRef.current.reset(), clearPendingInputFlush(), detachReadableListener();
  }, [clearPendingInputFlush, detachReadableListener]), disableRawMode = $useCallback(() => {
    if (!rawModeStdin)
      return;
    pendingDisableRawModeRef.current = !1, rawModeStdin.setRawMode(!1), rawModeStdin.unref?.(), rawModeEnabledCountRef.current = 0, clearInputState();
  }, [rawModeStdin, clearInputState]), handleExit = $useCallback((errorOrResult) => {
    if (isRawModeSupported && (rawModeEnabledCountRef.current > 0 || pendingDisableRawModeRef.current))
      disableRawMode();
    onExit(errorOrResult);
  }, [isRawModeSupported, disableRawMode, onExit]), handleInput = $useCallback((input) => {
    let key = parse_keypress_default(input);
    if (exitOnCtrlC && key.ctrl && key.name === "c" && key.eventType !== "release") {
      handleExit();
      return;
    }
    if (isFocusEnabledRef.current && key.name === "escape" && key.eventType !== "release" && !key.shift && !key.ctrl && !key.meta && key.super !== !0 && key.hyper !== !0)
      setActiveFocusId(void 0);
  }, [exitOnCtrlC, handleExit]), emitInput = $useCallback((input) => {
    handleInput(input), eventEmitterRef.current.emit("input", input);
  }, [handleInput]), schedulePendingInputFlush = $useCallback(() => {
    clearPendingInputFlush(), pendingInputFlushRef.current = setTimeout(() => {
      pendingInputFlushRef.current = void 0;
      let pendingEscape = inputParserRef.current.flushPendingEscape();
      if (pendingEscape === void 0 || pendingEscape === "")
        return;
      emitInput(pendingEscape);
    }, pendingInputFlushDelayMilliseconds);
  }, [clearPendingInputFlush, emitInput]), handleReadable = $useCallback(() => {
    let handleInputEvent = (event) => {
      if (typeof event === "string") {
        if (/^\u{1B}\[\?\d+u$/u.test(event)) {
          onKittyQueryResponse();
          return;
        }
        if (isCompleteControlSequence(event)) {
          let key = parse_keypress_default(event);
          if (!key.isKittyProtocol && key.name === "")
            return;
        }
        emitInput(event);
      } else {
        if (eventEmitterRef.current.listenerCount("paste") === 0) {
          emitInput(event.paste);
          return;
        }
        eventEmitterRef.current.emit("paste", event.paste);
      }
    };
    clearPendingInputFlush();
    let chunk;
    while ((chunk = stdin.read()) !== null)
      for (let event of inputParserRef.current.push(chunk))
        handleInputEvent(event);
    if (inputParserRef.current.hasPendingEscape())
      schedulePendingInputFlush();
  }, [
    stdin,
    emitInput,
    clearPendingInputFlush,
    schedulePendingInputFlush,
    onKittyQueryResponse
  ]), attachReadableListener = $useCallback(() => {
    if (readableListenerRef.current)
      return;
    readableListenerRef.current = handleReadable, stdin.addListener("readable", handleReadable);
  }, [stdin, handleReadable]), handleSetRawMode = $useCallback((isEnabled) => {
    if (!rawModeStdin) {
      if (stdin === process11.stdin)
        throw Error(`Raw mode is not supported on the current process.stdin, which Ink uses as input stream by default.
Read about how to prevent this error on https://github.com/vadimdemedes/ink/#israwmodesupported`);
      throw Error(`Raw mode is not supported on the stdin provided to Ink.
Read about how to prevent this error on https://github.com/vadimdemedes/ink/#israwmodesupported`);
    }
    if (rawModeStdin.setEncoding("utf8"), isEnabled) {
      if (rawModeEnabledCountRef.current === 0) {
        let isRawModeAlreadyEnabled = pendingDisableRawModeRef.current;
        if (pendingDisableRawModeRef.current = !1, !isInputPausedRef.current) {
          if (!isRawModeAlreadyEnabled)
            rawModeStdin.ref?.(), rawModeStdin.setRawMode(!0);
          attachReadableListener();
        }
      }
      rawModeEnabledCountRef.current++;
      return;
    }
    if (rawModeEnabledCountRef.current === 0 || --rawModeEnabledCountRef.current !== 0 || isInputPausedRef.current)
      return;
    clearInputState(), pendingDisableRawModeRef.current = !0, queueMicrotask(() => {
      if (!pendingDisableRawModeRef.current)
        return;
      disableRawMode();
    });
  }, [
    rawModeStdin,
    stdin,
    attachReadableListener,
    clearInputState,
    disableRawMode
  ]), handleSetBracketedPasteMode = $useCallback((isEnabled) => {
    if (!stdout.isTTY)
      return;
    if (isEnabled) {
      if (bracketedPasteModeEnabledCountRef.current === 0 && !isInputPausedRef.current)
        stdout.write("\x1B[?2004h");
      bracketedPasteModeEnabledCountRef.current++;
      return;
    }
    if (bracketedPasteModeEnabledCountRef.current === 0)
      return;
    if (--bracketedPasteModeEnabledCountRef.current === 0 && !isInputPausedRef.current)
      stdout.write("\x1B[?2004l");
  }, [stdout]), pauseInput = $useCallback(() => {
    if (isInputPausedRef.current = !0, bracketedPasteModeEnabledCountRef.current > 0 && stdout.isTTY)
      try {
        stdout.write("\x1B[?2004l");
      } catch {}
    if (!(isRawModeSupported && (rawModeEnabledCountRef.current > 0 || pendingDisableRawModeRef.current)))
      return;
    pendingDisableRawModeRef.current = !1, rawModeStdin?.setRawMode(!1), rawModeStdin?.unref?.(), clearInputState();
  }, [isRawModeSupported, rawModeStdin, stdout, clearInputState]), resumeInput = $useCallback(() => {
    if (isInputPausedRef.current = !1, isRawModeSupported && rawModeEnabledCountRef.current > 0)
      rawModeStdin?.setEncoding("utf8"), rawModeStdin?.ref?.(), rawModeStdin?.setRawMode(!0), attachReadableListener();
    if (bracketedPasteModeEnabledCountRef.current > 0 && stdout.isTTY)
      try {
        stdout.write("\x1B[?2004h");
      } catch {}
  }, [isRawModeSupported, rawModeStdin, stdout, attachReadableListener]);
  $useInsertionEffect(() => {
    onRegisterInputControl(pauseInput, resumeInput);
  }, [onRegisterInputControl, pauseInput, resumeInput]);
  let findNextFocusable = $useCallback((currentFocusables, currentActiveFocusId) => {
    let activeIndex = currentFocusables.findIndex((focusable) => focusable.id === currentActiveFocusId);
    for (let index = activeIndex + 1;index < currentFocusables.length; index++) {
      let focusable = currentFocusables[index];
      if (focusable?.isActive)
        return focusable.id;
    }
    return;
  }, []), findPreviousFocusable = $useCallback((currentFocusables, currentActiveFocusId) => {
    let activeIndex = currentFocusables.findIndex((focusable) => focusable.id === currentActiveFocusId);
    for (let index = activeIndex - 1;index >= 0; index--) {
      let focusable = currentFocusables[index];
      if (focusable?.isActive)
        return focusable.id;
    }
    return;
  }, []), focusNext = $useCallback(() => {
    let currentFocusables = uniqueFocusables(focusablesRef.current);
    setActiveFocusId((currentActiveFocusId) => {
      let firstFocusableId = currentFocusables.find((focusable) => focusable.isActive)?.id;
      return findNextFocusable(currentFocusables, currentActiveFocusId) ?? firstFocusableId;
    });
  }, [findNextFocusable]), focusPrevious = $useCallback(() => {
    let currentFocusables = uniqueFocusables(focusablesRef.current);
    setActiveFocusId((currentActiveFocusId) => {
      let lastFocusableId = currentFocusables.findLast((focusable) => focusable.isActive)?.id;
      return findPreviousFocusable(currentFocusables, currentActiveFocusId) ?? lastFocusableId;
    });
  }, [findPreviousFocusable]);
  $useEffect(() => {
    let handleTabNavigation = (input) => {
      if (!isFocusEnabledRef.current || focusablesRef.current.length === 0)
        return;
      let key = parse_keypress_default(input);
      if (key.name !== "tab" || key.eventType === "release" || key.ctrl || key.meta || key.super === !0 || key.hyper === !0)
        return;
      if (key.shift)
        focusPrevious();
      else
        focusNext();
    };
    eventEmitterRef.current.on("input", handleTabNavigation);
    let emitter = eventEmitterRef.current;
    return () => {
      emitter.off("input", handleTabNavigation);
    };
  }, [focusNext, focusPrevious]);
  let enableFocus = $useCallback(() => {
    isFocusEnabledRef.current = !0;
  }, []), disableFocus = $useCallback(() => {
    isFocusEnabledRef.current = !1, setActiveFocusId(void 0);
  }, []), focus = $useCallback((id) => {
    if (focusablesRef.current.some((focusable) => focusable.id === id && focusable.isActive))
      setActiveFocusId(id);
  }, []), addFocusable = $useCallback((id, { autoFocus }) => {
    if (focusablesRef.current = [...focusablesRef.current, { id, isActive: !0 }], autoFocus && isFocusEnabledRef.current)
      setActiveFocusId((currentActiveFocusId) => currentActiveFocusId ?? id);
  }, []), removeFocusable = $useCallback((id) => {
    setActiveFocusId((currentActiveFocusId) => currentActiveFocusId === id ? void 0 : currentActiveFocusId), focusablesRef.current = focusablesRef.current.filter((focusable) => focusable.id !== id);
  }, []), activateFocusable = $useCallback((id) => {
    focusablesRef.current = focusablesRef.current.map((focusable) => focusable.id === id ? { id, isActive: !0 } : focusable);
  }, []), deactivateFocusable = $useCallback((id) => {
    setActiveFocusId((currentActiveFocusId) => currentActiveFocusId === id ? void 0 : currentActiveFocusId), focusablesRef.current = focusablesRef.current.map((focusable) => focusable.id === id ? { id, isActive: !1 } : focusable);
  }, []);
  $useEffect(() => () => {
    let canWriteToStdout = !stdout.destroyed && !stdout.writableEnded;
    if (interactive && canWriteToStdout)
      cli_cursor_default.show(stdout);
    if (isRawModeSupported && (rawModeEnabledCountRef.current > 0 || pendingDisableRawModeRef.current))
      disableRawMode();
    if (!(bracketedPasteModeEnabledCountRef.current > 0))
      return;
    if (canWriteToStdout && stdout.isTTY)
      stdout.write("\x1B[?2004l");
    bracketedPasteModeEnabledCountRef.current = 0;
  }, [stdout, isRawModeSupported, disableRawMode, interactive]);
  let appContextValue = $useMemo(() => ({
    exit: handleExit,
    waitUntilRenderFlush: onWaitUntilRenderFlush,
    suspendTerminal: onSuspendTerminal
  }), [handleExit, onWaitUntilRenderFlush, onSuspendTerminal]), stdinContextValue = $useMemo(() => ({
    stdin,
    setRawMode: handleSetRawMode,
    setBracketedPasteMode: handleSetBracketedPasteMode,
    isRawModeSupported,
    internal_exitOnCtrlC: exitOnCtrlC,
    internal_eventEmitter: eventEmitterRef.current
  }), [
    stdin,
    handleSetRawMode,
    handleSetBracketedPasteMode,
    isRawModeSupported,
    exitOnCtrlC
  ]), stdoutContextValue = $useMemo(() => ({
    stdout,
    write: writeToStdout
  }), [stdout, writeToStdout]), stderrContextValue = $useMemo(() => ({
    stderr,
    write: writeToStderr
  }), [stderr, writeToStderr]), cursorContextValue = $useMemo(() => ({
    setCursorPosition
  }), [setCursorPosition]), focusContextValue = $useMemo(() => ({
    activeId: activeFocusId,
    add: addFocusable,
    remove: removeFocusable,
    activate: activateFocusable,
    deactivate: deactivateFocusable,
    enableFocus,
    disableFocus,
    focusNext,
    focusPrevious,
    focus
  }), [
    activeFocusId,
    addFocusable,
    removeFocusable,
    activateFocusable,
    deactivateFocusable,
    enableFocus,
    disableFocus,
    focusNext,
    focusPrevious,
    focus
  ]), animationContextValue = $useMemo(() => ({
    renderThrottleMs,
    subscribe: animationSubscribe
  }), [animationSubscribe, renderThrottleMs]);
  return $createElement(AppContext_default, { value: appContextValue }, $createElement(StdinContext_default, { value: stdinContextValue }, $createElement(StdoutContext_default, { value: stdoutContextValue }, $createElement(StderrContext_default, { value: stderrContextValue }, $createElement(FocusContext_default, { value: focusContextValue }, $createElement(AnimationContext_default, { value: animationContextValue }, $createElement(CursorContext_default, { value: cursorContextValue }, $createElement(ErrorBoundary, { onError: handleExit }, children))))))));
}
App.displayName = "InternalApp";
var App_default = App;

// viewer/node_modules/ink/build/components/RootNodeContext.js
init_react_production();
var RootNodeContext = $createContext(void 0), RootNodeContext_default = RootNodeContext;

// viewer/node_modules/ink/build/ink.js
var noop3 = () => {}, yieldImmediate = async () => new Promise((resolve) => {
  setImmediate(resolve);
}), isWindowsConsole = process12.platform === "win32", homeAndEraseDown = cursorTo(0, 0) + eraseDown, shouldClearTerminalForFrame = ({ isStdoutTty, viewportRows, previousViewportRows, previousOutputHeight, nextOutputHeight, isUnmounting }) => {
  if (!isStdoutTty)
    return !1;
  let wasFullscreen = previousOutputHeight >= viewportRows, isFullscreen = nextOutputHeight >= viewportRows;
  if (isWindowsConsole && (wasFullscreen || isFullscreen))
    return !0;
  let hadPreviousFrame = previousOutputHeight > 0, wasOverflowing = previousOutputHeight > viewportRows, isOverflowing = nextOutputHeight > viewportRows, isLeavingFullscreen = wasFullscreen && nextOutputHeight < viewportRows, isViewportShrinking = viewportRows < previousViewportRows;
  return wasOverflowing || isOverflowing && hadPreviousFrame || isLeavingFullscreen || isViewportShrinking && wasFullscreen || isUnmounting && wasFullscreen;
}, isErrorInput = (value) => value instanceof Error || Object.prototype.toString.call(value) === "[object Error]", getWritableStreamState = (stdout) => ({
  canWriteToStdout: !stdout.destroyed && !stdout.writableEnded && (stdout.writable ?? !0)
}), settleThrottle = (throttled, canWriteToStdout) => {
  if (throttled === void 0 || throttled === null || typeof throttled.flush !== "function")
    return;
  let throttledValue = throttled;
  if (canWriteToStdout)
    throttledValue.flush();
  else if (typeof throttledValue.cancel === "function")
    throttledValue.cancel();
};

class Ink {
  options;
  log;
  cursorPosition;
  throttledLog;
  isScreenReaderEnabled;
  interactive;
  renderThrottleMs;
  alternateScreen;
  isUnmounted;
  isUnmounting;
  lastOutput;
  lastOutputToRender;
  lastOutputHeight;
  lastTerminalWidth;
  lastTerminalHeight;
  container;
  rootNode;
  fullStaticOutput;
  hasRenderedStaticOutput;
  exitPromise;
  exitResult;
  beforeExitHandler;
  restoreConsole;
  unsubscribeResize;
  throttledOnRender;
  hasPendingThrottledRender = !1;
  kittyProtocolEnabled = !1;
  kittyFlags;
  finishKittyDetection;
  nextRenderCommit;
  isSuspended = !1;
  pauseInput;
  resumeInput;
  isConcurrent;
  resized = () => {
    let { columns: currentWidth, rows: currentHeight } = getWindowSize(this.options.stdout);
    if (currentWidth < this.lastTerminalWidth || currentHeight < this.lastTerminalHeight && this.log.getCursorPosition() !== void 0)
      this.log.clear(), this.lastOutput = "", this.lastOutputToRender = "", this.lastOutputHeight = 0;
    this.calculateLayout(), emitLayoutListeners(this.rootNode), this.onRender(), this.lastTerminalWidth = currentWidth, this.lastTerminalHeight = currentHeight;
  };
  resolveExitPromise = () => {};
  rejectExitPromise = () => {};
  unsubscribeExit = () => {};
  handleAppExit = (errorOrResult) => {
    if (this.isUnmounted || this.isUnmounting)
      return;
    if (isErrorInput(errorOrResult)) {
      this.unmount(errorOrResult);
      return;
    }
    this.exitResult = errorOrResult, this.unmount();
  };
  setCursorPosition = (position) => {
    this.cursorPosition = position, this.log.setCursorPosition(position);
  };
  handleKittyQueryResponse = () => {
    this.finishKittyDetection?.(!0);
  };
  restoreLastOutput = () => {
    if (!this.interactive)
      return;
    if (this.isScreenReaderEnabled) {
      this.options.stdout.write(this.lastOutputToRender), this.log.setCursorPosition(void 0), this.log.sync(this.lastOutputToRender);
      return;
    }
    this.log.setCursorPosition(this.cursorPosition), this.log(this.lastOutputToRender === "" ? this.lastOutput + `
` : this.lastOutputToRender);
  };
  calculateLayout = () => {
    let { yogaNode } = this.rootNode;
    if (!yogaNode)
      return;
    let terminalWidth = getWindowSize(this.options.stdout).columns;
    yogaNode.setWidth(terminalWidth), yogaNode.calculateLayout(void 0, void 0, src_default.DIRECTION_LTR);
  };
  handleStaticChange = () => {
    this.fullStaticOutput = "", this.hasRenderedStaticOutput = !1;
  };
  onRender = () => {
    if (this.hasPendingThrottledRender = !1, this.isUnmounted)
      return;
    if (this.isSuspended) {
      if (this.nextRenderCommit)
        this.nextRenderCommit.resolve(), this.nextRenderCommit = void 0;
      return;
    }
    if (this.nextRenderCommit)
      this.nextRenderCommit.resolve(), this.nextRenderCommit = void 0;
    if (this.lastOutputHeight === 0 && this.lastOutput !== "" && !this.isUnmounting)
      this.lastOutputToRender = "";
    let startTime = performance.now(), { output, outputHeight, staticOutput } = renderer_default(this.rootNode, this.isScreenReaderEnabled), renderTime = performance.now() - startTime;
    this.renderFrame(output, outputHeight, staticOutput), this.options.onRender?.({ renderTime });
  };
  constructor(options) {
    autoBind(this), this.options = options, this.rootNode = createNode("ink-root"), this.rootNode.onComputeLayout = this.calculateLayout, this.isScreenReaderEnabled = options.isScreenReaderEnabled ?? process12.env.INK_SCREEN_READER === "true", this.interactive = this.resolveInteractiveOption(options.interactive), this.alternateScreen = !1;
    let isUnthrottled = options.debug || this.isScreenReaderEnabled, maxFps = options.maxFps ?? 30, renderThrottleMs = maxFps > 0 ? Math.max(1, Math.ceil(1000 / maxFps)) : 0;
    if (this.renderThrottleMs = isUnthrottled ? 0 : renderThrottleMs, isUnthrottled)
      this.rootNode.onRender = this.onRender, this.throttledOnRender = void 0;
    else {
      let throttled = throttle(this.onRender, renderThrottleMs, {
        leading: !0,
        trailing: !0
      });
      this.rootNode.onRender = () => {
        this.hasPendingThrottledRender = !0, throttled();
      }, this.throttledOnRender = throttled;
    }
    this.rootNode.onImmediateRender = this.onRender, this.rootNode.onStaticChange = this.handleStaticChange, this.log = log_update_default.create(options.stdout, {
      incremental: options.incrementalRendering
    }), this.cursorPosition = void 0, this.throttledLog = isUnthrottled ? this.log : throttle((output) => {
      let shouldWrite = this.log.willRender(output), shouldSync = this.shouldSync();
      if (shouldSync && shouldWrite)
        this.options.stdout.write(bsu);
      if (this.log(output), shouldSync && shouldWrite)
        this.options.stdout.write(esu);
    }, void 0, {
      leading: !0,
      trailing: !0
    }), this.isUnmounted = !1, this.isUnmounting = !1, this.isConcurrent = options.concurrent ?? !1, this.lastOutput = "", this.lastOutputToRender = "", this.lastOutputHeight = 0;
    let { columns, rows } = getWindowSize(this.options.stdout);
    this.lastTerminalWidth = columns, this.lastTerminalHeight = rows, this.fullStaticOutput = "", this.hasRenderedStaticOutput = !1;
    let rootTag = options.concurrent ? $ConcurrentRoot : $LegacyRoot;
    if (this.container = reconciler_default.createContainer(this.rootNode, rootTag, null, !1, null, "id", () => {}, () => {}, () => {}, () => {}, null), this.unsubscribeExit = import_signal_exit2.default(this.unmount, { alwaysLast: !1 }), this.setAlternateScreen(Boolean(options.alternateScreen)), process12.env.DEV === "true")
      reconciler_default.injectIntoDevTools();
    if (options.patchConsole)
      this.patchConsole();
    if (this.interactive)
      options.stdout.on("resize", this.resized), this.unsubscribeResize = () => {
        options.stdout.off("resize", this.resized);
      };
    this.initKittyKeyboard(), this.exitPromise = new Promise((resolve, reject) => {
      this.resolveExitPromise = resolve, this.rejectExitPromise = reject;
    }), this.exitPromise.catch(noop3);
  }
  renderFrame(output, outputHeight, staticOutput) {
    let hasStaticOutput = staticOutput !== "";
    if (this.options.debug) {
      if (hasStaticOutput)
        this.fullStaticOutput += staticOutput, this.hasRenderedStaticOutput = !0;
      this.lastOutput = output, this.lastOutputToRender = output, this.lastOutputHeight = outputHeight, this.options.stdout.write(this.fullStaticOutput + output);
      return;
    }
    if (!this.interactive) {
      if (hasStaticOutput)
        this.options.stdout.write(staticOutput);
      this.lastOutput = output, this.lastOutputToRender = output + `
`, this.lastOutputHeight = outputHeight;
      return;
    }
    if (this.isScreenReaderEnabled) {
      let shouldSync = this.shouldSync();
      if (shouldSync)
        this.options.stdout.write(bsu);
      let terminalWidth = getWindowSize(this.options.stdout).columns, wrappedOutput = wrapAnsi(output, terminalWidth, {
        trim: !1,
        hard: !0
      });
      if (!hasStaticOutput && wrappedOutput === this.lastOutputToRender) {
        if (shouldSync)
          this.options.stdout.write(esu);
        return;
      }
      if (this.log.clear(), this.lastOutputHeight = 0, hasStaticOutput) {
        if (this.options.stdout.write(staticOutput), this.alternateScreen)
          this.fullStaticOutput += staticOutput;
      }
      if (this.options.stdout.write(wrappedOutput), this.lastOutput = output, this.lastOutputToRender = wrappedOutput, this.lastOutputHeight = wrappedOutput === "" ? 0 : wrappedOutput.split(`
`).length, this.log.setCursorPosition(void 0), this.log.sync(wrappedOutput), shouldSync)
        this.options.stdout.write(esu);
      return;
    }
    if (hasStaticOutput) {
      if (this.hasRenderedStaticOutput = !0, this.alternateScreen)
        this.fullStaticOutput += staticOutput;
    }
    this.renderInteractiveFrame(output, outputHeight, hasStaticOutput ? staticOutput : "");
  }
  setAlternateScreen(isEnabled) {
    if (this.alternateScreen = this.resolveAlternateScreenOption(isEnabled, this.interactive), !this.alternateScreen)
      return;
    this.writeBestEffort(this.options.stdout, enterAlternativeScreen), this.writeBestEffort(this.options.stdout, hideCursorEscape);
  }
  resolveInteractiveOption(interactive) {
    return interactive ?? (!is_in_ci_default && Boolean(this.options.stdout.isTTY));
  }
  resolveAlternateScreenOption(alternateScreen, isInteractive) {
    return Boolean(alternateScreen) && isInteractive && Boolean(this.options.stdout.isTTY);
  }
  shouldSync() {
    return shouldSynchronize(this.options.stdout, this.interactive);
  }
  writeBestEffort(stream, data) {
    try {
      stream.write(data);
    } catch {}
  }
  async awaitExit() {
    try {
      await this.exitPromise;
    } catch {}
  }
  hasPendingConcurrentWork() {
    let concurrentContainer = this.container;
    return (concurrentContainer.pendingLanes ?? 0) !== 0 && concurrentContainer.callbackNode !== void 0 && concurrentContainer.callbackNode !== null;
  }
  async awaitNextRender() {
    return this.nextRenderCommit ??= Promise.withResolvers(), this.nextRenderCommit.promise;
  }
  renderInteractiveFrame(output, outputHeight, staticOutput) {
    let hasStaticOutput = staticOutput !== "", isStdoutTty = Boolean(this.options.stdout.isTTY), viewportRows = isStdoutTty ? getWindowSize(this.options.stdout).rows : 24, outputToRender = isStdoutTty && outputHeight >= viewportRows ? output : output + `
`, previousViewportRows = this.lastTerminalHeight, shouldClearTerminal = shouldClearTerminalForFrame({
      isStdoutTty,
      viewportRows,
      previousViewportRows,
      previousOutputHeight: this.lastOutputHeight,
      nextOutputHeight: outputHeight,
      isUnmounting: this.isUnmounting
    });
    if (this.lastTerminalHeight = viewportRows, !shouldClearTerminal && !hasStaticOutput && outputToRender === this.lastOutputToRender && !this.log.isCursorDirty())
      return;
    if (this.log.setCursorPosition(this.cursorPosition), shouldClearTerminal) {
      let shouldSync = this.shouldSync();
      if (shouldSync)
        this.options.stdout.write(bsu);
      if (this.alternateScreen)
        this.options.stdout.write(homeAndEraseDown + this.fullStaticOutput + outputToRender);
      else if (this.lastOutputHeight >= viewportRows) {
        let erasePrefix = homeAndEraseDown, previousCursor = this.log.getCursorPosition();
        if (!isWindowsConsole && previousCursor && viewportRows < previousViewportRows)
          erasePrefix = (previousCursor.y > 0 ? cursorUp(previousCursor.y) : "") + cursorTo(0) + eraseDown;
        this.options.stdout.write(erasePrefix + staticOutput + outputToRender);
      } else
        this.log.clear(), this.options.stdout.write(staticOutput + outputToRender);
      if (this.lastOutput = output, this.lastOutputToRender = outputToRender, this.lastOutputHeight = outputHeight, this.log.sync(outputToRender), shouldSync)
        this.options.stdout.write(esu);
      return;
    }
    if (hasStaticOutput) {
      let shouldSync = this.shouldSync();
      if (shouldSync)
        this.options.stdout.write(bsu);
      if (this.log.clear(), this.options.stdout.write(staticOutput), this.log(outputToRender), shouldSync)
        this.options.stdout.write(esu);
    } else
      this.throttledLog(outputToRender);
    this.lastOutput = output, this.lastOutputToRender = outputToRender, this.lastOutputHeight = outputHeight;
  }
  initKittyKeyboard() {
    if (!this.options.kittyKeyboard)
      return;
    let options = this.options.kittyKeyboard, mode = options.mode ?? "auto";
    if (mode === "disabled")
      return;
    let flags = options.flags ?? ["disambiguateEscapeCodes"];
    if (mode === "enabled") {
      if (isTty(this.options.stdin) && this.options.stdout.isTTY)
        this.enableKittyProtocol(flags);
      return;
    }
    if (!this.interactive || !isTty(this.options.stdin) || !this.options.stdout.isTTY)
      return;
    this.confirmKittySupport(flags);
  }
  confirmKittySupport(flags) {
    let finish = (isSupported) => {
      if (this.finishKittyDetection = void 0, clearTimeout(timer), isSupported && !this.isUnmounted)
        this.enableKittyProtocol(flags);
    }, timer = setTimeout(() => {
      finish(!1);
    }, 200);
    this.finishKittyDetection = finish, this.options.stdout.write("\x1B[?u");
  }
  enableKittyProtocol(flags) {
    this.options.stdout.write(`\x1B[>${resolveFlags(flags)}u`), this.kittyProtocolEnabled = !0, this.kittyFlags = flags;
  }
  beginSuspend() {
    if (!this.interactive)
      return;
    if (this.isSuspended)
      throw Error("The terminal is already suspended. Resume the current suspension before suspending again.");
    if (this.finishKittyDetection?.(!1), this.isSuspended = !0, !this.interactive || this.isUnmounted || this.isUnmounting)
      return;
    try {
      let { stdout } = this.options, { canWriteToStdout } = getWritableStreamState(stdout);
      if (settleThrottle(this.throttledOnRender, canWriteToStdout), settleThrottle(this.throttledLog, canWriteToStdout), canWriteToStdout) {
        if (this.log.clear(), this.log.done(), this.kittyProtocolEnabled)
          this.writeBestEffort(this.options.stdout, "\x1B[<u"), this.kittyProtocolEnabled = !1;
        if (this.alternateScreen)
          this.writeBestEffort(this.options.stdout, exitAlternativeScreen);
      }
      this.pauseInput?.();
    } catch (error) {
      this.isSuspended = !1;
      try {
        this.resumeInput?.();
      } catch {}
      throw error;
    }
  }
  async endSuspend() {
    if (!this.isSuspended)
      return;
    if (this.isSuspended = !1, !this.interactive || this.isUnmounted || this.isUnmounting)
      return;
    this.resumeInput?.();
    let { stdout } = this.options, { canWriteToStdout } = getWritableStreamState(stdout);
    if (canWriteToStdout) {
      if (this.alternateScreen)
        this.writeBestEffort(this.options.stdout, enterAlternativeScreen + (this.options.debug ? "" : this.fullStaticOutput));
      if (this.kittyFlags)
        this.writeBestEffort(this.options.stdout, `\x1B[>${resolveFlags(this.kittyFlags)}u`), this.kittyProtocolEnabled = !0;
    }
    this.lastOutput = "", this.lastOutputToRender = "", this.lastOutputHeight = 0, this.log.reset();
    try {
      this.calculateLayout(), this.onRender(), await this.waitUntilRenderFlush();
    } catch {}
  }
  render(node) {
    let tree = $createElement(AccessibilityContext, { value: { isScreenReaderEnabled: this.isScreenReaderEnabled } }, $createElement(App_default, { stdin: this.options.stdin, stdout: this.options.stdout, stderr: this.options.stderr, exitOnCtrlC: this.options.exitOnCtrlC, interactive: this.interactive, renderThrottleMs: this.renderThrottleMs, writeToStdout: this.writeToStdout, writeToStderr: this.writeToStderr, setCursorPosition: this.setCursorPosition, onExit: this.handleAppExit, onWaitUntilRenderFlush: this.waitUntilRenderFlush, onSuspendTerminal: this.suspendTerminal, onRegisterInputControl: this.registerInputControl, onKittyQueryResponse: this.handleKittyQueryResponse }, $createElement(RootNodeContext_default, { value: this.rootNode }, node)));
    if (this.options.concurrent)
      reconciler_default.updateContainer(tree, this.container, null, noop3);
    else
      reconciler_default.updateContainerSync(tree, this.container, null, noop3), reconciler_default.flushSyncWork();
  }
  writeToStdout(data) {
    if (this.isUnmounted || this.isSuspended)
      return;
    if (this.options.debug) {
      this.options.stdout.write(data + this.fullStaticOutput + this.lastOutput);
      return;
    }
    if (!this.interactive) {
      this.options.stdout.write(data);
      return;
    }
    let shouldSync = this.shouldSync();
    if (shouldSync)
      this.options.stdout.write(bsu);
    if (this.log.clear(), this.options.stdout.write(data), this.restoreLastOutput(), shouldSync)
      this.options.stdout.write(esu);
  }
  writeToStderr(data) {
    if (this.isUnmounted || this.isSuspended)
      return;
    if (this.options.debug) {
      this.options.stderr.write(data), this.options.stdout.write(this.fullStaticOutput + this.lastOutput);
      return;
    }
    if (!this.interactive) {
      this.options.stderr.write(data);
      return;
    }
    let shouldSync = this.shouldSync();
    if (shouldSync)
      this.options.stdout.write(bsu);
    if (this.log.clear(), this.options.stderr.write(data), this.restoreLastOutput(), shouldSync)
      this.options.stdout.write(esu);
  }
  unmount(error) {
    if (this.isUnmounted || this.isUnmounting)
      return;
    if (this.isUnmounting = !0, this.beforeExitHandler)
      process12.off("beforeExit", this.beforeExitHandler), this.beforeExitHandler = void 0;
    let { stdout } = this.options, { canWriteToStdout } = getWritableStreamState(stdout);
    if (settleThrottle(this.throttledOnRender, canWriteToStdout), canWriteToStdout) {
      if (!this.throttledOnRender || !this.hasPendingThrottledRender && !this.hasRenderedStaticOutput)
        this.calculateLayout(), this.onRender();
    }
    if (this.isUnmounted = !0, this.unsubscribeExit(), settleThrottle(this.throttledLog, canWriteToStdout), typeof this.restoreConsole === "function")
      this.restoreConsole();
    let finishUnmount = () => {
      if (typeof this.unsubscribeResize === "function")
        this.unsubscribeResize();
      if (this.finishKittyDetection?.(!1), canWriteToStdout) {
        if (this.kittyProtocolEnabled)
          this.writeBestEffort(this.options.stdout, "\x1B[<u"), this.kittyProtocolEnabled = !1;
        if (this.interactive && !this.options.debug)
          this.log.done();
        if (this.alternateScreen)
          this.writeBestEffort(this.options.stdout, exitAlternativeScreen), this.writeBestEffort(this.options.stdout, showCursorEscape), this.alternateScreen = !1;
        if (!this.interactive)
          this.options.stdout.write(this.options.debug ? `
` : this.lastOutput + `
`);
      }
      this.kittyProtocolEnabled = !1, instances_default.delete(this.options.stdout), this.rootNode.yogaNode?.free(), this.rootNode.yogaNode = void 0;
      let { exitResult } = this, resolveOrReject = () => {
        if (isErrorInput(error))
          this.rejectExitPromise(error);
        else
          this.resolveExitPromise(exitResult);
      };
      if (error !== void 0 && !isErrorInput(error))
        resolveOrReject();
      else if (canWriteToStdout)
        this.options.stdout.write("", resolveOrReject);
      else
        setImmediate(resolveOrReject);
    }, concurrentReconciler = reconciler_default;
    if (this.options.concurrent)
      reconciler_default.updateContainerSync(null, this.container, null, noop3), reconciler_default.flushSyncWork(), concurrentReconciler.flushPassiveEffects?.(), finishUnmount();
    else
      reconciler_default.updateContainerSync(null, this.container, null, noop3), reconciler_default.flushSyncWork(), finishUnmount();
  }
  async waitUntilExit() {
    if (!this.isUnmounting && !this.beforeExitHandler)
      this.beforeExitHandler = () => {
        this.unmount();
      }, process12.once("beforeExit", this.beforeExitHandler);
    return this.exitPromise;
  }
  async waitUntilRenderFlush() {
    if (this.isUnmounted || this.isUnmounting) {
      await this.awaitExit();
      return;
    }
    if (await yieldImmediate(), this.isUnmounted || this.isUnmounting) {
      await this.awaitExit();
      return;
    }
    if (this.isConcurrent && this.hasPendingConcurrentWork()) {
      if (await Promise.race([this.awaitNextRender(), this.awaitExit()]), this.isUnmounted || this.isUnmounting) {
        this.nextRenderCommit = void 0, await this.awaitExit();
        return;
      }
    }
    reconciler_default.flushSyncWork();
    let { stdout } = this.options, { canWriteToStdout } = getWritableStreamState(stdout);
    if (settleThrottle(this.throttledOnRender, canWriteToStdout), settleThrottle(this.throttledLog, canWriteToStdout), canWriteToStdout) {
      await new Promise((resolve) => {
        this.options.stdout.write("", () => {
          resolve();
        });
      });
      return;
    }
    await yieldImmediate();
  }
  clear() {
    if (!this.interactive || this.options.debug)
      return;
    this.log.clear(), this.lastOutputHeight = 0;
  }
  patchConsole() {
    if (this.options.debug)
      return;
    this.restoreConsole = dist_default((stream, data) => {
      if (stream === "stdout")
        this.writeToStdout(data);
      else if (stream === "stderr") {
        if (!data.startsWith("The above error occurred"))
          this.writeToStderr(data);
      }
    });
  }
  registerInputControl(pauseInput, resumeInput) {
    this.pauseInput = pauseInput, this.resumeInput = resumeInput;
  }
  async suspendTerminal(callback) {
    if (this.beginSuspend(), callback) {
      try {
        await callback();
      } finally {
        await this.endSuspend();
      }
      return;
    }
    let isResumed = !1, resume = async () => {
      if (isResumed)
        return;
      isResumed = !0, await this.endSuspend();
    };
    return { resume, [Symbol.asyncDispose]: resume };
  }
}

// viewer/node_modules/ink/build/render.js
var render = (node, options) => {
  let { stdout = process13.stdout, stdin = process13.stdin, stderr = process13.stderr, exitOnCtrlC = !0, patchConsole = !0, ...renderOptions } = getOptions(options), inkOptions = {
    stdout,
    stdin,
    stderr,
    debug: !1,
    exitOnCtrlC,
    patchConsole,
    maxFps: 30,
    incrementalRendering: !1,
    concurrent: !1,
    alternateScreen: !1,
    ...renderOptions
  }, instance = getInstance(inkOptions.stdout, () => new Ink(inkOptions));
  return instance.render(node), {
    rerender: instance.render,
    unmount() {
      instance.unmount();
    },
    waitUntilExit: instance.waitUntilExit,
    waitUntilRenderFlush: instance.waitUntilRenderFlush,
    cleanup() {
      instance.unmount();
    },
    clear: instance.clear
  };
}, render_default = render, getOptions = (stdout = {}) => {
  if (stdout instanceof Stream)
    return {
      stdout,
      stdin: process13.stdin
    };
  return stdout;
}, getInstance = (stdout, createInstance) => {
  let instance = instances_default.get(stdout);
  if (instance === void 0) {
    let newInstance = createInstance();
    return instances_default.set(stdout, newInstance), newInstance;
  }
  return process13.stderr.write(`Warning: render() was called again for the same stdout before the previous Ink instance was unmounted. Reusing stdout across multiple render() calls is unsupported. Call unmount() first.
`), instance;
};
// viewer/node_modules/ink/build/render-to-string.js
init_react_production();
import { types as types2 } from "node:util";
var renderToString = (node, options) => {
  let columns = options?.columns ?? 80, rootNode = createNode("ink-root"), capturedStaticOutput = "";
  rootNode.onStaticChange = () => {
    capturedStaticOutput = "";
  }, rootNode.onComputeLayout = () => {
    rootNode.yogaNode.setWidth(columns), rootNode.yogaNode.calculateLayout(void 0, void 0, src_default.DIRECTION_LTR);
  }, rootNode.onImmediateRender = () => {
    let { staticOutput } = renderer_default(rootNode, !1);
    if (staticOutput !== "")
      capturedStaticOutput += staticOutput;
  };
  let uncaughtError, container = reconciler_default.createContainer(rootNode, $LegacyRoot, null, !1, null, "render-to-string", (error) => {
    uncaughtError ??= types2.isNativeError(error) ? error : Error(String(error));
  }, () => {}, () => {}, () => {}, null), didTeardownSucceed = !1;
  try {
    let output, outputHeight, staticOutput;
    try {
      reconciler_default.updateContainerSync($createElement(RootNodeContext_default.Provider, { value: rootNode }, node), container, null, () => {}), reconciler_default.flushSyncWork(), { output, outputHeight } = renderer_default(rootNode, !1), staticOutput = capturedStaticOutput;
    } finally {
      reconciler_default.updateContainerSync(null, container, null, () => {}), reconciler_default.flushSyncWork(), didTeardownSucceed = !0, rootNode.yogaNode.free();
    }
    if (uncaughtError !== void 0)
      throw uncaughtError;
    if (outputHeight > 0)
      return staticOutput + output;
    return staticOutput.endsWith(`
`) ? staticOutput.slice(0, -1) : staticOutput;
  } finally {
    if (!didTeardownSucceed && rootNode.yogaNode)
      try {
        rootNode.yogaNode.freeRecursive();
      } catch {}
  }
}, render_to_string_default = renderToString;
// viewer/node_modules/ink/build/components/Static.js
init_react_production();
// viewer/node_modules/ink/build/components/Transform.js
init_react_production();
// viewer/node_modules/ink/build/components/Newline.js
init_react_production();
// viewer/node_modules/ink/build/components/Spacer.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-input.js
init_react_production();

// viewer/node_modules/ink/build/hooks/use-stdin.js
init_react_production();
var useStdin = () => $use(StdinContext_default), useStdinContext = () => $use(StdinContext_default), use_stdin_default = useStdin;

// viewer/node_modules/ink/build/hooks/use-input.js
var useInput = (inputHandler, options = {}) => {
  let { setRawMode, internal_exitOnCtrlC, internal_eventEmitter } = useStdinContext();
  $useEffect(() => {
    if (options.isActive === !1)
      return;
    return setRawMode(!0), () => {
      setRawMode(!1);
    };
  }, [options.isActive, setRawMode]);
  let handleData = $useEffectEvent((data) => {
    let keypress = parse_keypress_default(data), key = {
      upArrow: keypress.name === "up",
      downArrow: keypress.name === "down",
      leftArrow: keypress.name === "left",
      rightArrow: keypress.name === "right",
      pageDown: keypress.name === "pagedown",
      pageUp: keypress.name === "pageup",
      home: keypress.name === "home",
      end: keypress.name === "end",
      return: keypress.name === "return",
      escape: keypress.name === "escape",
      ctrl: keypress.ctrl,
      shift: keypress.shift,
      tab: keypress.name === "tab",
      backspace: keypress.name === "backspace",
      delete: keypress.name === "delete",
      meta: keypress.meta,
      super: keypress.super ?? !1,
      hyper: keypress.hyper ?? !1,
      capsLock: keypress.capsLock ?? !1,
      numLock: keypress.numLock ?? !1,
      eventType: keypress.eventType
    }, input;
    if (keypress.isKittyProtocol)
      input = keypress.isPrintable ? keypress.text ?? keypress.name : "";
    else if (keypress.ctrl)
      input = keypress.name === "space" ? " " : keypress.name ?? "";
    else
      input = keypress.sequence;
    if (!keypress.isKittyProtocol && nonAlphanumericKeys.includes(keypress.name))
      input = "";
    if (input.startsWith("\x1B"))
      input = input.slice(1);
    if (!keypress.isKittyProtocol && input.length === 1 && /[A-Z]/.test(input))
      key.shift = !0;
    if (internal_exitOnCtrlC && keypress.name === "c" && key.ctrl && keypress.eventType !== "release")
      return;
    reconciler_default.discreteUpdates(() => {
      inputHandler(input, key);
    });
  });
  $useEffect(() => {
    if (options.isActive === !1)
      return;
    return internal_eventEmitter.on("input", handleData), () => {
      internal_eventEmitter.removeListener("input", handleData);
    };
  }, [options.isActive, internal_eventEmitter]);
}, use_input_default = useInput;
// viewer/node_modules/ink/build/hooks/use-paste.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-app.js
init_react_production();
function useApp() {
  return $use(AppContext_default);
}
// viewer/node_modules/ink/build/hooks/use-stdout.js
init_react_production();
function useStdout() {
  return $use(StdoutContext_default);
}
// viewer/node_modules/ink/build/hooks/use-stderr.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-focus.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-focus-manager.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-is-screen-reader-enabled.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-cursor.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-animation.js
init_react_production();
// viewer/node_modules/ink/build/hooks/use-window-size.js
init_react_production();
var useWindowSize = () => {
  let { stdout } = useStdout(), [size, setSize] = $useState(() => getWindowSize(stdout));
  return $useEffect(() => {
    let onResize = () => {
      setSize(getWindowSize(stdout));
    };
    return stdout.on("resize", onResize), onResize(), () => {
      stdout.off("resize", onResize);
    };
  }, [stdout]), size;
}, use_window_size_default = useWindowSize;
// viewer/node_modules/ink/build/hooks/use-box-metrics.js
init_react_production();

// viewer/node_modules/ink/build/measure-element.js
var emptyOutput = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  clientWidth: 0,
  clientHeight: 0
}, measureElement = (node) => {
  let { yogaNode } = node;
  if (!yogaNode)
    return emptyOutput;
  let x = yogaNode.getComputedLeft(), y = yogaNode.getComputedTop(), current = node.parentNode;
  while (current) {
    if (current.yogaNode)
      x += current.yogaNode.getComputedLeft(), y += current.yogaNode.getComputedTop();
    current = current.parentNode;
  }
  let width = yogaNode.getComputedWidth(), height = yogaNode.getComputedHeight(), borderLeft = yogaNode.getComputedBorder(src_default.EDGE_LEFT), borderTop = yogaNode.getComputedBorder(src_default.EDGE_TOP), clientWidth = width - borderLeft - yogaNode.getComputedBorder(src_default.EDGE_RIGHT), clientHeight = height - borderTop - yogaNode.getComputedBorder(src_default.EDGE_BOTTOM);
  return {
    x,
    y,
    width,
    height,
    clientWidth,
    clientHeight
  };
}, measure_element_default = measureElement;
// viewer/src/globals.ts
init_react_production();
Object.assign(globalThis, {
  h: $createElement,
  Fragment: ({ children }) => $createElement(Box_default, { flexDirection: "column" }, children)
});

// viewer/src/main.ts
import { readFileSync as readFileSync2, statSync } from "node:fs";
init_react_production();

// viewer/src/app.ts
init_react_production();

// viewer/src/mouse.ts
init_react_production();
var MOUSE_ON = "\x1B[?1000h\x1B[?1006h", MOUSE_OFF = "\x1B[?1006l\x1B[?1000l", REPORT = /\x1b\[<(\d+);(\d+);(\d+)([Mm])/g, UNFINISHED_REPORT = /\x1b(?:\[(?:<[\d;]*)?)?$/, LEFT = 0, WHEEL_UP = 64, WHEEL_DOWN = 65, eventOf = (button, column, row, isRelease) => {
  if (isRelease)
    return null;
  if (button === LEFT)
    return { kind: "press", x: column - 1, y: row - 1 };
  if (button === WHEEL_UP)
    return { kind: "wheel", direction: -1 };
  if (button === WHEEL_DOWN)
    return { kind: "wheel", direction: 1 };
  return null;
}, mouseReader = (onMouse) => {
  let rest = "";
  return (piece) => {
    let text = rest + piece;
    rest = UNFINISHED_REPORT.exec(text)?.[0] ?? "";
    for (let [, button, column, row, end] of text.matchAll(REPORT)) {
      let event = eventOf(Number(button), Number(column), Number(row), end === "m");
      if (event !== null)
        onMouse(event);
    }
  };
}, useMouse = (onMouse, { isActive }) => {
  let { stdin } = use_stdin_default(), { stdout } = useStdout(), handle = $useEffectEvent(onMouse);
  $useEffect(() => {
    if (!isActive)
      return;
    let read = mouseReader((event) => handle(event)), onData = (chunk) => read(String(chunk));
    return stdin.on("data", onData), stdout.write(MOUSE_ON), () => {
      stdin.off("data", onData), stdout.write(MOUSE_OFF);
    };
  }, [isActive, stdin, stdout]);
};

// viewer/src/press.ts
init_react_production();
var PressablesContext = $createContext(null), usePressable = (onPress, hotkey) => {
  let pressables = $useContext(PressablesContext), ref = $useRef(null);
  return $useLayoutEffect(() => {
    let node = ref.current;
    if (pressables === null || node === null)
      return;
    let pressable = { node, onPress, hotkey };
    return pressables.add(pressable), () => void pressables.delete(pressable);
  }, [pressables, onPress, hotkey]), ref;
}, isWithin = (node, ancestor) => {
  for (let at = node;at !== void 0; at = at.parentNode)
    if (at === ancestor)
      return !0;
  return !1;
}, covers = (node, { x, y }) => {
  let box = measure_element_default(node);
  return x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height;
}, isInViewport = (viewport, cell) => viewport !== null && covers(viewport, cell), pressableAt = (pressables, viewport, offset, cell) => {
  let isScrolled = isInViewport(viewport, cell), laidOut = isScrolled ? { x: cell.x, y: cell.y + offset } : cell;
  return [...pressables].find(({ node }) => isWithin(node, viewport) === isScrolled && covers(node, laidOut));
}, pressableFor = (pressables, viewport, row, letter) => [...pressables].find(({ node, hotkey }) => hotkey === letter && (isWithin(node, row) || !isWithin(node, viewport)));

// viewer/src/scroll.ts
init_react_production();
var bottomOf = ({ top, height }) => top + height, reveal = (offset, span, viewHeight) => {
  if (span.height >= viewHeight || span.top < offset)
    return span.top;
  return Math.max(offset, bottomOf(span) - viewHeight);
}, clamp2 = (offset, spans, viewHeight) => {
  let last = spans.at(-1);
  return Math.max(0, Math.min(offset, last === void 0 ? 0 : bottomOf(last) - viewHeight));
}, stepDown = ({ index, offset }, spans, viewHeight) => {
  let span = spans[index];
  if (span === void 0)
    return { index, offset };
  if (bottomOf(span) > offset + viewHeight)
    return { index, offset: offset + 1 };
  let next = spans[index + 1];
  return next === void 0 ? { index, offset } : { index: index + 1, offset: reveal(offset, next, viewHeight) };
}, stepUp = ({ index, offset }, spans, viewHeight) => {
  let span = spans[index];
  if (span === void 0)
    return { index, offset };
  if (span.top < offset)
    return { index, offset: offset - 1 };
  let previous = spans[index - 1];
  if (previous === void 0)
    return { index, offset };
  let isTall = previous.height >= viewHeight;
  return { index: index - 1, offset: isTall ? bottomOf(previous) - viewHeight : reveal(offset, previous, viewHeight) };
}, scrollBy = ({ index, offset }, spans, viewHeight, rows) => {
  let moved = clamp2(offset + rows, spans, viewHeight), isInView = (span) => span.top < moved + viewHeight && bottomOf(span) > moved, selected = spans[index];
  if (selected !== void 0 && isInView(selected))
    return { index, offset: moved };
  let withHeader = spans.findIndex((span) => span.top >= moved && isInView(span));
  return { index: withHeader >= 0 ? withHeader : Math.max(0, spans.findIndex(isInView)), offset: moved };
}, page = (place, spans, viewHeight, direction) => scrollBy(place, spans, viewHeight, direction * Math.max(1, viewHeight - 1)), indexAt = (row, spans) => spans.findIndex((span) => span.top <= row && row < bottomOf(span)), ScrollerContext = $createContext(null);

// hooks/format.ts
var elapsed = (ms) => {
  let s = ms / 1000;
  if (s < 10)
    return `${s.toFixed(1)}s`;
  if (s < 60)
    return `${Math.round(s)}s`;
  return `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, "0")}s`;
};

// hooks/paths.ts
var TOKEN = /[^\s'"`()<>[\]{},;|]+/g, TRAILING = /(?::\d+(?::\d+)?)?[.:]*$/, EXTENSION = /\.[A-Za-z0-9]{1,10}$/, pathOf = (token) => {
  if (token.includes("://") || token.startsWith("-") || token.includes("=") || token.startsWith("~"))
    return null;
  let path = token.replace(TRAILING, "");
  if (path.length < 2)
    return null;
  let hasLine = /:\d+/.test(token.slice(path.length)), isRooted = /^(\/|\.\.?\/)[^/]/.test(path), isNested = path.includes("/") && EXTENSION.test(path.split("/").pop()), isFileAtLine = hasLine && EXTENSION.test(path) && /^[\w.@+-]+$/.test(path);
  return isRooted || isNested || isFileAtLine ? path : null;
}, normalize = (abs) => {
  let out = [];
  for (let part of abs.split("/")) {
    if (part === "" || part === ".")
      continue;
    if (part === "..")
      out.pop();
    else
      out.push(part);
  }
  return `/${out.join("/")}`;
}, resolve = (path, from) => normalize(path.startsWith("/") ? path : `${from}/${path}`), fileHref = (path, cwd) => `file://${encodeURI(resolve(path, cwd))}`, linkPaths = (text, cwd) => {
  let pieces = [], at = 0;
  for (let match of text.matchAll(TOKEN)) {
    let path = pathOf(match[0]);
    if (path === null)
      continue;
    let start = match.index;
    if (start > at)
      pieces.push({ text: text.slice(at, start), href: null });
    pieces.push({ text: path, href: fileHref(path, cwd) }), at = start + path.length;
  }
  if (at < text.length)
    pieces.push({ text: text.slice(at), href: null });
  return pieces;
};

// hooks/screen.ts
var BASE16 = ["#000000", "#cd3131", "#0dbc79", "#e5e510", "#2472c8", "#bc3fbc", "#11a8cd", "#e5e5e5", "#666666", "#f14c4c", "#23d18b", "#f5f543", "#3b8eea", "#d670d6", "#29b8db", "#ffffff"], hex = (r, g, b) => `#${[r, g, b].map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0")).join("")}`, color256 = (n) => {
  if (n < 16)
    return BASE16[n];
  if (n < 232) {
    let i = n - 16, step = (v) => v === 0 ? 0 : 55 + v * 40;
    return hex(step(Math.floor(i / 36)), step(Math.floor(i / 6) % 6), step(i % 6));
  }
  let g = 8 + (n - 232) * 10;
  return hex(g, g, g);
}, sgr2 = (style, params) => {
  let s = { ...style };
  if (params.length === 0)
    params = [0];
  for (let i = 0;i < params.length; i++) {
    let p = params[i];
    if (p === 0)
      s = {};
    else if (p === 1)
      s.bold = !0;
    else if (p === 2)
      s.dim = !0;
    else if (p === 3)
      s.italic = !0;
    else if (p === 4)
      s.underline = !0;
    else if (p === 7)
      s.inverse = !0;
    else if (p === 9)
      s.strike = !0;
    else if (p === 22)
      delete s.bold, delete s.dim;
    else if (p === 23)
      delete s.italic;
    else if (p === 24)
      delete s.underline;
    else if (p === 27)
      delete s.inverse;
    else if (p === 29)
      delete s.strike;
    else if (p >= 30 && p <= 37)
      s.fg = BASE16[p - 30];
    else if (p >= 90 && p <= 97)
      s.fg = BASE16[p - 90 + 8];
    else if (p >= 40 && p <= 47)
      s.bg = BASE16[p - 40];
    else if (p >= 100 && p <= 107)
      s.bg = BASE16[p - 100 + 8];
    else if (p === 39)
      delete s.fg;
    else if (p === 49)
      delete s.bg;
    else if (p === 38 || p === 48) {
      let key = p === 38 ? "fg" : "bg";
      if (params[i + 1] === 5 && params[i + 2] !== void 0)
        s[key] = color256(params[i + 2]), i += 2;
      else if (params[i + 1] === 2 && params[i + 4] !== void 0)
        s[key] = hex(params[i + 2], params[i + 3], params[i + 4]), i += 4;
    }
  }
  return s;
};
var render2 = (input) => {
  let grid = [[]], row = 0, col = 0, style = {}, saved = { row: 0, col: 0 }, mainGrid = null, mainCursor = { row: 0, col: 0 }, fullScreen = null, line = (r) => {
    while (grid.length <= r)
      grid.push([]);
    return grid[r];
  }, put = (ch) => {
    let l = line(row);
    while (l.length < col)
      l.push({ ch: " ", style: {} });
    l[col] = { ch, style }, col++;
  }, clearScreen = () => {
    grid = [[]], row = 0, col = 0;
  }, i = 0;
  while (i < input.length) {
    let c = input[i], code = c.charCodeAt(0);
    if (c === "\x1B") {
      let next = input[i + 1];
      if (next === "[") {
        let m = /^\x1b\[([?>=!]?)([\d;:]*)([ -/]*)([@-~])/.exec(input.slice(i, i + 64));
        if (!m) {
          i += 2;
          continue;
        }
        i += m[0].length;
        let priv = m[1], params = m[2] === "" ? [] : m[2].split(/[;:]/).map((n) => n === "" ? 0 : Number(n)), n = params[0] || 1;
        switch (m[4]) {
          case "m":
            if (!priv)
              style = sgr2(style, params);
            break;
          case "A":
            row = Math.max(0, row - n);
            break;
          case "B":
          case "e":
            row += n;
            break;
          case "C":
          case "a":
            col += n;
            break;
          case "D":
            col = Math.max(0, col - n);
            break;
          case "E":
            row += n, col = 0;
            break;
          case "F":
            row = Math.max(0, row - n), col = 0;
            break;
          case "G":
          case "`":
            col = Math.max(0, n - 1);
            break;
          case "d":
            row = Math.max(0, n - 1);
            break;
          case "H":
          case "f":
            row = Math.max(0, (params[0] || 1) - 1), col = Math.max(0, (params[1] || 1) - 1);
            break;
          case "J": {
            let mode = params[0] ?? 0;
            if (mode === 2 || mode === 3)
              clearScreen();
            else if (mode === 0)
              line(row).length = Math.min(line(row).length, col), grid.length = row + 1;
            else if (mode === 1) {
              for (let r = 0;r < row; r++)
                grid[r] = [];
              let l = line(row);
              for (let k = 0;k <= col && k < l.length; k++)
                l[k] = { ch: " ", style: {} };
            }
            break;
          }
          case "K": {
            let mode = params[0] ?? 0, l = line(row);
            if (mode === 0)
              l.length = Math.min(l.length, col);
            else if (mode === 1)
              for (let k = 0;k <= col && k < l.length; k++)
                l[k] = { ch: " ", style: {} };
            else
              l.length = 0;
            break;
          }
          case "X": {
            let l = line(row);
            for (let k = col;k < col + n && k < l.length; k++)
              l[k] = { ch: " ", style: {} };
            break;
          }
          case "P": {
            line(row).splice(col, n);
            break;
          }
          case "s":
            saved = { row, col };
            break;
          case "u":
            ({ row, col } = saved);
            break;
          case "h":
          case "l":
            if (priv === "?" && /^(1049|47|1047)$/.test(String(params[0]))) {
              if (m[4] === "h" && mainGrid === null)
                mainGrid = grid, mainCursor = { row, col }, clearScreen();
              else if (m[4] === "l" && mainGrid !== null)
                fullScreen = grid, grid = mainGrid, { row, col } = mainCursor, mainGrid = null;
            }
            break;
          default:
            break;
        }
        continue;
      }
      if (next === "]" || next === "P" || next === "_" || next === "^") {
        let j = i + 2;
        while (j < input.length && input[j] !== "\x07" && !(input[j] === "\x1B" && input[j + 1] === "\\"))
          j++;
        i = input[j] === "\x07" ? j + 1 : j + 2;
        continue;
      }
      if (next === "7")
        saved = { row, col };
      else if (next === "8")
        ({ row, col } = saved);
      else if (next === "M")
        row = Math.max(0, row - 1);
      else if (next === "c")
        clearScreen();
      i += next === "(" || next === ")" || next === "#" ? 3 : 2;
      continue;
    }
    if (c === "\r") {
      if (input[i + 1] === `
`) {
        i++;
        continue;
      }
      col = 0, i++;
      continue;
    }
    if (c === `
`) {
      if (row++, col = 0, row > 5000)
        grid.splice(0, grid.length - 5000), row = grid.length;
      i++;
      continue;
    }
    if (c === "\b") {
      col = Math.max(0, col - 1), i++;
      continue;
    }
    if (c === "\t") {
      let to = (Math.floor(col / 8) + 1) * 8;
      while (col < to)
        put(" ");
      i++;
      continue;
    }
    if (code < 32 || code === 127 || code >= 128 && code < 160) {
      i++;
      continue;
    }
    if (code >= 55296 && code <= 56319 && i + 1 < input.length) {
      put(input.slice(i, i + 2)), i += 2;
      continue;
    }
    put(c), i++;
  }
  if (mainGrid !== null)
    fullScreen = grid, grid = mainGrid;
  return { lines: toLines(grid), fullScreen: fullScreen ? toLines(fullScreen) : null };
}, same = (a, b) => a.fg === b.fg && a.bg === b.bg && a.bold === b.bold && a.dim === b.dim && a.italic === b.italic && a.underline === b.underline && a.inverse === b.inverse && a.strike === b.strike, toLines = (grid) => {
  let lines = grid.map((cells) => {
    let spans = [];
    for (let cell of cells) {
      let last = spans[spans.length - 1];
      if (last && same(last, cell.style))
        last.text += cell.ch;
      else
        spans.push({ ...cell.style, text: cell.ch });
    }
    let tail = spans[spans.length - 1];
    if (tail && !tail.bg && !tail.inverse) {
      if (tail.text = tail.text.replace(/\s+$/, ""), tail.text === "")
        spans.pop();
    }
    return spans;
  });
  while (lines.length > 0 && lines[lines.length - 1].length === 0)
    lines.pop();
  while (lines.length > 0 && lines[0].length === 0)
    lines.shift();
  return lines;
}, plain = (line) => line.map((s) => s.text).join("");

// hooks/glossary.ts
var DANGERS = ["delete", "discard", "rewrite", "force", "merge"], worstDanger = (a, b) => a === null ? b : b === null ? a : DANGERS.indexOf(a) <= DANGERS.indexOf(b) ? a : b, has2 = (args, ...flags) => args.some((a) => flags.includes(a.split("=")[0]) || flags.some((f) => /^-[A-Za-z]$/.test(f) && /^-[A-Za-z]{2,}$/.test(a) && a.includes(f[1]))), STREAM = /^\/dev\/(null|stdout|stderr|tty|fd\/\d+)$/, TEMP = /^(\/(private\/)?tmp\/|\/(private\/)?var\/folders\/|\$\{?TMPDIR\b)/, harmless = (path) => STREAM.test(path) || TEMP.test(path) && !/(^|\/)\.\.(\/|$)/.test(path), sizesOf = (args) => args.flatMap((a, i) => {
  let m = /^--size=(.*)$/.exec(a) ?? /^-[a-rt-zA-Z]*s(.+)$/.exec(a);
  if (m)
    return [m[1]];
  return (a === "--size" || /^-[a-rt-zA-Z]*s$/.test(a)) && args[i + 1] !== void 0 ? [args[i + 1]] : [];
}), entryDanger = (e, args) => typeof e.danger === "function" ? e.danger(args) : e.danger ?? null, flagWhat = (f) => typeof f === "string" ? f : f.what, flagDanger = (f) => typeof f === "string" ? null : f.danger, G = {
  ls: { what: "list files", flags: { "-l": "details", "-a": "hidden files too", "-h": "readable sizes", "-t": "newest first", "-R": "recursive", "-1": "one per line", "-d": "the folder itself" } },
  cat: { what: "print file contents", flags: { "-n": "number lines" } },
  bat: { what: "print file contents, highlighted" },
  head: { what: "keep the first lines", flags: { "-n": "how many lines", "-c": "how many bytes" } },
  tail: { what: "keep the last lines", flags: { "-n": "how many lines", "-f": "keep following new lines", "-F": "keep following, across rotations" } },
  less: { what: "page through text" },
  grep: {
    what: "search text for a pattern",
    flags: { "-r": "in folders, recursively", "-R": "in folders, following links", "-n": "show line numbers", "-i": "ignore case", "-v": "keep non-matching lines", "-l": "list matching files only", "-L": "list non-matching files", "-c": "count matches", "-o": "print only the match", "-E": "extended regex", "-F": "fixed string, no regex", "-w": "whole words", "-x": "whole lines", "-q": "quiet: only the exit status", "-s": "hide file errors", "-h": "no file names", "-H": "with file names", "-A": "lines after", "-B": "lines before", "-C": "lines around", "-m": "stop after N matches", "-e": "pattern", "--include": "only files matching", "--exclude": "skip files matching", "--exclude-dir": "skip folders", "--color": "colour matches" }
  },
  rg: { what: "search files for a pattern (ripgrep)", flags: { "-n": "line numbers", "-i": "ignore case", "-l": "list files only", "-g": "glob filter", "-t": "file type", "-F": "fixed string", "-w": "whole words", "-A": "lines after", "-B": "lines before", "-C": "lines around", "--hidden": "hidden files too", "-u": "unrestricted" } },
  sed: { what: "edit text by rules", flags: { "-n": "print only what is asked", "-i": "edit the file in place", "-E": "extended regex", "-e": "script" } },
  awk: { what: "process text by columns", flags: { "-F": "field separator", "-v": "set a variable" } },
  find: { what: "find files", flags: { "-name": "by name", "-iname": "by name, any case", "-type": "by type (f file, d folder)", "-path": "by path", "-maxdepth": "depth limit", "-mindepth": "minimum depth", "-mtime": "by age in days", "-mmin": "by age in minutes", "-newer": "newer than", "-size": "by size", "-exec": "run a command on each", "-delete": { what: "delete matches", danger: "delete" }, "-print0": "NUL-separated output", "-prune": "skip that branch", "-not": "not", "-o": "or", "-empty": "empty ones" } },
  fd: { what: "find files", flags: { "-e": "by extension", "-t": "by type", "-H": "hidden too", "-x": "run a command on each" } },
  xargs: { what: "build commands from input", flags: { "-I": "placeholder for each item", "-n": "items per command", "-0": "NUL-separated input", "-P": "in parallel", "-r": "skip when input is empty", "-L": "lines per command" } },
  sort: { what: "sort lines", flags: { "-n": "numerically", "-r": "reversed", "-u": "unique", "-k": "by column", "-t": "column separator", "-h": "human sizes", "-V": "version order" } },
  uniq: { what: "drop repeated lines", flags: { "-c": "count them", "-d": "only repeated ones", "-u": "only unique ones" } },
  wc: { what: "count", flags: { "-l": "lines", "-w": "words", "-c": "bytes", "-m": "characters" } },
  cut: { what: "cut columns out of lines", flags: { "-d": "separator", "-f": "fields", "-c": "characters" } },
  tr: { what: "translate characters", flags: { "-d": "delete them", "-s": "squeeze repeats" } },
  tee: {
    what: "copy input to a file and to output",
    danger: (args) => !has2(args, "-a", "--append") && args.some((a) => !a.startsWith("-") && !harmless(a)) ? "rewrite" : null,
    flags: { "-a": "append", "--append": "append" }
  },
  truncate: {
    what: "set the size of files",
    danger: (args) => sizesOf(args).some((v) => /^(0+([KMGTPEZY](i?B)?|B)?|[-<\/].*)$/i.test(v)) ? "discard" : null,
    flags: { "-s": "to this size", "--size": "to this size", "-c": "only existing files" }
  },
  dd: { what: "copy raw bytes", danger: (args) => args.some((a) => a.startsWith("of=") && !harmless(a.slice(3))) ? "rewrite" : null },
  jq: { what: "query JSON", flags: { "-r": "raw strings", "-c": "compact", "-e": "fail on null", "-s": "read all into an array", "-n": "no input", "--arg": "set a variable" } },
  yq: { what: "query YAML" },
  column: { what: "align into columns", flags: { "-t": "as a table", "-s": "separator" } },
  diff: { what: "compare files", flags: { "-u": "unified format", "-r": "folders, recursively", "-q": "only say if they differ" } },
  cd: { what: "change folder" },
  pushd: { what: "change folder, remembering the last" },
  popd: { what: "go back to the remembered folder" },
  pwd: { what: "print the current folder" },
  echo: { what: "print text", flags: { "-n": "no newline", "-e": "interpret escapes" } },
  printf: { what: "print formatted text" },
  mkdir: { what: "create folders", flags: { "-p": "with parents, no error if present" } },
  rm: { what: "delete files", danger: "delete", flags: { "-r": "folders too, recursively", "-f": "force, no prompt", "-i": "ask first" } },
  rmdir: { what: "delete empty folders" },
  cp: { what: "copy files", flags: { "-r": "folders too", "-R": "folders too", "-p": "keep attributes", "-a": "archive: keep everything", "-n": "never overwrite" } },
  mv: { what: "move or rename", flags: { "-f": "overwrite", "-n": "never overwrite", "-i": "ask first" } },
  touch: { what: "create a file or update its time" },
  chmod: { what: "change permissions", flags: { "+x": "make executable", "-R": "recursively" } },
  chown: { what: "change owner" },
  ln: { what: "link files", flags: { "-s": "symbolic", "-f": "replace existing" } },
  test: { what: "check a condition" },
  "[": { what: "check a condition" },
  "[[": { what: "check a condition" },
  true: { what: "do nothing, successfully" },
  false: { what: "do nothing, failing" },
  which: { what: "find where a command lives" },
  type: { what: "say what a command name is" },
  command: { what: "say where a command is found", flags: { "-v": "print its path", "-V": "say what it is" } },
  export: { what: "set an environment variable" },
  source: { what: "run a file in this shell" },
  ".": { what: "run a file in this shell" },
  read: { what: "read a line of input" },
  sleep: { what: "wait" },
  date: { what: "print the date" },
  basename: { what: "strip the folder from a path" },
  dirname: { what: "keep only the folder of a path" },
  realpath: { what: "resolve a path" },
  readlink: { what: "resolve a link" },
  du: { what: "measure disk usage", flags: { "-s": "totals only", "-h": "readable sizes", "-d": "depth" } },
  df: { what: "show free disk space", flags: { "-h": "readable sizes" } },
  ps: { what: "list processes" },
  kill: { what: "signal a process", flags: { "-9": "force kill" } },
  pkill: { what: "signal processes by name" },
  lsof: { what: "list open files and ports", flags: { "-i": "network", "-t": "pids only" } },
  open: { what: "open with the default app" },
  tar: { what: "archive files", flags: { "-x": "extract", "-c": "create", "-z": "gzip", "-f": "archive file", "-v": "verbose", "-t": "list", "-C": "in folder" } },
  unzip: { what: "extract a zip" },
  zip: { what: "make a zip" },
  curl: { what: "make an HTTP request", flags: { "-s": "silent", "-S": "still show errors", "-L": "follow redirects", "-o": "save to file", "-O": "save under its name", "-X": "method", "-H": "header", "-d": "body", "-f": "fail on HTTP errors", "-i": "show headers", "-I": "headers only", "-v": "verbose", "-k": "skip TLS check", "--data-raw": "body", "-u": "credentials" } },
  wget: { what: "download", flags: { "-q": "quiet", "-O": "save to" } },
  ssh: { what: "run on a remote machine" },
  scp: { what: "copy to or from a remote machine" },
  rsync: { what: "sync files", flags: { "-a": "archive mode", "-v": "verbose", "-z": "compress", "--delete": { what: "delete extra files at the target", danger: "delete" }, "-n": "dry run" } },
  make: { what: "run a Makefile target" },
  node: { what: "run JavaScript", flags: { "-e": "inline script", "-p": "print the result", "--test": "run tests" } },
  deno: { what: "run JavaScript/TypeScript (Deno)" },
  bun: { what: "run JavaScript/TypeScript (Bun)" },
  tsx: { what: "run TypeScript" },
  python: { what: "run Python", flags: { "-c": "inline script", "-m": "run a module", "-I": "isolated mode" } },
  python3: { what: "run Python", flags: { "-c": "inline script", "-m": "run a module", "-I": "isolated mode" } },
  tsc: { what: "type-check / compile TypeScript", flags: { "-p": "project", "-b": "build mode", "--noEmit": "check only" } },
  npx: { what: "run a package binary" },
  claude: { what: "run Claude Code", sub: { plugin: { what: "manage plugins" }, mcp: { what: "manage MCP servers" } }, flags: { "-p": "print mode, non-interactive" } },
  herdr: { what: "control herdr panes" },
  tmux: { what: "control tmux" },
  brew: { what: "Homebrew packages" },
  aws: { what: "AWS CLI" },
  docker: {
    what: "Docker",
    sub: { ps: { what: "list containers" }, run: { what: "start a container", flags: { "-d": "detached", "-it": "interactive", "--rm": "remove after", "-p": "publish a port", "-v": "mount a volume", "-e": "env var" } }, exec: { what: "run inside a container", flags: { "-it": "interactive" } }, logs: { what: "show container logs", flags: { "-f": "follow" } }, build: { what: "build an image" }, compose: { what: "multi-container stack" }, stop: { what: "stop a container" }, rm: { what: "remove a container" }, images: { what: "list images" } }
  },
  kubectl: {
    what: "Kubernetes",
    flags: { "-n": "namespace", "-o": "output format", "-l": "label selector", "-A": "all namespaces", "--context": "cluster" },
    sub: { get: { what: "list resources" }, describe: { what: "describe a resource" }, logs: { what: "show pod logs", flags: { "-f": "follow" } }, apply: { what: "apply manifests" }, delete: { what: "delete resources", danger: "delete" }, exec: { what: "run inside a pod" }, rollout: { what: "manage a rollout" } }
  },
  gh: {
    what: "GitHub CLI",
    sub: {
      pr: { what: "work with pull requests", sub: { view: { what: "show a PR" }, create: { what: "open a PR" }, list: { what: "list PRs" }, checks: { what: "show CI checks" }, diff: { what: "show the PR diff" }, merge: { what: "merge a PR", danger: "merge" }, comment: { what: "comment on a PR" }, checkout: { what: "check the PR out" }, edit: { what: "edit a PR" } } },
      run: { what: "work with workflow runs", sub: { list: { what: "list runs" }, view: { what: "show a run" }, watch: { what: "follow a run" }, rerun: { what: "re-run a run" } } },
      api: { what: "call the GitHub API", flags: { "--jq": "filter the JSON", "-X": "method", "-f": "field", "--paginate": "all pages" } },
      issue: { what: "work with issues" },
      repo: { what: "work with repositories" },
      search: { what: "search GitHub" }
    }
  },
  git: {
    what: "git",
    flags: { "-C": "in folder", "--no-pager": "no pager" },
    sub: {
      status: { what: "show the working tree state", flags: { "-s": "short", "--short": "short", "--porcelain": "machine-readable", "-b": "with branch" } },
      log: { what: "show commit history", flags: { "--oneline": "one line per commit", "-n": "how many", "--graph": "as a graph", "--stat": "with changed files", "-p": "with diffs", "--all": "all branches", "--format": "custom format", "--pretty": "custom format", "--since": "since a date", "--author": "by author", "--grep": "message matching", "--follow": "across renames", "-S": "adding/removing a string" } },
      diff: { what: "show changes", flags: { "--stat": "per-file summary", "--name-only": "file names only", "--name-status": "names and kind of change", "--cached": "staged changes", "--staged": "staged changes", "-U": "context lines", "--word-diff": "word by word", "--quiet": "only the exit status" } },
      show: { what: "show a commit or file at a commit", flags: { "--stat": "per-file summary", "--name-only": "file names only" } },
      add: { what: "stage changes", flags: { "-A": "everything", "-p": "pick hunks", "-u": "tracked files" } },
      commit: { what: "record a commit", flags: { "-m": "message", "-a": "all tracked changes", "--amend": { what: "rewrite the last commit", danger: "rewrite" }, "--fixup": "fixup for a commit", "--no-verify": "skip hooks", "-F": "message from file" } },
      push: { what: "publish commits", flags: { "-u": "set upstream", "--force": { what: "force, overwriting remote", danger: "force" }, "-f": { what: "force, overwriting remote", danger: "force" }, "--force-with-lease": "force, if nobody else pushed" } },
      pull: { what: "fetch and integrate", flags: { "--rebase": "by rebasing", "--ff-only": "fast-forward only" } },
      fetch: { what: "download remote commits", flags: { "--all": "all remotes", "--prune": "drop deleted branches" } },
      checkout: {
        what: "switch branch or restore files",
        danger: (args) => {
          let files = args.indexOf("--");
          return files >= 0 && files < args.length - 1 || args.includes(".") || has2(args, "-f", "--force", "-p", "--patch") ? "discard" : null;
        },
        flags: { "-b": "new branch", "--": "files follow", "-f": "force, dropping local changes", "--force": "force, dropping local changes", "-p": "pick changes to drop", "--patch": "pick changes to drop" }
      },
      switch: { what: "switch branch", flags: { "-c": "new branch" } },
      restore: {
        what: "restore files",
        danger: (args) => has2(args, "--staged", "-S") && !has2(args, "--worktree", "-W") ? null : "discard",
        flags: { "--staged": "unstage", "-S": "unstage", "--worktree": "the working files too", "-W": "the working files too" }
      },
      branch: { what: "list or manage branches", flags: { "-a": "all", "-d": "delete", "-D": { what: "force delete", danger: "delete" }, "-r": "remote", "--show-current": "print the current one", "-v": "with last commit" } },
      rebase: {
        what: "replay commits onto another base",
        danger: (args) => has2(args, "--abort", "--quit", "--edit-todo", "--show-current-patch") ? null : "rewrite",
        flags: { "-i": "interactive", "--onto": "onto", "--continue": "continue", "--abort": "abort", "--quit": "stop, leaving HEAD where it is", "--edit-todo": "edit the plan", "--autosquash": "apply fixups" }
      },
      merge: { what: "merge a branch", flags: { "--no-ff": "always a merge commit", "--abort": "abort", "--ff-only": "fast-forward only" } },
      stash: { what: "set changes aside", sub: { push: { what: "set changes aside" }, pop: { what: "bring changes back" }, list: { what: "list stashes" }, apply: { what: "apply a stash" }, drop: { what: "drop a stash", danger: "delete" }, clear: { what: "drop every stash", danger: "delete" } } },
      reset: { what: "move the branch / unstage", flags: { "--hard": { what: "discard all changes", danger: "discard" }, "--soft": "keep changes staged", "--mixed": "keep changes unstaged" } },
      "rev-parse": { what: "resolve a name to an id", flags: { "--show-toplevel": "repo root", "--abbrev-ref": "branch name", HEAD: "current commit" } },
      "merge-base": { what: "find the common ancestor" },
      remote: { what: "manage remotes", flags: { "-v": "with URLs" } },
      clone: { what: "copy a repository" },
      "cherry-pick": { what: "apply a commit here" },
      revert: { what: "undo a commit with a new one" },
      blame: { what: "show who last changed each line" },
      grep: { what: "search tracked files", flags: { "-n": "line numbers", "-i": "ignore case", "-l": "files only", "-w": "whole words", "-E": "extended regex", "-e": "pattern" } },
      "ls-files": { what: "list tracked files" },
      tag: { what: "list or make tags" },
      worktree: { what: "manage worktrees", sub: { add: { what: "add a worktree" }, list: { what: "list worktrees" }, remove: { what: "remove a worktree" } } },
      config: { what: "read or set config" },
      clean: { what: "delete untracked files", danger: (args) => has2(args, "-n", "--dry-run") ? null : "delete", flags: { "-f": "force", "-d": "folders too", "-n": "dry run", "--dry-run": "dry run", "-x": "ignored files too" } }
    }
  },
  npm: { what: "npm", sub: { install: { what: "install dependencies" }, i: { what: "install dependencies" }, run: { what: "run a package script" }, test: { what: "run tests" }, ci: { what: "clean install" }, view: { what: "show package info" } } },
  yarn: { what: "yarn" },
  pnpm: {
    what: "pnpm",
    flags: { "-F": "in workspace package", "--filter": "in workspace package", "-C": "in folder", "-w": "at the workspace root", "-r": "in every package" },
    sub: { install: { what: "install dependencies" }, i: { what: "install dependencies" }, add: { what: "add a dependency" }, run: { what: "run a package script" }, exec: { what: "run a local binary" }, dlx: { what: "run a package without installing" }, test: { what: "run tests" }, nx: { what: "run Nx" }, format: { what: "format code" }, why: { what: "explain why a package is installed" } }
  },
  nx: {
    what: "Nx",
    flags: { "--skip-nx-cache": "ignore the cache", "--output-style": "log style", "-p": "projects", "-t": "targets" },
    sub: { test: { what: "run a project’s tests" }, lint: { what: "lint a project" }, typecheck: { what: "type-check a project" }, build: { what: "build a project" }, serve: { what: "serve a project" }, "run-many": { what: "run a target in several projects" }, affected: { what: "run on affected projects" }, "format:write": { what: "format files" }, "format:check": { what: "check formatting" }, show: { what: "show project info" }, graph: { what: "show the project graph" } }
  },
  vitest: { what: "run Vitest tests", flags: { "-t": "test name filter", "--run": "once, no watch" } },
  jest: { what: "run Jest tests" },
  prisma: { what: "Prisma", sub: { generate: { what: "generate the client" }, migrate: { what: "run migrations" } } },
  ht: { what: "hublo-tools" },
  psql: { what: "query Postgres", flags: { "-c": "run this SQL", "-U": "user", "-d": "database", "-h": "host" } },
  sqlite3: { what: "query SQLite" }
};
G.pnpm.sub.nx = G.nx;
G.pnpm.sub.exec = { what: "run a local binary", sub: { nx: G.nx, tsc: G.tsc, vitest: G.vitest, prisma: G.prisma } };
G.npx.sub = { nx: G.nx, tsc: G.tsc, vitest: G.vitest, prisma: G.prisma, jest: G.jest };
var basename = (cmd) => cmd.slice(cmd.lastIndexOf("/") + 1), REDIRECT = /^(\d*)(<<<|<<-?|>>|>&|<&|&>>|&>|>\||<>|>|<)/, describeParts = (values) => {
  let name = basename(values[0]), found = G[name];
  if (!found) {
    if (name.startsWith("./") || values[0].includes("/"))
      return { what: `run the program ${name}`, flags: [], danger: null };
    return { what: `run ${name}`, flags: [], danger: null };
  }
  let entry = found, label = entry.what, pathDanger = entryDanger(entry, values.slice(1)), flagsSeen = [], flagTable = { ...entry.flags };
  for (let i = 1;i < values.length; i++) {
    let v = values[i];
    if (v.startsWith("-")) {
      if (flagsSeen.push(v), /^-[A-Za-z]$/.test(v) && entry.sub && flagTable[v] && /folder|package|namespace|cluster|project/.test(flagWhat(flagTable[v])))
        i++;
      continue;
    }
    let sub = entry.sub?.[v];
    if (!sub)
      break;
    entry = sub, pathDanger = worstDanger(pathDanger, entryDanger(sub, values.slice(i + 1))), label = sub.what, flagTable = { ...flagTable, ...sub.flags };
  }
  for (let v of values.slice(1))
    if (v.startsWith("-") && !flagsSeen.includes(v))
      flagsSeen.push(v);
  let known = flagsSeen.flatMap((f) => explainFlag(f, flagTable));
  return {
    what: label,
    flags: [...new Set(known.map((k) => k.text))],
    danger: known.reduce((d, k) => worstDanger(d, k.danger), pathDanger)
  };
}, explainFlag = (flag, table) => {
  let [key, val] = flag.includes("=") ? [flag.slice(0, flag.indexOf("=")), flag.slice(flag.indexOf("=") + 1)] : [flag, void 0], f = table[key];
  if (f)
    return [{ text: `${key}: ${flagWhat(f)}${val ? ` ${val}` : ""}`, danger: flagDanger(f) }];
  if (/^-\d+$/.test(key))
    return [{ text: `${key}: ${key.slice(1)} of them`, danger: null }];
  if (/^-[A-Za-z]{2,}$/.test(key)) {
    let each = [...key.slice(1)].map((c) => `-${c}`);
    if (each.every((c) => table[c]))
      return each.map((c) => ({ text: `${c}: ${flagWhat(table[c])}`, danger: flagDanger(table[c]) }));
  }
  return [];
}, REDIRECT_TARGET = new RegExp(`${REDIRECT.source}(.*)$`), redirectDanger = (r) => {
  let m = REDIRECT_TARGET.exec(r);
  if (!m)
    return null;
  let [, , op, target] = m, t = target.replace(/^['"]|['"]$/g, "");
  return (op === ">" || op === ">|" || op === "&>" || op === ">&" && !/^(\d+-?|-)$/.test(t)) && t !== "" && !harmless(t) ? "rewrite" : null;
}, describeRedirect = (r) => {
  let m = REDIRECT_TARGET.exec(r);
  if (!m)
    return r;
  let [, fd, op, target] = m, t = target.replace(/^['"]|['"]$/g, ""), stream = fd === "2" ? "errors" : fd === "" || fd === "1" ? "output" : `stream ${fd}`;
  if (op === ">&" && t === "1")
    return `${r}: send ${stream} where output goes`;
  if (op === ">&" && t === "2")
    return `${r}: send ${stream} where errors go`;
  if ((op === ">" || op === "&>") && t === "/dev/null")
    return `${r}: discard ${op === "&>" ? "output and errors" : stream}`;
  switch (op) {
    case ">":
    case ">|":
      return `${r}: write ${stream} to ${t} (overwrite)`;
    case ">>":
      return `${r}: append ${stream} to ${t}`;
    case "&>":
      return `${r}: write output and errors to ${t}`;
    case "&>>":
      return `${r}: append output and errors to ${t}`;
    case "<":
      return `${r}: read input from ${t}`;
    case "<<":
    case "<<-":
      return `${r}: feed the text up to ${t} as input`;
    case "<<<":
      return `${r}: feed this string as input`;
    default:
      return r;
  }
};

// hooks/shell.ts
var explainOf = (what, flags) => flags.length > 0 ? `${what} (${flags.join("; ")})` : what, withWhat = (s, what) => ({ ...s, what, explain: explainOf(what, s.flags) }), OPERATORS = ["&&", "||", ";;", "|&", "|", ";", "&", `
`], isSpace = (c) => c === " " || c === "\t", readBalanced = (src, start, open, close) => {
  let depth = 1, i = start, quote = null;
  while (i < src.length) {
    let c = src[i];
    if (quote) {
      if (c === "\\" && quote === '"')
        i++;
      else if (c === quote)
        quote = null;
    } else if (c === "\\")
      i++;
    else if (c === "'" || c === '"')
      quote = c;
    else if (src.startsWith(open, i) && open !== close)
      depth++;
    else if (src.startsWith(close, i)) {
      if (depth--, depth === 0)
        return [src.slice(start, i), i + close.length];
    }
    i++;
  }
  return [src.slice(start), src.length];
}, tokenize3 = (src) => {
  let tokens = [], i = 0, heredocs = [], skipHeredocBodies = () => {
    i++;
    for (let tag of heredocs.splice(0))
      while (i < src.length) {
        let end = src.indexOf(`
`, i), line = src.slice(i, end === -1 ? src.length : end);
        if (i = end === -1 ? src.length : end + 1, line.trim() === tag)
          break;
      }
  }, readWord = () => {
    let raw = "", value = "", subs = [];
    while (i < src.length) {
      let c = src[i];
      if (isSpace(c) || c === `
` || c === ";" || c === "&" || c === "|" || c === "<" || c === ">" || c === ")")
        break;
      if (c === "(" && raw === "")
        break;
      if (c === "\\")
        raw += src.slice(i, i + 2), value += src[i + 1] ?? "", i += 2;
      else if (c === "'") {
        let end = src.indexOf("'", i + 1), stop = end === -1 ? src.length : end;
        raw += src.slice(i, stop + 1), value += src.slice(i + 1, stop), i = stop + 1;
      } else if (c === '"') {
        let j = i + 1, inner = "";
        while (j < src.length && src[j] !== '"')
          if (src[j] === "\\")
            inner += src[j + 1] ?? "", j += 2;
          else if (src.startsWith("$(", j)) {
            let [body, next] = readBalanced(src, j + 2, "(", ")");
            subs.push(body), inner += `$(${body})`, j = next;
          } else if (src[j] === "`") {
            let [body, next] = readBalanced(src, j + 1, "`", "`");
            subs.push(body), inner += `\`${body}\``, j = next;
          } else
            inner += src[j++];
        raw += src.slice(i, j + 1), value += inner, i = j + 1;
      } else if (src.startsWith("$(", i) && !src.startsWith("$((", i)) {
        let [body, next] = readBalanced(src, i + 2, "(", ")");
        subs.push(body), raw += src.slice(i, next), value += src.slice(i, next), i = next;
      } else if (src.startsWith("$((", i)) {
        let [body, next] = readBalanced(src, i + 3, "((", "))");
        raw += src.slice(i, next), value += `$((${body}))`, i = next;
      } else if (src.startsWith("${", i)) {
        let [, next] = readBalanced(src, i + 2, "{", "}");
        raw += src.slice(i, next), value += src.slice(i, next), i = next;
      } else if (c === "`") {
        let [body, next] = readBalanced(src, i + 1, "`", "`");
        subs.push(body), raw += src.slice(i, next), value += src.slice(i, next), i = next;
      } else if ((c === "<" || c === ">") && raw === "")
        break;
      else
        raw += c, value += c, i++;
    }
    return { raw, value, subs };
  };
  while (i < src.length) {
    let c = src[i];
    if (isSpace(c)) {
      i++;
      continue;
    }
    if (c === "\\" && src[i + 1] === `
`) {
      i += 2;
      continue;
    }
    if (c === "#" && (i === 0 || isSpace(src[i - 1]) || src[i - 1] === `
`)) {
      while (i < src.length && src[i] !== `
`)
        i++;
      continue;
    }
    if (c === `
` && heredocs.length > 0) {
      skipHeredocBodies(), tokens.push({ kind: "op", op: `
` });
      continue;
    }
    let redir = REDIRECT.exec(src.slice(i));
    if (redir) {
      if (i += redir[0].length, redir[2].endsWith("&") && /^[\d-]/.test(src[i] ?? "")) {
        let m = /^[\d-]+/.exec(src.slice(i));
        i += m[0].length, tokens.push({ kind: "redir", text: redir[0] + m[0] });
        continue;
      }
      while (isSpace(src[i] ?? ""))
        i++;
      let target = readWord();
      if (redir[2] === "<<" || redir[2] === "<<-")
        heredocs.push(target.value);
      tokens.push({ kind: "redir", text: redir[0], target });
      continue;
    }
    let op = OPERATORS.find((o) => src.startsWith(o, i));
    if (op) {
      tokens.push({ kind: "op", op }), i += op.length;
      continue;
    }
    if (c === "(" || c === ")" || c === "{" || c === "}") {
      if (c === "(" || c === ")" || isSpace(src[i + 1] ?? " ") || src[i + 1] === `
` || i + 1 >= src.length) {
        tokens.push({ kind: "op", op: c }), i++;
        continue;
      }
    }
    let before = i, word = readWord();
    if (i === before)
      tokens.push({ kind: "word", word: { raw: c, value: c, subs: [] } }), i++;
    else
      tokens.push({ kind: "word", word });
  }
  return tokens;
}, JOINER = { "&&": "and", "||": "or", ";": "then", "\n": "then", "|": "pipe", "|&": "pipe", "&": "background" }, KEYWORDS = {
  if: "if this succeeds:",
  then: "then",
  elif: "else, if this succeeds:",
  else: "otherwise",
  fi: "",
  do: "",
  done: "",
  while: "repeat while this succeeds:",
  until: "repeat until this succeeds:",
  case: "choose by value:",
  esac: "",
  "!": "negated:"
}, MAX_DEPTH = 4, readGroup = (tokens, from, open, close) => {
  let level = 1, end = from, inner = [];
  while (end < tokens.length) {
    let tk = tokens[end];
    if (tk.kind === "op" && tk.op === open)
      level++;
    if (tk.kind === "op" && tk.op === close) {
      if (level--, level === 0)
        break;
    }
    inner.push(tk), end++;
  }
  return { inner, end };
}, explainScript = (src, depth = 0) => {
  if (depth > MAX_DEPTH)
    return [];
  let tokens = tokenize3(src), steps = [], joiner = "first", simple = { words: [], redirects: [] }, pendingNotes = [], i = 0, temps = /* @__PURE__ */ new Set, block = 0, flush = (terminator = "") => {
    if (simple.words.length === 0 && simple.redirects.length === 0)
      return;
    steps.push(explainSimple(simple, joiner, depth, pendingNotes, temps));
    let isSure = block === 0 && (joiner === "first" || joiner === "then") && terminator !== "&" && !terminator.startsWith("|");
    noteTemps(temps, simple.words, isSure), simple = { words: [], redirects: [] }, pendingNotes = [];
  };
  while (i < tokens.length) {
    let t = tokens[i];
    if (t.kind === "word") {
      let v = t.word.value;
      if (simple.words.length === 0 && v in KEYWORDS) {
        if (KEYWORDS[v])
          pendingNotes.push(KEYWORDS[v]);
        if (v === "if" || v === "while" || v === "until" || v === "case")
          block++;
        else if (v === "fi" || v === "done" || v === "esac")
          block--;
        i++;
        continue;
      }
      if (simple.words.length === 0 && (v === "for" || v === "select")) {
        let name = tokens[i + 1]?.kind === "word" ? tokens[i + 1].word.value : "?", j = i + 2, list = [];
        if (tokens[j]?.kind === "word" && tokens[j].word.value === "in") {
          j++;
          while (tokens[j]?.kind === "word")
            list.push(tokens[j++].word.raw);
        }
        let subs = list.flatMap((w) => tokenize3(w).flatMap((tk) => tk.kind === "word" ? tk.word.subs : []));
        temps.delete(name), block++, steps.push({
          depth,
          joiner,
          text: `for ${name} in ${list.join(" ")}`,
          what: `repeat the commands below once for each item, as $${name}`,
          flags: [],
          explain: `repeat the commands below once for each item, as $${name}`,
          notes: [],
          danger: null,
          nested: subs.flatMap((s) => explainScript(s, depth + 1))
        }), joiner = "then", i = j;
        continue;
      }
      simple.words.push(t.word), i++;
    } else if (t.kind === "redir")
      simple.redirects.push(t.target ? `${t.text}${t.target.raw}` : t.text), i++;
    else if (t.op === "(" || t.op === "{") {
      flush(), temps.clear();
      let close = t.op === "(" ? ")" : "}", { inner, end } = readGroup(tokens, i + 1, t.op, close), text = renderTokens(inner), what = t.op === "(" ? "run these in a subshell (a cd or variable inside stays inside)" : "run these as one group";
      steps.push({
        depth,
        joiner,
        text: t.op === "(" ? `( ${text} )` : `{ ${text}; }`,
        what,
        flags: [],
        explain: what,
        notes: [],
        danger: null,
        nested: explainScript(text, depth + 1)
      }), joiner = "then", i = end + 1;
    } else {
      if (flush(t.op), t.op !== ")" && t.op !== "}")
        joiner = JOINER[t.op] ?? "then";
      i++;
    }
  }
  return flush(), steps;
}, renderTokens = (tokens) => tokens.map((t) => t.kind === "word" ? t.word.raw : t.kind === "redir" ? `${t.text}${t.target?.raw ?? ""}` : t.op === `
` ? ";" : t.op).join(" ").replace(/ ;/g, ";"), WRAPPERS = {
  sudo: { explain: "as root", commandAt: (args) => args.findIndex((a) => !a.startsWith("-")) },
  env: { explain: "with the environment set", commandAt: (args) => args.findIndex((a) => !a.startsWith("-") && !a.includes("=")) },
  nohup: { explain: "immune to hangups", commandAt: () => 0 },
  time: { explain: "timing it", commandAt: (args) => args.findIndex((a) => !a.startsWith("-")) },
  nice: { explain: "at low priority", commandAt: (args) => args.findIndex((a) => !a.startsWith("-") && !/^\d+$/.test(a)) },
  timeout: { explain: "stopping it after a time limit", commandAt: (args) => args.findIndex((a, i) => i > 0 && !a.startsWith("-") && /^\D/.test(a)) },
  command: { explain: "bypassing aliases and functions", commandAt: (args) => args.some((a) => /^-[pvV]*[vV]/.test(a)) ? -1 : args.findIndex((a) => !a.startsWith("-")) },
  exec: { explain: "replacing the shell", commandAt: () => 0 },
  caffeinate: { explain: "keeping the Mac awake", commandAt: (args) => args.findIndex((a) => !a.startsWith("-")) }
}, SHELLS = /* @__PURE__ */ new Set(["bash", "sh", "zsh", "dash", "ksh"]), ASSIGN = /^([A-Za-z_]\w*)(\+?)=(.*)$/s, SETTERS = /* @__PURE__ */ new Set(["export", "declare", "typeset", "local", "readonly", "unset", "read", "mapfile", "getopts", "printf"]), isTempValue = (value) => /^\$\(mktemp( -d)?\)$/.test(value) || !/[$`]/.test(value.replace(/^\$\{?TMPDIR\}?/, "")) && !redirectDanger(`>${value}/x`), noteTemps = (temps, words, isSure) => {
  let [first] = words;
  if (!first)
    return;
  if (words.every((w) => ASSIGN.test(w.raw)))
    for (let w of words) {
      let [, name, plus, value] = ASSIGN.exec(w.value);
      if (isSure && plus === "" && isTempValue(value))
        temps.add(name);
      else
        temps.delete(name);
    }
  else if (first.value === "eval" || first.value === "source" || first.value === ".")
    temps.clear();
  else if (SETTERS.has(first.value))
    for (let w of words.slice(1))
      temps.delete(w.value.split(/\+?=/)[0]);
}, inTemp = (text, temps) => text.replace(/\$\{?([A-Za-z_]\w*)\}?/g, (all, name) => temps.has(name) ? "/tmp/var" : all), INTERPRETERS = { python: "Python", python3: "Python", node: "JavaScript", bun: "JavaScript", ruby: "Ruby", bash: "bash", sh: "shell", zsh: "zsh" }, operatorOf = (redirect) => REDIRECT.exec(redirect)?.[2], isHeredoc = (redirect) => operatorOf(redirect) === "<<" || operatorOf(redirect) === "<<-", writesOutput = (redirect) => /^1?(>>|>\||&>>|&>|>(?!&))/.test(redirect), fed = (values, redirects) => {
  if (!redirects.some(isHeredoc))
    return null;
  let name = basename(values[0]), args = values.slice(1);
  if (name === "cat" && args.every((a) => a === "-")) {
    let out = redirects.find(writesOutput), target = out?.replace(/^1?(>>|>\||&>>|&>|>)/, "");
    return { what: out === void 0 ? "print the text below" : operatorOf(out)?.endsWith(">>") ? `add the text below to the end of ${target}` : `write the text below to ${target}, replacing it`, covered: (r) => isHeredoc(r) || writesOutput(r) };
  }
  let language = INTERPRETERS[name];
  if (language && (args.includes("-") || args.every((a) => a.startsWith("-"))))
    return { what: `run the ${language} script below`, covered: isHeredoc };
  return null;
}, explainSimple = (simple, joiner, depth, pre, temps) => {
  let words = simple.words, text = [...words.map((w) => w.raw), ...simple.redirects].join(" "), redirects = simple.redirects, nested = [], k = 0, assigns = [];
  while (k < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[k].raw))
    assigns.push(words[k++].raw.split("=")[0]);
  for (let w of words)
    for (let s of w.subs)
      nested.push(...explainScript(s, depth + 1).map(markSub));
  let parts, values = words.slice(k).map((w) => w.value);
  if (values.length === 0)
    parts = { what: assigns.length > 0 ? `set ${assigns.map((a) => `$${a}`).join(", ")}` : "redirect only", flags: [], danger: null };
  else {
    parts = { ...describeParts(values), danger: describeParts(values.map((v) => inTemp(v, temps))).danger };
    let name = basename(values[0]), wrap = WRAPPERS[name];
    if (wrap) {
      let at = wrap.commandAt(values.slice(1));
      if (at >= 0) {
        let inner = values.slice(1 + at);
        parts = { what: `run the command below ${wrap.explain}`, flags: [], danger: null }, nested.unshift(...explainScript(quoteAll(inner), depth + 1));
      }
    } else if (SHELLS.has(name)) {
      let c = values.indexOf("-c"), lc = values.findIndex((v) => /^-[a-z]*c[a-z]*$/.test(v) && v !== "-c"), at = c >= 0 ? c : lc;
      if (at >= 0 && values[at + 1] !== void 0)
        parts = { what: `run a ${name} script given inline`, flags: [], danger: null }, nested.unshift(...explainScript(values[at + 1], depth + 1));
    } else if (name === "xargs") {
      let at = xargsCommandAt(values);
      if (at > 0)
        parts = { ...parts, what: `${parts.what}: run the command below once per input line/batch, with the input as its arguments` }, nested.unshift(...explainScript(quoteAll(values.slice(at)), depth + 1));
    } else if (name === "find") {
      let at = values.findIndex((v) => v === "-exec" || v === "-execdir" || v === "-ok");
      if (at >= 0) {
        let end = values.findIndex((v, i) => i > at && (v === ";" || v === "+")), inner = values.slice(at + 1, end === -1 ? void 0 : end);
        nested.unshift(...explainScript(quoteAll(inner), depth + 1).map((s) => withWhat(s, `${s.what} on each match ({} = the file)`)));
      }
    } else if (name === "watch") {
      let at = values.findIndex((v, i) => i > 0 && !v.startsWith("-") && !/^\d/.test(v));
      if (at > 0)
        nested.unshift(...explainScript(values.slice(at).join(" "), depth + 1));
    } else if (name === "eval")
      nested.unshift(...explainScript(values.slice(1).join(" "), depth + 1));
  }
  let input = values.length > 0 ? fed(values, redirects) : null;
  if (input)
    parts = { ...parts, what: input.what }, redirects = redirects.filter((r) => !input.covered(r));
  let notes = redirects.map(describeRedirect);
  if (assigns.length > 0 && values.length > 0)
    notes.unshift(`with ${assigns.map((a) => `$${a}`).join(", ")} set for this command`);
  let what = [...pre, parts.what].join(" "), stepDanger = simple.redirects.map((r) => redirectDanger(inTemp(r, temps))).reduce(worstDanger, parts.danger);
  return { depth, joiner, text, what, flags: parts.flags, explain: explainOf(what, parts.flags), notes, danger: stepDanger, nested, ...pre.length > 0 ? { isGuarded: !0 } : {} };
}, markSub = (s) => s.joiner === "first" ? withWhat(s, `${s.what}, used in place of $(…)`) : s, xargsCommandAt = (values) => {
  let withArg = /* @__PURE__ */ new Set(["-I", "-n", "-P", "-L", "-d", "-s", "-E", "-a"]);
  for (let i = 1;i < values.length; i++) {
    let v = values[i];
    if (withArg.has(v))
      i++;
    else if (!v.startsWith("-"))
      return i;
  }
  return -1;
}, quoteAll = (values) => values.map((v) => /^[\w@%+=:,./{}-]+$/.test(v) ? v : `'${v.replace(/'/g, "'\\''")}'`).join(" "), pretty = (src) => {
  let out = [], line = "", depth = 0, i = 0, quote = null, sub = 0, indent = () => "  ".repeat(depth), push = (lead) => {
    if (line.trim())
      out.push(indent() + line.trim().replace(/^(&&|\|\||\|)\s+/, "$1 "));
    line = lead;
  }, heredoc = null;
  while (i < src.length) {
    let c = src[i];
    if (heredoc !== null) {
      let end = src.indexOf(`
`, i), l = src.slice(i, end === -1 ? src.length : end);
      if (out.push(l), i = end === -1 ? src.length : end + 1, l.trim() === heredoc)
        heredoc = null;
      continue;
    }
    if (quote) {
      if (line += c, c === "\\" && quote === '"')
        line += src[++i] ?? "";
      else if (c === quote)
        quote = null;
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") {
      quote = c, line += c, i++;
      continue;
    }
    if (c === "\\") {
      if (src[i + 1] === `
`) {
        i += 2;
        continue;
      }
      line += c + (src[i + 1] ?? ""), i += 2;
      continue;
    }
    if (src.startsWith("$(", i))
      sub++;
    if (sub > 0) {
      if (line += c, c === ")")
        sub--;
      i++;
      continue;
    }
    let here = /^<<-?\s*['"]?(\w+)['"]?/.exec(src.slice(i));
    if (here) {
      line += here[0], i += here[0].length;
      let end = src.indexOf(`
`, i);
      line += end === -1 ? src.slice(i) : src.slice(i, end), push(""), i = end === -1 ? src.length : end + 1, heredoc = here[1];
      continue;
    }
    if (src.startsWith("&&", i) || src.startsWith("||", i)) {
      push(`${src.slice(i, i + 2)} `), i += 2;
      continue;
    }
    if (c === "|" && src[i + 1] !== "|") {
      push("| "), i++;
      continue;
    }
    if (c === ";" && src[i + 1] !== ";") {
      push(""), i++;
      continue;
    }
    if (c === `
`) {
      push(""), i++;
      continue;
    }
    if (/^(then|do|else)\b/.test(src.slice(i)) && line.trim() === "") {
      let kw = /^(then|do|else)/.exec(src.slice(i))[1];
      if (kw === "else")
        depth = Math.max(0, depth - 1);
      push(""), out.push(indent() + kw), depth++, i += kw.length;
      continue;
    }
    if (/^(fi|done|esac)\b/.test(src.slice(i)) && line.trim() === "") {
      let kw = /^(fi|done|esac)/.exec(src.slice(i))[1];
      push(""), depth = Math.max(0, depth - 1), line = kw, i += kw.length;
      continue;
    }
    line += c, i++;
  }
  return push(""), out.join(`
`);
}, countSteps = (steps) => steps.reduce((n, s) => n + 1 + countSteps(s.nested), 0), firstDanger = (steps) => {
  for (let s of steps) {
    let found = s.danger?.toUpperCase() ?? firstDanger(s.nested);
    if (found)
      return found;
  }
  return null;
}, BARE = /* @__PURE__ */ new Set(["do", "then", "else", "fi", "done", "esac", ";;"]), GROUPS = /* @__PURE__ */ new Set(["(", ")", "{", "}"]), LEADS = /* @__PURE__ */ new Set(["if", "elif", "while", "until", "!"]), LEAD_OPS = /* @__PURE__ */ new Set(["&&", "||", "|", "|&"]), lineText = (tokens) => {
  let words = [], redirects = [];
  for (let t of tokens) {
    if (t.kind === "op")
      break;
    if (t.kind === "word")
      words.push(t.word.raw);
    else
      redirects.push(t.target ? `${t.text}${t.target.raw}` : t.text);
  }
  return [...words, ...redirects].join(" ");
}, annotate = (src) => {
  let steps = explainScript(src), rows = [], k = 0, heredoc = null;
  for (let code of pretty(src).split(`
`)) {
    if (heredoc !== null) {
      let isEnd = code.trim() === heredoc;
      if (rows.push({ code, step: null, input: isEnd ? "end" : "body" }), isEnd)
        heredoc = null;
      continue;
    }
    let body = code.trim();
    if (body === "" || body.startsWith("#")) {
      rows.push({ code, step: null });
      continue;
    }
    let tokens = tokenize3(body);
    if (tokens[0]?.kind === "op" && LEAD_OPS.has(tokens[0].op))
      tokens = tokens.slice(1);
    let first = tokens[0];
    if (first?.kind === "word" && BARE.has(first.word.raw)) {
      let rest = lineText(tokens.slice(1)), step = rest !== "" && steps[k]?.text === rest ? steps[k++] : null;
      rows.push({ code, step });
      continue;
    }
    if (first?.kind === "op" && GROUPS.has(first.op)) {
      if (tokens.length > 1)
        return null;
      rows.push({ code, step: null });
      continue;
    }
    while (tokens[0]?.kind === "word" && LEADS.has(tokens[0].word.raw))
      tokens = tokens.slice(1);
    let text = lineText(tokens), step = steps[k];
    if (text === "" || !step || step.text !== text)
      return null;
    rows.push({ code, step }), k++;
    let opener = tokens.find((t) => t.kind === "redir" && /<<-?$/.test(t.text) && !t.text.includes("<<<"));
    if (opener?.kind === "redir" && opener.target)
      heredoc = opener.target.value;
  }
  return k === steps.length ? rows : null;
}, INPUT_SHOWN = 3, INPUT_FOLD_OVER = 5, foldLines = (body) => body.length > INPUT_FOLD_OVER ? { shown: body.slice(0, INPUT_SHOWN), hidden: body.length - INPUT_SHOWN } : { shown: body, hidden: 0 }, foldHeredocs = (text) => {
  let lines = text.split(`
`), out = [], isFolded = !1;
  for (let i = 0;i < lines.length; i++) {
    out.push(lines[i]);
    let tag = /(?<!<)<<-?(?!<)\s*\\?['"]?([A-Za-z_]\w*)/.exec(lines[i])?.[1];
    if (tag === void 0)
      continue;
    let end = lines.findIndex((l, j) => j > i && l.trim() === tag);
    if (end === -1)
      continue;
    let { shown, hidden } = foldLines(lines.slice(i + 1, end));
    out.push(...shown, ...hidden > 0 ? [`… ${hidden} more lines`] : [], lines[end]), isFolded ||= hidden > 0, i = end;
  }
  return { code: out.join(`
`), isFolded };
}, places = (steps, isShown) => {
  let count = 0, chain = /* @__PURE__ */ new Set, out = steps.map((s, i) => {
    if (s.joiner !== "and" && s.joiner !== "or" && s.joiner !== "pipe")
      chain.clear();
    if (s.joiner === "pipe" || !isShown(s, i))
      return { number: null, lead: "" };
    let lead = s.joiner === "background" ? "in the background, at once: " : "";
    if (count > 0 && (s.joiner === "and" || s.joiner === "or"))
      chain.add(s.joiner), lead = `if ${chain.size === 1 ? count : "that"} ${s.joiner === "and" ? "worked" : "failed"}: `;
    return { number: ++count, lead };
  });
  return count > 1 ? out : out.map((p) => ({ number: null, lead: p.lead }));
}, SEPARATOR = /^[-=#*]{2,}[ \t]*(.*?)[ \t]*(?:[-=#*]{2,})?$/, separatorOf = (s, next) => {
  if (s.notes.length > 0 || s.nested.length > 0)
    return null;
  if (s.isGuarded || s.joiner === "or" || s.joiner === "pipe" || next?.joiner === "or" || next?.joiner === "pipe")
    return null;
  if (s.joiner === "and" && next === void 0)
    return null;
  let [name, ...args] = tokenize3(s.text).flatMap((t) => t.kind === "word" ? [t.word.raw] : []);
  if (name !== "echo" && name !== "printf")
    return null;
  let said = args.filter((a) => !/^-[neE]+$/.test(a));
  if (said.length !== 1)
    return null;
  let printed = said[0].replace(/^(['"])(.*)\1$/s, "$2").replace(/\\n/g, "").trim(), m = SEPARATOR.exec(printed);
  return m === null ? null : { title: m[1].replace(/:$/, ""), printed };
}, separatorsOf = (steps) => steps.map((s, i) => separatorOf(s, steps[i + 1])), details = (s) => [...s.flags, ...s.notes].map((x) => x.replace(": ", " ")).join(" · "), breakLine = (line, width) => {
  if (line.length <= width || width < 12)
    return line;
  let pad = " ".repeat(line.length - line.trimStart().length + 2), out = [], rest = line, room = width;
  while (rest.length > room) {
    let space = rest.lastIndexOf(" ", room), slash = rest.lastIndexOf("/", room - 1), floor = Math.floor(room / 3), cut, next;
    if (space >= floor && space + 1 >= slash + 1)
      [cut, next] = [space, space + 1];
    else if (slash >= floor)
      [cut, next] = [slash + 1, slash + 1];
    else
      [cut, next] = [room, room];
    out.push(rest.slice(0, cut).trimEnd()), rest = pad + rest.slice(next).trimStart(), room = width;
  }
  return out.push(rest), out.join(`
`);
};

// hooks/title.ts
var PROMPT = " $ ", LEADING_CD = /^[ \t]*cd(?:[ \t]+((?:'[^']*'|"(?:\\.|[^"\\])*"|\\.|[^\s;&|<>()'"\\])+))?[ \t]*(?:&&|;(?!;)|(?:#[^\n]*)?\r?\n)/, BLANK_START = /^(?:\s|\\\r?\n)+/, literalWord = (raw) => {
  let [first] = tokenize3(raw);
  return first?.kind === "word" && first.word.subs.length === 0 ? first.word.value : null;
}, enter = (from, raw) => {
  if (raw === void 0)
    return { kind: "asWritten", text: "~" };
  let target = literalWord(raw);
  if (target === null || /^[~-]|\$/.test(target))
    return { kind: "asWritten", text: raw };
  if (target.startsWith("/"))
    return { kind: "resolved", path: resolve(target, "/") };
  return from.kind === "resolved" ? { kind: "resolved", path: resolve(target, from.path) } : { kind: "asWritten", text: `${from.text}/${target}` };
}, dirLabel = (folder, ranInDir) => {
  if (folder.kind === "asWritten")
    return folder.text;
  let start = resolve(ranInDir, "/");
  if (folder.path === start)
    return null;
  return folder.path.startsWith(`${start}/`) ? folder.path.slice(start.length + 1) : folder.path;
}, firstCommandLine = (script) => {
  let lines = script.split(`
`).map((line) => line.trim()).filter((line) => line !== "");
  return lines.find((line) => !line.startsWith("#")) ?? lines[0] ?? "";
}, leadingCds = (command, ranInDir) => {
  let rest = command, folder = { kind: "resolved", path: resolve(ranInDir, "/") }, count = 0;
  for (let m = LEADING_CD.exec(rest);m !== null; m = LEADING_CD.exec(rest))
    folder = enter(folder, m[1]), rest = rest.slice(m[0].length).replace(BLANK_START, ""), count++;
  return { count, rest, dir: dirLabel(folder, ranInDir) };
}, commandTitle = (command, ranInDir) => {
  let { count, rest, dir } = leadingCds(command, ranInDir), text = firstCommandLine(rest);
  if (count === 0 || text === "")
    return { dir: null, text: firstCommandLine(command) };
  return { dir, text };
}, ranIn = (call, sessionCwd) => call.cwd ?? sessionCwd, titleParts = (call, sessionCwd) => call.description ? { dir: null, text: call.description } : commandTitle(call.command, ranIn(call, sessionCwd)), joinTitle = ({ dir, text }) => dir === null ? text : `${dir}${PROMPT}${text}`;

// hooks/card.tsx
var breakdownOf = (command) => {
  let steps = explainScript(command);
  return { steps, rows: annotate(command), danger: firstDanger(steps) };
}, breakdowns = (max) => {
  let parsed = /* @__PURE__ */ new Map;
  return (id, command) => {
    let entry = parsed.get(id);
    if (parsed.delete(id), !entry || entry.command !== command)
      entry = { command, ...breakdownOf(command) };
    if (parsed.set(id, entry), parsed.size > max)
      parsed.delete(parsed.keys().next().value);
    return entry;
  };
}, scope = (id) => `shell-lens:${id}`.slice(0, 64), ICON = { running: "◐", ok: "✓", error: "✗", denied: "⊘", background: "↻", unknown: "?" }, TONE = {
  running: "warning",
  ok: "success",
  error: "error",
  denied: "inactive",
  background: "suggestion",
  unknown: "inactive"
}, NOTE_TONE = {
  running: "warning",
  ok: "warning",
  error: "warning",
  denied: "error",
  background: "warning",
  unknown: void 0
}, exitOf = (call) => {
  if (call.exitCode === "unknown")
    return "exit ?";
  if (call.exitCode === null || call.exitCode === 0)
    return null;
  return `exit ${call.exitCode}`;
}, timeOf = (call, now) => call.status === "unknown" ? "—" : elapsed((call.endedAt ?? now) - call.startedAt), LEAD = { or: "if that failed: ", background: "in the background, at once: " }, OP = { first: "", and: "&& ", or: "|| ", then: "", pipe: "| ", background: "& " }, MIN_TEXT = 30, CODE_SHARE = 0.55, CODE_TEXT_GAP = 2, RULED_GAP = 3, FOLDED_ROWS = 3, HAIKU_MARK = " ✦", JOIN_TEXT = {
  first: "",
  and: "↓ only if that succeeded (&&)",
  or: "↓ only if that failed (||)",
  then: "↓ then (;)",
  pipe: "│ its output is piped into (|)",
  background: "↓ in the background (&), and at once"
}, cut = (line, most) => {
  if (plain(line).length <= most)
    return line;
  let room = most - 1;
  return [...line.flatMap((span) => {
    let text = span.text.slice(0, Math.max(0, room));
    return room -= span.text.length, text === "" ? [] : [{ ...span, text }];
  }), { text: "…", dim: !0 }];
}, spans = ({ Text, Link }, cwd) => (line) => line.length === 0 ? /* @__PURE__ */ h(Text, null, " ") : /* @__PURE__ */ h(Text, {
  wrap: "wrap"
}, line.flatMap((s) => linkPaths(s.text, cwd).map((piece) => piece.href !== null ? /* @__PURE__ */ h(Link, {
  href: piece.href
}, piece.text) : /* @__PURE__ */ h(Text, {
  color: s.fg,
  backgroundColor: s.bg,
  bold: s.bold,
  dimColor: s.dim,
  italic: s.italic,
  underline: s.underline,
  inverse: s.inverse,
  strikethrough: s.strike
}, piece.text)))), separatorTitle = (Text, { title }) => /* @__PURE__ */ h(Text, {
  bold: !0,
  color: "suggestion"
}, title === "" ? "───" : `── ${title} ──`), steps = (Text, items, depth, isFull) => {
  let separators = separatorsOf(items);
  return items.flatMap((s, i) => {
    let pad = "  ".repeat(depth), separator = separators[i];
    if (separator)
      return [separatorTitle(Text, separator)];
    let rows = [];
    if (i > 0 && s.joiner !== "first")
      rows.push(/* @__PURE__ */ h(Text, {
        dimColor: !0
      }, `${pad}  ${JOIN_TEXT[s.joiner]}`));
    rows.push(/* @__PURE__ */ h(Text, {
      wrap: "truncate-end"
    }, /* @__PURE__ */ h(Text, null, `${pad}${depth > 0 && i === 0 ? "↳ " : "▸ "}`), /* @__PURE__ */ h(Text, {
      color: "suggestion",
      bold: !0
    }, isFull ? s.text : foldHeredocs(s.text).code))), rows.push(/* @__PURE__ */ h(Text, null, `${pad}  ${s.explain}`));
    for (let note of s.notes)
      rows.push(/* @__PURE__ */ h(Text, {
        dimColor: !0
      }, `${pad}  ⤷ ${note}`));
    if (s.nested.length > 0)
      rows.push(...steps(Text, s.nested, depth + 1, isFull));
    return rows;
  });
}, rowsIn = (text) => text.split(`
`).length, explanation = (Text, s, lead = "", ai, width = 1 / 0) => {
  let said = ai !== void 0 ? breakLine(lead + ai, width - HAIKU_MARK.length) : breakLine(lead + s.what, width), more = breakLine(details(s), width);
  return {
    lines: [ai !== void 0 ? /* @__PURE__ */ h(Text, null, said, /* @__PURE__ */ h(Text, {
      dimColor: !0
    }, HAIKU_MARK)) : /* @__PURE__ */ h(Text, null, said), ...more ? [/* @__PURE__ */ h(Text, {
      dimColor: !0
    }, more)] : []],
    height: rowsIn(said) + (more ? rowsIn(more) : 0)
  };
}, rule = ({ Box, Text }, height) => /* @__PURE__ */ h(Box, {
  flexShrink: 0
}, /* @__PURE__ */ h(Text, {
  color: "subtle"
}, Array(height).fill("│").join(`
`))), nestedRows = (els, items, pad) => {
  let { Box, Text } = els;
  return items.flatMap((s) => [
    /* @__PURE__ */ h(Box, {
      flexDirection: "column",
      paddingLeft: pad
    }, /* @__PURE__ */ h(Text, {
      color: "suggestion"
    }, `↳ ${OP[s.joiner]}${s.text}`), /* @__PURE__ */ h(Box, {
      flexDirection: "column",
      paddingLeft: 2
    }, explanation(Text, s, LEAD[s.joiner]).lines)),
    ...nestedRows(els, s.nested, pad + 2)
  ]);
}, inputBlock = ({ Box, Text }, body, isFull, pad) => {
  let { shown, hidden } = isFull ? { shown: body, hidden: 0 } : foldLines(body);
  return /* @__PURE__ */ h(Box, {
    flexDirection: "column",
    paddingLeft: pad
  }, shown.map((line) => /* @__PURE__ */ h(Text, {
    dimColor: !0,
    wrap: "wrap"
  }, `┆ ${line}`)), hidden > 0 && /* @__PURE__ */ h(Text, {
    dimColor: !0
  }, `┆ … ${hidden} more lines`));
}, LEADING_OPERATOR = /^(\s*)(?:&&|\|\|)\s+/, annotated = (els, { width, isFullWindow, isTerminal }, rows, ai, { skipped, isFull }) => {
  let { Box, Text, Code } = els, stepped = rows.flatMap((r) => r.step ? [r.step] : []), separators = separatorsOf(stepped), order = places(stepped, (_, i) => i >= skipped && !separators[i]), digits = Math.max(0, ...order.map((p) => String(p.number ?? "").length)), gutter = digits > 0 ? digits + CODE_TEXT_GAP : 0, at = new Map(stepped.map((step, k) => [step, k])), isCommand = (r) => r.step !== null && at.get(r.step) >= skipped && !separators[at.get(r.step)], codes = rows.map((r) => r.code), opening = skipped > 0 ? rows.findIndex(isCommand) : -1;
  if (opening >= 0)
    codes[opening] = codes[opening].replace(LEADING_OPERATOR, "$1");
  let fullWidth = width - 4 - gutter, between = isTerminal ? RULED_GAP : CODE_TEXT_GAP, longest = Math.max(0, ...rows.map((r, i) => r.input || r.step !== null && !isCommand(r) ? 0 : codes[i].length)), codeWidth = Math.min(longest, Math.floor((fullWidth - between) * CODE_SHARE)), isWide = isFullWindow || fullWidth - between - codeWidth >= MIN_TEXT, textWidth = fullWidth - between - codeWidth, inset = gutter > 0 ? gutter + CODE_TEXT_GAP : 5, out = [], bare = [], input = [], isFolded = !1, flush = () => {
    if (bare.length > 0) {
      let source = bare.map((l) => breakLine(l, fullWidth)).join(`
`), lines = source.split(`
`), isBesideRule = isTerminal && isWide && lines.every((line) => line.length <= codeWidth);
      out.push(isBesideRule ? /* @__PURE__ */ h(Box, {
        flexDirection: "row",
        paddingLeft: gutter
      }, /* @__PURE__ */ h(Box, {
        width: codeWidth + 1,
        flexShrink: 0
      }, /* @__PURE__ */ h(Code, {
        source,
        language: "bash"
      })), rule(els, lines.length)) : /* @__PURE__ */ h(Box, {
        flexDirection: "column",
        paddingLeft: gutter
      }, /* @__PURE__ */ h(Code, {
        source,
        language: "bash"
      })));
    }
    if (input.length > 0)
      out.push(inputBlock(els, input, isFull, gutter));
    isFolded ||= foldLines(input).hidden > 0, bare = [], input = [];
  };
  for (let [i, row] of rows.entries()) {
    if (row.input === "body") {
      input.push(row.code);
      continue;
    }
    if (row.input === "end")
      flush();
    if (row.step === null) {
      bare.push(codes[i]);
      continue;
    }
    let k = at.get(row.step);
    if (k < skipped)
      continue;
    flush();
    let separator = separators[k];
    if (separator) {
      out.push(/* @__PURE__ */ h(Box, {
        paddingLeft: gutter,
        marginTop: out.length > 0 ? 1 : 0
      }, separatorTitle(Text, separator)));
      continue;
    }
    let { number, lead } = order[k], said = ai?.[i], marker = (width) => gutter > 0 && /* @__PURE__ */ h(Box, {
      width,
      flexShrink: 0
    }, /* @__PURE__ */ h(Text, {
      dimColor: !0
    }, number === null ? " " : String(number))), source = breakLine(codes[i], isWide ? codeWidth : fullWidth), room = !isTerminal ? 1 / 0 : isWide ? textWidth : width - 4 - inset - 2, { lines, height } = explanation(Text, row.step, lead, said, room);
    if (isWide)
      out.push(/* @__PURE__ */ h(Box, {
        flexDirection: "row",
        gap: isTerminal ? 1 : CODE_TEXT_GAP
      }, marker(isTerminal ? digits + 1 : digits), /* @__PURE__ */ h(Box, {
        width: codeWidth,
        flexShrink: 0
      }, /* @__PURE__ */ h(Code, {
        source,
        language: "bash"
      })), isTerminal && rule(els, Math.max(rowsIn(source), height)), /* @__PURE__ */ h(Box, {
        flexDirection: "column",
        flexGrow: 1,
        flexShrink: 1
      }, lines)));
    else
      out.push(/* @__PURE__ */ h(Box, {
        flexDirection: "row"
      }, marker(gutter), /* @__PURE__ */ h(Code, {
        source,
        language: "bash"
      })), isTerminal ? /* @__PURE__ */ h(Box, {
        flexDirection: "row",
        gap: 1,
        paddingLeft: inset
      }, rule(els, height), /* @__PURE__ */ h(Box, {
        flexDirection: "column",
        flexGrow: 1,
        flexShrink: 1
      }, lines)) : /* @__PURE__ */ h(Box, {
        flexDirection: "column",
        paddingLeft: inset
      }, lines));
    out.push(...nestedRows(els, row.step.nested, gutter + row.code.length - row.code.trimStart().length + 2));
  }
  return flush(), { out, isFolded };
}, haikuLinesApart = (Text, command, ai) => {
  let code = pretty(command).split(`
`);
  return Object.keys(ai).map(Number).sort((a, b) => a - b).map((i) => /* @__PURE__ */ h(Text, null, /* @__PURE__ */ h(Text, {
    color: "suggestion"
  }, code[i]?.trim() ?? ""), ` — ${ai[i]}`));
}, AGENT_KEY = "a", agentTypeOf = (labels, agentId) => (labels[agentId] ?? "subagent").split(": ")[0], openAgentLabel = (agentType) => `Open ${agentType}'s conversation`, header = (call, { els, facts, person, actions }, isWhole = !1) => {
  let { Box, Text, Button } = els, { toggle, openAgent } = actions, time = timeOf(call, facts.now), parts = titleParts(call, facts.cwd), title = joinTitle(parts), agentType = call.agentId ? agentTypeOf(facts.labels, call.agentId) : null, flag = facts.analysis(call.id, call.command).danger, exit = exitOf(call), focus = person.isSelected?.(call) === !0 ? { autoFocus: !0 } : {}, status = [
    /* @__PURE__ */ h(Text, {
      color: TONE[call.status],
      bold: !0
    }, ICON[call.status]),
    /* @__PURE__ */ h(Box, {
      width: 6,
      flexShrink: 0,
      justifyContent: "flex-end"
    }, /* @__PURE__ */ h(Text, {
      dimColor: !0
    }, time))
  ], tag = /* @__PURE__ */ h(Text, {
    color: "suggestion"
  }, `⑂ ${agentType}`), what = [
    /* @__PURE__ */ h(Box, {
      flexGrow: 1,
      flexShrink: 1
    }, /* @__PURE__ */ h(Text, {
      bold: !0,
      wrap: isWhole ? "wrap" : "truncate-end"
    }, parts.dir !== null && /* @__PURE__ */ h(Text, {
      dimColor: !0
    }, `${parts.dir}${PROMPT}`), parts.text)),
    ...exit !== null ? [
      /* @__PURE__ */ h(Box, {
        flexShrink: 0
      }, /* @__PURE__ */ h(Text, {
        color: "error"
      }, exit))
    ] : [],
    ...flag !== null ? [
      /* @__PURE__ */ h(Box, {
        flexShrink: 0
      }, /* @__PURE__ */ h(Text, {
        color: "error",
        bold: !0
      }, `▲ ${flag}`))
    ] : []
  ], label = `${title} · ${time}`;
  if (agentType !== null && call.agentId !== facts.viewAgent) {
    let agentId = call.agentId;
    return /* @__PURE__ */ h(Box, {
      flexDirection: "row",
      gap: 1
    }, /* @__PURE__ */ h(Box, {
      flexShrink: 0
    }, /* @__PURE__ */ h(Button, {
      key: `head-${call.id}`,
      plain: !0,
      label: `${ICON[call.status]} ${time}`,
      ...focus,
      onPress: () => toggle(call)
    }, /* @__PURE__ */ h(Box, {
      flexDirection: "row",
      gap: 1
    }, status))), /* @__PURE__ */ h(Box, {
      flexShrink: 0
    }, /* @__PURE__ */ h(Button, {
      key: `agent-${call.id}`,
      plain: !0,
      label: openAgentLabel(agentType),
      ...person.isSelected === void 0 ? {} : { hotkey: AGENT_KEY },
      onPress: () => openAgent(agentId)
    }, tag)), /* @__PURE__ */ h(Box, {
      flexDirection: "column",
      flexGrow: 1,
      flexShrink: 1
    }, /* @__PURE__ */ h(Button, {
      key: `title-${call.id}`,
      plain: !0,
      label: title,
      onPress: () => toggle(call)
    }, /* @__PURE__ */ h(Box, {
      flexDirection: "row",
      gap: 1
    }, what))));
  }
  return /* @__PURE__ */ h(Button, {
    key: `head-${call.id}`,
    plain: !0,
    label,
    ...focus,
    onPress: () => toggle(call)
  }, /* @__PURE__ */ h(Box, {
    flexDirection: "row",
    gap: 1
  }, status, agentType !== null && /* @__PURE__ */ h(Box, {
    flexShrink: 0
  }, tag), what));
}, rowsOf = (line, width, most) => Math.max(1, Math.ceil(Math.min(plain(line).length, most) / width)), fitting = (lines, rows, cost) => {
  let used = 0, over = lines.findIndex((line) => (used += cost(line)) > rows);
  return over === -1 ? lines.length : Math.max(1, over);
}, separatorsIn = (items) => [...separatorsOf(items).filter((s) => s !== null), ...items.flatMap((s) => separatorsIn(s.nested))], output = (call, { els, layout, facts, person }) => {
  let { Box, Text, Progress } = els, { outputLines } = layout;
  if (call.status === "running")
    return {
      rows: [
        /* @__PURE__ */ h(Box, {
          marginTop: 1
        }, /* @__PURE__ */ h(Progress, {
          label: "Running: its output shows here when it ends.",
          color: TONE.running
        }))
      ],
      isLong: !1
    };
  if (call.status === "denied")
    return { rows: [], isLong: !1 };
  let out = render2(call.stdout), err = render2(call.stderr), isFull = person.fullIds.includes(call.id), toSpans = spans(els, ranIn(call, facts.cwd)), separators = separatorsIn(facts.analysis(call.id, call.command).steps), width = layout.width - 4, most = layout.isFullWindow ? 1 / 0 : FOLDED_ROWS * width, cost = (line) => rowsOf(line, width, most), titled = (line) => {
    let separator = separators.find((s) => s.printed === plain(line).trim() && s.title !== "");
    return separator ? separatorTitle(Text, separator) : toSpans(isFull ? line : cut(line, most));
  }, rows = [], isLong = !1, section = (title, lines, tone) => {
    if (lines.length === 0)
      return;
    rows.push(/* @__PURE__ */ h(Box, {
      marginTop: 1
    }, /* @__PURE__ */ h(Text, {
      color: tone,
      dimColor: !tone
    }, `${title} · ${lines.length} line${lines.length === 1 ? "" : "s"}`)));
    let headRows = Math.floor(outputLines / 3), head = fitting(lines, headRows, cost), tail = fitting([...lines].reverse(), outputLines - headRows, cost), leftOut = lines.length - head - tail, isFolded = leftOut > 1;
    if (isLong ||= isFolded || lines.some((line) => plain(line).length > most), isFull || !isFolded) {
      rows.push(...lines.map(titled));
      return;
    }
    rows.push(...lines.slice(0, head).map(titled)), rows.push(/* @__PURE__ */ h(Text, {
      dimColor: !0
    }, `… ${leftOut} more lines …`)), rows.push(...lines.slice(-tail).map(titled));
  };
  if (out.fullScreen && out.fullScreen.length > 0)
    section("Last full-screen frame", out.fullScreen);
  if (section("Output", out.lines), section("Errors", err.lines, "error"), rows.length === 0)
    rows.push(/* @__PURE__ */ h(Box, {
      marginTop: 1
    }, /* @__PURE__ */ h(Text, {
      dimColor: !0
    }, "No output.")));
  return { rows, isLong };
}, moreButton = (call, { els: { Button }, person, actions }, isLong) => {
  let isFull = person.fullIds.includes(call.id), folded = isLong ? "Fold output" : "Fold input", unfolded = isLong ? "Full output" : "Full input";
  return /* @__PURE__ */ h(Button, {
    key: `full-${call.id}`,
    label: isFull ? folded : unfolded,
    dimColor: !0,
    ...person.keys(call, "o"),
    onPress: () => actions.toggleFull(call.id)
  });
}, card = (call, ctx) => {
  let { els, layout, facts, person, actions } = ctx, { Box, Text, Button, Code } = els;
  if (!person.isOpen(call))
    return /* @__PURE__ */ h(Box, {
      flexDirection: "column",
      paddingLeft: 1,
      hover: { scope: scope(call.id), backgroundColor: "subtle" }
    }, header(call, ctx));
  let { steps: breakdown, rows } = facts.analysis(call.id, call.command), isFull = person.fullIds.includes(call.id), cds = leadingCds(call.command, ranIn(call, facts.cwd)), skipped = breakdown.length > cds.count ? cds.count : 0, written = foldHeredocs(pretty(call.command)), isSimple = countSteps(breakdown) === 1 && breakdown[0].notes.length === 0, fallback = /* @__PURE__ */ h(Box, {
    flexDirection: "column"
  }, /* @__PURE__ */ h(Code, {
    source: isFull ? pretty(call.command) : written.code,
    language: "bash"
  }), isSimple ? /* @__PURE__ */ h(Text, {
    dimColor: !0
  }, breakdown[0].explain) : /* @__PURE__ */ h(Box, {
    flexDirection: "column",
    marginTop: 1
  }, /* @__PURE__ */ h(Text, {
    dimColor: !0
  }, "Steps"), steps(Text, breakdown.slice(skipped), 0, isFull))), summary = facts.summaryOf?.(call) ?? "", said = output(call, ctx), laid = rows === null ? null : annotated(els, layout, rows, call.ai, { skipped, isFull });
  return /* @__PURE__ */ h(Box, {
    flexDirection: "column",
    borderStyle: "round",
    borderColor: TONE[call.status],
    paddingX: 1,
    hover: { scope: scope(call.id), borderColor: "claude" }
  }, header(call, ctx, !0), facts.askingIds.includes(call.id) && /* @__PURE__ */ h(Text, {
    dimColor: !0
  }, "✦ asking Haiku…"), call.agentId !== null && /* @__PURE__ */ h(Text, {
    color: "suggestion",
    wrap: "truncate-end"
  }, `⑂ ${facts.labels[call.agentId] ?? "subagent"}`), summary !== "" && /* @__PURE__ */ h(Text, {
    dimColor: !0,
    wrap: "truncate-end"
  }, `✦ ${summary}`), skipped > 0 && cds.dir !== null && call.description !== "" && /* @__PURE__ */ h(Text, {
    dimColor: !0,
    wrap: "truncate-end"
  }, `in ${cds.dir}`), laid !== null ? /* @__PURE__ */ h(Box, {
    flexDirection: "column"
  }, laid.out) : fallback, rows === null && call.ai !== null && /* @__PURE__ */ h(Box, {
    flexDirection: "column",
    marginTop: 1
  }, /* @__PURE__ */ h(Text, {
    dimColor: !0
  }, "Explained by Haiku"), haikuLinesApart(Text, call.command, call.ai)), call.note !== "" && /* @__PURE__ */ h(Text, {
    color: NOTE_TONE[call.status],
    dimColor: NOTE_TONE[call.status] === void 0
  }, call.note), said.rows, (said.isLong || (laid ?? written).isFolded) && moreButton(call, ctx, said.isLong), /* @__PURE__ */ h(Box, {
    gap: 2,
    marginTop: 1
  }, /* @__PURE__ */ h(Button, {
    key: `copy-${call.id}`,
    label: "Copy command",
    variant: "primary",
    ...person.keys(call, "c"),
    onPress: () => actions.copy(call)
  }), actions.expand !== void 0 && /* @__PURE__ */ h(Button, {
    key: `expand-${call.id}`,
    label: "Expand",
    dimColor: !0,
    ...person.keys(call, "e"),
    onPress: () => actions.expand?.(call)
  }), /* @__PURE__ */ h(Button, {
    key: `fold-${call.id}`,
    label: "Collapse",
    dimColor: !0,
    ...person.keys(call, "x"),
    onPress: () => actions.toggle(call)
  })));
}, EMPTY_HINT = "/shell-lens full: the whole window · /shell-lens settings: its options", isOpenIn = (calls, flippedIds) => (call) => call.id === calls[0]?.id !== flippedIds.includes(call.id), pane = (ctx) => {
  let { els, layout, facts, person, actions, calls } = ctx, { Box, Text, Button } = els, { viewAgent, labels } = facts, running = calls.filter((c) => c.status === "running").length, { selectedId } = person, keyed = calls.find(person.isOpen)?.id, cardCtx = { ...ctx, person: { ...person, keys: (call, hotkey) => selectedId !== void 0 || call.id === keyed ? { plain: !0, hotkey } : {}, ...selectedId === void 0 ? {} : { isSelected: (call) => call.id === selectedId } } }, who = viewAgent ? labels[viewAgent] ?? "this agent" : "all agents", summary = /* @__PURE__ */ h(Text, {
    dimColor: !0,
    wrap: "truncate-end"
  }, calls.length === 0 ? viewAgent ? `No shell commands from ${who} yet.` : "No shell commands yet. They show here as Claude and its subagents run them." : `${calls.length} command${calls.length === 1 ? "" : "s"} · ${who}${running > 0 ? ` · ${running} running` : ""} · newest first`);
  return /* @__PURE__ */ h(Box, {
    flexDirection: "column",
    width: layout.width
  }, viewAgent ? /* @__PURE__ */ h(Box, {
    flexDirection: "row",
    gap: 2
  }, /* @__PURE__ */ h(Box, {
    flexGrow: 1,
    flexShrink: 1
  }, summary), /* @__PURE__ */ h(Box, {
    flexShrink: 0
  }, /* @__PURE__ */ h(Button, {
    key: "back",
    label: "Back to main",
    plain: !0,
    hotkey: "b",
    onPress: actions.back
  }))) : summary, calls.length === 0 && !viewAgent && /* @__PURE__ */ h(Text, {
    dimColor: !0
  }, ctx.hint), calls.length > 0 && /* @__PURE__ */ h(Box, {
    flexDirection: "column",
    overflowY: "scroll"
  }, calls.map((call) => card(call, cardCtx))));
};

// viewer/src/elements.ts
init_react_production();

// viewer/src/highlight.ts
var KEYWORDS2 = /* @__PURE__ */ new Set([
  "if",
  "then",
  "else",
  "elif",
  "fi",
  "for",
  "while",
  "until",
  "do",
  "done",
  "case",
  "esac",
  "in",
  "function",
  "select",
  "time"
]), BUILT_INS = /* @__PURE__ */ new Set([
  "cd",
  "echo",
  "printf",
  "export",
  "unset",
  "set",
  "source",
  "eval",
  "exec",
  "exit",
  "return",
  "read",
  "local",
  "declare",
  "test",
  "true",
  "false",
  "shift",
  "trap",
  "wait",
  "pwd",
  "alias",
  "type",
  "command",
  "builtin",
  "let",
  "readonly"
]);
var TOKEN2 = /(#.*$)|('[^']*'?|"(?:\\.|[^"\\])*"?)|(\$\{[^}]*\}?|\$[A-Za-z_][A-Za-z0-9_]*|\$[0-9#?@*$!-])|(&&|\|\||[|;&<>()]+)|([^\s'"|;&<>()$#]+(?:#[^\s'"|;&<>()$]*)*)|(\s+|.)/gm, ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/, highlight = (source) => {
  let tokens = [], atCommand = !0;
  for (let m of source.matchAll(TOKEN2)) {
    let [text, comment, quoted, variable, operator, word] = m, isComment = comment !== void 0 && (m.index === 0 || /\s/.test(source[m.index - 1])), isKeyword = word !== void 0 && atCommand && KEYWORDS2.has(word);
    if (isComment)
      tokens.push({ text, dim: !0 });
    else if (quoted !== void 0)
      tokens.push({ text, color: "green" });
    else if (variable !== void 0)
      tokens.push({ text, color: "cyan" });
    else if (isKeyword)
      tokens.push({ text, color: "magenta" });
    else if (word !== void 0 && atCommand && BUILT_INS.has(word))
      tokens.push({ text, color: "blue" });
    else
      tokens.push({ text });
    if (operator !== void 0 || text.includes(`
`))
      atCommand = !0;
    else if (text.trim() !== "")
      atCommand = isKeyword || atCommand && ASSIGNMENT.test(text);
  }
  return tokens;
};

// viewer/src/elements.ts
var THEME = {
  text: "#ffffff",
  inactive: "#999999",
  subtle: "#505050",
  suggestion: "#b1b9f9",
  success: "#4eba65",
  error: "#ff6b80",
  warning: "#ffc107",
  claude: "#d77757",
  permission: "#b1b9f9"
}, ACCENT = THEME.claude, paint = (color) => typeof color === "string" ? THEME[color] ?? color : void 0, basisOf = ({ flexGrow, flexShrink, flexBasis, width }) => Number(flexGrow) > 0 && Number(flexShrink) > 0 && flexBasis === void 0 && width === void 0 ? { flexBasis: 0 } : {}, ShowsKeysContext = $createContext(!0), ScrollBox = ({ children, ...rest }) => {
  let scroller = $useContext(ScrollerContext);
  if (scroller === null)
    return $createElement(Box_default, { ...rest, overflow: "hidden" }, children);
  let { offset, viewport, items, selected } = scroller;
  return $createElement(Box_default, { ...rest, ref: viewport, overflow: "hidden", flexGrow: 1, flexShrink: 1, flexBasis: 0, contentOffsetY: offset }, ...$Children.toArray(children).map((child, i) => $createElement(Box_default, {
    key: i,
    flexDirection: "column",
    flexShrink: 0,
    ref: (node) => {
      items.current[i] = node;
    }
  }, $createElement(ShowsKeysContext.Provider, { value: i === selected }, child))));
}, Box2 = ({ hover, overflowX, overflowY, mono, blur, anchor, borderColor, backgroundColor, children, ...rest }) => $createElement(overflowY === "scroll" ? ScrollBox : Box_default, {
  ...rest,
  ...basisOf(rest),
  ...overflowX !== void 0 || overflowY !== void 0 ? { overflow: "hidden" } : {},
  borderColor: paint(borderColor),
  backgroundColor: paint(backgroundColor)
}, children), WRAPS = {
  wrap: "wrap",
  truncate: "truncate",
  "truncate-start": "truncate-start",
  "truncate-middle": "truncate-middle",
  "truncate-end": "truncate-end",
  end: "truncate-end",
  middle: "truncate-middle",
  clip: "truncate-end"
}, Text2 = ({ hover, size, weight, mono, tabular, dir, maxLines, color, backgroundColor, wrap, children, ...rest }) => $createElement(Text, {
  ...rest,
  color: paint(color),
  backgroundColor: paint(backgroundColor),
  ...typeof wrap === "string" ? { wrap: WRAPS[wrap] ?? "truncate-end" } : {}
}, children), Code = ({ source, wrap }) => $createElement(Text, { wrap: wrap === "truncate-end" ? "truncate-end" : "wrap" }, ...highlight(String(source)).map((t) => t.color === void 0 && !t.dim ? t.text : $createElement(Text, { color: t.color, dimColor: t.dim }, t.text))), hyperlink = (href, text) => `\x1B]8;;${href}\x07${text}\x1B]8;;\x07`, Link = ({ href, label, children }) => {
  let text = typeof children === "string" ? children : typeof label === "string" ? label : String(href);
  return $createElement(Text, null, hyperlink(String(href), text));
}, FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"], Progress = ({ label, color }) => {
  let [frame, setFrame] = $useState(0);
  return $useEffect(() => {
    let timer = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 80);
    return () => clearInterval(timer);
  }, []), $createElement(Text, null, $createElement(Text, { color: paint(color) }, FRAMES[frame]), ` ${String(label)}`);
}, FOCUS_BAR = { left: "▌", topLeft: "", top: "", topRight: "", right: "", bottomRight: "", bottom: "", bottomLeft: "" }, FOCUSED = { borderStyle: FOCUS_BAR, borderTop: !1, borderRight: !1, borderBottom: !1, borderLeftColor: ACCENT }, Button = ({ label, hotkey: letter, plain: isPlain, dimColor, variant, autoFocus, onPress, children }) => {
  let showsKeys = $useContext(ShowsKeysContext), ref = usePressable(onPress, letter), hotkey = showsKeys ? letter : void 0, plain = isPlain && (letter === void 0 || showsKeys);
  if ($Children.count(children) > 0)
    return $createElement(Box_default, { ref, flexDirection: hotkey ? "row" : "column", ...autoFocus ? FOCUSED : { paddingLeft: 1 } }, ...hotkey ? [$createElement(Text, null, $createElement(Text, { color: ACCENT }, String(hotkey)), ": ")] : [], children);
  let text = $createElement(Text, { dimColor: dimColor === !0, bold: variant === "primary" }, String(label ?? "")), shown = plain ? [...hotkey ? [$createElement(Text, { color: ACCENT }, String(hotkey)), ": "] : [], text] : ["[", text, "]"];
  return $createElement(Box_default, { ref, alignSelf: "flex-start" }, $createElement(Text, null, ...shown));
}, elements = { Box: Box2, Text: Text2, Button, Code, Link, Progress };

// viewer/src/view.ts
var withDefaults = (state) => {
  if (!Array.isArray(state.calls))
    throw Error("no calls list");
  return { cwd: "/", agents: {}, view: {}, outputLines: 15, now: Date.now(), flippedIds: [], fullIds: [], canExpand: !1, notice: null, ...state, calls: state.calls };
}, analysis = breakdowns(80), ignore = () => {
  return;
}, isOpenInState = ({ calls, flippedIds }) => isOpenIn(calls, flippedIds), screen = (state, { columns, now, selectedId, act = ignore }) => pane({
  els: elements,
  layout: { width: columns, isFullWindow: !1, outputLines: state.outputLines, isTerminal: !0 },
  facts: { analysis, cwd: state.cwd, now, labels: state.agents, viewAgent: state.view.agentId, askingIds: [] },
  person: { isOpen: isOpenInState(state), fullIds: state.fullIds, ...selectedId === void 0 ? {} : { selectedId } },
  actions: {
    toggle: ({ id }) => act({ kind: "toggle", id }),
    toggleFull: (id) => act({ kind: "full", id }),
    copy: ({ id }) => act({ kind: "copy", id }),
    openAgent: (agentId) => act({ kind: "agent", agentId }),
    ...state.canExpand ? { expand: ({ id }) => act({ kind: "expand", id }) } : {},
    back: () => act({ kind: "back" })
  },
  calls: state.calls,
  hint: EMPTY_HINT
});

// viewer/src/app.ts
var KEY_HINT = "↑ ↓ PgUp PgDn: move · Enter: open or fold · Esc: back to Claude Code · q: close", NOTICE_MS = 2000, WHEEL_ROWS = 3, measure = (viewport, items) => {
  let spans = [], top = 0;
  for (let item of items) {
    let height = item === null ? 0 : measure_element_default(item).height;
    spans.push({ top, height }), top += height;
  }
  return { spans, viewHeight: viewport === null ? 0 : measure_element_default(viewport).height };
}, useNotice = (notice) => {
  let [goneId, setGoneId] = $useState(null), id = notice?.id ?? null;
  return $useEffect(() => {
    if (id === null)
      return;
    let timer = setTimeout(() => setGoneId(id), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [id]), notice === null || id === goneId ? null : notice.text;
}, App2 = ({ state, act }) => {
  let { columns, rows } = use_window_size_default(), { exit } = useApp(), { isRawModeSupported: hasKeyboard } = use_stdin_default(), receivedAt = $useMemo(() => Date.now(), [state]), [, setTick] = $useState(0), isRunning = state.calls.some((c) => c.status === "running");
  $useEffect(() => {
    if (!isRunning)
      return;
    let timer = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);
  let now = state.now + Date.now() - receivedAt, keyboard = $useRef({ pinnedId: null, offset: 0 }), [, redraw] = $useReducer((n) => n + 1, 0), viewport = $useRef(null), items = $useRef([]), { calls } = state, isOpen = isOpenInState(state), placeNow = () => ({
    index: Math.max(0, calls.findIndex((c) => c.id === keyboard.current.pinnedId)),
    offset: keyboard.current.offset
  }), goTo = ({ index, offset }) => {
    keyboard.current = { pinnedId: index === 0 && offset === 0 ? null : calls[index]?.id ?? null, offset }, redraw();
  }, measured = () => measure(viewport.current, items.current.slice(0, calls.length)), pressables = $useRef(/* @__PURE__ */ new Set).current, lastDrawn = $useRef(/* @__PURE__ */ new Map);
  $useLayoutEffect(() => {
    let { spans, viewHeight } = measured(), { index, offset } = placeNow(), { pinnedId } = keyboard.current, selected = calls[index], span = spans[index], before = selected && lastDrawn.current.get(selected.id);
    if (lastDrawn.current = new Map(calls.map((call, i) => [call.id, { top: spans[i]?.top ?? 0, isOpen: isOpen(call) }])), pinnedId !== null && selected?.id !== pinnedId)
      return goTo({ index: 0, offset: 0 });
    if (selected === void 0 || span === void 0)
      return;
    let next = offset;
    if (before !== void 0) {
      if (pinnedId !== null)
        next += span.top - before.top;
      if (before.isOpen !== isOpen(selected))
        next = reveal(next, span, viewHeight);
    }
    if (next = clamp2(next, spans, viewHeight), next !== offset)
      goTo({ index, offset: next });
  });
  let pressLetter = (letter, index) => {
    let button = pressableFor(pressables, viewport.current, items.current[index] ?? null, letter), call = calls[index];
    if (button !== void 0)
      button.onPress();
    else if (letter === "c" && call !== void 0)
      act({ kind: "copy", id: call.id });
    else if (letter === "e" && call !== void 0 && state.canExpand)
      act({ kind: "expand", id: call.id });
  };
  use_input_default((input, key) => {
    if (key.eventType === "release")
      return;
    let { spans, viewHeight } = measured(), place = placeNow(), selected = calls[place.index], letter = key.ctrl || key.meta ? "" : input.toLowerCase();
    if (key.escape)
      act({ kind: "leave" });
    else if (key.upArrow)
      goTo(stepUp(place, spans, viewHeight));
    else if (key.downArrow)
      goTo(stepDown(place, spans, viewHeight));
    else if (key.pageUp)
      goTo(page(place, spans, viewHeight, -1));
    else if (key.pageDown)
      goTo(page(place, spans, viewHeight, 1));
    else if (letter === "q")
      exit();
    else if (key.return && selected !== void 0)
      act({ kind: "toggle", id: selected.id });
    else if (letter !== "")
      pressLetter(letter, place.index);
  }, { isActive: hasKeyboard }), useMouse((event) => {
    let { spans, viewHeight } = measured(), place = placeNow();
    if (event.kind === "wheel")
      return goTo(scrollBy(place, spans, viewHeight, event.direction * WHEEL_ROWS));
    let { offset } = place, pressed = pressableAt(pressables, viewport.current, offset, event);
    if (isInViewport(viewport.current, event)) {
      let index = indexAt(event.y - measure_element_default(viewport.current).y + offset, spans);
      if (index >= 0)
        goTo({ index, offset });
    }
    pressed?.onPress();
  }, { isActive: hasKeyboard });
  let { index, offset } = placeNow(), notice = useNotice(state.notice);
  return $createElement(Box_default, { height: rows, flexDirection: "column", overflow: "hidden" }, $createElement(Box_default, { flexGrow: 1, flexShrink: 1, flexBasis: 0, overflow: "hidden" }, $createElement(PressablesContext.Provider, { value: pressables }, $createElement(ScrollerContext.Provider, { value: { offset, viewport, items, selected: index } }, screen(state, { columns, now, selectedId: calls[index]?.id, act })))), $createElement(Box_default, { flexShrink: 0, height: 1 }, $createElement(Text, { dimColor: notice === null, wrap: "truncate-end" }, notice ?? KEY_HINT)));
}, Live = ({ feed, act, view = App2 }) => {
  let [state, setState] = $useState(null);
  return $useEffect(() => feed(setState), [feed]), state === null ? $createElement(Text, { dimColor: !0 }, "Waiting for Claude Code…") : $createElement(view, { state, act });
}, drawOnce = (state, columns) => screen(state, { columns, now: state.now });

// viewer/src/bridge.ts
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join as join2 } from "node:path";

// viewer/src/lines.ts
var lineReader = (onLine) => {
  let rest = "";
  return (piece) => {
    rest += piece;
    for (let at = rest.indexOf(`
`);at >= 0; at = rest.indexOf(`
`)) {
      let line = rest.slice(0, at);
      if (rest = rest.slice(at + 1), line !== "")
        onLine(line);
    }
  };
};

// viewer/src/bridge.ts
var READY = "ready ", CONNECTED = "connected", ACTION = "action ", privateSocketPath = () => join2(mkdtempSync(join2(tmpdir(), "shell-lens-")), "bridge.sock"), bridge = (path, input, output) => {
  let viewers = /* @__PURE__ */ new Set, pane = null, latest = null, isEnded = !1, ended = () => {
    return;
  }, failed = () => {
    return;
  }, closed = new Promise((resolve, reject) => {
    ended = resolve, failed = reject;
  }), removeFolder = () => rmSync(dirname(path), { recursive: !0, force: !0 }), end = () => {
    if (isEnded)
      return;
    isEnded = !0;
    for (let viewer of viewers)
      viewer.destroy();
    server.close(() => {
      removeFolder(), ended();
    });
  }, server = createServer((viewer) => {
    if (viewers.add(viewer), pane ??= viewer, viewer.setEncoding("utf8"), viewer.on("data", lineReader((line) => output.write(`${ACTION}${line}
`))), viewer.on("close", () => {
      if (viewers.delete(viewer), viewer === pane)
        end();
    }), viewer.on("error", () => viewer.destroy()), latest !== null)
      viewer.write(latest);
    output.write(`${CONNECTED}
`);
  });
  return server.on("error", (error) => {
    isEnded = !0, removeFolder(), failed(error);
  }), server.listen(path, () => output.write(`${READY}${path}
`)), input.setEncoding("utf8"), input.on("data", lineReader((line) => {
    latest = `${line}
`;
    for (let viewer of viewers)
      viewer.write(latest);
  })), input.on("end", end), { closed, end };
};

// viewer/src/follow.ts
import { connect } from "node:net";
var RETRY_MS = 50, WAIT_MS = 5000, follow = (path, onState, onEnd, waitMs = WAIT_MS) => {
  let startedAt = Date.now(), connected = null, attempt = () => {
    let isConnected = !1, socket = connect(path);
    socket.setEncoding("utf8"), socket.on("connect", () => {
      isConnected = !0, connected = socket;
    }), socket.on("data", lineReader((line) => {
      let state = parse(line);
      if (state !== null)
        onState(state);
    })), socket.on("error", () => {
      return;
    }), socket.on("close", () => {
      if (!isConnected && Date.now() - startedAt < waitMs)
        setTimeout(attempt, RETRY_MS);
      else
        onEnd();
    });
  };
  return attempt(), (action) => void connected?.write(`${JSON.stringify(action)}
`);
}, parse = (line) => {
  try {
    return withDefaults(JSON.parse(line));
  } catch {
    return null;
  }
};

// viewer/src/large.ts
init_react_production();

// viewer/src/reading.ts
var LEADING_OPERATOR2 = /^(\s*)(?:&&|\|\|)\s+/, OPENS = /^\s*(for|while|until|if|case|select)\b/, blocksOf = ({ steps, rows }, ai, skipped) => {
  let lines = rows ?? steps.map((step) => ({ code: foldHeredocs(step.text).code, step })), stepped = lines.flatMap((line) => line.step ? [line.step] : []), separators = separatorsOf(stepped), order = places(stepped, (_, i) => i >= skipped && !separators[i]), blocks = [], k = -1, part = null;
  for (let [i, line] of lines.entries()) {
    if (line.input === "body") {
      part?.input.push(line.code);
      continue;
    }
    if (line.input === "end")
      continue;
    if (line.step === null) {
      let last = blocks.at(-1);
      if (part !== null && !OPENS.test(line.code))
        part.code += `
${line.code}`;
      else if (last?.kind === "code")
        last.lines.push(line.code);
      else
        blocks.push({ kind: "code", lines: [line.code] });
      if (OPENS.test(line.code))
        part = null;
      continue;
    }
    if (k++, part = null, k < skipped)
      continue;
    let separator = separators[k];
    if (separator) {
      blocks.push({ kind: "title", title: separator.title });
      continue;
    }
    let isFirstShown = skipped > 0 && !blocks.some((b) => b.kind === "pipeline"), said = rows === null ? void 0 : ai?.[i];
    part = {
      step: line.step,
      code: isFirstShown ? line.code.replace(LEADING_OPERATOR2, "$1") : line.code,
      said: said ?? line.step.what,
      isHaiku: said !== void 0,
      input: []
    };
    let last = blocks.at(-1);
    if (line.step.joiner === "pipe" && last?.kind === "pipeline")
      last.parts.push(part);
    else
      blocks.push({ kind: "pipeline", number: order[k].number, lead: order[k].lead.replace(/: $/, ""), parts: [part] });
  }
  return blocks;
}, capitalized = (text) => text.charAt(0).toUpperCase() + text.slice(1), headlinesOf = (parts) => parts.some((p) => p.isHaiku) ? parts.map((p) => ({ text: capitalized(p.said), isHaiku: p.isHaiku })) : [{ text: capitalized(parts.map((p) => p.said).join(", then ")), isHaiku: !1 }], REPORTED_ERROR = /^(\w*(Error|Exception):|error:|fatal:|ENOENT\b)/, LIKELY_CAUSE = /error|fail|not found|no such/i, printed = (call) => [...render2(call.stdout).lines, ...render2(call.stderr).lines].map((line) => plain(line).trim()).filter((line) => line !== ""), verdictOf = (call) => {
  if (call.status === "running")
    return { color: "warning", text: "◐ Still running" };
  if (call.status === "denied")
    return { color: "inactive", text: "⊘ Denied: it never ran" };
  if (call.status === "background")
    return { color: "suggestion", text: "↻ Running in the background" };
  if (call.status === "unknown")
    return { color: "inactive", text: "? The conversation closed before it ended" };
  let lines = printed(call);
  if (call.status === "error") {
    let why = lines.find((line) => LIKELY_CAUSE.test(line)) ?? lines.at(-1);
    return { color: "error", text: `✗ Failed${typeof call.exitCode === "number" ? ` (exit ${call.exitCode})` : ""}${why === void 0 ? "" : ` · ${why}`}` };
  }
  let reported = lines.find((line) => REPORTED_ERROR.test(line));
  if (reported !== void 0)
    return { color: "warning", text: `⚠ Exit 0, but the output reports an error · ${reported}` };
  let last = lines.at(-1);
  if (last === void 0)
    return { color: "success", text: "✓ Worked · printed nothing" };
  return { color: "success", text: `✓ Worked · ${lines.length} line${lines.length === 1 ? "" : "s"}, last: ${last}` };
};

// viewer/src/large.ts
var SIDE_BY_SIDE = 120, LEFT_SHARE = 0.55, LEFT_MOST = 96, NUMBER_WIDTH = 4, WHEEL_ROWS2 = 3, analysis2 = breakdowns(1), Code2 = ({ code }) => $createElement(Text2, { wrap: "wrap" }, ...highlight(code).map((token, i) => $createElement(Text2, { key: i, color: token.color, dimColor: token.dim === !0 }, token.text))), Marked = ({ mark, isDim, children }) => $createElement(Box2, null, $createElement(Box2, { width: 2, flexShrink: 0 }, $createElement(Text2, { dimColor: isDim === !0 }, mark)), $createElement(Box2, { flexGrow: 1, flexShrink: 1 }, children)), Fed = ({ lines, isUnfolded }) => {
  let { shown, hidden } = isUnfolded ? { shown: lines, hidden: 0 } : foldLines(lines);
  return $createElement(Box2, { flexDirection: "column" }, ...shown.map((line, i) => $createElement(Marked, { key: i, mark: "┆", isDim: !0 }, $createElement(Text2, { dimColor: !0, wrap: "wrap" }, line))), hidden > 0 ? $createElement(Text2, { dimColor: !0 }, `┆ … ${hidden} more lines`) : null);
}, Pipeline = ({ block, isUnfolded }) => {
  let lead = block.lead === "" ? null : `↓ ${block.lead.startsWith("if") ? "only " : ""}${block.lead}`, notes = (part) => [
    details(part.step) === "" ? null : $createElement(Text2, { dimColor: !0 }, details(part.step)),
    ...nestedRows(elements, part.step.nested, 0),
    part.input.length === 0 ? null : $createElement(Fed, { lines: part.input, isUnfolded })
  ];
  return $createElement(Box2, { flexDirection: "column", marginBottom: 1 }, lead === null ? null : $createElement(Box2, { paddingLeft: NUMBER_WIDTH }, $createElement(Text2, { color: "warning" }, lead)), $createElement(Box2, null, $createElement(Box2, { width: NUMBER_WIDTH, flexShrink: 0 }, $createElement(Text2, { bold: !0, color: "claude" }, String(block.number ?? "•"))), $createElement(Box2, { flexDirection: "column", flexGrow: 1, flexShrink: 1 }, ...headlinesOf(block.parts).map((line, i) => $createElement(Text2, { key: `said${i}`, bold: !0, wrap: "wrap" }, line.text, line.isHaiku ? $createElement(Text2, { dimColor: !0 }, " ✦") : null)), ...block.parts.map((part, i) => $createElement(Box2, { key: i, flexDirection: "column" }, $createElement(Marked, { mark: "│", isDim: !0 }, $createElement(Code2, { code: part.code.trimEnd() })), $createElement(Box2, { flexDirection: "column", paddingLeft: 2 }, ...notes(part)))))));
}, Heading = ({ text, gap = 1 }) => $createElement(Box2, { marginBottom: gap }, $createElement(Text2, { dimColor: !0, bold: !0 }, text)), Column = ({ isBeside, offset, viewHeight, width, children }) => {
  let ref = $useRef(null), [height, setHeight] = $useState(0);
  $useEffect(() => {
    if (ref.current)
      setHeight(measure_element_default(ref.current).height);
  });
  let pinned = isBeside && height > 0 ? Math.max(0, offset - Math.max(0, height - viewHeight)) : 0;
  return $createElement(Box2, { flexDirection: "column", ...!isBeside ? { flexShrink: 0 } : width === void 0 ? { flexGrow: 1, flexShrink: 1 } : { width, flexShrink: 0 } }, $createElement(Box2, { ref, flexDirection: "column", position: "relative", top: pinned }, children));
}, Page = ({ state, call, columns, now, height, offset, viewHeight, isUnfolded, footer, viewRef, contentRef }) => {
  let inner = columns - 2, isBeside = inner >= SIDE_BY_SIDE, found = analysis2(call.id, call.command), cds = leadingCds(call.command, ranIn(call, state.cwd)), skipped = found.steps.length > cds.count ? cds.count : 0, blocks = blocksOf(found, call.ai, skipped), verdict = verdictOf(call), about = [
    skipped > 0 && cds.dir !== null && call.description !== "" ? `in ${cds.dir}` : "",
    call.agentId === null ? "" : `⑂ ${state.agents[call.agentId] ?? "subagent"}`
  ].filter((line) => line !== ""), printed = output(call, {
    els: elements,
    layout: { width: inner, isFullWindow: !0, outputLines: Number.MAX_SAFE_INTEGER },
    facts: { analysis: analysis2, cwd: state.cwd },
    person: { fullIds: [call.id] }
  }).rows;
  return $createElement(Box2, { flexDirection: "column", paddingX: 1, width: columns, ...height === void 0 ? {} : { height } }, $createElement(Box2, { gap: 1, flexShrink: 0 }, $createElement(Text2, { color: TONE[call.status], bold: !0 }, ICON[call.status]), $createElement(Text2, { dimColor: !0 }, timeOf(call, now)), $createElement(Box2, { flexGrow: 1, flexShrink: 1 }, $createElement(Text2, { bold: !0, wrap: "truncate-end" }, joinTitle(titleParts(call, state.cwd)))), found.danger === null ? null : $createElement(Box2, { flexShrink: 0 }, $createElement(Text2, { color: "error", bold: !0 }, `▲ ${found.danger}`))), $createElement(Box2, { flexShrink: 0 }, $createElement(Text2, { color: verdict.color, bold: !0, wrap: "truncate-end" }, verdict.text)), $createElement(Box2, { flexShrink: 0, flexDirection: "column", marginBottom: 1 }, ...about.map((line) => $createElement(Text2, { key: line, dimColor: !0, wrap: "truncate-end" }, line))), $createElement(Box2, {
    ref: viewRef,
    flexDirection: "column",
    overflow: "hidden",
    contentOffsetY: offset,
    ...height === void 0 ? {} : { flexGrow: 1, flexShrink: 1, flexBasis: 0 }
  }, $createElement(Box2, { ref: contentRef, flexDirection: isBeside ? "row" : "column", flexShrink: 0, gap: isBeside ? 3 : 1 }, $createElement(Column, { isBeside, offset, viewHeight, width: isBeside ? Math.min(LEFT_MOST, Math.floor(inner * LEFT_SHARE)) : inner }, $createElement(Heading, { text: "WHAT IT DOES" }), ...blocks.map((block, i) => {
    if (block.kind === "title")
      return $createElement(Box2, { key: i, marginBottom: 1, paddingLeft: NUMBER_WIDTH }, separatorTitle(elements.Text, { title: block.title, printed: "" }));
    if (block.kind === "code")
      return $createElement(Box2, { key: i, paddingLeft: NUMBER_WIDTH, marginBottom: 1 }, $createElement(Text2, { dimColor: !0 }, block.lines.join(`
`)));
    return $createElement(Pipeline, { key: i, block, isUnfolded });
  }), found.rows === null && call.ai !== null ? $createElement(Box2, { flexDirection: "column" }, $createElement(Text2, { dimColor: !0 }, "Explained by Haiku"), ...haikuLinesApart(elements.Text, call.command, call.ai)) : null), $createElement(Column, { isBeside, offset, viewHeight }, $createElement(Heading, { text: "WHAT IT PRINTED", gap: 0 }), ...printed, call.note === "" ? null : $createElement(Box2, { marginTop: 1 }, $createElement(Text2, { color: "warning", wrap: "wrap" }, call.note))))), footer);
}, Gone = () => $createElement(Text2, { dimColor: !0 }, " This command is no longer kept. q closes the view."), isFolding = (call) => blocksOf(analysis2(call.id, call.command), null, 0).some((b) => b.kind === "pipeline" && b.parts.some((p) => foldLines(p.input).hidden > 0)), LargeView = ({ state, id, act }) => {
  let { columns, rows } = use_window_size_default(), { exit } = useApp(), { isRawModeSupported: hasKeyboard } = use_stdin_default(), call = state.calls.find((c) => c.id === id), [receivedAt, setReceivedAt] = $useState(() => Date.now());
  $useEffect(() => setReceivedAt(Date.now()), [state]);
  let [, setTick] = $useState(0), isRunning = call?.status === "running";
  $useEffect(() => {
    if (!isRunning)
      return;
    let timer = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);
  let viewRef = $useRef(null), contentRef = $useRef(null), [offset, setOffset] = $useState(0), [viewHeight, setViewHeight] = $useState(0), [below, setBelow] = $useState(0), [isUnfolded, setUnfolded] = $useState(!1), hidden = () => viewRef.current && contentRef.current ? Math.max(0, measure_element_default(contentRef.current).height - measure_element_default(viewRef.current).height) : 0;
  $useEffect(() => {
    if (viewRef.current)
      setViewHeight(measure_element_default(viewRef.current).height);
    if (offset > hidden())
      setOffset(hidden());
    setBelow(Math.max(0, hidden() - offset));
  });
  let scroll = (by) => setOffset((o) => Math.max(0, Math.min(o + by, hidden()))), page = () => Math.max(1, viewHeight - 1);
  use_input_default((input, key) => {
    if (key.eventType === "release")
      return;
    let letter = key.ctrl || key.meta ? "" : input.toLowerCase();
    if (key.escape || letter === "q")
      exit();
    else if (key.upArrow)
      scroll(-1);
    else if (key.downArrow)
      scroll(1);
    else if (key.pageUp)
      scroll(-page());
    else if (key.pageDown)
      scroll(page());
    else if (letter === "c")
      act({ kind: "copy", id });
    else if (letter === "o")
      setUnfolded((u) => !u);
  }, { isActive: hasKeyboard }), useMouse((event) => {
    if (event.kind === "wheel")
      scroll(event.direction * WHEEL_ROWS2);
  }, { isActive: hasKeyboard });
  let notice = useNotice(state.notice);
  if (call === void 0)
    return $createElement(Gone);
  let keys = `↑ ↓ PgUp PgDn: scroll · c: copy command${isFolding(call) ? ` · o: ${isUnfolded ? "fold" : "full"} input` : ""} · q or Esc: close`, footer = $createElement(Box2, { flexShrink: 0, height: 1, gap: 2 }, $createElement(Box2, { flexShrink: 1 }, $createElement(Text2, { dimColor: notice === null, wrap: "truncate-end" }, notice ?? keys)), below > 0 ? $createElement(Box2, { flexShrink: 0 }, $createElement(Text2, { color: "warning" }, `↓ ${below} more`)) : null), now = state.now + Math.max(0, Date.now() - receivedAt);
  return $createElement(Page, { state, call, columns, now, height: rows, offset, viewHeight, isUnfolded, footer, viewRef, contentRef });
}, drawLargeOnce = (state, id, columns) => {
  let call = state.calls.find((c) => c.id === id);
  if (call === void 0)
    return $createElement(Gone);
  return $createElement(Page, { state, call, columns, now: state.now, offset: 0, viewHeight: 0, isUnfolded: !1, footer: null });
};

// viewer/src/main.ts
var USAGE = [
  "Usage: viewer.js <state.json> [call id]   draw a state, or one of its commands large",
  "       viewer.js <socket> [call id]       the same, for each state the bridge sends",
  "       viewer.js --bridge                 relay states, saying on which socket"
].join(`
`), DEFAULT_COLUMNS = 80, readState = (path) => {
  try {
    return withDefaults(JSON.parse(readFileSync2(path, "utf8")));
  } catch (error) {
    throw Error(`${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}, isFile = (path) => {
  try {
    return statSync(path).isFile();
  } catch {
    return !1;
  }
}, fail = (message) => (process.stderr.write(`${message}
${USAGE}
`), 1), columnsWhenPiped = () => Number(process.env.COLUMNS) || DEFAULT_COLUMNS, drawing = (state, columns, id) => id === void 0 ? drawOnce(state, columns) : drawLargeOnce(state, id, columns), runBridge = () => {
  let path = privateSocketPath(), { closed, end } = bridge(path, process.stdin, process.stdout);
  for (let signal of ["SIGTERM", "SIGHUP", "SIGINT"])
    process.on(signal, end);
  closed.then(() => process.exit(0), (error) => {
    process.stderr.write(`${path}: ${error instanceof Error ? error.message : String(error)}
`), process.exit(1);
  });
}, runLive = (path, id) => {
  if (!process.stdout.isTTY) {
    let columns = columnsWhenPiped();
    follow(path, (state) => process.stdout.write(`${render_to_string_default(drawing(state, columns, id), { columns })}
`), () => process.exit(0));
    return;
  }
  let send = () => {
    return;
  }, app = render_default($createElement(Live, { feed: (draw) => {
    send = follow(path, draw, () => app.unmount());
  }, act: (action) => send(action), ...id === void 0 ? {} : { view: (props) => $createElement(LargeView, { ...props, id }) } }), { alternateScreen: !0 });
  app.waitUntilExit().finally(() => process.exit(0));
}, main = (args) => {
  let [first, id] = args;
  if (first === void 0 || first === "--help")
    return process.stderr.write(`${USAGE}
`), first === void 0 ? 2 : 0;
  if (first === "--bridge")
    return runBridge(), null;
  if (!isFile(first))
    return runLive(first, id), null;
  let state;
  try {
    state = readState(first);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
  if (!process.stdout.isTTY) {
    let columns = columnsWhenPiped();
    return process.stdout.write(`${render_to_string_default(drawing(state, columns, id), { columns })}
`), 0;
  }
  let shown = id === void 0 ? $createElement(App2, { state, act: () => {
    return;
  } }) : $createElement(LargeView, { state, id, act: () => {
    return;
  } });
  return render_default(shown, { alternateScreen: !0 }), null;
}, code = main(process.argv.slice(2));
if (code !== null)
  process.exitCode = code;
