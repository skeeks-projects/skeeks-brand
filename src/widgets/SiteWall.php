<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\SiteWallAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * A slanted wall of site pictures: columns move towards each other while the section is on screen and stand still without motion.
 * Goes into a section `sx-band sx-wall-band` with data-sx-live, after the sx-wrap with the words (they stay on the left).
 *
 * <?= SiteWall::widget(['columns' => [[['src' => $url, 'alt' => 'Сайт пекарни'], …], […]], 'width' => 620, 'height' => 860]) ?>
 *
 * Pictures of one size are expected. They load lazily; the second round of a column is a copy for the motion and is not read aloud.
 */
class SiteWall extends Widget
{
    /** @var array[] Columns of ['src' => …, 'alt' => …]. */
    public $columns = [];

    /** @var int */
    public $width = 620;

    /** @var int */
    public $height = 860;

    public function run()
    {
        SiteWallAsset::register($this->view);
        $html = '';
        foreach (array_values($this->columns) as $i => $column) {
            $round = '';
            $copy = '';
            foreach ($column as $image) {
                $options = ['width' => $this->width, 'height' => $this->height, 'loading' => 'lazy', 'decoding' => 'async'];
                $round .= '<li>'.Html::img($image['src'], $options + ['alt' => $image['alt'] ?? '']).'</li>';
                $copy .= '<li>'.Html::img($image['src'], $options + ['alt' => '']).'</li>';
            }
            $html .= '<div class="sx-wall__column'.($i % 2 ? ' sx-wall__column--down' : '').'"><ul>'.$round.'</ul><ul aria-hidden="true">'.$copy.'</ul></div>';
        }
        return '<div class="sx-wall">'.$html.'</div>';
    }
}
