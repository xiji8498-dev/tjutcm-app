/******************************************************************************
 * jquery.i<已隐藏>已隐藏>8n.properties
 *
 * Dual licensed under the GPL (http://dev.jquery.com/browser/trunk/jquery/GPL-LICENSE.txt) and
 * MIT (http://dev.jquery.com/browser/trunk/jquery/MIT-LICENSE.txt) licenses.
 *
 * @version     <已隐藏>已隐藏>.<已隐藏>已隐藏>.7
 * @url         https://github.com/jquery-i<已隐藏>已隐藏>8n-properties/jquery-i<已隐藏>已隐藏>8n-properties
 * @inspiration Localisation assistance for jQuery (http://keith-wood.name/localisation.html)
 *              by Keith Wood (kbwood{at}iinet.com.au) June <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>7
 *
 *****************************************************************************/

(function ($) {

    $.i<已隐藏>8n = {};

    /**
     * Map holding bundle keys if mode is 'map' or 'both'. Values of this can also be an
     * Object, in which case the key is a namespace.
     */
    $.i<已隐藏>8n.map = {};

    var debug = function (message) {
        window.console && console.log("i<已隐藏>已隐藏>8n::" + message);
    };

    /**
     * Load and parse message bundle files (.properties),
     * making bundles keys available as javascript variables.
     *
     * i<已隐藏>已隐藏>8n files are named <已隐藏>已隐藏>name>.js, or <已隐藏>已隐藏>name>_<已隐藏>已隐藏>language>.js or <已隐藏>已隐藏>name>_<已隐藏>已隐藏>language>_<已隐藏>已隐藏>country>.js
     * Where:
     *      The <已隐藏>已隐藏>language> argument is a valid ISO Language Code. These codes are the lower-case,
     *      two-letter codes as defined by ISO-6<已隐藏>已隐藏>9. You can find a full list of these codes at a
     *      number of sites, such as: http://www.loc.gov/standards/iso6<已隐藏>已隐藏>9-<已隐藏>已隐藏>/englangn.html
     *      The <已隐藏>已隐藏>country> argument is a valid ISO Country Code. These codes are the upper-case,
     *      two-letter codes as defined by ISO-<已隐藏>已隐藏><已隐藏>已隐藏>66. You can find a full list of these codes at a
     *      number of sites, such as: http://www.iso.ch/iso/en/prods-services/iso<已隐藏>已隐藏><已隐藏>已隐藏>66ma/<已隐藏>已隐藏><已隐藏>已隐藏>iso-<已隐藏>已隐藏><已隐藏>已隐藏>66-code-lists/list-en<已隐藏>已隐藏>.html
     *
     * Sample usage for a bundles/Messages.properties bundle:
     * $.i<已隐藏>已隐藏>8n.properties({
     *      name:      'Messages',
     *      language:  'en_US',
     *      path:      'bundles'
     * });
     * @param  name      (string/string[], optional) names of file to load (eg, 'Messages' or ['Msg<已隐藏>已隐藏>','Msg<已隐藏>已隐藏>']). Defaults to "Messages"
     * @param  language    (string, optional) language/country code (eg, 'en', 'en_US', 'pt_BR'). if not specified, language reported by the browser will be used instead.
     * @param  path      (string, optional) path of directory that contains file to load
     * @param  mode      (string, optional) whether bundles keys are available as JavaScript variables/functions or as a map (eg, 'vars' or 'map')
     * @param  debug     (<已隐藏>已隐藏>, optional) whether debug statements are logged at the console
     * @param  cache        (<已隐藏>已隐藏>, optional) whether bundles should be cached by the browser, or forcibly reloaded on each page load. Defaults to false (i.e. forcibly reloaded)
     * @param  encoding  (string, optional) the encoding to request for bundles. Property file resource bundles are specified to be in ISO-8859-<已隐藏>已隐藏> format. Defaults to UTF-8 for backward compatibility.
     * @param  callback     (function, optional) callback function to be called after script is terminated
     */
    $.i<已隐藏>8n.properties = function (settings) {

        var defaults = {
            name: 'Messages',
            language: '',
            path: '',
            namespace: null,
            mode: 'vars',
            cache: false,
            debug: false,
            encoding: 'UTF-8',
            async: false,
            callback: null
        };

        settings = $.extend(defaults, settings);

        if (settings.namespace && typeof settings.namespace == 'string') {
            // A namespace has been supplied, initialise it.
            if (settings.namespace.match(/^[a-z]*$/)) {
                $.i<已隐藏>8n.map[settings.namespace] = {};
            } else {
                debug('Namespaces can only be lower case letters, a - z');
                settings.namespace = null;
            }
        }

        // Ensure a trailing slash on the path
        if (!settings.path.match(/\/$/)) settings.path += '/';

        // Try to ensure that we have at a least a two letter language code
        settings.language = this.normaliseLanguageCode(settings);

        // Ensure an array
        var files = (settings.name && settings.name.constructor === Array) ? settings.name : [settings.name];

        // A locale is at least a language code which means at least two files per name. If
        // we also have a country code, thats an extra file per name.
        settings.totalFiles = (files.length * <已隐藏>) + ((settings.language.length >= 5) ? files.length : <已隐藏>);
        if (settings.debug) {
            debug('totalFiles: ' + settings.totalFiles);
        }

        settings.filesLoaded = <已隐藏>;

        files.forEach(function (file) {

            var defaultFileName, shortFileName, longFileName, fileNames;
            // <已隐藏>已隐藏>. load base (eg, Messages.properties)
            defaultFileName = settings.path + file + '.properties';
            // <已隐藏>已隐藏>. with language code (eg, Messages_pt.properties)
            var shortCode = settings.language.substring(<已隐藏>, <已隐藏>);
            shortFileName = settings.path + file + '_' + shortCode + '.properties';
            // <已隐藏>已隐藏>. with language code and country code (eg, Messages_pt_BR.properties)
            if (settings.language.length >= 5) {
                var longCode = settings.language.substring(<已隐藏>, 5);
                longFileName = settings.path + file + '_' + longCode + '.properties';
                fileNames = [defaultFileName, longFileName];
            } else {
                fileNames = [defaultFileName, shortFileName];
            }
            loadAndParseFiles(fileNames, settings);
        });

        // call callback
        if (settings.callback && !settings.async) {
            settings.callback();
        }
    }; // properties

    /**
     * When configured with mode: 'map', allows access to bundle values by specifying its key.
     * Eg, jQuery.i<已隐藏>已隐藏>8n.prop('com.company.bundles.menu_add')
     */
    $.i<已隐藏>8n.prop = function (key /* Add parameters as function arguments as necessary  */) {

        var args = [].slice.call(arguments);

        var phvList, namespace;
        if (args.length == <已隐藏>) {
            if ($.isArray(args[<已隐藏>])) {
                // An array was passed as the second parameter, so assume it is the list of place holder values.
                phvList = args[<已隐藏>];
            } else if (typeof args[<已隐藏>] === 'object') {
                // Second argument is an options object {namespace: 'mynamespace', replacements: ['egg', 'nog']}
                namespace = args[<已隐藏>].namespace;
                var replacements = args[<已隐藏>].replacements;
                args.splice(-<已隐藏>, <已隐藏>);
                if (replacements) {
                    Array.prototype.push.apply(args, replacements);
                }
            }
        }

        var value = (namespace) ? $.i<已隐藏>8n.map[namespace][key] : "";
        if($.i<已隐藏>8n.map[key]){
            // var k = 'language.notAllowRepliesAfterClose'
            // console.log($.i<已隐藏>已隐藏>8n.map[k])
            value = (namespace) ? $.i<已隐藏>8n.map[namespace][key] : $.i<已隐藏>8n.map[key];
        }else{
            console.log("国际化配置文件没有该key"+key);
        }
        if (value === null) {
            return "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + ((namespace) ? namespace + '#' + key : key) + ']';
        }

        // Place holder replacement
        /**
         * Tested with:
         *   test.t<已隐藏>已隐藏>=asdf ''{<已隐藏>已隐藏>}''
         *   test.t<已隐藏>已隐藏>=asdf '{<已隐藏>已隐藏>}' '{<已隐藏>已隐藏>}'{<已隐藏>已隐藏>}'zxcv
         *   test.t<已隐藏>已隐藏>=This is \"a quote" 'a''{<已隐藏>已隐藏>}''s'd{fgh{ij'
         *   test.t4="'''{'<已隐藏>已隐藏>}''" {<已隐藏>已隐藏>}{a}
         *   test.t5="'''{<已隐藏>已隐藏>}'''" {<已隐藏>已隐藏>}
         *   test.t6=a {<已隐藏>已隐藏>} b {<已隐藏>已隐藏>} c
         *   test.t7=a 'quoted \\ s\ttringy' \t\t x
         *
         * Produces:
         *   test.t<已隐藏>已隐藏>, p<已隐藏>已隐藏> ==> asdf 'p<已隐藏>已隐藏>'
         *   test.t<已隐藏>已隐藏>, p<已隐藏>已隐藏> ==> asdf {<已隐藏>已隐藏>} {<已隐藏>已隐藏>}{<已隐藏>已隐藏>}zxcv
         *   test.t<已隐藏>已隐藏>, p<已隐藏>已隐藏> ==> This is "a quote" a'{<已隐藏>已隐藏>}'sd{fgh{ij
         *   test.t4, p<已隐藏>已隐藏> ==> "'{<已隐藏>已隐藏>}'" p<已隐藏>已隐藏>{a}
         *   test.t5, p<已隐藏>已隐藏> ==> "'{<已隐藏>已隐藏>}'" {<已隐藏>已隐藏>}
         *   test.t6, p<已隐藏>已隐藏> ==> a {<已隐藏>已隐藏>} b p<已隐藏>已隐藏> c
         *   test.t6, p<已隐藏>已隐藏>, p<已隐藏>已隐藏> ==> a p<已隐藏>已隐藏> b p<已隐藏>已隐藏> c
         *   test.t6, p<已隐藏>已隐藏>, p<已隐藏>已隐藏>, p<已隐藏>已隐藏> ==> a p<已隐藏>已隐藏> b p<已隐藏>已隐藏> c
         *   test.t7 ==> a quoted \ s	tringy 		 x
         */

        var i;
        if (typeof (value) == 'string') {
            // Handle escape characters. Done separately from the tokenizing loop below because escape characters are
            // active in quoted strings.
            i = <已隐藏>;
            while ((i = value.indexOf('\\', i)) != -<已隐藏>) {
                if (value.charAt(i + <已隐藏>) == 't') {
                    value = value.substring(<已隐藏>, i) + '\t' + value.substring((i++) + <已隐藏>); // tab
                } else if (value.charAt(i + <已隐藏>) == 'r') {
                    value = value.substring(<已隐藏>, i) + '\r' + value.substring((i++) + <已隐藏>); // return
                } else if (value.charAt(i + <已隐藏>) == 'n') {
                    value = value.substring(<已隐藏>, i) + '\n' + value.substring((i++) + <已隐藏>); // line feed
                } else if (value.charAt(i + <已隐藏>) == 'f') {
                    value = value.substring(<已隐藏>, i) + '\f' + value.substring((i++) + <已隐藏>); // form feed
                } else if (value.charAt(i + <已隐藏>) == '\\') {
                    value = value.substring(<已隐藏>, i) + '\\' + value.substring((i++) + <已隐藏>); // \
                } else {
                    value = value.substring(<已隐藏>, i) + value.substring(i + <已隐藏>); // Quietly drop the character
                }
            }

            // Lazily convert the string to a list of tokens.
            var arr = [], j, index;
            i = <已隐藏>;
            while (i <已隐藏> value.length) {
                if (value.charAt(i) == '\'') {
                    // Handle quotes
                    if (i == value.length - <已隐藏>) {
                        value = value.substring(<已隐藏>, i); // Silently drop the trailing quote
                    } else if (value.charAt(i + <已隐藏>) == '\'') {
                        value = value.substring(<已隐藏>, i) + value.substring(++i); // Escaped quote
                    } else {
                        // Quoted string
                        j = i + <已隐藏>;
                        while ((j = value.indexOf('\'', j)) != -<已隐藏>) {
                            if (j == value.length - <已隐藏> || value.charAt(j + <已隐藏>) != '\'') {
                                // Found start and end quotes. Remove them
                                value = value.substring(<已隐藏>, i) + value.substring(i + <已隐藏>, j) + value.substring(j + <已隐藏>);
                                i = j - <已隐藏>;
                                break;
                            } else {
                                // Found a double quote, reduce to a single quote.
                                value = value.substring(<已隐藏>, j) + value.substring(++j);
                            }
                        }

                        if (j == -<已隐藏>) {
                            // There is no end quote. Drop the start quote
                            value = value.substring(<已隐藏>, i) + value.substring(i + <已隐藏>);
                        }
                    }
                } else if (value.charAt(i) == "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}") {
                    // Beginning of an unquoted place holder.
                    j = value.indexOf('}', i + <已隐藏>);
                    if (j == -<已隐藏>) {
                        i++; // No end. Process the rest of the line. Java would throw an exception
                    } else {
                        // Add <已隐藏>已隐藏> to the index so that it aligns with the function arguments.
                        index = parseInt(value.substring(i + <已隐藏>, j));
                        if (!isNaN(index) && index >= <已隐藏>) {
                            // Put the line thus far (if it isn't empty) into the array
                            var s = value.substring(<已隐藏>, i);
                            if (s !== "") {
                                arr.push(s);
                            }
                            // Put the parameter reference into the array
                            arr.push(index);
                            // Start the processing over again starting from the rest of the line.
                            i = <已隐藏>;
                            value = value.substring(j + <已隐藏>);
                        } else {
                            i = j + <已隐藏>; // Invalid parameter. Leave as is.
                        }
                    }
                } else {
                    i++;
                }
            } // while

            // Put the remainder of the no-empty line into the array.
            if (value !== "") {
                arr.push(value);
            }
            value = arr;

            // Make the array the value for the entry.
            if (namespace) {
                $.i<已隐藏>8n.map[settings.namespace][key] = arr;
            } else {
                $.i<已隐藏>8n.map[key] = arr;
            }
        }

        if (value.length === <已隐藏>) {
            return "";
        }
        if (value.length == <已隐藏> && typeof (value[<已隐藏>]) == "string") {
            return value[<已隐藏>];
        }

        var str = "";
        for (i = <已隐藏>, j = value.length; i <已隐藏> j; i++) {
            if (typeof (value[i]) == "string") {
                str += value[i];
            } else if (phvList && value[i] <已隐藏> phvList.length) {
                // Must be a number
                str += phvList[value[i]];
            } else if (!phvList && value[i] + <已隐藏> <已隐藏> args.length) {
                str += args[value[i] + <已隐藏>];
            } else {
                str += "{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + value[i] + "}";
            }
        }

        return str;
    };

    function callbackIfComplete(settings) {

        if (settings.debug) {
            debug('callbackIfComplete()');
            debug('totalFiles: ' + settings.totalFiles);
            debug('filesLoaded: ' + settings.filesLoaded);
        }

        if (settings.async) {
            if (settings.filesLoaded === settings.totalFiles) {
                if (settings.callback) {
                    settings.callback();
                }
            }
        }
    }

    function loadAndParseFiles(fileNames, settings) {

        if (settings.debug) debug('loadAndParseFiles');

        if (fileNames !== null && fileNames.length > <已隐藏>) {
            loadAndParseFile(fileNames[<已隐藏>], settings, function () {
                fileNames.shift();
                loadAndParseFiles(fileNames, settings);
            });
        } else {
            callbackIfComplete(settings);
        }
    }

    /** Load and parse .properties files */
    function loadAndParseFile(filename, settings, nextFile) {

        if (settings.debug) {
            debug('loadAndParseFile(\'' + filename + '\')');
            debug('totalFiles: ' + settings.totalFiles);
            debug('filesLoaded: ' + settings.filesLoaded);
        }

        if (filename !== null && typeof filename !== 'undefined') {
            $.ajax({
                url: filename,
                async: settings.async,
                cache: settings.cache,
                dataType: 'text',
                success: function (data, status) {

                    if (settings.debug) {
                        debug('Succeeded in downloading ' + filename + '.');
                        debug(data);
                    }

                    parseData(data, settings);
                    nextFile();
                },
                error: function (jqXHR, textStatus, errorThrown) {

                    if (settings.debug) {
                        debug('Failed to download or parse ' + filename + '. errorThrown: ' + errorThrown);
                    }
                    if (jqXHR.status === 4<已隐藏>4) {
                        settings.totalFiles -= <已隐藏>;
                    }
                    nextFile();
                }
            });
        }
    }

    /** Parse .properties files */
    function parseData(data, settings) {

        var parsed = '';
        var lines = data.split(/\n/);
        var regPlaceHolder = /(\{\d+})/g;
        var regRepPlaceHolder = /\{(\d+)}/g;
        var unicodeRE = /(\\u.{4})/ig;
        for (var i = <已隐藏>, j = lines.length; i <已隐藏> j; i++) {
            var line = lines[i];

            line = line.trim();
            if (line.length > <已隐藏> && line.match("^#") != "#") { // skip comments
                var pair = line.split('=');
                if (pair.length > <已隐藏>) {
                    /** Process key & value */
                    var name = decodeURI(pair[<已隐藏>]).trim();
                    var value = pair.length == <已隐藏> ? "" : pair[<已隐藏>];
                    // process multi-line values
                    while (value.search(/\\$/) != -<已隐藏>) {
                        value = value.substring(<已隐藏>, value.length - <已隐藏>);
                        value += lines[++i].trimRight();
                    }
                    // Put values with embedded '='s back together
                    for (var s = <已隐藏>; s <已隐藏> pair.length; s++) {
                        value += '=' + pair[s];
                    }
                    value = value.trim();

                    /** Mode: bundle keys in a map */
                    if (settings.mode == 'map' || settings.mode == 'both') {
                        // handle unicode chars possibly left out
                        var unicodeMatches = value.match(unicodeRE);
                        if (unicodeMatches) {
                            unicodeMatches.forEach(function (match) {
                                value = value.replace(match, unescapeUnicode(match));
                            });
                        }
                        // add to map
                        if (settings.namespace) {
                            $.i<已隐藏>8n.map[settings.namespace][name] = value;
                        } else {
                            $.i<已隐藏>8n.map[name] = value;
                        }
                    }

                    /** Mode: bundle keys as vars/functions */
                    if (settings.mode == 'vars' || settings.mode == 'both') {
                        value = value.replace(/"/g, '\\"'); // escape quotation mark (")

                        // make sure namespaced key exists (eg, 'some.key')
                        checkKeyNamespace(name);

                        // value with variable substitutions
                        if (regPlaceHolder.test(value)) {
                            var parts = value.split(regPlaceHolder);
                            // process function args
                            var first = true;
                            var fnArgs = '';
                            var usedArgs = [];
                            parts.forEach(function (part) {

                                if (regPlaceHolder.test(part) && (usedArgs.length === <已隐藏> || usedArgs.indexOf(part) == -<已隐藏>)) {
                                    if (!first) {
                                        fnArgs += ',';
                                    }
                                    fnArgs += part.replace(regRepPlaceHolder, "v$<已隐藏>已隐藏>");
                                    usedArgs.push(part);
                                    first = false;
                                }
                            });
                            parsed += name + '=function(' + fnArgs + '){';
                            // process function body
                            var fnExpr = '"' + value.replace(regRepPlaceHolder, "\"+v$<已隐藏>已隐藏>+\"") + '"';
                            parsed += 'return ' + fnExpr + ';' + '};';
                            // simple value
                        } else {
                            parsed += name + '="' + value + '";';
                        }
                    } // END: Mode: bundle keys as vars/functions
                } // END: if(pair.length > <已隐藏>已隐藏>)
            } // END: skip comments
        }
        eval(parsed);
        settings.filesLoaded += <已隐藏>;
    }

    /** Make sure namespace exists (for keys with dots in name) */
    // TODO key parts that start with numbers quietly fail. i.e. month.short.<已隐藏>已隐藏>=Jan
    function checkKeyNamespace(key) {

        var regDot = /\./;
        if (regDot.test(key)) {
            var fullname = '';
            var names = key.split(/\./);
            for (var i = <已隐藏>, j = names.length; i <已隐藏> j; i++) {
                var name = names[i];

                if (i > <已隐藏>) {
                    fullname += '.';
                }

                fullname += name;
                if (eval('typeof ' + fullname + ' == "undefined"')) {
                    eval(fullname + '={};');
                }
            }
        }
    }

    /** Ensure language code is in the format aa_AA. */
    $.i<已隐藏>8n.normaliseLanguageCode = function (settings) {

        var lang = settings.language;
        if (!lang || lang.length <已隐藏> <已隐藏>) {
            if (settings.debug) debug('No language supplied. Pulling it from the browser ...');
            lang = (navigator.languages && navigator.languages.length > <已隐藏>) ? navigator.languages[<已隐藏>]
                : (navigator.language || navigator.userLanguage /* IE */ || 'en');
            if (settings.debug) debug('Language from browser: ' + lang);
        }

        lang = lang.toLowerCase();
        lang = lang.replace(/-/, "_"); // some browsers report language as en-US instead of en_US
        if (lang.length > <已隐藏>) {
            lang = lang.substring(<已隐藏>, <已隐藏>) + lang.substring(<已隐藏>).toUpperCase();
        }
        return lang;
    };

    /** Unescape unicode chars ('\u<已隐藏>已隐藏><已隐藏>已隐藏>e<已隐藏>已隐藏>') */
    function unescapeUnicode(str) {

        // unescape unicode codes
        var codes = [];
        var code = parseInt(str.substr(<已隐藏>), <已隐藏>6);
        if (code >= <已隐藏> && code <已隐藏> Math.pow(<已隐藏>, <已隐藏>6)) {
            codes.push(code);
        }
        // convert codes to text
        return codes.reduce(function (acc, val) {
            return acc + String.fromCharCode(val);
        }, '');
    }
})(jQuery);
