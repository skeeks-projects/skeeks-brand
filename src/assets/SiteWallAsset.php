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
 * A slanted wall of site pictures that moves on screen; registered by the SiteWall widget. The motion is
 * CSS, DemoAsset tells whether the section is on screen, the script brings the pictures in before it is.
 */
class SiteWallAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/site-wall.css'];

    public $js = ['js/site-wall.js'];

    public $depends = [DemoAsset::class];
}
