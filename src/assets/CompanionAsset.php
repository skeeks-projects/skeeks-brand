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
 * The mascot who goes with the visitor down the page; registered by the Companion widget.
 */
class CompanionAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/companion.css'];

    public $js = ['js/companion.js'];

    public $depends = [PointsAsset::class, MascotAsset::class, SceneSoundAsset::class];
}
