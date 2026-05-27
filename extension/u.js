$(function () {
    var here = window.location.href;
    if (here.indexOf('//www.google') === -1) {
        return;
    }

    var escapeHTML = function (str) {
        return String(str).replace(/[&"'<>]/g, function (m) {
            return ({'&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;'})[m];
        });
    };

    try {
        var url = new URL(here);
        var p = url.searchParams;
        if (p.has('q') && !p.has('gu_unlocked')) {
            var changed = false;
            if (!p.has('filter')) { p.set('filter', '0'); changed = true; }
            if (!p.has('pws'))    { p.set('pws', '0');    changed = true; }
            if (!p.has('nfpr'))   { p.set('nfpr', '1');   changed = true; }
            p.set('gu_unlocked', '1');
            if (changed) {
                window.location.replace(url.toString());
                return;
            }
        }
    } catch (e) {}

    try {
        var u = new URL(here);
        if (u.searchParams.has('q') && u.searchParams.get('udm') !== '14' && !document.getElementById('gu-web-mode')) {
            var webUrl = new URL(here);
            webUrl.searchParams.set('udm', '14');
            var $nav = $('#hdtb-msb, [role="navigation"]').first();
            if ($nav.length) {
                $nav.append(
                    '<a id="gu-web-mode" href="' + escapeHTML(webUrl.toString()) + '"' +
                    ' style="margin-left:12px;padding:4px 10px;background:#f1f3f4;border-radius:14px;color:#1a73e8;font-size:13px;text-decoration:none;font-weight:500"' +
                    ' title="Switch to plain web results (no AI Overview)">Web only</a>'
                );
            }
        }
    } catch (e) {}

    $('#search div.g').last().after('<div id="cc"></div>');
    var s = $('#cc');

    var $notices = $('div i > a').filter(function () {
        var href = this.href || '';
        if (href === 'https://www.google.com/support/answer/1386831') return false;
        return /lumendatabase\.org\/notices\//i.test(href) || /chillingeffects\.org\/notice/i.test(href);
    });

    $notices.each(function (i, a) {
        setTimeout(function () {
            $.ajax({
                type: 'GET',
                url: a.href,
                dataType: 'html',
                success: function (data) {
                    var hm = {};
                    var links = data.matchAll(/class="infringing_url">([^\s-<]+)\s*-\s*([0-9]+)/g);
                    for (const m of links) {
                        if (m[1] in hm) continue;
                        hm[m[1]] = 1;
                        var num = parseInt(m[2], 10) || 0;
                        var safe = escapeHTML(m[1]);
                        var l = $('#l' + num);
                        if (l.length < 1) {
                            s.prepend('<div id="l' + num + '" data-num="' + num + '"></div>');
                            l = $('#l' + num);
                        }
                        l.append(
                            '<div class="g">'
                            + '<a href="http://' + safe + '" target="_blank" rel="noopener noreferrer">'
                            +   safe + ' (' + num + ' URLs)</a> '
                            + '<a href="https://web.archive.org/web/*/' + safe + '" target="_blank" rel="noopener noreferrer"'
                            +   ' style="font-size:11px;color:#5f6368;margin-left:6px">[Wayback]</a> '
                            + '<a href="https://archive.ph/' + safe + '" target="_blank" rel="noopener noreferrer"'
                            +   ' style="font-size:11px;color:#5f6368">[archive.ph]</a>'
                            + '</div>'
                        );
                    }
                    var divs = $('div[data-num]', s);
                    divs.sort(function (a, b) {
                        return b.dataset.num - a.dataset.num;
                    });
                    s.html(divs);
                },
                error: function (e, err) {
                    console.log('[Google Unlocked]', e, err);
                },
                xhr: function () {
                    var xhr = jQuery.ajaxSettings.xhr();
                    var setRequestHeader = xhr.setRequestHeader;
                    xhr.setRequestHeader = function (name, value) {
                        if (name == 'X-Requested-With') return;
                        setRequestHeader.call(this, name, value);
                    };
                    return xhr;
                }
            });
        }, i * 2000);
    });
});
