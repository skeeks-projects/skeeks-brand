/* A wall of site pictures (widgets/SiteWall). The browser brings a lazy picture only when it is seen, and most of the wall is
   cut off by its section: a moving column would show empty places. So all of them are asked for when the section comes near. */
(function () {
    'use strict';
    function bring(wall) { wall.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; }); }
    function scan() {
        document.querySelectorAll('.sx-wall').forEach(function (wall) {
            if (!('IntersectionObserver' in window)) { bring(wall); return; }
            var watch = new IntersectionObserver(function (entries) {
                if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
                watch.disconnect();
                bring(wall);
            }, {rootMargin: '800px 0px'});
            watch.observe(wall.closest('section') || wall);
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
}());
