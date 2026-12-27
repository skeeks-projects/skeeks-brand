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
 * Works in large tiles with living scenes; registered by the WorkTiles widget. The motion is CSS, DemoAsset tells which tile is on screen.
 */
class WorkTilesAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/work-tiles.css'];

    public $depends = [DemoAsset::class];
}
