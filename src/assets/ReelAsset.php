<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\assets;

use yii\web\AssetBundle;

/**
 * A button and the video over the page it opens; registered by the Reel widget. Neither the video nor its picture is asked for before the click.
 */
class ReelAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/reel.css'];

    public $js = [['js/reel.js', 'defer' => true]];

    public $depends = [DemoAsset::class];
}
