<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\MiniSiteAsset;
use yii\base\Widget;
use yii\helpers\Html;
use yii\helpers\Json;

/**
 * A small drawn site in a browser window: a picture of what will come out, not a real page. It is decoration, so it is hidden from
 * screen readers; say the same in the text next to it.
 *
 * <?= MiniSite::widget(['site' => [
 *     'look'    => 'split',                    // split, frame, round, plain — where the photo and the words stand
 *     'address' => 'zerno', 'zone' => '.example.ru',
 *     'photo'   => $url,
 *     'vars'    => ['bg' => '#16212f', 'ink' => '#fff', 'accent' => '#f6bf4a', 'on-accent' => '#16212f', 'title' => '#f6bf4a', 'font' => '700 1em Oswald', 'char' => '.52'],
 *     'slots'   => ['name' => 'Зерно', 'phone' => '…', 'head' => '…', 'cta' => '…', 'price1' => 'Ржаной 260 ₽', 'price2' => '…', 'price3' => '…', 'hours' => '…'],
 * ]]) ?>
 *
 * Sizes are taken from the width of the window, so a phone shows the same site smaller. Fonts are provided by the page.
 */
class MiniSite extends Widget
{
    const LOOKS = ['split', 'frame', 'round', 'plain'];
    const SLOTS = ['name', 'phone', 'head', 'cta', 'price1', 'price2', 'price3', 'hours'];

    /** @var array See the class description. */
    public $site = [];

    /** @var array Extra attributes of the window. */
    public $options = [];

    /** @var string Words in the right corner of the address bar; empty — none. */
    public $badge = '';

    /** @var string[] Slots that are not shown yet. */
    public $hidden = [];

    public function run()
    {
        MiniSiteAsset::register($this->view);

        $site = static::data($this->site);
        $slot = function (string $name, string $tag, string $class = '') use ($site) {
            $off = in_array($name, $this->hidden, true) || ($name !== 'photo' && $site['slots'][$name] === '');
            return Html::tag($tag, $name === 'photo' ? '' : static::text($name, $site['slots'][$name]), [
                'class' => trim($class.($off ? ' is-off' : '')) ?: null, 'data-slot' => $name,
            ]);
        };

        $options = $this->options;
        Html::addCssClass($options, 'sx-window');
        return Html::tag('div',
            '<div class="sx-window__bar"><span class="sx-window__dots"><i></i><i></i><i></i></span><span class="sx-window__url"><b data-mini-address>'.Html::encode($site['address']).'</b><span data-mini-zone>'.Html::encode($site['zone']).'</span></span>'
            .($this->badge === '' ? '' : '<span class="sx-window__badge">'.Html::encode($this->badge).'</span>').'</div>'
            .Html::tag('div',
                '<div class="sx-mini__nav">'.$slot('name', 'b').$slot('phone', 'span').'</div>'
                .$slot('photo', 'div', 'sx-mini__photo')
                .'<div class="sx-mini__copy">'.$slot('head', 'p', 'sx-mini__head').$slot('cta', 'span', 'sx-mini__cta').'</div>'
                .'<ul class="sx-mini__prices">'.$slot('price1', 'li').$slot('price2', 'li').$slot('price3', 'li').'</ul>'
                .$slot('hours', 'p', 'sx-mini__hours'),
                ['class' => 'sx-mini', 'data-look' => $site['look'], 'style' => static::style($site)]),
            $options + ['aria-hidden' => 'true']);
    }

    /** The data of a site with everything in its place; the scripts get the same. */
    public static function data(array $site): array
    {
        $slots = [];
        foreach (self::SLOTS as $slot) {
            $slots[$slot] = (string) ($site['slots'][$slot] ?? '');
        }
        return [
            'look'    => in_array($site['look'] ?? '', self::LOOKS, true) ? $site['look'] : 'plain',
            'address' => (string) ($site['address'] ?? ''),
            'zone'    => (string) ($site['zone'] ?? ''),
            'photo'   => (string) ($site['photo'] ?? ''),
            'vars'    => (array) ($site['vars'] ?? []),
            'slots'   => $slots,
        ];
    }

    /** Data for a script inside the page: safe for any text. */
    public static function json(array $data): string
    {
        return '<script type="application/json">'.Json::htmlEncode($data).'</script>';
    }

    /** A price stands apart: «Ржаной 260 ₽» → Ржаной <b>260 ₽</b>. The same in mini-site.js. */
    private static function text(string $slot, string $text): string
    {
        if (strpos($slot, 'price') === 0 && preg_match('/^(.*?)\s*(\d[\d\s]*₽)$/u', $text, $m)) {
            return Html::encode($m[1]).' <b>'.Html::encode($m[2]).'</b>';
        }
        return Html::encode($text);
    }

    /** Letters of the longest word; a capital one is a third wider. */
    private static function longest(string $text): float
    {
        return max(array_merge([1], array_map(static function (string $word): float {
            return round(mb_strlen($word) + .35 * preg_match_all('/\p{Lu}/u', $word), 2);
        }, preg_split('/\s+/u', $text) ?: [])));
    }

    private static function style(array $site): ?string
    {
        $style = [];
        // The size of the title fits its longest word: words are never broken (mini-site.css). The same in mini-site.js.
        $style['--mini-long'] = static::longest($site['slots']['head']);
        foreach ($site['vars'] as $name => $value) {
            $style['--mini-'.$name] = $value;
        }
        if ($site['photo'] !== '') {
            $style['--mini-photo'] = 'url("'.$site['photo'].'")';
        }
        return Html::cssStyleFromArray($style);
    }
}
