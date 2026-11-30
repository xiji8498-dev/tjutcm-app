/*!
 * vue-i<已隐藏>已隐藏>8n v8.<已隐藏>已隐藏><已隐藏>已隐藏>.<已隐藏>已隐藏> 
 * (c) <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏> kazuya kawaguchi
 * Released under the MIT License.
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
  typeof define === 'function' && define.amd ? define(factory) :
  (global.VueI<已隐藏>8n = factory());
}(this, (function () { 'use strict';

  /*  */

  /**
   * constants
   */

  var numberFormatKeys = [
    'style',
    'currency',
    'currencyDisplay',
    'useGrouping',
    'minimumIntegerDigits',
    'minimumFractionDigits',
    'maximumFractionDigits',
    'minimumSignificantDigits',
    'maximumSignificantDigits',
    'localeMatcher',
    'formatMatcher',
    'unit'
  ];

  /**
   * utilities
   */

  function warn (msg, err) {
    if (typeof console !== 'undefined') {
      console.warn("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + msg);
      /* istanbul ignore if */
      if (err) {
        console.warn(err.stack);
      }
    }
  }

  function error (msg, err) {
    if (typeof console !== 'undefined') {
      console.error("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + msg);
      /* istanbul ignore if */
      if (err) {
        console.error(err.stack);
      }
    }
  }

  var isArray = Array.isArray;

  function isObject (obj) {
    return obj !== null && typeof obj === 'object'
  }

  function isBoolean (val) {
    return typeof val === "<已隐藏>已隐藏>"
  }

  function isString (val) {
    return typeof val === 'string'
  }

  var toString = Object.prototype.toString;
  var OBJECT_STRING = "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}";
  function isPlainObject (obj) {
    return toString.call(obj) === OBJECT_STRING
  }

  function isNull (val) {
    return val === null || val === undefined
  }

  function isFunction (val) {
    return typeof val === 'function'
  }

  function parseArgs () {
    var args = [], len = arguments.length;
    while ( len-- ) args[ len ] = arguments[ len ];

    var locale = null;
    var params = null;
    if (args.length === <已隐藏>) {
      if (isObject(args[<已隐藏>]) || isArray(args[<已隐藏>])) {
        params = args[<已隐藏>];
      } else if (typeof args[<已隐藏>] === 'string') {
        locale = args[<已隐藏>];
      }
    } else if (args.length === <已隐藏>) {
      if (typeof args[<已隐藏>] === 'string') {
        locale = args[<已隐藏>];
      }
      /* istanbul ignore if */
      if (isObject(args[<已隐藏>]) || isArray(args[<已隐藏>])) {
        params = args[<已隐藏>];
      }
    }

    return { locale: locale, params: params }
  }

  function looseClone (obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function remove (arr, item) {
    if (arr.length) {
      var index = arr.indexOf(item);
      if (index > -<已隐藏>) {
        return arr.splice(index, <已隐藏>)
      }
    }
  }

  function includes (arr, item) {
    return !!~arr.indexOf(item)
  }

  var hasOwnProperty = Object.prototype.hasOwnProperty;
  function hasOwn (obj, key) {
    return hasOwnProperty.call(obj, key)
  }

  function merge (target) {
    var arguments$<已隐藏> = arguments;

    var output = Object(target);
    for (var i = <已隐藏>; i <已隐藏> arguments.length; i++) {
      var source = arguments$<已隐藏>[i];
      if (source !== undefined && source !== null) {
        var key = (void <已隐藏>);
        for (key in source) {
          if (hasOwn(source, key)) {
            if (isObject(source[key])) {
              output[key] = merge(output[key], source[key]);
            } else {
              output[key] = source[key];
            }
          }
        }
      }
    }
    return output
  }

  function looseEqual (a, b) {
    if (a === b) { return true }
    var isObjectA = isObject(a);
    var isObjectB = isObject(b);
    if (isObjectA && isObjectB) {
      try {
        var isArrayA = isArray(a);
        var isArrayB = isArray(b);
        if (isArrayA && isArrayB) {
          return a.length === b.length && a.every(function (e, i) {
            return looseEqual(e, b[i])
          })
        } else if (!isArrayA && !isArrayB) {
          var keysA = Object.keys(a);
          var keysB = Object.keys(b);
          return keysA.length === keysB.length && keysA.every(function (key) {
            return looseEqual(a[key], b[key])
          })
        } else {
          /* istanbul ignore next */
          return false
        }
      } catch (e) {
        /* istanbul ignore next */
        return false
      }
    } else if (!isObjectA && !isObjectB) {
      return String(a) === String(b)
    } else {
      return false
    }
  }

  /*  */

  function extend (Vue) {
    if (!Vue.prototype.hasOwnProperty("$i<已隐藏>已隐藏>8n")) {
      // $FlowFixMe
      Object.defineProperty(Vue.prototype, "$i<已隐藏>已隐藏>8n", {
        get: function get () { return this._i<已隐藏>8n }
      });
    }

    Vue.prototype.$t = function (key) {
      var values = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) values[ len ] = arguments[ len + <已隐藏> ];

      var i<已隐藏>8n = this.$i<已隐藏>8n;
      return i<已隐藏>8n._t.apply(i<已隐藏>8n, [ key, i<已隐藏>8n.locale, i<已隐藏>8n._getMessages(), this ].concat( values ))
    };

    Vue.prototype.$tc = function (key, choice) {
      var values = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) values[ len ] = arguments[ len + <已隐藏> ];

      var i<已隐藏>8n = this.$i<已隐藏>8n;
      return i<已隐藏>8n._tc.apply(i<已隐藏>8n, [ key, i<已隐藏>8n.locale, i<已隐藏>8n._getMessages(), this, choice ].concat( values ))
    };

    Vue.prototype.$te = function (key, locale) {
      var i<已隐藏>8n = this.$i<已隐藏>8n;
      return i<已隐藏>8n._te(key, i<已隐藏>8n.locale, i<已隐藏>8n._getMessages(), locale)
    };

    Vue.prototype.$d = function (value) {
      var ref;

      var args = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) args[ len ] = arguments[ len + <已隐藏> ];
      return (ref = this.$i<已隐藏>8n).d.apply(ref, [ value ].concat( args ))
    };

    Vue.prototype.$n = function (value) {
      var ref;

      var args = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) args[ len ] = arguments[ len + <已隐藏> ];
      return (ref = this.$i<已隐藏>8n).n.apply(ref, [ value ].concat( args ))
    };
  }

  /*  */

  var mixin = {
    beforeCreate: function beforeCreate () {
      var options = this.$options;
      options.i<已隐藏>8n = options.i<已隐藏>8n || (options.__i<已隐藏>8n ? {} : null);

      if (options.i<已隐藏>8n) {
        if (options.i<已隐藏>8n instanceof VueI<已隐藏>8n) {
          // init locale messages via custom blocks
          if (options.__i<已隐藏>8n) {
            try {
              var localeMessages = options.i<已隐藏>8n && options.i<已隐藏>8n.messages ? options.i<已隐藏>8n.messages : {};
              options.__i<已隐藏>8n.forEach(function (resource) {
                localeMessages = merge(localeMessages, JSON.parse(resource));
              });
              Object.keys(localeMessages).forEach(function (locale) {
                options.i<已隐藏>8n.mergeLocaleMessage(locale, localeMessages[locale]);
              });
            } catch (e) {
              {
                error("Cannot parse locale messages via custom blocks.", e);
              }
            }
          }
          this._i<已隐藏>8n = options.i<已隐藏>8n;
          this._i<已隐藏>8nWatcher = this._i<已隐藏>8n.watchI<已隐藏>8nData();
        } else if (isPlainObject(options.i<已隐藏>8n)) {
          var rootI<已隐藏>8n = this.$root && this.$root.$i<已隐藏>8n && this.$root.$i<已隐藏>8n instanceof VueI<已隐藏>8n
            ? this.$root.$i<已隐藏>8n
            : null;
          // component local i<已隐藏>已隐藏>8n
          if (rootI<已隐藏>8n) {
            options.i<已隐藏>8n.root = this.$root;
            options.i<已隐藏>8n.formatter = rootI<已隐藏>8n.formatter;
            options.i<已隐藏>8n.fallbackLocale = rootI<已隐藏>8n.fallbackLocale;
            options.i<已隐藏>8n.formatFallbackMessages = rootI<已隐藏>8n.formatFallbackMessages;
            options.i<已隐藏>8n.silentTranslationWarn = rootI<已隐藏>8n.silentTranslationWarn;
            options.i<已隐藏>8n.silentFallbackWarn = rootI<已隐藏>8n.silentFallbackWarn;
            options.i<已隐藏>8n.pluralizationRules = rootI<已隐藏>8n.pluralizationRules;
            options.i<已隐藏>8n.preserveDirectiveContent = rootI<已隐藏>8n.preserveDirectiveContent;
          }

          // init locale messages via custom blocks
          if (options.__i<已隐藏>8n) {
            try {
              var localeMessages$<已隐藏> = options.i<已隐藏>8n && options.i<已隐藏>8n.messages ? options.i<已隐藏>8n.messages : {};
              options.__i<已隐藏>8n.forEach(function (resource) {
                localeMessages$<已隐藏> = merge(localeMessages$<已隐藏>, JSON.parse(resource));
              });
              options.i<已隐藏>8n.messages = localeMessages$<已隐藏>;
            } catch (e) {
              {
                warn("Cannot parse locale messages via custom blocks.", e);
              }
            }
          }

          var ref = options.i<已隐藏>8n;
          var sharedMessages = ref.sharedMessages;
          if (sharedMessages && isPlainObject(sharedMessages)) {
            options.i<已隐藏>8n.messages = merge(options.i<已隐藏>8n.messages, sharedMessages);
          }

          this._i<已隐藏>8n = new VueI<已隐藏>8n(options.i<已隐藏>8n);
          this._i<已隐藏>8nWatcher = this._i<已隐藏>8n.watchI<已隐藏>8nData();

          if (options.i<已隐藏>8n.sync === undefined || !!options.i<已隐藏>8n.sync) {
            this._localeWatcher = this.$i<已隐藏>8n.watchLocale();
          }

          if (rootI<已隐藏>8n) {
            rootI<已隐藏>8n.onComponentInstanceCreated(this._i<已隐藏>8n);
          }
        } else {
          {
            warn("Cannot be interpreted 'i<已隐藏>已隐藏>8n' option.");
          }
        }
      } else if (this.$root && this.$root.$i<已隐藏>8n && this.$root.$i<已隐藏>8n instanceof VueI<已隐藏>8n) {
        // root i<已隐藏>已隐藏>8n
        this._i<已隐藏>8n = this.$root.$i<已隐藏>8n;
      } else if (options.parent && options.parent.$i<已隐藏>8n && options.parent.$i<已隐藏>8n instanceof VueI<已隐藏>8n) {
        // parent i<已隐藏>已隐藏>8n
        this._i<已隐藏>8n = options.parent.$i<已隐藏>8n;
      }
    },

    beforeMount: function beforeMount () {
      var options = this.$options;
      options.i<已隐藏>8n = options.i<已隐藏>8n || (options.__i<已隐藏>8n ? {} : null);

      if (options.i<已隐藏>8n) {
        if (options.i<已隐藏>8n instanceof VueI<已隐藏>8n) {
          // init locale messages via custom blocks
          this._i<已隐藏>8n.subscribeDataChanging(this);
          this._subscribing = true;
        } else if (isPlainObject(options.i<已隐藏>8n)) {
          this._i<已隐藏>8n.subscribeDataChanging(this);
          this._subscribing = true;
        } else {
          {
            warn("Cannot be interpreted 'i<已隐藏>已隐藏>8n' option.");
          }
        }
      } else if (this.$root && this.$root.$i<已隐藏>8n && this.$root.$i<已隐藏>8n instanceof VueI<已隐藏>8n) {
        this._i<已隐藏>8n.subscribeDataChanging(this);
        this._subscribing = true;
      } else if (options.parent && options.parent.$i<已隐藏>8n && options.parent.$i<已隐藏>8n instanceof VueI<已隐藏>8n) {
        this._i<已隐藏>8n.subscribeDataChanging(this);
        this._subscribing = true;
      }
    },

    beforeDestroy: function beforeDestroy () {
      if (!this._i<已隐藏>8n) { return }

      var self = this;
      this.$nextTick(function () {
        if (self._subscribing) {
          self._i<已隐藏>8n.unsubscribeDataChanging(self);
          delete self._subscribing;
        }

        if (self._i<已隐藏>8nWatcher) {
          self._i<已隐藏>8nWatcher();
          self._i<已隐藏>8n.destroyVM();
          delete self._i<已隐藏>8nWatcher;
        }

        if (self._localeWatcher) {
          self._localeWatcher();
          delete self._localeWatcher;
        }
      });
    }
  };

  /*  */

  var interpolationComponent = {
    name: "i<已隐藏>已隐藏>8n",
    functional: true,
    props: {
      tag: {
        type: [String, Boolean, Object],
        default: 'span'
      },
      path: {
        type: String,
        required: true
      },
      locale: {
        type: String
      },
      places: {
        type: [Array, Object]
      }
    },
    render: function render (h, ref) {
      var data = ref.data;
      var parent = ref.parent;
      var props = ref.props;
      var slots = ref.slots;

      var $i<已隐藏>8n = parent.$i<已隐藏>8n;
      if (!$i<已隐藏>8n) {
        {
          warn("Cannot find VueI<已隐藏>已隐藏>8n instance!");
        }
        return
      }

      var path = props.path;
      var locale = props.locale;
      var places = props.places;
      var params = slots();
      var children = $i<已隐藏>8n.i(
        path,
        locale,
        onlyHasDefaultPlace(params) || places
          ? useLegacyPlaces(params.default, places)
          : params
      );

      var tag = (!!props.tag && props.tag !== true) || props.tag === false ? props.tag : 'span';
      return tag ? h(tag, data, children) : children
    }
  };

  function onlyHasDefaultPlace (params) {
    var prop;
    for (prop in params) {
      if (prop !== 'default') { return false }
    }
    return Boolean(prop)
  }

  function useLegacyPlaces (children, places) {
    var params = places ? createParamsFromPlaces(places) : {};

    if (!children) { return params }

    // Filter empty text nodes
    children = children.filter(function (child) {
      return child.tag || child.text.trim() !== ''
    });

    var everyPlace = children.every(vnodeHasPlaceAttribute);
    if (everyPlace) {
      warn('`place` attribute is deprecated in next major version. Please switch to Vue slots.');
    }

    return children.reduce(
      everyPlace ? assignChildPlace : assignChildIndex,
      params
    )
  }

  function createParamsFromPlaces (places) {
    {
      warn('`places` prop is deprecated in next major version. Please switch to Vue slots.');
    }

    return Array.isArray(places)
      ? places.reduce(assignChildIndex, {})
      : Object.assign({}, places)
  }

  function assignChildPlace (params, child) {
    if (child.data && child.data.attrs && child.data.attrs.place) {
      params[child.data.attrs.place] = child;
    }
    return params
  }

  function assignChildIndex (params, child, index) {
    params[index] = child;
    return params
  }

  function vnodeHasPlaceAttribute (vnode) {
    return Boolean(vnode.data && vnode.data.attrs && vnode.data.attrs.place)
  }

  /*  */

  var numberComponent = {
    name: "i<已隐藏>已隐藏>8n-n",
    functional: true,
    props: {
      tag: {
        type: [String, Boolean, Object],
        default: 'span'
      },
      value: {
        type: Number,
        required: true
      },
      format: {
        type: [String, Object]
      },
      locale: {
        type: String
      }
    },
    render: function render (h, ref) {
      var props = ref.props;
      var parent = ref.parent;
      var data = ref.data;

      var i<已隐藏>8n = parent.$i<已隐藏>8n;

      if (!i<已隐藏>8n) {
        {
          warn("Cannot find VueI<已隐藏>已隐藏>8n instance!");
        }
        return null
      }

      var key = null;
      var options = null;

      if (isString(props.format)) {
        key = props.format;
      } else if (isObject(props.format)) {
        if (props.format.key) {
          key = props.format.key;
        }

        // Filter out number format options only
        options = Object.keys(props.format).reduce(function (acc, prop) {
          var obj;

          if (includes(numberFormatKeys, prop)) {
            return Object.assign({}, acc, ( obj = {}, obj[prop] = props.format[prop], obj ))
          }
          return acc
        }, null);
      }

      var locale = props.locale || i<已隐藏>8n.locale;
      var parts = i<已隐藏>8n._ntp(props.value, locale, key, options);

      var values = parts.map(function (part, index) {
        var obj;

        var slot = data.scopedSlots && data.scopedSlots[part.type];
        return slot ? slot(( obj = {}, obj[part.type] = part.value, obj.index = index, obj.parts = parts, obj )) : part.value
      });

      var tag = (!!props.tag && props.tag !== true) || props.tag === false ? props.tag : 'span';
      return tag
        ? h(tag, {
          attrs: data.attrs,
          'class': data['class'],
          staticClass: data.staticClass
        }, values)
        : values
    }
  };

  /*  */

  function bind (el, binding, vnode) {
    if (!assert(el, vnode)) { return }

    t(el, binding, vnode);
  }

  function update (el, binding, vnode, oldVNode) {
    if (!assert(el, vnode)) { return }

    var i<已隐藏>8n = vnode.context.$i<已隐藏>8n;
    if (localeEqual(el, vnode) &&
      (looseEqual(binding.value, binding.oldValue) &&
       looseEqual(el._localeMessage, i<已隐藏>8n.getLocaleMessage(i<已隐藏>8n.locale)))) { return }

    t(el, binding, vnode);
  }

  function unbind (el, binding, vnode, oldVNode) {
    var vm = vnode.context;
    if (!vm) {
      warn('Vue instance does not exists in VNode context');
      return
    }

    var i<已隐藏>8n = vnode.context.$i<已隐藏>8n || {};
    if (!binding.modifiers.preserve && !i<已隐藏>8n.preserveDirectiveContent) {
      el.textContent = '';
    }
    el._vt = undefined;
    delete el['_vt'];
    el._locale = undefined;
    delete el['_locale'];
    el._localeMessage = undefined;
    delete el['_localeMessage'];
  }

  function assert (el, vnode) {
    var vm = vnode.context;
    if (!vm) {
      warn('Vue instance does not exists in VNode context');
      return false
    }

    if (!vm.$i<已隐藏>8n) {
      warn("VueI<已隐藏>已隐藏>8n instance does not exists in Vue instance");
      return false
    }

    return true
  }

  function localeEqual (el, vnode) {
    var vm = vnode.context;
    return el._locale === vm.$i<已隐藏>8n.locale
  }

  function t (el, binding, vnode) {
    var ref$<已隐藏>, ref$<已隐藏>;

    var value = binding.value;

    var ref = parseValue(value);
    var path = ref.path;
    var locale = ref.locale;
    var args = ref.args;
    var choice = ref.choice;
    if (!path && !locale && !args) {
      warn('value type not supported');
      return
    }

    if (!path) {
      warn('`path` is required in v-t directive');
      return
    }

    var vm = vnode.context;
    if (choice != null) {
      el._vt = el.textContent = (ref$<已隐藏> = vm.$i<已隐藏>8n).tc.apply(ref$<已隐藏>, [ path, choice ].concat( makeParams(locale, args) ));
    } else {
      el._vt = el.textContent = (ref$<已隐藏> = vm.$i<已隐藏>8n).t.apply(ref$<已隐藏>, [ path ].concat( makeParams(locale, args) ));
    }
    el._locale = vm.$i<已隐藏>8n.locale;
    el._localeMessage = vm.$i<已隐藏>8n.getLocaleMessage(vm.$i<已隐藏>8n.locale);
  }

  function parseValue (value) {
    var path;
    var locale;
    var args;
    var choice;

    if (isString(value)) {
      path = value;
    } else if (isPlainObject(value)) {
      path = value.path;
      locale = value.locale;
      args = value.args;
      choice = value.choice;
    }

    return { path: path, locale: locale, args: args, choice: choice }
  }

  function makeParams (locale, args) {
    var params = [];

    locale && params.push(locale);
    if (args && (Array.isArray(args) || isPlainObject(args))) {
      params.push(args);
    }

    return params
  }

  var Vue;

  function install (_Vue) {
    /* istanbul ignore if */
    if (install.installed && _Vue === Vue) {
      warn('already installed.');
      return
    }
    install.installed = true;

    Vue = _Vue;

    var version = (Vue.version && Number(Vue.version.split('.')[<已隐藏>])) || -<已隐藏>;
    /* istanbul ignore if */
    if (version <已隐藏> <已隐藏>) {
      warn(("vue-i<已隐藏>已隐藏>8n (" + (install.version) + ") need to use Vue <已隐藏>已隐藏>.<已隐藏>已隐藏> or later (Vue: " + (Vue.version) + ")."));
      return
    }

    extend(Vue);
    Vue.mixin(mixin);
    Vue.directive('t', { bind: bind, update: update, unbind: unbind });
    Vue.component(interpolationComponent.name, interpolationComponent);
    Vue.component(numberComponent.name, numberComponent);

    // use simple mergeStrategies to prevent i<已隐藏>已隐藏>8n instance lose '__proto__'
    var strats = Vue.config.optionMergeStrategies;
    strats.i<已隐藏>8n = function (parentVal, childVal) {
      return childVal === undefined
        ? parentVal
        : childVal
    };
  }

  /*  */

  var BaseFormatter = function BaseFormatter () {
    this._caches = Object.create(null);
  };

  BaseFormatter.prototype.interpolate = function interpolate (message, values) {
    if (!values) {
      return [message]
    }
    var tokens = this._caches[message];
    if (!tokens) {
      tokens = parse(message);
      this._caches[message] = tokens;
    }
    return compile(tokens, values)
  };



  var RE_TOKEN_LIST_VALUE = "<已隐藏>已隐藏>";
  var RE_TOKEN_NAMED_VALUE = "<已隐藏>已隐藏>";

  function parse (format) {
    var tokens = "<已隐藏>已隐藏>";
    var position = <已隐藏>;

    var text = '';
    while (position <已隐藏> format.length) {
      var char = format[position++];
      if (char === "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}") {
        if (text) {
          tokens.push({ type: 'text', value: text });
        }

        text = '';
        var sub = '';
        char = format[position++];
        while (char !== undefined && char !== '}') {
          sub += char;
          char = format[position++];
        }
        var isClosed = char === '}';

        var type = RE_TOKEN_LIST_VALUE.test(sub)
          ? 'list'
          : isClosed && RE_TOKEN_NAMED_VALUE.test(sub)
            ? 'named'
            : 'unknown';
        tokens.push({ value: sub, type: type });
      } else if (char === '%') {
        // when found rails i<已隐藏>已隐藏>8n syntax, skip text capture
        if (format[(position)] !== "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}") {
          text += char;
        }
      } else {
        text += char;
      }
    }

    text && tokens.push({ type: 'text', value: text });

    return tokens
  }

  function compile (tokens, values) {
    var compiled = [];
    var index = <已隐藏>;

    var mode = Array.isArray(values)
      ? 'list'
      : isObject(values)
        ? 'named'
        : 'unknown';
    if (mode === 'unknown') { return compiled }

    while (index <已隐藏> tokens.length) {
      var token = tokens[index];
      switch (token.type) {
        case 'text':
          compiled.push(token.value);
          break;
        case 'list':
          compiled.push(values[parseInt(token.value, <已隐藏><已隐藏>)]);
          break;
        case 'named':
          if (mode === 'named') {
            compiled.push((values)[token.value]);
          } else {
            {
              warn(("Type of token '" + (token.type) + "' and format of value '" + mode + "' don't match!"));
            }
          }
          break;
        case 'unknown':
          {
            warn("Detect 'unknown' type of token!");
          }
          break
      }
      index++;
    }

    return compiled
  }

  /*  */

  /**
   *  Path parser
   *  - Inspired:
   *    Vue.js Path parser
   */

  // actions
  var APPEND = <已隐藏>;
  var PUSH = <已隐藏>;
  var INC_SUB_<已隐藏>TH_DEPTH = <已隐藏>;
  var PUSH_SUB_<已隐藏>TH = <已隐藏>;

  // states
  var BEFORE_<已隐藏>TH = <已隐藏>;
  var IN_<已隐藏>TH = <已隐藏>;
  var BEFORE_IDENT = <已隐藏>;
  var IN_IDENT = <已隐藏>;
  var IN_SUB_<已隐藏>TH = 4;
  var IN_SINGLE_QUOTE = 5;
  var IN_DOUBLE_QUOTE = 6;
  var AFTER_<已隐藏>TH = 7;
  var ERROR = 8;

  var pathStateMachine = [];

  pathStateMachine[BEFORE_<已隐藏>TH] = {
    'ws': [BEFORE_<已隐藏>TH],
    'ident': [IN_IDENT, APPEND],
    '[': [IN_SUB_<已隐藏>TH],
    'eof': [AFTER_<已隐藏>TH]
  };

  pathStateMachine[IN_<已隐藏>TH] = {
    'ws': [IN_<已隐藏>TH],
    '.': [BEFORE_IDENT],
    '[': [IN_SUB_<已隐藏>TH],
    'eof': [AFTER_<已隐藏>TH]
  };

  pathStateMachine[BEFORE_IDENT] = {
    'ws': [BEFORE_IDENT],
    'ident': [IN_IDENT, APPEND],
    '<已隐藏>': [IN_IDENT, APPEND],
    'number': [IN_IDENT, APPEND]
  };

  pathStateMachine[IN_IDENT] = {
    'ident': [IN_IDENT, APPEND],
    '<已隐藏>': [IN_IDENT, APPEND],
    'number': [IN_IDENT, APPEND],
    'ws': [IN_<已隐藏>TH, PUSH],
    '.': [BEFORE_IDENT, PUSH],
    '[': [IN_SUB_<已隐藏>TH, PUSH],
    'eof': [AFTER_<已隐藏>TH, PUSH]
  };

  pathStateMachine[IN_SUB_<已隐藏>TH] = {
    "'": [IN_SINGLE_QUOTE, APPEND],
    '"': [IN_DOUBLE_QUOTE, APPEND],
    '[': [IN_SUB_<已隐藏>TH, INC_SUB_<已隐藏>TH_DEPTH],
    ']': [IN_<已隐藏>TH, PUSH_SUB_<已隐藏>TH],
    'eof': ERROR,
    'else': [IN_SUB_<已隐藏>TH, APPEND]
  };

  pathStateMachine[IN_SINGLE_QUOTE] = {
    "'": [IN_SUB_<已隐藏>TH, APPEND],
    'eof': ERROR,
    'else': [IN_SINGLE_QUOTE, APPEND]
  };

  pathStateMachine[IN_DOUBLE_QUOTE] = {
    '"': [IN_SUB_<已隐藏>TH, APPEND],
    'eof': ERROR,
    'else': [IN_DOUBLE_QUOTE, APPEND]
  };

  /**
   * Check if an expression is a literal value.
   */

  var literalValueRE = /^\s?(?:true|false|-?[\d.]+|'[^']*'|"[^"]*")\s?$/;
  function isLiteral (exp) {
    return literalValueRE.test(exp)
  }

  /**
   * Strip quotes from a string
   */

  function stripQuotes (str) {
    var a = str.charCodeAt(<已隐藏>);
    var b = str.charCodeAt(str.length - <已隐藏>);
    return a === b && (a === <已隐藏>x<已隐藏><已隐藏> || a === <已隐藏>x<已隐藏>7)
      ? str.slice(<已隐藏>, -<已隐藏>)
      : str
  }

  /**
   * Determine the type of a character in a keypath.
   */

  function getPathCharType (ch) {
    if (ch === undefined || ch === null) { return 'eof' }

    var code = ch.charCodeAt(<已隐藏>);

    switch (code) {
      case <已隐藏>x5B: //{"omitted":"JSON 无法安全解析，原文未保存","value":"<已隐藏>已隐藏>"}
      case <已隐藏>x5D: // ]
      case <已隐藏>x<已隐藏>E: // .
      case <已隐藏>x<已隐藏><已隐藏>: // "
      case <已隐藏>x<已隐藏>7: // '
        return ch;

      case <已隐藏>x5F: // _
      case <已隐藏>x<已隐藏>4: // $
      case <已隐藏>x<已隐藏>D: // -
        return 'ident';

      case <已隐藏>x<已隐藏>9: // Tab
      case <已隐藏>x<已隐藏>A: // Newline
      case <已隐藏>x<已隐藏>D: // Return
      case <已隐藏>xA<已隐藏>:  // No-break space
      case <已隐藏>xFEFF:  // Byte Order Mark
      case <已隐藏>x<已隐藏><已隐藏><已隐藏>8:  // Line Separator
      case <已隐藏>x<已隐藏><已隐藏><已隐藏>9:  // Paragraph Separator
        return 'ws'
    }

    return 'ident'
  }

  /**
   * Format a subPath, return its plain form if it is
   * a literal string or number. Otherwise prepend the
   * dynamic indicator (*).
   */

  function formatSubPath (path) {
    var trimmed = path.trim();
    // invalid leading <已隐藏>已隐藏>
    if (path.charAt(<已隐藏>) === "<已隐藏>已隐藏>" && isNaN(path)) { return false }

    return isLiteral(trimmed) ? stripQuotes(trimmed) : '*' + trimmed
  }

  /**
   * Parse a string path into an array of segments
   */

  function parse$<已隐藏> (path) {
    var keys = [];
    var index = -<已隐藏>;
    var mode = BEFORE_<已隐藏>TH;
    var subPathDepth = <已隐藏>;
    var c;
    var key;
    var newChar;
    var type;
    var transition;
    var action;
    var typeMap;
    var actions = [];

    actions[PUSH] = function () {
      if (key !== undefined) {
        keys.push(key);
        key = undefined;
      }
    };

    actions[APPEND] = function () {
      if (key === undefined) {
        key = newChar;
      } else {
        key += newChar;
      }
    };

    actions[INC_SUB_<已隐藏>TH_DEPTH] = function () {
      actions[APPEND]();
      subPathDepth++;
    };

    actions[PUSH_SUB_<已隐藏>TH] = function () {
      if (subPathDepth > <已隐藏>) {
        subPathDepth--;
        mode = IN_SUB_<已隐藏>TH;
        actions[APPEND]();
      } else {
        subPathDepth = <已隐藏>;
        if (key === undefined) { return false }
        key = formatSubPath(key);
        if (key === false) {
          return false
        } else {
          actions[PUSH]();
        }
      }
    };

    function maybeUnescapeQuote () {
      var nextChar = path[index + <已隐藏>];
      if ((mode === IN_SINGLE_QUOTE && nextChar === "'") ||
        (mode === IN_DOUBLE_QUOTE && nextChar === '"')) {
        index++;
        newChar = '\\' + nextChar;
        actions[APPEND]();
        return true
      }
    }

    while (mode !== null) {
      index++;
      c = path[index];

      if (c === '\\' && maybeUnescapeQuote()) {
        continue
      }

      type = getPathCharType(c);
      typeMap = pathStateMachine[mode];
      transition = typeMap[type] || typeMap['else'] || ERROR;

      if (transition === ERROR) {
        return // parse error
      }

      mode = transition[<已隐藏>];
      action = actions[transition[<已隐藏>]];
      if (action) {
        newChar = transition[<已隐藏>];
        newChar = newChar === undefined
          ? c
          : newChar;
        if (action() === false) {
          return
        }
      }

      if (mode === AFTER_<已隐藏>TH) {
        return keys
      }
    }
  }





  var I<已隐藏>8nPath = function I<已隐藏>8nPath () {
    this._cache = Object.create(null);
  };

  /**
   * External parse that check for a cache hit first
   */
  I<已隐藏>8nPath.prototype.parsePath = function parsePath (path) {
    var hit = this._cache[path];
    if (!hit) {
      hit = parse$<已隐藏>(path);
      if (hit) {
        this._cache[path] = hit;
      }
    }
    return hit || []
  };

  /**
   * Get path value from path string
   */
  I<已隐藏>8nPath.prototype.getPathValue = function getPathValue (obj, path) {
    if (!isObject(obj)) { return null }

    var paths = this.parsePath(path);
    if (paths.length === <已隐藏>) {
      return null
    } else {
      var length = paths.length;
      var last = obj;
      var i = <已隐藏>;
      while (i <已隐藏> length) {
        var value = last[paths[i]];
        if (value === undefined) {
          return null
        }
        last = value;
        i++;
      }

      return last
    }
  };

  /*  */



  var htmlTagMatcher = /<已隐藏>\/?[\w\s="/.':;#-\/]+>/;
  var linkKeyMatcher = /(?:@(?:\.[a-z]+)?:(?:[\w\-_|.]+|\([\w\-_|.]+\)))/g;
  var linkKeyPrefixMatcher = /^@(?:\.([a-z]+))?:/;
  var bracketsMatcher = /[()]/g;
  var defaultModifiers = {
    'upper': function (str) { return str.toLocaleUpperCase(); },
    'lower': function (str) { return str.toLocaleLowerCase(); },
    'capitalize': function (str) { return ("" + (str.charAt(<已隐藏>).toLocaleUpperCase()) + (str.substr(<已隐藏>))); }
  };

  var defaultFormatter = new BaseFormatter();

  var VueI<已隐藏>8n = function VueI<已隐藏>8n (options) {
    var this$<已隐藏> = this;
    if ( options === void <已隐藏> ) options = {};

    // Auto install if it is not done yet and `window` has `Vue`.
    // To allow users to avoid auto-installation in some cases,
    // this code should be placed here. See #<已隐藏>已隐藏>9<已隐藏>已隐藏>
    /* istanbul ignore if */
    if (!Vue && typeof window !== 'undefined' && window.Vue) {
      install(window.Vue);
    }

    var locale = options.locale || 'en-US';
    // 已适配页面仍优先读取 es_ES；仅在西语缺少键或页面尚未接入西语消息包时回退中文。
    // 显式设置 fallbackLocale 的页面及所有其他语言维持原行为。
    var defaultFallbackLocale = locale === 'es_ES' ? 'zh_CN' : 'en-US';
    var fallbackLocale = options.fallbackLocale === false
      ? false
      : options.fallbackLocale || defaultFallbackLocale;
    var messages = options.messages || {};
    var dateTimeFormats = options.dateTimeFormats || {};
    var numberFormats = options.numberFormats || {};

    this._vm = null;
    this._formatter = options.formatter || defaultFormatter;
    this._modifiers = options.modifiers || {};
    this._missing = options.missing || null;
    this._root = options.root || null;
    this._sync = options.sync === undefined ? true : !!options.sync;
    this._fallbackRoot = options.fallbackRoot === undefined
      ? true
      : !!options.fallbackRoot;
    this._formatFallbackMessages = options.formatFallbackMessages === undefined
      ? false
      : !!options.formatFallbackMessages;
    this._silentTranslationWarn = options.silentTranslationWarn === undefined
      ? false
      : options.silentTranslationWarn;
    this._silentFallbackWarn = options.silentFallbackWarn === undefined
      ? false
      : !!options.silentFallbackWarn;
    this._dateTimeFormatters = {};
    this._numberFormatters = {};
    this._path = new I<已隐藏>8nPath();
    this._dataListeners = [];
    this._componentInstanceCreatedListener = options.componentInstanceCreatedListener || null;
    this._preserveDirectiveContent = options.preserveDirectiveContent === undefined
      ? false
      : !!options.preserveDirectiveContent;
    this.pluralizationRules = options.pluralizationRules || {};
    this._warnHtmlInMessage = options.warnHtmlInMessage || 'off';
    this._postTranslation = options.postTranslation || null;

    /**
     * @param choice {number} a choice index given by the input to $tc: `$tc('path.to.rule', choiceIndex)`
     * @param choicesLength {number} an overall amount of available choices
     * @returns a final choice index
    */
    this.getChoiceIndex = function (choice, choicesLength) {
      var thisPrototype = Object.getPrototypeOf(this$<已隐藏>);
      if (thisPrototype && thisPrototype.getChoiceIndex) {
        var prototypeGetChoiceIndex = (thisPrototype.getChoiceIndex);
        return (prototypeGetChoiceIndex).call(this$<已隐藏>, choice, choicesLength)
      }

      // Default (old) getChoiceIndex implementation - english-compatible
      var defaultImpl = function (_choice, _choicesLength) {
        _choice = Math.abs(_choice);

        if (_choicesLength === <已隐藏>) {
          return _choice
            ? _choice > <已隐藏>
              ? <已隐藏>
              : <已隐藏>
            : <已隐藏>
        }

        return _choice ? Math.min(_choice, <已隐藏>) : <已隐藏>
      };

      if (this$<已隐藏>.locale in this$<已隐藏>.pluralizationRules) {
        return this$<已隐藏>.pluralizationRules[this$<已隐藏>.locale].apply(this$<已隐藏>, [choice, choicesLength])
      } else {
        return defaultImpl(choice, choicesLength)
      }
    };


    this._exist = function (message, key) {
      if (!message || !key) { return false }
      if (!isNull(this$<已隐藏>._path.getPathValue(message, key))) { return true }
      // fallback for flat key
      if (message[key]) { return true }
      return false
    };

    if (this._warnHtmlInMessage === 'warn' || this._warnHtmlInMessage === 'error') {
      Object.keys(messages).forEach(function (locale) {
        this$<已隐藏>._checkLocaleMessage(locale, this$<已隐藏>._warnHtmlInMessage, messages[locale]);
      });
    }

    this._initVM({
      locale: locale,
      fallbackLocale: fallbackLocale,
      messages: messages,
      dateTimeFormats: dateTimeFormats,
      numberFormats: numberFormats
    });
  };

  var prototypeAccessors = { vm: { configurable: true },messages: { configurable: true },dateTimeFormats: { configurable: true },numberFormats: { configurable: true },availableLocales: { configurable: true },locale: { configurable: true },fallbackLocale: { configurable: true },formatFallbackMessages: { configurable: true },missing: { configurable: true },formatter: { configurable: true },silentTranslationWarn: { configurable: true },silentFallbackWarn: { configurable: true },preserveDirectiveContent: { configurable: true },warnHtmlInMessage: { configurable: true },postTranslation: { configurable: true } };

  VueI<已隐藏>8n.prototype._checkLocaleMessage = function _checkLocaleMessage (locale, level, message) {
    var paths = [];

    var fn = function (level, locale, message, paths) {
      if (isPlainObject(message)) {
        Object.keys(message).forEach(function (key) {
          var val = message[key];
          if (isPlainObject(val)) {
            paths.push(key);
            paths.push('.');
            fn(level, locale, val, paths);
            paths.pop();
            paths.pop();
          } else {
            paths.push(key);
            fn(level, locale, val, paths);
            paths.pop();
          }
        });
      } else if (isArray(message)) {
        message.forEach(function (item, index) {
          if (isPlainObject(item)) {
            paths.push(("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + index + "]"));
            paths.push('.');
            fn(level, locale, item, paths);
            paths.pop();
            paths.pop();
          } else {
            paths.push(("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + index + "]"));
            fn(level, locale, item, paths);
            paths.pop();
          }
        });
      } else if (isString(message)) {
        var ret = htmlTagMatcher.test(message);
        if (ret) {
          var msg = "Detected HTML in message '" + message + "' of keypath '" + (paths.join('')) + "' at '" + locale + "'. Consider component interpolation with '<已隐藏>已隐藏>i<已隐藏>已隐藏>8n>' to avoid XSS. See https://bit.ly/<已隐藏>已隐藏>ZqJzkp";
          if (level === 'warn') {
            warn(msg);
          } else if (level === 'error') {
            error(msg);
          }
        }
      }
    };

    fn(level, locale, message, paths);
  };

  VueI<已隐藏>8n.prototype._initVM = function _initVM (data) {
    var silent = Vue.config.silent;
    Vue.config.silent = true;
    this._vm = new Vue({ data: data });
    Vue.config.silent = silent;
  };

  VueI<已隐藏>8n.prototype.destroyVM = function destroyVM () {
    this._vm.$destroy();
  };

  VueI<已隐藏>8n.prototype.subscribeDataChanging = function subscribeDataChanging (vm) {
    this._dataListeners.push(vm);
  };

  VueI<已隐藏>8n.prototype.unsubscribeDataChanging = function unsubscribeDataChanging (vm) {
    remove(this._dataListeners, vm);
  };

  VueI<已隐藏>8n.prototype.watchI<已隐藏>8nData = function watchI<已隐藏>8nData () {
    var self = this;
    return this._vm.$watch('$data', function () {
      var i = self._dataListeners.length;
      while (i--) {
        Vue.nextTick(function () {
          self._dataListeners[i] && self._dataListeners[i].$forceUpdate();
        });
      }
    }, { deep: true })
  };

  VueI<已隐藏>8n.prototype.watchLocale = function watchLocale () {
    /* istanbul ignore if */
    if (!this._sync || !this._root) { return null }
    var target = this._vm;
    return this._root.$i<已隐藏>8n.vm.$watch('locale', function (val) {
      target.$set(target, 'locale', val);
      target.$forceUpdate();
    }, { immediate: true })
  };

  VueI<已隐藏>8n.prototype.onComponentInstanceCreated = function onComponentInstanceCreated (newI<已隐藏>8n) {
    if (this._componentInstanceCreatedListener) {
      this._componentInstanceCreatedListener(newI<已隐藏>8n, this);
    }
  };

  prototypeAccessors.vm.get = function () { return this._vm };

  prototypeAccessors.messages.get = function () { return looseClone(this._getMessages()) };
  prototypeAccessors.dateTimeFormats.get = function () { return looseClone(this._getDateTimeFormats()) };
  prototypeAccessors.numberFormats.get = function () { return looseClone(this._getNumberFormats()) };
  prototypeAccessors.availableLocales.get = function () { return Object.keys(this.messages).sort() };

  prototypeAccessors.locale.get = function () { return this._vm.locale };
  prototypeAccessors.locale.set = function (locale) {
    this._vm.$set(this._vm, 'locale', locale);
  };

  prototypeAccessors.fallbackLocale.get = function () { return this._vm.fallbackLocale };
  prototypeAccessors.fallbackLocale.set = function (locale) {
    this._localeChainCache = {};
    this._vm.$set(this._vm, 'fallbackLocale', locale);
  };

  prototypeAccessors.formatFallbackMessages.get = function () { return this._formatFallbackMessages };
  prototypeAccessors.formatFallbackMessages.set = function (fallback) { this._formatFallbackMessages = fallback; };

  prototypeAccessors.missing.get = function () { return this._missing };
  prototypeAccessors.missing.set = function (handler) { this._missing = handler; };

  prototypeAccessors.formatter.get = function () { return this._formatter };
  prototypeAccessors.formatter.set = function (formatter) { this._formatter = formatter; };

  prototypeAccessors.silentTranslationWarn.get = function () { return this._silentTranslationWarn };
  prototypeAccessors.silentTranslationWarn.set = function (silent) { this._silentTranslationWarn = silent; };

  prototypeAccessors.silentFallbackWarn.get = function () { return this._silentFallbackWarn };
  prototypeAccessors.silentFallbackWarn.set = function (silent) { this._silentFallbackWarn = silent; };

  prototypeAccessors.preserveDirectiveContent.get = function () { return this._preserveDirectiveContent };
  prototypeAccessors.preserveDirectiveContent.set = function (preserve) { this._preserveDirectiveContent = preserve; };

  prototypeAccessors.warnHtmlInMessage.get = function () { return this._warnHtmlInMessage };
  prototypeAccessors.warnHtmlInMessage.set = function (level) {
      var this$<已隐藏> = this;

    var orgLevel = this._warnHtmlInMessage;
    this._warnHtmlInMessage = level;
    if (orgLevel !== level && (level === 'warn' || level === 'error')) {
      var messages = this._getMessages();
      Object.keys(messages).forEach(function (locale) {
        this$<已隐藏>._checkLocaleMessage(locale, this$<已隐藏>._warnHtmlInMessage, messages[locale]);
      });
    }
  };

  prototypeAccessors.postTranslation.get = function () { return this._postTranslation };
  prototypeAccessors.postTranslation.set = function (handler) { this._postTranslation = handler; };

  VueI<已隐藏>8n.prototype._getMessages = function _getMessages () { return this._vm.messages };
  VueI<已隐藏>8n.prototype._getDateTimeFormats = function _getDateTimeFormats () { return this._vm.dateTimeFormats };
  VueI<已隐藏>8n.prototype._getNumberFormats = function _getNumberFormats () { return this._vm.numberFormats };

  VueI<已隐藏>8n.prototype._warnDefault = function _warnDefault (locale, key, result, vm, values, interpolateMode) {
    if (!isNull(result)) { return result }
    if (this._missing) {
      var missingRet = this._missing.apply(null, [locale, key, vm, values]);
      if (isString(missingRet)) {
        return missingRet
      }
    } else {
      if (!this._isSilentTranslationWarn(key)) {
        warn(
          "Cannot translate the value of keypath '" + key + "'. " +
          'Use the value of keypath as default.'
        );
      }
    }

    if (this._formatFallbackMessages) {
      var parsedArgs = parseArgs.apply(void <已隐藏>, values);
      return this._render(key, interpolateMode, parsedArgs.params, key)
    } else {
      return key
    }
  };

  VueI<已隐藏>8n.prototype._isFallbackRoot = function _isFallbackRoot (val) {
    return !val && !isNull(this._root) && this._fallbackRoot
  };

  VueI<已隐藏>8n.prototype._isSilentFallbackWarn = function _isSilentFallbackWarn (key) {
    return this._silentFallbackWarn instanceof RegExp
      ? this._silentFallbackWarn.test(key)
      : this._silentFallbackWarn
  };

  VueI<已隐藏>8n.prototype._isSilentFallback = function _isSilentFallback (locale, key) {
    return this._isSilentFallbackWarn(key) && (this._isFallbackRoot() || locale !== this.fallbackLocale)
  };

  VueI<已隐藏>8n.prototype._isSilentTranslationWarn = function _isSilentTranslationWarn (key) {
    return this._silentTranslationWarn instanceof RegExp
      ? this._silentTranslationWarn.test(key)
      : this._silentTranslationWarn
  };

  VueI<已隐藏>8n.prototype._interpolate = function _interpolate (
    locale,
    message,
    key,
    host,
    interpolateMode,
    values,
    visitedLinkStack
  ) {
    if (!message) { return null }

    var pathRet = this._path.getPathValue(message, key);
    if (isArray(pathRet) || isPlainObject(pathRet)) { return pathRet }

    var ret;
    if (isNull(pathRet)) {
      /* istanbul ignore else */
      if (isPlainObject(message)) {
        ret = message[key];
        if (!(isString(ret) || isFunction(ret))) {
          if (!this._isSilentTranslationWarn(key) && !this._isSilentFallback(locale, key)) {
            warn(("Value of key '" + key + "' is not a string or function !"));
          }
          return null
        }
      } else {
        return null
      }
    } else {
      /* istanbul ignore else */
      if (isString(pathRet) || isFunction(pathRet)) {
        ret = pathRet;
      } else {
        if (!this._isSilentTranslationWarn(key) && !this._isSilentFallback(locale, key)) {
          warn(("Value of key '" + key + "' is not a string or function!"));
        }
        return null
      }
    }

    // Check for the existence of links within the translated string
    if (isString(ret) && (ret.indexOf('@:') >= <已隐藏> || ret.indexOf('@.') >= <已隐藏>)) {
      ret = this._link(locale, message, ret, host, 'raw', values, visitedLinkStack);
    }

    return this._render(ret, interpolateMode, values, key)
  };

  VueI<已隐藏>8n.prototype._link = function _link (
    locale,
    message,
    str,
    host,
    interpolateMode,
    values,
    visitedLinkStack
  ) {
    var ret = str;

    // Match all the links within the local
    // We are going to replace each of
    // them with its translation
    var matches = ret.match(linkKeyMatcher);
    for (var idx in matches) {
      // ie compatible: filter custom array
      // prototype method
      if (!matches.hasOwnProperty(idx)) {
        continue
      }
      var link = matches[idx];
      var linkKeyPrefixMatches = link.match(linkKeyPrefixMatcher);
      var linkPrefix = linkKeyPrefixMatches[<已隐藏>];
        var formatterName = linkKeyPrefixMatches[<已隐藏>];

      // Remove the leading @:, @.case: and the brackets
      var linkPlaceholder = link.replace(linkPrefix, '').replace(bracketsMatcher, '');

      if (includes(visitedLinkStack, linkPlaceholder)) {
        {
          warn(("Circular reference found. \"" + link + "\" is already visited in the chain of " + (visitedLinkStack.reverse().join(" <已隐藏>已隐藏>- "))));
        }
        return ret
      }
      visitedLinkStack.push(linkPlaceholder);

      // Translate the link
      var translated = this._interpolate(
        locale, message, linkPlaceholder, host,
        interpolateMode === 'raw' ? 'string' : interpolateMode,
        interpolateMode === 'raw' ? undefined : values,
        visitedLinkStack
      );

      if (this._isFallbackRoot(translated)) {
        if (!this._isSilentTranslationWarn(linkPlaceholder)) {
          warn(("Fall back to translate the link placeholder '" + linkPlaceholder + "' with root locale."));
        }
        /* istanbul ignore if */
        if (!this._root) { throw Error('unexpected error') }
        var root = this._root.$i<已隐藏>8n;
        translated = root._translate(
          root._getMessages(), root.locale, root.fallbackLocale,
          linkPlaceholder, host, interpolateMode, values
        );
      }
      translated = this._warnDefault(
        locale, linkPlaceholder, translated, host,
        isArray(values) ? values : [values],
        interpolateMode
      );

      if (this._modifiers.hasOwnProperty(formatterName)) {
        translated = this._modifiers[formatterName](translated);
      } else if (defaultModifiers.hasOwnProperty(formatterName)) {
        translated = defaultModifiers[formatterName](translated);
      }

      visitedLinkStack.pop();

      // Replace the link with the translated
      ret = !translated ? ret : ret.replace(link, translated);
    }

    return ret
  };

  VueI<已隐藏>8n.prototype._createMessageContext = function _createMessageContext (values) {
    var _list = isArray(values) ? values : [];
    var _named = isObject(values) ? values : {};
    var list = function (index) { return _list[index]; };
    var named = function (key) { return _named[key]; };
    return {
      list: list,
      named: named
    }
  };

  VueI<已隐藏>8n.prototype._render = function _render (message, interpolateMode, values, path) {
    if (isFunction(message)) {
      return message(this._createMessageContext(values))
    }

    var ret = this._formatter.interpolate(message, values, path);

    // If the custom formatter refuses to work - apply the default one
    if (!ret) {
      ret = defaultFormatter.interpolate(message, values, path);
    }

    // if interpolateMode is **not** 'string' ('row'),
    // return the compiled data (e.g. ['foo', VNode, 'bar']) with formatter
    return interpolateMode === 'string' && !isString(ret) ? ret.join('') : ret
  };

  VueI<已隐藏>8n.prototype._appendItemToChain = function _appendItemToChain (chain, item, blocks) {
    var follow = false;
    if (!includes(chain, item)) {
      follow = true;
      if (item) {
        follow = item[item.length - <已隐藏>] !== '!';
        item = item.replace(/!/g, '');
        chain.push(item);
        if (blocks && blocks[item]) {
          follow = blocks[item];
        }
      }
    }
    return follow
  };

  VueI<已隐藏>8n.prototype._appendLocaleToChain = function _appendLocaleToChain (chain, locale, blocks) {
    var follow;
    var tokens = locale.split('-');
    do {
      var item = tokens.join('-');
      follow = this._appendItemToChain(chain, item, blocks);
      tokens.splice(-<已隐藏>, <已隐藏>);
    } while (tokens.length && (follow === true));
    return follow
  };

  VueI<已隐藏>8n.prototype._appendBlockToChain = function _appendBlockToChain (chain, block, blocks) {
    var follow = true;
    for (var i = <已隐藏>; (i <已隐藏> block.length) && (isBoolean(follow)); i++) {
      var locale = block[i];
      if (isString(locale)) {
        follow = this._appendLocaleToChain(chain, locale, blocks);
      }
    }
    return follow
  };

  VueI<已隐藏>8n.prototype._getLocaleChain = function _getLocaleChain (start, fallbackLocale) {
    if (start === '') { return [] }

    if (!this._localeChainCache) {
      this._localeChainCache = {};
    }

    var chain = this._localeChainCache[start];
    if (!chain) {
      if (!fallbackLocale) {
        fallbackLocale = this.fallbackLocale;
      }
      chain = [];

      // first block defined by start
      var block = [start];

      // while any intervening block found
      while (isArray(block)) {
        block = this._appendBlockToChain(
          chain,
          block,
          fallbackLocale
        );
      }

      // last block defined by default
      var defaults;
      if (isArray(fallbackLocale)) {
        defaults = fallbackLocale;
      } else if (isObject(fallbackLocale)) {
        /* $FlowFixMe */
        if (fallbackLocale['default']) {
          defaults = fallbackLocale['default'];
        } else {
          defaults = null;
        }
      } else {
        defaults = fallbackLocale;
      }

      // convert defaults to array
      if (isString(defaults)) {
        block = [defaults];
      } else {
        block = defaults;
      }
      if (block) {
        this._appendBlockToChain(
          chain,
          block,
          null
        );
      }
      this._localeChainCache[start] = chain;
    }
    return chain
  };

  VueI<已隐藏>8n.prototype._translate = function _translate (
    messages,
    locale,
    fallback,
    key,
    host,
    interpolateMode,
    args
  ) {
    var chain = this._getLocaleChain(locale, fallback);
    var res;
    for (var i = <已隐藏>; i <已隐藏> chain.length; i++) {
      var step = chain[i];
      res =
        this._interpolate(step, messages[step], key, host, interpolateMode, args, [key]);
      if (!isNull(res)) {
        if (step !== locale && "development" !== 'production' && !this._isSilentTranslationWarn(key) && !this._isSilentFallbackWarn(key)) {
          warn(("Fall back to translate the keypath '" + key + "' with '" + step + "' locale."));
        }
        return res
      }
    }
    return null
  };

  VueI<已隐藏>8n.prototype._t = function _t (key, _locale, messages, host) {
      var ref;

      var values = [], len = arguments.length - 4;
      while ( len-- > <已隐藏> ) values[ len ] = arguments[ len + 4 ];
    if (!key) { return '' }

    var parsedArgs = parseArgs.apply(void <已隐藏>, values);
    var locale = parsedArgs.locale || _locale;

    var ret = this._translate(
      messages, locale, this.fallbackLocale, key,
      host, 'string', parsedArgs.params
    );
    if (this._isFallbackRoot(ret)) {
      if (!this._isSilentTranslationWarn(key) && !this._isSilentFallbackWarn(key)) {
        warn(("Fall back to translate the keypath '" + key + "' with root locale."));
      }
      /* istanbul ignore if */
      if (!this._root) { throw Error('unexpected error') }
      return (ref = this._root).$t.apply(ref, [ key ].concat( values ))
    } else {
      ret = this._warnDefault(locale, key, ret, host, values, 'string');
      if (this._postTranslation && ret !== null && ret !== undefined) {
        ret = this._postTranslation(ret, key);
      }
      return ret
    }
  };

  VueI<已隐藏>8n.prototype.t = function t (key) {
      var ref;

      var values = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) values[ len ] = arguments[ len + <已隐藏> ];
    return (ref = this)._t.apply(ref, [ key, this.locale, this._getMessages(), null ].concat( values ))
  };

  VueI<已隐藏>8n.prototype._i = function _i (key, locale, messages, host, values) {
    var ret =
      this._translate(messages, locale, this.fallbackLocale, key, host, 'raw', values);
    if (this._isFallbackRoot(ret)) {
      if (!this._isSilentTranslationWarn(key)) {
        warn(("Fall back to interpolate the keypath '" + key + "' with root locale."));
      }
      if (!this._root) { throw Error('unexpected error') }
      return this._root.$i<已隐藏>8n.i(key, locale, values)
    } else {
      return this._warnDefault(locale, key, ret, host, [values], 'raw')
    }
  };

  VueI<已隐藏>8n.prototype.i = function i (key, locale, values) {
    /* istanbul ignore if */
    if (!key) { return '' }

    if (!isString(locale)) {
      locale = this.locale;
    }

    return this._i(key, locale, this._getMessages(), null, values)
  };

  VueI<已隐藏>8n.prototype._tc = function _tc (
    key,
    _locale,
    messages,
    host,
    choice
  ) {
      var ref;

      var values = [], len = arguments.length - 5;
      while ( len-- > <已隐藏> ) values[ len ] = arguments[ len + 5 ];
    if (!key) { return '' }
    if (choice === undefined) {
      choice = <已隐藏>;
    }

    var predefined = { 'count': choice, 'n': choice };
    var parsedArgs = parseArgs.apply(void <已隐藏>, values);
    parsedArgs.params = Object.assign(predefined, parsedArgs.params);
    values = parsedArgs.locale === null ? [parsedArgs.params] : [parsedArgs.locale, parsedArgs.params];
    return this.fetchChoice((ref = this)._t.apply(ref, [ key, _locale, messages, host ].concat( values )), choice)
  };

  VueI<已隐藏>8n.prototype.fetchChoice = function fetchChoice (message, choice) {
    /* istanbul ignore if */
    if (!message && !isString(message)) { return null }
    var choices = message.split('|');

    choice = this.getChoiceIndex(choice, choices.length);
    if (!choices[choice]) { return message }
    return choices[choice].trim()
  };

  VueI<已隐藏>8n.prototype.tc = function tc (key, choice) {
      var ref;

      var values = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) values[ len ] = arguments[ len + <已隐藏> ];
    return (ref = this)._tc.apply(ref, [ key, this.locale, this._getMessages(), null, choice ].concat( values ))
  };

  VueI<已隐藏>8n.prototype._te = function _te (key, locale, messages) {
      var args = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) args[ len ] = arguments[ len + <已隐藏> ];

    var _locale = parseArgs.apply(void <已隐藏>, args).locale || locale;
    return this._exist(messages[_locale], key)
  };

  VueI<已隐藏>8n.prototype.te = function te (key, locale) {
    return this._te(key, this.locale, this._getMessages(), locale)
  };

  VueI<已隐藏>8n.prototype.getLocaleMessage = function getLocaleMessage (locale) {
    return looseClone(this._vm.messages[locale] || {})
  };

  VueI<已隐藏>8n.prototype.setLocaleMessage = function setLocaleMessage (locale, message) {
    if (this._warnHtmlInMessage === 'warn' || this._warnHtmlInMessage === 'error') {
      this._checkLocaleMessage(locale, this._warnHtmlInMessage, message);
    }
    this._vm.$set(this._vm.messages, locale, message);
  };

  VueI<已隐藏>8n.prototype.mergeLocaleMessage = function mergeLocaleMessage (locale, message) {
    if (this._warnHtmlInMessage === 'warn' || this._warnHtmlInMessage === 'error') {
      this._checkLocaleMessage(locale, this._warnHtmlInMessage, message);
    }
    this._vm.$set(this._vm.messages, locale, merge({}, this._vm.messages[locale] || {}, message));
  };

  VueI<已隐藏>8n.prototype.getDateTimeFormat = function getDateTimeFormat (locale) {
    return looseClone(this._vm.dateTimeFormats[locale] || {})
  };

  VueI<已隐藏>8n.prototype.setDateTimeFormat = function setDateTimeFormat (locale, format) {
    this._vm.$set(this._vm.dateTimeFormats, locale, format);
    this._clearDateTimeFormat(locale, format);
  };

  VueI<已隐藏>8n.prototype.mergeDateTimeFormat = function mergeDateTimeFormat (locale, format) {
    this._vm.$set(this._vm.dateTimeFormats, locale, merge(this._vm.dateTimeFormats[locale] || {}, format));
    this._clearDateTimeFormat(locale, format);
  };

  VueI<已隐藏>8n.prototype._clearDateTimeFormat = function _clearDateTimeFormat (locale, format) {
    for (var key in format) {
      var id = locale + "__" + key;

      if (!this._dateTimeFormatters.hasOwnProperty(id)) {
        continue
      }

      delete this._dateTimeFormatters[id];
    }
  };

  VueI<已隐藏>8n.prototype._localizeDateTime = function _localizeDateTime (
    value,
    locale,
    fallback,
    dateTimeFormats,
    key
  ) {
    var _locale = locale;
    var formats = dateTimeFormats[_locale];

    var chain = this._getLocaleChain(locale, fallback);
    for (var i = <已隐藏>; i <已隐藏> chain.length; i++) {
      var current = _locale;
      var step = chain[i];
      formats = dateTimeFormats[step];
      _locale = step;
      // fallback locale
      if (isNull(formats) || isNull(formats[key])) {
        if (step !== locale && "development" !== 'production' && !this._isSilentTranslationWarn(key) && !this._isSilentFallbackWarn(key)) {
          warn(("Fall back to '" + step + "' datetime formats from '" + current + "' datetime formats."));
        }
      } else {
        break
      }
    }

    if (isNull(formats) || isNull(formats[key])) {
      return null
    } else {
      var format = formats[key];
      var id = _locale + "__" + key;
      var formatter = this._dateTimeFormatters[id];
      if (!formatter) {
        formatter = this._dateTimeFormatters[id] = new Intl.DateTimeFormat(_locale, format);
      }
      return formatter.format(value)
    }
  };

  VueI<已隐藏>8n.prototype._d = function _d (value, locale, key) {
    /* istanbul ignore if */
    if (!VueI<已隐藏>8n.availabilities.dateTimeFormat) {
      warn('Cannot format a Date value due to not supported Intl.DateTimeFormat.');
      return ''
    }

    if (!key) {
      return new Intl.DateTimeFormat(locale).format(value)
    }

    var ret =
      this._localizeDateTime(value, locale, this.fallbackLocale, this._getDateTimeFormats(), key);
    if (this._isFallbackRoot(ret)) {
      if (!this._isSilentTranslationWarn(key) && !this._isSilentFallbackWarn(key)) {
        warn(("Fall back to datetime localization of root: key '" + key + "'."));
      }
      /* istanbul ignore if */
      if (!this._root) { throw Error('unexpected error') }
      return this._root.$i<已隐藏>8n.d(value, key, locale)
    } else {
      return ret || ''
    }
  };

  VueI<已隐藏>8n.prototype.d = function d (value) {
      var args = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) args[ len ] = arguments[ len + <已隐藏> ];

    var locale = this.locale;
    var key = null;

    if (args.length === <已隐藏>) {
      if (isString(args[<已隐藏>])) {
        key = args[<已隐藏>];
      } else if (isObject(args[<已隐藏>])) {
        if (args[<已隐藏>].locale) {
          locale = args[<已隐藏>].locale;
        }
        if (args[<已隐藏>].key) {
          key = args[<已隐藏>].key;
        }
      }
    } else if (args.length === <已隐藏>) {
      if (isString(args[<已隐藏>])) {
        key = args[<已隐藏>];
      }
      if (isString(args[<已隐藏>])) {
        locale = args[<已隐藏>];
      }
    }

    return this._d(value, locale, key)
  };

  VueI<已隐藏>8n.prototype.getNumberFormat = function getNumberFormat (locale) {
    return looseClone(this._vm.numberFormats[locale] || {})
  };

  VueI<已隐藏>8n.prototype.setNumberFormat = function setNumberFormat (locale, format) {
    this._vm.$set(this._vm.numberFormats, locale, format);
    this._clearNumberFormat(locale, format);
  };

  VueI<已隐藏>8n.prototype.mergeNumberFormat = function mergeNumberFormat (locale, format) {
    this._vm.$set(this._vm.numberFormats, locale, merge(this._vm.numberFormats[locale] || {}, format));
    this._clearNumberFormat(locale, format);
  };

  VueI<已隐藏>8n.prototype._clearNumberFormat = function _clearNumberFormat (locale, format) {
    for (var key in format) {
      var id = locale + "__" + key;

      if (!this._numberFormatters.hasOwnProperty(id)) {
        continue
      }

      delete this._numberFormatters[id];
    }
  };

  VueI<已隐藏>8n.prototype._getNumberFormatter = function _getNumberFormatter (
    value,
    locale,
    fallback,
    numberFormats,
    key,
    options
  ) {
    var _locale = locale;
    var formats = numberFormats[_locale];

    var chain = this._getLocaleChain(locale, fallback);
    for (var i = <已隐藏>; i <已隐藏> chain.length; i++) {
      var current = _locale;
      var step = chain[i];
      formats = numberFormats[step];
      _locale = step;
      // fallback locale
      if (isNull(formats) || isNull(formats[key])) {
        if (step !== locale && "development" !== 'production' && !this._isSilentTranslationWarn(key) && !this._isSilentFallbackWarn(key)) {
          warn(("Fall back to '" + step + "' number formats from '" + current + "' number formats."));
        }
      } else {
        break
      }
    }

    if (isNull(formats) || isNull(formats[key])) {
      return null
    } else {
      var format = formats[key];

      var formatter;
      if (options) {
        // If options specified - create one time number formatter
        formatter = new Intl.NumberFormat(_locale, Object.assign({}, format, options));
      } else {
        var id = _locale + "__" + key;
        formatter = this._numberFormatters[id];
        if (!formatter) {
          formatter = this._numberFormatters[id] = new Intl.NumberFormat(_locale, format);
        }
      }
      return formatter
    }
  };

  VueI<已隐藏>8n.prototype._n = function _n (value, locale, key, options) {
    /* istanbul ignore if */
    if (!VueI<已隐藏>8n.availabilities.numberFormat) {
      {
        warn('Cannot format a Number value due to not supported Intl.NumberFormat.');
      }
      return ''
    }

    if (!key) {
      var nf = !options ? new Intl.NumberFormat(locale) : new Intl.NumberFormat(locale, options);
      return nf.format(value)
    }

    var formatter = this._getNumberFormatter(value, locale, this.fallbackLocale, this._getNumberFormats(), key, options);
    var ret = formatter && formatter.format(value);
    if (this._isFallbackRoot(ret)) {
      if (!this._isSilentTranslationWarn(key) && !this._isSilentFallbackWarn(key)) {
        warn(("Fall back to number localization of root: key '" + key + "'."));
      }
      /* istanbul ignore if */
      if (!this._root) { throw Error('unexpected error') }
      return this._root.$i<已隐藏>8n.n(value, Object.assign({}, { key: key, locale: locale }, options))
    } else {
      return ret || ''
    }
  };

  VueI<已隐藏>8n.prototype.n = function n (value) {
      var args = [], len = arguments.length - <已隐藏>;
      while ( len-- > <已隐藏> ) args[ len ] = arguments[ len + <已隐藏> ];

    var locale = this.locale;
    var key = null;
    var options = null;

    if (args.length === <已隐藏>) {
      if (isString(args[<已隐藏>])) {
        key = args[<已隐藏>];
      } else if (isObject(args[<已隐藏>])) {
        if (args[<已隐藏>].locale) {
          locale = args[<已隐藏>].locale;
        }
        if (args[<已隐藏>].key) {
          key = args[<已隐藏>].key;
        }

        // Filter out number format options only
        options = Object.keys(args[<已隐藏>]).reduce(function (acc, key) {
            var obj;

          if (includes(numberFormatKeys, key)) {
            return Object.assign({}, acc, ( obj = {}, obj[key] = args[<已隐藏>][key], obj ))
          }
          return acc
        }, null);
      }
    } else if (args.length === <已隐藏>) {
      if (isString(args[<已隐藏>])) {
        key = args[<已隐藏>];
      }
      if (isString(args[<已隐藏>])) {
        locale = args[<已隐藏>];
      }
    }

    return this._n(value, locale, key, options)
  };

  VueI<已隐藏>8n.prototype._ntp = function _ntp (value, locale, key, options) {
    /* istanbul ignore if */
    if (!VueI<已隐藏>8n.availabilities.numberFormat) {
      {
        warn('Cannot format to parts a Number value due to not supported Intl.NumberFormat.');
      }
      return []
    }

    if (!key) {
      var nf = !options ? new Intl.NumberFormat(locale) : new Intl.NumberFormat(locale, options);
      return nf.formatToParts(value)
    }

    var formatter = this._getNumberFormatter(value, locale, this.fallbackLocale, this._getNumberFormats(), key, options);
    var ret = formatter && formatter.formatToParts(value);
    if (this._isFallbackRoot(ret)) {
      if (!this._isSilentTranslationWarn(key)) {
        warn(("Fall back to format number to parts of root: key '" + key + "' ."));
      }
      /* istanbul ignore if */
      if (!this._root) { throw Error('unexpected error') }
      return this._root.$i<已隐藏>8n._ntp(value, locale, key, options)
    } else {
      return ret || []
    }
  };

  Object.defineProperties( VueI<已隐藏>8n.prototype, prototypeAccessors );

  var availabilities;
  // $FlowFixMe
  Object.defineProperty(VueI<已隐藏>8n, 'availabilities', {
    get: function get () {
      if (!availabilities) {
        var intlDefined = typeof Intl !== 'undefined';
        availabilities = {
          dateTimeFormat: intlDefined && typeof Intl.DateTimeFormat !== 'undefined',
          numberFormat: intlDefined && typeof Intl.NumberFormat !== 'undefined'
        };
      }

      return availabilities
    }
  });

  VueI<已隐藏>8n.install = install;
  VueI<已隐藏>8n.version = "8.<已隐藏>已隐藏><已隐藏>已隐藏>.<已隐藏>已隐藏>";

  return VueI<已隐藏>8n;

})));
