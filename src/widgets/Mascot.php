<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\MascotAsset;
use skeeks\brand\assets\MascotImageAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * Skeeksi, the mascot of SkeekS. A still picture of about 45 KB; a scene brings him to life by window.sxMascot(element): idle, listen, think,
 * idea, speak — each clip is loaded when it is asked for first. He is decoration: what he "says" is told in text beside him.
 *
 * <?= Mascot::widget(['options' => ['class' => 'my-lamp']]) ?>
 */
class Mascot extends Widget
{
    public $options = [];

    /** @var bool Only the picture: no clips, no script. */
    public $still = false;

    /** @var string A button may hold only a span. */
    public $tag = 'div';

    public function run()
    {
        $pictures = MascotImageAsset::register($this->view)->baseUrl;
        $image = Html::img($pictures.'/still.webp', ['alt' => '', 'width' => 820, 'height' => 876, 'decoding' => 'async', 'loading' => $this->still ? 'lazy' : null]);
        $options = $this->options + ['aria-hidden' => 'true'];
        if (!$this->still) {
            MascotAsset::register($this->view);
            $options['data-sx-mascot'] = $pictures;
        }
        Html::addCssClass($options, 'sx-mascot');

        return Html::tag($this->tag, $image, $options);
    }

    /** Address of a small still picture, 96 pixels wide: an avatar beside a message. */
    public static function avatar(\yii\web\View $view): string
    {
        return MascotImageAsset::register($view)->baseUrl.'/avatar.webp';
    }
}
