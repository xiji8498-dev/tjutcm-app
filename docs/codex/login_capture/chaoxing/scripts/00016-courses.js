/*! jQuery v<已隐藏>已隐藏>.7.<已隐藏>已隐藏> | (c) OpenJS Foundation and other contributors | jquery.org/license */
!(function (e, t) {
    "object" == typeof module && "object" == typeof module.exports
        ? (module.exports = e.document
            ? t(e, !<已隐藏>)
            : function (e) {
                if (!e.document)
                    throw new Error("jQuery requires a window with a document");
                return t(e);
            })
        : t(e);
})("undefined" != typeof window ? window : this, function (ie, e) {
    var oe = [],
        r = Object.getPrototypeOf,
        ae = oe.slice,
        g = oe.flat
            ? function (e) {
                return oe.flat.call(e);
            }
            : function (e) {
                return oe.concat.apply([], e);
            },
        s = oe.push,
        se = oe.indexOf,
        n = {},
        i = n.toString,
        ue = n.hasOwnProperty,
        o = ue.toString,
        a = o.call(Object),
        le = {},
        v = function (e) {
            return (
                "function" == typeof e &&
                "number" != typeof e.nodeType &&
                "function" != typeof e.item
            );
        },
        y = function (e) {
            return null != e && e === e.window;
        },
        C = ie.document,
        u = { type: !<已隐藏>, src: !<已隐藏>, nonce: !<已隐藏>, noModule: !<已隐藏> };
    function m(e, t, n) {
        var r,
            i,
            o = (n = n || C).createElement("script");
        if (((o.text = e), t))
            for (r in u)
                (i = t[r] || (t.getAttribute && t.getAttribute(r))) &&
                o.setAttribute(r, i);
        n.head.appendChild(o).parentNode.removeChild(o);
    }
    function x(e) {
        return null == e
            ? e + ""
            : "object" == typeof e || "function" == typeof e
                ? n[i.call(e)] || "object"
                : typeof e;
    }
    var t = "<已隐藏>已隐藏>.7.<已隐藏>已隐藏>",
        l = /HTML$/i,
        ce = function (e, t) {
            return new ce.fn.init(e, t);
        };
    function c(e) {
        var t = !!e && "length" in e && e.length,
            n = x(e);
        return (
            !v(e) &&
            !y(e) &&
            ("array" === n ||
                <已隐藏> === t ||
                ("number" == typeof t && <已隐藏> <已隐藏> t && t - <已隐藏> in e))
        );
    }
    function fe(e, t) {
        return e.nodeName && e.nodeName.toLowerCase() === t.toLowerCase();
    }
    (ce.fn = ce.prototype =
        {
            jquery: t,
            constructor: ce,
            length: <已隐藏>,
            toArray: function () {
                return ae.call(this);
            },
            get: function (e) {
                return null == e
                    ? ae.call(this)
                    : e <已隐藏> <已隐藏>
                        ? this[e + this.length]
                        : this[e];
            },
            pushStack: function (e) {
                var t = ce.merge(this.constructor(), e);
                return (t.prevObject = this), t;
            },
            each: function (e) {
                return ce.each(this, e);
            },
            map: function (n) {
                return this.pushStack(
                    ce.map(this, function (e, t) {
                        return n.call(e, t, e);
                    })
                );
            },
            slice: function () {
                return this.pushStack(ae.apply(this, arguments));
            },
            first: function () {
                return this.eq(<已隐藏>);
            },
            last: function () {
                return this.eq(-<已隐藏>);
            },
            even: function () {
                return this.pushStack(
                    ce.grep(this, function (e, t) {
                        return (t + <已隐藏>) % <已隐藏>;
                    })
                );
            },
            odd: function () {
                return this.pushStack(
                    ce.grep(this, function (e, t) {
                        return t % <已隐藏>;
                    })
                );
            },
            eq: function (e) {
                var t = this.length,
                    n = +e + (e <已隐藏> <已隐藏> ? t : <已隐藏>);
                return this.pushStack(<已隐藏> <已隐藏>= n && n <已隐藏> t ? [this[n]] : []);
            },
            end: function () {
                return this.prevObject || this.constructor();
            },
            push: s,
            sort: oe.sort,
            splice: oe.splice,
        }),
        (ce.extend = ce.fn.extend =
            function () {
                var e,
                    t,
                    n,
                    r,
                    i,
                    o,
                    a = arguments[<已隐藏>] || {},
                    s = <已隐藏>,
                    u = arguments.length,
                    l = !<已隐藏>;
                for (
                    "<已隐藏>已隐藏>" == typeof a && ((l = a), (a = arguments[s] || {}), s++),
                    "object" == typeof a || v(a) || (a = {}),
                    s === u && ((a = this), s--);
                    s <已隐藏> u;
                    s++
                )
                    if (null != (e = arguments[s]))
                        for (t in e)
                            (r = e[t]),
                            "__proto__" !== t &&
                            a !== r &&
                            (l && r && (ce.isPlainObject(r) || (i = Array.isArray(r)))
                                ? ((n = a[t]),
                                    (o =
                                        i && !Array.isArray(n)
                                            ? []
                                            : i || ce.isPlainObject(n)
                                                ? n
                                                : {}),
                                    (i = !<已隐藏>),
                                    (a[t] = ce.extend(l, o, r)))
                                : void <已隐藏> !== r && (a[t] = r));
                return a;
            }),
        ce.extend({
            expando: "jQuery" + (t + Math.random()).replace(/\D/g, ""),
            isReady: !<已隐藏>,
            error: function (e) {
                throw new Error(e);
            },
            noop: function () {},
            isPlainObject: function (e) {
                var t, n;
                return (
                    !(!e || "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" !== i.call(e)) &&
                    (!(t = r(e)) ||
                        ("function" ==
                            typeof (n = ue.call(t, "constructor") && t.constructor) &&
                            o.call(n) === a))
                );
            },
            isEmptyObject: function (e) {
                var t;
                for (t in e) return !<已隐藏>;
                return !<已隐藏>;
            },
            globalEval: function (e, t, n) {
                m(e, { nonce: t && t.nonce }, n);
            },
            each: function (e, t) {
                var n,
                    r = <已隐藏>;
                if (c(e)) {
                    for (n = e.length; r <已隐藏> n; r++)
                        if (!<已隐藏> === t.call(e[r], r, e[r])) break;
                } else for (r in e) if (!<已隐藏> === t.call(e[r], r, e[r])) break;
                return e;
            },
            text: function (e) {
                var t,
                    n = "",
                    r = <已隐藏>,
                    i = e.nodeType;
                if (i) {
                    if (<已隐藏> === i || 9 === i || <已隐藏><已隐藏> === i) return e.textContent;
                    if (<已隐藏> === i || 4 === i) return e.nodeValue;
                } else while ((t = e[r++])) n += ce.text(t);
                return n;
            },
            makeArray: function (e, t) {
                var n = t || [];
                return (
                    null != e &&
                    (c(Object(e))
                        ? ce.merge(n, "string" == typeof e ? [e] : e)
                        : s.call(n, e)),
                        n
                );
            },
            inArray: function (e, t, n) {
                return null == t ? -<已隐藏> : se.call(t, e, n);
            },
            isXMLDoc: function (e) {
                var t = e && e.namespaceURI,
                    n = e && (e.ownerDocument || e).documentElement;
                return !l.test(t || (n && n.nodeName) || "HTML");
            },
            merge: function (e, t) {
                for (var n = +t.length, r = <已隐藏>, i = e.length; r <已隐藏> n; r++) e[i++] = t[r];
                return (e.length = i), e;
            },
            grep: function (e, t, n) {
                for (var r = [], i = <已隐藏>, o = e.length, a = !n; i <已隐藏> o; i++)
                    !t(e[i], i) !== a && r.push(e[i]);
                return r;
            },
            map: function (e, t, n) {
                var r,
                    i,
                    o = <已隐藏>,
                    a = [];
                if (c(e))
                    for (r = e.length; o <已隐藏> r; o++)
                        null != (i = t(e[o], o, n)) && a.push(i);
                else for (o in e) null != (i = t(e[o], o, n)) && a.push(i);
                return g(a);
            },
            guid: <已隐藏>,
            support: le,
        }),
    "function" == typeof Symbol &&
    (ce.fn[Symbol.iterator] = oe[Symbol.iterator]),
        ce.each(
            "Boolean Number String Function Array Date RegExp Object Error Symbol".split(
                " "
            ),
            function (e, t) {
                n["{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + t + "]"] = t.toLowerCase();
            }
        );
    var pe = oe.pop,
        de = oe.sort,
        he = oe.splice,
        ge = "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}",
        ve = new RegExp("^" + ge + "+|((?:^|[^\\\\])(?:\\\\.)*)" + ge + "+$", "g");
    ce.contains = function (e, t) {
        var n = t && t.parentNode;
        return (
            e === n ||
            !(
                !n ||
                <已隐藏> !== n.nodeType ||
                !(e.contains
                    ? e.contains(n)
                    : e.compareDocumentPosition && <已隐藏>6 & e.compareDocumentPosition(n))
            )
        );
    };
    var f = /([\<已隐藏>-\x<已隐藏>f\x7f]|^-?\d)|^-$|[^\x8<已隐藏>-\uFFFF\w-]/g;
    function p(e, t) {
        return t
            ? "\<已隐藏>" === e
                ? "\ufffd"
                : e.slice(<已隐藏>, -<已隐藏>) + "\\" + e.charCodeAt(e.length - <已隐藏>).toString(<已隐藏>6) + " "
            : "\\" + e;
    }
    ce.escapeSelector = function (e) {
        return (e + "").replace(f, p);
    };
    var ye = C,
        me = s;
    !(function () {
        var e,
            b,
            w,
            o,
            a,
            T,
            r,
            C,
            d,
            i,
            k = me,
            S = ce.expando,
            E = <已隐藏>,
            n = <已隐藏>,
            s = W(),
            c = W(),
            u = W(),
            h = W(),
            l = function (e, t) {
                return e === t && (a = !<已隐藏>), <已隐藏>;
            },
            f =
                "checked|selected|async|autofocus|autoplay|controls|defer|disabled|hidden|ismap|loop|multiple|open|readonly|required|scoped",
            t =
                "(?:\\\\[\\da-fA-F]{<已隐藏>已隐藏>,6}" +
                ge +
                "?|\\\\[^\\r\\n\\f]|[\\w-]|[^\<已隐藏>-\\x7f])+",
            p =
                "\\[" +
                ge +
                "*(" +
                t +
                ")(?:" +
                ge +
                "*([*^$|!~]?=)" +
                ge +
                "*(?:'((?:\\\\.|[^\\\\'])*)'|\"((?:\\\\.|[^\\\\\"])*)\"|(" +
                t +
                "))|)" +
                ge +
                "*\\]",
            g =
                ":(" +
                t +
                ")(?:\\((('((?:\\\\.|[^\\\\'])*)'|\"((?:\\\\.|[^\\\\\"])*)\")|((?:\\\\.|[^\\\\()[\\]]|" +
                p +
                ")*)|.*)\\)|)",
            v = new RegExp(ge + "+", "g"),
            y = new RegExp("^" + ge + "*," + ge + "*"),
            m = new RegExp("^" + ge + "*([>+~]|" + ge + ")" + ge + "*"),
            x = new RegExp(ge + "|>"),
            j = new RegExp(g),
            A = new RegExp("^" + t + "$"),
            D = {
                ID: new RegExp("^#(" + t + ")"),
                CLASS: new RegExp("^\\.(" + t + ")"),
                TAG: new RegExp("^(" + t + "|[*])"),
                ATTR: new RegExp("^" + p),
                PSEUDO: new RegExp("^" + g),
                CHILD: new RegExp(
                    "^:(only|first|last|nth|nth-last)-(child|of-type)(?:\\(" +
                    ge +
                    "*(even|odd|(([+-]|)(\\d*)n|)" +
                    ge +
                    "*(?:([+-]|)" +
                    ge +
                    "*(\\d+)|))" +
                    ge +
                    "*\\)|)",
                    "i"
                ),
                bool: new RegExp("^(?:" + f + ")$", "i"),
                needsContext: new RegExp(
                    "^" +
                    ge +
                    "*[>+~]|:(even|odd|eq|gt|lt|nth|first|last)(?:\\(" +
                    ge +
                    "*((?:-\\d)?\\d*)" +
                    ge +
                    "*\\)|)(?=[^-]|$)",
                    "i"
                ),
            },
            N = /^(?:input|select|textarea|button)$/i,
            q = /^h\d$/i,
            L = /^(?:#([\w-]+)|(\w+)|\.([\w-]+))$/,
            H = /[+~]/,
            O = new RegExp("\\\\[\\da-fA-F]{<已隐藏>已隐藏>,6}" + ge + "?|\\\\([^\\r\\n\\f])", "g"),
            P = function (e, t) {
                var n = "<已隐藏>已隐藏>x" + e.slice(<已隐藏>) - 655<已隐藏>6;
                return (
                    t ||
                    (n <已隐藏> <已隐藏>
                        ? String.fromCharCode(n + 655<已隐藏>6)
                        : String.fromCharCode((n >> <已隐藏><已隐藏>) | 55<已隐藏>96, (<已隐藏><已隐藏><已隐藏><已隐藏> & n) | 56<已隐藏><已隐藏><已隐藏>))
                );
            },
            R = function () {
                V();
            },
            M = J(
                function (e) {
                    return !<已隐藏> === e.disabled && fe(e, "fieldset");
                },
                { dir: "parentNode", next: "legend" }
            );
        try {
            k.apply((oe = ae.call(ye.childNodes)), ye.childNodes),
                oe[ye.childNodes.length].nodeType;
        } catch (e) {
            k = {
                apply: function (e, t) {
                    me.apply(e, ae.call(t));
                },
                call: function (e) {
                    me.apply(e, ae.call(arguments, <已隐藏>));
                },
            };
        }
        function I(t, e, n, r) {
            var i,
                o,
                a,
                s,
                u,
                l,
                c,
                f = e && e.ownerDocument,
                p = e ? e.nodeType : 9;
            if (
                ((n = n || []),
                "string" != typeof t || !t || (<已隐藏> !== p && 9 !== p && <已隐藏><已隐藏> !== p))
            )
                return n;
            if (!r && (V(e), (e = e || T), C)) {
                if (<已隐藏><已隐藏> !== p && (u = L.exec(t)))
                    if ((i = u[<已隐藏>])) {
                        if (9 === p) {
                            if (!(a = e.getElementById(i))) return n;
                            if (a.id === i) return k.call(n, a), n;
                        } else if (
                            f &&
                            (a = f.getElementById(i)) &&
                            I.contains(e, a) &&
                            a.id === i
                        )
                            return k.call(n, a), n;
                    } else {
                        if (u[<已隐藏>]) return k.apply(n, e.getElementsByTagName(t)), n;
                        if ((i = u[<已隐藏>]) && e.getElementsByClassName)
                            return k.apply(n, e.getElementsByClassName(i)), n;
                    }
                if (!(h[t + " "] || (d && d.test(t)))) {
                    if (((c = t), (f = e), <已隐藏> === p && (x.test(t) || m.test(t)))) {
                        ((f = (H.test(t) && z(e.parentNode)) || e) == e && le.scope) ||
                        ((s = e.getAttribute("id"))
                            ? (s = ce.escapeSelector(s))
                            : e.setAttribute("id", (s = S))),
                            (o = (l = Y(t)).length);
                        while (o--) l[o] = (s ? "#" + s : ":scope") + " " + Q(l[o]);
                        c = l.join(",");
                    }
                    try {
                        return k.apply(n, f.querySelectorAll(c)), n;
                    } catch (e) {
                        h(t, !<已隐藏>);
                    } finally {
                        s === S && e.removeAttribute("id");
                    }
                }
            }
            return re(t.replace(ve, "$<已隐藏>已隐藏>"), e, n, r);
        }
        function W() {
            var r = [];
            return function e(t, n) {
                return (
                    r.push(t + " ") > b.cacheLength && delete e[r.shift()],
                        (e[t + " "] = n)
                );
            };
        }
        function F(e) {
            return (e[S] = !<已隐藏>), e;
        }
        function $(e) {
            var t = T.createElement("fieldset");
            try {
                return !!e(t);
            } catch (e) {
                return !<已隐藏>;
            } finally {
                t.parentNode && t.parentNode.removeChild(t), (t = null);
            }
        }
        function B(t) {
            return function (e) {
                return fe(e, "input") && e.type === t;
            };
        }
        function _(t) {
            return function (e) {
                return (fe(e, "input") || fe(e, "button")) && e.type === t;
            };
        }
        function X(t) {
            return function (e) {
                return "form" in e
                    ? e.parentNode && !<已隐藏> === e.disabled
                        ? "label" in e
                            ? "label" in e.parentNode
                                ? e.parentNode.disabled === t
                                : e.disabled === t
                            : e.isDisabled === t || (e.isDisabled !== !t && M(e) === t)
                        : e.disabled === t
                    : "label" in e && e.disabled === t;
            };
        }
        function U(a) {
            return F(function (o) {
                return (
                    (o = +o),
                        F(function (e, t) {
                            var n,
                                r = a([], e.length, o),
                                i = r.length;
                            while (i--) e[(n = r[i])] && (e[n] = !(t[n] = e[n]));
                        })
                );
            });
        }
        function z(e) {
            return e && "undefined" != typeof e.getElementsByTagName && e;
        }
        function V(e) {
            var t,
                n = e ? e.ownerDocument || e : ye;
            return (
                n != T &&
                9 === n.nodeType &&
                n.documentElement &&
                ((r = (T = n).documentElement),
                    (C = !ce.isXMLDoc(T)),
                    (i = r.matches || r.webkitMatchesSelector || r.msMatchesSelector),
                ye != T &&
                (t = T.defaultView) &&
                t.top !== t &&
                t.addEventListener("unload", R),
                    (le.getById = $(function (e) {
                        return (
                            (r.appendChild(e).id = ce.expando),
                            !T.getElementsByName || !T.getElementsByName(ce.expando).length
                        );
                    })),
                    (le.disconnectedMatch = $(function (e) {
                        return i.call(e, "*");
                    })),
                    (le.scope = $(function () {
                        return T.querySelectorAll(":scope");
                    })),
                    (le.cssHas = $(function () {
                        try {
                            return T.querySelector(":has(*,:jqfake)"), !<已隐藏>;
                        } catch (e) {
                            return !<已隐藏>;
                        }
                    })),
                    le.getById
                        ? ((b.filter.ID = function (e) {
                            var t = e.replace(O, P);
                            return function (e) {
                                return e.getAttribute("id") === t;
                            };
                        }),
                            (b.find.ID = function (e, t) {
                                if ("undefined" != typeof t.getElementById && C) {
                                    var n = t.getElementById(e);
                                    return n ? [n] : [];
                                }
                            }))
                        : ((b.filter.ID = function (e) {
                            var n = e.replace(O, P);
                            return function (e) {
                                var t =
                                    "undefined" != typeof e.getAttributeNode &&
                                    e.getAttributeNode("id");
                                return t && t.value === n;
                            };
                        }),
                            (b.find.ID = function (e, t) {
                                if ("undefined" != typeof t.getElementById && C) {
                                    var n,
                                        r,
                                        i,
                                        o = t.getElementById(e);
                                    if (o) {
                                        if ((n = o.getAttributeNode("id")) && n.value === e)
                                            return [o];
                                        (i = t.getElementsByName(e)), (r = <已隐藏>);
                                        while ((o = i[r++]))
                                            if ((n = o.getAttributeNode("id")) && n.value === e)
                                                return [o];
                                    }
                                    return [];
                                }
                            })),
                    (b.find.TAG = function (e, t) {
                        return "undefined" != typeof t.getElementsByTagName
                            ? t.getElementsByTagName(e)
                            : t.querySelectorAll(e);
                    }),
                    (b.find.CLASS = function (e, t) {
                        if ("undefined" != typeof t.getElementsByClassName && C)
                            return t.getElementsByClassName(e);
                    }),
                    (d = []),
                    $(function (e) {
                        var t;
                        (r.appendChild(e).innerHTML =
                            "<已隐藏>已隐藏>a id='" +
                            S +
                            "' href='' disabled='disabled'><已隐藏>已隐藏>/a><已隐藏>已隐藏>select id='" +
                            S +
                            "-\r\\' disabled='disabled'><已隐藏>已隐藏>option selected=''><已隐藏>已隐藏>/option><已隐藏>已隐藏>/select>"),
                        e.querySelectorAll("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}").length ||
                        d.push("\\[" + ge + "*(?:value|" + f + ")"),
                        e.querySelectorAll("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + S + "-]").length || d.push("~="),
                        e.querySelectorAll("a#" + S + "+*").length || d.push(".#.+[+~]"),
                        e.querySelectorAll(":checked").length || d.push(":checked"),
                            (t = T.createElement("input")).setAttribute("type", "hidden"),
                            e.appendChild(t).setAttribute("name", "D"),
                            (r.appendChild(e).disabled = !<已隐藏>),
                        <已隐藏> !== e.querySelectorAll(":disabled").length &&
                        d.push(":enabled", ":disabled"),
                            (t = T.createElement("input")).setAttribute("name", ""),
                            e.appendChild(t),
                        e.querySelectorAll("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}").length ||
                        d.push("\\[" + ge + "*name" + ge + "*=" + ge + "*(?:''|\"\")");
                    }),
                le.cssHas || d.push(":has"),
                    (d = d.length && new RegExp(d.join("|"))),
                    (l = function (e, t) {
                        if (e === t) return (a = !<已隐藏>), <已隐藏>;
                        var n = !e.compareDocumentPosition - !t.compareDocumentPosition;
                        return (
                            n ||
                            (<已隐藏> &
                            (n =
                                (e.ownerDocument || e) == (t.ownerDocument || t)
                                    ? e.compareDocumentPosition(t)
                                    : <已隐藏>) ||
                            (!le.sortDetached && t.compareDocumentPosition(e) === n)
                                ? e === T || (e.ownerDocument == ye && I.contains(ye, e))
                                    ? -<已隐藏>
                                    : t === T || (t.ownerDocument == ye && I.contains(ye, t))
                                        ? <已隐藏>
                                        : o
                                            ? se.call(o, e) - se.call(o, t)
                                            : <已隐藏>
                                : 4 & n
                                    ? -<已隐藏>
                                    : <已隐藏>)
                        );
                    })),
                    T
            );
        }
        for (e in ((I.matches = function (e, t) {
            return I(e, null, null, t);
        }),
            (I.matchesSelector = function (e, t) {
                if ((V(e), C && !h[t + " "] && (!d || !d.test(t))))
                    try {
                        var n = i.call(e, t);
                        if (
                            n ||
                            le.disconnectedMatch ||
                            (e.document && <已隐藏><已隐藏> !== e.document.nodeType)
                        )
                            return n;
                    } catch (e) {
                        h(t, !<已隐藏>);
                    }
                return <已隐藏> <已隐藏> I(t, T, null, [e]).length;
            }),
            (I.contains = function (e, t) {
                return (e.ownerDocument || e) != T && V(e), ce.contains(e, t);
            }),
            (I.attr = function (e, t) {
                (e.ownerDocument || e) != T && V(e);
                var n = b.attrHandle[t.toLowerCase()],
                    r = n && ue.call(b.attrHandle, t.toLowerCase()) ? n(e, t, !C) : void <已隐藏>;
                return void <已隐藏> !== r ? r : e.getAttribute(t);
            }),
            (I.error = function (e) {
                throw new Error("Syntax error, unrecognized expression: " + e);
            }),
            (ce.uniqueSort = function (e) {
                var t,
                    n = [],
                    r = <已隐藏>,
                    i = <已隐藏>;
                if (
                    ((a = !le.sortStable),
                        (o = !le.sortStable && ae.call(e, <已隐藏>)),
                        de.call(e, l),
                        a)
                ) {
                    while ((t = e[i++])) t === e[i] && (r = n.push(i));
                    while (r--) he.call(e, n[r], <已隐藏>);
                }
                return (o = null), e;
            }),
            (ce.fn.uniqueSort = function () {
                return this.pushStack(ce.uniqueSort(ae.apply(this)));
            }),
            ((b = ce.expr =
                {
                    cacheLength: 5<已隐藏>,
                    createPseudo: F,
                    match: D,
                    attrHandle: {},
                    find: {},
                    relative: {
                        ">": { dir: "parentNode", first: !<已隐藏> },
                        " ": { dir: "parentNode" },
                        "+": { dir: "previousSibling", first: !<已隐藏> },
                        "~": { dir: "previousSibling" },
                    },
                    preFilter: {
                        ATTR: function (e) {
                            return (
                                (e[<已隐藏>] = e[<已隐藏>].replace(O, P)),
                                    (e[<已隐藏>] = (e[<已隐藏>] || e[4] || e[5] || "").replace(O, P)),
                                "~=" === e[<已隐藏>] && (e[<已隐藏>] = " " + e[<已隐藏>] + " "),
                                    e.slice(<已隐藏>, 4)
                            );
                        },
                        CHILD: function (e) {
                            return (
                                (e[<已隐藏>] = e[<已隐藏>].toLowerCase()),
                                    "nth" === e[<已隐藏>].slice(<已隐藏>, <已隐藏>)
                                        ? (e[<已隐藏>] || I.error(e[<已隐藏>]),
                                            (e[4] = +(e[4]
                                                ? e[5] + (e[6] || <已隐藏>)
                                                : <已隐藏> * ("even" === e[<已隐藏>] || "odd" === e[<已隐藏>]))),
                                            (e[5] = +(e[7] + e[8] || "odd" === e[<已隐藏>])))
                                        : e[<已隐藏>] && I.error(e[<已隐藏>]),
                                    e
                            );
                        },
                        PSEUDO: function (e) {
                            var t,
                                n = !e[6] && e[<已隐藏>];
                            return D.CHILD.test(e[<已隐藏>])
                                ? null
                                : (e[<已隐藏>]
                                    ? (e[<已隐藏>] = e[4] || e[5] || "")
                                    : n &&
                                    j.test(n) &&
                                    (t = Y(n, !<已隐藏>)) &&
                                    (t = n.indexOf(")", n.length - t) - n.length) &&
                                    ((e[<已隐藏>] = e[<已隐藏>].slice(<已隐藏>, t)), (e[<已隐藏>] = n.slice(<已隐藏>, t))),
                                    e.slice(<已隐藏>, <已隐藏>));
                        },
                    },
                    filter: {
                        TAG: function (e) {
                            var t = e.replace(O, P).toLowerCase();
                            return "*" === e
                                ? function () {
                                    return !<已隐藏>;
                                }
                                : function (e) {
                                    return fe(e, t);
                                };
                        },
                        CLASS: function (e) {
                            var t = s[e + " "];
                            return (
                                t ||
                                ((t = new RegExp("(^|" + ge + ")" + e + "(" + ge + "|$)")) &&
                                    s(e, function (e) {
                                        return t.test(
                                            ("string" == typeof e.className && e.className) ||
                                            ("undefined" != typeof e.getAttribute &&
                                                e.getAttribute("class")) ||
                                            ""
                                        );
                                    }))
                            );
                        },
                        ATTR: function (n, r, i) {
                            return function (e) {
                                var t = I.attr(e, n);
                                return null == t
                                    ? "!=" === r
                                    : !r ||
                                    ((t += ""),
                                        "=" === r
                                            ? t === i
                                            : "!=" === r
                                                ? t !== i
                                                : "^=" === r
                                                    ? i && <已隐藏> === t.indexOf(i)
                                                    : "*=" === r
                                                        ? i && -<已隐藏> <已隐藏> t.indexOf(i)
                                                        : "$=" === r
                                                            ? i && t.slice(-i.length) === i
                                                            : "~=" === r
                                                                ? -<已隐藏> <已隐藏> (" " + t.replace(v, " ") + " ").indexOf(i)
                                                                : "|=" === r &&
                                                                (t === i || t.slice(<已隐藏>, i.length + <已隐藏>) === i + "-"));
                            };
                        },
                        CHILD: function (d, e, t, h, g) {
                            var v = "nth" !== d.slice(<已隐藏>, <已隐藏>),
                                y = "last" !== d.slice(-4),
                                m = "of-type" === e;
                            return <已隐藏> === h && <已隐藏> === g
                                ? function (e) {
                                    return !!e.parentNode;
                                }
                                : function (e, t, n) {
                                    var r,
                                        i,
                                        o,
                                        a,
                                        s,
                                        u = v !== y ? "nextSibling" : "previousSibling",
                                        l = e.parentNode,
                                        c = m && e.nodeName.toLowerCase(),
                                        f = !n && !m,
                                        p = !<已隐藏>;
                                    if (l) {
                                        if (v) {
                                            while (u) {
                                                o = e;
                                                while ((o = o[u]))
                                                    if (m ? fe(o, c) : <已隐藏> === o.nodeType) return !<已隐藏>;
                                                s = u = "only" === d && !s && "nextSibling";
                                            }
                                            return !<已隐藏>;
                                        }
                                        if (((s = [y ? l.firstChild : l.lastChild]), y && f)) {
                                            (p =
                                                (a =
                                                    (r = (i = l[S] || (l[S] = {}))[d] || [])[<已隐藏>] === E &&
                                                    r[<已隐藏>]) && r[<已隐藏>]),
                                                (o = a && l.childNodes[a]);
                                            while ((o = (++a && o && o[u]) || (p = a = <已隐藏>) || s.pop()))
                                                if (<已隐藏> === o.nodeType && ++p && o === e) {
                                                    i[d] = [E, a, p];
                                                    break;
                                                }
                                        } else if (
                                            (f &&
                                            (p = a =
                                                (r = (i = e[S] || (e[S] = {}))[d] || [])[<已隐藏>] === E &&
                                                r[<已隐藏>]),
                                            !<已隐藏> === p)
                                        )
                                            while ((o = (++a && o && o[u]) || (p = a = <已隐藏>) || s.pop()))
                                                if (
                                                    (m ? fe(o, c) : <已隐藏> === o.nodeType) &&
                                                    ++p &&
                                                    (f && ((i = o[S] || (o[S] = {}))[d] = [E, p]),
                                                    o === e)
                                                )
                                                    break;
                                        return (p -= g) === h || (p % h == <已隐藏> && <已隐藏> <已隐藏>= p / h);
                                    }
                                };
                        },
                        PSEUDO: function (e, o) {
                            var t,
                                a =
                                    b.pseudos[e] ||
                                    b.setFilters[e.toLowerCase()] ||
                                    I.error("unsupported pseudo: " + e);
                            return a[S]
                                ? a(o)
                                : <已隐藏> <已隐藏> a.length
                                    ? ((t = [e, e, "", o]),
                                        b.setFilters.hasOwnProperty(e.toLowerCase())
                                            ? F(function (e, t) {
                                                var n,
                                                    r = a(e, o),
                                                    i = r.length;
                                                while (i--) e[(n = se.call(e, r[i]))] = !(t[n] = r[i]);
                                            })
                                            : function (e) {
                                                return a(e, <已隐藏>, t);
                                            })
                                    : a;
                        },
                    },
                    pseudos: {
                        not: F(function (e) {
                            var r = [],
                                i = [],
                                s = ne(e.replace(ve, "$<已隐藏>已隐藏>"));
                            return s[S]
                                ? F(function (e, t, n, r) {
                                    var i,
                                        o = s(e, null, r, []),
                                        a = e.length;
                                    while (a--) (i = o[a]) && (e[a] = !(t[a] = i));
                                })
                                : function (e, t, n) {
                                    return (r[<已隐藏>] = e), s(r, null, n, i), (r[<已隐藏>] = null), !i.pop();
                                };
                        }),
                        has: F(function (t) {
                            return function (e) {
                                return <已隐藏> <已隐藏> I(t, e).length;
                            };
                        }),
                        contains: F(function (t) {
                            return (
                                (t = t.replace(O, P)),
                                    function (e) {
                                        return -<已隐藏> <已隐藏> (e.textContent || ce.text(e)).indexOf(t);
                                    }
                            );
                        }),
                        lang: F(function (n) {
                            return (
                                A.test(n || "") || I.error("unsupported lang: " + n),
                                    (n = n.replace(O, P).toLowerCase()),
                                    function (e) {
                                        var t;
                                        do {
                                            if (
                                                (t = C
                                                    ? e.lang
                                                    : e.getAttribute("xml:lang") || e.getAttribute("lang"))
                                            )
                                                return (
                                                    (t = t.toLowerCase()) === n || <已隐藏> === t.indexOf(n + "-")
                                                );
                                        } while ((e = e.parentNode) && <已隐藏> === e.nodeType);
                                        return !<已隐藏>;
                                    }
                            );
                        }),
                        target: function (e) {
                            var t = ie.location && ie.location.hash;
                            return t && t.slice(<已隐藏>) === e.id;
                        },
                        root: function (e) {
                            return e === r;
                        },
                        focus: function (e) {
                            return (
                                e ===
                                (function () {
                                    try {
                                        return T.activeElement;
                                    } catch (e) {}
                                })() &&
                                T.hasFocus() &&
                                !!(e.type || e.href || ~e.tabIndex)
                            );
                        },
                        enabled: X(!<已隐藏>),
                        disabled: X(!<已隐藏>),
                        checked: function (e) {
                            return (
                                (fe(e, "input") && !!e.checked) ||
                                (fe(e, "option") && !!e.selected)
                            );
                        },
                        selected: function (e) {
                            return (
                                e.parentNode && e.parentNode.selectedIndex, !<已隐藏> === e.selected
                            );
                        },
                        empty: function (e) {
                            for (e = e.firstChild; e; e = e.nextSibling)
                                if (e.nodeType <已隐藏> 6) return !<已隐藏>;
                            return !<已隐藏>;
                        },
                        parent: function (e) {
                            return !b.pseudos.empty(e);
                        },
                        header: function (e) {
                            return q.test(e.nodeName);
                        },
                        input: function (e) {
                            return N.test(e.nodeName);
                        },
                        button: function (e) {
                            return (fe(e, "input") && "button" === e.type) || fe(e, "button");
                        },
                        text: function (e) {
                            var t;
                            return (
                                fe(e, "input") &&
                                "text" === e.type &&
                                (null == (t = e.getAttribute("type")) ||
                                    "text" === t.toLowerCase())
                            );
                        },
                        first: U(function () {
                            return [<已隐藏>];
                        }),
                        last: U(function (e, t) {
                            return [t - <已隐藏>];
                        }),
                        eq: U(function (e, t, n) {
                            return [n <已隐藏> <已隐藏> ? n + t : n];
                        }),
                        even: U(function (e, t) {
                            for (var n = <已隐藏>; n <已隐藏> t; n += <已隐藏>) e.push(n);
                            return e;
                        }),
                        odd: U(function (e, t) {
                            for (var n = <已隐藏>; n <已隐藏> t; n += <已隐藏>) e.push(n);
                            return e;
                        }),
                        lt: U(function (e, t, n) {
                            var r;
                            for (r = n <已隐藏> <已隐藏> ? n + t : t <已隐藏> n ? t : n; <已隐藏> <已隐藏>= --r; ) e.push(r);
                            return e;
                        }),
                        gt: U(function (e, t, n) {
                            for (var r = n <已隐藏> <已隐藏> ? n + t : n; ++r <已隐藏> t; ) e.push(r);
                            return e;
                        }),
                    },
                }).pseudos.nth = b.pseudos.eq),
            { radio: !<已隐藏>, checkbox: !<已隐藏>, file: !<已隐藏>, password: !<已隐藏>, image: !<已隐藏> }))
            b.pseudos[e] = B(e);
        for (e in { submit: !<已隐藏>, reset: !<已隐藏> }) b.pseudos[e] = _(e);
        function G() {}
        function Y(e, t) {
            var n,
                r,
                i,
                o,
                a,
                s,
                u,
                l = c[e + " "];
            if (l) return t ? <已隐藏> : l.slice(<已隐藏>);
            (a = e), (s = []), (u = b.preFilter);
            while (a) {
                for (o in ((n && !(r = y.exec(a))) ||
                (r && (a = a.slice(r[<已隐藏>].length) || a), s.push((i = []))),
                    (n = !<已隐藏>),
                (r = m.exec(a)) &&
                ((n = r.shift()),
                    i.push({ value: n, type: r[<已隐藏>].replace(ve, " ") }),
                    (a = a.slice(n.length))),
                    b.filter))
                    !(r = D[o].exec(a)) ||
                    (u[o] && !(r = u[o](r))) ||
                    ((n = r.shift()),
                        i.push({ value: n, type: o, matches: r }),
                        (a = a.slice(n.length)));
                if (!n) break;
            }
            return t ? a.length : a ? I.error(e) : c(e, s).slice(<已隐藏>);
        }
        function Q(e) {
            for (var t = <已隐藏>, n = e.length, r = ""; t <已隐藏> n; t++) r += e[t].value;
            return r;
        }
        function J(a, e, t) {
            var s = e.dir,
                u = e.next,
                l = u || s,
                c = t && "parentNode" === l,
                f = n++;
            return e.first
                ? function (e, t, n) {
                    while ((e = e[s])) if (<已隐藏> === e.nodeType || c) return a(e, t, n);
                    return !<已隐藏>;
                }
                : function (e, t, n) {
                    var r,
                        i,
                        o = [E, f];
                    if (n) {
                        while ((e = e[s]))
                            if ((<已隐藏> === e.nodeType || c) && a(e, t, n)) return !<已隐藏>;
                    } else
                        while ((e = e[s]))
                            if (<已隐藏> === e.nodeType || c)
                                if (((i = e[S] || (e[S] = {})), u && fe(e, u))) e = e[s] || e;
                                else {
                                    if ((r = i[l]) && r[<已隐藏>] === E && r[<已隐藏>] === f)
                                        return (o[<已隐藏>] = r[<已隐藏>]);
                                    if (((i[l] = o)[<已隐藏>] = a(e, t, n))) return !<已隐藏>;
                                }
                    return !<已隐藏>;
                };
        }
        function K(i) {
            return <已隐藏> <已隐藏> i.length
                ? function (e, t, n) {
                    var r = i.length;
                    while (r--) if (!i[r](e, t, n)) return !<已隐藏>;
                    return !<已隐藏>;
                }
                : i[<已隐藏>];
        }
        function Z(e, t, n, r, i) {
            for (var o, a = [], s = <已隐藏>, u = e.length, l = null != t; s <已隐藏> u; s++)
                (o = e[s]) && ((n && !n(o, r, i)) || (a.push(o), l && t.push(s)));
            return a;
        }
        function ee(d, h, g, v, y, e) {
            return (
                v && !v[S] && (v = ee(v)),
                y && !y[S] && (y = ee(y, e)),
                    F(function (e, t, n, r) {
                        var i,
                            o,
                            a,
                            s,
                            u = [],
                            l = [],
                            c = t.length,
                            f =
                                e ||
                                (function (e, t, n) {
                                    for (var r = <已隐藏>, i = t.length; r <已隐藏> i; r++) I(e, t[r], n);
                                    return n;
                                })(h || "*", n.nodeType ? [n] : n, []),
                            p = !d || (!e && h) ? f : Z(f, u, d, n, r);
                        if (
                            (g ? g(p, (s = y || (e ? d : c || v) ? [] : t), n, r) : (s = p), v)
                        ) {
                            (i = Z(s, l)), v(i, [], n, r), (o = i.length);
                            while (o--) (a = i[o]) && (s[l[o]] = !(p[l[o]] = a));
                        }
                        if (e) {
                            if (y || d) {
                                if (y) {
                                    (i = []), (o = s.length);
                                    while (o--) (a = s[o]) && i.push((p[o] = a));
                                    y(null, (s = []), i, r);
                                }
                                o = s.length;
                                while (o--)
                                    (a = s[o]) &&
                                    -<已隐藏> <已隐藏> (i = y ? se.call(e, a) : u[o]) &&
                                    (e[i] = !(t[i] = a));
                            }
                        } else (s = Z(s === t ? s.splice(c, s.length) : s)), y ? y(null, t, s, r) : k.apply(t, s);
                    })
            );
        }
        function te(e) {
            for (
                var i,
                    t,
                    n,
                    r = e.length,
                    o = b.relative[e[<已隐藏>].type],
                    a = o || b.relative[" "],
                    s = o ? <已隐藏> : <已隐藏>,
                    u = J(
                        function (e) {
                            return e === i;
                        },
                        a,
                        !<已隐藏>
                    ),
                    l = J(
                        function (e) {
                            return -<已隐藏> <已隐藏> se.call(i, e);
                        },
                        a,
                        !<已隐藏>
                    ),
                    c = [
                        function (e, t, n) {
                            var r =
                                (!o && (n || t != w)) ||
                                ((i = t).nodeType ? u(e, t, n) : l(e, t, n));
                            return (i = null), r;
                        },
                    ];
                s <已隐藏> r;
                s++
            )
                if ((t = b.relative[e[s].type])) c = [J(K(c), t)];
                else {
                    if ((t = b.filter[e[s].type].apply(null, e[s].matches))[S]) {
                        for (n = ++s; n <已隐藏> r; n++) if (b.relative[e[n].type]) break;
                        return ee(
                            <已隐藏> <已隐藏> s && K(c),
                            <已隐藏> <已隐藏> s &&
                            Q(
                                e
                                    .slice(<已隐藏>, s - <已隐藏>)
                                    .concat({ value: " " === e[s - <已隐藏>].type ? "*" : "" })
                            ).replace(ve, "$<已隐藏>已隐藏>"),
                            t,
                            s <已隐藏> n && te(e.slice(s, n)),
                            n <已隐藏> r && te((e = e.slice(n))),
                            n <已隐藏> r && Q(e)
                        );
                    }
                    c.push(t);
                }
            return K(c);
        }
        function ne(e, t) {
            var n,
                v,
                y,
                m,
                x,
                r,
                i = [],
                o = [],
                a = u[e + " "];
            if (!a) {
                t || (t = Y(e)), (n = t.length);
                while (n--) (a = te(t[n]))[S] ? i.push(a) : o.push(a);
                (a = u(
                    e,
                    ((v = o),
                        (m = <已隐藏> <已隐藏> (y = i).length),
                        (x = <已隐藏> <已隐藏> v.length),
                        (r = function (e, t, n, r, i) {
                            var o,
                                a,
                                s,
                                u = <已隐藏>,
                                l = "<已隐藏>已隐藏>",
                                c = e && [],
                                f = [],
                                p = w,
                                d = e || (x && b.find.TAG("*", i)),
                                h = (E += null == p ? <已隐藏> : Math.random() || <已隐藏>.<已隐藏>),
                                g = d.length;
                            for (
                                i && (w = t == T || t || i);
                                l !== g && null != (o = d[l]);
                                l++
                            ) {
                                if (x && o) {
                                    (a = <已隐藏>), t || o.ownerDocument == T || (V(o), (n = !C));
                                    while ((s = v[a++]))
                                        if (s(o, t || T, n)) {
                                            k.call(r, o);
                                            break;
                                        }
                                    i && (E = h);
                                }
                                m && ((o = !s && o) && u--, e && c.push(o));
                            }
                            if (((u += l), m && l !== u)) {
                                a = <已隐藏>;
                                while ((s = y[a++])) s(c, f, t, n);
                                if (e) {
                                    if (<已隐藏> <已隐藏> u) while (l--) c[l] || f[l] || (f[l] = pe.call(r));
                                    f = Z(f);
                                }
                                k.apply(r, f),
                                i && !e && <已隐藏> <已隐藏> f.length && <已隐藏> <已隐藏> u + y.length && ce.uniqueSort(r);
                            }
                            return i && ((E = h), (w = p)), c;
                        }),
                        m ? F(r) : r)
                )).selector = e;
            }
            return a;
        }
        function re(e, t, n, r) {
            var i,
                o,
                a,
                s,
                u,
                l = "function" == typeof e && e,
                c = !r && Y((e = l.selector || e));
            if (((n = n || []), <已隐藏> === c.length)) {
                if (
                    <已隐藏> <已隐藏> (o = c[<已隐藏>] = c[<已隐藏>].slice(<已隐藏>)).length &&
                    "ID" === (a = o[<已隐藏>]).type &&
                    9 === t.nodeType &&
                    C &&
                    b.relative[o[<已隐藏>].type]
                ) {
                    if (!(t = (b.find.ID(a.matches[<已隐藏>].replace(O, P), t) || [])[<已隐藏>]))
                        return n;
                    l && (t = t.parentNode), (e = e.slice(o.shift().value.length));
                }
                i = D.needsContext.test(e) ? <已隐藏> : o.length;
                while (i--) {
                    if (((a = o[i]), b.relative[(s = a.type)])) break;
                    if (
                        (u = b.find[s]) &&
                        (r = u(
                            a.matches[<已隐藏>].replace(O, P),
                            (H.test(o[<已隐藏>].type) && z(t.parentNode)) || t
                        ))
                    ) {
                        if ((o.splice(i, <已隐藏>), !(e = r.length && Q(o))))
                            return k.apply(n, r), n;
                        break;
                    }
                }
            }
            return (
                (l || ne(e, c))(r, t, !C, n, !t || (H.test(e) && z(t.parentNode)) || t),
                    n
            );
        }
        (G.prototype = b.filters = b.pseudos),
            (b.setFilters = new G()),
            (le.sortStable = S.split("").sort(l).join("") === S),
            V(),
            (le.sortDetached = $(function (e) {
                return <已隐藏> & e.compareDocumentPosition(T.createElement("fieldset"));
            })),
            (ce.find = I),
            (ce.expr[":"] = ce.expr.pseudos),
            (ce.unique = ce.uniqueSort),
            (I.compile = ne),
            (I.select = re),
            (I.setDocument = V),
            (I.escape = ce.escapeSelector),
            (I.getText = ce.text),
            (I.isXML = ce.isXMLDoc),
            (I.selectors = ce.expr),
            (I.support = ce.support),
            (I.uniqueSort = ce.uniqueSort);
    })();
    var d = function (e, t, n) {
            var r = [],
                i = void <已隐藏> !== n;
            while ((e = e[t]) && 9 !== e.nodeType)
                if (<已隐藏> === e.nodeType) {
                    if (i && ce(e).is(n)) break;
                    r.push(e);
                }
            return r;
        },
        h = function (e, t) {
            for (var n = []; e; e = e.nextSibling)
                <已隐藏> === e.nodeType && e !== t && n.push(e);
            return n;
        },
        b = ce.expr.match.needsContext,
        w = /^<已隐藏>([a-z][^\/\<已隐藏>>:\x<已隐藏><已隐藏>\t\r\n\f]*)[\x<已隐藏><已隐藏>\t\r\n\f]*\/?>(?:<已隐藏>\/\<已隐藏>>|)$/i;
    function T(e, n, r) {
        return v(n)
            ? ce.grep(e, function (e, t) {
                return !!n.call(e, t, e) !== r;
            })
            : n.nodeType
                ? ce.grep(e, function (e) {
                    return (e === n) !== r;
                })
                : "string" != typeof n
                    ? ce.grep(e, function (e) {
                        return -<已隐藏> <已隐藏> se.call(n, e) !== r;
                    })
                    : ce.filter(n, e, r);
    }
    (ce.filter = function (e, t, n) {
        var r = t[<已隐藏>];
        return (
            n && (e = ":not(" + e + ")"),
                <已隐藏> === t.length && <已隐藏> === r.nodeType
                    ? ce.find.matchesSelector(r, e)
                        ? [r]
                        : []
                    : ce.find.matches(
                        e,
                        ce.grep(t, function (e) {
                            return <已隐藏> === e.nodeType;
                        })
                    )
        );
    }),
        ce.fn.extend({
            find: function (e) {
                var t,
                    n,
                    r = this.length,
                    i = this;
                if ("string" != typeof e)
                    return this.pushStack(
                        ce(e).filter(function () {
                            for (t = <已隐藏>; t <已隐藏> r; t++) if (ce.contains(i[t], this)) return !<已隐藏>;
                        })
                    );
                for (n = this.pushStack([]), t = <已隐藏>; t <已隐藏> r; t++) ce.find(e, i[t], n);
                return <已隐藏> <已隐藏> r ? ce.uniqueSort(n) : n;
            },
            filter: function (e) {
                return this.pushStack(T(this, e || [], !<已隐藏>));
            },
            not: function (e) {
                return this.pushStack(T(this, e || [], !<已隐藏>));
            },
            is: function (e) {
                return !!T(
                    this,
                    "string" == typeof e && b.test(e) ? ce(e) : e || [],
                    !<已隐藏>
                ).length;
            },
        });
    var k,
        S = /^(?:\s*(<已隐藏>[\w\W]+>)[^>]*|#([\w-]+))$/;
    ((ce.fn.init = function (e, t, n) {
        var r, i;
        if (!e) return this;
        if (((n = n || k), "string" == typeof e)) {
            if (
                !(r =
                    "<已隐藏>已隐藏>" === e[<已隐藏>] && ">" === e[e.length - <已隐藏>] && <已隐藏> <已隐藏>= e.length
                        ? [null, e, null]
                        : S.exec(e)) ||
                (!r[<已隐藏>] && t)
            )
                return !t || t.jquery ? (t || n).find(e) : this.constructor(t).find(e);
            if (r[<已隐藏>]) {
                if (
                    ((t = t instanceof ce ? t[<已隐藏>] : t),
                        ce.merge(
                            this,
                            ce.parseHTML(r[<已隐藏>], t && t.nodeType ? t.ownerDocument || t : C, !<已隐藏>)
                        ),
                    w.test(r[<已隐藏>]) && ce.isPlainObject(t))
                )
                    for (r in t) v(this[r]) ? this[r](t[r]) : this.attr(r, t[r]);
                return this;
            }
            return (
                (i = C.getElementById(r[<已隐藏>])) && ((this[<已隐藏>] = i), (this.length = <已隐藏>)), this
            );
        }
        return e.nodeType
            ? ((this[<已隐藏>] = e), (this.length = <已隐藏>), this)
            : v(e)
                ? void <已隐藏> !== n.ready
                    ? n.ready(e)
                    : e(ce)
                : ce.makeArray(e, this);
    }).prototype = ce.fn),
        (k = ce(C));
    var E = /^(?:parents|prev(?:Until|All))/,
        j = { children: !<已隐藏>, contents: !<已隐藏>, next: !<已隐藏>, prev: !<已隐藏> };
    function A(e, t) {
        while ((e = e[t]) && <已隐藏> !== e.nodeType);
        return e;
    }
    ce.fn.extend({
        has: function (e) {
            var t = ce(e, this),
                n = t.length;
            return this.filter(function () {
                for (var e = <已隐藏>; e <已隐藏> n; e++) if (ce.contains(this, t[e])) return !<已隐藏>;
            });
        },
        closest: function (e, t) {
            var n,
                r = <已隐藏>,
                i = this.length,
                o = [],
                a = "string" != typeof e && ce(e);
            if (!b.test(e))
                for (; r <已隐藏> i; r++)
                    for (n = this[r]; n && n !== t; n = n.parentNode)
                        if (
                            n.nodeType <已隐藏> <已隐藏><已隐藏> &&
                            (a
                                ? -<已隐藏> <已隐藏> a.index(n)
                                : <已隐藏> === n.nodeType && ce.find.matchesSelector(n, e))
                        ) {
                            o.push(n);
                            break;
                        }
            return this.pushStack(<已隐藏> <已隐藏> o.length ? ce.uniqueSort(o) : o);
        },
        index: function (e) {
            return e
                ? "string" == typeof e
                    ? se.call(ce(e), this[<已隐藏>])
                    : se.call(this, e.jquery ? e[<已隐藏>] : e)
                : this[<已隐藏>] && this[<已隐藏>].parentNode
                    ? this.first().prevAll().length
                    : -<已隐藏>;
        },
        add: function (e, t) {
            return this.pushStack(ce.uniqueSort(ce.merge(this.get(), ce(e, t))));
        },
        addBack: function (e) {
            return this.add(null == e ? this.prevObject : this.prevObject.filter(e));
        },
    }),
        ce.each(
            {
                parent: function (e) {
                    var t = e.parentNode;
                    return t && <已隐藏><已隐藏> !== t.nodeType ? t : null;
                },
                parents: function (e) {
                    return d(e, "parentNode");
                },
                parentsUntil: function (e, t, n) {
                    return d(e, "parentNode", n);
                },
                next: function (e) {
                    return A(e, "nextSibling");
                },
                prev: function (e) {
                    return A(e, "previousSibling");
                },
                nextAll: function (e) {
                    return d(e, "nextSibling");
                },
                prevAll: function (e) {
                    return d(e, "previousSibling");
                },
                nextUntil: function (e, t, n) {
                    return d(e, "nextSibling", n);
                },
                prevUntil: function (e, t, n) {
                    return d(e, "previousSibling", n);
                },
                siblings: function (e) {
                    return h((e.parentNode || {}).firstChild, e);
                },
                children: function (e) {
                    return h(e.firstChild);
                },
                contents: function (e) {
                    return null != e.contentDocument && r(e.contentDocument)
                        ? e.contentDocument
                        : (fe(e, "template") && (e = e.content || e),
                            ce.merge([], e.childNodes));
                },
            },
            function (r, i) {
                ce.fn[r] = function (e, t) {
                    var n = ce.map(this, i, e);
                    return (
                        "Until" !== r.slice(-5) && (t = e),
                        t && "string" == typeof t && (n = ce.filter(t, n)),
                        <已隐藏> <已隐藏> this.length &&
                        (j[r] || ce.uniqueSort(n), E.test(r) && n.reverse()),
                            this.pushStack(n)
                    );
                };
            }
        );
    var D = /[^\x<已隐藏><已隐藏>\t\r\n\f]+/g;
    function N(e) {
        return e;
    }
    function q(e) {
        throw e;
    }
    function L(e, t, n, r) {
        var i;
        try {
            e && v((i = e.promise))
                ? i.call(e).done(t).fail(n)
                : e && v((i = e.then))
                    ? i.call(e, t, n)
                    : t.apply(void <已隐藏>, [e].slice(r));
        } catch (e) {
            n.apply(void <已隐藏>, [e]);
        }
    }
    (ce.Callbacks = function (r) {
        var e, n;
        r =
            "string" == typeof r
                ? ((e = r),
                    (n = {}),
                    ce.each(e.match(D) || [], function (e, t) {
                        n[t] = !<已隐藏>;
                    }),
                    n)
                : ce.extend({}, r);
        var i,
            t,
            o,
            a,
            s = [],
            u = [],
            l = -<已隐藏>,
            c = function () {
                for (a = a || r.once, o = i = !<已隐藏>; u.length; l = -<已隐藏>) {
                    t = u.shift();
                    while (++l <已隐藏> s.length)
                        !<已隐藏> === s[l].apply(t[<已隐藏>], t[<已隐藏>]) &&
                        r.stopOnFalse &&
                        ((l = s.length), (t = !<已隐藏>));
                }
                r.memory || (t = !<已隐藏>), (i = !<已隐藏>), a && (s = t ? [] : "");
            },
            f = {
                add: function () {
                    return (
                        s &&
                        (t && !i && ((l = s.length - <已隐藏>), u.push(t)),
                            (function n(e) {
                                ce.each(e, function (e, t) {
                                    v(t)
                                        ? (r.unique && f.has(t)) || s.push(t)
                                        : t && t.length && "string" !== x(t) && n(t);
                                });
                            })(arguments),
                        t && !i && c()),
                            this
                    );
                },
                remove: function () {
                    return (
                        ce.each(arguments, function (e, t) {
                            var n;
                            while (-<已隐藏> <已隐藏> (n = ce.inArray(t, s, n)))
                                s.splice(n, <已隐藏>), n <已隐藏>= l && l--;
                        }),
                            this
                    );
                },
                has: function (e) {
                    return e ? -<已隐藏> <已隐藏> ce.inArray(e, s) : <已隐藏> <已隐藏> s.length;
                },
                empty: function () {
                    return s && (s = []), this;
                },
                disable: function () {
                    return (a = u = []), (s = t = ""), this;
                },
                disabled: function () {
                    return !s;
                },
                lock: function () {
                    return (a = u = []), t || i || (s = t = ""), this;
                },
                locked: function () {
                    return !!a;
                },
                fireWith: function (e, t) {
                    return (
                        a ||
                        ((t = [e, (t = t || []).slice ? t.slice() : t]),
                            u.push(t),
                        i || c()),
                            this
                    );
                },
                fire: function () {
                    return f.fireWith(this, arguments), this;
                },
                fired: function () {
                    return !!o;
                },
            };
        return f;
    }),
        ce.extend({
            Deferred: function (e) {
                var o = [
                        [
                            "notify",
                            "progress",
                            ce.Callbacks("memory"),
                            ce.Callbacks("memory"),
                            <已隐藏>,
                        ],
                        [
                            "resolve",
                            "done",
                            ce.Callbacks("once memory"),
                            ce.Callbacks("once memory"),
                            <已隐藏>,
                            "resolved",
                        ],
                        [
                            "reject",
                            "fail",
                            ce.Callbacks("once memory"),
                            ce.Callbacks("once memory"),
                            <已隐藏>,
                            "rejected",
                        ],
                    ],
                    i = "pending",
                    a = {
                        state: function () {
                            return i;
                        },
                        always: function () {
                            return s.done(arguments).fail(arguments), this;
                        },
                        catch: function (e) {
                            return a.then(null, e);
                        },
                        pipe: function () {
                            var i = arguments;
                            return ce
                                .Deferred(function (r) {
                                    ce.each(o, function (e, t) {
                                        var n = v(i[t[4]]) && i[t[4]];
                                        s[t[<已隐藏>]](function () {
                                            var e = n && n.apply(this, arguments);
                                            e && v(e.promise)
                                                ? e
                                                    .promise()
                                                    .progress(r.notify)
                                                    .done(r.resolve)
                                                    .fail(r.reject)
                                                : r[t[<已隐藏>] + "With"](this, n ? [e] : arguments);
                                        });
                                    }),
                                        (i = null);
                                })
                                .promise();
                        },
                        then: function (t, n, r) {
                            var u = <已隐藏>;
                            function l(i, o, a, s) {
                                return function () {
                                    var n = this,
                                        r = arguments,
                                        e = function () {
                                            var e, t;
                                            if (!(i <已隐藏> u)) {
                                                if ((e = a.apply(n, r)) === o.promise())
                                                    throw new TypeError("Thenable self-resolution");
                                                (t =
                                                    e &&
                                                    ("object" == typeof e || "function" == typeof e) &&
                                                    e.then),
                                                    v(t)
                                                        ? s
                                                            ? t.call(e, l(u, o, N, s), l(u, o, q, s))
                                                            : (u++,
                                                                t.call(
                                                                    e,
                                                                    l(u, o, N, s),
                                                                    l(u, o, q, s),
                                                                    l(u, o, N, o.notifyWith)
                                                                ))
                                                        : (a !== N && ((n = void <已隐藏>), (r = [e])),
                                                            (s || o.resolveWith)(n, r));
                                            }
                                        },
                                        t = s
                                            ? e
                                            : function () {
                                                try {
                                                    e();
                                                } catch (e) {
                                                    ce.Deferred.exceptionHook &&
                                                    ce.Deferred.exceptionHook(e, t.error),
                                                    u <已隐藏>= i + <已隐藏> &&
                                                    (a !== q && ((n = void <已隐藏>), (r = [e])),
                                                        o.rejectWith(n, r));
                                                }
                                            };
                                    i
                                        ? t()
                                        : (ce.Deferred.getErrorHook
                                            ? (t.error = ce.Deferred.getErrorHook())
                                            : ce.Deferred.getStackHook &&
                                            (t.error = ce.Deferred.getStackHook()),
                                            ie.setTimeout(t));
                                };
                            }
                            return ce
                                .Deferred(function (e) {
                                    o[<已隐藏>][<已隐藏>].add(l(<已隐藏>, e, v(r) ? r : N, e.notifyWith)),
                                        o[<已隐藏>][<已隐藏>].add(l(<已隐藏>, e, v(t) ? t : N)),
                                        o[<已隐藏>][<已隐藏>].add(l(<已隐藏>, e, v(n) ? n : q));
                                })
                                .promise();
                        },
                        promise: function (e) {
                            return null != e ? ce.extend(e, a) : a;
                        },
                    },
                    s = {};
                return (
                    ce.each(o, function (e, t) {
                        var n = t[<已隐藏>],
                            r = t[5];
                        (a[t[<已隐藏>]] = n.add),
                        r &&
                        n.add(
                            function () {
                                i = r;
                            },
                            o[<已隐藏> - e][<已隐藏>].disable,
                            o[<已隐藏> - e][<已隐藏>].disable,
                            o[<已隐藏>][<已隐藏>].lock,
                            o[<已隐藏>][<已隐藏>].lock
                        ),
                            n.add(t[<已隐藏>].fire),
                            (s[t[<已隐藏>]] = function () {
                                return (
                                    s[t[<已隐藏>] + "With"](this === s ? void <已隐藏> : this, arguments), this
                                );
                            }),
                            (s[t[<已隐藏>] + "With"] = n.fireWith);
                    }),
                        a.promise(s),
                    e && e.call(s, s),
                        s
                );
            },
            when: function (e) {
                var n = arguments.length,
                    t = n,
                    r = Array(t),
                    i = ae.call(arguments),
                    o = ce.Deferred(),
                    a = function (t) {
                        return function (e) {
                            (r[t] = this),
                                (i[t] = <已隐藏> <已隐藏> arguments.length ? ae.call(arguments) : e),
                            --n || o.resolveWith(r, i);
                        };
                    };
                if (
                    n <已隐藏>= <已隐藏> &&
                    (L(e, o.done(a(t)).resolve, o.reject, !n),
                    "pending" === o.state() || v(i[t] && i[t].then))
                )
                    return o.then();
                while (t--) L(i[t], a(t), o.reject);
                return o.promise();
            },
        });
    var H = /^(Eval|Internal|Range|Reference|Syntax|Type|URI)Error$/;
    (ce.Deferred.exceptionHook = function (e, t) {
        ie.console &&
        ie.console.warn &&
        e &&
        H.test(e.name) &&
        ie.console.warn("jQuery.Deferred exception: " + e.message, e.stack, t);
    }),
        (ce.readyException = function (e) {
            ie.setTimeout(function () {
                throw e;
            });
        });
    var O = ce.Deferred();
    function P() {
        C.removeEventListener("DOMContentLoaded", P),
            ie.removeEventListener("load", P),
            ce.ready();
    }
    (ce.fn.ready = function (e) {
        return (
            O.then(e)["catch"](function (e) {
                ce.readyException(e);
            }),
                this
        );
    }),
        ce.extend({
            isReady: !<已隐藏>,
            readyWait: <已隐藏>,
            ready: function (e) {
                (!<已隐藏> === e ? --ce.readyWait : ce.isReady) ||
                ((ce.isReady = !<已隐藏>) !== e && <已隐藏> <已隐藏> --ce.readyWait) ||
                O.resolveWith(C, [ce]);
            },
        }),
        (ce.ready.then = O.then),
        "complete" === C.readyState ||
        ("loading" !== C.readyState && !C.documentElement.doScroll)
            ? ie.setTimeout(ce.ready)
            : (C.addEventListener("DOMContentLoaded", P),
                ie.addEventListener("load", P));
    var R = function (e, t, n, r, i, o, a) {
            var s = <已隐藏>,
                u = e.length,
                l = null == n;
            if ("object" === x(n))
                for (s in ((i = !<已隐藏>), n)) R(e, t, s, n[s], !<已隐藏>, o, a);
            else if (
                void <已隐藏> !== r &&
                ((i = !<已隐藏>),
                v(r) || (a = !<已隐藏>),
                l &&
                (a
                    ? (t.call(e, r), (t = null))
                    : ((l = t),
                        (t = function (e, t, n) {
                            return l.call(ce(e), n);
                        }))),
                    t)
            )
                for (; s <已隐藏> u; s++) t(e[s], n, a ? r : r.call(e[s], s, t(e[s], n)));
            return i ? e : l ? t.call(e) : u ? t(e[<已隐藏>], n) : o;
        },
        M = /^-ms-/,
        I = /-([a-z])/g;
    function W(e, t) {
        return t.toUpperCase();
    }
    function F(e) {
        return e.replace(M, "ms-").replace(I, W);
    }
    var $ = function (e) {
        return <已隐藏> === e.nodeType || 9 === e.nodeType || !+e.nodeType;
    };
    function B() {
        this.expando = ce.expando + B.uid++;
    }
    (B.uid = <已隐藏>),
        (B.prototype = {
            cache: function (e) {
                var t = e[this.expando];
                return (
                    t ||
                    ((t = {}),
                    $(e) &&
                    (e.nodeType
                        ? (e[this.expando] = t)
                        : Object.defineProperty(e, this.expando, {
                            value: t,
                            configurable: !<已隐藏>,
                        }))),
                        t
                );
            },
            set: function (e, t, n) {
                var r,
                    i = this.cache(e);
                if ("string" == typeof t) i[F(t)] = n;
                else for (r in t) i[F(r)] = t[r];
                return i;
            },
            get: function (e, t) {
                return void <已隐藏> === t
                    ? this.cache(e)
                    : e[this.expando] && e[this.expando][F(t)];
            },
            access: function (e, t, n) {
                return void <已隐藏> === t || (t && "string" == typeof t && void <已隐藏> === n)
                    ? this.get(e, t)
                    : (this.set(e, t, n), void <已隐藏> !== n ? n : t);
            },
            remove: function (e, t) {
                var n,
                    r = e[this.expando];
                if (void <已隐藏> !== r) {
                    if (void <已隐藏> !== t) {
                        n = (t = Array.isArray(t)
                            ? t.map(F)
                            : (t = F(t)) in r
                                ? [t]
                                : t.match(D) || []).length;
                        while (n--) delete r[t[n]];
                    }
                    (void <已隐藏> === t || ce.isEmptyObject(r)) &&
                    (e.nodeType ? (e[this.expando] = void <已隐藏>) : delete e[this.expando]);
                }
            },
            hasData: function (e) {
                var t = e[this.expando];
                return void <已隐藏> !== t && !ce.isEmptyObject(t);
            },
        });
    var _ = new B(),
        X = new B(),
        U = /^(?:\{[\w\W]*\}|\[[\w\W]*\])$/,
        z = /[A-Z]/g;
    function V(e, t, n) {
        var r, i;
        if (void <已隐藏> === n && <已隐藏> === e.nodeType)
            if (
                ((r = "data-" + t.replace(z, "-$&").toLowerCase()),
                "string" == typeof (n = e.getAttribute(r)))
            ) {
                try {
                    n =
                        "true" === (i = n) ||
                        ("false" !== i &&
                            ("null" === i
                                ? null
                                : i === +i + ""
                                    ? +i
                                    : U.test(i)
                                        ? JSON.parse(i)
                                        : i));
                } catch (e) {}
                X.set(e, t, n);
            } else n = void <已隐藏>;
        return n;
    }
    ce.extend({
        hasData: function (e) {
            return X.hasData(e) || _.hasData(e);
        },
        data: function (e, t, n) {
            return X.access(e, t, n);
        },
        removeData: function (e, t) {
            X.remove(e, t);
        },
        _data: function (e, t, n) {
            return _.access(e, t, n);
        },
        _removeData: function (e, t) {
            _.remove(e, t);
        },
    }),
        ce.fn.extend({
            data: function (n, e) {
                var t,
                    r,
                    i,
                    o = this[<已隐藏>],
                    a = o && o.attributes;
                if (void <已隐藏> === n) {
                    if (
                        this.length &&
                        ((i = X.get(o)), <已隐藏> === o.nodeType && !_.get(o, "hasDataAttrs"))
                    ) {
                        t = a.length;
                        while (t--)
                            a[t] &&
                            <已隐藏> === (r = a[t].name).indexOf("data-") &&
                            ((r = F(r.slice(5))), V(o, r, i[r]));
                        _.set(o, "hasDataAttrs", !<已隐藏>);
                    }
                    return i;
                }
                return "object" == typeof n
                    ? this.each(function () {
                        X.set(this, n);
                    })
                    : R(
                        this,
                        function (e) {
                            var t;
                            if (o && void <已隐藏> === e)
                                return void <已隐藏> !== (t = X.get(o, n))
                                    ? t
                                    : void <已隐藏> !== (t = V(o, n))
                                        ? t
                                        : void <已隐藏>;
                            this.each(function () {
                                X.set(this, n, e);
                            });
                        },
                        null,
                        e,
                        <已隐藏> <已隐藏> arguments.length,
                        null,
                        !<已隐藏>
                    );
            },
            removeData: function (e) {
                return this.each(function () {
                    X.remove(this, e);
                });
            },
        }),
        ce.extend({
            queue: function (e, t, n) {
                var r;
                if (e)
                    return (
                        (t = (t || "fx") + "queue"),
                            (r = _.get(e, t)),
                        n &&
                        (!r || Array.isArray(n)
                            ? (r = _.access(e, t, ce.makeArray(n)))
                            : r.push(n)),
                        r || []
                    );
            },
            dequeue: function (e, t) {
                t = t || "fx";
                var n = ce.queue(e, t),
                    r = n.length,
                    i = n.shift(),
                    o = ce._queueHooks(e, t);
                "inprogress" === i && ((i = n.shift()), r--),
                i &&
                ("fx" === t && n.unshift("inprogress"),
                    delete o.stop,
                    i.call(
                        e,
                        function () {
                            ce.dequeue(e, t);
                        },
                        o
                    )),
                !r && o && o.empty.fire();
            },
            _queueHooks: function (e, t) {
                var n = t + "queueHooks";
                return (
                    _.get(e, n) ||
                    _.access(e, n, {
                        empty: ce.Callbacks("once memory").add(function () {
                            _.remove(e, [t + "queue", n]);
                        }),
                    })
                );
            },
        }),
        ce.fn.extend({
            queue: function (t, n) {
                var e = <已隐藏>;
                return (
                    "string" != typeof t && ((n = t), (t = "fx"), e--),
                        arguments.length <已隐藏> e
                            ? ce.queue(this[<已隐藏>], t)
                            : void <已隐藏> === n
                                ? this
                                : this.each(function () {
                                    var e = ce.queue(this, t, n);
                                    ce._queueHooks(this, t),
                                    "fx" === t && "inprogress" !== e[<已隐藏>] && ce.dequeue(this, t);
                                })
                );
            },
            dequeue: function (e) {
                return this.each(function () {
                    ce.dequeue(this, e);
                });
            },
            clearQueue: function (e) {
                return this.queue(e || "fx", []);
            },
            promise: function (e, t) {
                var n,
                    r = <已隐藏>,
                    i = ce.Deferred(),
                    o = this,
                    a = this.length,
                    s = function () {
                        --r || i.resolveWith(o, [o]);
                    };
                "string" != typeof e && ((t = e), (e = void <已隐藏>)), (e = e || "fx");
                while (a--)
                    (n = _.get(o[a], e + "queueHooks")) &&
                    n.empty &&
                    (r++, n.empty.add(s));
                return s(), i.promise(t);
            },
        });
    var G = /[+-]?(?:\d*\.|)\d+(?:[eE][+-]?\d+|)/.source,
        Y = new RegExp("^(?:([+-])=|)(" + G + ")([a-z%]*)$", "i"),
        Q = ["Top", "Right", "Bottom", "Left"],
        J = C.documentElement,
        K = function (e) {
            return ce.contains(e.ownerDocument, e);
        },
        Z = { composed: !<已隐藏> };
    J.getRootNode &&
    (K = function (e) {
        return (
            ce.contains(e.ownerDocument, e) || e.getRootNode(Z) === e.ownerDocument
        );
    });
    var ee = function (e, t) {
        return (
            "none" === (e = t || e).style.display ||
            ("" === e.style.display && K(e) && "none" === ce.css(e, "display"))
        );
    };
    function te(e, t, n, r) {
        var i,
            o,
            a = <已隐藏><已隐藏>,
            s = r
                ? function () {
                    return r.cur();
                }
                : function () {
                    return ce.css(e, t, "");
                },
            u = s(),
            l = (n && n[<已隐藏>]) || (ce.cssNumber[t] ? "" : "px"),
            c =
                e.nodeType &&
                (ce.cssNumber[t] || ("px" !== l && +u)) &&
                Y.exec(ce.css(e, t));
        if (c && c[<已隐藏>] !== l) {
            (u /= <已隐藏>), (l = l || c[<已隐藏>]), (c = +u || <已隐藏>);
            while (a--)
                ce.style(e, t, c + l),
                (<已隐藏> - o) * (<已隐藏> - (o = s() / u || <已隐藏>.5)) <已隐藏>= <已隐藏> && (a = <已隐藏>),
                    (c /= o);
            (c *= <已隐藏>), ce.style(e, t, c + l), (n = n || []);
        }
        return (
            n &&
            ((c = +c || +u || <已隐藏>),
                (i = n[<已隐藏>] ? c + (n[<已隐藏>] + <已隐藏>) * n[<已隐藏>] : +n[<已隐藏>]),
            r && ((r.unit = l), (r.start = c), (r.end = i))),
                i
        );
    }
    var ne = {};
    function re(e, t) {
        for (var n, r, i, o, a, s, u, l = [], c = <已隐藏>, f = e.length; c <已隐藏> f; c++)
            (r = e[c]).style &&
            ((n = r.style.display),
                t
                    ? ("none" === n &&
                    ((l[c] = _.get(r, "display") || null),
                    l[c] || (r.style.display = "")),
                    "" === r.style.display &&
                    ee(r) &&
                    (l[c] =
                        ((u = a = o = void <已隐藏>),
                            (a = (i = r).ownerDocument),
                            (s = i.nodeName),
                        (u = ne[s]) ||
                        ((o = a.body.appendChild(a.createElement(s))),
                            (u = ce.css(o, "display")),
                            o.parentNode.removeChild(o),
                        "none" === u && (u = "block"),
                            (ne[s] = u)))))
                    : "none" !== n && ((l[c] = "none"), _.set(r, "display", n)));
        for (c = <已隐藏>; c <已隐藏> f; c++) null != l[c] && (e[c].style.display = l[c]);
        return e;
    }
    ce.fn.extend({
        show: function () {
            return re(this, !<已隐藏>);
        },
        hide: function () {
            return re(this);
        },
        toggle: function (e) {
            return "<已隐藏>已隐藏>" == typeof e
                ? e
                    ? this.show()
                    : this.hide()
                : this.each(function () {
                    ee(this) ? ce(this).show() : ce(this).hide();
                });
        },
    });
    var xe,
        be,
        we = /^(?:checkbox|radio)$/i,
        Te = /<已隐藏>([a-z][^\/\<已隐藏>>\x<已隐藏><已隐藏>\t\r\n\f]*)/i,
        Ce = /^$|^module$|\/(?:java|ecma)script/i;
    (xe = C.createDocumentFragment().appendChild(C.createElement("div"))),
        (be = C.createElement("input")).setAttribute("type", "radio"),
        be.setAttribute("checked", "checked"),
        be.setAttribute("name", "t"),
        xe.appendChild(be),
        (le.checkClone = xe.cloneNode(!<已隐藏>).cloneNode(!<已隐藏>).lastChild.checked),
        (xe.innerHTML = "<已隐藏>已隐藏>textarea>x<已隐藏>已隐藏>/textarea>"),
        (le.noCloneChecked = !!xe.cloneNode(!<已隐藏>).lastChild.defaultValue),
        (xe.innerHTML = "<已隐藏>已隐藏>option><已隐藏>已隐藏>/option>"),
        (le.option = !!xe.lastChild);
    var ke = {
        thead: [<已隐藏>, "<已隐藏>已隐藏>table>", "<已隐藏>已隐藏>/table>"],
        col: [<已隐藏>, "<已隐藏>已隐藏>table><已隐藏>已隐藏>colgroup>", "<已隐藏>已隐藏>/colgroup><已隐藏>已隐藏>/table>"],
        tr: [<已隐藏>, "<已隐藏>已隐藏>table><已隐藏>已隐藏>tbody>", "<已隐藏>已隐藏>/tbody><已隐藏>已隐藏>/table>"],
        td: [<已隐藏>, "<已隐藏>已隐藏>table><已隐藏>已隐藏>tbody><已隐藏>已隐藏>tr>", "<已隐藏>已隐藏>/tr><已隐藏>已隐藏>/tbody><已隐藏>已隐藏>/table>"],
        _default: [<已隐藏>, "", ""],
    };
    function Se(e, t) {
        var n;
        return (
            (n =
                "undefined" != typeof e.getElementsByTagName
                    ? e.getElementsByTagName(t || "*")
                    : "undefined" != typeof e.querySelectorAll
                        ? e.querySelectorAll(t || "*")
                        : []),
                void <已隐藏> === t || (t && fe(e, t)) ? ce.merge([e], n) : n
        );
    }
    function Ee(e, t) {
        for (var n = <已隐藏>, r = e.length; n <已隐藏> r; n++)
            _.set(e[n], "globalEval", !t || _.get(t[n], "globalEval"));
    }
    (ke.tbody = ke.tfoot = ke.colgroup = ke.caption = ke.thead),
        (ke.th = ke.td),
    le.option ||
    (ke.optgroup = ke.option =
        [<已隐藏>, "<已隐藏>已隐藏>select multiple='multiple'>", "<已隐藏>已隐藏>/select>"]);
    var je = /<已隐藏>|&#?\w+;/;
    function Ae(e, t, n, r, i) {
        for (
            var o,
                a,
                s,
                u,
                l,
                c,
                f = t.createDocumentFragment(),
                p = [],
                d = <已隐藏>,
                h = e.length;
            d <已隐藏> h;
            d++
        )
            if ((o = e[d]) || <已隐藏> === o)
                if ("object" === x(o)) ce.merge(p, o.nodeType ? [o] : o);
                else if (je.test(o)) {
                    (a = a || f.appendChild(t.createElement("div"))),
                        (s = (Te.exec(o) || ["", ""])[<已隐藏>].toLowerCase()),
                        (u = ke[s] || ke._default),
                        (a.innerHTML = u[<已隐藏>] + ce.htmlPrefilter(o) + u[<已隐藏>]),
                        (c = u[<已隐藏>]);
                    while (c--) a = a.lastChild;
                    ce.merge(p, a.childNodes), ((a = f.firstChild).textContent = "");
                } else p.push(t.createTextNode(o));
        (f.textContent = ""), (d = <已隐藏>);
        while ((o = p[d++]))
            if (r && -<已隐藏> <已隐藏> ce.inArray(o, r)) i && i.push(o);
            else if (
                ((l = K(o)), (a = Se(f.appendChild(o), "script")), l && Ee(a), n)
            ) {
                c = <已隐藏>;
                while ((o = a[c++])) Ce.test(o.type || "") && n.push(o);
            }
        return f;
    }
    var De = /^([^.]*)(?:\.(.+)|)/;
    function Ne() {
        return !<已隐藏>;
    }
    function qe() {
        return !<已隐藏>;
    }
    function Le(e, t, n, r, i, o) {
        var a, s;
        if ("object" == typeof t) {
            for (s in ("string" != typeof n && ((r = r || n), (n = void <已隐藏>)), t))
                Le(e, s, n, r, t[s], o);
            return e;
        }
        if (
            (null == r && null == i
                ? ((i = n), (r = n = void <已隐藏>))
                : null == i &&
                ("string" == typeof n
                    ? ((i = r), (r = void <已隐藏>))
                    : ((i = r), (r = n), (n = void <已隐藏>))),
            !<已隐藏> === i)
        )
            i = qe;
        else if (!i) return e;
        return (
            <已隐藏> === o &&
            ((a = i),
                ((i = function (e) {
                    return ce().off(e), a.apply(this, arguments);
                }).guid = a.guid || (a.guid = ce.guid++))),
                e.each(function () {
                    ce.event.add(this, t, i, r, n);
                })
        );
    }
    function He(e, r, t) {
        t
            ? (_.set(e, r, !<已隐藏>),
                ce.event.add(e, r, {
                    namespace: !<已隐藏>,
                    handler: function (e) {
                        var t,
                            n = _.get(this, r);
                        if (<已隐藏> & e.isTrigger && this[r]) {
                            if (n)
                                (ce.event.special[r] || {}).delegateType && e.stopPropagation();
                            else if (
                                ((n = ae.call(arguments)),
                                    _.set(this, r, n),
                                    this[r](),
                                    (t = _.get(this, r)),
                                    _.set(this, r, !<已隐藏>),
                                n !== t)
                            )
                                return e.stopImmediatePropagation(), e.preventDefault(), t;
                        } else
                            n &&
                            (_.set(this, r, ce.event.trigger(n[<已隐藏>], n.slice(<已隐藏>), this)),
                                e.stopPropagation(),
                                (e.isImmediatePropagationStopped = Ne));
                    },
                }))
            : void <已隐藏> === _.get(e, r) && ce.event.add(e, r, Ne);
    }
    (ce.event = {
        global: {},
        add: function (t, e, n, r, i) {
            var o,
                a,
                s,
                u,
                l,
                c,
                f,
                p,
                d,
                h,
                g,
                v = _.get(t);
            if ($(t)) {
                n.handler && ((n = (o = n).handler), (i = o.selector)),
                i && ce.find.matchesSelector(J, i),
                n.guid || (n.guid = ce.guid++),
                (u = v.events) || (u = v.events = Object.create(null)),
                (a = v.handle) ||
                (a = v.handle =
                    function (e) {
                        return "undefined" != typeof ce && ce.event.triggered !== e.type
                            ? ce.event.dispatch.apply(t, arguments)
                            : void <已隐藏>;
                    }),
                    (l = (e = (e || "").match(D) || [""]).length);
                while (l--)
                    (d = g = (s = De.exec(e[l]) || [])[<已隐藏>]),
                        (h = (s[<已隐藏>] || "").split(".").sort()),
                    d &&
                    ((f = ce.event.special[d] || {}),
                        (d = (i ? f.delegateType : f.bindType) || d),
                        (f = ce.event.special[d] || {}),
                        (c = ce.extend(
                            {
                                type: d,
                                origType: g,
                                data: r,
                                handler: n,
                                guid: n.guid,
                                selector: i,
                                needsContext: i && ce.expr.match.needsContext.test(i),
                                namespace: h.join("."),
                            },
                            o
                        )),
                    (p = u[d]) ||
                    (((p = u[d] = []).delegateCount = <已隐藏>),
                    (f.setup && !<已隐藏> !== f.setup.call(t, r, h, a)) ||
                    (t.addEventListener && t.addEventListener(d, a))),
                    f.add &&
                    (f.add.call(t, c), c.handler.guid || (c.handler.guid = n.guid)),
                        i ? p.splice(p.delegateCount++, <已隐藏>, c) : p.push(c),
                        (ce.event.global[d] = !<已隐藏>));
            }
        },
        remove: function (e, t, n, r, i) {
            var o,
                a,
                s,
                u,
                l,
                c,
                f,
                p,
                d,
                h,
                g,
                v = _.hasData(e) && _.get(e);
            if (v && (u = v.events)) {
                l = (t = (t || "").match(D) || [""]).length;
                while (l--)
                    if (
                        ((d = g = (s = De.exec(t[l]) || [])[<已隐藏>]),
                            (h = (s[<已隐藏>] || "").split(".").sort()),
                            d)
                    ) {
                        (f = ce.event.special[d] || {}),
                            (p = u[(d = (r ? f.delegateType : f.bindType) || d)] || []),
                            (s =
                                s[<已隐藏>] &&
                                new RegExp("(^|\\.)" + h.join("\\.(?:.*\\.|)") + "(\\.|$)")),
                            (a = o = p.length);
                        while (o--)
                            (c = p[o]),
                            (!i && g !== c.origType) ||
                            (n && n.guid !== c.guid) ||
                            (s && !s.test(c.namespace)) ||
                            (r && r !== c.selector && ("**" !== r || !c.selector)) ||
                            (p.splice(o, <已隐藏>),
                            c.selector && p.delegateCount--,
                            f.remove && f.remove.call(e, c));
                        a &&
                        !p.length &&
                        ((f.teardown && !<已隐藏> !== f.teardown.call(e, h, v.handle)) ||
                        ce.removeEvent(e, d, v.handle),
                            delete u[d]);
                    } else for (d in u) ce.event.remove(e, d + t[l], n, r, !<已隐藏>);
                ce.isEmptyObject(u) && _.remove(e, "handle events");
            }
        },
        dispatch: function (e) {
            var t,
                n,
                r,
                i,
                o,
                a,
                s = new Array(arguments.length),
                u = ce.event.fix(e),
                l = (_.get(this, "events") || Object.create(null))[u.type] || [],
                c = ce.event.special[u.type] || {};
            for (s[<已隐藏>] = u, t = <已隐藏>; t <已隐藏> arguments.length; t++) s[t] = arguments[t];
            if (
                ((u.delegateTarget = this),
                !c.preDispatch || !<已隐藏> !== c.preDispatch.call(this, u))
            ) {
                (a = ce.event.handlers.call(this, u, l)), (t = <已隐藏>);
                while ((i = a[t++]) && !u.isPropagationStopped()) {
                    (u.currentTarget = i.elem), (n = <已隐藏>);
                    while ((o = i.handlers[n++]) && !u.isImmediatePropagationStopped())
                        (u.rnamespace &&
                            !<已隐藏> !== o.namespace &&
                            !u.rnamespace.test(o.namespace)) ||
                        ((u.handleObj = o),
                            (u.data = o.data),
                        void <已隐藏> !==
                        (r = (
                            (ce.event.special[o.origType] || {}).handle || o.handler
                        ).apply(i.elem, s)) &&
                        !<已隐藏> === (u.result = r) &&
                        (u.preventDefault(), u.stopPropagation()));
                }
                return c.postDispatch && c.postDispatch.call(this, u), u.result;
            }
        },
        handlers: function (e, t) {
            var n,
                r,
                i,
                o,
                a,
                s = [],
                u = t.delegateCount,
                l = e.target;
            if (u && l.nodeType && !("click" === e.type && <已隐藏> <已隐藏>= e.button))
                for (; l !== this; l = l.parentNode || this)
                    if (<已隐藏> === l.nodeType && ("click" !== e.type || !<已隐藏> !== l.disabled)) {
                        for (o = [], a = {}, n = <已隐藏>; n <已隐藏> u; n++)
                            void <已隐藏> === a[(i = (r = t[n]).selector + " ")] &&
                            (a[i] = r.needsContext
                                ? -<已隐藏> <已隐藏> ce(i, this).index(l)
                                : ce.find(i, this, null, [l]).length),
                            a[i] && o.push(r);
                        o.length && s.push({ elem: l, handlers: o });
                    }
            return (
                (l = this), u <已隐藏> t.length && s.push({ elem: l, handlers: t.slice(u) }), s
            );
        },
        addProp: function (t, e) {
            Object.defineProperty(ce.Event.prototype, t, {
                enumerable: !<已隐藏>,
                configurable: !<已隐藏>,
                get: v(e)
                    ? function () {
                        if (this.originalEvent) return e(this.originalEvent);
                    }
                    : function () {
                        if (this.originalEvent) return this.originalEvent[t];
                    },
                set: function (e) {
                    Object.defineProperty(this, t, {
                        enumerable: !<已隐藏>,
                        configurable: !<已隐藏>,
                        writable: !<已隐藏>,
                        value: e,
                    });
                },
            });
        },
        fix: function (e) {
            return e[ce.expando] ? e : new ce.Event(e);
        },
        special: {
            load: { noBubble: !<已隐藏> },
            click: {
                setup: function (e) {
                    var t = this || e;
                    return (
                        we.test(t.type) && t.click && fe(t, "input") && He(t, "click", !<已隐藏>),
                            !<已隐藏>
                    );
                },
                trigger: function (e) {
                    var t = this || e;
                    return (
                        we.test(t.type) && t.click && fe(t, "input") && He(t, "click"), !<已隐藏>
                    );
                },
                _default: function (e) {
                    var t = e.target;
                    return (
                        (we.test(t.type) &&
                            t.click &&
                            fe(t, "input") &&
                            _.get(t, "click")) ||
                        fe(t, "a")
                    );
                },
            },
            beforeunload: {
                postDispatch: function (e) {
                    void <已隐藏> !== e.result &&
                    e.originalEvent &&
                    (e.originalEvent.returnValue = e.result);
                },
            },
        },
    }),
        (ce.removeEvent = function (e, t, n) {
            e.removeEventListener && e.removeEventListener(t, n);
        }),
        (ce.Event = function (e, t) {
            if (!(this instanceof ce.Event)) return new ce.Event(e, t);
            e && e.type
                ? ((this.originalEvent = e),
                    (this.type = e.type),
                    (this.isDefaultPrevented =
                        e.defaultPrevented ||
                        (void <已隐藏> === e.defaultPrevented && !<已隐藏> === e.returnValue)
                            ? Ne
                            : qe),
                    (this.target =
                        e.target && <已隐藏> === e.target.nodeType
                            ? e.target.parentNode
                            : e.target),
                    (this.currentTarget = e.currentTarget),
                    (this.relatedTarget = e.relatedTarget))
                : (this.type = e),
            t && ce.extend(this, t),
                (this.timeStamp = (e && e.timeStamp) || Date.now()),
                (this[ce.expando] = !<已隐藏>);
        }),
        (ce.Event.prototype = {
            constructor: ce.Event,
            isDefaultPrevented: qe,
            isPropagationStopped: qe,
            isImmediatePropagationStopped: qe,
            isSimulated: !<已隐藏>,
            preventDefault: function () {
                var e = this.originalEvent;
                (this.isDefaultPrevented = Ne),
                e && !this.isSimulated && e.preventDefault();
            },
            stopPropagation: function () {
                var e = this.originalEvent;
                (this.isPropagationStopped = Ne),
                e && !this.isSimulated && e.stopPropagation();
            },
            stopImmediatePropagation: function () {
                var e = this.originalEvent;
                (this.isImmediatePropagationStopped = Ne),
                e && !this.isSimulated && e.stopImmediatePropagation(),
                    this.stopPropagation();
            },
        }),
        ce.each(
            {
                altKey: !<已隐藏>,
                bubbles: !<已隐藏>,
                cancelable: !<已隐藏>,
                changedTouches: !<已隐藏>,
                ctrlKey: !<已隐藏>,
                detail: !<已隐藏>,
                eventPhase: !<已隐藏>,
                metaKey: !<已隐藏>,
                pageX: !<已隐藏>,
                pageY: !<已隐藏>,
                shiftKey: !<已隐藏>,
                view: !<已隐藏>,
                char: !<已隐藏>,
                code: !<已隐藏>,
                charCode: !<已隐藏>,
                key: !<已隐藏>,
                keyCode: !<已隐藏>,
                button: !<已隐藏>,
                buttons: !<已隐藏>,
                clientX: !<已隐藏>,
                clientY: !<已隐藏>,
                offsetX: !<已隐藏>,
                offsetY: !<已隐藏>,
                pointerId: !<已隐藏>,
                pointerType: !<已隐藏>,
                screenX: !<已隐藏>,
                screenY: !<已隐藏>,
                targetTouches: !<已隐藏>,
                toElement: !<已隐藏>,
                touches: !<已隐藏>,
                which: !<已隐藏>,
            },
            ce.event.addProp
        ),
        ce.each({ focus: "focusin", blur: "focusout" }, function (r, i) {
            function o(e) {
                if (C.documentMode) {
                    var t = _.get(this, "handle"),
                        n = ce.event.fix(e);
                    (n.type = "focusin" === e.type ? "focus" : "blur"),
                        (n.isSimulated = !<已隐藏>),
                        t(e),
                    n.target === n.currentTarget && t(n);
                } else ce.event.simulate(i, e.target, ce.event.fix(e));
            }
            (ce.event.special[r] = {
                setup: function () {
                    var e;
                    if ((He(this, r, !<已隐藏>), !C.documentMode)) return !<已隐藏>;
                    (e = _.get(this, i)) || this.addEventListener(i, o),
                        _.set(this, i, (e || <已隐藏>) + <已隐藏>);
                },
                trigger: function () {
                    return He(this, r), !<已隐藏>;
                },
                teardown: function () {
                    var e;
                    if (!C.documentMode) return !<已隐藏>;
                    (e = _.get(this, i) - <已隐藏>)
                        ? _.set(this, i, e)
                        : (this.removeEventListener(i, o), _.remove(this, i));
                },
                _default: function (e) {
                    return _.get(e.target, r);
                },
                delegateType: i,
            }),
                (ce.event.special[i] = {
                    setup: function () {
                        var e = this.ownerDocument || this.document || this,
                            t = C.documentMode ? this : e,
                            n = _.get(t, i);
                        n ||
                        (C.documentMode
                            ? this.addEventListener(i, o)
                            : e.addEventListener(r, o, !<已隐藏>)),
                            _.set(t, i, (n || <已隐藏>) + <已隐藏>);
                    },
                    teardown: function () {
                        var e = this.ownerDocument || this.document || this,
                            t = C.documentMode ? this : e,
                            n = _.get(t, i) - <已隐藏>;
                        n
                            ? _.set(t, i, n)
                            : (C.documentMode
                                ? this.removeEventListener(i, o)
                                : e.removeEventListener(r, o, !<已隐藏>),
                                _.remove(t, i));
                    },
                });
        }),
        ce.each(
            {
                mouseenter: "mouseover",
                mouseleave: "mouseout",
                pointerenter: "pointerover",
                pointerleave: "pointerout",
            },
            function (e, i) {
                ce.event.special[e] = {
                    delegateType: i,
                    bindType: i,
                    handle: function (e) {
                        var t,
                            n = e.relatedTarget,
                            r = e.handleObj;
                        return (
                            (n && (n === this || ce.contains(this, n))) ||
                            ((e.type = r.origType),
                                (t = r.handler.apply(this, arguments)),
                                (e.type = i)),
                                t
                        );
                    },
                };
            }
        ),
        ce.fn.extend({
            on: function (e, t, n, r) {
                return Le(this, e, t, n, r);
            },
            one: function (e, t, n, r) {
                return Le(this, e, t, n, r, <已隐藏>);
            },
            off: function (e, t, n) {
                var r, i;
                if (e && e.preventDefault && e.handleObj)
                    return (
                        (r = e.handleObj),
                            ce(e.delegateTarget).off(
                                r.namespace ? r.origType + "." + r.namespace : r.origType,
                                r.selector,
                                r.handler
                            ),
                            this
                    );
                if ("object" == typeof e) {
                    for (i in e) this.off(i, t, e[i]);
                    return this;
                }
                return (
                    (!<已隐藏> !== t && "function" != typeof t) || ((n = t), (t = void <已隐藏>)),
                    !<已隐藏> === n && (n = qe),
                        this.each(function () {
                            ce.event.remove(this, e, n, t);
                        })
                );
            },
        });
    var Oe = /<已隐藏>script|<已隐藏>style|<已隐藏>link/i,
        Pe = /checked\s*(?:[^=]|=\s*.checked.)/i,
        Re = /^\s*<已隐藏>!\[CDATA\[|\]\]>\s*$/g;
    function Me(e, t) {
        return (
            (fe(e, "table") &&
                fe(<已隐藏><已隐藏> !== t.nodeType ? t : t.firstChild, "tr") &&
                ce(e).children("tbody")[<已隐藏>]) ||
            e
        );
    }
    function Ie(e) {
        return (e.type = (null !== e.getAttribute("type")) + "/" + e.type), e;
    }
    function We(e) {
        return (
            "true/" === (e.type || "").slice(<已隐藏>, 5)
                ? (e.type = e.type.slice(5))
                : e.removeAttribute("type"),
                e
        );
    }
    function Fe(e, t) {
        var n, r, i, o, a, s;
        if (<已隐藏> === t.nodeType) {
            if (_.hasData(e) && (s = _.get(e).events))
                for (i in (_.remove(t, "handle events"), s))
                    for (n = <已隐藏>, r = s[i].length; n <已隐藏> r; n++) ce.event.add(t, i, s[i][n]);
            X.hasData(e) && ((o = X.access(e)), (a = ce.extend({}, o)), X.set(t, a));
        }
    }
    function $e(n, r, i, o) {
        r = g(r);
        var e,
            t,
            a,
            s,
            u,
            l,
            c = <已隐藏>,
            f = n.length,
            p = f - <已隐藏>,
            d = r[<已隐藏>],
            h = v(d);
        if (h || (<已隐藏> <已隐藏> f && "string" == typeof d && !le.checkClone && Pe.test(d)))
            return n.each(function (e) {
                var t = n.eq(e);
                h && (r[<已隐藏>] = d.call(this, e, t.html())), $e(t, r, i, o);
            });
        if (
            f &&
            ((t = (e = Ae(r, n[<已隐藏>].ownerDocument, !<已隐藏>, n, o)).firstChild),
            <已隐藏> === e.childNodes.length && (e = t),
            t || o)
        ) {
            for (s = (a = ce.map(Se(e, "script"), Ie)).length; c <已隐藏> f; c++)
                (u = e),
                c !== p &&
                ((u = ce.clone(u, !<已隐藏>, !<已隐藏>)), s && ce.merge(a, Se(u, "script"))),
                    i.call(n[c], u, c);
            if (s)
                for (
                    l = a[a.length - <已隐藏>].ownerDocument, ce.map(a, We), c = <已隐藏>;
                    c <已隐藏> s;
                    c++
                )
                    (u = a[c]),
                    Ce.test(u.type || "") &&
                    !_.access(u, "globalEval") &&
                    ce.contains(l, u) &&
                    (u.src && "module" !== (u.type || "").toLowerCase()
                        ? ce._evalUrl &&
                        !u.noModule &&
                        ce._evalUrl(
                            u.src,
                            { nonce: u.nonce || u.getAttribute("nonce") },
                            l
                        )
                        : m(u.textContent.replace(Re, ""), u, l));
        }
        return n;
    }
    function Be(e, t, n) {
        for (var r, i = t ? ce.filter(t, e) : e, o = <已隐藏>; null != (r = i[o]); o++)
            n || <已隐藏> !== r.nodeType || ce.cleanData(Se(r)),
            r.parentNode &&
            (n && K(r) && Ee(Se(r, "script")), r.parentNode.removeChild(r));
        return e;
    }
    ce.extend({
        htmlPrefilter: function (e) {
            return e;
        },
        clone: function (e, t, n) {
            var r,
                i,
                o,
                a,
                s,
                u,
                l,
                c = e.cloneNode(!<已隐藏>),
                f = K(e);
            if (
                !(
                    le.noCloneChecked ||
                    (<已隐藏> !== e.nodeType && <已隐藏><已隐藏> !== e.nodeType) ||
                    ce.isXMLDoc(e)
                )
            )
                for (a = Se(c), r = <已隐藏>, i = (o = Se(e)).length; r <已隐藏> i; r++)
                    (s = o[r]),
                        (u = a[r]),
                        void <已隐藏>,
                        "input" === (l = u.nodeName.toLowerCase()) && we.test(s.type)
                            ? (u.checked = s.checked)
                            : ("input" !== l && "textarea" !== l) ||
                            (u.defaultValue = s.defaultValue);
            if (t)
                if (n)
                    for (o = o || Se(e), a = a || Se(c), r = <已隐藏>, i = o.length; r <已隐藏> i; r++)
                        Fe(o[r], a[r]);
                else Fe(e, c);
            return (
                <已隐藏> <已隐藏> (a = Se(c, "script")).length && Ee(a, !f && Se(e, "script")), c
            );
        },
        cleanData: function (e) {
            for (var t, n, r, i = ce.event.special, o = <已隐藏>; void <已隐藏> !== (n = e[o]); o++)
                if ($(n)) {
                    if ((t = n[_.expando])) {
                        if (t.events)
                            for (r in t.events)
                                i[r] ? ce.event.remove(n, r) : ce.removeEvent(n, r, t.handle);
                        n[_.expando] = void <已隐藏>;
                    }
                    n[X.expando] && (n[X.expando] = void <已隐藏>);
                }
        },
    }),
        ce.fn.extend({
            detach: function (e) {
                return Be(this, e, !<已隐藏>);
            },
            remove: function (e) {
                return Be(this, e);
            },
            text: function (e) {
                return R(
                    this,
                    function (e) {
                        return void <已隐藏> === e
                            ? ce.text(this)
                            : this.empty().each(function () {
                                (<已隐藏> !== this.nodeType &&
                                    <已隐藏><已隐藏> !== this.nodeType &&
                                    9 !== this.nodeType) ||
                                (this.textContent = e);
                            });
                    },
                    null,
                    e,
                    arguments.length
                );
            },
            append: function () {
                return $e(this, arguments, function (e) {
                    (<已隐藏> !== this.nodeType &&
                        <已隐藏><已隐藏> !== this.nodeType &&
                        9 !== this.nodeType) ||
                    Me(this, e).appendChild(e);
                });
            },
            prepend: function () {
                return $e(this, arguments, function (e) {
                    if (
                        <已隐藏> === this.nodeType ||
                        <已隐藏><已隐藏> === this.nodeType ||
                        9 === this.nodeType
                    ) {
                        var t = Me(this, e);
                        t.insertBefore(e, t.firstChild);
                    }
                });
            },
            before: function () {
                return $e(this, arguments, function (e) {
                    this.parentNode && this.parentNode.insertBefore(e, this);
                });
            },
            after: function () {
                return $e(this, arguments, function (e) {
                    this.parentNode && this.parentNode.insertBefore(e, this.nextSibling);
                });
            },
            empty: function () {
                for (var e, t = <已隐藏>; null != (e = this[t]); t++)
                    <已隐藏> === e.nodeType && (ce.cleanData(Se(e, !<已隐藏>)), (e.textContent = ""));
                return this;
            },
            clone: function (e, t) {
                return (
                    (e = null != e && e),
                        (t = null == t ? e : t),
                        this.map(function () {
                            return ce.clone(this, e, t);
                        })
                );
            },
            html: function (e) {
                return R(
                    this,
                    function (e) {
                        var t = this[<已隐藏>] || {},
                            n = <已隐藏>,
                            r = this.length;
                        if (void <已隐藏> === e && <已隐藏> === t.nodeType) return t.innerHTML;
                        if (
                            "string" == typeof e &&
                            !Oe.test(e) &&
                            !ke[(Te.exec(e) || ["", ""])[<已隐藏>].toLowerCase()]
                        ) {
                            e = ce.htmlPrefilter(e);
                            try {
                                for (; n <已隐藏> r; n++)
                                    <已隐藏> === (t = this[n] || {}).nodeType &&
                                    (ce.cleanData(Se(t, !<已隐藏>)), (t.innerHTML = e));
                                t = <已隐藏>;
                            } catch (e) {}
                        }
                        t && this.empty().append(e);
                    },
                    null,
                    e,
                    arguments.length
                );
            },
            replaceWith: function () {
                var n = [];
                return $e(
                    this,
                    arguments,
                    function (e) {
                        var t = this.parentNode;
                        ce.inArray(this, n) <已隐藏> <已隐藏> &&
                        (ce.cleanData(Se(this)), t && t.replaceChild(e, this));
                    },
                    n
                );
            },
        }),
        ce.each(
            {
                appendTo: "append",
                prependTo: "prepend",
                insertBefore: "before",
                insertAfter: "after",
                replaceAll: "replaceWith",
            },
            function (e, a) {
                ce.fn[e] = function (e) {
                    for (var t, n = [], r = ce(e), i = r.length - <已隐藏>, o = <已隐藏>; o <已隐藏>= i; o++)
                        (t = o === i ? this : this.clone(!<已隐藏>)),
                            ce(r[o])[a](t),
                            s.apply(n, t.get());
                    return this.pushStack(n);
                };
            }
        );
    var _e = new RegExp("^(" + G + ")(?!px)[a-z%]+$", "i"),
        Xe = /^--/,
        Ue = function (e) {
            var t = e.ownerDocument.defaultView;
            return (t && t.opener) || (t = ie), t.getComputedStyle(e);
        },
        ze = function (e, t, n) {
            var r,
                i,
                o = {};
            for (i in t) (o[i] = e.style[i]), (e.style[i] = t[i]);
            for (i in ((r = n.call(e)), t)) e.style[i] = o[i];
            return r;
        },
        Ve = new RegExp(Q.join("|"), "i");
    function Ge(e, t, n) {
        var r,
            i,
            o,
            a,
            s = Xe.test(t),
            u = e.style;
        return (
            (n = n || Ue(e)) &&
            ((a = n.getPropertyValue(t) || n[t]),
            s && a && (a = a.replace(ve, "$<已隐藏>已隐藏>") || void <已隐藏>),
            "" !== a || K(e) || (a = ce.style(e, t)),
            !le.pixelBoxStyles() &&
            _e.test(a) &&
            Ve.test(t) &&
            ((r = u.width),
                (i = u.minWidth),
                (o = u.maxWidth),
                (u.minWidth = u.maxWidth = u.width = a),
                (a = n.width),
                (u.width = r),
                (u.minWidth = i),
                (u.maxWidth = o))),
                void <已隐藏> !== a ? a + "" : a
        );
    }
    function Ye(e, t) {
        return {
            get: function () {
                if (!e()) return (this.get = t).apply(this, arguments);
                delete this.get;
            },
        };
    }
    !(function () {
        function e() {
            if (l) {
                (u.style.cssText =
                    "position:absolute;left:-<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>px;width:6<已隐藏>已隐藏>px;margin-top:<已隐藏>已隐藏>px;padding:<已隐藏>已隐藏>;border:<已隐藏>已隐藏>"),
                    (l.style.cssText =
                        "position:relative;display:block;box-sizing:border-box;overflow:scroll;margin:auto;border:<已隐藏>已隐藏>px;padding:<已隐藏>已隐藏>px;width:6<已隐藏>已隐藏>%;top:<已隐藏>已隐藏>%"),
                    J.appendChild(u).appendChild(l);
                var e = ie.getComputedStyle(l);
                (n = "<已隐藏>已隐藏>%" !== e.top),
                    (s = <已隐藏><已隐藏> === t(e.marginLeft)),
                    (l.style.right = "6<已隐藏>已隐藏>%"),
                    (o = <已隐藏>6 === t(e.right)),
                    (r = <已隐藏>6 === t(e.width)),
                    (l.style.position = "absolute"),
                    (i = <已隐藏><已隐藏> === t(l.offsetWidth / <已隐藏>)),
                    J.removeChild(u),
                    (l = null);
            }
        }
        function t(e) {
            return Math.round(parseFloat(e));
        }
        var n,
            r,
            i,
            o,
            a,
            s,
            u = C.createElement("div"),
            l = C.createElement("div");
        l.style &&
        ((l.style.backgroundClip = "content-box"),
            (l.cloneNode(!<已隐藏>).style.backgroundClip = ""),
            (le.clearCloneStyle = "content-box" === l.style.backgroundClip),
            ce.extend(le, {
                boxSizingReliable: function () {
                    return e(), r;
                },
                pixelBoxStyles: function () {
                    return e(), o;
                },
                pixelPosition: function () {
                    return e(), n;
                },
                reliableMarginLeft: function () {
                    return e(), s;
                },
                scrollboxSize: function () {
                    return e(), i;
                },
                reliableTrDimensions: function () {
                    var e, t, n, r;
                    return (
                        null == a &&
                        ((e = C.createElement("table")),
                            (t = C.createElement("tr")),
                            (n = C.createElement("div")),
                            (e.style.cssText =
                                "position:absolute;left:-<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>px;border-collapse:separate"),
                            (t.style.cssText = "border:<已隐藏>已隐藏>px solid"),
                            (t.style.height = "<已隐藏>已隐藏>px"),
                            (n.style.height = "9px"),
                            (n.style.display = "block"),
                            J.appendChild(e).appendChild(t).appendChild(n),
                            (r = ie.getComputedStyle(t)),
                            (a =
                                parseInt(r.height, <已隐藏><已隐藏>) +
                                parseInt(r.borderTopWidth, <已隐藏><已隐藏>) +
                                parseInt(r.borderBottomWidth, <已隐藏><已隐藏>) ===
                                t.offsetHeight),
                            J.removeChild(e)),
                            a
                    );
                },
            }));
    })();
    var Qe = ["Webkit", "Moz", "ms"],
        Je = C.createElement("div").style,
        Ke = {};
    function Ze(e) {
        var t = ce.cssProps[e] || Ke[e];
        return (
            t ||
            (e in Je
                ? e
                : (Ke[e] =
                    (function (e) {
                        var t = e[<已隐藏>].toUpperCase() + e.slice(<已隐藏>),
                            n = Qe.length;
                        while (n--) if ((e = Qe[n] + t) in Je) return e;
                    })(e) || e))
        );
    }
    var et = /^(none|table(?!-c[ea]).+)/,
        tt = { position: "absolute", visibility: "hidden", display: "block" },
        nt = { letterSpacing: "<已隐藏>已隐藏>", fontWeight: "4<已隐藏>已隐藏><已隐藏>已隐藏>" };
    function rt(e, t, n) {
        var r = Y.exec(t);
        return r ? Math.max(<已隐藏>, r[<已隐藏>] - (n || <已隐藏>)) + (r[<已隐藏>] || "px") : t;
    }
    function it(e, t, n, r, i, o) {
        var a = "width" === t ? <已隐藏> : <已隐藏>,
            s = <已隐藏>,
            u = <已隐藏>,
            l = <已隐藏>;
        if (n === (r ? "border" : "content")) return <已隐藏>;
        for (; a <已隐藏> 4; a += <已隐藏>)
            "margin" === n && (l += ce.css(e, n + Q[a], !<已隐藏>, i)),
                r
                    ? ("content" === n && (u -= ce.css(e, "padding" + Q[a], !<已隐藏>, i)),
                    "margin" !== n &&
                    (u -= ce.css(e, "border" + Q[a] + "Width", !<已隐藏>, i)))
                    : ((u += ce.css(e, "padding" + Q[a], !<已隐藏>, i)),
                        "padding" !== n
                            ? (u += ce.css(e, "border" + Q[a] + "Width", !<已隐藏>, i))
                            : (s += ce.css(e, "border" + Q[a] + "Width", !<已隐藏>, i)));
        return (
            !r &&
            <已隐藏> <已隐藏>= o &&
            (u +=
                Math.max(
                    <已隐藏>,
                    Math.ceil(
                        e["offset" + t[<已隐藏>].toUpperCase() + t.slice(<已隐藏>)] - o - u - s - <已隐藏>.5
                    )
                ) || <已隐藏>),
            u + l
        );
    }
    function ot(e, t, n) {
        var r = Ue(e),
            i =
                (!le.boxSizingReliable() || n) &&
                "border-box" === ce.css(e, "boxSizing", !<已隐藏>, r),
            o = i,
            a = Ge(e, t, r),
            s = "offset" + t[<已隐藏>].toUpperCase() + t.slice(<已隐藏>);
        if (_e.test(a)) {
            if (!n) return a;
            a = "auto";
        }
        return (
            ((!le.boxSizingReliable() && i) ||
                (!le.reliableTrDimensions() && fe(e, "tr")) ||
                "auto" === a ||
                (!parseFloat(a) && "inline" === ce.css(e, "display", !<已隐藏>, r))) &&
            e.getClientRects().length &&
            ((i = "border-box" === ce.css(e, "boxSizing", !<已隐藏>, r)),
            (o = s in e) && (a = e[s])),
            (a = parseFloat(a) || <已隐藏>) +
            it(e, t, n || (i ? "border" : "content"), o, r, a) +
            "px"
        );
    }
    function at(e, t, n, r, i) {
        return new at.prototype.init(e, t, n, r, i);
    }
    ce.extend({
        cssHooks: {
            opacity: {
                get: function (e, t) {
                    if (t) {
                        var n = Ge(e, "opacity");
                        return "" === n ? "<已隐藏>已隐藏>" : n;
                    }
                },
            },
        },
        cssNumber: {
            animationIterationCount: !<已隐藏>,
            aspectRatio: !<已隐藏>,
            borderImageSlice: !<已隐藏>,
            columnCount: !<已隐藏>,
            flexGrow: !<已隐藏>,
            flexShrink: !<已隐藏>,
            fontWeight: !<已隐藏>,
            gridArea: !<已隐藏>,
            gridColumn: !<已隐藏>,
            gridColumnEnd: !<已隐藏>,
            gridColumnStart: !<已隐藏>,
            gridRow: !<已隐藏>,
            gridRowEnd: !<已隐藏>,
            gridRowStart: !<已隐藏>,
            lineHeight: !<已隐藏>,
            opacity: !<已隐藏>,
            order: !<已隐藏>,
            orphans: !<已隐藏>,
            scale: !<已隐藏>,
            widows: !<已隐藏>,
            zIndex: !<已隐藏>,
            zoom: !<已隐藏>,
            fillOpacity: !<已隐藏>,
            floodOpacity: !<已隐藏>,
            stopOpacity: !<已隐藏>,
            strokeMiterlimit: !<已隐藏>,
            strokeOpacity: !<已隐藏>,
        },
        cssProps: {},
        style: function (e, t, n, r) {
            if (e && <已隐藏> !== e.nodeType && 8 !== e.nodeType && e.style) {
                var i,
                    o,
                    a,
                    s = F(t),
                    u = Xe.test(t),
                    l = e.style;
                if (
                    (u || (t = Ze(s)),
                        (a = ce.cssHooks[t] || ce.cssHooks[s]),
                    void <已隐藏> === n)
                )
                    return a && "get" in a && void <已隐藏> !== (i = a.get(e, !<已隐藏>, r)) ? i : l[t];
                "string" === (o = typeof n) &&
                (i = Y.exec(n)) &&
                i[<已隐藏>] &&
                ((n = te(e, t, i)), (o = "number")),
                null != n &&
                n == n &&
                ("number" !== o ||
                u ||
                (n += (i && i[<已隐藏>]) || (ce.cssNumber[s] ? "" : "px")),
                le.clearCloneStyle ||
                "" !== n ||
                <已隐藏> !== t.indexOf("background") ||
                (l[t] = "inherit"),
                (a && "set" in a && void <已隐藏> === (n = a.set(e, n, r))) ||
                (u ? l.setProperty(t, n) : (l[t] = n)));
            }
        },
        css: function (e, t, n, r) {
            var i,
                o,
                a,
                s = F(t);
            return (
                Xe.test(t) || (t = Ze(s)),
                (a = ce.cssHooks[t] || ce.cssHooks[s]) &&
                "get" in a &&
                (i = a.get(e, !<已隐藏>, n)),
                void <已隐藏> === i && (i = Ge(e, t, r)),
                "normal" === i && t in nt && (i = nt[t]),
                    "" === n || n
                        ? ((o = parseFloat(i)), !<已隐藏> === n || isFinite(o) ? o || <已隐藏> : i)
                        : i
            );
        },
    }),
        ce.each(["height", "width"], function (e, u) {
            ce.cssHooks[u] = {
                get: function (e, t, n) {
                    if (t)
                        return !et.test(ce.css(e, "display")) ||
                        (e.getClientRects().length && e.getBoundingClientRect().width)
                            ? ot(e, u, n)
                            : ze(e, tt, function () {
                                return ot(e, u, n);
                            });
                },
                set: function (e, t, n) {
                    var r,
                        i = Ue(e),
                        o = !le.scrollboxSize() && "absolute" === i.position,
                        a = (o || n) && "border-box" === ce.css(e, "boxSizing", !<已隐藏>, i),
                        s = n ? it(e, u, n, a, i) : <已隐藏>;
                    return (
                        a &&
                        o &&
                        (s -= Math.ceil(
                            e["offset" + u[<已隐藏>].toUpperCase() + u.slice(<已隐藏>)] -
                            parseFloat(i[u]) -
                            it(e, u, "border", !<已隐藏>, i) -
                            <已隐藏>.5
                        )),
                        s &&
                        (r = Y.exec(t)) &&
                        "px" !== (r[<已隐藏>] || "px") &&
                        ((e.style[u] = t), (t = ce.css(e, u))),
                            rt(<已隐藏>, t, s)
                    );
                },
            };
        }),
        (ce.cssHooks.marginLeft = Ye(le.reliableMarginLeft, function (e, t) {
            if (t)
                return (
                    (parseFloat(Ge(e, "marginLeft")) ||
                        e.getBoundingClientRect().left -
                        ze(e, { marginLeft: <已隐藏> }, function () {
                            return e.getBoundingClientRect().left;
                        })) + "px"
                );
        })),
        ce.each({ margin: "", padding: "", border: "Width" }, function (i, o) {
            (ce.cssHooks[i + o] = {
                expand: function (e) {
                    for (
                        var t = <已隐藏>, n = {}, r = "string" == typeof e ? e.split(" ") : [e];
                        t <已隐藏> 4;
                        t++
                    )
                        n[i + Q[t] + o] = r[t] || r[t - <已隐藏>] || r[<已隐藏>];
                    return n;
                },
            }),
            "margin" !== i && (ce.cssHooks[i + o].set = rt);
        }),
        ce.fn.extend({
            css: function (e, t) {
                return R(
                    this,
                    function (e, t, n) {
                        var r,
                            i,
                            o = {},
                            a = <已隐藏>;
                        if (Array.isArray(t)) {
                            for (r = Ue(e), i = t.length; a <已隐藏> i; a++)
                                o[t[a]] = ce.css(e, t[a], !<已隐藏>, r);
                            return o;
                        }
                        return void <已隐藏> !== n ? ce.style(e, t, n) : ce.css(e, t);
                    },
                    e,
                    t,
                    <已隐藏> <已隐藏> arguments.length
                );
            },
        }),
        (((ce.Tween = at).prototype = {
            constructor: at,
            init: function (e, t, n, r, i, o) {
                (this.elem = e),
                    (this.prop = n),
                    (this.easing = i || ce.easing._default),
                    (this.options = t),
                    (this.start = this.now = this.cur()),
                    (this.end = r),
                    (this.unit = o || (ce.cssNumber[n] ? "" : "px"));
            },
            cur: function () {
                var e = at.propHooks[this.prop];
                return e && e.get ? e.get(this) : at.propHooks._default.get(this);
            },
            run: function (e) {
                var t,
                    n = at.propHooks[this.prop];
                return (
                    this.options.duration
                        ? (this.pos = t =
                            ce.easing[this.easing](
                                e,
                                this.options.duration * e,
                                <已隐藏>,
                                <已隐藏>,
                                this.options.duration
                            ))
                        : (this.pos = t = e),
                        (this.now = (this.end - this.start) * t + this.start),
                    this.options.step &&
                    this.options.step.call(this.elem, this.now, this),
                        n && n.set ? n.set(this) : at.propHooks._default.set(this),
                        this
                );
            },
        }).init.prototype = at.prototype),
        ((at.propHooks = {
            _default: {
                get: function (e) {
                    var t;
                    return <已隐藏> !== e.elem.nodeType ||
                    (null != e.elem[e.prop] && null == e.elem.style[e.prop])
                        ? e.elem[e.prop]
                        : (t = ce.css(e.elem, e.prop, "")) && "auto" !== t
                            ? t
                            : <已隐藏>;
                },
                set: function (e) {
                    ce.fx.step[e.prop]
                        ? ce.fx.step[e.prop](e)
                        : <已隐藏> !== e.elem.nodeType ||
                        (!ce.cssHooks[e.prop] && null == e.elem.style[Ze(e.prop)])
                            ? (e.elem[e.prop] = e.now)
                            : ce.style(e.elem, e.prop, e.now + e.unit);
                },
            },
        }).scrollTop = at.propHooks.scrollLeft =
            {
                set: function (e) {
                    e.elem.nodeType && e.elem.parentNode && (e.elem[e.prop] = e.now);
                },
            }),
        (ce.easing = {
            linear: function (e) {
                return e;
            },
            swing: function (e) {
                return <已隐藏>.5 - Math.cos(e * Math.PI) / <已隐藏>;
            },
            _default: "swing",
        }),
        (ce.fx = at.prototype.init),
        (ce.fx.step = {});
    var st,
        ut,
        lt,
        ct,
        ft = /^(?:toggle|show|hide)$/,
        pt = /queueHooks$/;
    function dt() {
        ut &&
        (!<已隐藏> === C.hidden && ie.requestAnimationFrame
            ? ie.requestAnimationFrame(dt)
            : ie.setTimeout(dt, ce.fx.interval),
            ce.fx.tick());
    }
    function ht() {
        return (
            ie.setTimeout(function () {
                st = void <已隐藏>;
            }),
                (st = Date.now())
        );
    }
    function gt(e, t) {
        var n,
            r = <已隐藏>,
            i = { height: e };
        for (t = t ? <已隐藏> : <已隐藏>; r <已隐藏> 4; r += <已隐藏> - t)
            i["margin" + (n = Q[r])] = i["padding" + n] = e;
        return t && (i.opacity = i.width = e), i;
    }
    function vt(e, t, n) {
        for (
            var r,
                i = (yt.tweeners[t] || []).concat(yt.tweeners["*"]),
                o = <已隐藏>,
                a = i.length;
            o <已隐藏> a;
            o++
        )
            if ((r = i[o].call(n, t, e))) return r;
    }
    function yt(o, e, t) {
        var n,
            a,
            r = <已隐藏>,
            i = yt.prefilters.length,
            s = ce.Deferred().always(function () {
                delete u.elem;
            }),
            u = function () {
                if (a) return !<已隐藏>;
                for (
                    var e = st || ht(),
                        t = Math.max(<已隐藏>, l.startTime + l.duration - e),
                        n = <已隐藏> - (t / l.duration || <已隐藏>),
                        r = <已隐藏>,
                        i = l.tweens.length;
                    r <已隐藏> i;
                    r++
                )
                    l.tweens[r].run(n);
                return (
                    s.notifyWith(o, [l, n, t]),
                        n <已隐藏> <已隐藏> && i
                            ? t
                            : (i || s.notifyWith(o, [l, <已隐藏>, <已隐藏>]), s.resolveWith(o, [l]), !<已隐藏>)
                );
            },
            l = s.promise({
                elem: o,
                props: ce.extend({}, e),
                opts: ce.extend(
                    !<已隐藏>,
                    { specialEasing: {}, easing: ce.easing._default },
                    t
                ),
                originalProperties: e,
                originalOptions: t,
                startTime: st || ht(),
                duration: t.duration,
                tweens: [],
                createTween: function (e, t) {
                    var n = ce.Tween(
                        o,
                        l.opts,
                        e,
                        t,
                        l.opts.specialEasing[e] || l.opts.easing
                    );
                    return l.tweens.push(n), n;
                },
                stop: function (e) {
                    var t = <已隐藏>,
                        n = e ? l.tweens.length : <已隐藏>;
                    if (a) return this;
                    for (a = !<已隐藏>; t <已隐藏> n; t++) l.tweens[t].run(<已隐藏>);
                    return (
                        e
                            ? (s.notifyWith(o, [l, <已隐藏>, <已隐藏>]), s.resolveWith(o, [l, e]))
                            : s.rejectWith(o, [l, e]),
                            this
                    );
                },
            }),
            c = l.props;
        for (
            !(function (e, t) {
                var n, r, i, o, a;
                for (n in e)
                    if (
                        ((i = t[(r = F(n))]),
                            (o = e[n]),
                        Array.isArray(o) && ((i = o[<已隐藏>]), (o = e[n] = o[<已隐藏>])),
                        n !== r && ((e[r] = o), delete e[n]),
                        (a = ce.cssHooks[r]) && ("expand" in a))
                    )
                        for (n in ((o = a.expand(o)), delete e[r], o))
                            (n in e) || ((e[n] = o[n]), (t[n] = i));
                    else t[r] = i;
            })(c, l.opts.specialEasing);
            r <已隐藏> i;
            r++
        )
            if ((n = yt.prefilters[r].call(l, o, c, l.opts)))
                return (
                    v(n.stop) &&
                    (ce._queueHooks(l.elem, l.opts.queue).stop = n.stop.bind(n)),
                        n
                );
        return (
            ce.map(c, vt, l),
            v(l.opts.start) && l.opts.start.call(o, l),
                l
                    .progress(l.opts.progress)
                    .done(l.opts.done, l.opts.complete)
                    .fail(l.opts.fail)
                    .always(l.opts.always),
                ce.fx.timer(ce.extend(u, { elem: o, anim: l, queue: l.opts.queue })),
                l
        );
    }
    (ce.Animation = ce.extend(yt, {
        tweeners: {
            "*": [
                function (e, t) {
                    var n = this.createTween(e, t);
                    return te(n.elem, e, Y.exec(t), n), n;
                },
            ],
        },
        tweener: function (e, t) {
            v(e) ? ((t = e), (e = ["*"])) : (e = e.match(D));
            for (var n, r = <已隐藏>, i = e.length; r <已隐藏> i; r++)
                (n = e[r]),
                    (yt.tweeners[n] = yt.tweeners[n] || []),
                    yt.tweeners[n].unshift(t);
        },
        prefilters: [
            function (e, t, n) {
                var r,
                    i,
                    o,
                    a,
                    s,
                    u,
                    l,
                    c,
                    f = "width" in t || "height" in t,
                    p = this,
                    d = {},
                    h = e.style,
                    g = e.nodeType && ee(e),
                    v = _.get(e, "fxshow");
                for (r in (n.queue ||
                (null == (a = ce._queueHooks(e, "fx")).unqueued &&
                ((a.unqueued = <已隐藏>),
                    (s = a.empty.fire),
                    (a.empty.fire = function () {
                        a.unqueued || s();
                    })),
                    a.unqueued++,
                    p.always(function () {
                        p.always(function () {
                            a.unqueued--, ce.queue(e, "fx").length || a.empty.fire();
                        });
                    })),
                    t))
                    if (((i = t[r]), ft.test(i))) {
                        if (
                            (delete t[r],
                                (o = o || "toggle" === i),
                            i === (g ? "hide" : "show"))
                        ) {
                            if ("show" !== i || !v || void <已隐藏> === v[r]) continue;
                            g = !<已隐藏>;
                        }
                        d[r] = (v && v[r]) || ce.style(e, r);
                    }
                if ((u = !ce.isEmptyObject(t)) || !ce.isEmptyObject(d))
                    for (r in (f &&
                    <已隐藏> === e.nodeType &&
                    ((n.overflow = [h.overflow, h.overflowX, h.overflowY]),
                    null == (l = v && v.display) && (l = _.get(e, "display")),
                    "none" === (c = ce.css(e, "display")) &&
                    (l
                        ? (c = l)
                        : (re([e], !<已隐藏>),
                            (l = e.style.display || l),
                            (c = ce.css(e, "display")),
                            re([e]))),
                    ("inline" === c || ("inline-block" === c && null != l)) &&
                    "none" === ce.css(e, "float") &&
                    (u ||
                    (p.done(function () {
                        h.display = l;
                    }),
                    null == l && ((c = h.display), (l = "none" === c ? "" : c))),
                        (h.display = "inline-block"))),
                    n.overflow &&
                    ((h.overflow = "hidden"),
                        p.always(function () {
                            (h.overflow = n.overflow[<已隐藏>]),
                                (h.overflowX = n.overflow[<已隐藏>]),
                                (h.overflowY = n.overflow[<已隐藏>]);
                        })),
                        (u = !<已隐藏>),
                        d))
                        u ||
                        (v
                            ? "hidden" in v && (g = v.hidden)
                            : (v = _.access(e, "fxshow", { display: l })),
                        o && (v.hidden = !g),
                        g && re([e], !<已隐藏>),
                            p.done(function () {
                                for (r in (g || re([e]), _.remove(e, "fxshow"), d))
                                    ce.style(e, r, d[r]);
                            })),
                            (u = vt(g ? v[r] : <已隐藏>, r, p)),
                        r in v ||
                        ((v[r] = u.start), g && ((u.end = u.start), (u.start = <已隐藏>)));
            },
        ],
        prefilter: function (e, t) {
            t ? yt.prefilters.unshift(e) : yt.prefilters.push(e);
        },
    })),
        (ce.speed = function (e, t, n) {
            var r =
                e && "object" == typeof e
                    ? ce.extend({}, e)
                    : {
                        complete: n || (!n && t) || (v(e) && e),
                        duration: e,
                        easing: (n && t) || (t && !v(t) && t),
                    };
            return (
                ce.fx.off
                    ? (r.duration = <已隐藏>)
                    : "number" != typeof r.duration &&
                    (r.duration in ce.fx.speeds
                        ? (r.duration = ce.fx.speeds[r.duration])
                        : (r.duration = ce.fx.speeds._default)),
                (null != r.queue && !<已隐藏> !== r.queue) || (r.queue = "fx"),
                    (r.old = r.complete),
                    (r.complete = function () {
                        v(r.old) && r.old.call(this), r.queue && ce.dequeue(this, r.queue);
                    }),
                    r
            );
        }),
        ce.fn.extend({
            fadeTo: function (e, t, n, r) {
                return this.filter(ee)
                    .css("opacity", <已隐藏>)
                    .show()
                    .end()
                    .animate({ opacity: t }, e, n, r);
            },
            animate: function (t, e, n, r) {
                var i = ce.isEmptyObject(t),
                    o = ce.speed(e, n, r),
                    a = function () {
                        var e = yt(this, ce.extend({}, t), o);
                        (i || _.get(this, "finish")) && e.stop(!<已隐藏>);
                    };
                return (
                    (a.finish = a),
                        i || !<已隐藏> === o.queue ? this.each(a) : this.queue(o.queue, a)
                );
            },
            stop: function (i, e, o) {
                var a = function (e) {
                    var t = e.stop;
                    delete e.stop, t(o);
                };
                return (
                    "string" != typeof i && ((o = e), (e = i), (i = void <已隐藏>)),
                    e && this.queue(i || "fx", []),
                        this.each(function () {
                            var e = !<已隐藏>,
                                t = null != i && i + "queueHooks",
                                n = ce.timers,
                                r = _.get(this);
                            if (t) r[t] && r[t].stop && a(r[t]);
                            else for (t in r) r[t] && r[t].stop && pt.test(t) && a(r[t]);
                            for (t = n.length; t--; )
                                n[t].elem !== this ||
                                (null != i && n[t].queue !== i) ||
                                (n[t].anim.stop(o), (e = !<已隐藏>), n.splice(t, <已隐藏>));
                            (!e && o) || ce.dequeue(this, i);
                        })
                );
            },
            finish: function (a) {
                return (
                    !<已隐藏> !== a && (a = a || "fx"),
                        this.each(function () {
                            var e,
                                t = _.get(this),
                                n = t[a + "queue"],
                                r = t[a + "queueHooks"],
                                i = ce.timers,
                                o = n ? n.length : <已隐藏>;
                            for (
                                t.finish = !<已隐藏>,
                                    ce.queue(this, a, []),
                                r && r.stop && r.stop.call(this, !<已隐藏>),
                                    e = i.length;
                                e--;

                            )
                                i[e].elem === this &&
                                i[e].queue === a &&
                                (i[e].anim.stop(!<已隐藏>), i.splice(e, <已隐藏>));
                            for (e = <已隐藏>; e <已隐藏> o; e++)
                                n[e] && n[e].finish && n[e].finish.call(this);
                            delete t.finish;
                        })
                );
            },
        }),
        ce.each(["toggle", "show", "hide"], function (e, r) {
            var i = ce.fn[r];
            ce.fn[r] = function (e, t, n) {
                return null == e || "<已隐藏>已隐藏>" == typeof e
                    ? i.apply(this, arguments)
                    : this.animate(gt(r, !<已隐藏>), e, t, n);
            };
        }),
        ce.each(
            {
                slideDown: gt("show"),
                slideUp: gt("hide"),
                slideToggle: gt("toggle"),
                fadeIn: { opacity: "show" },
                fadeOut: { opacity: "hide" },
                fadeToggle: { opacity: "toggle" },
            },
            function (e, r) {
                ce.fn[e] = function (e, t, n) {
                    return this.animate(r, e, t, n);
                };
            }
        ),
        (ce.timers = []),
        (ce.fx.tick = function () {
            var e,
                t = <已隐藏>,
                n = ce.timers;
            for (st = Date.now(); t <已隐藏> n.length; t++)
                (e = n[t])() || n[t] !== e || n.splice(t--, <已隐藏>);
            n.length || ce.fx.stop(), (st = void <已隐藏>);
        }),
        (ce.fx.timer = function (e) {
            ce.timers.push(e), ce.fx.start();
        }),
        (ce.fx.interval = <已隐藏><已隐藏>),
        (ce.fx.start = function () {
            ut || ((ut = !<已隐藏>), dt());
        }),
        (ce.fx.stop = function () {
            ut = null;
        }),
        (ce.fx.speeds = { slow: 6<已隐藏><已隐藏>, fast: <已隐藏><已隐藏><已隐藏>, _default: 4<已隐藏><已隐藏> }),
        (ce.fn.delay = function (r, e) {
            return (
                (r = (ce.fx && ce.fx.speeds[r]) || r),
                    (e = e || "fx"),
                    this.queue(e, function (e, t) {
                        var n = ie.setTimeout(e, r);
                        t.stop = function () {
                            ie.clearTimeout(n);
                        };
                    })
            );
        }),
        (lt = C.createElement("input")),
        (ct = C.createElement("select").appendChild(C.createElement("option"))),
        (lt.type = "checkbox"),
        (le.checkOn = "" !== lt.value),
        (le.optSelected = ct.selected),
        ((lt = C.createElement("input")).value = "t"),
        (lt.type = "radio"),
        (le.radioValue = "t" === lt.value);
    var mt,
        xt = ce.expr.attrHandle;
    ce.fn.extend({
        attr: function (e, t) {
            return R(this, ce.attr, e, t, <已隐藏> <已隐藏> arguments.length);
        },
        removeAttr: function (e) {
            return this.each(function () {
                ce.removeAttr(this, e);
            });
        },
    }),
        ce.extend({
            attr: function (e, t, n) {
                var r,
                    i,
                    o = e.nodeType;
                if (<已隐藏> !== o && 8 !== o && <已隐藏> !== o)
                    return "undefined" == typeof e.getAttribute
                        ? ce.prop(e, t, n)
                        : ((<已隐藏> === o && ce.isXMLDoc(e)) ||
                        (i =
                            ce.attrHooks[t.toLowerCase()] ||
                            (ce.expr.match.bool.test(t) ? mt : void <已隐藏>)),
                            void <已隐藏> !== n
                                ? null === n
                                    ? void ce.removeAttr(e, t)
                                    : i && "set" in i && void <已隐藏> !== (r = i.set(e, n, t))
                                        ? r
                                        : (e.setAttribute(t, n + ""), n)
                                : i && "get" in i && null !== (r = i.get(e, t))
                                    ? r
                                    : null == (r = ce.find.attr(e, t))
                                        ? void <已隐藏>
                                        : r);
            },
            attrHooks: {
                type: {
                    set: function (e, t) {
                        if (!le.radioValue && "radio" === t && fe(e, "input")) {
                            var n = e.value;
                            return e.setAttribute("type", t), n && (e.value = n), t;
                        }
                    },
                },
            },
            removeAttr: function (e, t) {
                var n,
                    r = <已隐藏>,
                    i = t && t.match(D);
                if (i && <已隐藏> === e.nodeType) while ((n = i[r++])) e.removeAttribute(n);
            },
        }),
        (mt = {
            set: function (e, t, n) {
                return !<已隐藏> === t ? ce.removeAttr(e, n) : e.setAttribute(n, n), n;
            },
        }),
        ce.each(ce.expr.match.bool.source.match(/\w+/g), function (e, t) {
            var a = xt[t] || ce.find.attr;
            xt[t] = function (e, t, n) {
                var r,
                    i,
                    o = t.toLowerCase();
                return (
                    n ||
                    ((i = xt[o]),
                        (xt[o] = r),
                        (r = null != a(e, t, n) ? o : null),
                        (xt[o] = i)),
                        r
                );
            };
        });
    var bt = /^(?:input|select|textarea|button)$/i,
        wt = /^(?:a|area)$/i;
    function Tt(e) {
        return (e.match(D) || []).join(" ");
    }
    function Ct(e) {
        return (e.getAttribute && e.getAttribute("class")) || "";
    }
    function kt(e) {
        return Array.isArray(e) ? e : ("string" == typeof e && e.match(D)) || [];
    }
    ce.fn.extend({
        prop: function (e, t) {
            return R(this, ce.prop, e, t, <已隐藏> <已隐藏> arguments.length);
        },
        removeProp: function (e) {
            return this.each(function () {
                delete this[ce.propFix[e] || e];
            });
        },
    }),
        ce.extend({
            prop: function (e, t, n) {
                var r,
                    i,
                    o = e.nodeType;
                if (<已隐藏> !== o && 8 !== o && <已隐藏> !== o)
                    return (
                        (<已隐藏> === o && ce.isXMLDoc(e)) ||
                        ((t = ce.propFix[t] || t), (i = ce.propHooks[t])),
                            void <已隐藏> !== n
                                ? i && "set" in i && void <已隐藏> !== (r = i.set(e, n, t))
                                    ? r
                                    : (e[t] = n)
                                : i && "get" in i && null !== (r = i.get(e, t))
                                    ? r
                                    : e[t]
                    );
            },
            propHooks: {
                tabIndex: {
                    get: function (e) {
                        var t = ce.find.attr(e, "tabindex");
                        return t
                            ? parseInt(t, <已隐藏><已隐藏>)
                            : bt.test(e.nodeName) || (wt.test(e.nodeName) && e.href)
                                ? <已隐藏>
                                : -<已隐藏>;
                    },
                },
            },
            propFix: { for: "htmlFor", class: "className" },
        }),
    le.optSelected ||
    (ce.propHooks.selected = {
        get: function (e) {
            var t = e.parentNode;
            return t && t.parentNode && t.parentNode.selectedIndex, null;
        },
        set: function (e) {
            var t = e.parentNode;
            t && (t.selectedIndex, t.parentNode && t.parentNode.selectedIndex);
        },
    }),
        ce.each(
            [
                "tabIndex",
                "readOnly",
                "maxLength",
                "cellSpacing",
                "cellPadding",
                "rowSpan",
                "colSpan",
                "useMap",
                "frameBorder",
                "contentEditable",
            ],
            function () {
                ce.propFix[this.toLowerCase()] = this;
            }
        ),
        ce.fn.extend({
            addClass: function (t) {
                var e, n, r, i, o, a;
                return v(t)
                    ? this.each(function (e) {
                        ce(this).addClass(t.call(this, e, Ct(this)));
                    })
                    : (e = kt(t)).length
                        ? this.each(function () {
                            if (
                                ((r = Ct(this)), (n = <已隐藏> === this.nodeType && " " + Tt(r) + " "))
                            ) {
                                for (o = <已隐藏>; o <已隐藏> e.length; o++)
                                    (i = e[o]), n.indexOf(" " + i + " ") <已隐藏> <已隐藏> && (n += i + " ");
                                (a = Tt(n)), r !== a && this.setAttribute("class", a);
                            }
                        })
                        : this;
            },
            removeClass: function (t) {
                var e, n, r, i, o, a;
                return v(t)
                    ? this.each(function (e) {
                        ce(this).removeClass(t.call(this, e, Ct(this)));
                    })
                    : arguments.length
                        ? (e = kt(t)).length
                            ? this.each(function () {
                                if (
                                    ((r = Ct(this)),
                                        (n = <已隐藏> === this.nodeType && " " + Tt(r) + " "))
                                ) {
                                    for (o = <已隐藏>; o <已隐藏> e.length; o++) {
                                        i = e[o];
                                        while (-<已隐藏> <已隐藏> n.indexOf(" " + i + " "))
                                            n = n.replace(" " + i + " ", " ");
                                    }
                                    (a = Tt(n)), r !== a && this.setAttribute("class", a);
                                }
                            })
                            : this
                        : this.attr("class", "");
            },
            toggleClass: function (t, n) {
                var e,
                    r,
                    i,
                    o,
                    a = typeof t,
                    s = "string" === a || Array.isArray(t);
                return v(t)
                    ? this.each(function (e) {
                        ce(this).toggleClass(t.call(this, e, Ct(this), n), n);
                    })
                    : "<已隐藏>已隐藏>" == typeof n && s
                        ? n
                            ? this.addClass(t)
                            : this.removeClass(t)
                        : ((e = kt(t)),
                            this.each(function () {
                                if (s)
                                    for (o = ce(this), i = <已隐藏>; i <已隐藏> e.length; i++)
                                        (r = e[i]), o.hasClass(r) ? o.removeClass(r) : o.addClass(r);
                                else
                                    (void <已隐藏> !== t && "<已隐藏>已隐藏>" !== a) ||
                                    ((r = Ct(this)) && _.set(this, "<已隐藏>已隐藏>lassName__", r),
                                    this.setAttribute &&
                                    this.setAttribute(
                                        "class",
                                        r || !<已隐藏> === t ? "" : _.get(this, "<已隐藏>已隐藏>lassName__") || ""
                                    ));
                            }));
            },
            hasClass: function (e) {
                var t,
                    n,
                    r = <已隐藏>;
                t = " " + e + " ";
                while ((n = this[r++]))
                    if (<已隐藏> === n.nodeType && -<已隐藏> <已隐藏> (" " + Tt(Ct(n)) + " ").indexOf(t))
                        return !<已隐藏>;
                return !<已隐藏>;
            },
        });
    var St = /\r/g;
    ce.fn.extend({
        val: function (n) {
            var r,
                e,
                i,
                t = this[<已隐藏>];
            return arguments.length
                ? ((i = v(n)),
                    this.each(function (e) {
                        var t;
                        <已隐藏> === this.nodeType &&
                        (null == (t = i ? n.call(this, e, ce(this).val()) : n)
                            ? (t = "")
                            : "number" == typeof t
                                ? (t += "")
                                : Array.isArray(t) &&
                                (t = ce.map(t, function (e) {
                                    return null == e ? "" : e + "";
                                })),
                        ((r =
                                ce.valHooks[this.type] ||
                                ce.valHooks[this.nodeName.toLowerCase()]) &&
                            "set" in r &&
                            void <已隐藏> !== r.set(this, t, "value")) ||
                        (this.value = t));
                    }))
                : t
                    ? (r = ce.valHooks[t.type] || ce.valHooks[t.nodeName.toLowerCase()]) &&
                    "get" in r &&
                    void <已隐藏> !== (e = r.get(t, "value"))
                        ? e
                        : "string" == typeof (e = t.value)
                            ? e.replace(St, "")
                            : null == e
                                ? ""
                                : e
                    : void <已隐藏>;
        },
    }),
        ce.extend({
            valHooks: {
                option: {
                    get: function (e) {
                        var t = ce.find.attr(e, "value");
                        return null != t ? t : Tt(ce.text(e));
                    },
                },
                select: {
                    get: function (e) {
                        var t,
                            n,
                            r,
                            i = e.options,
                            o = e.selectedIndex,
                            a = "select-one" === e.type,
                            s = a ? null : [],
                            u = a ? o + <已隐藏> : i.length;
                        for (r = o <已隐藏> <已隐藏> ? u : a ? o : <已隐藏>; r <已隐藏> u; r++)
                            if (
                                ((n = i[r]).selected || r === o) &&
                                !n.disabled &&
                                (!n.parentNode.disabled || !fe(n.parentNode, "optgroup"))
                            ) {
                                if (((t = ce(n).val()), a)) return t;
                                s.push(t);
                            }
                        return s;
                    },
                    set: function (e, t) {
                        var n,
                            r,
                            i = e.options,
                            o = ce.makeArray(t),
                            a = i.length;
                        while (a--)
                            ((r = i[a]).selected =
                                -<已隐藏> <已隐藏> ce.inArray(ce.valHooks.option.get(r), o)) && (n = !<已隐藏>);
                        return n || (e.selectedIndex = -<已隐藏>), o;
                    },
                },
            },
        }),
        ce.each(["radio", "checkbox"], function () {
            (ce.valHooks[this] = {
                set: function (e, t) {
                    if (Array.isArray(t))
                        return (e.checked = -<已隐藏> <已隐藏> ce.inArray(ce(e).val(), t));
                },
            }),
            le.checkOn ||
            (ce.valHooks[this].get = function (e) {
                return null === e.getAttribute("value") ? "on" : e.value;
            });
        });
    var Et = ie.location,
        jt = { guid: Date.now() },
        At = /\?/;
    ce.parseXML = function (e) {
        var t, n;
        if (!e || "string" != typeof e) return null;
        try {
            t = new ie.DOMParser().parseFromString(e, "text/xml");
        } catch (e) {}
        return (
            (n = t && t.getElementsByTagName("parsererror")[<已隐藏>]),
            (t && !n) ||
            ce.error(
                "Invalid XML: " +
                (n
                    ? ce
                        .map(n.childNodes, function (e) {
                            return e.textContent;
                        })
                        .join("\n")
                    : e)
            ),
                t
        );
    };
    var Dt = /^(?:focusinfocus|focusoutblur)$/,
        Nt = function (e) {
            e.stopPropagation();
        };
    ce.extend(ce.event, {
        trigger: function (e, t, n, r) {
            var i,
                o,
                a,
                s,
                u,
                l,
                c,
                f,
                p = [n || C],
                d = ue.call(e, "type") ? e.type : e,
                h = ue.call(e, "namespace") ? e.namespace.split(".") : [];
            if (
                ((o = f = a = n = n || C),
                <已隐藏> !== n.nodeType &&
                8 !== n.nodeType &&
                !Dt.test(d + ce.event.triggered) &&
                (-<已隐藏> <已隐藏> d.indexOf(".") && ((d = (h = d.split(".")).shift()), h.sort()),
                    (u = d.indexOf(":") <已隐藏> <已隐藏> && "on" + d),
                    ((e = e[ce.expando]
                        ? e
                        : new ce.Event(d, "object" == typeof e && e)).isTrigger = r
                        ? <已隐藏>
                        : <已隐藏>),
                    (e.namespace = h.join(".")),
                    (e.rnamespace = e.namespace
                        ? new RegExp("(^|\\.)" + h.join("\\.(?:.*\\.|)") + "(\\.|$)")
                        : null),
                    (e.result = void <已隐藏>),
                e.target || (e.target = n),
                    (t = null == t ? [e] : ce.makeArray(t, [e])),
                    (c = ce.event.special[d] || {}),
                r || !c.trigger || !<已隐藏> !== c.trigger.apply(n, t)))
            ) {
                if (!r && !c.noBubble && !y(n)) {
                    for (
                        s = c.delegateType || d, Dt.test(s + d) || (o = o.parentNode);
                        o;
                        o = o.parentNode
                    )
                        p.push(o), (a = o);
                    a === (n.ownerDocument || C) &&
                    p.push(a.defaultView || a.parentWindow || ie);
                }
                i = <已隐藏>;
                while ((o = p[i++]) && !e.isPropagationStopped())
                    (f = o),
                        (e.type = <已隐藏> <已隐藏> i ? s : c.bindType || d),
                    (l =
                        (_.get(o, "events") || Object.create(null))[e.type] &&
                        _.get(o, "handle")) && l.apply(o, t),
                    (l = u && o[u]) &&
                    l.apply &&
                    $(o) &&
                    ((e.result = l.apply(o, t)),
                    !<已隐藏> === e.result && e.preventDefault());
                return (
                    (e.type = d),
                    r ||
                    e.isDefaultPrevented() ||
                    (c._default && !<已隐藏> !== c._default.apply(p.pop(), t)) ||
                    !$(n) ||
                    (u &&
                        v(n[d]) &&
                        !y(n) &&
                        ((a = n[u]) && (n[u] = null),
                            (ce.event.triggered = d),
                        e.isPropagationStopped() && f.addEventListener(d, Nt),
                            n[d](),
                        e.isPropagationStopped() && f.removeEventListener(d, Nt),
                            (ce.event.triggered = void <已隐藏>),
                        a && (n[u] = a))),
                        e.result
                );
            }
        },
        simulate: function (e, t, n) {
            var r = ce.extend(new ce.Event(), n, { type: e, isSimulated: !<已隐藏> });
            ce.event.trigger(r, null, t);
        },
    }),
        ce.fn.extend({
            trigger: function (e, t) {
                return this.each(function () {
                    ce.event.trigger(e, t, this);
                });
            },
            triggerHandler: function (e, t) {
                var n = this[<已隐藏>];
                if (n) return ce.event.trigger(e, t, n, !<已隐藏>);
            },
        });
    var qt = /\[\]$/,
        Lt = "<已隐藏>已隐藏>",
        Ht = /^(?:submit|button|image|reset|file)$/i,
        Ot = /^(?:input|select|textarea|keygen)/i;
    function Pt(n, e, r, i) {
        var t;
        if (Array.isArray(e))
            ce.each(e, function (e, t) {
                r || qt.test(n)
                    ? i(n, t)
                    : Pt(
                        n + "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + ("object" == typeof t && null != t ? e : "") + "]",
                        t,
                        r,
                        i
                    );
            });
        else if (r || "object" !== x(e)) i(n, e);
        else for (t in e) Pt(n + "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + t + "]", e[t], r, i);
    }
    (ce.param = function (e, t) {
        var n,
            r = [],
            i = function (e, t) {
                var n = v(t) ? t() : t;
                r[r.length] =
                    encodeURIComponent(e) + "=" + encodeURIComponent(null == n ? "" : n);
            };
        if (null == e) return "";
        if (Array.isArray(e) || (e.jquery && !ce.isPlainObject(e)))
            ce.each(e, function () {
                i(this.name, this.value);
            });
        else for (n in e) Pt(n, e[n], t, i);
        return r.join("&");
    }),
        ce.fn.extend({
            serialize: function () {
                return ce.param(this.serializeArray());
            },
            serializeArray: function () {
                return this.map(function () {
                    var e = ce.prop(this, "elements");
                    return e ? ce.makeArray(e) : this;
                })
                    .filter(function () {
                        var e = this.type;
                        return (
                            this.name &&
                            !ce(this).is(":disabled") &&
                            Ot.test(this.nodeName) &&
                            !Ht.test(e) &&
                            (this.checked || !we.test(e))
                        );
                    })
                    .map(function (e, t) {
                        var n = ce(this).val();
                        return null == n
                            ? null
                            : Array.isArray(n)
                                ? ce.map(n, function (e) {
                                    return { name: t.name, value: e.replace(Lt, "\r\n") };
                                })
                                : { name: t.name, value: n.replace(Lt, "\r\n") };
                    })
                    .get();
            },
        });
    var Rt = /%<已隐藏><已隐藏>/g,
        Mt = /#.*$/,
        It = /([?&])_=[^&]*/,
        Wt = /^(.*?):[ \t]*([^\r\n]*)$/gm,
        Ft = /^(?:GET|HEAD)$/,
        $t = /^\/\//,
        Bt = {},
        _t = {},
        Xt = "*/".concat("*"),
        Ut = C.createElement("a");
    function zt(o) {
        return function (e, t) {
            "string" != typeof e && ((t = e), (e = "*"));
            var n,
                r = <已隐藏>,
                i = e.toLowerCase().match(D) || [];
            if (v(t))
                while ((n = i[r++]))
                    "+" === n[<已隐藏>]
                        ? ((n = n.slice(<已隐藏>) || "*"), (o[n] = o[n] || []).unshift(t))
                        : (o[n] = o[n] || []).push(t);
        };
    }
    function Vt(t, i, o, a) {
        var s = {},
            u = t === _t;
        function l(e) {
            var r;
            return (
                (s[e] = !<已隐藏>),
                    ce.each(t[e] || [], function (e, t) {
                        var n = t(i, o, a);
                        return "string" != typeof n || u || s[n]
                            ? u
                                ? !(r = n)
                                : void <已隐藏>
                            : (i.dataTypes.unshift(n), l(n), !<已隐藏>);
                    }),
                    r
            );
        }
        return l(i.dataTypes[<已隐藏>]) || (!s["*"] && l("*"));
    }
    function Gt(e, t) {
        var n,
            r,
            i = ce.ajaxSettings.flatOptions || {};
        for (n in t) void <已隐藏> !== t[n] && ((i[n] ? e : r || (r = {}))[n] = t[n]);
        return r && ce.extend(!<已隐藏>, e, r), e;
    }
    (Ut.href = Et.href),
        ce.extend({
            active: <已隐藏>,
            lastModified: {},
            etag: {},
            ajaxSettings: {
                url: Et.href,
                type: "GET",
                isLocal:
                    /^(?:about|app|app-storage|.+-extension|file|res|widget):$/.test(
                        Et.protocol
                    ),
                global: !<已隐藏>,
                processData: !<已隐藏>,
                async: !<已隐藏>,
                contentType: "application/x-www-form-urlencoded; charset=UTF-8",
                accepts: {
                    "*": Xt,
                    text: "text/plain",
                    html: "text/html",
                    xml: "application/xml, text/xml",
                    json: "application/json, text/javascript",
                },
                contents: { xml: /\bxml\b/, html: /\bhtml/, json: /\bjson\b/ },
                responseFields: {
                    xml: "responseXML",
                    text: "responseText",
                    json: "responseJSON",
                },
                converters: {
                    "* text": String,
                    "text html": !<已隐藏>,
                    "text json": JSON.parse,
                    "text xml": ce.parseXML,
                },
                flatOptions: { url: !<已隐藏>, context: !<已隐藏> },
            },
            ajaxSetup: function (e, t) {
                return t ? Gt(Gt(e, ce.ajaxSettings), t) : Gt(ce.ajaxSettings, e);
            },
            ajaxPrefilter: zt(Bt),
            ajaxTransport: zt(_t),
            ajax: function (e, t) {
                "object" == typeof e && ((t = e), (e = void <已隐藏>)), (t = t || {});
                var c,
                    f,
                    p,
                    n,
                    d,
                    r,
                    h,
                    g,
                    i,
                    o,
                    v = ce.ajaxSetup({}, t),
                    y = v.context || v,
                    m = v.context && (y.nodeType || y.jquery) ? ce(y) : ce.event,
                    x = ce.Deferred(),
                    b = ce.Callbacks("once memory"),
                    w = v.statusCode || {},
                    a = {},
                    s = {},
                    u = "canceled",
                    T = {
                        readyState: <已隐藏>,
                        getResponseHeader: function (e) {
                            var t;
                            if (h) {
                                if (!n) {
                                    n = {};
                                    while ((t = Wt.exec(p)))
                                        n[t[<已隐藏>].toLowerCase() + " "] = (
                                            n[t[<已隐藏>].toLowerCase() + " "] || []
                                        ).concat(t[<已隐藏>]);
                                }
                                t = n[e.toLowerCase() + " "];
                            }
                            return null == t ? null : t.join(", ");
                        },
                        getAllResponseHeaders: function () {
                            return h ? p : null;
                        },
                        setRequestHeader: function (e, t) {
                            return (
                                null == h &&
                                ((e = s[e.toLowerCase()] = s[e.toLowerCase()] || e),
                                    (a[e] = t)),
                                    this
                            );
                        },
                        overrideMimeType: function (e) {
                            return null == h && (v.mimeType = e), this;
                        },
                        statusCode: function (e) {
                            var t;
                            if (e)
                                if (h) T.always(e[T.status]);
                                else for (t in e) w[t] = [w[t], e[t]];
                            return this;
                        },
                        abort: function (e) {
                            var t = e || u;
                            return c && c.abort(t), l(<已隐藏>, t), this;
                        },
                    };
                if (
                    (x.promise(T),
                        (v.url = ((e || v.url || Et.href) + "").replace(
                            $t,
                            Et.protocol + "//"
                        )),
                        (v.type = t.method || t.type || v.method || v.type),
                        (v.dataTypes = (v.dataType || "*").toLowerCase().match(D) || [""]),
                    null == v.crossDomain)
                ) {
                    r = C.createElement("a");
                    try {
                        (r.href = v.url),
                            (r.href = r.href),
                            (v.crossDomain =
                                Ut.protocol + "//" + Ut.host != r.protocol + "//" + r.host);
                    } catch (e) {
                        v.crossDomain = !<已隐藏>;
                    }
                }
                if (
                    (v.data &&
                    v.processData &&
                    "string" != typeof v.data &&
                    (v.data = ce.param(v.data, v.traditional)),
                        Vt(Bt, v, t, T),
                        h)
                )
                    return T;
                for (i in ((g = ce.event && v.global) &&
                <已隐藏> == ce.active++ &&
                ce.event.trigger("ajaxStart"),
                    (v.type = v.type.toUpperCase()),
                    (v.hasContent = !Ft.test(v.type)),
                    (f = v.url.replace(Mt, "")),
                    v.hasContent
                        ? v.data &&
                        v.processData &&
                        <已隐藏> ===
                        (v.contentType || "").indexOf(
                            "application/x-www-form-urlencoded"
                        ) &&
                        (v.data = v.data.replace(Rt, "+"))
                        : ((o = v.url.slice(f.length)),
                        v.data &&
                        (v.processData || "string" == typeof v.data) &&
                        ((f += (At.test(f) ? "&" : "?") + v.data), delete v.data),
                        !<已隐藏> === v.cache &&
                        ((f = f.replace(It, "$<已隐藏>已隐藏>")),
                            (o = (At.test(f) ? "&" : "?") + "_=" + jt.guid++ + o)),
                            (v.url = f + o)),
                v.ifModified &&
                (ce.lastModified[f] &&
                T.setRequestHeader("If-Modified-Since", ce.lastModified[f]),
                ce.etag[f] && T.setRequestHeader("If-None-Match", ce.etag[f])),
                ((v.data && v.hasContent && !<已隐藏> !== v.contentType) || t.contentType) &&
                T.setRequestHeader("Content-Type", v.contentType),
                    T.setRequestHeader(
                        "Accept",
                        v.dataTypes[<已隐藏>] && v.accepts[v.dataTypes[<已隐藏>]]
                            ? v.accepts[v.dataTypes[<已隐藏>]] +
                            ("*" !== v.dataTypes[<已隐藏>] ? ", " + Xt + "; q=<已隐藏>已隐藏>.<已隐藏>已隐藏><已隐藏>已隐藏>" : "")
                            : v.accepts["*"]
                    ),
                    v.headers))
                    T.setRequestHeader(i, v.headers[i]);
                if (v.beforeSend && (!<已隐藏> === v.beforeSend.call(y, T, v) || h))
                    return T.abort();
                if (
                    ((u = "abort"),
                        b.add(v.complete),
                        T.done(v.success),
                        T.fail(v.error),
                        (c = Vt(_t, v, t, T)))
                ) {
                    if (((T.readyState = <已隐藏>), g && m.trigger("ajaxSend", [T, v]), h))
                        return T;
                    v.async &&
                    <已隐藏> <已隐藏> v.timeout &&
                    (d = ie.setTimeout(function () {
                        T.abort("timeout");
                    }, v.timeout));
                    try {
                        (h = !<已隐藏>), c.send(a, l);
                    } catch (e) {
                        if (h) throw e;
                        l(-<已隐藏>, e);
                    }
                } else l(-<已隐藏>, "No Transport");
                function l(e, t, n, r) {
                    var i,
                        o,
                        a,
                        s,
                        u,
                        l = t;
                    h ||
                    ((h = !<已隐藏>),
                    d && ie.clearTimeout(d),
                        (c = void <已隐藏>),
                        (p = r || ""),
                        (T.readyState = <已隐藏> <已隐藏> e ? 4 : <已隐藏>),
                        (i = (<已隐藏><已隐藏><已隐藏> <已隐藏>= e && e <已隐藏> <已隐藏><已隐藏><已隐藏>) || <已隐藏><已隐藏>4 === e),
                    n &&
                    (s = (function (e, t, n) {
                        var r,
                            i,
                            o,
                            a,
                            s = e.contents,
                            u = e.dataTypes;
                        while ("*" === u[<已隐藏>])
                            u.shift(),
                            void <已隐藏> === r &&
                            (r = e.mimeType || t.getResponseHeader("Content-Type"));
                        if (r)
                            for (i in s)
                                if (s[i] && s[i].test(r)) {
                                    u.unshift(i);
                                    break;
                                }
                        if (u[<已隐藏>] in n) o = u[<已隐藏>];
                        else {
                            for (i in n) {
                                if (!u[<已隐藏>] || e.converters[i + " " + u[<已隐藏>]]) {
                                    o = i;
                                    break;
                                }
                                a || (a = i);
                            }
                            o = o || a;
                        }
                        if (o) return o !== u[<已隐藏>] && u.unshift(o), n[o];
                    })(v, T, n)),
                    !i &&
                    -<已隐藏> <已隐藏> ce.inArray("script", v.dataTypes) &&
                    ce.inArray("json", v.dataTypes) <已隐藏> <已隐藏> &&
                    (v.converters["text script"] = function () {}),
                        (s = (function (e, t, n, r) {
                            var i,
                                o,
                                a,
                                s,
                                u,
                                l = {},
                                c = e.dataTypes.slice();
                            if (c[<已隐藏>])
                                for (a in e.converters) l[a.toLowerCase()] = e.converters[a];
                            o = c.shift();
                            while (o)
                                if (
                                    (e.responseFields[o] && (n[e.responseFields[o]] = t),
                                    !u && r && e.dataFilter && (t = e.dataFilter(t, e.dataType)),
                                        (u = o),
                                        (o = c.shift()))
                                )
                                    if ("*" === o) o = u;
                                    else if ("*" !== u && u !== o) {
                                        if (!(a = l[u + " " + o] || l["* " + o]))
                                            for (i in l)
                                                if (
                                                    (s = i.split(" "))[<已隐藏>] === o &&
                                                    (a = l[u + " " + s[<已隐藏>]] || l["* " + s[<已隐藏>]])
                                                ) {
                                                    !<已隐藏> === a
                                                        ? (a = l[i])
                                                        : !<已隐藏> !== l[i] && ((o = s[<已隐藏>]), c.unshift(s[<已隐藏>]));
                                                    break;
                                                }
                                        if (!<已隐藏> !== a)
                                            if (a && e["throws"]) t = a(t);
                                            else
                                                try {
                                                    t = a(t);
                                                } catch (e) {
                                                    return {
                                                        state: "parsererror",
                                                        error: a
                                                            ? e
                                                            : "No conversion from " + u + " to " + o,
                                                    };
                                                }
                                    }
                            return { state: "success", data: t };
                        })(v, s, T, i)),
                        i
                            ? (v.ifModified &&
                            ((u = T.getResponseHeader("Last-Modified")) &&
                            (ce.lastModified[f] = u),
                            (u = T.getResponseHeader("etag")) && (ce.etag[f] = u)),
                                <已隐藏><已隐藏>4 === e || "HEAD" === v.type
                                    ? (l = "nocontent")
                                    : <已隐藏><已隐藏>4 === e
                                        ? (l = "notmodified")
                                        : ((l = s.state), (o = s.data), (i = !(a = s.error))))
                            : ((a = l), (!e && l) || ((l = "error"), e <已隐藏> <已隐藏> && (e = <已隐藏>))),
                        (T.status = e),
                        (T.statusText = (t || l) + ""),
                        i ? x.resolveWith(y, [o, l, T]) : x.rejectWith(y, [T, l, a]),
                        T.statusCode(w),
                        (w = void <已隐藏>),
                    g && m.trigger(i ? "ajaxSuccess" : "ajaxError", [T, v, i ? o : a]),
                        b.fireWith(y, [T, l]),
                    g &&
                    (m.trigger("ajaxComplete", [T, v]),
                    --ce.active || ce.event.trigger("ajaxStop")));
                }
                return T;
            },
            getJSON: function (e, t, n) {
                return ce.get(e, t, n, "json");
            },
            getScript: function (e, t) {
                return ce.get(e, void <已隐藏>, t, "script");
            },
        }),
        ce.each(["get", "post"], function (e, i) {
            ce[i] = function (e, t, n, r) {
                return (
                    v(t) && ((r = r || n), (n = t), (t = void <已隐藏>)),
                        ce.ajax(
                            ce.extend(
                                { url: e, type: i, dataType: r, data: t, success: n },
                                ce.isPlainObject(e) && e
                            )
                        )
                );
            };
        }),
        ce.ajaxPrefilter(function (e) {
            var t;
            for (t in e.headers)
                "content-type" === t.toLowerCase() &&
                (e.contentType = e.headers[t] || "");
        }),
        (ce._evalUrl = function (e, t, n) {
            return ce.ajax({
                url: e,
                type: "GET",
                dataType: "script",
                cache: !<已隐藏>,
                async: !<已隐藏>,
                global: !<已隐藏>,
                converters: { "text script": function () {} },
                dataFilter: function (e) {
                    ce.globalEval(e, t, n);
                },
            });
        }),
        ce.fn.extend({
            wrapAll: function (e) {
                var t;
                return (
                    this[<已隐藏>] &&
                    (v(e) && (e = e.call(this[<已隐藏>])),
                        (t = ce(e, this[<已隐藏>].ownerDocument).eq(<已隐藏>).clone(!<已隐藏>)),
                    this[<已隐藏>].parentNode && t.insertBefore(this[<已隐藏>]),
                        t
                            .map(function () {
                                var e = this;
                                while (e.firstElementChild) e = e.firstElementChild;
                                return e;
                            })
                            .append(this)),
                        this
                );
            },
            wrapInner: function (n) {
                return v(n)
                    ? this.each(function (e) {
                        ce(this).wrapInner(n.call(this, e));
                    })
                    : this.each(function () {
                        var e = ce(this),
                            t = e.contents();
                        t.length ? t.wrapAll(n) : e.append(n);
                    });
            },
            wrap: function (t) {
                var n = v(t);
                return this.each(function (e) {
                    ce(this).wrapAll(n ? t.call(this, e) : t);
                });
            },
            unwrap: function (e) {
                return (
                    this.parent(e)
                        .not("body")
                        .each(function () {
                            ce(this).replaceWith(this.childNodes);
                        }),
                        this
                );
            },
        }),
        (ce.expr.pseudos.hidden = function (e) {
            return !ce.expr.pseudos.visible(e);
        }),
        (ce.expr.pseudos.visible = function (e) {
            return !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
        }),
        (ce.ajaxSettings.xhr = function () {
            try {
                return new ie.XMLHttpRequest();
            } catch (e) {}
        });
    var Yt = { <已隐藏>: <已隐藏><已隐藏><已隐藏>, <已隐藏><已隐藏><已隐藏><已隐藏>: <已隐藏><已隐藏>4 },
        Qt = ce.ajaxSettings.xhr();
    (le.cors = !!Qt && "withCredentials" in Qt),
        (le.ajax = Qt = !!Qt),
        ce.ajaxTransport(function (i) {
            var o, a;
            if (le.cors || (Qt && !i.crossDomain))
                return {
                    send: function (e, t) {
                        var n,
                            r = i.xhr();
                        if (
                            (r.open(i.type, i.url, i.async, i.username, i.password),
                                i.xhrFields)
                        )
                            for (n in i.xhrFields) r[n] = i.xhrFields[n];
                        for (n in (i.mimeType &&
                        r.overrideMimeType &&
                        r.overrideMimeType(i.mimeType),
                        i.crossDomain ||
                        e["X-Requested-With"] ||
                        (e["X-Requested-With"] = "XMLHttpRequest"),
                            e))
                            r.setRequestHeader(n, e[n]);
                        (o = function (e) {
                            return function () {
                                o &&
                                ((o =
                                    a =
                                        r.onload =
                                            r.onerror =
                                                r.onabort =
                                                    r.ontimeout =
                                                        r.onreadystatechange =
                                                            null),
                                    "abort" === e
                                        ? r.abort()
                                        : "error" === e
                                            ? "number" != typeof r.status
                                                ? t(<已隐藏>, "error")
                                                : t(r.status, r.statusText)
                                            : t(
                                                Yt[r.status] || r.status,
                                                r.statusText,
                                                "text" !== (r.responseType || "text") ||
                                                "string" != typeof r.responseText
                                                    ? { binary: r.response }
                                                    : { text: r.responseText },
                                                r.getAllResponseHeaders()
                                            ));
                            };
                        }),
                            (r.onload = o()),
                            (a = r.onerror = r.ontimeout = o("error")),
                            void <已隐藏> !== r.onabort
                                ? (r.onabort = a)
                                : (r.onreadystatechange = function () {
                                    4 === r.readyState &&
                                    ie.setTimeout(function () {
                                        o && a();
                                    });
                                }),
                            (o = o("abort"));
                        try {
                            r.send((i.hasContent && i.data) || null);
                        } catch (e) {
                            if (o) throw e;
                        }
                    },
                    abort: function () {
                        o && o();
                    },
                };
        }),
        ce.ajaxPrefilter(function (e) {
            e.crossDomain && (e.contents.script = !<已隐藏>);
        }),
        ce.ajaxSetup({
            accepts: {
                script:
                    "text/javascript, application/javascript, application/ecmascript, application/x-ecmascript",
            },
            contents: { script: /\b(?:java|ecma)script\b/ },
            converters: {
                "text script": function (e) {
                    return ce.globalEval(e), e;
                },
            },
        }),
        ce.ajaxPrefilter("script", function (e) {
            void <已隐藏> === e.cache && (e.cache = !<已隐藏>), e.crossDomain && (e.type = "GET");
        }),
        ce.ajaxTransport("script", function (n) {
            var r, i;
            if (n.crossDomain || n.scriptAttrs)
                return {
                    send: function (e, t) {
                        (r = ce("<已隐藏>已隐藏>script>")
                            .attr(n.scriptAttrs || {})
                            .prop({ charset: n.scriptCharset, src: n.url })
                            .on(
                                "load error",
                                (i = function (e) {
                                    r.remove(),
                                        (i = null),
                                    e && t("error" === e.type ? 4<已隐藏>4 : <已隐藏><已隐藏><已隐藏>, e.type);
                                })
                            )),
                            C.head.appendChild(r[<已隐藏>]);
                    },
                    abort: function () {
                        i && i();
                    },
                };
        });
    var Jt,
        Kt = [],
        Zt = /(=)\?(?=&|$)|\?\?/;
    ce.ajaxSetup({
        jsonp: "callback",
        jsonpCallback: function () {
            var e = Kt.pop() || ce.expando + "_" + jt.guid++;
            return (this[e] = !<已隐藏>), e;
        },
    }),
        ce.ajaxPrefilter("json jsonp", function (e, t, n) {
            var r,
                i,
                o,
                a =
                    !<已隐藏> !== e.jsonp &&
                    (Zt.test(e.url)
                        ? "url"
                        : "string" == typeof e.data &&
                        <已隐藏> ===
                        (e.contentType || "").indexOf(
                            "application/x-www-form-urlencoded"
                        ) &&
                        Zt.test(e.data) &&
                        "data");
            if (a || "jsonp" === e.dataTypes[<已隐藏>])
                return (
                    (r = e.jsonpCallback =
                        v(e.jsonpCallback) ? e.jsonpCallback() : e.jsonpCallback),
                        a
                            ? (e[a] = e[a].replace(Zt, "$<已隐藏>已隐藏>" + r))
                            : !<已隐藏> !== e.jsonp &&
                            (e.url += (At.test(e.url) ? "&" : "?") + e.jsonp + "=" + r),
                        (e.converters["script json"] = function () {
                            return o || ce.error(r + " was not called"), o[<已隐藏>];
                        }),
                        (e.dataTypes[<已隐藏>] = "json"),
                        (i = ie[r]),
                        (ie[r] = function () {
                            o = arguments;
                        }),
                        n.always(function () {
                            void <已隐藏> === i ? ce(ie).removeProp(r) : (ie[r] = i),
                            e[r] && ((e.jsonpCallback = t.jsonpCallback), Kt.push(r)),
                            o && v(i) && i(o[<已隐藏>]),
                                (o = i = void <已隐藏>);
                        }),
                        "script"
                );
        }),
        (le.createHTMLDocument =
            (((Jt = C.implementation.createHTMLDocument("").body).innerHTML =
                "<已隐藏>已隐藏>form><已隐藏>已隐藏>/form><已隐藏>已隐藏>form><已隐藏>已隐藏>/form>"),
            <已隐藏> === Jt.childNodes.length)),
        (ce.parseHTML = function (e, t, n) {
            return "string" != typeof e
                ? []
                : ("<已隐藏>已隐藏>" == typeof t && ((n = t), (t = !<已隐藏>)),
                t ||
                (le.createHTMLDocument
                    ? (((r = (t =
                        C.implementation.createHTMLDocument("")).createElement(
                        "base"
                    )).href = C.location.href),
                        t.head.appendChild(r))
                    : (t = C)),
                    (o = !n && []),
                    (i = w.exec(e))
                        ? [t.createElement(i[<已隐藏>])]
                        : ((i = Ae([e], t, o)),
                        o && o.length && ce(o).remove(),
                            ce.merge([], i.childNodes)));
            var r, i, o;
        }),
        (ce.fn.load = function (e, t, n) {
            var r,
                i,
                o,
                a = this,
                s = e.indexOf(" ");
            return (
                -<已隐藏> <已隐藏> s && ((r = Tt(e.slice(s))), (e = e.slice(<已隐藏>, s))),
                    v(t)
                        ? ((n = t), (t = void <已隐藏>))
                        : t && "object" == typeof t && (i = "POST"),
                <已隐藏> <已隐藏> a.length &&
                ce
                    .ajax({ url: e, type: i || "GET", dataType: "html", data: t })
                    .done(function (e) {
                        (o = arguments),
                            a.html(r ? ce("<已隐藏>已隐藏>div>").append(ce.parseHTML(e)).find(r) : e);
                    })
                    .always(
                        n &&
                        function (e, t) {
                            a.each(function () {
                                n.apply(this, o || [e.responseText, t, e]);
                            });
                        }
                    ),
                    this
            );
        }),
        (ce.expr.pseudos.animated = function (t) {
            return ce.grep(ce.timers, function (e) {
                return t === e.elem;
            }).length;
        }),
        (ce.offset = {
            setOffset: function (e, t, n) {
                var r,
                    i,
                    o,
                    a,
                    s,
                    u,
                    l = ce.css(e, "position"),
                    c = ce(e),
                    f = {};
                "static" === l && (e.style.position = "relative"),
                    (s = c.offset()),
                    (o = ce.css(e, "top")),
                    (u = ce.css(e, "left")),
                    ("absolute" === l || "fixed" === l) && -<已隐藏> <已隐藏> (o + u).indexOf("auto")
                        ? ((a = (r = c.position()).top), (i = r.left))
                        : ((a = parseFloat(o) || <已隐藏>), (i = parseFloat(u) || <已隐藏>)),
                v(t) && (t = t.call(e, n, ce.extend({}, s))),
                null != t.top && (f.top = t.top - s.top + a),
                null != t.left && (f.left = t.left - s.left + i),
                    "using" in t ? t.using.call(e, f) : c.css(f);
            },
        }),
        ce.fn.extend({
            offset: function (t) {
                if (arguments.length)
                    return void <已隐藏> === t
                        ? this
                        : this.each(function (e) {
                            ce.offset.setOffset(this, t, e);
                        });
                var e,
                    n,
                    r = this[<已隐藏>];
                return r
                    ? r.getClientRects().length
                        ? ((e = r.getBoundingClientRect()),
                            (n = r.ownerDocument.defaultView),
                            { top: e.top + n.pageYOffset, left: e.left + n.pageXOffset })
                        : { top: <已隐藏>, left: <已隐藏> }
                    : void <已隐藏>;
            },
            position: function () {
                if (this[<已隐藏>]) {
                    var e,
                        t,
                        n,
                        r = this[<已隐藏>],
                        i = { top: <已隐藏>, left: <已隐藏> };
                    if ("fixed" === ce.css(r, "position")) t = r.getBoundingClientRect();
                    else {
                        (t = this.offset()),
                            (n = r.ownerDocument),
                            (e = r.offsetParent || n.documentElement);
                        while (
                            e &&
                            (e === n.body || e === n.documentElement) &&
                            "static" === ce.css(e, "position")
                            )
                            e = e.parentNode;
                        e &&
                        e !== r &&
                        <已隐藏> === e.nodeType &&
                        (((i = ce(e).offset()).top += ce.css(e, "borderTopWidth", !<已隐藏>)),
                            (i.left += ce.css(e, "borderLeftWidth", !<已隐藏>)));
                    }
                    return {
                        top: t.top - i.top - ce.css(r, "marginTop", !<已隐藏>),
                        left: t.left - i.left - ce.css(r, "marginLeft", !<已隐藏>),
                    };
                }
            },
            offsetParent: function () {
                return this.map(function () {
                    var e = this.offsetParent;
                    while (e && "static" === ce.css(e, "position")) e = e.offsetParent;
                    return e || J;
                });
            },
        }),
        ce.each(
            { scrollLeft: "pageXOffset", scrollTop: "pageYOffset" },
            function (t, i) {
                var o = "pageYOffset" === i;
                ce.fn[t] = function (e) {
                    return R(
                        this,
                        function (e, t, n) {
                            var r;
                            if (
                                (y(e) ? (r = e) : 9 === e.nodeType && (r = e.defaultView),
                                void <已隐藏> === n)
                            )
                                return r ? r[i] : e[t];
                            r
                                ? r.scrollTo(o ? r.pageXOffset : n, o ? n : r.pageYOffset)
                                : (e[t] = n);
                        },
                        t,
                        e,
                        arguments.length
                    );
                };
            }
        ),
        ce.each(["top", "left"], function (e, n) {
            ce.cssHooks[n] = Ye(le.pixelPosition, function (e, t) {
                if (t)
                    return (t = Ge(e, n)), _e.test(t) ? ce(e).position()[n] + "px" : t;
            });
        }),
        ce.each({ Height: "height", Width: "width" }, function (a, s) {
            ce.each(
                { padding: "inner" + a, content: s, "": "outer" + a },
                function (r, o) {
                    ce.fn[o] = function (e, t) {
                        var n = arguments.length && (r || "<已隐藏>已隐藏>" != typeof e),
                            i = r || (!<已隐藏> === e || !<已隐藏> === t ? "margin" : "border");
                        return R(
                            this,
                            function (e, t, n) {
                                var r;
                                return y(e)
                                    ? <已隐藏> === o.indexOf("outer")
                                        ? e["inner" + a]
                                        : e.document.documentElement["client" + a]
                                    : 9 === e.nodeType
                                        ? ((r = e.documentElement),
                                            Math.max(
                                                e.body["scroll" + a],
                                                r["scroll" + a],
                                                e.body["offset" + a],
                                                r["offset" + a],
                                                r["client" + a]
                                            ))
                                        : void <已隐藏> === n
                                            ? ce.css(e, t, i)
                                            : ce.style(e, t, n, i);
                            },
                            s,
                            n ? e : void <已隐藏>,
                            n
                        );
                    };
                }
            );
        }),
        ce.each(
            [
                "ajaxStart",
                "ajaxStop",
                "ajaxComplete",
                "ajaxError",
                "ajaxSuccess",
                "ajaxSend",
            ],
            function (e, t) {
                ce.fn[t] = function (e) {
                    return this.on(t, e);
                };
            }
        ),
        ce.fn.extend({
            bind: function (e, t, n) {
                return this.on(e, null, t, n);
            },
            unbind: function (e, t) {
                return this.off(e, null, t);
            },
            delegate: function (e, t, n, r) {
                return this.on(t, e, n, r);
            },
            undelegate: function (e, t, n) {
                return <已隐藏> === arguments.length
                    ? this.off(e, "**")
                    : this.off(t, e || "**", n);
            },
            hover: function (e, t) {
                return this.mouseenter(e).mouseleave(t || e);
            },
        }),
        ce.each(
            "blur focus focusin focusout resize scroll click dblclick mousedown mouseup mousemove mouseover mouseout mouseenter mouseleave change select submit keydown keypress keyup contextmenu".split(
                " "
            ),
            function (e, n) {
                ce.fn[n] = function (e, t) {
                    return <已隐藏> <已隐藏> arguments.length
                        ? this.on(n, null, e, t)
                        : this.trigger(n);
                };
            }
        );
    var en = /^[\s\uFEFF\xA<已隐藏>]+|([^\s\uFEFF\xA<已隐藏>])[\s\uFEFF\xA<已隐藏>]+$/g;
    (ce.proxy = function (e, t) {
        var n, r, i;
        if (("string" == typeof t && ((n = e[t]), (t = e), (e = n)), v(e)))
            return (
                (r = ae.call(arguments, <已隐藏>)),
                    ((i = function () {
                        return e.apply(t || this, r.concat(ae.call(arguments)));
                    }).guid = e.guid =
                        e.guid || ce.guid++),
                    i
            );
    }),
        (ce.holdReady = function (e) {
            e ? ce.readyWait++ : ce.ready(!<已隐藏>);
        }),
        (ce.isArray = Array.isArray),
        (ce.parseJSON = JSON.parse),
        (ce.nodeName = fe),
        (ce.isFunction = v),
        (ce.isWindow = y),
        (ce.camelCase = F),
        (ce.type = x),
        (ce.now = Date.now),
        (ce.isNumeric = function (e) {
            var t = ce.type(e);
            return ("number" === t || "string" === t) && !isNaN(e - parseFloat(e));
        }),
        (ce.trim = function (e) {
            return null == e ? "" : (e + "").replace(en, "$<已隐藏>已隐藏>");
        }),
    "function" == typeof define &&
    define.amd &&
    define("jquery", [], function () {
        return ce;
    });
    var tn = ie.jQuery,
        nn = ie.$;
    return (
        (ce.noConflict = function (e) {
            return (
                ie.$ === ce && (ie.$ = nn),
                e && ie.jQuery === ce && (ie.jQuery = tn),
                    ce
            );
        }),
        "undefined" == typeof e && (ie.jQuery = ie.$ = ce),
            ce
    );
});
