<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\WorkTilesAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * Works of the studio in large tiles, two columns, the second one shifted down: the site itself lives in every tile. A tile moves only while it is
 * on screen; without scripts and with prefers-reduced-motion it shows the finished site.
 *
 * <?= WorkTiles::widget(['works' => [[
 *     'scene' => 'page',                    // page — the site is scrolled, a phone beside; doors — the first screen opens like a door;
 *                                           // sweep — a drawing becomes the site; layers — sheets come together into the site
 *     'image' => $url800x500, 'page' => $longPicture, 'phone' => $longPhonePicture,   // page — for page and doors, phone — for page
 *     'tone'  => '#ff6a1a', 'ground' => '#1a0d06',
 *     'name'  => 'ТОНАР', 'what' => 'Карьерные самосвалы', 'url' => 'https://…',
 * ]]]) ?>
 */
class WorkTiles extends Widget
{
    /** @var array[] */
    public $works = [];

    public function run()
    {
        WorkTilesAsset::register($this->view);
        $tiles = '';
        foreach ($this->works as $work) {
            $link = ['target' => '_blank', 'rel' => 'noopener'];
            $tiles .= Html::tag('article',
                Html::a($this->scene($work), $work['url'], $link + ['class' => 'sx-work-tile__media', 'tabindex' => '-1', 'aria-hidden' => 'true'])
                .'<div class="sx-work-tile__body"><div><h3>'.Html::a(Html::encode($work['name']), $work['url'], $link + ['class' => 'sx-work-tile__link']).'</h3><p>'.Html::encode($work['what']).'</p></div>'
                .'<span class="sx-work-tile__go" aria-hidden="true">↗</span></div>',
                ['class' => 'sx-work-tile sx-work-tile--'.$work['scene'], 'data-sx-live' => true, 'style' => '--work-tone:'.$work['tone'].';--work-ground:'.$work['ground']]);
        }

        return Html::tag('div', $tiles, ['class' => 'sx-work-tiles']);
    }

    private function scene(array $work): string
    {
        $img = static fn(string $url, int $w, int $h, string $class = ''): string => Html::img($url, ['alt' => '', 'width' => $w, 'height' => $h, 'loading' => 'lazy', 'decoding' => 'async', 'class' => $class ?: null]);
        $first = $img($work['image'], 800, 500);
        switch ($work['scene']) {
            case 'page':
                return '<span class="sx-work-tile__window"><span class="sx-work-tile__long">'.$img($work['page'], 800, 2600).'</span></span>'
                    .'<span class="sx-work-tile__phone"><span class="sx-work-tile__long">'.$img($work['phone'], 300, 1800).'</span></span>';
            case 'doors':
                return '<span class="sx-work-tile__window"><span class="sx-work-tile__long">'.$img($work['page'], 800, 2600).'</span><span class="sx-work-tile__door">'.$first.'</span><span class="sx-work-tile__door">'.$first.'</span></span>';
            case 'sweep':
                return '<span class="sx-work-tile__window">'.$img($work['image'], 800, 500, 'sx-work-tile__draft').$first.'<i></i></span>';
            default:
                return '<span class="sx-work-tile__window sx-work-tile__window--sheets">'.str_repeat('<span class="sx-work-tile__sheet">'.$first.'</span>', 4).'</span>';
        }
    }
}
