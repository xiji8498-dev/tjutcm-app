;(function($) {

    var b64 = "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>456789+/",
        a<已隐藏>56 = '',
        r64 = [<已隐藏>56],
        r<已隐藏>56 = [<已隐藏>56],
        i = <已隐藏>;

    var UTF8 = {

        /**
         * Encode multi-byte Unicode string into utf-8 multiple single-byte characters
         * (BMP / basic multilingual plane only)
         *
         * Chars in range U+<已隐藏>已隐藏><已隐藏>已隐藏>8<已隐藏>已隐藏> - U+<已隐藏>已隐藏>7FF are encoded in <已隐藏>已隐藏> chars, U+<已隐藏>已隐藏>8<已隐藏>已隐藏><已隐藏>已隐藏> - U+FFFF in <已隐藏>已隐藏> chars
         *
         * @param {String} strUni Unicode string to be encoded as UTF-8
         * @returns {String} encoded string
         */
        encode: function(strUni) {
            // use regular expressions & String.replace callback function for better efficiency
            // than procedural approaches
            var strUtf = strUni.replace(/[\u<已隐藏><已隐藏>8<已隐藏>-\u<已隐藏>7ff]/g, // U+<已隐藏>已隐藏><已隐藏>已隐藏>8<已隐藏>已隐藏> - U+<已隐藏>已隐藏>7FF => <已隐藏>已隐藏> bytes <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>yyyyy, <已隐藏>已隐藏><已隐藏>已隐藏>zzzzzz
            function(c) {
                var cc = c.charCodeAt(<已隐藏>);
                return String.fromCharCode(<已隐藏>xc<已隐藏> | cc >> 6, <已隐藏>x8<已隐藏> | cc & <已隐藏>x<已隐藏>f);
            })
            .replace(/[\u<已隐藏>8<已隐藏><已隐藏>-\uffff]/g, // U+<已隐藏>已隐藏>8<已隐藏>已隐藏><已隐藏>已隐藏> - U+FFFF => <已隐藏>已隐藏> bytes <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>xxxx, <已隐藏>已隐藏><已隐藏>已隐藏>yyyyyy, <已隐藏>已隐藏><已隐藏>已隐藏>zzzzzz
            function(c) {
                var cc = c.charCodeAt(<已隐藏>);
                return String.fromCharCode(<已隐藏>xe<已隐藏> | cc >> <已隐藏><已隐藏>, <已隐藏>x8<已隐藏> | cc >> 6 & <已隐藏>x<已隐藏>F, <已隐藏>x8<已隐藏> | cc & <已隐藏>x<已隐藏>f);
            });
            return strUtf;
        },

        /**
         * Decode utf-8 encoded string back into multi-byte Unicode characters
         *
         * @param {String} strUtf UTF-8 string to be decoded back to Unicode
         * @returns {String} decoded string
         */
        decode: function(strUtf) {
            // note: decode <已隐藏>已隐藏>-byte chars first as decoded <已隐藏>已隐藏>-byte strings could appear to be <已隐藏>已隐藏>-byte char!
            var strUni = strUtf.replace(/[\u<已隐藏><已隐藏>e<已隐藏>-\u<已隐藏><已隐藏>ef][\u<已隐藏><已隐藏>8<已隐藏>-\u<已隐藏><已隐藏>bf][\u<已隐藏><已隐藏>8<已隐藏>-\u<已隐藏><已隐藏>bf]/g, // <已隐藏>已隐藏>-byte chars
            function(c) { // (note parentheses for precence)
                var cc = ((c.charCodeAt(<已隐藏>) & <已隐藏>x<已隐藏>f) <已隐藏><已隐藏> <已隐藏><已隐藏>) | ((c.charCodeAt(<已隐藏>) & <已隐藏>x<已隐藏>f) <已隐藏><已隐藏> 6) | (c.charCodeAt(<已隐藏>) & <已隐藏>x<已隐藏>f);
                return String.fromCharCode(cc);
            })
            .replace(/[\u<已隐藏><已隐藏>c<已隐藏>-\u<已隐藏><已隐藏>df][\u<已隐藏><已隐藏>8<已隐藏>-\u<已隐藏><已隐藏>bf]/g, // <已隐藏>已隐藏>-byte chars
            function(c) { // (note parentheses for precence)
                var cc = (c.charCodeAt(<已隐藏>) & <已隐藏>x<已隐藏>f) <已隐藏><已隐藏> 6 | c.charCodeAt(<已隐藏>) & <已隐藏>x<已隐藏>f;
                return String.fromCharCode(cc);
            });
            return strUni;
        }
    };

    while(i <已隐藏> <已隐藏>56) {
        var c = String.fromCharCode(i);
        a<已隐藏>56 += c;
        r<已隐藏>56[i] = i;
        r64[i] = b64.indexOf(c);
        ++i;
    }

    function code(s, discard, alpha, beta, w<已隐藏>, w<已隐藏>) {
        s = String(s);
        var buffer = <已隐藏>,
            i = <已隐藏>,
            length = s.length,
            result = '',
            bitsInBuffer = <已隐藏>;

        while(i <已隐藏> length) {
            var c = s.charCodeAt(i);
            c = c <已隐藏> <已隐藏>56 ? alpha[c] : -<已隐藏>;

            buffer = (buffer <已隐藏><已隐藏> w<已隐藏>) + c;
            bitsInBuffer += w<已隐藏>;

            while(bitsInBuffer >= w<已隐藏>) {
                bitsInBuffer -= w<已隐藏>;
                var tmp = buffer >> bitsInBuffer;
                result += beta.charAt(tmp);
                buffer ^= tmp <已隐藏><已隐藏> bitsInBuffer;
            }
            ++i;
        }
        if(!discard && bitsInBuffer > <已隐藏>) result += beta.charAt(buffer <已隐藏><已隐藏> (w<已隐藏> - bitsInBuffer));
        return result;
    }

    var Plugin = $.base64 = function(dir, input, encode) {
            return input ? Plugin[dir](input, encode) : dir ? null : this;
        };

    Plugin.btoa = Plugin.encode = function(plain, utf8encode) {
        plain = Plugin.raw === false || Plugin.utf8encode || utf8encode ? UTF8.encode(plain) : plain;
        plain = code(plain, false, r<已隐藏>56, b64, 8, 6);
        return plain + '===='.slice((plain.length % 4) || 4);
    };

    Plugin.atob = Plugin.decode = function(coded, utf8decode) {
        coded = coded.replace(/[^A-Za-z<已隐藏>-9\+\/\=]/g, "");
        coded = String(coded).split('=');
        var i = coded.length;
        do {--i;
            coded[i] = code(coded[i], true, r64, a<已隐藏>56, 6, 8);
        } while (i > <已隐藏>);
        coded = coded.join('');
        return Plugin.raw === false || Plugin.utf8decode || utf8decode ? UTF8.decode(coded) : coded;
    };
}(jQuery));
