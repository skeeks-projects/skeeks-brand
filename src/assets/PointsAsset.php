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
 * Points of light on a canvas (WebGL, no libraries): window.sxPoints(canvas, count, sparks). Registered by the scene that draws with them.
 */
class PointsAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $js = ['js/points.js'];
}
