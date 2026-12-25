/* The drawn site of widgets/MiniSite filled from data: window.sxMiniSite.dress(root, site), .text(root, slot, words),
   .show(root, slot, on), .vars(root, vars), .address(root, name). Any words go in as text, never as markup. */
(function () {
    'use strict';
    var SLOTS = ['name', 'phone', 'head', 'cta', 'price1', 'price2', 'price3', 'hours'];
    var api = {
        slot: function (root, name) { return root.querySelector('[data-slot="' + name + '"]'); },
        show: function (root, name, on) { api.slot(root, name).classList.toggle('is-off', !on); },
        text: function (root, name, words) {
            var el = api.slot(root, name), price = name.indexOf('price') === 0 && words.match(/^(.*?)\s*(\d[\d\s]*₽)$/);
            el.textContent = price ? price[1] + ' ' : words;
            // The size of the title fits its longest word: words are never broken (mini-site.css).
            if (name === 'head') root.querySelector('.sx-mini').style.setProperty('--mini-long', String(Math.max.apply(null, [1].concat(words.split(/\s+/).map(function (word) { return word.length + .35 * word.split('').filter(function (c) { return c !== c.toLowerCase(); }).length; })))));
            if (price) { var b = document.createElement('b'); b.textContent = price[2]; el.appendChild(b); }
        },
        vars: function (root, vars) {
            var mini = root.querySelector('.sx-mini');
            Object.keys(vars).forEach(function (name) { mini.style.setProperty('--mini-' + name, vars[name]); });
        },
        address: function (root, name) { root.querySelector('[data-mini-address]').textContent = name; },
        dress: function (root, site) {
            var mini = root.querySelector('.sx-mini');
            mini.dataset.look = site.look;
            mini.removeAttribute('style');
            api.vars(root, site.vars || {});
            if (site.photo) mini.style.setProperty('--mini-photo', 'url("' + site.photo + '")');
            SLOTS.forEach(function (name) { api.text(root, name, site.slots[name] || ''); });
        },
        data: function (root) { return JSON.parse(root.querySelector('script[type="application/json"]').textContent); },
        SLOTS: SLOTS
    };
    window.sxMiniSite = api;
}());
